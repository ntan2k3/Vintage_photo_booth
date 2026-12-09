import {
  APERTURES,
  createDefaultHslMix,
  DEFAULT_COLOR_GRADING,
  HSL_CHANNELS,
  SHUTTER_SPEEDS,
} from "../data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  HslChannelId,
  HslMixMap,
} from "../types";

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
 * Tính mức độ làm mờ rìa ảnh (độ sâu trường ảnh nông) dựa trên khẩu độ chỉnh tay.
 * Created by: ntan - 06/12/2026
 */
export function computeEffectiveEdgeBlur(settings: CameraSettings): number {
  if (settings.mode !== "manual") return 0;
  if (settings.aperture <= 1.4) return 0.42;
  if (settings.aperture <= 1.8) return 0.32;
  if (settings.aperture <= 2.8) return 0.16;
  return 0;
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
 * Tính các lớp phủ mô phỏng nhanh cho Temp, Tint, Blacks, Fade, Dehaze và Color Grading khi xem trước camera trực tiếp.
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

  const fadeLift =
    grading.fade > 2
      ? Math.min(0.26, (grading.fade / 100) * 0.22)
      : 0;

  const bal = grading.colorBalance / 100;
  let shadowTintOverlay: string | null = null;
  if (grading.shadowSat > 3) {
    const shadowWeight = Math.max(0.28, 1 - Math.max(0, bal) * 0.65);
    const alpha = Math.min(0.26, (grading.shadowSat / 100) * 0.24 * shadowWeight);
    shadowTintOverlay = `hsla(${Math.round(grading.shadowHue)}, 85%, 42%, ${alpha.toFixed(3)})`;
  }

  let highlightTintOverlay: string | null = null;
  if (grading.highlightSat > 3) {
    const hlWeight = Math.max(0.28, 1 - Math.max(0, -bal) * 0.65);
    const alpha = Math.min(0.26, (grading.highlightSat / 100) * 0.24 * hlWeight);
    highlightTintOverlay = `hsla(${Math.round(grading.highlightHue)}, 85%, 60%, ${alpha.toFixed(3)})`;
  }

  return {
    tempOverlay,
    tintOverlay,
    blacksLift,
    hazeOverlay,
    fadeLift,
    shadowTintOverlay,
    highlightTintOverlay,
  };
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
      grading.clarity * 0.0018 +
      grading.texture * 0.0011 -
      Math.max(0, grading.blacks) * 0.0015 -
      grading.fade * 0.0014;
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
 * Tạo đầy đủ bộ thông số Lightroom (ColorGrading) tương ứng với cấu hình của preset màu được chọn.
 * @param filter Preset màu vừa được chọn
 * @returns Đối tượng ColorGrading đầy đủ các thông số đã đồng bộ theo preset
 * Created by: ntan - 06/12/2026
 */
export function buildGradingFromPreset(filter: FilmFilter): ColorGrading {
  const defaultHsl = createDefaultHslMix();
  const presetHsl = filter.lightroomPreset?.hsl;
  const mergedHsl: HslMixMap = { ...defaultHsl };

  if (presetHsl) {
    for (const ch of HSL_CHANNELS) {
      if (presetHsl[ch.id]) {
        mergedHsl[ch.id] = {
          ...defaultHsl[ch.id],
          ...presetHsl[ch.id],
        };
      }
    }
  }

  return {
    ...DEFAULT_COLOR_GRADING,
    ...(filter.lightroomPreset || {}),
    hsl: mergedHsl,
  };
}

/**
 * Kiểm tra xem người dùng có thay đổi kênh màu nào trong bảng trộn màu HSL 8 dải hay không.
 * @param hsl Cấu hình 8 kênh HSL hiện tại
 * @returns True nếu có ít nhất một kênh Hue/Sat/Lum khác 0
 * Created by: ntan - 06/12/2026
 */
export function hasHslChanges(hsl?: HslMixMap): boolean {
  if (!hsl) return false;
  for (const ch of HSL_CHANNELS) {
    const adj = hsl[ch.id];
    if (adj && (adj.hue !== 0 || adj.sat !== 0 || adj.lum !== 0)) {
      return true;
    }
  }
  return false;
}

/**
 * Kiểm tra xem người dùng đã thay đổi thông số chỉnh màu Lightroom nào so với mặc định chưa.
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
    grading.fade > 0 ||
    grading.temperature !== 0 ||
    grading.tint !== 0 ||
    grading.vibrance !== 0 ||
    grading.saturation !== 0 ||
    hasHslChanges(grading.hsl) ||
    grading.shadowSat > 0 ||
    grading.highlightSat > 0 ||
    grading.colorBalance !== 0 ||
    grading.texture !== 0 ||
    grading.clarity !== 0 ||
    grading.dehaze !== 0 ||
    grading.sharpness !== 0 ||
    grading.noiseReduction > 0 ||
    grading.vignette !== 0 ||
    grading.vignetteMidpoint !== 50 ||
    grading.grain !== 0 ||
    grading.grainSize !== 25
  );
}

/**
 * Chuyển đổi giá trị RGB (0..255) sang không gian màu HSL (H: 0..360, S: 0..1, L: 0..1).
 * @param r Kênh đỏ (0..255)
 * @param g Kênh lục (0..255)
 * @param b Kênh lam (0..255)
 * @returns Bộ 3 [hueDeg, sat, lum]
 * Created by: ntan - 06/12/2026
 */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  const d = max - min;

  if (d < 1e-5) {
    return [0, 0, l];
  }

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  return [h * 60, s, l];
}

/**
 * Chuyển đổi giá trị HSL (H: 0..360, S: 0..1, L: 0..1) sang RGB (0..255).
 * @param hDeg Góc màu Hue (0..360)
 * @param s Độ bão hòa (0..1)
 * @param l Độ sáng (0..1)
 * @returns Bộ 3 [r, g, b] trong khoảng 0..255
 * Created by: ntan - 06/12/2026
 */
function hslToRgb(hDeg: number, s: number, l: number): [number, number, number] {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  if (s <= 1e-5) {
    const gray = l * 255;
    return [gray, gray, gray];
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (tIn: number) => {
    let t = tIn;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 0.5) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  return [
    hue2rgb(h + 1 / 3) * 255,
    hue2rgb(h) * 255,
    hue2rgb(h - 1 / 3) * 255,
  ];
}

/**
 * Tạo bảng tra nhanh 360 độ cho 8 dải màu HSL Lightroom giúp xử lý từng pixel mượt mà và không bị đứt gãy dải màu.
 * @param hsl Cấu hình điều chỉnh 8 kênh HSL
 * @returns 3 mảng Float32Array kích thước 360 chứa độ dịch Hue, Sat, Lum theo từng độ màu
 * Created by: ntan - 06/12/2026
 */
function buildHslAngleLookup(hsl: HslMixMap): {
  hueDelta: Float32Array;
  satDelta: Float32Array;
  lumDelta: Float32Array;
} {
  const hueDelta = new Float32Array(360);
  const satDelta = new Float32Array(360);
  const lumDelta = new Float32Array(360);

  const stops: { deg: number; id: HslChannelId }[] = [
    ...HSL_CHANNELS.map((c) => ({ deg: c.centerHue, id: c.id })),
    { deg: 360, id: "red" },
  ];

  for (let deg = 0; deg < 360; deg++) {
    let left = stops[0];
    let right = stops[1];
    for (let s = 0; s < stops.length - 1; s++) {
      if (deg >= stops[s].deg && deg <= stops[s + 1].deg) {
        left = stops[s];
        right = stops[s + 1];
        break;
      }
    }
    const span = Math.max(1, right.deg - left.deg);
    const rawT = (deg - left.deg) / span;
    const smoothT = rawT * rawT * (3 - 2 * rawT);

    const a = hsl[left.id];
    const b = hsl[right.id];

    hueDelta[deg] = ((a.hue * (1 - smoothT) + b.hue * smoothT) / 100) * 28;
    satDelta[deg] = (a.sat * (1 - smoothT) + b.sat * smoothT) / 100;
    lumDelta[deg] = ((a.lum * (1 - smoothT) + b.lum * smoothT) / 100) * 0.28;
  }

  return { hueDelta, satDelta, lumDelta };
}

/**
 * Khử nhiễu màu và hạt mịn theo ngưỡng bảo toàn cạnh (edge-preserving noise reduction) trên canvas.
 * @param canvas Phần tử canvas cần khử nhiễu
 * @param amount Mức độ khử nhiễu (0..100)
 * Created by: ntan - 06/12/2026
 */
function applyNoiseReductionToCanvas(canvas: HTMLCanvasElement, amount: number): void {
  if (amount <= 2) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w < 3 || h < 3) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const src = srcData.data;
  const dstData = ctx.createImageData(w, h);
  const dst = dstData.data;
  dst.set(src);

  const strength = Math.min(0.85, (amount / 100) * 0.85);
  const threshold = 18 + (amount / 100) * 34;
  const rowStride = w * 4;

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * rowStride;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOffset + x * 4;
      const top = idx - rowStride;
      const bot = idx + rowStride;

      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const avg =
          (src[top + c] + src[idx - 4 + c] + src[idx + 4 + c] + src[bot + c]) * 0.25;
        const diff = Math.abs(center - avg);
        if (diff < threshold) {
          const edgeFactor = 1 - diff / threshold;
          const out = center + (avg - center) * strength * edgeFactor;
          dst[idx + c] = out < 0 ? 0 : out > 255 ? 255 : Math.round(out);
        }
      }
      dst[idx + 3] = src[idx + 3];
    }
  }

  ctx.putImageData(dstData, 0, 0);
}

/**
 * Áp dụng chỉnh màu chuẩn Lightroom (Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Fade,
 * Temperature, Tint, Vibrance, Saturation, HSL 8 dải, Split Toning, Texture, Clarity, Dehaze, Noise Reduction, Sharpness) trực tiếp từng pixel lên canvas.
 * Created by: ntan - 06/12/2026
 */
export function applyLightroomGradingToCanvas(
  canvas: HTMLCanvasElement,
  grading: ColorGrading,
  crispnessBoost: number = 0
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  const minSide = Math.min(w, h);
  const resScale = Math.max(1, minSide / 580);
  const effectiveSharpness =
    grading.sharpness < 0
      ? grading.sharpness
      : grading.sharpness === 0
      ? crispnessBoost
      : Math.min(100, grading.sharpness + Math.round(crispnessBoost * 0.6));

  // 1. Edge-preserving noise reduction before tone/detail enhancement
  if (grading.noiseReduction > 2) {
    applyNoiseReductionToCanvas(canvas, grading.noiseReduction);
  }

  const useHsl = hasHslChanges(grading.hsl);
  const useSplitTone = grading.shadowSat > 0 || grading.highlightSat > 0;
  const hasToneOrColorOps =
    grading.exposure !== 0 ||
    grading.contrast !== 0 ||
    grading.highlights !== 0 ||
    grading.shadows !== 0 ||
    grading.whites !== 0 ||
    grading.blacks !== 0 ||
    grading.fade > 0 ||
    grading.temperature !== 0 ||
    grading.tint !== 0 ||
    grading.vibrance !== 0 ||
    grading.saturation !== 0 ||
    useHsl ||
    useSplitTone ||
    Math.abs(grading.texture) >= 4 ||
    Math.abs(grading.clarity) >= 4 ||
    grading.dehaze !== 0;

  if (!hasToneOrColorOps) {
    if (effectiveSharpness !== 0) {
      applySharpnessToCanvas(canvas, effectiveSharpness);
    }
    return;
  }

  // 2. Micro-texture & Midtone Clarity blur buffers scaled to image resolution
  let textureBlurData: Uint8ClampedArray | null = null;
  if (Math.abs(grading.texture) >= 4) {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = w;
    texCanvas.height = h;
    const tCtx = texCanvas.getContext("2d");
    if (tCtx) {
      const texRadius = Math.min(4.8, 1.6 * resScale);
      tCtx.filter = `blur(${texRadius.toFixed(1)}px)`;
      tCtx.drawImage(canvas, 0, 0);
      textureBlurData = tCtx.getImageData(0, 0, w, h).data;
    }
  }

  let clarityBlurData: Uint8ClampedArray | null = null;
  if (Math.abs(grading.clarity) >= 4) {
    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = w;
    blurCanvas.height = h;
    const bCtx = blurCanvas.getContext("2d");
    if (bCtx) {
      const clarityRadius = Math.min(12, 4 * resScale);
      bCtx.filter = `blur(${clarityRadius.toFixed(1)}px)`;
      bCtx.drawImage(canvas, 0, 0);
      clarityBlurData = bCtx.getImageData(0, 0, w, h).data;
    }
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // 3. Tone Curve LUT (Exposure, Dehaze, Blacks, Whites, Shadows, Highlights, Contrast, Matte Fade)
  const lut = new Uint8Array(256);
  const expMul = Math.pow(2, grading.exposure * 0.48);
  const contrastGain = Math.max(0.4, 1 + (grading.contrast + grading.dehaze * 0.45) / 115);
  const hl = grading.highlights / 100;
  const sh = grading.shadows / 100;
  const wh = grading.whites / 100;
  const bl = grading.blacks / 100;
  const dh = grading.dehaze / 100;
  const fadeAmt = Math.max(0, Math.min(1, grading.fade / 100));
  const fadeFloor = fadeAmt * 0.21;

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
    v = Math.max(0, Math.min(1, v));

    if (fadeFloor > 0) {
      // Matte tone curve toe lift: lifts deep blacks cleanly without washing highlights
      v = fadeFloor + v * (1 - fadeFloor * 0.72);
    }

    lut[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }

  const tempShift = grading.temperature * 0.42;
  const tintShift = grading.tint * 0.34;
  const satGain = Math.max(0, 1 + grading.saturation / 100);
  const vibStrength = grading.vibrance / 100;
  const clarityAmt = (grading.clarity / 100) * 0.65;
  const textureAmt = (grading.texture / 100) * 0.72;

  const hslLookup = useHsl ? buildHslAngleLookup(grading.hsl) : null;

  // Split Toning setup
  const [shR, shG, shB] = useSplitTone ? hslToRgb(grading.shadowHue, 1, 0.5) : [128, 128, 128];
  const [hlR, hlG, hlB] = useSplitTone ? hslToRgb(grading.highlightHue, 1, 0.5) : [128, 128, 128];
  const shStrength = (grading.shadowSat / 100) * 0.42;
  const hlStrength = (grading.highlightSat / 100) * 0.42;
  const pivot = 0.5 - (grading.colorBalance / 100) * 0.3;

  for (let p = 0; p < data.length; p += 4) {
    let r = lut[data[p]];
    let g = lut[data[p + 1]];
    let b = lut[data[p + 2]];

    if (textureBlurData) {
      const tr = lut[textureBlurData[p]];
      const tg = lut[textureBlurData[p + 1]];
      const tb = lut[textureBlurData[p + 2]];
      r = r + (r - tr) * textureAmt;
      g = g + (g - tg) * textureAmt;
      b = b + (b - tb) * textureAmt;
    }

    if (clarityBlurData) {
      const br = lut[clarityBlurData[p]];
      const bg = lut[clarityBlurData[p + 1]];
      const bb = lut[clarityBlurData[p + 2]];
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

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    // 4. 8-Band HSL Color Mixer
    if (hslLookup) {
      const [hDeg, s, l] = rgbToHsl(r, g, b);
      if (s > 0.015) {
        const chromaMask = Math.min(1, s / 0.14);
        const hIdx = Math.floor(hDeg) % 360;
        const dH = hslLookup.hueDelta[hIdx] * chromaMask;
        const dS = hslLookup.satDelta[hIdx] * chromaMask;
        const dL = hslLookup.lumDelta[hIdx] * chromaMask;

        if (Math.abs(dH) > 0.01 || Math.abs(dS) > 0.002 || Math.abs(dL) > 0.001) {
          const nextH = hDeg + dH;
          const nextS =
            dS >= 0
              ? Math.min(1, s + (1 - s) * s * dS * 1.15)
              : Math.max(0, s * (1 + dS));
          const nextL = Math.max(0, Math.min(1, l + dL * (1 - Math.abs(2 * l - 1) * 0.35)));
          const [hr, hg, hb] = hslToRgb(nextH, nextS, nextL);
          r = hr;
          g = hg;
          b = hb;
        }
      }
    }

    // 5. Color Grading / Split Toning (Shadows + Highlights + Balance)
    if (useSplitTone) {
      const lum255 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const lumNorm = lum255 / 255;

      if (shStrength > 0 && lumNorm < pivot) {
        const mask = (pivot - lumNorm) / Math.max(0.15, pivot);
        const wSh = mask * mask * shStrength;
        const targetR = lum255 + (shR - 128) * 1.25;
        const targetG = lum255 + (shG - 128) * 1.25;
        const targetB = lum255 + (shB - 128) * 1.25;
        r += (targetR - r) * wSh;
        g += (targetG - g) * wSh;
        b += (targetB - b) * wSh;
      }

      if (hlStrength > 0 && lumNorm > pivot) {
        const mask = (lumNorm - pivot) / Math.max(0.15, 1 - pivot);
        const wHl = mask * mask * hlStrength;
        const targetR = lum255 + (hlR - 128) * 1.25;
        const targetG = lum255 + (hlG - 128) * 1.25;
        const targetB = lum255 + (hlB - 128) * 1.25;
        r += (targetR - r) * wHl;
        g += (targetG - g) * wHl;
        b += (targetB - b) * wHl;
      }
    }

    data[p] = Math.max(0, Math.min(255, Math.round(r)));
    data[p + 1] = Math.max(0, Math.min(255, Math.round(g)));
    data[p + 2] = Math.max(0, Math.min(255, Math.round(b)));
  }

  ctx.putImageData(imgData, 0, 0);

  if (effectiveSharpness !== 0) {
    applySharpnessToCanvas(canvas, effectiveSharpness);
  }
}

/**
 * Điều chỉnh độ nét ảnh trên canvas theo từng pixel: giá trị dương dùng bộ lọc Unsharp Mask thích ứng độ phân giải; giá trị âm làm mịn dịu chân dung.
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
  if (w < 5 || h < 5) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const src = srcData.data;
  const dstData = ctx.createImageData(w, h);
  const dst = dstData.data;

  const isSharpen = sharpness > 0;
  const amount = isSharpen
    ? (sharpness / 100) * 1.75
    : (Math.abs(sharpness) / 100) * 0.78;
  const threshold = 2.2;
  const rowStride = w * 4;
  const step = Math.max(1, Math.min(3, Math.round(Math.min(w, h) / 680)));
  const yStepOffset = rowStride * step;
  const xStepOffset = 4 * step;

  dst.set(src);

  for (let y = step; y < h - step; y++) {
    const rowOffset = y * rowStride;
    for (let x = step; x < w - step; x++) {
      const idx = rowOffset + x * 4;
      const top = idx - yStepOffset;
      const bot = idx + yStepOffset;

      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const blurred =
          (src[top - xStepOffset + c] +
            src[top + c] * 2 +
            src[top + xStepOffset + c] +
            src[idx - xStepOffset + c] * 2 +
            center * 4 +
            src[idx + xStepOffset + c] * 2 +
            src[bot - xStepOffset + c] +
            src[bot + c] * 2 +
            src[bot + xStepOffset + c]) *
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
 * Tạo chuỗi tóm tắt thông số máy ảnh hiện tại (tốc độ màn trập, khẩu độ, ISO hoặc Auto Kelvin).
 * Created by: ntan - 06/12/2026
 */
export function getCameraExifSummary(settings: CameraSettings): string {
  if (settings.mode === "auto") {
    return `AUTO · ${settings.kelvin}K`;
  }
  const ap = APERTURES.includes(settings.aperture) ? settings.aperture.toFixed(1) : settings.aperture;
  return `${settings.shutterSpeed}s · f/${ap} · ISO ${settings.iso}`;
}
