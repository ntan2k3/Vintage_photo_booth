import {
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  DEFAULT_FRAME_APPEARANCE,
  FRAME_SIZES,
} from "../data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FrameAppearance,
  FrameLayout,
  FramePatternStyle,
  FrameSizeOption,
} from "../types";
import {
  applyLightroomGradingToCanvas,
  buildCombinedCssFilter,
  computeEffectiveEdgeBlur,
  computeGrainIntensity,
  computeKelvinTint,
  hasActiveColorGrading,
} from "./optics";

export type RenderQualityMode = "preview" | "export";

export interface CompiledCanvasDimensions {
  baseW: number;
  baseH: number;
  outputW: number;
  outputH: number;
  renderScale: number;
}

/**
 * Tính toán kích thước xuất ảnh thực tế (HD 2K-3.8K cho file tải về, hoặc nhẹ mượt cho xem trước trực tiếp).
 * @param layout Bố cục khung ảnh
 * @param frameSize Tùy chọn tỷ lệ kích thước
 * @param renderMode Chế độ kết xuất ("preview" hoặc "export")
 * @returns Kích thước gốc, kích thước xuất và hệ số nhân độ nét
 * Created by: ntan - 06/12/2026
 */
export function computeCompiledDimensions(
  layout: FrameLayout,
  frameSize: FrameSizeOption = FRAME_SIZES[0],
  renderMode: RenderQualityMode = "export"
): CompiledCanvasDimensions {
  const baseW = frameSize.width > 0 ? frameSize.width : layout.width;
  const baseH = frameSize.height > 0 ? frameSize.height : layout.height;

  let renderScale = 1;
  if (renderMode === "preview") {
    const minEdge = Math.min(baseW, baseH);
    renderScale = minEdge < 460 ? 1.4 : 1;
  } else {
    const targetLongEdge = layout.photoSlots >= 3 ? 3400 : 2560;
    const targetShortEdge = layout.photoSlots >= 3 ? 1320 : 1800;
    const rawScale = Math.max(
      2.2,
      targetLongEdge / Math.max(baseW, baseH),
      targetShortEdge / Math.min(baseW, baseH)
    );
    const maxSafeEdge = 3840 / Math.max(baseW, baseH);
    const maxSafeArea = Math.sqrt(10_000_000 / (baseW * baseH));
    renderScale = Math.max(1, Number(Math.min(rawScale, 4.0, maxSafeEdge, maxSafeArea).toFixed(2)));
  }

  return {
    baseW,
    baseH,
    outputW: Math.max(1, Math.round(baseW * renderScale)),
    outputH: Math.max(1, Math.round(baseH * renderScale)),
    renderScale,
  };
}

interface ResolvedFramePalette {
  bgColor: string;
  isDark: boolean;
  textColor: string;
  subTextColor: string;
  accentColor: string;
  slotBorderColor: string;
  patternColor: string;
  sprocketColor: string;
  cornerColor: string;
}

/**
 * Tính độ sáng tương đối (0..1) từ mã màu hex để tự động chọn màu chữ tương phản trên khung ảnh.
 * @param hex Mã màu hex dạng #RRGGBB
 * @returns Giá trị độ sáng từ 0 (tối) đến 1 (sáng)
 * Created by: ntan - 06/12/2026
 */
function getHexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return 0.9;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Xác định bảng màu chữ, viền, họa tiết và lỗ phim tương ứng với bố cục và màu khung người dùng chọn.
 * @param layoutId ID của bố cục khung ảnh
 * @param appearance Cấu hình màu sắc và kiểu khung hiện tại
 * @returns Bảng màu đầy đủ để vẽ khung ảnh trên canvas
 * Created by: ntan - 06/12/2026
 */
function resolveFramePalette(
  layoutId: string,
  appearance: FrameAppearance
): ResolvedFramePalette {
  const defaultBg =
    layoutId === "filmstrip" ? "#161616" : layoutId === "postcard" ? "#f4ebd0" : "#FAF8F5";
  const bgColor =
    appearance.backgroundColor && appearance.backgroundColor !== "auto"
      ? appearance.backgroundColor
      : defaultBg;

  const isDark = getHexLuminance(bgColor) < 0.45;
  const isPostcardWarm = layoutId === "postcard" && !isDark;

  if (isDark) {
    return {
      bgColor,
      isDark: true,
      textColor: "#f4ebd0",
      subTextColor: "rgba(244, 235, 208, 0.7)",
      accentColor: "rgba(212, 175, 55, 0.72)",
      slotBorderColor: "rgba(255, 255, 255, 0.16)",
      patternColor: "rgba(255, 255, 255, 0.1)",
      sprocketColor: "#fcf9f2",
      cornerColor: "#d4af37",
    };
  }

  return {
    bgColor,
    isDark: false,
    textColor: isPostcardWarm ? "#634832" : "#2d241e",
    subTextColor: isPostcardWarm ? "rgba(99, 72, 50, 0.72)" : "rgba(45, 36, 30, 0.62)",
    accentColor: isPostcardWarm ? "rgba(99, 72, 50, 0.5)" : "rgba(99, 72, 50, 0.48)",
    slotBorderColor: "rgba(0, 0, 0, 0.12)",
    patternColor: "rgba(45, 36, 30, 0.09)",
    sprocketColor: "#231d19",
    cornerColor: "#4a3728",
  };
}

/**
 * Vẽ nền khung ảnh kèm các họa tiết nền (chấm bi, ca-rô viền, viền kép hoặc ký hiệu rìa phim 35mm).
 * @param ctx Ngữ cảnh vẽ 2D của canvas chính
 * @param W Chiều rộng khung ảnh
 * @param H Chiều cao khung ảnh
 * @param style Kiểu trang trí khung được chọn
 * @param palette Bảng màu đã tính theo nền khung
 * Created by: ntan - 06/12/2026
 */
function drawFrameBackgroundAndDecorations(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  style: FramePatternStyle,
  palette: ResolvedFramePalette
) {
  const minDim = Math.min(W, H);

  ctx.fillStyle = palette.bgColor;
  ctx.fillRect(0, 0, W, H);

  // Vân giấy mịn tinh tế
  ctx.fillStyle = palette.isDark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.025)";
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2);
  }

  if (style === "polka") {
    ctx.save();
    ctx.fillStyle = palette.patternColor;
    const spacing = Math.max(22, Math.round(minDim * 0.048));
    const dotR = Math.max(2, Math.round(spacing * 0.13));
    for (let row = 0, y = spacing * 0.5; y < H; row++, y += spacing) {
      const offsetX = row % 2 === 0 ? 0 : spacing * 0.5;
      for (let x = offsetX; x < W + spacing; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (style === "checkered") {
    ctx.save();
    const cell = Math.max(8, Math.round(minDim * 0.015));
    ctx.fillStyle = palette.patternColor;
    for (let y = 0, r = 0; y < H; y += cell, r++) {
      for (let x = 0, c = 0; x < W; x += cell, c++) {
        const nearEdge =
          x < cell * 1.3 ||
          x + cell > W - cell * 1.3 ||
          y < cell * 1.3 ||
          y + cell > H - cell * 1.3;
        if (nearEdge && (r + c) % 2 === 0) {
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }
    ctx.restore();
  } else if (style === "double-border") {
    ctx.save();
    const inset1 = Math.max(5, Math.round(minDim * 0.012));
    const inset2 = inset1 + Math.max(3, Math.round(minDim * 0.006));
    ctx.strokeStyle = palette.accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(inset1, inset1, W - inset1 * 2, H - inset1 * 2);
    ctx.lineWidth = 1;
    ctx.strokeRect(inset2, inset2, W - inset2 * 2, H - inset2 * 2);
    ctx.restore();
  }
}

/**
 * Vẽ dải bìa đục lỗ cuộn phim 35mm dọc hoặc ngang giống bố cục Dải Phim 4 Ô và trả về vùng nội dung an toàn bên trong.
 * @param ctx Ngữ cảnh vẽ 2D của canvas chính
 * @param W Chiều rộng khung ảnh
 * @param H Chiều cao khung ảnh
 * @param isHorizontal Cờ xác định khung nằm ngang để vẽ lỗ phim trên/dưới hay trái/phải
 * @param palette Bảng màu đã tính theo nền khung
 * @param showFilmMarks Cờ bật in ký hiệu cuộn phim DX ở mép trong
 * @returns Tọa độ và kích thước vùng nội dung an toàn nằm giữa hai dải lỗ phim
 * Created by: ntan - 06/12/2026
 */
function drawFilmSprocketRails(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isHorizontal: boolean,
  palette: ResolvedFramePalette,
  showFilmMarks: boolean
): { contentX: number; contentY: number; contentW: number; contentH: number } {
  if (!isHorizontal) {
    const railW = Math.max(24, Math.round(W * 0.072));
    ctx.strokeStyle = palette.patternColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(railW, 0);
    ctx.lineTo(railW, H);
    ctx.moveTo(W - railW, 0);
    ctx.lineTo(W - railW, H);
    ctx.stroke();

    ctx.fillStyle = palette.sprocketColor;
    const spW = Math.max(8, Math.round(railW * 0.38));
    const spH = Math.max(12, Math.round(spW * 1.45));
    const spGap = Math.max(22, Math.round(spH * 1.8));
    const leftX = Math.round((railW - spW) / 2);
    const rightX = W - railW + Math.round((railW - spW) / 2);

    for (let y = 12; y < H - 10; y += spGap) {
      ctx.beginPath();
      ctx.roundRect(leftX, y, spW, spH, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(rightX, y, spW, spH, 3);
      ctx.fill();
    }

    const contentX = railW;
    const contentW = W - railW * 2;
    if (showFilmMarks) {
      ctx.save();
      ctx.fillStyle = palette.accentColor;
      ctx.font = `bold ${Math.max(8, Math.round(Math.min(contentW, H) * 0.015))}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText("KODAK 400TX · DX", contentX + 8, 13);
      ctx.textAlign = "right";
      ctx.fillText("▲ 01A  ▲ 02A", contentX + contentW - 8, 13);
      if (contentW >= 380) {
        ctx.textAlign = "left";
        ctx.fillText("SAFETY FILM 5063", contentX + 8, H - 7);
      }
      ctx.restore();
    }

    return { contentX, contentY: 0, contentW, contentH: H };
  }

  // Horizontal cinema sprocket rails (top & bottom)
  const railH = Math.max(28, Math.round(H * 0.09));
  ctx.strokeStyle = palette.patternColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, railH);
  ctx.lineTo(W, railH);
  ctx.moveTo(0, H - railH);
  ctx.lineTo(W, H - railH);
  ctx.stroke();

  ctx.fillStyle = palette.sprocketColor;
  const spH = Math.max(10, Math.round(railH * 0.4));
  const spW = Math.max(14, Math.round(spH * 1.45));
  const spGap = Math.max(24, Math.round(spW * 1.85));
  const topY = Math.round((railH - spH) / 2);
  const botY = H - railH + Math.round((railH - spH) / 2);

  for (let x = 16; x < W - 12; x += spGap) {
    ctx.beginPath();
    ctx.roundRect(x, topY, spW, spH, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x, botY, spW, spH, 3);
    ctx.fill();
  }

  const contentY = railH;
  const contentH = H - railH * 2;
  if (showFilmMarks) {
    ctx.save();
    ctx.fillStyle = palette.accentColor;
    ctx.font = `bold ${Math.max(8, Math.round(Math.min(W, contentH) * 0.015))}px monospace`;
    ctx.textAlign = "left";
    ctx.fillText("KODAK 400TX · DX", 12, contentY + 13);
    ctx.textAlign = "right";
    ctx.fillText("▲ 01A  ▲ 02A  SAFETY FILM", W - 12, contentY + 13);
    ctx.restore();
  }

  return { contentX: 0, contentY, contentW: W, contentH };
}

/**
 * Vẽ 4 góc gài ảnh kiểu album lưu niệm cổ điển lên các góc của một ô ảnh.
 * @param ctx Ngữ cảnh vẽ 2D của canvas chính
 * @param dx Tọa độ X của ô ảnh
 * @param dy Tọa độ Y của ô ảnh
 * @param sw Chiều rộng ô ảnh
 * @param sh Chiều cao ô ảnh
 * @param color Màu sắc của góc gài ảnh
 * Created by: ntan - 06/12/2026
 */
function drawPhotoCornerMounts(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  sw: number,
  sh: number,
  color: string
) {
  const size = Math.max(12, Math.round(Math.min(sw, sh) * 0.068));
  const offset = 2;
  ctx.save();
  ctx.fillStyle = color;

  // Top-left
  ctx.beginPath();
  ctx.moveTo(dx - offset, dy - offset);
  ctx.lineTo(dx + size, dy - offset);
  ctx.lineTo(dx - offset, dy + size);
  ctx.closePath();
  ctx.fill();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(dx + sw + offset, dy - offset);
  ctx.lineTo(dx + sw - size, dy - offset);
  ctx.lineTo(dx + sw + offset, dy + size);
  ctx.closePath();
  ctx.fill();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(dx - offset, dy + sh + offset);
  ctx.lineTo(dx + size, dy + sh + offset);
  ctx.lineTo(dx - offset, dy + sh - size);
  ctx.closePath();
  ctx.fill();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(dx + sw + offset, dy + sh + offset);
  ctx.lineTo(dx + sw - size, dy + sh + offset);
  ctx.lineTo(dx + sw + offset, dy + sh - size);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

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
 * Vẽ ảnh lấp đầy vùng chữ nhật đích theo kiểu center-crop ("cover").
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param img Ảnh nguồn cần vẽ
 * @param dx Tọa độ X đích
 * @param dy Tọa độ Y đích
 * @param dw Chiều rộng vùng đích
 * @param dh Chiều cao vùng đích
 * Created by: ntan - 06/12/2026
 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (srcW === 0 || srcH === 0) return;

  const imgRatio = srcW / srcH;
  const targetRatio = dw / dh;

  let sw = srcW;
  let sh = srcH;

  if (imgRatio > targetRatio) {
    sw = srcH * targetRatio;
  } else {
    sh = srcW / targetRatio;
  }

  const sx = (srcW - sw) / 2;
  const sy = (srcH - sh) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Thu nhỏ nhiều bước (step-down halving) khi ảnh gốc lớn hơn vùng đích trên 2 lần để tránh mờ bệt chi tiết
  if (sw > dw * 2.1 || sh > dh * 2.1) {
    let curW = Math.max(1, Math.round(sw));
    let curH = Math.max(1, Math.round(sh));
    let curCanvas = document.createElement("canvas");
    curCanvas.width = curW;
    curCanvas.height = curH;
    let curCtx = curCanvas.getContext("2d");
    if (curCtx) {
      curCtx.imageSmoothingEnabled = true;
      curCtx.imageSmoothingQuality = "high";
      curCtx.drawImage(img, sx, sy, sw, sh, 0, 0, curW, curH);

      while (curW * 0.5 >= dw * 1.15 && curH * 0.5 >= dh * 1.15) {
        const nextW = Math.max(Math.round(dw), Math.round(curW * 0.5));
        const nextH = Math.max(Math.round(dh), Math.round(curH * 0.5));
        const nextCanvas = document.createElement("canvas");
        nextCanvas.width = nextW;
        nextCanvas.height = nextH;
        const nextCtx = nextCanvas.getContext("2d");
        if (!nextCtx) break;
        nextCtx.imageSmoothingEnabled = true;
        nextCtx.imageSmoothingQuality = "high";
        nextCtx.drawImage(curCanvas, 0, 0, curW, curH, 0, 0, nextW, nextH);
        curCanvas = nextCanvas;
        curW = nextW;
        curH = nextH;
      }

      ctx.drawImage(curCanvas, 0, 0, curW, curH, dx, dy, dw, dh);
      return;
    }
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Tạo mẫu hạt phim (film grain) trong bộ nhớ theo cường độ ISO, loại phim và kích thước hạt Lightroom.
 * @param ctx Ngữ cảnh vẽ 2D của canvas
 * @param width Chiều rộng vùng phủ hạt
 * @param height Chiều cao vùng phủ hạt
 * @param intensity Cường độ hạt phim
 * @param grainSize Kích thước hạt phim (0..100, mặc định 25)
 * @param grainResScale Hệ số bù tỷ lệ phân giải khi xuất ảnh HD
 * Created by: ntan - 06/12/2026
 */
function createGrainPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number = 1,
  grainSize: number = 25,
  grainResScale: number = 1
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
    const clampedSize = Math.max(0, Math.min(100, grainSize));
    const scale = (0.65 + (clampedSize / 100) * 1.85) * grainResScale;
    ctx.save();
    ctx.scale(scale, scale);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, Math.ceil(width / scale), Math.ceil(height / scale));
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
 * @param midpoint Điểm giữa vùng chuyển viền tối (0..100, mặc định 50)
 * Created by: ntan - 06/12/2026
 */
function drawVignette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  strength: number = 0.5,
  isLight: boolean = false,
  midpoint: number = 50
) {
  if (strength <= 0) return;
  ctx.save();
  const centerX = x + w / 2;
  const centerY = y + h / 2;
  const radius = Math.sqrt((w / 2) ** 2 + (h / 2) ** 2);
  const clamped = Math.min(0.95, Math.max(0.05, strength));
  const rgb = isLight ? "255, 250, 240" : "0, 0, 0";
  const innerRatio = 0.14 + (Math.max(0, Math.min(100, midpoint)) / 100) * 0.44;

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * innerRatio,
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
 * Kết xuất một ô ảnh hoàn chỉnh với bộ lọc phim, chỉnh màu Lightroom, phơi sáng và hạt phim.
 * @param mainCtx Ngữ cảnh 2D của canvas khung ảnh chính
 * @param img Ảnh gốc của ô ảnh
 * @param dx Tọa độ X trên khung chính
 * @param dy Tọa độ Y trên khung chính
 * @param dw Chiều rộng ô ảnh
 * @param dh Chiều cao ô ảnh
 * @param filter Preset màu phim đang chọn
 * @param settings Thông số máy ảnh (Shutter, Aperture, ISO, EV, Kelvin)
 * @param grading Thông số chỉnh màu Lightroom
 * @param borderColor Màu viền khung ô ảnh
 * @param borderWidth Độ dày viền khung ô ảnh
 * @param frameStyle Phong cách trang trí khung ảnh (bo góc mềm, góc album...)
 * @param cornerColor Màu sắc góc gài ảnh nếu dùng phong cách photo-corners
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
  settings: CameraSettings,
  grading: ColorGrading,
  borderColor: string,
  borderWidth: number,
  frameStyle: FramePatternStyle = "classic",
  cornerColor: string = "#4a3728",
  renderScale: number = 1
) {
  const safeW = Math.max(16, Math.round(dw));
  const safeH = Math.max(16, Math.round(dh));
  const physW = Math.max(16, Math.round(dw * renderScale));
  const physH = Math.max(16, Math.round(dh * renderScale));

  const slotCanvas = document.createElement("canvas");
  slotCanvas.width = physW;
  slotCanvas.height = physH;
  const sCtx = slotCanvas.getContext("2d");

  if (!sCtx) return;

  // 1. Apply film CSS filter + camera exposure brightness (without doubling Lightroom sliders)
  const combinedCss = buildCombinedCssFilter(filter, settings);
  sCtx.save();
  if (combinedCss !== "none") {
    sCtx.filter = combinedCss;
  }
  drawImageCover(sCtx, img, 0, 0, physW, physH);
  sCtx.restore();

  // 2. Apply pixel-accurate Lightroom grading + gentle post-resample crispness recovery
  const crispBoost = renderScale >= 1.5 ? 12 : 8;
  if (hasActiveColorGrading(grading) || grading.sharpness >= 0) {
    applyLightroomGradingToCanvas(slotCanvas, grading, crispBoost);
  }

  // 3. Peripheral shallow aperture edge blur
  const edgeBlur = computeEffectiveEdgeBlur(settings);
  if (edgeBlur > 0.05) {
    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = physW;
    blurCanvas.height = physH;
    const bCtx = blurCanvas.getContext("2d");
    if (bCtx) {
      bCtx.filter = `blur(${(edgeBlur * 6 * renderScale).toFixed(1)}px)`;
      bCtx.drawImage(slotCanvas, 0, 0);

      bCtx.globalCompositeOperation = "destination-out";
      const radialMask = bCtx.createRadialGradient(
        physW / 2,
        physH / 2,
        Math.min(physW, physH) * 0.22,
        physW / 2,
        physH / 2,
        Math.max(physW, physH) * 0.65
      );
      radialMask.addColorStop(0, "rgba(0,0,0,1)");
      radialMask.addColorStop(0.65, "rgba(0,0,0,0.4)");
      radialMask.addColorStop(1, "rgba(0,0,0,0)");
      bCtx.fillStyle = radialMask;
      bCtx.fillRect(0, 0, physW, physH);

      sCtx.save();
      sCtx.globalAlpha = Math.min(0.85, edgeBlur + 0.15);
      sCtx.drawImage(blurCanvas, 0, 0);
      sCtx.restore();
    }
  }

  // 4. CineStill halation glow
  if (filter.halation) {
    const bloomCanvas = document.createElement("canvas");
    bloomCanvas.width = physW;
    bloomCanvas.height = physH;
    const blCtx = bloomCanvas.getContext("2d");
    if (blCtx) {
      blCtx.filter = `blur(${(10 * renderScale).toFixed(1)}px) brightness(1.15)`;
      blCtx.drawImage(slotCanvas, 0, 0);

      sCtx.save();
      sCtx.globalCompositeOperation = "screen";
      sCtx.globalAlpha = 0.16;
      sCtx.drawImage(bloomCanvas, 0, 0);

      sCtx.fillStyle = "rgba(255, 65, 35, 0.10)";
      sCtx.fillRect(0, 0, physW, physH);
      sCtx.restore();
    }
  }

  // 5. Film split-tone tint overlay & matte shadow fade
  if (filter.tintColor) {
    sCtx.save();
    sCtx.globalCompositeOperation = filter.tintBlend || "soft-light";
    sCtx.fillStyle = filter.tintColor;
    sCtx.fillRect(0, 0, physW, physH);
    sCtx.restore();
  }

  if (filter.fadeOverlay) {
    sCtx.save();
    sCtx.globalCompositeOperation = "lighten";
    sCtx.fillStyle = filter.fadeOverlay;
    sCtx.fillRect(0, 0, physW, physH);
    sCtx.restore();
  }

  // 6. Kelvin white balance tint from camera settings
  const kelvinTint = computeKelvinTint(settings.kelvin);
  if (kelvinTint) {
    sCtx.save();
    sCtx.globalCompositeOperation = "soft-light";
    sCtx.fillStyle = kelvinTint.color;
    sCtx.fillRect(0, 0, physW, physH);
    sCtx.restore();
  }

  // 7. Combined vignette (Film + Lightroom Vignette & Midpoint sliders)
  const baseVignette = filter.vignette ? filter.vignetteStrength ?? 0.5 : 0;
  if (grading.vignette > 0) {
    if (baseVignette > 0) {
      drawVignette(sCtx, 0, 0, physW, physH, baseVignette, false, 50);
    }
    drawVignette(
      sCtx,
      0,
      0,
      physW,
      physH,
      (grading.vignette / 100) * 0.75,
      true,
      grading.vignetteMidpoint
    );
  } else {
    const darkVignette = Math.min(0.92, baseVignette + (Math.abs(grading.vignette) / 100) * 0.78);
    if (darkVignette > 0) {
      drawVignette(
        sCtx,
        0,
        0,
        physW,
        physH,
        darkVignette,
        false,
        grading.vignette !== 0 ? grading.vignetteMidpoint : 50
      );
    }
  }

  // 8. Per-slot fine film grain driven by ISO + film stock + Lightroom grain & grainSize
  const grainIntensity = computeGrainIntensity(filter, settings, grading);
  const slotGrainScale = Math.max(1, Math.pow(renderScale, 0.5));
  createGrainPattern(sCtx, physW, physH, grainIntensity, grading.grainSize, slotGrainScale);

  // Composite finished HiDPI slot onto main frame
  const isRounded = frameStyle === "rounded-matte";
  const radius = isRounded ? Math.max(10, Math.round(Math.min(safeW, safeH) * 0.045)) : 0;

  mainCtx.save();
  mainCtx.imageSmoothingEnabled = true;
  mainCtx.imageSmoothingQuality = "high";
  if (isRounded) {
    mainCtx.shadowColor = "rgba(0, 0, 0, 0.22)";
    mainCtx.shadowBlur = 14;
    mainCtx.shadowOffsetY = 5;
    mainCtx.beginPath();
    mainCtx.roundRect(dx, dy, safeW, safeH, radius);
    mainCtx.fillStyle = "#000000";
    mainCtx.fill();
    mainCtx.shadowColor = "transparent";

    mainCtx.beginPath();
    mainCtx.roundRect(dx, dy, safeW, safeH, radius);
    mainCtx.clip();
  }

  mainCtx.drawImage(slotCanvas, dx, dy, safeW, safeH);
  mainCtx.restore();

  mainCtx.save();
  mainCtx.strokeStyle = borderColor;
  mainCtx.lineWidth = borderWidth;
  if (isRounded) {
    mainCtx.beginPath();
    mainCtx.roundRect(dx, dy, safeW, safeH, radius);
    mainCtx.stroke();
  } else {
    mainCtx.strokeRect(dx, dy, safeW, safeH);
  }
  mainCtx.restore();

  if (frameStyle === "photo-corners") {
    drawPhotoCornerMounts(mainCtx, dx, dy, safeW, safeH, cornerColor);
  }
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
 * @param inkColor Màu mực in trên tem và dấu bưu điện
 * Created by: ntan - 06/12/2026
 */
function drawPostageStampAndPostmark(
  ctx: CanvasRenderingContext2D,
  stampX: number,
  stampY: number,
  stampW: number,
  stampH: number,
  dateText: string,
  cardBg: string,
  inkColor: string = "#634832"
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

  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.globalAlpha = 0.52;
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
 * Ghép các ảnh đã chụp hoặc tải lên thành khung ảnh Vintage hoàn chỉnh với bố cục, kích thước, màu khung, style viền, màu phim và chữ viết tay.
 * @param images Danh sách ảnh đầu vào dạng Data URL
 * @param filter Preset màu phim áp dụng
 * @param layout Bố cục khung ảnh (Polaroid, Filmstrip, Postcard, ...)
 * @param captionText Nội dung chú thích hiển thị trên khung
 * @param captionFont Phông chữ cho chú thích và ngày tháng
 * @param dateText Chuỗi ngày tháng kỷ niệm
 * @param cameraSettings Thông số máy ảnh thủ công/tự động
 * @param colorGrading Thông số chỉnh màu Lightroom
 * @param frameSize Tùy chọn tỷ lệ và kích thước xuất ảnh
 * @param frameAppearance Tùy chọn màu nền và kiểu trang trí khung ảnh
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
  cameraSettings: CameraSettings = DEFAULT_CAMERA_SETTINGS,
  colorGrading: ColorGrading = DEFAULT_COLOR_GRADING,
  frameSize: FrameSizeOption = FRAME_SIZES[0],
  frameAppearance: FrameAppearance = DEFAULT_FRAME_APPEARANCE,
  options: { renderMode?: RenderQualityMode; qualityScale?: number } = {}
): Promise<string> {
  const renderMode = options.renderMode ?? "export";
  const dims = computeCompiledDimensions(layout, frameSize, renderMode);
  const renderScale = options.qualityScale ?? dims.renderScale;
  const W = dims.baseW;
  const H = dims.baseH;
  const minDim = Math.min(W, H);

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(W * renderScale));
  canvas.height = Math.max(1, Math.round(H * renderScale));
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get 2D context");
  }

  ctx.save();
  ctx.scale(renderScale, renderScale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  let fontName = "Inter, sans-serif";
  if (captionFont === "caveat") fontName = "Caveat, cursive";
  else if (captionFont === "special-elite") fontName = "Special Elite, monospace";
  else if (captionFont === "playfair") fontName = "Playfair Display, serif";
  else if (captionFont === "space-grotesk") fontName = "Space Grotesk, sans-serif";

  const palette = resolveFramePalette(layout.id, frameAppearance);
  const frameStyle = frameAppearance.style;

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

  // 2. Render Background & Frame Style Decorations tailored to (W, H)
  drawFrameBackgroundAndDecorations(ctx, W, H, frameStyle, palette);

  const isHorizontal = W > H * 1.15;
  const hasFilmRails = layout.id === "filmstrip" || frameStyle === "film-margin";
  const { contentX, contentY, contentW, contentH } = hasFilmRails
    ? drawFilmSprocketRails(ctx, W, H, isHorizontal, palette, frameStyle === "film-margin")
    : { contentX: 0, contentY: 0, contentW: W, contentH: H };
  const cMin = Math.min(contentW, contentH);
  const topMarkPad = frameStyle === "film-margin" ? Math.max(16, Math.round(cMin * 0.024)) : 0;

  if (layout.id === "filmstrip") {
    if (!isHorizontal) {
      const topPad = Math.max(topMarkPad + 4, Math.round(contentH * 0.022));
      const footerH = Math.max(58, Math.round(contentH * 0.078));
      const gap = Math.max(10, Math.round(contentH * 0.014));
      const slotW = contentW - 4;
      const slotH = Math.floor((contentH - topPad - footerH - gap * 3) / 4);

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            contentX + 2,
            contentY + topPad + i * (slotH + gap),
            slotW,
            slotH,
            filter,
            cameraSettings,
            colorGrading,
            palette.slotBorderColor,
            1,
            frameStyle,
            palette.cornerColor,
            renderScale
          );
        }
      }

      ctx.textAlign = "center";
      ctx.fillStyle = palette.textColor;
      ctx.font = `${Math.max(17, Math.round(contentW * 0.055))}px ${fontName}`;
      ctx.fillText(
        captionText || "SOUVENIR",
        contentX + contentW / 2,
        contentY + contentH - footerH * 0.56
      );

      ctx.fillStyle = palette.subTextColor;
      ctx.font = `${Math.max(11, Math.round(contentW * 0.036))}px ${fontName}`;
      ctx.fillText(dateText, contentX + contentW / 2, contentY + contentH - footerH * 0.24);
    } else {
      const sidePad = Math.round(contentW * 0.025);
      const gap = Math.round(contentW * 0.013);
      const footerStripH = Math.round(contentH * 0.072);
      const topPad = Math.max(topMarkPad + 2, Math.round(footerStripH * 0.25));
      const slotW = Math.floor((contentW - sidePad * 2 - gap * 3) / 4);
      const slotH = contentH - topPad - Math.round(footerStripH * 0.75);

      for (let i = 0; i < 4; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            contentX + sidePad + i * (slotW + gap),
            contentY + topPad,
            slotW,
            slotH,
            filter,
            cameraSettings,
            colorGrading,
            palette.slotBorderColor,
            1,
            frameStyle,
            palette.cornerColor,
            renderScale
          );
        }
      }

      ctx.fillStyle = palette.textColor;
      ctx.font = `${Math.max(14, Math.round(contentH * 0.036))}px ${fontName}`;
      ctx.textAlign = "left";
      ctx.fillText(
        captionText || "SOUVENIR",
        contentX + sidePad,
        contentY + contentH - Math.round(footerStripH * 0.2)
      );
      ctx.textAlign = "right";
      ctx.fillStyle = palette.subTextColor;
      ctx.fillText(
        dateText,
        contentX + contentW - sidePad,
        contentY + contentH - Math.round(footerStripH * 0.2)
      );
    }
  } else if (layout.id === "postcard") {
    const isPortraitCard = H > W * 0.92;
    const pad = Math.round(cMin * 0.044);

    if (!isPortraitCard) {
      // Landscape classic postcard
      const leftZoneW = Math.round(contentW * 0.63);
      const divX = contentX + leftZoneW;
      ctx.strokeStyle = palette.accentColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(divX, contentY + pad);
      ctx.lineTo(divX, contentY + contentH - pad);
      ctx.stroke();
      ctx.setLineDash([]);

      const headerTop = contentY + pad + topMarkPad * 0.55;
      ctx.fillStyle = palette.textColor;
      ctx.font = `${Math.max(13, Math.round(cMin * 0.026))}px 'Playfair Display', serif`;
      ctx.letterSpacing = "4px";
      ctx.textAlign = "center";
      ctx.fillText("CARTE POSTALE", contentX + leftZoneW / 2, headerTop + 14);
      ctx.letterSpacing = "0px";

      ctx.strokeStyle = palette.textColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(contentX + leftZoneW * 0.32, headerTop + 23);
      ctx.lineTo(contentX + leftZoneW * 0.68, headerTop + 23);
      ctx.stroke();

      const gap = Math.round(contentW * 0.018);
      const slotW = Math.floor((leftZoneW - pad * 2 - gap) / 2);
      const photoTop = headerTop + 34;
      const footerH = Math.round(contentH * 0.155);
      const slotH = contentY + contentH - photoTop - footerH;

      for (let i = 0; i < 2; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            contentX + pad + i * (slotW + gap),
            photoTop,
            slotW,
            slotH,
            filter,
            cameraSettings,
            colorGrading,
            palette.slotBorderColor,
            2,
            frameStyle,
            palette.cornerColor,
            renderScale
          );
        }
      }

      // Stamp & Address lines on right
      const stampW = Math.max(66, Math.round(contentW * 0.105));
      const stampH = Math.round(stampW * 1.24);
      const stampX = contentX + contentW - pad - stampW;
      const stampY = headerTop + 6;
      drawPostageStampAndPostmark(
        ctx,
        stampX,
        stampY,
        stampW,
        stampH,
        dateText,
        palette.bgColor,
        palette.textColor
      );

      ctx.strokeStyle = palette.accentColor;
      ctx.lineWidth = 1.5;
      const addrStartY = stampY + stampH + Math.round(contentH * 0.14);
      for (let k = 0; k < 4; k++) {
        const ly = addrStartY + k * Math.round(contentH * 0.085);
        if (ly < contentY + contentH - pad) {
          ctx.beginPath();
          ctx.moveTo(divX + pad * 0.7, ly);
          ctx.lineTo(contentX + contentW - pad, ly);
          ctx.stroke();
        }
      }

      ctx.textAlign = "center";
      ctx.font = `${Math.max(22, Math.round(cMin * 0.052))}px ${fontName}`;
      ctx.fillStyle = palette.textColor;
      ctx.fillText(captionText || "Greetings", contentX + leftZoneW / 2, contentY + contentH - footerH * 0.52);

      ctx.font = `${Math.max(13, Math.round(cMin * 0.028))}px ${fontName}`;
      ctx.fillStyle = palette.subTextColor;
      ctx.fillText(dateText, contentX + leftZoneW / 2, contentY + contentH - footerH * 0.2);
    } else {
      // Portrait / Square Postcard layout
      const headerTop = contentY + pad + topMarkPad * 0.55;
      ctx.fillStyle = palette.textColor;
      ctx.font = `${Math.max(14, Math.round(contentW * 0.026))}px 'Playfair Display', serif`;
      ctx.letterSpacing = "4px";
      ctx.textAlign = "center";
      ctx.fillText("CARTE POSTALE", contentX + contentW / 2, headerTop + 14);
      ctx.letterSpacing = "0px";

      const gap = Math.round(contentW * 0.02);
      const slotW = Math.floor((contentW - pad * 2 - gap) / 2);
      const photoTop = headerTop + 30;
      const slotH = Math.round(contentH * 0.5);

      for (let i = 0; i < 2; i++) {
        const img = loadedImages[i] || loadedImages[0];
        if (img) {
          renderStyledPhotoSlot(
            ctx,
            img,
            contentX + pad + i * (slotW + gap),
            photoTop,
            slotW,
            slotH,
            filter,
            cameraSettings,
            colorGrading,
            palette.slotBorderColor,
            2,
            frameStyle,
            palette.cornerColor,
            renderScale
          );
        }
      }

      const divY = photoTop + slotH + Math.round(contentH * 0.04);
      ctx.strokeStyle = palette.accentColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(contentX + pad, divY);
      ctx.lineTo(contentX + contentW - pad, divY);
      ctx.stroke();
      ctx.setLineDash([]);

      const stampW = Math.max(70, Math.round(contentW * 0.125));
      const stampH = Math.round(stampW * 1.24);
      drawPostageStampAndPostmark(
        ctx,
        contentX + contentW - pad - stampW,
        divY + 24,
        stampW,
        stampH,
        dateText,
        palette.bgColor,
        palette.textColor
      );

      ctx.textAlign = "left";
      ctx.font = `${Math.max(24, Math.round(contentW * 0.05))}px ${fontName}`;
      ctx.fillStyle = palette.textColor;
      ctx.fillText(captionText || "Greetings", contentX + pad, divY + Math.round(contentH * 0.115));

      ctx.font = `${Math.max(13, Math.round(contentW * 0.025))}px ${fontName}`;
      ctx.fillStyle = palette.subTextColor;
      ctx.fillText(dateText, contentX + pad, divY + Math.round(contentH * 0.165));

      ctx.strokeStyle = palette.accentColor;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const ly = divY + stampH + 52 + k * 40;
        if (ly < contentY + contentH - pad) {
          ctx.beginPath();
          ctx.moveTo(contentX + pad, ly);
          ctx.lineTo(contentX + contentW - pad, ly);
          ctx.stroke();
        }
      }
    }
  } else {
    // Polaroid, Single, Strip3, Grid2x2
    if (layout.id === "polaroid") {
      const pad = Math.round(cMin * 0.048);
      const topStart = contentY + Math.max(pad, topMarkPad + 4);
      const footerH = Math.max(76, Math.round(contentH * 0.138));
      const slotW = contentW - pad * 2;
      const slotH = Math.max(120, contentY + contentH - topStart - footerH);

      if (loadedImages[0]) {
        renderStyledPhotoSlot(
          ctx,
          loadedImages[0],
          contentX + pad,
          topStart,
          slotW,
          slotH,
          filter,
          cameraSettings,
          colorGrading,
          palette.slotBorderColor,
          2,
          frameStyle,
          palette.cornerColor,
          renderScale
        );
      }

      ctx.fillStyle = palette.textColor;
      ctx.textAlign = "center";
      ctx.font = `${Math.max(24, Math.round(cMin * 0.055))}px ${fontName}`;
      ctx.fillText(captionText || "Retro Memories", contentX + contentW / 2, topStart + slotH + footerH * 0.5);

      ctx.fillStyle = palette.subTextColor;
      ctx.font = `${Math.max(12, Math.round(cMin * 0.024))}px ${fontName}`;
      ctx.textAlign = "right";
      ctx.fillText(dateText, contentX + contentW - pad, contentY + contentH - Math.max(18, pad * 0.58));
    } else if (layout.id === "single") {
      const pad = Math.round(cMin * 0.032);
      const topStart = contentY + Math.max(pad, topMarkPad + 4);
      const footerH = Math.max(52, Math.round(contentH * 0.072));
      const slotW = contentW - pad * 2;
      const slotH = Math.max(120, contentY + contentH - topStart - footerH);

      if (loadedImages[0]) {
        renderStyledPhotoSlot(
          ctx,
          loadedImages[0],
          contentX + pad,
          topStart,
          slotW,
          slotH,
          filter,
          cameraSettings,
          colorGrading,
          palette.slotBorderColor,
          1.5,
          frameStyle,
          palette.cornerColor,
          renderScale
        );
      }

      const textY = topStart + slotH + footerH * 0.55;
      ctx.fillStyle = palette.textColor;
      ctx.textAlign = "left";
      ctx.font = `${Math.max(20, Math.round(cMin * 0.04))}px ${fontName}`;
      ctx.fillText(captionText || "Studio Frame", contentX + pad, textY);

      ctx.fillStyle = palette.subTextColor;
      ctx.textAlign = "right";
      ctx.font = `${Math.max(12, Math.round(cMin * 0.022))}px ${fontName}`;
      ctx.fillText(dateText, contentX + contentW - pad, textY);
    } else if (layout.id === "strip3") {
      const pad = Math.round(cMin * 0.042);
      const topStart = contentY + Math.max(pad, topMarkPad + 4);
      const footerH = Math.max(60, Math.round(contentH * 0.078));
      const gap = Math.round(cMin * 0.022);

      if (!isHorizontal) {
        const slotW = contentW - pad * 2;
        const slotH = Math.floor((contentY + contentH - topStart - footerH - gap * 2) / 3);
        for (let i = 0; i < 3; i++) {
          const img = loadedImages[i] || loadedImages[0];
          if (img) {
            renderStyledPhotoSlot(
              ctx,
              img,
              contentX + pad,
              topStart + i * (slotH + gap),
              slotW,
              slotH,
              filter,
              cameraSettings,
              colorGrading,
              palette.slotBorderColor,
              1.5,
              frameStyle,
              palette.cornerColor,
              renderScale
            );
          }
        }
      } else {
        const slotW = Math.floor((contentW - pad * 2 - gap * 2) / 3);
        const slotH = contentY + contentH - topStart - footerH;
        for (let i = 0; i < 3; i++) {
          const img = loadedImages[i] || loadedImages[0];
          if (img) {
            renderStyledPhotoSlot(
              ctx,
              img,
              contentX + pad + i * (slotW + gap),
              topStart,
              slotW,
              slotH,
              filter,
              cameraSettings,
              colorGrading,
              palette.slotBorderColor,
              1.5,
              frameStyle,
              palette.cornerColor,
              renderScale
            );
          }
        }
      }

      ctx.fillStyle = palette.textColor;
      ctx.textAlign = "center";
      ctx.font = `${Math.max(20, Math.round(cMin * 0.044))}px ${fontName}`;
      ctx.fillText(
        captionText || "Three Moments",
        contentX + contentW / 2,
        contentY + contentH - footerH * 0.54
      );

      ctx.fillStyle = palette.subTextColor;
      ctx.font = `${Math.max(11, Math.round(cMin * 0.023))}px ${fontName}`;
      ctx.fillText(dateText, contentX + contentW / 2, contentY + contentH - footerH * 0.22);
    } else if (layout.id === "grid2x2") {
      const pad = Math.round(cMin * 0.042);
      const topStart = contentY + Math.max(pad, topMarkPad + 4);
      const footerH = Math.max(58, Math.round(contentH * 0.085));
      const gap = Math.round(cMin * 0.024);
      const slotW = Math.floor((contentW - pad * 2 - gap) / 2);
      const slotH = Math.floor((contentY + contentH - topStart - footerH - gap) / 2);

      const coords = [
        { x: contentX + pad, y: topStart },
        { x: contentX + pad + slotW + gap, y: topStart },
        { x: contentX + pad, y: topStart + slotH + gap },
        { x: contentX + pad + slotW + gap, y: topStart + slotH + gap },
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
            cameraSettings,
            colorGrading,
            palette.slotBorderColor,
            2,
            frameStyle,
            palette.cornerColor,
            renderScale
          );
        }
      }

      ctx.fillStyle = palette.textColor;
      ctx.textAlign = "center";
      ctx.font = `${Math.max(20, Math.round(cMin * 0.044))}px ${fontName}`;
      ctx.fillText(
        captionText || "Memories",
        contentX + contentW / 2,
        contentY + contentH - footerH * 0.54
      );

      ctx.fillStyle = palette.subTextColor;
      ctx.font = `${Math.max(11, Math.round(cMin * 0.023))}px ${fontName}`;
      ctx.fillText(dateText, contentX + contentW / 2, contentY + contentH - footerH * 0.22);
    }
  }

  // Subtle outer paper grain
  createGrainPattern(ctx, W, H, 0.45, 25, 1 / Math.pow(renderScale, 0.45));
  ctx.restore();

  return canvas.toDataURL("image/png");
}
