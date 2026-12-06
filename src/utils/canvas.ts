import { DEFAULT_CAMERA_SETTINGS, DEFAULT_COLOR_GRADING, FRAME_SIZES, LENSES } from "../data";
import { CameraSettings, ColorGrading, FilmFilter, FrameLayout, FrameSizeOption, LensPreset } from "../types";
import {
  applyLensDistortionToCanvas,
  applyLightroomGradingToCanvas,
  buildCombinedCssFilter,
  computeEffectiveEdgeBlur,
  computeGrainIntensity,
  computeKelvinTint,
  hasActiveColorGrading,
} from "./optics";

/**
 * Tải ảnh từ URL hoặc chuỗi base64 và trả về đối tượng HTMLImageElement sẵn sàng để vẽ lên canvas.
 * @param src Đường dẫn ảnh hoặc Data URL
 * @returns Promise trả về phần tử ảnh đã tải xong
 * Created by: ntan - 06/12/2026
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error("Failed to load image: " + e));
    img.src = src;
  });
}

/**
 * Vẽ ảnh lấp đầy vùng chữ nhật đích theo kiểu center-crop ("cover") có hỗ trợ thu phóng tiêu cự ống kính.
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param img Ảnh nguồn cần vẽ
 * @param dx Tọa độ X đích
 * @param dy Tọa độ Y đích
 * @param dw Chiều rộng vùng đích
 * @param dh Chiều cao vùng đích
 * @param zoom Hệ số zoom theo tiêu cự ống kính
 * Created by: ntan - 06/12/2026
 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom: number = 1
) {
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;

  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
  } else {
    sh = img.width / targetRatio;
  }

  const safeZoom = Math.max(1, zoom);
  const zoomedW = sw / safeZoom;
  const zoomedH = sh / safeZoom;
  const sx = (img.width - zoomedW) / 2;
  const sy = (img.height - zoomedH) / 2;

  ctx.drawImage(img, sx, sy, zoomedW, zoomedH, dx, dy, dw, dh);
}

/**
 * Tạo mẫu hạt phim (film grain) trong bộ nhớ theo cường độ ISO, loại phim và thanh trượt Lightroom.
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param width Chiều rộng vùng phủ hạt
 * @param height Chiều cao vùng phủ hạt
 * @param intensity Cường độ hạt phim
 * Created by: ntan - 06/12/2026
 */
function createGrainPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number = 1
) {
  const grainCanvas = document.createElement("canvas");
  grainCanvas.width = 160;
  grainCanvas.height = 160;
  const grainCtx = grainCanvas.getContext("2d");
  if (!grainCtx) return;

  const imgData = grainCtx.createImageData(160, 160);
  const data = imgData.data;
  const alpha = Math.min(62, Math.max(5, Math.round(14 * intensity)));

  for (let i = 0; i < data.length; i += 4) {
    const val = Math.floor(Math.random() * 85) + 85;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = alpha;
  }

  grainCtx.putImageData(imgData, 0, 0);
  const pattern = ctx.createPattern(grainCanvas, "repeat");
  if (pattern) {
    ctx.save();
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

/**
 * Vẽ hiệu ứng tối hoặc sáng dần bốn góc (vignette) dạng tỏa tròn lên vùng khung ảnh chỉ định.
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param x Tọa độ X bắt đầu
 * @param y Tọa độ Y bắt đầu
 * @param w Chiều rộng vùng vẽ
 * @param h Chiều cao vùng vẽ
 * @param strength Độ mạnh hiệu ứng (0..1)
 * @param isLight Cờ xác định viền sáng hay viền tối
 * Created by: ntan - 06/12/2026
 */
function drawVignette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  strength: number = 0.5,
  isLight: boolean = false
) {
  if (strength <= 0) return;
  ctx.save();
  const centerX = x + w / 2;
  const centerY = y + h / 2;
  const radius = Math.sqrt((w / 2) ** 2 + (h / 2) ** 2);
  const clamped = Math.min(0.95, Math.max(0.05, strength));
  const rgb = isLight ? "255, 250, 240" : "0, 0, 0";

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * 0.35,
    centerX,
    centerY,
    radius * 1.05
  );

  gradient.addColorStop(0, `rgba(${rgb}, 0)`);
  gradient.addColorStop(0.55, `rgba(${rgb}, ${(clamped * 0.28).toFixed(3)})`);
  gradient.addColorStop(1, `rgba(${rgb}, ${clamped.toFixed(3)})`);

  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/**
 * Kết xuất một ô ảnh hoàn chỉnh với bộ lọc phim, chỉnh màu Lightroom, quang học ống kính, phơi sáng và hạt phim.
 * @param mainCtx Ngữ cảnh 2D của canvas khung ảnh chính
 * @param img Ảnh gốc của ô ảnh
 * @param dx Tọa độ X trên khung chính
 * @param dy Tọa độ Y trên khung chính
 * @param dw Chiều rộng ô ảnh
 * @param dh Chiều cao ô ảnh
 * @param filter Preset màu phim đang chọn
 * @param lens Preset ống kính đang chọn
 * @param settings Thông số máy ảnh (Shutter, Aperture, ISO, EV, Kelvin)
 * @param grading Thông số chỉnh màu Lightroom
 * @param borderColor Màu viền khung ô ảnh
 * @param borderWidth Độ dày viền khung ô ảnh
 * Created by: ntan - 06/12/2026
 */
function renderStyledPhotoSlot(
  mainCtx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  filter: FilmFilter,
  lens: LensPreset,
  settings: CameraSettings,
  grading: ColorGrading,
  borderColor: string,
  borderWidth: number
) {
  const safeW = Math.max(16, Math.round(dw));
  const safeH = Math.max(16, Math.round(dh));

  const slotCanvas = document.createElement("canvas");
  slotCanvas.width = safeW;
  slotCanvas.height = safeH;
  const sCtx = slotCanvas.getContext("2d");

  if (!sCtx) return;

  // 1. Apply film CSS filter + camera exposure brightness (without doubling Lightroom sliders)
  const combinedCss = buildCombinedCssFilter(filter, settings);
  sCtx.save();
  if (combinedCss !== "none") {
    sCtx.filter = combinedCss;
  }
  drawImageCover(sCtx, img, 0, 0, safeW, safeH, lens.zoom);
  sCtx.restore();

  // 2. Apply pixel-accurate Lightroom grading (Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Temp, Tint, Vibrance, Saturation, Clarity, Dehaze)
  if (hasActiveColorGrading(grading)) {
    applyLightroomGradingToCanvas(slotCanvas, grading);
  }

  // 3. Apply optical lens distortion (barrel/pincushion) & radial chromatic aberration
  if (lens.distortion !== 0 || lens.circularMask || lens.chromaticAberration !== 0) {
    applyLensDistortionToCanvas(slotCanvas, lens);
  }

  // 4. Peripheral soft-focus / shallow aperture edge blur
  const edgeBlur = computeEffectiveEdgeBlur(lens, settings);
  if (edgeBlur > 0.05) {
    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = safeW;
    blurCanvas.height = safeH;
    const bCtx = blurCanvas.getContext("2d");
    if (bCtx) {
      bCtx.filter = `blur(${(edgeBlur * 6).toFixed(1)}px)`;
      bCtx.drawImage(slotCanvas, 0, 0);

      bCtx.globalCompositeOperation = "destination-out";
      const radialMask = bCtx.createRadialGradient(
        safeW / 2,
        safeH / 2,
        Math.min(safeW, safeH) * 0.22,
        safeW / 2,
        safeH / 2,
        Math.max(safeW, safeH) * 0.65
      );
      radialMask.addColorStop(0, "rgba(0,0,0,1)");
      radialMask.addColorStop(0.65, "rgba(0,0,0,0.4)");
      radialMask.addColorStop(1, "rgba(0,0,0,0)");
      bCtx.fillStyle = radialMask;
      bCtx.fillRect(0, 0, safeW, safeH);

      sCtx.save();
      sCtx.globalAlpha = Math.min(0.85, edgeBlur + 0.15);
      sCtx.drawImage(blurCanvas, 0, 0);
      sCtx.restore();
    }
  }

  // 5. Pro-Mist bloom / CineStill halation glow
  if (lens.bloom > 0 || filter.halation) {
    const bloomCanvas = document.createElement("canvas");
    bloomCanvas.width = safeW;
    bloomCanvas.height = safeH;
    const blCtx = bloomCanvas.getContext("2d");
    if (blCtx) {
      blCtx.filter = "blur(10px) brightness(1.15)";
      blCtx.drawImage(slotCanvas, 0, 0);

      sCtx.save();
      sCtx.globalCompositeOperation = "screen";
      sCtx.globalAlpha = Math.min(0.35, lens.bloom * 0.42 + (filter.halation ? 0.16 : 0));
      sCtx.drawImage(bloomCanvas, 0, 0);

      if (filter.halation) {
        sCtx.fillStyle = "rgba(255, 65, 35, 0.10)";
        sCtx.fillRect(0, 0, safeW, safeH);
      }
      sCtx.restore();
    }
  }

  // 6. Optical lens coating & film split-tone tint overlay & matte shadow fade
  if (lens.coatingTint) {
    sCtx.save();
    sCtx.globalCompositeOperation = "soft-light";
    sCtx.fillStyle = lens.coatingTint;
    sCtx.fillRect(0, 0, safeW, safeH);
    sCtx.restore();
  }

  if (filter.tintColor) {
    sCtx.save();
    sCtx.globalCompositeOperation = filter.tintBlend || "soft-light";
    sCtx.fillStyle = filter.tintColor;
    sCtx.fillRect(0, 0, safeW, safeH);
    sCtx.restore();
  }

  if (filter.fadeOverlay) {
    sCtx.save();
    sCtx.globalCompositeOperation = "lighten";
    sCtx.fillStyle = filter.fadeOverlay;
    sCtx.fillRect(0, 0, safeW, safeH);
    sCtx.restore();
  }

  // 7. Kelvin white balance tint from camera settings
  const kelvinTint = computeKelvinTint(settings.kelvin);
  if (kelvinTint) {
    sCtx.save();
    sCtx.globalCompositeOperation = "soft-light";
    sCtx.fillStyle = kelvinTint.color;
    sCtx.fillRect(0, 0, safeW, safeH);
    sCtx.restore();
  }

  // 8. Optical flare / light leak effects
  if (lens.flare === "anamorphic") {
    sCtx.save();
    sCtx.globalCompositeOperation = "screen";
    const streakGrad = sCtx.createLinearGradient(0, safeH * 0.34, safeW, safeH * 0.34);
    streakGrad.addColorStop(0, "rgba(65, 175, 255, 0)");
    streakGrad.addColorStop(0.25, "rgba(95, 200, 255, 0.20)");
    streakGrad.addColorStop(0.5, "rgba(200, 240, 255, 0.32)");
    streakGrad.addColorStop(0.75, "rgba(95, 200, 255, 0.20)");
    streakGrad.addColorStop(1, "rgba(65, 175, 255, 0)");
    sCtx.fillStyle = streakGrad;
    sCtx.fillRect(0, safeH * 0.32, safeW, safeH * 0.045);
    sCtx.restore();
  } else if (lens.flare === "holga") {
    sCtx.save();
    sCtx.globalCompositeOperation = "screen";
    const leakGrad = sCtx.createRadialGradient(
      safeW * 0.92,
      safeH * 0.12,
      4,
      safeW * 0.92,
      safeH * 0.12,
      safeW * 0.55
    );
    leakGrad.addColorStop(0, "rgba(255, 120, 40, 0.55)");
    leakGrad.addColorStop(0.45, "rgba(255, 80, 20, 0.22)");
    leakGrad.addColorStop(1, "rgba(255, 60, 0, 0)");
    sCtx.fillStyle = leakGrad;
    sCtx.fillRect(0, 0, safeW, safeH);
    sCtx.restore();
  }

  // 9. Combined vignette (Film + Lens + Lightroom Vignette slider)
  const baseVignette = Math.max(
    filter.vignette ? filter.vignetteStrength ?? 0.5 : 0,
    lens.vignetteExtra
  );
  if (grading.vignette > 0) {
    // Positive vignette slider -> soft white vintage edge fade
    if (baseVignette > 0) {
      drawVignette(sCtx, 0, 0, safeW, safeH, baseVignette, false);
    }
    drawVignette(sCtx, 0, 0, safeW, safeH, (grading.vignette / 100) * 0.75, true);
  } else {
    const darkVignette = Math.min(0.92, baseVignette + (Math.abs(grading.vignette) / 100) * 0.78);
    if (darkVignette > 0) {
      drawVignette(sCtx, 0, 0, safeW, safeH, darkVignette, false);
    }
  }

  // 10. Per-slot fine film grain driven by ISO + film stock + Lightroom grain
  const grainIntensity = computeGrainIntensity(filter, settings, grading);
  createGrainPattern(sCtx, safeW, safeH, grainIntensity);

  // Composite finished slot onto main frame
  mainCtx.drawImage(slotCanvas, dx, dy);

  mainCtx.save();
  mainCtx.strokeStyle = borderColor;
  mainCtx.lineWidth = borderWidth;
  mainCtx.strokeRect(dx, dy, safeW, safeH);
  mainCtx.restore();
}

/**
 * Vẽ tem thư cổ điển kèm dấu bưu điện lượn sóng và con dấu tròn lên khung Bưu Thiếp (Postcard).
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param stampX Tọa độ X của tem thư
 * @param stampY Tọa độ Y của tem thư
 * @param stampW Chiều rộng tem thư
 * @param stampH Chiều cao tem thư
 * @param dateText Chuỗi ngày tháng in trên dấu bưu điện
 * @param cardBg Màu nền bưu thiếp để khoét răng cưa tem
 * Created by: ntan - 06/12/2026
 */
function drawPostageStampAndPostmark(
  ctx: CanvasRenderingContext2D,
  stampX: number,
  stampY: number,
  stampW: number,
  stampH: number,
  dateText: string,
  cardBg: string
) {
  ctx.save();
  ctx.fillStyle = "#ebdcb9";
  ctx.fillRect(stampX, stampY, stampW, stampH);

  ctx.fillStyle = cardBg;
  for (let sx = stampX + 5; sx <= stampX + stampW - 5; sx += 10) {
    ctx.beginPath();
    ctx.arc(sx, stampY, 4, 0, Math.PI * 2);
    ctx.arc(sx, stampY + stampH, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let sy = stampY + 5; sy <= stampY + stampH - 5; sy += 10) {
    ctx.beginPath();
    ctx.arc(stampX, sy, 4, 0, Math.PI * 2);
    ctx.arc(stampX + stampW, sy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#634832";
  ctx.strokeStyle = "#634832";
  ctx.lineWidth = 1;
  ctx.strokeRect(stampX + 10, stampY + 12, stampW - 20, stampH - 24);

  ctx.font = `italic bold ${Math.max(9, Math.round(stampW * 0.12))}px serif`;
  ctx.textAlign = "center";
  ctx.fillText("VIETNAM", stampX + stampW / 2, stampY + Math.round(stampH * 0.27));

  ctx.beginPath();
  ctx.arc(stampX + stampW / 2, stampY + stampH / 2 + 4, Math.round(stampW * 0.16), 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = `bold ${Math.max(8, Math.round(stampW * 0.095))}px monospace`;
  ctx.fillText("500đ", stampX + stampW / 2, stampY + stampH - Math.round(stampH * 0.17));

  ctx.strokeStyle = "rgba(40, 30, 20, 0.4)";
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    const waveY = stampY + stampH * 0.45 + k * 12;
    ctx.moveTo(stampX - 50, waveY);
    ctx.bezierCurveTo(
      stampX - 15,
      waveY - 15,
      stampX + 15,
      waveY + 15,
      stampX + stampW + 20,
      waveY - 5
    );
    ctx.stroke();
  }

  const circleR = Math.round(stampW * 0.45);
  ctx.beginPath();
  ctx.arc(stampX - circleR * 1.1, stampY + stampH * 0.76, circleR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `bold ${Math.max(7, Math.round(stampW * 0.085))}px monospace`;
  ctx.fillText("PHOTOBOOTH", stampX - circleR * 1.1, stampY + stampH * 0.62);
  ctx.fillText("SAIGON - VN", stampX - circleR * 1.1, stampY + stampH * 0.76);
  ctx.fillText(dateText, stampX - circleR * 1.1, stampY + stampH * 0.9);
  ctx.restore();
}

/**
 * Ghép các ảnh đã chụp hoặc tải lên thành khung ảnh Vintage hoàn chỉnh với bố cục, kích thước, màu phim và chữ viết tay.
 * @param images Danh sách ảnh đầu vào dạng Data URL
 * @param filter Preset màu phim áp dụng
 * @param layout Bố cục khung ảnh (Polaroid, Filmstrip, Postcard, ...)
 * @param captionText Nội dung chú thích hiển thị trên khung
 * @param captionFont Phông chữ cho chú thích và ngày tháng
 * @param dateText Chuỗi ngày tháng kỷ niệm
 * @param lens Preset ống kính áp dụng
 * @param cameraSettings Thông số máy ảnh thủ công/tự động
 * @param colorGrading Thông số chỉnh màu Lightroom
 * @param frameSize Tùy chọn tỷ lệ và kích thước xuất ảnh
 * @returns Promise trả về Data URL PNG của khung ảnh hoàn chỉnh
 * Created by: ntan - 06/12/2026
 */
export async function compileRetroFrame(
  images: string[],
  filter: FilmFilter,
  layout: FrameLayout,
  captionText: string,
  captionFont: "caveat" | "special-elite" | "playfair" | "space-grotesk",
  dateText: string,
  lens: LensPreset = LENSES.find((l) => l.id === "35mm") || LENSES[0],
  cameraSettings: CameraSettings = DEFAULT_CAMERA_SETTINGS,
  colorGrading: ColorGrading = DEFAULT_COLOR_GRADING,
  frameSize: FrameSizeOption = FRAME_SIZES[0]
): Promise<string> {
  const W = frameSize.width > 0 ? frameSize.width : layout.width;
  const H = frameSize.height > 0 ? frameSize.height : layout.height;
  const minDim = Math.min(W, H);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get 2D context");
  }

  let fontName = "Inter, sans-serif";
  if (captionFont === "caveat") fontName = "Caveat, cursive";
  else if (captionFont === "special-elite") fontName = "Special Elite, monospace";
  else if (captionFont === "playfair") fontName = "Playfair Display, serif";
  else if (captionFont === "space-grotesk") fontName = "Space Grotesk, sans-serif";

  // 1. Load Images
  const loadedImages: HTMLImageElement[] = [];
  for (const imgUrl of images) {
    try {
      const loaded = await loadImage(imgUrl);
      loadedImages.push(loaded);
    } catch (e) {
      console.error(e);
    }
  }

  // 2. Render Layout + Background tailored to (W, H)
  if (layout.id === "filmstrip") {
    ctx.fillStyle = "#161616";
    ctx.fillRect(0, 0, W, H);

    const isHorizontal = W > H * 1.15;

    if (!isHorizontal) {
      // Vertical Filmstrip (sprockets on left & right)
      const railW = Math.max(32, Math.round(W * 0.1));
      ctx.strokeStyle = "#2c2c2c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(railW, 0);
      ctx.lineTo(railW, H);
      ctx.moveTo(W - railW, 0);
      ctx.lineTo(W - railW, H);
      ctx.stroke();

      ctx.fillStyle = "#fcf9f2";
      const spW = Math.max(10, Math.round(railW * 0.36));
      const spH = Math.max(14, Math.round(spW * 1.45));
      const spGap = Math.max(24, Math.round(spH * 1.8));
      const leftX = Math.round((railW - spW) / 2);
      const rightX = W - railW + Math.round((railW - spW) / 2);

      for (let y = 14; y < H - 10; y += spGap) {
        ctx.beginPath();
        ctx.roundRect(leftX, y, spW, spH, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(rightX, y, spW, spH, 3);
        ctx.fill();
      }

      const topPad = Math.round(H * 0.032);
      const footerH = Math.max(76, Math.round(H * 0.1));
      const gap = Math.max(14, Math.round(H * 0.02));
      const slotW = W - railW * 2 - 4;
      const slotH = Math.floor((H - topPad - footerH - gap * 3) / 4);

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            railW + 2,
            topPad + i * (slotH + gap),
            slotW,
            slotH,
            filter,
            lens,
            cameraSettings,
            colorGrading,
            "rgba(255,255,255,0.12)",
            1
          );
        }
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "#d4d4d4";
      ctx.font = `${Math.max(18, Math.round(W * 0.055))}px ${fontName}`;
      ctx.fillText(captionText || "SOUVENIR", W / 2, H - footerH * 0.56);

      ctx.fillStyle = "#8a8a8a";
      ctx.font = `${Math.max(12, Math.round(W * 0.036))}px ${fontName}`;
      ctx.fillText(dateText, W / 2, H - footerH * 0.22);
    } else {
      // Horizontal Cinema Filmstrip (sprockets on top & bottom)
      const railH = Math.max(36, Math.round(H * 0.12));
      ctx.strokeStyle = "#2c2c2c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, railH);
      ctx.lineTo(W, railH);
      ctx.moveTo(0, H - railH);
      ctx.lineTo(W, H - railH);
      ctx.stroke();

      ctx.fillStyle = "#fcf9f2";
      const spH = Math.max(12, Math.round(railH * 0.38));
      const spW = Math.max(16, Math.round(spH * 1.45));
      const spGap = Math.max(28, Math.round(spW * 1.85));
      const topY = Math.round((railH - spH) / 2);
      const botY = H - railH + Math.round((railH - spH) / 2);

      for (let x = 18; x < W - 12; x += spGap) {
        ctx.beginPath();
        ctx.roundRect(x, topY, spW, spH, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(x, botY, spW, spH, 3);
        ctx.fill();
      }

      const sidePad = Math.round(W * 0.035);
      const gap = Math.round(W * 0.018);
      const footerStripH = Math.round(H * 0.07);
      const slotW = Math.floor((W - sidePad * 2 - gap * 3) / 4);
      const slotH = H - railH * 2 - footerStripH;

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            sidePad + i * (slotW + gap),
            railH + Math.round(footerStripH * 0.25),
            slotW,
            slotH,
            filter,
            lens,
            cameraSettings,
            colorGrading,
            "rgba(255,255,255,0.12)",
            1
          );
        }
      }

      ctx.fillStyle = "#c4c4c4";
      ctx.font = `${Math.max(14, Math.round(H * 0.032))}px ${fontName}`;
      ctx.textAlign = "left";
      ctx.fillText(captionText || "SOUVENIR", sidePad, H - railH - Math.round(footerStripH * 0.18));
      ctx.textAlign = "right";
      ctx.fillStyle = "#8a8a8a";
      ctx.fillText(dateText, W - sidePad, H - railH - Math.round(footerStripH * 0.18));
    }
  } else if (layout.id === "postcard") {
    ctx.fillStyle = "#f4ebd0";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(100, 75, 45, 0.04)";
    for (let i = 0; i < 500; i++) {
      ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }

    const isPortraitCard = H > W * 0.92;
    const pad = Math.round(minDim * 0.065);

    if (!isPortraitCard) {
      // Landscape classic postcard
      const divX = Math.round(W * 0.6);
      ctx.strokeStyle = "rgba(99, 72, 50, 0.3)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(divX, pad);
      ctx.lineTo(divX, H - pad);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#634832";
      ctx.font = `${Math.max(14, Math.round(minDim * 0.03))}px 'Playfair Display', serif`;
      ctx.letterSpacing = "5px";
      ctx.textAlign = "center";
      ctx.fillText("CARTE POSTALE", divX / 2, pad + 18);
      ctx.letterSpacing = "0px";

      ctx.strokeStyle = "#634832";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(divX * 0.32, pad + 28);
      ctx.lineTo(divX * 0.68, pad + 28);
      ctx.stroke();

      const gap = Math.round(W * 0.025);
      const slotW = Math.floor((divX - pad * 2 - gap) / 2);
      const photoTop = pad + 48;
      const footerH = Math.round(H * 0.2);
      const slotH = H - photoTop - footerH;

      for (let i = 0; i < 2; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            pad + i * (slotW + gap),
            photoTop,
            slotW,
            slotH,
            filter,
            lens,
            cameraSettings,
            colorGrading,
            "rgba(0, 0, 0, 0.12)",
            2
          );
        }
      }

      // Stamp & Address lines on right
      const stampW = Math.max(72, Math.round(W * 0.105));
      const stampH = Math.round(stampW * 1.24);
      const stampX = W - pad - stampW;
      const stampY = pad + 8;
      drawPostageStampAndPostmark(ctx, stampX, stampY, stampW, stampH, dateText, "#f4ebd0");

      ctx.strokeStyle = "rgba(99, 72, 50, 0.25)";
      ctx.lineWidth = 1.5;
      const addrStartY = stampY + stampH + Math.round(H * 0.15);
      for (let k = 0; k < 4; k++) {
        const ly = addrStartY + k * Math.round(H * 0.085);
        if (ly < H - pad) {
          ctx.beginPath();
          ctx.moveTo(divX + pad * 0.7, ly);
          ctx.lineTo(W - pad, ly);
          ctx.stroke();
        }
      }

      ctx.textAlign = "center";
      ctx.font = `${Math.max(22, Math.round(minDim * 0.052))}px ${fontName}`;
      ctx.fillStyle = "#634832";
      ctx.fillText(captionText || "Greetings", divX / 2, H - footerH * 0.52);

      ctx.font = `${Math.max(13, Math.round(minDim * 0.028))}px ${fontName}`;
      ctx.fillStyle = "rgba(99, 72, 50, 0.72)";
      ctx.fillText(dateText, divX / 2, H - footerH * 0.2);
    } else {
      // Portrait / Square Postcard layout
      ctx.fillStyle = "#634832";
      ctx.font = `${Math.max(15, Math.round(W * 0.026))}px 'Playfair Display', serif`;
      ctx.letterSpacing = "5px";
      ctx.textAlign = "center";
      ctx.fillText("CARTE POSTALE", W / 2, pad + 18);
      ctx.letterSpacing = "0px";

      const gap = Math.round(W * 0.03);
      const slotW = Math.floor((W - pad * 2 - gap) / 2);
      const photoTop = pad + 42;
      const slotH = Math.round(H * 0.44);

      for (let i = 0; i < 2; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            pad + i * (slotW + gap),
            photoTop,
            slotW,
            slotH,
            filter,
            lens,
            cameraSettings,
            colorGrading,
            "rgba(0,0,0,0.12)",
            2
          );
        }
      }

      const divY = photoTop + slotH + Math.round(H * 0.04);
      ctx.strokeStyle = "rgba(99, 72, 50, 0.3)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(pad, divY);
      ctx.lineTo(W - pad, divY);
      ctx.stroke();
      ctx.setLineDash([]);

      const stampW = Math.max(76, Math.round(W * 0.12));
      const stampH = Math.round(stampW * 1.24);
      drawPostageStampAndPostmark(ctx, W - pad - stampW, divY + 26, stampW, stampH, dateText, "#f4ebd0");

      ctx.textAlign = "left";
      ctx.font = `${Math.max(26, Math.round(W * 0.048))}px ${fontName}`;
      ctx.fillStyle = "#634832";
      ctx.fillText(captionText || "Greetings", pad, divY + Math.round(H * 0.12));

      ctx.font = `${Math.max(14, Math.round(W * 0.024))}px ${fontName}`;
      ctx.fillStyle = "rgba(99, 72, 50, 0.72)";
      ctx.fillText(dateText, pad, divY + Math.round(H * 0.17));

      ctx.strokeStyle = "rgba(99, 72, 50, 0.25)";
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const ly = divY + stampH + 56 + k * 42;
        if (ly < H - pad) {
          ctx.beginPath();
          ctx.moveTo(pad, ly);
          ctx.lineTo(W - pad, ly);
          ctx.stroke();
        }
      }
    }
  } else {
    // Warm off-white photographic paper for Polaroid, Single, Strip3, Grid2x2
    ctx.fillStyle = "#FAF8F5";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(0,0,0,0.02)";
    for (let i = 0; i < 350; i++) {
      ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
    }

    if (layout.id === "polaroid") {
      const pad = Math.round(minDim * 0.072);
      const footerH = Math.max(96, Math.round(H * 0.175));
      const slotW = W - pad * 2;
      const slotH = Math.max(120, H - pad - footerH);

      if (loadedImages[0]) {
        renderStyledPhotoSlot(
          ctx,
          loadedImages[0],
          pad,
          pad,
          slotW,
          slotH,
          filter,
          lens,
          cameraSettings,
          colorGrading,
          "rgba(0, 0, 0, 0.12)",
          2
        );
      }

      ctx.fillStyle = "#2d241e";
      ctx.textAlign = "center";
      ctx.font = `${Math.max(26, Math.round(minDim * 0.055))}px ${fontName}`;
      ctx.fillText(captionText || "Retro Memories", W / 2, pad + slotH + footerH * 0.52);

      ctx.fillStyle = "rgba(45, 36, 30, 0.62)";
      ctx.font = `${Math.max(13, Math.round(minDim * 0.024))}px ${fontName}`;
      ctx.textAlign = "right";
      ctx.fillText(dateText, W - pad, H - Math.max(20, pad * 0.6));
    } else if (layout.id === "single") {
      const pad = Math.round(minDim * 0.045);
      const footerH = Math.max(64, Math.round(H * 0.088));
      const slotW = W - pad * 2;
      const slotH = Math.max(120, H - pad - footerH);

      if (loadedImages[0]) {
        renderStyledPhotoSlot(
          ctx,
          loadedImages[0],
          pad,
          pad,
          slotW,
          slotH,
          filter,
          lens,
          cameraSettings,
          colorGrading,
          "rgba(0, 0, 0, 0.1)",
          1.5
        );
      }

      const textY = pad + slotH + footerH * 0.58;
      ctx.fillStyle = "#2d241e";
      ctx.textAlign = "left";
      ctx.font = `${Math.max(22, Math.round(minDim * 0.04))}px ${fontName}`;
      ctx.fillText(captionText || "Studio Frame", pad, textY);

      ctx.fillStyle = "rgba(45, 36, 30, 0.6)";
      ctx.textAlign = "right";
      ctx.font = `${Math.max(13, Math.round(minDim * 0.022))}px ${fontName}`;
      ctx.fillText(dateText, W - pad, textY);
    } else if (layout.id === "strip3") {
      const pad = Math.round(minDim * 0.065);
      const footerH = Math.max(76, Math.round(H * 0.1));
      const gap = Math.round(minDim * 0.032);
      const isHorizontal = W > H * 1.15;

      if (!isHorizontal) {
        const slotW = W - pad * 2;
        const slotH = Math.floor((H - pad - footerH - gap * 2) / 3);
        for (let i = 0; i < 3; i++) {
          const img = loadedImages[i] || loadedImages[0];
          if (img) {
            renderStyledPhotoSlot(
              ctx,
              img,
              pad,
              pad + i * (slotH + gap),
              slotW,
              slotH,
              filter,
              lens,
              cameraSettings,
              colorGrading,
              "rgba(0, 0, 0, 0.1)",
              1.5
            );
          }
        }
      } else {
        const slotW = Math.floor((W - pad * 2 - gap * 2) / 3);
        const slotH = H - pad - footerH;
        for (let i = 0; i < 3; i++) {
          const img = loadedImages[i] || loadedImages[0];
          if (img) {
            renderStyledPhotoSlot(
              ctx,
              img,
              pad + i * (slotW + gap),
              pad,
              slotW,
              slotH,
              filter,
              lens,
              cameraSettings,
              colorGrading,
              "rgba(0, 0, 0, 0.1)",
              1.5
            );
          }
        }
      }

      ctx.fillStyle = "#2d241e";
      ctx.textAlign = "center";
      ctx.font = `${Math.max(22, Math.round(minDim * 0.044))}px ${fontName}`;
      ctx.fillText(captionText || "Three Moments", W / 2, H - footerH * 0.52);

      ctx.fillStyle = "rgba(45, 36, 30, 0.6)";
      ctx.font = `${Math.max(12, Math.round(minDim * 0.023))}px ${fontName}`;
      ctx.fillText(dateText, W / 2, H - footerH * 0.2);
    } else if (layout.id === "grid2x2") {
      const pad = Math.round(minDim * 0.062);
      const footerH = Math.max(72, Math.round(H * 0.11));
      const gap = Math.round(minDim * 0.038);
      const slotW = Math.floor((W - pad * 2 - gap) / 2);
      const slotH = Math.floor((H - pad - footerH - gap) / 2);

      const coords = [
        { x: pad, y: pad },
        { x: pad + slotW + gap, y: pad },
        { x: pad, y: pad + slotH + gap },
        { x: pad + slotW + gap, y: pad + slotH + gap },
      ];

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            coords[i].x,
            coords[i].y,
            slotW,
            slotH,
            filter,
            lens,
            cameraSettings,
            colorGrading,
            "rgba(0, 0, 0, 0.1)",
            2
          );
        }
      }

      ctx.fillStyle = "#2d241e";
      ctx.textAlign = "center";
      ctx.font = `${Math.max(22, Math.round(minDim * 0.044))}px ${fontName}`;
      ctx.fillText(captionText || "Memories", W / 2, H - footerH * 0.52);

      ctx.fillStyle = "rgba(45, 36, 30, 0.6)";
      ctx.font = `${Math.max(12, Math.round(minDim * 0.023))}px ${fontName}`;
      ctx.fillText(dateText, W / 2, H - footerH * 0.2);
    }
  }

  // Subtle outer paper grain
  createGrainPattern(ctx, W, H, 0.45);

  return canvas.toDataURL("image/png");
}
