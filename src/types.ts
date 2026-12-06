export type FilterCategory = "popular" | "fuji" | "retro" | "warm" | "cool" | "bw" | "creative";

export interface FilmFilter {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  category: FilterCategory;
  tags?: FilterCategory[];
  popular?: boolean;
  cssFilter: string;
  swatchColors: [string, string];
  vignette?: boolean;
  vignetteStrength?: number;
  tintColor?: string;
  tintBlend?: GlobalCompositeOperation;
  fadeOverlay?: string; // Subtle lifted matte shadow color (lighten blend)
  grainMultiplier?: number;
  halation?: boolean;
  sepiaOverlay?: boolean;
}

export interface LensPreset {
  id: string;
  name: string;
  focalLabel: string;
  focalMm: number;
  nativeAperture: number;
  fovDegrees: number;
  vietnameseName: string;
  description: string;
  zoom: number;
  distortion: number; // < 0 = barrel/fisheye, 0 = rectilinear, > 0 = pincushion compression
  edgeBlur: number; // 0..1 optical peripheral softness / bokeh
  chromaticAberration: number; // 0..1 lateral R/B color fringing near edges
  bloom: number; // 0..1 mist/halation glow
  flare: "none" | "anamorphic" | "holga";
  vignetteExtra: number; // 0..0.7
  coatingTint?: string; // Subtle optical multi-coating glass cast
  circularMask?: boolean;
}

export interface CameraSettings {
  mode: "auto" | "manual";
  shutterSpeed: string; // e.g. "1/125", "1/60", "1/4", "1"
  aperture: number; // e.g. 1.4, 2.8, 4, 8
  iso: number; // e.g. 100, 200, 400, 800, 1600, 3200
  ev: number; // -2.0 to +2.0
  kelvin: number; // 3200 to 7500 (5500 neutral)
}

export interface ColorGrading {
  // Light (Ánh sáng)
  exposure: number;   // -2.0 to +2.0
  contrast: number;   // -100 to +100
  highlights: number; // -100 to +100
  shadows: number;    // -100 to +100
  whites: number;     // -100 to +100
  blacks: number;     // -100 to +100
  // Color (Màu sắc)
  temperature: number; // -100 to +100
  tint: number;        // -100 to +100 (green <-> magenta)
  vibrance: number;    // -100 to +100
  saturation: number;  // -100 to +100
  // Presence & Effects (Chi tiết & Hiệu ứng)
  sharpness: number;  // -100 to +100 (âm = làm mịn, dương = tăng nét)
  clarity: number;    // -100 to +100
  dehaze: number;     // -100 to +100
  vignette: number;   // -100 to +100
  grain: number;      // 0 to 100
}

export interface FrameSizeOption {
  id: string;
  name: string;
  ratioLabel: string;
  dimensionsLabel: string;
  width: number;  // 0 means use layout default
  height: number; // 0 means use layout default
  category: "auto" | "social" | "print" | "cinema";
}

export interface FrameLayout {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  width: number; // default canvas width in px
  height: number; // default canvas height in px
  photoSlots: number; // number of photos to capture
  aspectRatio: "1:1" | "4:3" | "3:4";
  hasBorder: boolean;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  timestamp: number;
}
