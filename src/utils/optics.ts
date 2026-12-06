import { APERTURES, DEFAULT_COLOR_GRADING, SHUTTER_SPEEDS } from "../data";
import { CameraSettings, ColorGrading, FilmFilter, LensPreset } from "../types";

/**
 * Computes exposure offset in stops (EV) relative to baseline (1/125s, f/4.0, ISO 200, EV 0).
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
 * Converts exposure stops into a natural perceptual brightness multiplier.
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
 * Computes motion blur amount (0..1) when shutter speed is slow (<= 1/15s).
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
 * Computes effective edge blur (0..1) from lens preset + aperture depth of field.
 */
export function computeEffectiveEdgeBlur(lens: LensPreset, settings: CameraSettings): number {
  let apertureBlur = 0;
  if (settings.mode === "manual") {
    if (settings.aperture <= 1.4) apertureBlur = 0.45;
    else if (settings.aperture <= 1.8) apertureBlur = 0.35;
    else if (settings.aperture <= 2.8) apertureBlur = 0.18;
    else if (settings.aperture >= 11) apertureBlur = -0.15;
  }
  return Math.max(0, Math.min(1, lens.edgeBlur + apertureBlur));
}

/**
 * Computes film grain alpha/intensity from ISO + film filter + Lightroom grain slider.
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
 * Computes RGB tint overlay for Kelvin color temperature (5500K neutral).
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
 * Computes live CSS overlay approximations for Lightroom Temp, Tint, Blacks fade, and Haze.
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
 * Builds a combined CSS filter string for live video preview.
 * Note: canvas rendering applies pixel-accurate Lightroom grading separately so it doesn't double-apply.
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
  // Approximate highlights/whites/shadows in live preview brightness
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

  return parts.length > 0 ? parts.join(" ") : "none";
}

/**
 * Checks whether any Lightroom grading parameter is non-zero.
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
    grading.clarity !== 0 ||
    grading.dehaze !== 0 ||
    grading.vignette !== 0 ||
    grading.grain !== 0
  );
}

/**
 * Applies pixel-accurate Lightroom-style Light, Tone Curve, Color, and Clarity grading to a Canvas.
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

  // Clarity local micro-contrast / soft-focus pre-pass using blurred copy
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

  // 1. Build 256-entry Tonal Curve LUT (Exposure, Whites, Blacks, Highlights, Shadows, Contrast, Dehaze)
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

    // Dehaze black-point tightening / milky veil lift
    if (dh > 0) {
      v = Math.max(0, v - dh * 0.055) / Math.max(0.75, 1 - dh * 0.055);
    } else if (dh < 0) {
      const veil = Math.abs(dh) * 0.16;
      v = veil + v * (1 - veil);
    }

    // Blacks lift (film fade) or crush
    if (bl > 0) {
      const lift = bl * 0.16;
      v = lift + v * (1 - lift);
    } else if (bl < 0) {
      const crush = Math.abs(bl) * 0.14;
      v = Math.max(0, (v - crush) / (1 - crush));
    }

    // Whites upper push/pull
    if (wh !== 0) {
      const clampedV = Math.min(1.5, Math.max(0, v));
      v += wh * 0.22 * (clampedV * clampedV);
    }

    // Shadows (smooth low-midtone curve)
    if (sh !== 0) {
      const clampedV = Math.min(1, Math.max(0, v));
      const shadowWeight = Math.pow(1 - clampedV, 1.85) * Math.min(1, clampedV * 4.2 + 0.12);
      v += sh * 0.34 * shadowWeight;
    }

    // Highlights (smooth upper-midtone curve)
    if (hl !== 0) {
      const clampedV = Math.min(1, Math.max(0, v));
      const hlWeight = Math.pow(clampedV, 1.75) * (1 - clampedV * 0.12);
      v += hl * 0.34 * hlWeight;
    }

    // Contrast S-curve around 0.5
    v = (v - 0.5) * contrastGain + 0.5;

    lut[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }

  // Color multipliers
  const tempShift = grading.temperature * 0.42;
  const tintShift = grading.tint * 0.34;
  const satGain = Math.max(0, 1 + grading.saturation / 100);
  const vibStrength = grading.vibrance / 100;
  const clarityAmt = (grading.clarity / 100) * 0.65;

  for (let p = 0; p < data.length; p += 4) {
    let r = lut[data[p]];
    let g = lut[data[p + 1]];
    let b = lut[data[p + 2]];

    // Clarity micro-contrast against blurred neighborhood
    if (blurData) {
      const br = lut[blurData[p]];
      const bg = lut[blurData[p + 1]];
      const bb = lut[blurData[p + 2]];
      r = r + (r - br) * clarityAmt;
      g = g + (g - bg) * clarityAmt;
      b = b + (b - bb) * clarityAmt;
    }

    // Temperature (warm amber <-> cool blue) & Tint (green <-> magenta)
    if (tempShift !== 0 || tintShift !== 0) {
      r += tempShift + tintShift * 0.45;
      g -= tintShift * 0.85;
      b -= tempShift - tintShift * 0.45;
    }

    // Clamp intermediate before saturation/vibrance
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    // Vibrance + Saturation
    if (satGain !== 1 || vibStrength !== 0) {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const pixelSat = (maxC - minC) / 255;

      // Vibrance boosts muted colors more and protects already-saturated/skin tones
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
}

/**
 * Formats exposure meter label, e.g. "+0.7 EV", "0.0 EV", "-1.3 EV".
 */
export function formatExposureStops(stops: number): string {
  const rounded = Math.round(stops * 10) / 10;
  if (Math.abs(rounded) < 0.05) return "0.0 EV";
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)} EV`;
}

/**
 * Applies real radial barrel / fisheye distortion directly onto a Canvas 2D context.
 */
export function applyLensDistortionToCanvas(
  canvas: HTMLCanvasElement,
  lens: LensPreset
): void {
  if (lens.distortion === 0 && !lens.circularMask) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  const srcData = ctx.getImageData(0, 0, w, h);
  const dstData = ctx.createImageData(w, h);
  const src32 = new Uint32Array(srcData.data.buffer);
  const dst32 = new Uint32Array(dstData.data.buffer);

  const cx = w / 2;
  const cy = h / 2;
  const normScale = lens.circularMask ? Math.min(cx, cy) : Math.max(cx, cy);
  const k = Math.abs(lens.distortion);
  const rMaxSq = (cx * cx + cy * cy) / (normScale * normScale);

  for (let y = 0; y < h; y++) {
    const ny = (y - cy) / normScale;
    const nySq = ny * ny;
    const rowOffset = y * w;

    for (let x = 0; x < w; x++) {
      const nx = (x - cx) / normScale;
      const rSq = nx * nx + nySq;

      if (lens.circularMask) {
        const r = Math.sqrt(rSq);
        if (r > 1.0) {
          dst32[rowOffset + x] = 0xff0a0908;
          continue;
        }
        const mappedR = r === 0 ? 0 : Math.pow(r, 1 + k * 1.25);
        const scale = r === 0 ? 1 : mappedR / r;
        const sx = Math.min(w - 1, Math.max(0, Math.round(cx + nx * scale * normScale)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(cy + ny * scale * normScale)));
        dst32[rowOffset + x] = src32[sy * w + sx];
      } else {
        const factor = 1 - k * (1 - rSq / rMaxSq);
        const sx = Math.min(w - 1, Math.max(0, Math.round(cx + nx * factor * normScale)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(cy + ny * factor * normScale)));
        dst32[rowOffset + x] = src32[sy * w + sx];
      }
    }
  }

  ctx.putImageData(dstData, 0, 0);
}

/**
 * Computes EXIF summary label.
 */
export function getCameraExifSummary(lens: LensPreset, settings: CameraSettings): string {
  if (settings.mode === "auto") {
    return `${lens.focalLabel} · AUTO · ${settings.kelvin}K`;
  }
  const ap = APERTURES.includes(settings.aperture) ? settings.aperture.toFixed(1) : settings.aperture;
  return `${lens.id.toUpperCase()} · ${settings.shutterSpeed}s · f/${ap} · ISO ${settings.iso}`;
}
