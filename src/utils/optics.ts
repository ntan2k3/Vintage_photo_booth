import { APERTURES, DEFAULT_COLOR_GRADING, SHUTTER_SPEEDS } from "../data";
import { CameraSettings, ColorGrading, FilmFilter, LensPreset } from "../types";

/**
 * Tính toán độ bù trừ phơi sáng theo đơn vị stop (EV) dựa trên tốc độ màn trập,
 * khẩu độ, ISO và bù sáng EV so với mức chuẩn (1/125s, f/4.0, ISO 200).
 * Created by: ntan - 06/12/2026
 */
export function computeExposureStops(settings: CameraSettings): number {
  if (settings.mode === "auto") {
    return settings.ev;
  }

  const shutterObj = SHUTTER_SPEEDS.find((s) => s.value === settings.shutterSpeed);
  const shutterSeconds = shutterObj ? shutterObj.seconds : 1 / 125;

  const shutterStops = Math.log2(shutterSeconds / (1 / 125));
  const apertureStops = Math.log2((4.0 * 4.0) / (settings.aperture * settings.aperture));
  const isoStops = Math.log2(settings.iso / 200);

  return shutterStops + apertureStops + isoStops + settings.ev;
}

/**
 * Quy đổi giá trị stop phơi sáng (EV) thành hệ số nhân độ sáng tự nhiên.
 * Created by: ntan - 06/12/2026
 */
export function computeBrightnessMultiplier(
  settings: CameraSettings,
  grading: ColorGrading = DEFAULT_COLOR_GRADING
): number {
  const stops = computeExposureStops(settings) + grading.exposure;
  const clampedStops = Math.max(-3.0, Math.min(3.0, stops));
  return Math.pow(1.18, clampedStops);
}

/**
 * Tính hệ số mờ chuyển động (motion blur) khi người dùng đặt tốc độ màn trập chậm (<= 1/15s).
 * Created by: ntan - 06/12/2026
 */
export function computeSlowShutterFactor(settings: CameraSettings): number {
  if (settings.mode === "auto") return 0;
  const shutterObj = SHUTTER_SPEEDS.find((s) => s.value === settings.shutterSpeed);
  const seconds = shutterObj ? shutterObj.seconds : 1 / 125;
  if (seconds >= 1) return 0.75;
  if (seconds >= 0.25) return 0.5;
  if (seconds >= 1 / 15) return 0.25;
  return 0;
}

/**
 * Tính mức độ làm mờ rìa ảnh (độ sâu trường ảnh nông) dựa trên quang học thực tế của tiêu cự ống kính (focalMm), khẩu độ danh định và khẩu độ chỉnh tay.
 * Created by: ntan - 06/12/2026
 */
export function computeEffectiveEdgeBlur(lens: LensPreset, settings: CameraSettings): number {
  const effectiveAperture =
    settings.mode === "manual" ? settings.aperture : lens.nativeAperture;
  // Khẩu mở lớn hơn so với f/2.8 và tiêu cự dài hơn 35mm làm tăng độ xóa phông rìa
  const apertureRatio = 2.8 / Math.max(1.2, effectiveAperture);
  const focalFactor = Math.min(1.6, Math.max(0.55, lens.focalMm / 50));
  const opticalBonus = (apertureRatio - 1) * 0.22 * focalFactor;
  const closedDownReduction = effectiveAperture >= 8 ? -0.18 : 0;

  return Math.max(0, Math.min(1, lens.edgeBlur + opticalBonus + closedDownReduction));
}

/**
 * Tính cường độ hạt phim (film grain) dựa trên bộ lọc màu, ISO và thanh Grain Lightroom.
 * Created by: ntan - 06/12/2026
 */
export function computeGrainIntensity(
  filter: FilmFilter,
  settings: CameraSettings,
  grading: ColorGrading = DEFAULT_COLOR_GRADING
): number {
  const base = filter.grainMultiplier ?? 1.0;
  const isoFactor =
    settings.mode === "auto"
      ? 1.0
      : Math.max(0.45, 1 + Math.log2(settings.iso / 200) * 0.38);
  const extraGrain = (grading.grain / 100) * 1.9;
  return base * isoFactor + extraGrain;
}

/**
 * Tính lớp phủ màu theo nhiệt độ màu Kelvin (5500K là trung tính).
 * Created by: ntan - 06/12/2026
 */
export function computeKelvinTint(kelvin: number): { color: string; opacity: number } | null {
  const diff = kelvin - 5500;
  if (Math.abs(diff) < 150) return null;
  if (diff > 0) {
    const strength = Math.min(0.28, (diff / 2000) * 0.24);
    return { color: `rgba(255, 168, 76, ${strength.toFixed(3)})`, opacity: strength };
  } else {
    const strength = Math.min(0.28, (Math.abs(diff) / 2300) * 0.24);
    return { color: `rgba(90, 165, 255, ${strength.toFixed(3)})`, opacity: strength };
  }
}

/**
 * Tính các lớp phủ mô phỏng nhanh cho Temp, Tint, Blacks fade và Dehaze khi xem trước camera trực tiếp.
 * Created by: ntan - 06/12/2026
 */
export function computeGradingOverlays(grading: ColorGrading) {
  let tempOverlay: string | null = null;
  if (Math.abs(grading.temperature) >= 4) {
    const alpha = Math.min(0.32, (Math.abs(grading.temperature) / 100) * 0.3);
    tempOverlay =
      grading.temperature > 0
        ? `rgba(255, 178, 74, ${alpha.toFixed(3)})`
        : `rgba(74, 156, 255, ${alpha.toFixed(3)})`;
  }

  let tintOverlay: string | null = null;
  if (Math.abs(grading.tint) >= 4) {
    const alpha = Math.min(0.26, (Math.abs(grading.tint) / 100) * 0.24);
    tintOverlay =
      grading.tint > 0
        ? `rgba(235, 85, 200, ${alpha.toFixed(3)})`
        : `rgba(72, 215, 130, ${alpha.toFixed(3)})`;
  }

  const blacksLift =
    grading.blacks > 5
      ? Math.min(0.28, (grading.blacks / 100) * 0.24)
      : 0;

  const hazeOverlay =
    grading.dehaze < -5
      ? Math.min(0.32, (Math.abs(grading.dehaze) / 100) * 0.3)
      : 0;

  return { tempOverlay, tintOverlay, blacksLift, hazeOverlay };
}

/**
 * Kết hợp chuỗi CSS filter từ preset màu, thông số phơi sáng và tinh chỉnh Lightroom cho xem trước video.
 * Created by: ntan - 06/12/2026
 */
export function buildCombinedCssFilter(
  filter: FilmFilter,
  settings: CameraSettings,
  grading?: ColorGrading
): string {
  const parts: string[] = [];
  if (filter.cssFilter && filter.cssFilter !== "none") {
    parts.push(filter.cssFilter);
  }

  const brightness = computeBrightnessMultiplier(settings, grading);
  const lrToneBrightness = grading
    ? 1 + (grading.highlights * 0.0012 + grading.shadows * 0.0014 + grading.whites * 0.001)
    : 1;
  const totalBrightness = Math.max(0.35, Math.min(2.2, brightness * lrToneBrightness));
  if (Math.abs(totalBrightness - 1) > 0.01) {
    parts.push(`brightness(${totalBrightness.toFixed(3)})`);
  }

  let contrast = settings.mode === "manual" && settings.aperture >= 8 ? 1.04 : 1.0;
  if (grading) {
    contrast *=
      1 +
      grading.contrast * 0.0045 +
      grading.dehaze * 0.0025 +
      grading.clarity * 0.0018 -
      Math.max(0, grading.blacks) * 0.0015;
  }
  contrast = Math.max(0.55, Math.min(1.85, contrast));
  if (Math.abs(contrast - 1) > 0.01) {
    parts.push(`contrast(${contrast.toFixed(3)})`);
  }

  if (grading && (grading.saturation !== 0 || grading.vibrance !== 0)) {
    const sat = Math.max(
      0,
      Math.min(2.2, 1 + grading.saturation * 0.0085 + grading.vibrance * 0.0045)
    );
    parts.push(`saturate(${sat.toFixed(3)})`);
  }

  if (grading && grading.sharpness < -6) {
    const softBlur = Math.min(2.4, (Math.abs(grading.sharpness) / 100) * 2.2);
    parts.push(`blur(${softBlur.toFixed(2)}px)`);
  }

  return parts.length > 0 ? parts.join(" ") : "none";
}

/**
 * Kiểm tra xem người dùng đã thay đổi thông số chỉnh màu Lightroom nào chưa.
 * Created by: ntan - 06/12/2026
 */
export function hasActiveColorGrading(grading: ColorGrading): boolean {
  return (
    grading.exposure !== 0 ||
    grading.contrast !== 0 ||
    grading.highlights !== 0 ||
    grading.shadows !== 0 ||
    grading.whites !== 0 ||
    grading.blacks !== 0 ||
    grading.temperature !== 0 ||
    grading.tint !== 0 ||
    grading.vibrance !== 0 ||
    grading.saturation !== 0 ||
    grading.sharpness !== 0 ||
    grading.clarity !== 0 ||
    grading.dehaze !== 0 ||
    grading.vignette !== 0 ||
    grading.grain !== 0
  );
}

/**
 * Áp dụng chỉnh màu chuẩn Lightroom (Exposure, Contrast, Highlights, Shadows, Whites, Blacks,
 * Temperature, Tint, Vibrance, Saturation, Clarity, Dehaze) trực tiếp từng pixel lên canvas.
 * Created by: ntan - 06/12/2026
 */
export function applyLightroomGradingToCanvas(
  canvas: HTMLCanvasElement,
  grading: ColorGrading
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  let blurData: Uint8ClampedArray | null = null;
  if (Math.abs(grading.clarity) >= 4) {
    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = w;
    blurCanvas.height = h;
    const bCtx = blurCanvas.getContext("2d");
    if (bCtx) {
      bCtx.filter = "blur(4px)";
      bCtx.drawImage(canvas, 0, 0);
      blurData = bCtx.getImageData(0, 0, w, h).data;
    }
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const lut = new Uint8Array(256);
  const expMul = Math.pow(2, grading.exposure * 0.48);
  const contrastGain = Math.max(0.4, 1 + (grading.contrast + grading.dehaze * 0.45) / 115);
  const hl = grading.highlights / 100;
  const sh = grading.shadows / 100;
  const wh = grading.whites / 100;
  const bl = grading.blacks / 100;
  const dh = grading.dehaze / 100;

  for (let i = 0; i < 256; i++) {
    let v = (i / 255) * expMul;

    if (dh > 0) {
      v = Math.max(0, v - dh * 0.055) / Math.max(0.75, 1 - dh * 0.055);
    } else if (dh < 0) {
      const veil = Math.abs(dh) * 0.16;
      v = veil + v * (1 - veil);
    }

    if (bl > 0) {
      const lift = bl * 0.16;
      v = lift + v * (1 - lift);
    } else if (bl < 0) {
      const crush = Math.abs(bl) * 0.14;
      v = Math.max(0, (v - crush) / (1 - crush));
    }

    if (wh !== 0) {
      const clampedV = Math.min(1.5, Math.max(0, v));
      v += wh * 0.22 * (clampedV * clampedV);
    }

    if (sh !== 0) {
      const clampedV = Math.min(1, Math.max(0, v));
      const shadowWeight = Math.pow(1 - clampedV, 1.85) * Math.min(1, clampedV * 4.2 + 0.12);
      v += sh * 0.34 * shadowWeight;
    }

    if (hl !== 0) {
      const clampedV = Math.min(1, Math.max(0, v));
      const hlWeight = Math.pow(clampedV, 1.75) * (1 - clampedV * 0.12);
      v += hl * 0.34 * hlWeight;
    }

    v = (v - 0.5) * contrastGain + 0.5;
    lut[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }

  const tempShift = grading.temperature * 0.42;
  const tintShift = grading.tint * 0.34;
  const satGain = Math.max(0, 1 + grading.saturation / 100);
  const vibStrength = grading.vibrance / 100;
  const clarityAmt = (grading.clarity / 100) * 0.65;

  for (let p = 0; p < data.length; p += 4) {
    let r = lut[data[p]];
    let g = lut[data[p + 1]];
    let b = lut[data[p + 2]];

    if (blurData) {
      const br = lut[blurData[p]];
      const bg = lut[blurData[p + 1]];
      const bb = lut[blurData[p + 2]];
      r = r + (r - br) * clarityAmt;
      g = g + (g - bg) * clarityAmt;
      b = b + (b - bb) * clarityAmt;
    }

    if (tempShift !== 0 || tintShift !== 0) {
      r += tempShift + tintShift * 0.45;
      g -= tintShift * 0.85;
      b -= tempShift - tintShift * 0.45;
    }

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    if (satGain !== 1 || vibStrength !== 0) {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const pixelSat = (maxC - minC) / 255;

      const vibBoost = vibStrength * (1 - pixelSat);
      const totalSat = Math.max(0, satGain + vibBoost);

      r = lum + (r - lum) * totalSat;
      g = lum + (g - lum) * totalSat;
      b = lum + (b - lum) * totalSat;
    }

    data[p] = Math.max(0, Math.min(255, Math.round(r)));
    data[p + 1] = Math.max(0, Math.min(255, Math.round(g)));
    data[p + 2] = Math.max(0, Math.min(255, Math.round(b)));
  }

  ctx.putImageData(imgData, 0, 0);

  if (grading.sharpness !== 0) {
    applySharpnessToCanvas(canvas, grading.sharpness);
  }
}

/**
 * Điều chỉnh độ nét ảnh trên canvas theo từng pixel: giá trị dương dùng bộ lọc Unsharp Mask 3×3 kèm ngưỡng khử nhiễu mịn; giá trị âm làm mịn dịu chân dung.
 * @param canvas Phần tử canvas cần xử lý độ nét
 * @param sharpness Giá trị độ nét từ -100 đến +100
 * Created by: ntan - 06/12/2026
 */
export function applySharpnessToCanvas(canvas: HTMLCanvasElement, sharpness: number): void {
  if (Math.abs(sharpness) < 1) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w < 3 || h < 3) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const src = srcData.data;
  const dstData = ctx.createImageData(w, h);
  const dst = dstData.data;

  const isSharpen = sharpness > 0;
  const amount = isSharpen
    ? (sharpness / 100) * 1.65
    : (Math.abs(sharpness) / 100) * 0.78;
  const threshold = 2.5;
  const rowStride = w * 4;

  dst.set(src);

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * rowStride;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOffset + x * 4;
      const top = idx - rowStride;
      const bot = idx + rowStride;

      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const blurred =
          (src[top - 4 + c] +
            src[top + c] * 2 +
            src[top + 4 + c] +
            src[idx - 4 + c] * 2 +
            center * 4 +
            src[idx + 4 + c] * 2 +
            src[bot - 4 + c] +
            src[bot + c] * 2 +
            src[bot + 4 + c]) *
          0.0625;

        if (isSharpen) {
          const detail = center - blurred;
          if (Math.abs(detail) > threshold) {
            const sharpened = center + detail * amount;
            dst[idx + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : Math.round(sharpened);
          } else {
            dst[idx + c] = center;
          }
        } else {
          const softened = center + (blurred - center) * amount;
          dst[idx + c] = softened < 0 ? 0 : softened > 255 ? 255 : Math.round(softened);
        }
      }
      dst[idx + 3] = src[idx + 3];
    }
  }

  ctx.putImageData(dstData, 0, 0);
}

/**
 * Định dạng chuỗi hiển thị chỉ số đo sáng EV (ví dụ: "+0.7 EV", "0.0 EV").
 * Created by: ntan - 06/12/2026
 */
export function formatExposureStops(stops: number): string {
  const rounded = Math.round(stops * 10) / 10;
  if (Math.abs(rounded) < 0.05) return "0.0 EV";
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)} EV`;
}

/**
 * Áp dụng hiệu ứng méo quang học (méo thùng barrel cho góc rộng/mắt cá, méo gối pincushion cho tele) và quang sai sắc rìa (chromatic aberration) lên canvas.
 * Created by: ntan - 06/12/2026
 */
export function applyLensDistortionToCanvas(
  canvas: HTMLCanvasElement,
  lens: LensPreset
): void {
  if (lens.distortion === 0 && !lens.circularMask && lens.chromaticAberration === 0) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const src = srcData.data;
  const dstData = ctx.createImageData(w, h);
  const dst = dstData.data;

  const cx = w / 2;
  const cy = h / 2;
  const normScale = lens.circularMask ? Math.min(cx, cy) : Math.max(cx, cy);
  const k = Math.abs(lens.distortion);
  const isPincushion = lens.distortion > 0;
  const rMaxSq = (cx * cx + cy * cy) / (normScale * normScale);
  const caShift = lens.chromaticAberration * Math.max(2, normScale * 0.014);

  for (let y = 0; y < h; y++) {
    const ny = (y - cy) / normScale;
    const nySq = ny * ny;
    const rowOffset = y * w * 4;

    for (let x = 0; x < w; x++) {
      const nx = (x - cx) / normScale;
      const rSq = nx * nx + nySq;
      const outIdx = rowOffset + x * 4;

      let baseX = x;
      let baseY = y;

      if (lens.circularMask) {
        const r = Math.sqrt(rSq);
        if (r > 1.0) {
          dst[outIdx] = 10;
          dst[outIdx + 1] = 9;
          dst[outIdx + 2] = 8;
          dst[outIdx + 3] = 255;
          continue;
        }
        const mappedR = r === 0 ? 0 : Math.pow(r, 1 + k * 1.25);
        const scale = r === 0 ? 1 : mappedR / r;
        baseX = cx + nx * scale * normScale;
        baseY = cy + ny * scale * normScale;
      } else if (lens.distortion !== 0) {
        const normR = rSq / rMaxSq;
        const factor = isPincushion
          ? 1 + k * normR * 1.15
          : 1 - k * (1 - normR);
        baseX = cx + nx * factor * normScale;
        baseY = cy + ny * factor * normScale;
      }

      if (caShift > 0.25 && rSq > 0.02) {
        const radialWeight = Math.min(1, rSq / rMaxSq);
        const r = Math.sqrt(rSq) || 1;
        const dx = (nx / r) * caShift * radialWeight;
        const dy = (ny / r) * caShift * radialWeight;

        const rx = Math.min(w - 1, Math.max(0, Math.round(baseX + dx)));
        const ry = Math.min(h - 1, Math.max(0, Math.round(baseY + dy)));
        const gx = Math.min(w - 1, Math.max(0, Math.round(baseX)));
        const gy = Math.min(h - 1, Math.max(0, Math.round(baseY)));
        const bx = Math.min(w - 1, Math.max(0, Math.round(baseX - dx)));
        const by = Math.min(h - 1, Math.max(0, Math.round(baseY - dy)));

        dst[outIdx] = src[(ry * w + rx) * 4];
        dst[outIdx + 1] = src[(gy * w + gx) * 4 + 1];
        dst[outIdx + 2] = src[(by * w + bx) * 4 + 2];
        dst[outIdx + 3] = 255;
      } else {
        const sx = Math.min(w - 1, Math.max(0, Math.round(baseX)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(baseY)));
        const srcIdx = (sy * w + sx) * 4;
        dst[outIdx] = src[srcIdx];
        dst[outIdx + 1] = src[srcIdx + 1];
        dst[outIdx + 2] = src[srcIdx + 2];
        dst[outIdx + 3] = src[srcIdx + 3];
      }
    }
  }

  ctx.putImageData(dstData, 0, 0);
}

/**
 * Tạo chuỗi tóm tắt thông số EXIF hiện tại (tiêu cự ống kính, khẩu độ, góc nhìn/tốc độ màn trập, ISO).
 * Created by: ntan - 06/12/2026
 */
export function getCameraExifSummary(lens: LensPreset, settings: CameraSettings): string {
  if (settings.mode === "auto") {
    return `${lens.focalMm}mm f/${lens.nativeAperture.toFixed(1)} · ${lens.fovDegrees}° · ${settings.kelvin}K`;
  }
  const ap = APERTURES.includes(settings.aperture) ? settings.aperture.toFixed(1) : settings.aperture;
  return `${lens.focalMm}mm · ${settings.shutterSpeed}s · f/${ap} · ISO ${settings.iso}`;
}
