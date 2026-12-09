export type FilterCategory =
  | "popular"
  | "vsco"
  | "retro"
  | "pretty"
  | "freepresets"
  | "fuji"
  | "warm"
  | "cool"
  | "bw"
  | "creative";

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
  lightroomPreset?: Omit<Partial<ColorGrading>, "hsl"> & { hsl?: Partial<HslMixMap> };
}

export interface CameraSettings {
  mode: "auto" | "manual";
  shutterSpeed: string; // e.g. "1/125", "1/60", "1/4", "1"
  aperture: number; // e.g. 1.4, 2.8, 4, 8
  iso: number; // e.g. 100, 200, 400, 800, 1600, 3200
  ev: number; // -2.0 to +2.0
  kelvin: number; // 3200 to 7500 (5500 neutral)
}

export type HslChannelId =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "aqua"
  | "blue"
  | "purple"
  | "magenta";

export interface HslChannelAdjustment {
  hue: number; // -100 to 100
  sat: number; // -100 to 100
  lum: number; // -100 to 100
}

export type HslMixMap = Record<HslChannelId, HslChannelAdjustment>;

export interface ColorGrading {
  // Light & Tone Curve (Ánh sáng & Đường cong)
  exposure: number;   // -2.0 to +2.0
  contrast: number;   // -100 to +100
  highlights: number; // -100 to +100
  shadows: number;    // -100 to +100
  whites: number;     // -100 to +100
  blacks: number;     // -100 to +100
  fade: number;       // 0 to 100 (Matte Tone Curve fade)
  // Color (Màu sắc)
  temperature: number; // -100 to +100
  tint: number;        // -100 to +100 (green <-> magenta)
  vibrance: number;    // -100 to +100
  saturation: number;  // -100 to +100
  // Color Mixer HSL (Trộn màu 8 dải)
  hsl: HslMixMap;
  // Color Grading / Split Toning (Phân màu vùng tối / vùng sáng)
  shadowHue: number;    // 0 to 360
  shadowSat: number;    // 0 to 100
  highlightHue: number; // 0 to 360
  highlightSat: number; // 0 to 100
  colorBalance: number; // -100 to +100
  // Presence, Detail & Effects (Kết cấu, Chi tiết & Hiệu ứng)
  texture: number;          // -100 to +100
  clarity: number;          // -100 to +100
  dehaze: number;           // -100 to +100
  sharpness: number;        // -100 to +100
  noiseReduction: number;   // 0 to 100
  vignette: number;         // -100 to +100
  vignetteMidpoint: number; // 0 to 100 (default 50)
  grain: number;            // 0 to 100
  grainSize: number;        // 0 to 100 (default 25)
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

export type FramePatternStyle =
  | "classic"
  | "double-border"
  | "film-margin"
  | "photo-corners"
  | "checkered"
  | "polka"
  | "rounded-matte";

export interface FrameAppearance {
  colorId: string;
  backgroundColor: string; // "auto" hoặc mã màu hex
  style: FramePatternStyle;
}

export interface FrameColorPreset {
  id: string;
  name: string;
  color: string;
  swatch: string;
}

export interface FrameStylePreset {
  id: FramePatternStyle;
  name: string;
  description: string;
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
