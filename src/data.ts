import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FrameAppearance,
  FrameColorPreset,
  FrameLayout,
  FrameSizeOption,
  FrameStylePreset,
  HslChannelId,
  HslMixMap,
} from "./types";

export const FILTERS: FilmFilter[] = [
  {
    "id": "none",
    "name": "Original",
    "vietnameseName": "Bản Gốc",
    "description": "Màu sắc tự nhiên, chân thực từ cảm biến ống kính (đưa toàn bộ thanh Lightroom về 0).",
    "category": "popular",
    "popular": true,
    "cssFilter": "none",
    "swatchColors": [
      "#d6cfc2",
      "#8b8378"
    ],
    "grainMultiplier": 0.35,
    "lightroomPreset": {}
  },
  {
    "id": "rni-films-3-0-vintage-agfacolor-40s",
    "name": "Agfacolor 40s",
    "vietnameseName": "Agfacolor 40s",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade).",
    "category": "retro",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#b9aa92",
      "#856751"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "contrast": -40,
      "highlights": -45,
      "shadows": 25,
      "whites": -20,
      "blacks": 10,
      "fade": 23,
      "vibrance": -15,
      "saturation": -10,
      "hsl": {
        "red": {
          "hue": 55,
          "sat": -10,
          "lum": -45
        },
        "orange": {
          "hue": 10,
          "sat": 15,
          "lum": 5
        },
        "yellow": {
          "hue": 0,
          "sat": -30,
          "lum": -15
        },
        "green": {
          "hue": 30,
          "sat": -60,
          "lum": -40
        },
        "aqua": {
          "hue": 10,
          "sat": -5,
          "lum": -15
        },
        "blue": {
          "hue": -15,
          "sat": -20,
          "lum": -30
        },
        "purple": {
          "hue": 0,
          "sat": -30,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -40,
          "lum": -35
        }
      },
      "clarity": -20,
      "noiseReduction": 12,
      "grain": 15,
      "grainSize": 90
    },
    "tags": [
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "rni-films-3-0-vintage-agfacolor-50s",
    "name": "Agfacolor 50s",
    "vietnameseName": "Agfacolor 50s",
    "description": "Bộ màu RNI Films 3.0 Vintage: bảng màu dịu nhẹ.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -45,
      "shadows": 25,
      "whites": -20,
      "blacks": 50,
      "vibrance": -20,
      "saturation": -15,
      "hsl": {
        "red": {
          "hue": 55,
          "sat": -10,
          "lum": -45
        },
        "orange": {
          "hue": 10,
          "sat": -10,
          "lum": -5
        },
        "yellow": {
          "hue": 0,
          "sat": -40,
          "lum": -15
        },
        "green": {
          "hue": 30,
          "sat": -75,
          "lum": -40
        },
        "aqua": {
          "hue": 10,
          "sat": -30,
          "lum": -15
        },
        "blue": {
          "hue": -10,
          "sat": -25,
          "lum": -30
        },
        "purple": {
          "hue": 0,
          "sat": -30,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -60,
          "lum": -35
        }
      },
      "clarity": -20,
      "noiseReduction": 12,
      "grain": 15,
      "grainSize": 80
    }
  },
  {
    "id": "rni-films-3-0-vintage-agfacolor-60s",
    "name": "Agfacolor 60s",
    "vietnameseName": "Agfacolor 60s",
    "description": "Bộ màu RNI Films 3.0 Vintage: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -45,
      "shadows": 25,
      "whites": -20,
      "blacks": 50,
      "vibrance": -15,
      "hsl": {
        "red": {
          "hue": 40,
          "sat": -40,
          "lum": -30
        },
        "orange": {
          "hue": 10,
          "sat": -30,
          "lum": -25
        },
        "yellow": {
          "hue": 0,
          "sat": -15,
          "lum": -40
        },
        "green": {
          "hue": 10,
          "sat": -55,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -50,
          "lum": -20
        },
        "blue": {
          "hue": 15,
          "sat": -42,
          "lum": -25
        },
        "purple": {
          "hue": 0,
          "sat": -40,
          "lum": -15
        },
        "magenta": {
          "hue": 0,
          "sat": -40,
          "lum": -40
        }
      },
      "clarity": -20,
      "noiseReduction": 12,
      "grain": 15,
      "grainSize": 80
    }
  },
  {
    "id": "rni-films-3-0-vintage-kodachrome-1958",
    "name": "Kodachrome 1958",
    "vietnameseName": "Kodachrome 1958",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "highlights": -60,
      "blacks": -30,
      "fade": 14,
      "vibrance": -10,
      "hsl": {
        "red": {
          "hue": 40,
          "sat": -20,
          "lum": -30
        },
        "orange": {
          "hue": 10,
          "sat": -10,
          "lum": -15
        },
        "yellow": {
          "hue": 0,
          "sat": -15,
          "lum": -40
        },
        "green": {
          "hue": 10,
          "sat": -55,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -50,
          "lum": -20
        },
        "blue": {
          "hue": 15,
          "sat": -15,
          "lum": -25
        },
        "purple": {
          "hue": 0,
          "sat": -40,
          "lum": -15
        },
        "magenta": {
          "hue": 0,
          "sat": -20,
          "lum": -40
        }
      },
      "vignette": -100,
      "vignetteMidpoint": 18,
      "grain": 25
    },
    "vignette": true,
    "vignetteStrength": 0.7
  },
  {
    "id": "rni-films-3-0-vintage-kodachrome-40s",
    "name": "Kodachrome 40s",
    "vietnameseName": "Kodachrome 40s",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade), màu sắc rực rỡ, có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.96)",
    "swatchColors": [
      "#b9aa92",
      "#856751"
    ],
    "grainMultiplier": 0.9,
    "lightroomPreset": {
      "highlights": -45,
      "shadows": 40,
      "whites": -25,
      "fade": 22,
      "vibrance": -45,
      "saturation": 20,
      "hsl": {
        "red": {
          "hue": 40,
          "sat": -30,
          "lum": 0
        },
        "orange": {
          "hue": 25,
          "sat": -20,
          "lum": -10
        },
        "yellow": {
          "hue": 20,
          "sat": -25,
          "lum": -35
        },
        "green": {
          "hue": 10,
          "sat": -90,
          "lum": -45
        },
        "aqua": {
          "hue": 0,
          "sat": -50,
          "lum": -20
        },
        "blue": {
          "hue": 15,
          "sat": -15,
          "lum": -30
        },
        "purple": {
          "hue": 0,
          "sat": -25,
          "lum": -15
        },
        "magenta": {
          "hue": 0,
          "sat": -21,
          "lum": -40
        }
      },
      "clarity": -10,
      "vignette": -10,
      "grain": 30
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "rni-films-3-0-vintage-kodachrome-50s",
    "name": "Kodachrome 50s",
    "vietnameseName": "Kodachrome 50s",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.96)",
    "swatchColors": [
      "#b9aa92",
      "#856751"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "contrast": 20,
      "highlights": -50,
      "shadows": 30,
      "blacks": 12,
      "fade": 22,
      "vibrance": -50,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -7,
          "lum": -25
        },
        "orange": {
          "hue": 20,
          "sat": 20,
          "lum": 5
        },
        "yellow": {
          "hue": 0,
          "sat": -25,
          "lum": -11
        },
        "green": {
          "hue": 20,
          "sat": -50,
          "lum": -30
        },
        "aqua": {
          "hue": -20,
          "sat": -50,
          "lum": -20
        },
        "blue": {
          "hue": 20,
          "sat": -30,
          "lum": -20
        },
        "purple": {
          "hue": 0,
          "sat": -14,
          "lum": -25
        },
        "magenta": {
          "hue": 0,
          "sat": 10,
          "lum": -40
        }
      },
      "noiseReduction": 12,
      "vignette": -10,
      "vignetteMidpoint": 90,
      "grain": 25
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "rni-films-3-0-vintage-kodachrome-60s",
    "name": "Kodachrome 60s",
    "vietnameseName": "Kodachrome 60s",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.92)",
    "swatchColors": [
      "#b9aa92",
      "#856751"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "highlights": -30,
      "shadows": 40,
      "whites": -20,
      "blacks": -20,
      "fade": 40,
      "vibrance": -5,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -20,
          "lum": -20
        },
        "orange": {
          "hue": 10,
          "sat": 15,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": -60,
          "lum": -20
        },
        "green": {
          "hue": 15,
          "sat": -25,
          "lum": -40
        },
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": -20
        },
        "blue": {
          "hue": 10,
          "sat": -25,
          "lum": -25
        },
        "purple": {
          "hue": 0,
          "sat": -35,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -30,
          "lum": 0
        }
      },
      "clarity": -10,
      "grain": 25
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "rni-films-3-0-vintage-kodachrome-64",
    "name": "Kodachrome 64",
    "vietnameseName": "Kodachrome 64",
    "description": "Bộ màu RNI Films 3.0 Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "contrast": 20,
      "highlights": -60,
      "shadows": 43,
      "blacks": -30,
      "fade": 14,
      "vibrance": -10,
      "hsl": {
        "red": {
          "hue": 40,
          "sat": 6,
          "lum": -30
        },
        "orange": {
          "hue": 10,
          "sat": 55,
          "lum": -15
        },
        "yellow": {
          "hue": 0,
          "sat": 16,
          "lum": -40
        },
        "green": {
          "hue": 10,
          "sat": -55,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -50,
          "lum": -20
        },
        "blue": {
          "hue": -18,
          "sat": -15,
          "lum": -46
        },
        "purple": {
          "hue": 0,
          "sat": -40,
          "lum": -15
        },
        "magenta": {
          "hue": 0,
          "sat": -20,
          "lum": -40
        }
      },
      "clarity": 10,
      "noiseReduction": 12,
      "grain": 25
    }
  },
  {
    "id": "vintage-classic-n-u-vintage-nh",
    "name": "NÂU VINTAGE NHẸ_",
    "vietnameseName": "NÂU VINTAGE NHẸ_",
    "description": "Bộ màu Vintage Classic: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#c5d17b",
      "#3445a2"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -9,
      "blacks": -11,
      "fade": 43,
      "saturation": -27,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": -3,
          "lum": -1
        },
        "yellow": {
          "hue": 0,
          "sat": 1,
          "lum": -3
        },
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": 3
        },
        "blue": {
          "hue": -9,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 32,
      "highlightHue": 68,
      "highlightSat": 33,
      "colorBalance": 46
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(205, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-classic-vintage-love-no-11",
    "name": "Vintage love No.11",
    "vietnameseName": "Vintage love No.11",
    "description": "Bộ màu Vintage Classic: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng, có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#e6d565",
      "#223fb4"
    ],
    "grainMultiplier": 0.77,
    "lightroomPreset": {
      "contrast": 17,
      "highlights": -13,
      "shadows": 12,
      "fade": 28,
      "vibrance": -8,
      "saturation": -49,
      "hsl": {
        "red": {
          "hue": -39,
          "sat": 4,
          "lum": 23
        },
        "orange": {
          "hue": -18,
          "sat": 16,
          "lum": 25
        },
        "yellow": {
          "hue": 0,
          "sat": 23,
          "lum": 0
        },
        "green": {
          "hue": -5,
          "sat": 35,
          "lum": 2
        },
        "aqua": {
          "hue": -7,
          "sat": 23,
          "lum": 0
        },
        "blue": {
          "hue": 2,
          "sat": 16,
          "lum": 21
        },
        "purple": {
          "hue": 23,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 18,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 228,
      "shadowSat": 78,
      "highlightHue": 52,
      "highlightSat": 76,
      "colorBalance": 63,
      "clarity": 35,
      "sharpness": 14,
      "noiseReduction": 25,
      "vignette": -38,
      "vignetteMidpoint": 54,
      "grain": 21,
      "grainSize": 36
    },
    "tags": [
      "warm",
      "creative"
    ],
    "vignette": true,
    "vignetteStrength": 0.38,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 133, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-lightroom-classic-tri-x",
    "name": "Classic Tri-X",
    "vietnameseName": "Classic Tri-X",
    "description": "Bộ màu Vintage Lightroom: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(1.06)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.33,
      "contrast": 60,
      "highlights": -12,
      "shadows": 3,
      "saturation": -100,
      "clarity": -25,
      "noiseReduction": 24
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "vintage-lightroom-soft-parchment",
    "name": "Soft Parchment",
    "vietnameseName": "Soft Parchment",
    "description": "Bộ màu Vintage Lightroom: phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#d5d29a",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 4,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 0,
          "lum": 10
        },
        "orange": {
          "hue": 0,
          "sat": 0,
          "lum": 15
        },
        "green": {
          "hue": 0,
          "sat": 23,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": 29,
          "lum": -23
        },
        "blue": {
          "hue": 0,
          "sat": 56,
          "lum": -21
        }
      },
      "highlightHue": 57,
      "highlightSat": 24,
      "colorBalance": 9,
      "noiseReduction": 12,
      "vignette": -32
    },
    "tags": [
      "warm",
      "creative"
    ],
    "vignette": true,
    "vignetteStrength": 0.32,
    "tintColor": "rgba(219, 213, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-lightroom-touch-of-vintage-green",
    "name": "Touch of Vintage Green",
    "vietnameseName": "Touch of Vintage Green",
    "description": "Bộ màu Vintage Lightroom: tông ấm cổ điển, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(1.06) sepia(0.06)",
    "swatchColors": [
      "#bfd874",
      "#24668a"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.4,
      "contrast": 18,
      "highlights": -18,
      "shadows": 4,
      "temperature": 14,
      "tint": -1,
      "vibrance": -40,
      "saturation": 3,
      "hsl": {
        "red": {
          "hue": -15,
          "sat": -27,
          "lum": 20
        },
        "orange": {
          "hue": 22,
          "sat": 10,
          "lum": 55
        },
        "yellow": {
          "hue": 38,
          "sat": 10,
          "lum": 6
        },
        "green": {
          "hue": 21,
          "sat": -31,
          "lum": 5
        },
        "aqua": {
          "hue": 27,
          "sat": 21,
          "lum": 0
        },
        "blue": {
          "hue": -19,
          "sat": 33,
          "lum": 23
        },
        "purple": {
          "hue": 3,
          "sat": 27,
          "lum": 0
        },
        "magenta": {
          "hue": 23,
          "sat": 27,
          "lum": 21
        }
      },
      "shadowHue": 201,
      "shadowSat": 41,
      "highlightHue": 75,
      "highlightSat": 30,
      "colorBalance": 38,
      "clarity": -4,
      "sharpness": 34,
      "noiseReduction": 100
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(112, 181, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-lightroom-vintage-fade",
    "name": "Vintage Fade",
    "vietnameseName": "Vintage Fade",
    "description": "Bộ màu Vintage Lightroom: tông ấm cổ điển, bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "sepia(0.17)",
    "swatchColors": [
      "#e2e468",
      "#7f5f2e"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 4,
      "highlights": -21,
      "shadows": 21,
      "temperature": 43,
      "tint": -1,
      "vibrance": -10,
      "saturation": -35,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -40,
          "lum": 10
        },
        "orange": {
          "hue": 0,
          "sat": -40,
          "lum": 10
        },
        "yellow": {
          "hue": 0,
          "sat": -40,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": -30,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": -40,
          "lum": 10
        },
        "blue": {
          "hue": 0,
          "sat": -50,
          "lum": 20
        },
        "purple": {
          "hue": 0,
          "sat": -50,
          "lum": 20
        },
        "magenta": {
          "hue": 0,
          "sat": -50,
          "lum": 10
        }
      },
      "shadowHue": 36,
      "shadowSat": 27,
      "highlightHue": 61,
      "highlightSat": 22,
      "colorBalance": -17,
      "clarity": -15,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(219, 176, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-vegas-vintage-vegas-test2",
    "name": "Vintage Vegas [test2]",
    "vietnameseName": "Vintage Vegas [test2]",
    "description": "Bộ màu Vintage Vegas: bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#e4e665",
      "#1c2d92"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.1,
      "contrast": 54,
      "highlights": -8,
      "shadows": 19,
      "saturation": -31,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": -41,
          "lum": 0
        },
        "yellow": {
          "hue": 2,
          "sat": -77,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": 0,
          "lum": 3
        },
        "blue": {
          "hue": 8,
          "sat": 62,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": 41,
          "lum": 6
        },
        "magenta": {
          "hue": 0,
          "sat": 23,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 52,
      "highlightHue": 61,
      "highlightSat": 76,
      "colorBalance": -25,
      "clarity": 37,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(217, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-winter-berry-pie",
    "name": "Berry Pie",
    "vietnameseName": "Berry Pie",
    "description": "Bộ màu Vintage Winter: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#b9aa92",
      "#854691"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -100,
      "fade": 31,
      "hsl": {
        "yellow": {
          "hue": 0,
          "sat": -2,
          "lum": 0
        },
        "green": {
          "hue": 35,
          "sat": -55,
          "lum": 0
        },
        "aqua": {
          "hue": 100,
          "sat": 12,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 16,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": 15,
          "lum": 0
        }
      },
      "shadowHue": 291,
      "shadowSat": 13,
      "colorBalance": 2,
      "clarity": 9,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vintage-winter-cool-morning",
    "name": "Cool Morning",
    "vietnameseName": "Cool Morning",
    "description": "Bộ màu Vintage Winter: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#bfab8c",
      "#443c9a"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -100,
      "shadows": 17,
      "fade": 31,
      "hsl": {
        "yellow": {
          "hue": 0,
          "sat": -2,
          "lum": 0
        },
        "green": {
          "hue": 35,
          "sat": -55,
          "lum": 0
        },
        "aqua": {
          "hue": 100,
          "sat": 12,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 16,
          "lum": 0
        }
      },
      "shadowHue": 245,
      "shadowSat": 23,
      "highlightHue": 175,
      "highlightSat": 8,
      "colorBalance": 2,
      "clarity": 43,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(121, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-winter-country-winter",
    "name": "Country Winter",
    "vietnameseName": "Country Winter",
    "description": "Bộ màu Vintage Winter: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#b9aa92",
      "#374a9f"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -100,
      "fade": 31,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 17,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": 23,
          "lum": 0
        },
        "yellow": {
          "hue": 3,
          "sat": 36,
          "lum": 0
        },
        "green": {
          "hue": -100,
          "sat": -55,
          "lum": 0
        },
        "aqua": {
          "hue": 45,
          "sat": 12,
          "lum": 0
        },
        "blue": {
          "hue": -30,
          "sat": 16,
          "lum": 0
        },
        "purple": {
          "hue": -43,
          "sat": 15,
          "lum": 0
        }
      },
      "shadowHue": 229,
      "shadowSat": 29,
      "colorBalance": 2,
      "clarity": 13,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 131, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-winter-sweet-frost",
    "name": "Sweet Frost",
    "vietnameseName": "Sweet Frost",
    "description": "Bộ màu Vintage Winter: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#c9c482",
      "#2e22b4"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -100,
      "fade": 31,
      "hsl": {
        "yellow": {
          "hue": 0,
          "sat": -2,
          "lum": 0
        },
        "green": {
          "hue": 35,
          "sat": -55,
          "lum": 0
        },
        "aqua": {
          "hue": 100,
          "sat": 12,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 16,
          "lum": 0
        }
      },
      "shadowHue": 245,
      "shadowSat": 54,
      "highlightHue": 56,
      "highlightSat": 22,
      "colorBalance": 2,
      "clarity": 3,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(121, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "t-nhi-n-natural-natural-light-collection-01-lr4",
    "name": "Natural Light Collection 01 Lr4 color-shop",
    "vietnameseName": "Natural Light Collection 01 Lr4 color-shop",
    "description": "Bộ màu Tự nhiên (Natural): tông ấm cổ điển, nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.88) sepia(0.22)",
    "swatchColors": [
      "#d9e665",
      "#5836a0"
    ],
    "grainMultiplier": 0.79,
    "lightroomPreset": {
      "contrast": 60,
      "highlights": -30,
      "shadows": 30,
      "whites": 10,
      "fade": 62,
      "temperature": 100,
      "tint": -28,
      "vibrance": 30,
      "saturation": -30,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 20,
          "lum": 40
        },
        "orange": {
          "hue": 0,
          "sat": 5,
          "lum": 5
        },
        "yellow": {
          "hue": 0,
          "sat": 5,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": 5,
          "lum": 0
        },
        "aqua": {
          "hue": -10,
          "sat": 0,
          "lum": 0
        },
        "blue": {
          "hue": -10,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 259,
      "shadowSat": 30,
      "highlightHue": 66,
      "highlightSat": 34,
      "colorBalance": 20,
      "clarity": 50,
      "sharpness": 25,
      "noiseReduction": 12,
      "grain": 23,
      "grainSize": 10
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(208, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "t-nhi-n-natural-natural-light-collection-04-lr4",
    "name": "Natural Light Collection 04 Lr4 color-shop",
    "vietnameseName": "Natural Light Collection 04 Lr4 color-shop",
    "description": "Bộ màu Tự nhiên (Natural): nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.89)",
    "swatchColors": [
      "#bbc784",
      "#934343"
    ],
    "grainMultiplier": 0.89,
    "lightroomPreset": {
      "contrast": 55,
      "highlights": -40,
      "shadows": 80,
      "whites": -25,
      "blacks": 68,
      "fade": 56,
      "temperature": 3,
      "tint": 10,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -10,
          "lum": 10
        },
        "orange": {
          "hue": 0,
          "sat": -20,
          "lum": 20
        },
        "yellow": {
          "hue": -25,
          "sat": -20,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": 0,
          "lum": -5
        },
        "aqua": {
          "hue": -20,
          "sat": 0,
          "lum": 0
        },
        "blue": {
          "hue": -20,
          "sat": 0,
          "lum": 0
        },
        "purple": {
          "hue": 40,
          "sat": 0,
          "lum": 10
        },
        "magenta": {
          "hue": 20,
          "sat": 0,
          "lum": 10
        }
      },
      "shadowHue": 0,
      "shadowSat": 16,
      "highlightHue": 71,
      "highlightSat": 17,
      "sharpness": 15,
      "noiseReduction": 12,
      "grain": 29,
      "grainSize": 28
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "t-nhi-n-natural-natural-light-collection-07-lr4",
    "name": "Natural Light Collection 07 Lr4 color-shop",
    "vietnameseName": "Natural Light Collection 07 Lr4 color-shop",
    "description": "Bộ màu Tự nhiên (Natural): tông ấm cổ điển, nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.9) sepia(0.22)",
    "swatchColors": [
      "#b365e6",
      "#2d31a9"
    ],
    "grainMultiplier": 0.98,
    "lightroomPreset": {
      "contrast": 80,
      "highlights": -30,
      "shadows": 25,
      "whites": -20,
      "blacks": -60,
      "fade": 52,
      "temperature": 100,
      "tint": -10,
      "vibrance": 15,
      "saturation": -3,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -15,
          "lum": 20
        },
        "orange": {
          "hue": 30,
          "sat": -10,
          "lum": 20
        },
        "yellow": {
          "hue": -10,
          "sat": -20,
          "lum": 0
        },
        "green": {
          "hue": 10,
          "sat": -25,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -5,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": -20,
          "lum": -20
        },
        "purple": {
          "hue": 15,
          "sat": -30,
          "lum": 0
        },
        "magenta": {
          "hue": 25,
          "sat": -10,
          "lum": 0
        }
      },
      "shadowHue": 238,
      "shadowSat": 40,
      "highlightHue": 276,
      "highlightSat": 13,
      "clarity": 40,
      "noiseReduction": 12,
      "grain": 35,
      "grainSize": 35
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 115, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "t-nhi-n-natural-natural-light-collection-10-lr4",
    "name": "Natural Light Collection 10 Lr4 color-shop",
    "vietnameseName": "Natural Light Collection 10 Lr4 color-shop",
    "description": "Bộ màu Tự nhiên (Natural): ảnh đen trắng tương phản phim, có hạt phim analog.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.89)",
    "swatchColors": [
      "#d9d8d2",
      "#49494c"
    ],
    "grainMultiplier": 1.5,
    "lightroomPreset": {
      "contrast": 5,
      "highlights": -35,
      "shadows": 70,
      "whites": 70,
      "blacks": -35,
      "fade": 56,
      "temperature": 3,
      "tint": 10,
      "saturation": -100,
      "clarity": -10,
      "sharpness": 12,
      "noiseReduction": 12,
      "grain": 85,
      "grainSize": 30
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vintage-wedding-vintage-wedding-01",
    "name": "Vintage Wedding - 01",
    "vietnameseName": "Vintage Wedding - 01",
    "description": "Bộ màu Vintage Wedding: nền tối mờ lì (matte fade), màu sắc rực rỡ, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#beab8d",
      "#856751"
    ],
    "grainMultiplier": 0.81,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -60,
      "shadows": 69,
      "whites": -19,
      "blacks": -5,
      "fade": 28,
      "vibrance": 21,
      "saturation": -10,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": 0,
          "lum": 16
        },
        "yellow": {
          "hue": 15,
          "sat": -11,
          "lum": 10
        },
        "green": {
          "hue": 13,
          "sat": -13,
          "lum": 6
        },
        "aqua": {
          "hue": 4,
          "sat": -16,
          "lum": 0
        },
        "blue": {
          "hue": -9,
          "sat": 0,
          "lum": -9
        }
      },
      "highlightHue": 49,
      "highlightSat": 7,
      "sharpness": 57,
      "noiseReduction": 12,
      "grain": 24
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vintage-wedding-vintage-wedding-06",
    "name": "Vintage Wedding - 06",
    "vietnameseName": "Vintage Wedding - 06",
    "description": "Bộ màu Vintage Wedding: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#c0ab8c",
      "#71523d"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -16,
      "shadows": 30,
      "whites": -16,
      "blacks": 14,
      "saturation": 5,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": -1,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": -18,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": -19,
          "lum": 0
        },
        "green": {
          "hue": 28,
          "sat": -36,
          "lum": 0
        },
        "aqua": {
          "hue": 15,
          "sat": 2,
          "lum": 19
        },
        "blue": {
          "hue": -4,
          "sat": -32,
          "lum": -4
        },
        "magenta": {
          "hue": 13,
          "sat": -20,
          "lum": 10
        }
      },
      "shadowHue": 176,
      "shadowSat": 7,
      "highlightHue": 0,
      "highlightSat": 9,
      "clarity": 15,
      "sharpness": 24,
      "noiseReduction": 22
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "vintage-wedding-vintage-wedding-12",
    "name": "Vintage Wedding - 12",
    "vietnameseName": "Vintage Wedding - 12",
    "description": "Bộ màu Vintage Wedding: nền tối mờ lì (matte fade), màu sắc rực rỡ, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#beab8d",
      "#8c664a"
    ],
    "grainMultiplier": 0.9,
    "lightroomPreset": {
      "contrast": 55,
      "highlights": -18,
      "shadows": 30,
      "whites": 61,
      "blacks": 70,
      "fade": 26,
      "vibrance": -15,
      "saturation": 20,
      "hsl": {
        "yellow": {
          "hue": 6,
          "sat": -51,
          "lum": 0
        },
        "green": {
          "hue": 40,
          "sat": -40,
          "lum": 0
        },
        "aqua": {
          "hue": 4,
          "sat": -30,
          "lum": 0
        },
        "blue": {
          "hue": 17,
          "sat": 0,
          "lum": 6
        }
      },
      "shadowHue": 216,
      "shadowSat": 8,
      "highlightHue": 53,
      "highlightSat": 7,
      "sharpness": 89,
      "noiseReduction": 12,
      "grain": 30,
      "grainSize": 27
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vintage-wedding-vintage-wedding-19",
    "name": "Vintage Wedding - 19",
    "vietnameseName": "Vintage Wedding - 19",
    "description": "Bộ màu Vintage Wedding: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#a9a1ce",
      "#4b3b9c"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "contrast": 12,
      "highlights": 10,
      "shadows": 35,
      "whites": 10,
      "blacks": 35,
      "fade": 26,
      "vibrance": -10,
      "shadowHue": 250,
      "shadowSat": 25,
      "highlightHue": 250,
      "highlightSat": 12,
      "sharpness": 81,
      "noiseReduction": 6,
      "grain": 15
    },
    "tags": [
      "retro",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(130, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vintage-wedding-vintage-wedding-26",
    "name": "Vintage Wedding - 26",
    "vietnameseName": "Vintage Wedding - 26",
    "description": "Bộ màu Vintage Wedding: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#d0b79f",
      "#856751"
    ],
    "grainMultiplier": 0.66,
    "lightroomPreset": {
      "contrast": 15,
      "highlights": 5,
      "shadows": 28,
      "whites": 26,
      "blacks": 28,
      "fade": 28,
      "vibrance": 25,
      "saturation": 5,
      "hsl": {
        "yellow": {
          "hue": 6,
          "sat": -31,
          "lum": 0
        },
        "green": {
          "hue": 40,
          "sat": -25,
          "lum": 0
        },
        "aqua": {
          "hue": 4,
          "sat": -30,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 0,
          "lum": 6
        }
      },
      "highlightHue": 29,
      "highlightSat": 15,
      "clarity": 37,
      "sharpness": 81,
      "noiseReduction": 6,
      "grain": 14,
      "grainSize": 65
    },
    "tags": [
      "retro",
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vintage-wedding-vintage-wedding-35-b-w",
    "name": "Vintage Wedding - 35 b&w",
    "vietnameseName": "Vintage Wedding - 35 b&w",
    "description": "Bộ màu Vintage Wedding: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.92)",
    "swatchColors": [
      "#d9d8d2",
      "#49494c"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 22,
      "highlights": 12,
      "shadows": 56,
      "whites": 41,
      "blacks": -25,
      "fade": 41,
      "saturation": -100,
      "shadowHue": 34,
      "shadowSat": 5,
      "highlightHue": 72,
      "highlightSat": 5,
      "sharpness": 76,
      "noiseReduction": 12
    },
    "tags": [
      "pretty",
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-azure-mist-pretty-presets-l",
    "name": "Azure Mist {Pretty Presets LR4-LR5}",
    "vietnameseName": "Azure Mist {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.92)",
    "swatchColors": [
      "#a1b4ce",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 41,
      "saturation": -100,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 55,
          "lum": 31
        },
        "orange": {
          "hue": 0,
          "sat": 55,
          "lum": 26
        },
        "yellow": {
          "hue": 0,
          "sat": 14,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": 55,
          "lum": 21
        },
        "aqua": {
          "hue": 0,
          "sat": 55,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 55,
          "lum": 17
        },
        "purple": {
          "hue": 0,
          "sat": 19,
          "lum": 7
        },
        "magenta": {
          "hue": 0,
          "sat": 17,
          "lum": 31
        }
      },
      "highlightHue": 215,
      "highlightSat": 12,
      "colorBalance": 52,
      "sharpness": 25,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-faded-film-pretty-presets-l",
    "name": "Faded Film {Pretty Presets LR4-LR5}",
    "vietnameseName": "Faded Film {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.9)",
    "swatchColors": [
      "#b9aa92",
      "#b48b22"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.6,
      "contrast": -4,
      "highlights": -17,
      "shadows": 20,
      "whites": -52,
      "blacks": 9,
      "fade": 50,
      "vibrance": 25,
      "saturation": -55,
      "hsl": {
        "yellow": {
          "hue": -6,
          "sat": 9,
          "lum": 0
        }
      },
      "shadowHue": 43,
      "shadowSat": 64,
      "colorBalance": 84,
      "clarity": 7,
      "sharpness": 25,
      "noiseReduction": 100
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(219, 188, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-fine-art-film-fine-art-film-pretty-preset",
    "name": "Fine Art Film {Pretty Presets LR4-LR5}",
    "vietnameseName": "Fine Art Film {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.89)",
    "swatchColors": [
      "#d9d8d2",
      "#49494c"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.71,
      "contrast": 55,
      "highlights": 14,
      "shadows": 62,
      "whites": -24,
      "blacks": -27,
      "fade": 55,
      "saturation": -100,
      "clarity": 44
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-luxe-cocoa-pretty-presets-l",
    "name": "Luxe Cocoa {Pretty Presets LR4-LR5}",
    "vietnameseName": "Luxe Cocoa {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.92)",
    "swatchColors": [
      "#d0cdc8",
      "#463535"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 40,
      "saturation": -100,
      "shadowHue": 360,
      "shadowSat": 31,
      "highlightHue": 37,
      "highlightSat": 21,
      "colorBalance": 100,
      "sharpness": 60,
      "noiseReduction": 35
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-luxe-noir-pretty-presets-lr",
    "name": "Luxe Noir {Pretty Presets LR4-LR5}",
    "vietnameseName": "Luxe Noir {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.9)",
    "swatchColors": [
      "#d9d8d2",
      "#283653"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 51,
      "saturation": -100,
      "shadowHue": 220,
      "shadowSat": 89,
      "highlightHue": 210,
      "highlightSat": 4,
      "colorBalance": 100,
      "sharpness": 70,
      "noiseReduction": 35,
      "vignette": -2
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-matte-color-pretty-presets",
    "name": "Matte Color {Pretty Presets LR4-LR5}",
    "vietnameseName": "Matte Color {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: nền tối mờ lì (matte fade).",
    "category": "pretty",
    "cssFilter": "contrast(0.9)",
    "swatchColors": [
      "#c7bba8",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": 20,
      "shadows": 41,
      "whites": 24,
      "blacks": 20,
      "fade": 48,
      "noiseReduction": 12
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-fine-art-film-nostalgic-film-pretty-prese",
    "name": "Nostalgic Film {Pretty Presets LR4-LR5}",
    "vietnameseName": "Nostalgic Film {Pretty Presets LR4-LR5}",
    "description": "Bộ màu Pretty Fine Art Film: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.91)",
    "swatchColors": [
      "#cfcec9",
      "#44363d"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 9,
      "highlights": 8,
      "whites": -19,
      "blacks": -49,
      "fade": 44,
      "saturation": -100,
      "shadowHue": 329,
      "shadowSat": 26,
      "highlightHue": 53,
      "highlightSat": 11,
      "colorBalance": 65,
      "clarity": 35,
      "noiseReduction": 12
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-dreamy-baby-baby-blue-raw-lr4-pretty-pres",
    "name": "Baby Blue RAW LR4 Pretty Presets_",
    "vietnameseName": "Baby Blue RAW LR4 Pretty Presets_",
    "description": "Bộ màu Pretty Dreamy Baby: tông lạnh trong trẻo, màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#d9c873",
      "#512d81"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.98,
      "contrast": -32,
      "highlights": -37,
      "shadows": 37,
      "whites": -56,
      "blacks": 49,
      "temperature": -16,
      "tint": -4,
      "vibrance": 36,
      "saturation": -19,
      "hsl": {
        "red": {
          "hue": -31,
          "sat": -7,
          "lum": 15
        },
        "orange": {
          "hue": 0,
          "sat": -19,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 7,
          "lum": 0
        }
      },
      "shadowHue": 266,
      "shadowSat": 29,
      "highlightHue": 50,
      "highlightSat": 30,
      "colorBalance": 55,
      "clarity": 5,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(219, 201, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-dreamy-baby-color-light-raw-lr4-pretty-pr",
    "name": "Color & Light RAW LR4 Pretty Presets_",
    "vietnameseName": "Color & Light RAW LR4 Pretty Presets_",
    "description": "Bộ màu Pretty Dreamy Baby: tông lạnh trong trẻo, màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#c9d973",
      "#764d38"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 1.1,
      "contrast": -24,
      "highlights": -34,
      "shadows": 17,
      "whites": -27,
      "blacks": -1,
      "temperature": -10,
      "tint": 4,
      "vibrance": 17,
      "saturation": -17,
      "hsl": {
        "orange": {
          "hue": 14,
          "sat": -17,
          "lum": 2
        },
        "aqua": {
          "hue": 0,
          "sat": 19,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 29,
          "lum": 0
        }
      },
      "shadowHue": 21,
      "shadowSat": 14,
      "highlightHue": 69,
      "highlightSat": 35,
      "colorBalance": -76,
      "clarity": -5,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(203, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-dreamy-baby-color-me-pretty-raw-lr4-prett",
    "name": "Color Me Pretty RAW LR4 Pretty Presets",
    "vietnameseName": "Color Me Pretty RAW LR4 Pretty Presets",
    "description": "Bộ màu Pretty Dreamy Baby: tông lạnh trong trẻo, màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#d0d07c",
      "#512a84"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.85,
      "contrast": 67,
      "highlights": -5,
      "shadows": 59,
      "whites": -48,
      "blacks": 25,
      "temperature": -13,
      "tint": -11,
      "vibrance": 27,
      "saturation": -29,
      "hsl": {
        "blue": {
          "hue": 0,
          "sat": 12,
          "lum": 0
        }
      },
      "shadowHue": 266,
      "shadowSat": 33,
      "highlightHue": 60,
      "highlightSat": 20,
      "colorBalance": 45,
      "clarity": -17
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(158, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-dreamy-baby-dreamy-b-w-raw-lr4-pretty-pre",
    "name": "Dreamy B&W RAW LR4 Pretty Presets",
    "vietnameseName": "Dreamy B&W RAW LR4 Pretty Presets",
    "description": "Bộ màu Pretty Dreamy Baby: tông ấm cổ điển, bảng màu dịu nhẹ.",
    "category": "pretty",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#c2ab8a",
      "#6f553e"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.73,
      "contrast": 55,
      "highlights": -2,
      "shadows": 2,
      "whites": -20,
      "blacks": 5,
      "temperature": 8,
      "saturation": -100,
      "shadowHue": 20,
      "shadowSat": 5,
      "highlightHue": 50,
      "highlightSat": 5,
      "colorBalance": -36,
      "clarity": 7,
      "noiseReduction": 12,
      "vignette": -19
    },
    "tags": [
      "warm",
      "creative"
    ],
    "vignette": true,
    "vignetteStrength": 0.19
  },
  {
    "id": "pretty-dreamy-baby-dreamy-baby-raw-lr4-pretty-pr",
    "name": "Dreamy Baby RAW LR4 Pretty Presets_",
    "vietnameseName": "Dreamy Baby RAW LR4 Pretty Presets_",
    "description": "Bộ màu Pretty Dreamy Baby: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#d0c27b",
      "#512d81"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.61,
      "contrast": -7,
      "highlights": -34,
      "shadows": 41,
      "whites": -29,
      "blacks": 100,
      "temperature": 2,
      "tint": -4,
      "vibrance": 34,
      "saturation": -19,
      "hsl": {
        "red": {
          "hue": -31,
          "sat": -7,
          "lum": 15
        },
        "orange": {
          "hue": 0,
          "sat": -19,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 7,
          "lum": 0
        }
      },
      "shadowHue": 266,
      "shadowSat": 29,
      "highlightHue": 50,
      "highlightSat": 30,
      "colorBalance": 55,
      "clarity": 7,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(219, 201, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-pastels-alabaster-pretty-presets-raw-lr4",
    "name": "Alabaster {Pretty Presets RAW LR4}",
    "vietnameseName": "Alabaster {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#d1da95",
      "#3445a2"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 35,
      "blacks": 15,
      "fade": 43,
      "saturation": -15,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": -3,
          "lum": -1
        },
        "yellow": {
          "hue": 0,
          "sat": 1,
          "lum": -3
        },
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": 3
        },
        "blue": {
          "hue": -9,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 32,
      "highlightHue": 68,
      "highlightSat": 33,
      "colorBalance": 46,
      "clarity": 10,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(205, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-pastels-bluejay-pretty-presets-raw-lr4",
    "name": "Bluejay {Pretty Presets RAW LR4}",
    "vietnameseName": "Bluejay {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#b9aa92",
      "#3646a0"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.07,
      "contrast": -16,
      "highlights": -8,
      "shadows": 8,
      "whites": -35,
      "blacks": 20,
      "fade": 30,
      "vibrance": 49,
      "saturation": -15,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -1,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": 6,
          "lum": -22
        },
        "green": {
          "hue": 0,
          "sat": -3,
          "lum": 3
        },
        "aqua": {
          "hue": 0,
          "sat": 10,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 10,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": 5,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 30,
      "colorBalance": 49,
      "clarity": 15,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 128, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-pastels-coral-bliss-pretty-presets-raw-lr",
    "name": "Coral Bliss {Pretty Presets RAW LR4}",
    "vietnameseName": "Coral Bliss {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#cdd17b",
      "#462ea8"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.33,
      "contrast": 10,
      "highlights": -11,
      "shadows": -13,
      "blacks": -10,
      "fade": 26,
      "tint": 33,
      "vibrance": 25,
      "shadowHue": 252,
      "shadowSat": 39,
      "highlightHue": 63,
      "highlightSat": 33,
      "colorBalance": 8,
      "noiseReduction": 29,
      "vignette": -10
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(133, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-pastels-mint-blue-pretty-presets-raw-lr4",
    "name": "Mint Blue {Pretty Presets RAW LR4}",
    "vietnameseName": "Mint Blue {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#c7bba8",
      "#1c2d92"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "vibrance": 60,
      "hsl": {
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": -3
        },
        "blue": {
          "hue": 0,
          "sat": -41,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 57,
      "colorBalance": -13,
      "sharpness": 16,
      "noiseReduction": 30
    },
    "tags": [
      "cool",
      "creative"
    ],
    "tintColor": "rgba(112, 128, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-pastels-mocha-java-pretty-presets-raw-lr4",
    "name": "Mocha Java {Pretty Presets RAW LR4}",
    "vietnameseName": "Mocha Java {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.93)",
    "swatchColors": [
      "#d6d3c2",
      "#433f37"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "blacks": -13,
      "fade": 35,
      "saturation": -100,
      "shadowHue": 37,
      "shadowSat": 22,
      "highlightHue": 50,
      "highlightSat": 51,
      "colorBalance": 100,
      "sharpness": 70,
      "noiseReduction": 35,
      "vignette": -2
    },
    "tags": [
      "pretty",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-pastels-pink-skies-pretty-presets-raw-lr4",
    "name": "Pink Skies {Pretty Presets RAW LR4}",
    "vietnameseName": "Pink Skies {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Pastels: nền tối mờ lì (matte fade), phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#d59a9a",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 18,
      "hsl": {
        "magenta": {
          "hue": 0,
          "sat": 0,
          "lum": -27
        }
      },
      "highlightHue": 0,
      "highlightSat": 24,
      "colorBalance": -71,
      "noiseReduction": 12
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(219, 112, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-berrylicious-raw",
    "name": "Color Preset - Berrylicious {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Berrylicious {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: tông ấm cổ điển, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "sepia(0.05)",
    "swatchColors": [
      "#dbbf94",
      "#4b337a"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "temperature": 12,
      "tint": 6,
      "hsl": {
        "magenta": {
          "hue": 0,
          "sat": -25,
          "lum": 0
        }
      },
      "shadowHue": 260,
      "shadowSat": 20,
      "highlightHue": 36,
      "highlightSat": 24,
      "colorBalance": 4,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(219, 176, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-blue-bird-raw-pr",
    "name": "Color Preset - Blue Bird {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Blue Bird {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#d0c79f",
      "#1c4f92"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.2,
      "contrast": 31,
      "highlights": 5,
      "shadows": 7,
      "blacks": 18,
      "saturation": 3,
      "shadowHue": 214,
      "shadowSat": 76,
      "highlightHue": 49,
      "highlightSat": 16,
      "colorBalance": 86,
      "clarity": 15
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(112, 158, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-dew-drops-raw-pr",
    "name": "Color Preset - Dew Drops {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Dew Drops {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#c7d378",
      "#3b22b4"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.5,
      "contrast": -25,
      "highlights": -25,
      "shadows": 25,
      "whites": -55,
      "blacks": 25,
      "fade": 25,
      "temperature": -5,
      "tint": -10,
      "vibrance": 80,
      "saturation": -15,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -10,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": -20,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": -10,
          "lum": -50
        },
        "green": {
          "hue": 0,
          "sat": 10,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": 10,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 10,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": 5,
          "lum": 0
        }
      },
      "shadowHue": 250,
      "shadowSat": 85,
      "highlightHue": 68,
      "highlightSat": 32,
      "colorBalance": 16,
      "clarity": 15,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(130, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-lilac-skies-raw",
    "name": "Color Preset - Lilac Skies {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Lilac Skies {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: tông lạnh trong trẻo, màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#d7c398",
      "#2f218d"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "temperature": -15,
      "tint": 20,
      "vibrance": 20,
      "saturation": -20,
      "hsl": {
        "yellow": {
          "hue": 45,
          "sat": 0,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": 35,
          "lum": 0
        }
      },
      "shadowHue": 248,
      "shadowSat": 45,
      "highlightHue": 41,
      "highlightSat": 14,
      "colorBalance": 41,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(126, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-spring-color-raw",
    "name": "Color Preset - Spring Color {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Spring Color {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: tông ấm cổ điển, nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.95) sepia(0.06)",
    "swatchColors": [
      "#d5e665",
      "#4722b4"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.34,
      "contrast": -28,
      "highlights": -42,
      "shadows": 27,
      "whites": -43,
      "blacks": 30,
      "fade": 25,
      "temperature": 14,
      "tint": 4,
      "vibrance": 70,
      "saturation": -5,
      "shadowHue": 255,
      "shadowSat": 69,
      "highlightHue": 68,
      "highlightSat": 57,
      "colorBalance": -19,
      "clarity": 50,
      "noiseReduction": 12
    },
    "tags": [
      "warm",
      "cool",
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(138, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-spring-haze-color-preset-vintage-spring-r",
    "name": "Color Preset - Vintage Spring {RAW Pretty Preset}",
    "vietnameseName": "Color Preset - Vintage Spring {RAW Pretty Preset}",
    "description": "Bộ màu Pretty Spring Haze: tông ấm cổ điển, bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "sepia(0.18)",
    "swatchColors": [
      "#e6d365",
      "#1c3792"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.61,
      "contrast": 12,
      "highlights": -16,
      "shadows": 23,
      "whites": -27,
      "blacks": 20,
      "temperature": 45,
      "tint": 7,
      "saturation": -23,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 19,
          "lum": 0
        },
        "aqua": {
          "hue": 8,
          "sat": 60,
          "lum": 4
        },
        "blue": {
          "hue": 0,
          "sat": 57,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": -10,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -10,
          "lum": 0
        }
      },
      "shadowHue": 226,
      "shadowSat": 76,
      "highlightHue": 51,
      "highlightSat": 37,
      "colorBalance": 11,
      "clarity": 4
    },
    "tags": [
      "retro",
      "warm",
      "cool",
      "creative"
    ],
    "tintColor": "rgba(112, 137, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-clean-edit-all-in-one-clean-edit",
    "name": "All in One Clean Edit",
    "vietnameseName": "All in One Clean Edit",
    "description": "Bộ màu Pretty Clean Edit: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.24,
      "contrast": 2,
      "highlights": -21,
      "shadows": 2,
      "blacks": -10,
      "vibrance": 5,
      "saturation": 5,
      "hsl": {
        "orange": {
          "hue": 2,
          "sat": -9,
          "lum": 2
        }
      },
      "clarity": 12,
      "sharpness": 25,
      "noiseReduction": 12,
      "vignette": -10
    }
  },
  {
    "id": "pretty-clean-edit-color-pop-a-little",
    "name": "Color Pop a Little",
    "vietnameseName": "Color Pop a Little",
    "description": "Bộ màu Pretty Clean Edit: màu sắc rực rỡ.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#c7bba8",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "vibrance": 26,
      "saturation": 17,
      "hsl": {
        "red": {
          "hue": -4,
          "sat": -9,
          "lum": 2
        },
        "orange": {
          "hue": 7,
          "sat": -24,
          "lum": 11
        },
        "yellow": {
          "hue": -9,
          "sat": -9,
          "lum": 2
        },
        "magenta": {
          "hue": 18,
          "sat": -9,
          "lum": 9
        }
      }
    }
  },
  {
    "id": "pretty-retro-rock-n-roll-1969-vogue-pretty-prese",
    "name": "1969 Vogue {Pretty Presets RAW LR4}",
    "vietnameseName": "1969 Vogue {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.9)",
    "swatchColors": [
      "#d6d076",
      "#5b27b0"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.2,
      "contrast": 8,
      "highlights": -12,
      "shadows": 11,
      "whites": -11,
      "blacks": -24,
      "fade": 50,
      "vibrance": -16,
      "saturation": -43,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": -6,
          "lum": 14
        }
      },
      "shadowHue": 263,
      "shadowSat": 47,
      "highlightHue": 56,
      "highlightSat": 40,
      "colorBalance": 41,
      "noiseReduction": 12
    },
    "tags": [
      "retro",
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(153, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-retro-rock-n-roll-angelic-b-w-pretty-pres",
    "name": "Angelic B&W {Pretty Presets RAW LR4}",
    "vietnameseName": "Angelic B&W {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1) contrast(0.93)",
    "swatchColors": [
      "#d9d8d2",
      "#383a42"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": -17,
      "fade": 37,
      "saturation": -100,
      "shadowHue": 229,
      "shadowSat": 19,
      "highlightHue": 0,
      "highlightSat": 4,
      "colorBalance": 100,
      "clarity": 8,
      "noiseReduction": 12
    },
    "tags": [
      "pretty",
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-retro-rock-n-roll-aquarius-v1-pretty-pres",
    "name": "Aquarius V1 {Pretty Presets RAW LR4}",
    "vietnameseName": "Aquarius V1 {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: tông lạnh trong trẻo, nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#ddeb84",
      "#3445a2"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 43,
      "temperature": -38,
      "saturation": -15,
      "hsl": {
        "orange": {
          "hue": 0,
          "sat": -3,
          "lum": -1
        },
        "yellow": {
          "hue": 0,
          "sat": 1,
          "lum": -3
        },
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": 3
        },
        "blue": {
          "hue": -9,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 231,
      "shadowSat": 32,
      "highlightHue": 68,
      "highlightSat": 33,
      "colorBalance": 46,
      "clarity": 10,
      "noiseReduction": 12,
      "vignette": -11,
      "vignetteMidpoint": 47
    },
    "tags": [
      "retro",
      "warm",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(205, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-retro-rock-n-roll-blue-suede-v1-pretty-pr",
    "name": "Blue Suede V1 {Pretty Presets RAW LR4}",
    "vietnameseName": "Blue Suede V1 {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: nền tối mờ lì (matte fade), màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#dce28d",
      "#3c4e9a"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 28,
      "vibrance": 30,
      "saturation": 10,
      "shadowHue": 229,
      "shadowSat": 23,
      "highlightHue": 64,
      "highlightSat": 47,
      "colorBalance": -54,
      "clarity": 12,
      "noiseReduction": 12,
      "vignette": -24
    },
    "tags": [
      "retro",
      "warm",
      "cool",
      "creative"
    ],
    "vignette": true,
    "vignetteStrength": 0.24,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(212, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-retro-rock-n-roll-citrus-punch-v1-pretty",
    "name": "Citrus Punch V1 {Pretty Presets RAW LR4}",
    "vietnameseName": "Citrus Punch V1 {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: nền tối mờ lì (matte fade), màu sắc rực rỡ.",
    "category": "pretty",
    "cssFilter": "contrast(0.93)",
    "swatchColors": [
      "#c7bba8",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.07,
      "highlights": 4,
      "shadows": 12,
      "whites": 11,
      "blacks": -10,
      "fade": 36,
      "vibrance": 19,
      "saturation": 20,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -7,
          "lum": 2
        },
        "orange": {
          "hue": 0,
          "sat": -22,
          "lum": 24
        }
      },
      "sharpness": 13
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "pretty-retro-rock-n-roll-film-noir-grain-pretty",
    "name": "Film Noir + Grain {Pretty Presets RAW LR4}",
    "vietnameseName": "Film Noir + Grain {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: tông ấm cổ điển, nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng, có hạt phim analog.",
    "category": "pretty",
    "cssFilter": "contrast(0.9) sepia(0.08)",
    "swatchColors": [
      "#c5ac86",
      "#4d3c9b"
    ],
    "grainMultiplier": 1.2,
    "lightroomPreset": {
      "contrast": 5,
      "highlights": -16,
      "shadows": -36,
      "whites": -72,
      "blacks": -36,
      "fade": 51,
      "temperature": 19,
      "vibrance": -100,
      "saturation": -100,
      "shadowHue": 251,
      "shadowSat": 24,
      "colorBalance": 47,
      "clarity": 39,
      "noiseReduction": 12,
      "vignetteMidpoint": 62,
      "grain": 50,
      "grainSize": 19
    },
    "tags": [
      "retro",
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(131, 112, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "pretty-retro-rock-n-roll-flower-power-pretty-pre",
    "name": "Flower Power {Pretty Presets RAW LR4}",
    "vietnameseName": "Flower Power {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "none",
    "swatchColors": [
      "#d09fc7",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlightHue": 311,
      "highlightSat": 15,
      "colorBalance": -78,
      "noiseReduction": 12
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "pretty-retro-rock-n-roll-old-school-pretty-prese",
    "name": "Old School {Pretty Presets RAW LR4}",
    "vietnameseName": "Old School {Pretty Presets RAW LR4}",
    "description": "Bộ màu Pretty Retro Rock-n-Roll: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, phân màu sáng/tối đặc trưng.",
    "category": "pretty",
    "cssFilter": "contrast(0.89)",
    "swatchColors": [
      "#d0bf9f",
      "#37519f"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "fade": 53,
      "vibrance": -20,
      "saturation": -41,
      "shadowHue": 225,
      "shadowSat": 29,
      "highlightHue": 39,
      "highlightSat": 15,
      "colorBalance": 40,
      "clarity": 14,
      "noiseReduction": 12
    },
    "tags": [
      "retro",
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 138, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "vsco-film-02-s-fuji-neopan-1600",
    "name": "S - Fuji Neopan 1600 -",
    "vietnameseName": "S - Fuji Neopan 1600 -",
    "description": "Bộ màu VSCO Film 02: ảnh đen trắng tương phản phim, có hạt phim analog.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 1.05,
    "lightroomPreset": {
      "highlights": -30,
      "shadows": 30,
      "whites": -5,
      "blacks": 30,
      "fade": 9,
      "saturation": -100,
      "grain": 40,
      "grainSize": 20
    },
    "tags": [
      "vsco",
      "fuji"
    ]
  },
  {
    "id": "vsco-film-02-s-fuji-superia-100",
    "name": "S - Fuji Superia 100 -",
    "vietnameseName": "S - Fuji Superia 100 -",
    "description": "Bộ màu VSCO Film 02: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -15,
      "shadows": 20,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 15,
          "sat": -5,
          "lum": -20
        },
        "orange": {
          "hue": 10,
          "sat": -5,
          "lum": -5
        },
        "yellow": {
          "hue": 12,
          "sat": -20,
          "lum": 0
        },
        "green": {
          "hue": 30,
          "sat": -35,
          "lum": 20
        },
        "aqua": {
          "hue": 0,
          "sat": -34,
          "lum": 20
        },
        "blue": {
          "hue": 2,
          "sat": 0,
          "lum": 0
        },
        "purple": {
          "hue": 0,
          "sat": -10,
          "lum": 5
        },
        "magenta": {
          "hue": 20,
          "sat": -20,
          "lum": -5
        }
      }
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-02-s-fuji-superia-1600",
    "name": "S - Fuji Superia 1600 -",
    "vietnameseName": "S - Fuji Superia 1600 -",
    "description": "Bộ màu VSCO Film 02: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 1.2,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 20,
      "whites": -10,
      "blacks": 25,
      "fade": 14,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 25,
          "sat": -10,
          "lum": -15
        },
        "orange": {
          "hue": 0,
          "sat": -10,
          "lum": 0
        },
        "yellow": {
          "hue": 20,
          "sat": -10,
          "lum": 15
        },
        "green": {
          "hue": 20,
          "sat": -40,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": -35,
          "lum": 30
        },
        "blue": {
          "hue": 4,
          "sat": -10,
          "lum": -20
        },
        "purple": {
          "hue": 10,
          "sat": -35,
          "lum": 0
        },
        "magenta": {
          "hue": 25,
          "sat": -30,
          "lum": 10
        }
      },
      "grain": 50,
      "grainSize": 20
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-02-s-fuji-superia-400",
    "name": "S - Fuji Superia 400 -",
    "vietnameseName": "S - Fuji Superia 400 -",
    "description": "Bộ màu VSCO Film 02: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -15,
      "shadows": 25,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 20,
          "sat": -10,
          "lum": -5
        },
        "orange": {
          "hue": 0,
          "sat": 2,
          "lum": -12
        },
        "yellow": {
          "hue": 12,
          "sat": -8,
          "lum": 15
        },
        "green": {
          "hue": 15,
          "sat": -55,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -45,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": -10,
          "lum": -15
        },
        "purple": {
          "hue": 10,
          "sat": -40,
          "lum": 0
        },
        "magenta": {
          "hue": 20,
          "sat": -30,
          "lum": 0
        }
      },
      "grain": 15
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-02-s-fuji-superia-800",
    "name": "S - Fuji Superia 800 -",
    "vietnameseName": "S - Fuji Superia 800 -",
    "description": "Bộ màu VSCO Film 02: có hạt phim analog.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 1.05,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 20,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 25,
          "sat": 5,
          "lum": -15
        },
        "orange": {
          "hue": 2,
          "sat": -10,
          "lum": -5
        },
        "yellow": {
          "hue": 10,
          "sat": 0,
          "lum": 15
        },
        "green": {
          "hue": 15,
          "sat": -30,
          "lum": 25
        },
        "aqua": {
          "hue": 0,
          "sat": -35,
          "lum": 30
        },
        "blue": {
          "hue": 8,
          "sat": -10,
          "lum": -20
        },
        "purple": {
          "hue": 10,
          "sat": -30,
          "lum": -10
        },
        "magenta": {
          "hue": 20,
          "sat": -30,
          "lum": 0
        }
      },
      "grain": 40,
      "grainSize": 20
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-03-s-px-100uv-cold",
    "name": "S - PX-100UV+ Cold - -",
    "vietnameseName": "S - PX-100UV+ Cold - -",
    "description": "Bộ màu VSCO Film 03: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "blacks": 25,
      "saturation": -100
    },
    "tags": [
      "vsco",
      "creative"
    ]
  },
  {
    "id": "vsco-film-03-s-px-100uv-warm",
    "name": "S - PX-100UV+ Warm - -",
    "vietnameseName": "S - PX-100UV+ Warm - -",
    "description": "Bộ màu VSCO Film 03: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "blacks": 25,
      "saturation": -100
    },
    "tags": [
      "vsco",
      "creative"
    ]
  },
  {
    "id": "vsco-film-03-s-px-680",
    "name": "S - PX-680 - -",
    "vietnameseName": "S - PX-680 - -",
    "description": "Bộ màu VSCO Film 03: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "vsco",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 25,
      "blacks": 10,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -30,
          "lum": 16
        },
        "orange": {
          "hue": 0,
          "sat": -15,
          "lum": -5
        },
        "yellow": {
          "hue": 12,
          "sat": -25,
          "lum": 0
        },
        "green": {
          "hue": 25,
          "sat": -40,
          "lum": -20
        },
        "aqua": {
          "hue": 0,
          "sat": -25,
          "lum": -45
        },
        "blue": {
          "hue": -15,
          "sat": -25,
          "lum": -25
        },
        "purple": {
          "hue": 25,
          "sat": -80,
          "lum": 30
        },
        "magenta": {
          "hue": 25,
          "sat": -40,
          "lum": 10
        }
      }
    },
    "tags": [
      "creative"
    ]
  },
  {
    "id": "vsco-film-03-s-px-680-cold",
    "name": "S - PX-680 Cold - -",
    "vietnameseName": "S - PX-680 Cold - -",
    "description": "Bộ màu VSCO Film 03: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "vsco",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -15,
      "shadows": 15,
      "whites": -10,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -30,
          "lum": 16
        },
        "orange": {
          "hue": 0,
          "sat": -15,
          "lum": -5
        },
        "yellow": {
          "hue": 12,
          "sat": -25,
          "lum": 0
        },
        "green": {
          "hue": 25,
          "sat": -40,
          "lum": -20
        },
        "aqua": {
          "hue": 0,
          "sat": -25,
          "lum": -45
        },
        "blue": {
          "hue": -15,
          "sat": -25,
          "lum": -25
        },
        "purple": {
          "hue": 25,
          "sat": -80,
          "lum": 30
        },
        "magenta": {
          "hue": 25,
          "sat": -40,
          "lum": 10
        }
      }
    },
    "tags": [
      "creative"
    ]
  },
  {
    "id": "vsco-film-03-s-px-680-warm",
    "name": "S - PX-680 Warm - -",
    "vietnameseName": "S - PX-680 Warm - -",
    "description": "Bộ màu VSCO Film 03: có hạt phim analog.",
    "category": "vsco",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "highlights": -15,
      "shadows": 15,
      "blacks": -25,
      "saturation": -10,
      "hsl": {
        "red": {
          "hue": 30,
          "sat": -30,
          "lum": 16
        },
        "orange": {
          "hue": 0,
          "sat": -15,
          "lum": -5
        },
        "yellow": {
          "hue": 12,
          "sat": -25,
          "lum": 0
        },
        "green": {
          "hue": 25,
          "sat": -40,
          "lum": -20
        },
        "aqua": {
          "hue": 0,
          "sat": -25,
          "lum": -45
        },
        "blue": {
          "hue": -15,
          "sat": -25,
          "lum": -25
        },
        "purple": {
          "hue": 25,
          "sat": -80,
          "lum": 30
        },
        "magenta": {
          "hue": 25,
          "sat": -40,
          "lum": 10
        }
      },
      "clarity": -10,
      "sharpness": 9,
      "grain": 25,
      "grainSize": 50
    },
    "tags": [
      "warm",
      "creative"
    ]
  },
  {
    "id": "vsco-film-03-pro-s-fuji-fp-100c",
    "name": "S - Fuji FP-100c - -",
    "vietnameseName": "S - Fuji FP-100c - -",
    "description": "Bộ màu VSCO Film 03 Pro: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 25,
      "whites": -10,
      "blacks": 35,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 15,
          "sat": -15,
          "lum": -25
        },
        "orange": {
          "hue": 0,
          "sat": -16,
          "lum": -10
        },
        "yellow": {
          "hue": -5,
          "sat": 0,
          "lum": -25
        },
        "green": {
          "hue": 0,
          "sat": -30,
          "lum": -30
        },
        "aqua": {
          "hue": 25,
          "sat": -20,
          "lum": -15
        },
        "blue": {
          "hue": 0,
          "sat": -30,
          "lum": -40
        },
        "purple": {
          "hue": 30,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -45,
          "lum": -20
        }
      }
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-03-pro-s-fuji-fp-100c-cool",
    "name": "S - Fuji FP-100c Cool - -",
    "vietnameseName": "S - Fuji FP-100c Cool - -",
    "description": "Bộ màu VSCO Film 03 Pro: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 25,
      "whites": -10,
      "blacks": 35,
      "hsl": {
        "red": {
          "hue": 15,
          "sat": -15,
          "lum": -25
        },
        "orange": {
          "hue": 0,
          "sat": -16,
          "lum": -10
        },
        "yellow": {
          "hue": -5,
          "sat": 0,
          "lum": -25
        },
        "green": {
          "hue": 5,
          "sat": -30,
          "lum": -30
        },
        "aqua": {
          "hue": 25,
          "sat": -20,
          "lum": -15
        },
        "blue": {
          "hue": 0,
          "sat": -30,
          "lum": -40
        },
        "purple": {
          "hue": 30,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -45,
          "lum": -20
        }
      }
    },
    "tags": [
      "vsco",
      "cool"
    ]
  },
  {
    "id": "vsco-film-03-pro-s-fuji-fp-100c-negative",
    "name": "S - Fuji FP-100c Negative - -",
    "vietnameseName": "S - Fuji FP-100c Negative - -",
    "description": "Bộ màu VSCO Film 03 Pro: nền tối mờ lì (matte fade).",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 25,
      "whites": -10,
      "blacks": 25,
      "fade": 16,
      "hsl": {
        "red": {
          "hue": 20,
          "sat": -20,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": -10,
          "lum": -5
        },
        "yellow": {
          "hue": 10,
          "sat": -10,
          "lum": 0
        },
        "green": {
          "hue": 20,
          "sat": -60,
          "lum": -15
        },
        "aqua": {
          "hue": 30,
          "sat": -36,
          "lum": -40
        },
        "blue": {
          "hue": 0,
          "sat": 0,
          "lum": -40
        },
        "purple": {
          "hue": 60,
          "sat": -60,
          "lum": 25
        },
        "magenta": {
          "hue": 46,
          "sat": -30,
          "lum": 30
        }
      }
    },
    "tags": [
      "vsco"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "vsco-film-03-pro-s-fuji-fp-3000b",
    "name": "S - Fuji FP-3000b - -",
    "vietnameseName": "S - Fuji FP-3000b - -",
    "description": "Bộ màu VSCO Film 03 Pro: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -25,
      "shadows": 25,
      "saturation": -100
    },
    "tags": [
      "vsco",
      "fuji"
    ]
  },
  {
    "id": "vsco-film-03-pro-s-fuji-fp-3000b-hc",
    "name": "S - Fuji FP-3000b HC",
    "vietnameseName": "S - Fuji FP-3000b HC",
    "description": "Bộ màu VSCO Film 03 Pro: ảnh đen trắng tương phản phim, có hạt phim analog.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#d9d8d2",
      "#49494c"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "blacks": -25,
      "fade": 15,
      "saturation": -100,
      "clarity": -10,
      "grain": 25,
      "grainSize": 40
    },
    "tags": [
      "vsco",
      "fuji"
    ]
  },
  {
    "id": "vsco-film-04-s-agfa-scala-200",
    "name": "S - Agfa Scala 200 - -",
    "vietnameseName": "S - Agfa Scala 200 - -",
    "description": "Bộ màu VSCO Film 04: ảnh đen trắng tương phản phim.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 35,
      "blacks": 30,
      "saturation": -100,
      "sharpness": 15
    },
    "tags": [
      "vsco",
      "retro"
    ]
  },
  {
    "id": "vsco-film-04-s-fuji-astia-100f",
    "name": "S - Fuji Astia 100F - -",
    "vietnameseName": "S - Fuji Astia 100F - -",
    "description": "Bộ màu VSCO Film 04: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -25,
      "shadows": 25,
      "whites": -10,
      "blacks": 25,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -10,
          "lum": -20
        },
        "orange": {
          "hue": -2,
          "sat": -5,
          "lum": 0
        },
        "green": {
          "hue": 18,
          "sat": -30,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -15,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 0,
          "lum": -10
        },
        "purple": {
          "hue": 30,
          "sat": -10,
          "lum": -10
        },
        "magenta": {
          "hue": 15,
          "sat": -20,
          "lum": -25
        }
      },
      "sharpness": 15
    },
    "tags": [
      "vsco",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "vsco-film-04-s-fuji-astia-100f-balance-cool",
    "name": "S - Fuji Astia 100F Balance Cool",
    "vietnameseName": "S - Fuji Astia 100F Balance Cool",
    "description": "Bộ màu VSCO Film 04: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -25,
      "shadows": 15,
      "blacks": 25,
      "saturation": 5,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -10,
          "lum": -20
        },
        "orange": {
          "hue": -2,
          "sat": -5,
          "lum": 0
        },
        "green": {
          "hue": 18,
          "sat": -30,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -15,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 0,
          "lum": -15
        },
        "purple": {
          "hue": 30,
          "sat": -10,
          "lum": -10
        },
        "magenta": {
          "hue": 15,
          "sat": -20,
          "lum": -25
        }
      },
      "sharpness": 15,
      "grain": 15,
      "grainSize": 30
    },
    "tags": [
      "vsco",
      "cool",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "vsco-film-04-s-fuji-astia-100f-balance-warm",
    "name": "S - Fuji Astia 100F Balance Warm",
    "vietnameseName": "S - Fuji Astia 100F Balance Warm",
    "description": "Bộ màu VSCO Film 04: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -25,
      "shadows": 15,
      "blacks": 25,
      "saturation": 5,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -10,
          "lum": -20
        },
        "orange": {
          "hue": 0,
          "sat": -8,
          "lum": 0
        },
        "green": {
          "hue": 18,
          "sat": -30,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -15,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 0,
          "lum": -10
        },
        "purple": {
          "hue": 30,
          "sat": -10,
          "lum": -10
        },
        "magenta": {
          "hue": 15,
          "sat": -20,
          "lum": -25
        }
      },
      "sharpness": 15,
      "grain": 15,
      "grainSize": 30
    },
    "tags": [
      "vsco",
      "warm",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "vsco-film-04-s-fuji-astia-100f-hc",
    "name": "S - Fuji Astia 100F HC",
    "vietnameseName": "S - Fuji Astia 100F HC",
    "description": "Bộ màu VSCO Film 04: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "highlights": -25,
      "shadows": 15,
      "saturation": 5,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -10,
          "lum": -20
        },
        "orange": {
          "hue": -2,
          "sat": -5,
          "lum": 0
        },
        "green": {
          "hue": 18,
          "sat": -30,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -15,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 0,
          "lum": -10
        },
        "purple": {
          "hue": 30,
          "sat": -10,
          "lum": -10
        },
        "magenta": {
          "hue": 15,
          "sat": -20,
          "lum": -25
        }
      },
      "sharpness": 15,
      "grain": 15,
      "grainSize": 30
    },
    "tags": [
      "vsco",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "vsco-film-01-s-fuji-160c",
    "name": "S - Fuji 160C -",
    "vietnameseName": "S - Fuji 160C -",
    "description": "Bộ màu VSCO Film 01: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.6,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "whites": -25,
      "hsl": {
        "red": {
          "hue": 5,
          "sat": 5,
          "lum": -5
        },
        "orange": {
          "hue": 4,
          "sat": 0,
          "lum": 5
        },
        "yellow": {
          "hue": 20,
          "sat": -10,
          "lum": 10
        },
        "green": {
          "hue": 0,
          "sat": -30,
          "lum": 5
        },
        "aqua": {
          "hue": 0,
          "sat": -20,
          "lum": 20
        },
        "blue": {
          "hue": -5,
          "sat": -25,
          "lum": -10
        },
        "purple": {
          "hue": 10,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 22,
          "sat": -20,
          "lum": 10
        }
      },
      "sharpness": 6,
      "grain": 10,
      "grainSize": 30
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-01-s-fuji-400h",
    "name": "S - Fuji 400H -",
    "vietnameseName": "S - Fuji 400H -",
    "description": "Bộ màu VSCO Film 01: có hạt phim analog.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.75,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 15,
      "whites": -30,
      "fade": 4,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": 0,
          "lum": -7
        },
        "orange": {
          "hue": 6,
          "sat": -5,
          "lum": 10
        },
        "yellow": {
          "hue": 10,
          "sat": -5,
          "lum": 7
        },
        "green": {
          "hue": 15,
          "sat": -20,
          "lum": -6
        },
        "aqua": {
          "hue": -15,
          "sat": -35,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -25,
          "lum": 0
        },
        "purple": {
          "hue": 8,
          "sat": -25,
          "lum": 8
        },
        "magenta": {
          "hue": 15,
          "sat": -25,
          "lum": 10
        }
      },
      "sharpness": 6,
      "grain": 20,
      "grainSize": 30
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-01-s-fuji-800z",
    "name": "S - Fuji 800Z -",
    "vietnameseName": "S - Fuji 800Z -",
    "description": "Bộ màu VSCO Film 01: có hạt phim analog.",
    "category": "fuji",
    "cssFilter": "none",
    "swatchColors": [
      "#b9aa92",
      "#6c5342"
    ],
    "grainMultiplier": 0.98,
    "lightroomPreset": {
      "highlights": -15,
      "shadows": 15,
      "whites": -25,
      "fade": 12,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 0,
          "lum": -10
        },
        "orange": {
          "hue": -5,
          "sat": -5,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": -5,
          "lum": 0
        },
        "green": {
          "hue": -5,
          "sat": -25,
          "lum": -15
        },
        "aqua": {
          "hue": -20,
          "sat": -40,
          "lum": 0
        },
        "blue": {
          "hue": 6,
          "sat": -15,
          "lum": -10
        },
        "purple": {
          "hue": 0,
          "sat": -5,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -25,
          "lum": 0
        }
      },
      "sharpness": 6,
      "grain": 35,
      "grainSize": 30
    },
    "tags": [
      "vsco"
    ]
  },
  {
    "id": "vsco-film-01-s-ilford-hp5",
    "name": "S - Ilford HP5 -",
    "vietnameseName": "S - Ilford HP5 -",
    "description": "Bộ màu VSCO Film 01: ảnh đen trắng tương phản phim, có hạt phim analog.",
    "category": "bw",
    "cssFilter": "grayscale(1)",
    "swatchColors": [
      "#e2e2df",
      "#242426"
    ],
    "grainMultiplier": 1.05,
    "lightroomPreset": {
      "highlights": -5,
      "shadows": 10,
      "whites": -5,
      "saturation": -100,
      "sharpness": 6,
      "grain": 40,
      "grainSize": 15
    },
    "tags": [
      "vsco",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "vsco-film-01-s-kodak-portra-160",
    "name": "S - Kodak Portra 160 -",
    "vietnameseName": "S - Kodak Portra 160 -",
    "description": "Bộ màu VSCO Film 01: có hạt phim analog.",
    "category": "vsco",
    "cssFilter": "none",
    "swatchColors": [
      "#c7bba8",
      "#6c5342"
    ],
    "grainMultiplier": 0.75,
    "lightroomPreset": {
      "shadows": 10,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -10,
          "lum": -15
        },
        "orange": {
          "hue": 5,
          "sat": 0,
          "lum": 5
        },
        "yellow": {
          "hue": 20,
          "sat": -10,
          "lum": -5
        },
        "green": {
          "hue": 10,
          "sat": -20,
          "lum": -15
        },
        "aqua": {
          "hue": 0,
          "sat": -20,
          "lum": 10
        },
        "blue": {
          "hue": -5,
          "sat": -25,
          "lum": 0
        },
        "purple": {
          "hue": -5,
          "sat": -30,
          "lum": 20
        },
        "magenta": {
          "hue": 20,
          "sat": -20,
          "lum": 10
        }
      },
      "sharpness": 6,
      "grain": 20,
      "grainSize": 30
    }
  },
  {
    "id": "preset-vintage-adox-color-implosion-aged",
    "name": "- Adox Color Implosion - aged",
    "vietnameseName": "- Adox Color Implosion - aged",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ, có hạt phim analog.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#cbbba4",
      "#6c5342"
    ],
    "grainMultiplier": 0.93,
    "lightroomPreset": {
      "fade": 6,
      "vibrance": 16,
      "saturation": -8,
      "hsl": {
        "red": {
          "hue": -8,
          "sat": 13,
          "lum": -18
        },
        "orange": {
          "hue": -11,
          "sat": -21,
          "lum": -8
        },
        "yellow": {
          "hue": -6,
          "sat": -4,
          "lum": 21
        },
        "green": {
          "hue": 16,
          "sat": -16,
          "lum": 23
        },
        "aqua": {
          "hue": -13,
          "sat": -14,
          "lum": 39
        },
        "blue": {
          "hue": -23,
          "sat": -43,
          "lum": 18
        },
        "purple": {
          "hue": 51,
          "sat": 1,
          "lum": -8
        },
        "magenta": {
          "hue": 14,
          "sat": -14,
          "lum": 0
        }
      },
      "highlightHue": 185,
      "highlightSat": 6,
      "clarity": 26,
      "grain": 32,
      "grainSize": 12
    }
  },
  {
    "id": "preset-vintage-agfa-ct-precisa-100-cp-lomo-lc-a",
    "name": "- Agfa CT Precisa 100 - cp lomo lc-a",
    "vietnameseName": "- Agfa CT Precisa 100 - cp lomo lc-a",
    "description": "Bộ màu Preset Vintage: cân chỉnh ánh sáng và sắc độ cân bằng tự nhiên.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#c8bba7",
      "#3b6473"
    ],
    "grainMultiplier": 0.63,
    "lightroomPreset": {
      "fade": 12,
      "vibrance": -8,
      "hsl": {
        "red": {
          "hue": 11,
          "sat": -3,
          "lum": -6
        },
        "orange": {
          "hue": 0,
          "sat": -6,
          "lum": 19
        },
        "yellow": {
          "hue": 0,
          "sat": -3,
          "lum": 6
        },
        "green": {
          "hue": 8,
          "sat": 8,
          "lum": -4
        },
        "aqua": {
          "hue": -13,
          "sat": -6,
          "lum": -3
        },
        "blue": {
          "hue": -11,
          "sat": 0,
          "lum": 4
        },
        "purple": {
          "hue": 16,
          "sat": 0,
          "lum": -46
        },
        "magenta": {
          "hue": 9,
          "sat": 0,
          "lum": 0
        }
      },
      "shadowHue": 196,
      "shadowSat": 10,
      "highlightHue": 80,
      "highlightSat": 1,
      "clarity": 15,
      "vignette": -24,
      "vignetteMidpoint": 40,
      "grain": 12,
      "grainSize": 22
    },
    "vignette": true,
    "vignetteStrength": 0.24
  },
  {
    "id": "preset-vintage-agfa-film-cross-process-lomo-lc-a",
    "name": "- Agfa Film - cross process lomo lc-a",
    "vietnameseName": "- Agfa Film - cross process lomo lc-a",
    "description": "Bộ màu Preset Vintage: phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#b9d39c",
      "#2f507e"
    ],
    "grainMultiplier": 0.63,
    "lightroomPreset": {
      "vibrance": -5,
      "hsl": {
        "red": {
          "hue": 7,
          "sat": 8,
          "lum": -21
        },
        "orange": {
          "hue": 9,
          "sat": 14,
          "lum": 1
        },
        "yellow": {
          "hue": 19,
          "sat": 29,
          "lum": 16
        },
        "green": {
          "hue": 34,
          "sat": 13,
          "lum": -19
        },
        "aqua": {
          "hue": -19,
          "sat": -6,
          "lum": 8
        },
        "blue": {
          "hue": -21,
          "sat": -45,
          "lum": -4
        },
        "purple": {
          "hue": 1,
          "sat": -23,
          "lum": -33
        },
        "magenta": {
          "hue": 0,
          "sat": 0,
          "lum": -3
        }
      },
      "shadowHue": 215,
      "shadowSat": 25,
      "highlightHue": 89,
      "highlightSat": 21,
      "clarity": 24,
      "vignette": -13,
      "vignetteMidpoint": 35,
      "grain": 12
    },
    "tags": [
      "creative"
    ],
    "tintColor": "rgba(112, 156, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "preset-vintage-agfa-optima-cp-blue-shadows",
    "name": "- Agfa Optima - cp blue shadows",
    "vietnameseName": "- Agfa Optima - cp blue shadows",
    "description": "Bộ màu Preset Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#c7bba8",
      "#856751"
    ],
    "grainMultiplier": 0.75,
    "lightroomPreset": {
      "fade": 15,
      "hsl": {
        "red": {
          "hue": -4,
          "sat": -13,
          "lum": 0
        },
        "orange": {
          "hue": -9,
          "sat": -13,
          "lum": 6
        },
        "yellow": {
          "hue": 0,
          "sat": 0,
          "lum": -13
        },
        "green": {
          "hue": 11,
          "sat": 13,
          "lum": -9
        },
        "aqua": {
          "hue": -11,
          "sat": 0,
          "lum": -9
        },
        "blue": {
          "hue": -14,
          "sat": 13,
          "lum": -6
        },
        "purple": {
          "hue": 9,
          "sat": 13,
          "lum": 0
        }
      },
      "clarity": 13,
      "grain": 20,
      "grainSize": 45
    },
    "tags": [
      "cool"
    ]
  },
  {
    "id": "preset-vintage-agfa-rsx-ii-100-lo-fi-lomo-lc-a",
    "name": "- Agfa RSX II 100 - lo-fi lomo lc-a",
    "vietnameseName": "- Agfa RSX II 100 - lo-fi lomo lc-a",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#cabba5",
      "#6c5342"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "vibrance": 17,
      "hsl": {
        "red": {
          "hue": -13,
          "sat": -23,
          "lum": 0
        },
        "orange": {
          "hue": -8,
          "sat": -18,
          "lum": 18
        },
        "yellow": {
          "hue": 6,
          "sat": -8,
          "lum": 11
        },
        "green": {
          "hue": -14,
          "sat": -8,
          "lum": 9
        },
        "aqua": {
          "hue": -13,
          "sat": -3,
          "lum": 6
        },
        "blue": {
          "hue": -9,
          "sat": -16,
          "lum": 8
        },
        "purple": {
          "hue": 9,
          "sat": -9,
          "lum": 6
        },
        "magenta": {
          "hue": 0,
          "sat": -1,
          "lum": 9
        }
      },
      "highlightHue": 56,
      "highlightSat": 5,
      "clarity": 12,
      "vignette": -8,
      "vignetteMidpoint": 52,
      "grain": 15,
      "grainSize": 34
    }
  },
  {
    "id": "preset-vintage-agfacolor-neu-faded",
    "name": "- Agfacolor Neu - faded",
    "vietnameseName": "- Agfacolor Neu - faded",
    "description": "Bộ màu Preset Vintage: phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#cacea1",
      "#32557b"
    ],
    "grainMultiplier": 0.61,
    "lightroomPreset": {
      "fade": 13,
      "hsl": {
        "red": {
          "hue": -6,
          "sat": -11,
          "lum": 21
        },
        "orange": {
          "hue": 3,
          "sat": 9,
          "lum": 33
        },
        "yellow": {
          "hue": -9,
          "sat": 3,
          "lum": 23
        },
        "green": {
          "hue": -4,
          "sat": -6,
          "lum": 0
        },
        "aqua": {
          "hue": -3,
          "sat": 0,
          "lum": 0
        },
        "blue": {
          "hue": -9,
          "sat": 0,
          "lum": 6
        },
        "purple": {
          "hue": 0,
          "sat": -8,
          "lum": -3
        }
      },
      "shadowHue": 211,
      "shadowSat": 21,
      "highlightHue": 65,
      "highlightSat": 12,
      "clarity": 10,
      "grain": 11,
      "grainSize": 61
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(112, 163, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "preset-vintage-epp-cross-process-blue-shadows",
    "name": "- EPP - cross process blue shadows",
    "vietnameseName": "- EPP - cross process blue shadows",
    "description": "Bộ màu Preset Vintage: phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#ccbca3",
      "#3e3578"
    ],
    "grainMultiplier": 0.63,
    "lightroomPreset": {
      "hsl": {
        "red": {
          "hue": 11,
          "sat": -6,
          "lum": 0
        },
        "orange": {
          "hue": 4,
          "sat": -11,
          "lum": 13
        },
        "yellow": {
          "hue": 0,
          "sat": -14,
          "lum": 14
        },
        "green": {
          "hue": 9,
          "sat": 23,
          "lum": 3
        },
        "aqua": {
          "hue": -6,
          "sat": 8,
          "lum": 6
        },
        "blue": {
          "hue": 6,
          "sat": 0,
          "lum": 16
        },
        "purple": {
          "hue": 4,
          "sat": -4,
          "lum": -6
        }
      },
      "shadowHue": 248,
      "shadowSat": 17,
      "highlightHue": 68,
      "highlightSat": 8,
      "clarity": 13,
      "grain": 12,
      "grainSize": 19
    },
    "tags": [
      "cool",
      "creative"
    ]
  },
  {
    "id": "preset-vintage-fuji-film-cross-process-lomo-lc-a",
    "name": "- Fuji Film - cross process lomo lc-a",
    "vietnameseName": "- Fuji Film - cross process lomo lc-a",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#c3d29d",
      "#72523b"
    ],
    "grainMultiplier": 0.66,
    "lightroomPreset": {
      "vibrance": 12,
      "hsl": {
        "red": {
          "hue": -11,
          "sat": -4,
          "lum": 18
        },
        "orange": {
          "hue": 0,
          "sat": -3,
          "lum": 29
        },
        "yellow": {
          "hue": 0,
          "sat": 1,
          "lum": 13
        },
        "green": {
          "hue": 0,
          "sat": 6,
          "lum": -26
        },
        "aqua": {
          "hue": -26,
          "sat": -11,
          "lum": -11
        },
        "blue": {
          "hue": -13,
          "sat": -24,
          "lum": -19
        },
        "purple": {
          "hue": 46,
          "sat": -14,
          "lum": -18
        },
        "magenta": {
          "hue": 0,
          "sat": 0,
          "lum": -3
        }
      },
      "shadowHue": 113,
      "shadowSat": 9,
      "highlightHue": 77,
      "highlightSat": 19,
      "clarity": 17,
      "vignette": -4,
      "grain": 14,
      "grainSize": 64
    },
    "tags": [
      "fuji",
      "creative"
    ],
    "tintColor": "rgba(188, 219, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "preset-vintage-fuji-fp-100c-polaroid-magenta",
    "name": "- Fuji FP 100C - polaroid magenta",
    "vietnameseName": "- Fuji FP 100C - polaroid magenta",
    "description": "Bộ màu Preset Vintage: phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#c9a0cf",
      "#6c5342"
    ],
    "grainMultiplier": 0.66,
    "lightroomPreset": {
      "fade": 9,
      "hsl": {
        "red": {
          "hue": -11,
          "sat": -18,
          "lum": 3
        },
        "orange": {
          "hue": -8,
          "sat": -38,
          "lum": 23
        },
        "yellow": {
          "hue": 36,
          "sat": -29,
          "lum": 16
        },
        "green": {
          "hue": 28,
          "sat": -33,
          "lum": -14
        },
        "aqua": {
          "hue": 0,
          "sat": -23,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -43,
          "lum": -23
        },
        "purple": {
          "hue": 8,
          "sat": 4,
          "lum": -18
        }
      },
      "highlightHue": 293,
      "highlightSat": 13,
      "clarity": 19,
      "grain": 14,
      "grainSize": 29
    },
    "tags": [
      "fuji",
      "creative"
    ]
  },
  {
    "id": "preset-vintage-fuji-nps-160-lo-fi-cream",
    "name": "- Fuji NPS 160 - lo-fi cream",
    "vietnameseName": "- Fuji NPS 160 - lo-fi cream",
    "description": "Bộ màu Preset Vintage: nền tối mờ lì (matte fade), bảng màu dịu nhẹ, có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.96)",
    "swatchColors": [
      "#ccbca3",
      "#8d6549"
    ],
    "grainMultiplier": 1.02,
    "lightroomPreset": {
      "fade": 22,
      "vibrance": -8,
      "saturation": -12,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": 0,
          "lum": 9
        },
        "orange": {
          "hue": 3,
          "sat": -13,
          "lum": 29
        },
        "yellow": {
          "hue": 8,
          "sat": -1,
          "lum": 18
        },
        "green": {
          "hue": 24,
          "sat": 11,
          "lum": -38
        },
        "aqua": {
          "hue": 16,
          "sat": 0,
          "lum": -11
        },
        "blue": {
          "hue": 13,
          "sat": -1,
          "lum": 3
        },
        "purple": {
          "hue": 8,
          "sat": 3,
          "lum": -14
        }
      },
      "shadowHue": 248,
      "shadowSat": 9,
      "highlightHue": 62,
      "highlightSat": 9,
      "clarity": 6,
      "vignette": -13,
      "vignetteMidpoint": 47,
      "grain": 38
    },
    "tags": [
      "fuji",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "preset-vintage-fuji-pro-800z-expired",
    "name": "- Fuji Pro 800Z - expired",
    "vietnameseName": "- Fuji Pro 800Z - expired",
    "description": "Bộ màu Preset Vintage: nền tối mờ lì (matte fade), có hạt phim analog.",
    "category": "retro",
    "cssFilter": "contrast(0.96)",
    "swatchColors": [
      "#c7bba8",
      "#856751"
    ],
    "grainMultiplier": 1.02,
    "lightroomPreset": {
      "fade": 22,
      "hsl": {
        "red": {
          "hue": -6,
          "sat": -1,
          "lum": 14
        },
        "orange": {
          "hue": -16,
          "sat": -45,
          "lum": 29
        },
        "yellow": {
          "hue": 0,
          "sat": -60,
          "lum": 18
        },
        "green": {
          "hue": 0,
          "sat": -45,
          "lum": -36
        },
        "aqua": {
          "hue": 8,
          "sat": -34,
          "lum": -16
        },
        "blue": {
          "hue": 4,
          "sat": -23,
          "lum": -11
        },
        "purple": {
          "hue": 13,
          "sat": 0,
          "lum": 9
        }
      },
      "clarity": 19,
      "grain": 38,
      "grainSize": 29
    },
    "tags": [
      "fuji",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "preset-vintage-fuji-provia-100f-cross-process",
    "name": "- Fuji Provia 100F - cross process",
    "vietnameseName": "- Fuji Provia 100F - cross process",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#cabba5",
      "#30407d"
    ],
    "grainMultiplier": 0.69,
    "lightroomPreset": {
      "vibrance": 15,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": 0,
          "lum": 11
        },
        "orange": {
          "hue": -11,
          "sat": 6,
          "lum": 4
        },
        "yellow": {
          "hue": 13,
          "sat": 0,
          "lum": 18
        },
        "green": {
          "hue": 0,
          "sat": 0,
          "lum": 24
        },
        "aqua": {
          "hue": 0,
          "sat": 16,
          "lum": 0
        },
        "blue": {
          "hue": -4,
          "sat": 16,
          "lum": 0
        },
        "purple": {
          "hue": -14,
          "sat": -6,
          "lum": -11
        }
      },
      "shadowHue": 228,
      "shadowSat": 24,
      "highlightHue": 56,
      "highlightSat": 5,
      "clarity": 15,
      "grain": 16,
      "grainSize": 23
    },
    "tags": [
      "fuji",
      "creative"
    ],
    "tintColor": "rgba(112, 133, 219, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "preset-vintage-fuji-sensia-100-cross-process",
    "name": "- Fuji Sensia 100 - cross process",
    "vietnameseName": "- Fuji Sensia 100 - cross process",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#cfcca0",
      "#6c5342"
    ],
    "grainMultiplier": 0.61,
    "lightroomPreset": {
      "vibrance": 19,
      "hsl": {
        "red": {
          "hue": -4,
          "sat": -11,
          "lum": 14
        },
        "orange": {
          "hue": 3,
          "sat": -23,
          "lum": 21
        },
        "yellow": {
          "hue": 6,
          "sat": 0,
          "lum": 28
        },
        "green": {
          "hue": 8,
          "sat": 0,
          "lum": 21
        },
        "aqua": {
          "hue": -9,
          "sat": 0,
          "lum": 19
        },
        "blue": {
          "hue": -16,
          "sat": -16,
          "lum": 13
        },
        "purple": {
          "hue": 13,
          "sat": -16,
          "lum": 11
        }
      },
      "highlightHue": 56,
      "highlightSat": 13,
      "clarity": 20,
      "grain": 11,
      "grainSize": 63
    },
    "tags": [
      "fuji",
      "warm",
      "creative"
    ]
  },
  {
    "id": "preset-vintage-fuji-superia-200-cross-process",
    "name": "- Fuji Superia 200 - cross process",
    "vietnameseName": "- Fuji Superia 200 - cross process",
    "description": "Bộ màu Preset Vintage: màu sắc rực rỡ, phân màu sáng/tối đặc trưng.",
    "category": "retro",
    "cssFilter": "none",
    "swatchColors": [
      "#c7bba8",
      "#775e37"
    ],
    "grainMultiplier": 0.6,
    "lightroomPreset": {
      "fade": 4,
      "vibrance": 22,
      "hsl": {
        "red": {
          "hue": 16,
          "sat": 11,
          "lum": 6
        },
        "orange": {
          "hue": 4,
          "sat": 8,
          "lum": 24
        },
        "yellow": {
          "hue": -23,
          "sat": 11,
          "lum": 13
        },
        "green": {
          "hue": 0,
          "sat": -3,
          "lum": 29
        },
        "aqua": {
          "hue": 0,
          "sat": -26,
          "lum": 19
        },
        "blue": {
          "hue": 0,
          "sat": -41,
          "lum": 0
        },
        "purple": {
          "hue": -8,
          "sat": -38,
          "lum": -4
        }
      },
      "shadowHue": 37,
      "shadowSat": 15,
      "clarity": 12,
      "grain": 10
    },
    "tags": [
      "fuji",
      "creative"
    ]
  },
  {
    "id": "fp-vintage-vibe",
    "name": "Vintage Vibe",
    "vietnameseName": "Vintage Vibe",
    "description": "Preset FreePresets.com (Vintage Vibe): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 1.12,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 20,
      "whites": -10,
      "blacks": 25,
      "fade": 17,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 22,
          "sat": -13,
          "lum": -14
        },
        "orange": {
          "hue": 2,
          "sat": -9,
          "lum": 0
        },
        "yellow": {
          "hue": 18,
          "sat": -8,
          "lum": 13
        },
        "green": {
          "hue": 22,
          "sat": -44,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": -38,
          "lum": 32
        },
        "blue": {
          "hue": 5,
          "sat": -12,
          "lum": -18
        },
        "purple": {
          "hue": 10,
          "sat": -36,
          "lum": 0
        },
        "magenta": {
          "hue": 27,
          "sat": -28,
          "lum": 12
        }
      },
      "noiseReduction": 10,
      "grain": 45,
      "grainSize": 20
    },
    "tags": [
      "retro",
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-moody-lake",
    "name": "Moody Lake",
    "vietnameseName": "Moody Lake",
    "description": "Preset FreePresets.com (Moody Lake): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.53,
    "lightroomPreset": {
      "highlights": -30,
      "shadows": 30,
      "whites": -19,
      "blacks": 7,
      "vibrance": 15,
      "saturation": -29,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": 9,
          "lum": 14
        },
        "orange": {
          "hue": 0,
          "sat": 11,
          "lum": 30
        },
        "yellow": {
          "hue": -19,
          "sat": -30,
          "lum": 0
        },
        "green": {
          "hue": 10,
          "sat": -68,
          "lum": 0
        },
        "aqua": {
          "hue": -5,
          "sat": 0,
          "lum": 1
        },
        "blue": {
          "hue": -5,
          "sat": -20,
          "lum": -17
        },
        "purple": {
          "hue": 21,
          "sat": -33,
          "lum": 0
        },
        "magenta": {
          "hue": 22,
          "sat": -34,
          "lum": 0
        }
      },
      "clarity": 9,
      "sharpness": 8,
      "noiseReduction": 10,
      "grain": 5,
      "grainSize": 40
    },
    "tags": [
      "cool",
      "creative"
    ]
  },
  {
    "id": "fp-moody-35mm",
    "name": "Moody 35mm",
    "vietnameseName": "Moody 35mm",
    "description": "Preset FreePresets.com (Moody 35mm): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.57,
    "lightroomPreset": {
      "highlights": -8,
      "shadows": 16,
      "whites": -8,
      "blacks": 4,
      "fade": 45,
      "saturation": -6,
      "hsl": {
        "red": {
          "hue": 12,
          "sat": -12,
          "lum": -20
        },
        "orange": {
          "hue": 0,
          "sat": -13,
          "lum": -8
        },
        "yellow": {
          "hue": -4,
          "sat": 0,
          "lum": -20
        },
        "green": {
          "hue": 0,
          "sat": -26,
          "lum": -24
        },
        "aqua": {
          "hue": 20,
          "sat": -16,
          "lum": -12
        },
        "blue": {
          "hue": -4,
          "sat": -24,
          "lum": -32
        },
        "purple": {
          "hue": 24,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -36,
          "lum": -16
        }
      },
      "clarity": -8,
      "noiseReduction": 9,
      "grain": 8,
      "grainSize": 10
    },
    "tags": [
      "retro",
      "cool",
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-kodak-gold-200",
    "name": "Kodak Gold 200",
    "vietnameseName": "Kodak Gold 200",
    "description": "Preset FreePresets.com (Kodak Gold 200): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -35,
      "shadows": 26,
      "whites": -26,
      "blacks": 20,
      "saturation": -3,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": -23,
          "lum": 4
        },
        "orange": {
          "hue": -3,
          "sat": -5,
          "lum": 2
        },
        "yellow": {
          "hue": 0,
          "sat": -9,
          "lum": 5
        },
        "green": {
          "hue": 5,
          "sat": -24,
          "lum": 0
        },
        "aqua": {
          "hue": 5,
          "sat": -32,
          "lum": 6
        },
        "blue": {
          "hue": -5,
          "sat": -20,
          "lum": -16
        },
        "purple": {
          "hue": 0,
          "sat": -23,
          "lum": 7
        },
        "magenta": {
          "hue": 13,
          "sat": -23,
          "lum": 5
        }
      },
      "noiseReduction": 6
    },
    "tags": [
      "retro",
      "warm",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-cali-color",
    "name": "Cali Color",
    "vietnameseName": "Cali Color",
    "description": "Preset FreePresets.com (Cali Color): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#70523d"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -51,
      "shadows": 43,
      "whites": 20,
      "blacks": -18,
      "vibrance": 17,
      "saturation": 3,
      "shadowHue": 0,
      "shadowSat": 6,
      "sharpness": 30,
      "noiseReduction": 17
    },
    "tags": [
      "warm",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-pastel-film",
    "name": "Pastel Film",
    "vietnameseName": "Pastel Film",
    "description": "Preset FreePresets.com (Pastel Film): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.78,
    "lightroomPreset": {
      "highlights": -48,
      "shadows": 32,
      "whites": -18,
      "blacks": 28,
      "fade": 4,
      "hsl": {
        "red": {
          "hue": 5,
          "sat": -18,
          "lum": 5
        },
        "orange": {
          "hue": 8,
          "sat": -20,
          "lum": -2
        },
        "yellow": {
          "hue": -2,
          "sat": -20,
          "lum": 8
        },
        "green": {
          "hue": 8,
          "sat": -35,
          "lum": 2
        },
        "aqua": {
          "hue": 8,
          "sat": -39,
          "lum": -2
        },
        "blue": {
          "hue": 0,
          "sat": -31,
          "lum": -27
        },
        "purple": {
          "hue": 18,
          "sat": -47,
          "lum": -16
        },
        "magenta": {
          "hue": 31,
          "sat": -46,
          "lum": 1
        }
      },
      "clarity": -5,
      "grain": 22,
      "grainSize": 33
    },
    "tags": [
      "retro",
      "cool",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-driftwood",
    "name": "Driftwood",
    "vietnameseName": "Driftwood",
    "description": "Preset FreePresets.com (Driftwood): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.94)",
    "swatchColors": [
      "#bfab8d",
      "#89664d"
    ],
    "grainMultiplier": 0.68,
    "lightroomPreset": {
      "contrast": 15,
      "highlights": -29,
      "shadows": 25,
      "whites": -26,
      "blacks": 15,
      "fade": 29,
      "vibrance": -9,
      "saturation": -7,
      "hsl": {
        "red": {
          "hue": 24,
          "sat": -9,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": -24,
          "lum": -16
        },
        "yellow": {
          "hue": -37,
          "sat": -17,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": -54,
          "lum": -28
        },
        "blue": {
          "hue": 0,
          "sat": -20,
          "lum": -11
        }
      },
      "shadowHue": 45,
      "shadowSat": 5,
      "highlightHue": 33,
      "highlightSat": 5,
      "texture": -14,
      "clarity": -12,
      "grain": 15,
      "grainSize": 50
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-agfa-ultra",
    "name": "Agfa Ultra",
    "vietnameseName": "Agfa Ultra",
    "description": "Preset FreePresets.com (Agfa Ultra): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.81,
    "lightroomPreset": {
      "highlights": -22,
      "shadows": 22,
      "whites": -22,
      "blacks": 30,
      "hsl": {
        "red": {
          "hue": 5,
          "sat": -12,
          "lum": -17
        },
        "orange": {
          "hue": 5,
          "sat": -8,
          "lum": -13
        },
        "yellow": {
          "hue": 13,
          "sat": -7,
          "lum": -6
        },
        "green": {
          "hue": 14,
          "sat": -17,
          "lum": -13
        },
        "aqua": {
          "hue": 0,
          "sat": -3,
          "lum": -12
        },
        "blue": {
          "hue": -12,
          "sat": -12,
          "lum": -16
        },
        "purple": {
          "hue": 0,
          "sat": -8,
          "lum": -4
        },
        "magenta": {
          "hue": 12,
          "sat": -27,
          "lum": -11
        }
      },
      "noiseReduction": 10,
      "grain": 24,
      "grainSize": 22
    },
    "tags": [
      "retro",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-fuji-film",
    "name": "Fuji Film",
    "vietnameseName": "Fuji Film",
    "description": "Preset FreePresets.com (Fuji Film): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.6,
    "lightroomPreset": {
      "highlights": -24,
      "shadows": 18,
      "whites": -17,
      "hsl": {
        "red": {
          "hue": 7,
          "sat": 0,
          "lum": -10
        },
        "yellow": {
          "hue": 0,
          "sat": 0,
          "lum": 10
        },
        "green": {
          "hue": 15,
          "sat": -15,
          "lum": 9
        },
        "aqua": {
          "hue": 0,
          "sat": -15,
          "lum": -5
        },
        "blue": {
          "hue": -15,
          "sat": -10,
          "lum": -16
        },
        "purple": {
          "hue": 0,
          "sat": -21,
          "lum": -6
        },
        "magenta": {
          "hue": 4,
          "sat": -4,
          "lum": 0
        }
      },
      "sharpness": 9,
      "noiseReduction": 9,
      "grain": 10
    },
    "tags": [
      "fuji",
      "retro",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-kdk-portra",
    "name": "KDK Portra",
    "vietnameseName": "KDK Portra",
    "description": "Preset FreePresets.com (KDK Portra): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 25,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 23,
          "sat": -17,
          "lum": -13
        },
        "orange": {
          "hue": -2,
          "sat": -3,
          "lum": -10
        },
        "yellow": {
          "hue": 14,
          "sat": -7,
          "lum": 0
        },
        "green": {
          "hue": 28,
          "sat": -52,
          "lum": -8
        },
        "aqua": {
          "hue": 0,
          "sat": -37,
          "lum": 0
        },
        "blue": {
          "hue": -3,
          "sat": -22,
          "lum": -12
        },
        "purple": {
          "hue": 14,
          "sat": -43,
          "lum": 10
        },
        "magenta": {
          "hue": 38,
          "sat": -30,
          "lum": 0
        }
      },
      "noiseReduction": 10
    },
    "tags": [
      "retro",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-brooklyn-bridge",
    "name": "Brooklyn Bridge",
    "vietnameseName": "Brooklyn Bridge",
    "description": "Preset FreePresets.com (Brooklyn Bridge): độ mờ phim dịu mắt, khử sương trong nét, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.87,
    "lightroomPreset": {
      "contrast": 5,
      "highlights": -10,
      "shadows": 25,
      "whites": -6,
      "blacks": 25,
      "fade": 16,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 22,
          "sat": -12,
          "lum": 0
        },
        "orange": {
          "hue": -1,
          "sat": 1,
          "lum": -7
        },
        "yellow": {
          "hue": 11,
          "sat": -17,
          "lum": 0
        },
        "green": {
          "hue": 22,
          "sat": -52,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": -28,
          "lum": 13
        },
        "blue": {
          "hue": -18,
          "sat": -18,
          "lum": 7
        },
        "purple": {
          "hue": 18,
          "sat": -48,
          "lum": 18
        },
        "magenta": {
          "hue": 39,
          "sat": -18,
          "lum": 0
        }
      },
      "clarity": 5,
      "dehaze": 16,
      "noiseReduction": 10,
      "grain": 28
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-insta-film",
    "name": "Insta Film",
    "vietnameseName": "Insta Film",
    "description": "Preset FreePresets.com (Insta Film): sắc ấm rực rỡ.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#c0ab8b",
      "#6c5542"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 8,
      "highlights": -18,
      "shadows": 18,
      "fade": 9,
      "temperature": 8,
      "vibrance": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 27,
          "sat": -18,
          "lum": -12
        },
        "orange": {
          "hue": 2,
          "sat": -17,
          "lum": 4
        },
        "yellow": {
          "hue": -29,
          "sat": -70,
          "lum": 7
        },
        "green": {
          "hue": -38,
          "sat": -53,
          "lum": 13
        },
        "aqua": {
          "hue": 8,
          "sat": -27,
          "lum": 24
        },
        "blue": {
          "hue": -3,
          "sat": -22,
          "lum": -1
        },
        "purple": {
          "hue": 5,
          "sat": -57,
          "lum": 21
        },
        "magenta": {
          "hue": 13,
          "sat": -53,
          "lum": 22
        }
      },
      "clarity": -5,
      "sharpness": 4
    },
    "tags": [
      "retro",
      "warm"
    ]
  },
  {
    "id": "fp-beautiful-sunrise",
    "name": "Beautiful Sunrise",
    "vietnameseName": "Beautiful Sunrise",
    "description": "Preset FreePresets.com (Beautiful Sunrise): tông lạnh điện ảnh, độ mờ phim dịu mắt, phân màu sáng/tối tinh tế.",
    "category": "freepresets",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#d2b07a",
      "#3d5270"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.45,
      "contrast": 61,
      "highlights": -35,
      "shadows": 31,
      "whites": 33,
      "blacks": 60,
      "fade": 14,
      "temperature": -19,
      "vibrance": 12,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 3,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": 17,
          "lum": 0
        },
        "yellow": {
          "hue": 0,
          "sat": 4,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": 0,
          "lum": -1
        }
      },
      "shadowHue": 225,
      "shadowSat": 6,
      "highlightHue": 37,
      "highlightSat": 15,
      "colorBalance": -26,
      "clarity": 11,
      "sharpness": 40,
      "noiseReduction": 30
    },
    "tags": [
      "warm",
      "cool",
      "creative",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-bali-mood",
    "name": "Bali Mood",
    "vietnameseName": "Bali Mood",
    "description": "Preset FreePresets.com (Bali Mood): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.93)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 21,
      "highlights": -37,
      "shadows": 31,
      "whites": -15,
      "blacks": -4,
      "fade": 37,
      "vibrance": 4,
      "saturation": -14,
      "hsl": {
        "red": {
          "hue": 14,
          "sat": -18,
          "lum": -4
        },
        "orange": {
          "hue": 11,
          "sat": -22,
          "lum": -28
        },
        "yellow": {
          "hue": -21,
          "sat": -39,
          "lum": 14
        },
        "green": {
          "hue": -21,
          "sat": -11,
          "lum": -35
        },
        "aqua": {
          "hue": -4,
          "sat": -66,
          "lum": 11
        },
        "blue": {
          "hue": 0,
          "sat": 25,
          "lum": -16
        },
        "purple": {
          "hue": 7,
          "sat": -4,
          "lum": -7
        },
        "magenta": {
          "hue": 21,
          "sat": 4,
          "lum": -11
        }
      },
      "clarity": 7,
      "noiseReduction": 7
    },
    "tags": [
      "warm",
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-nyc-skyline",
    "name": "NYC Skyline",
    "vietnameseName": "NYC Skyline",
    "description": "Preset FreePresets.com (NYC Skyline): khử sương trong nét, phân màu sáng/tối tinh tế, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#cfaa7c",
      "#2d6680"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "contrast": 12,
      "highlights": -37,
      "shadows": 27,
      "whites": -4,
      "blacks": 4,
      "hsl": {
        "red": {
          "hue": 9,
          "sat": 31,
          "lum": 0
        },
        "yellow": {
          "hue": -19,
          "sat": -21,
          "lum": 0
        },
        "green": {
          "hue": 9,
          "sat": -69,
          "lum": -49
        },
        "aqua": {
          "hue": 21,
          "sat": -21,
          "lum": -41
        },
        "blue": {
          "hue": -19,
          "sat": 0,
          "lum": -39
        },
        "purple": {
          "hue": -1,
          "sat": -20,
          "lum": 0
        }
      },
      "shadowHue": 199,
      "shadowSat": 28,
      "highlightHue": 33,
      "highlightSat": 28,
      "colorBalance": 50,
      "dehaze": 9,
      "noiseReduction": 20,
      "grain": 25,
      "grainSize": 10
    },
    "tags": [
      "warm",
      "creative"
    ],
    "tintColor": "rgba(219, 171, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "fp-polaroid-cinematic",
    "name": "Polaroid Cinematic",
    "vietnameseName": "Polaroid Cinematic",
    "description": "Preset FreePresets.com (Polaroid Cinematic): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "whites": -10,
      "blacks": 10,
      "fade": 12,
      "saturation": -10,
      "hsl": {
        "red": {
          "hue": 12,
          "sat": -17,
          "lum": -17
        },
        "orange": {
          "hue": 0,
          "sat": -17,
          "lum": -12
        },
        "yellow": {
          "hue": -12,
          "sat": 0,
          "lum": -37
        },
        "green": {
          "hue": -7,
          "sat": -22,
          "lum": -42
        },
        "aqua": {
          "hue": -13,
          "sat": -8,
          "lum": -2
        },
        "blue": {
          "hue": -32,
          "sat": -28,
          "lum": -18
        },
        "purple": {
          "hue": 0,
          "sat": -47,
          "lum": 22
        },
        "magenta": {
          "hue": 13,
          "sat": -42,
          "lum": 8
        }
      },
      "noiseReduction": 10
    },
    "tags": [
      "retro",
      "creative"
    ]
  },
  {
    "id": "fp-vintage-city",
    "name": "Vintage City",
    "vietnameseName": "Vintage City",
    "description": "Preset FreePresets.com (Vintage City): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -46,
      "shadows": 25,
      "whites": -10,
      "blacks": 35,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": -28,
          "lum": -22
        },
        "orange": {
          "hue": 0,
          "sat": 10,
          "lum": -10
        },
        "yellow": {
          "hue": -10,
          "sat": 0,
          "lum": -22
        },
        "green": {
          "hue": 3,
          "sat": -38,
          "lum": -10
        },
        "aqua": {
          "hue": 17,
          "sat": -38,
          "lum": -12
        },
        "blue": {
          "hue": 3,
          "sat": 11,
          "lum": -18
        },
        "purple": {
          "hue": 32,
          "sat": -37,
          "lum": 5
        },
        "magenta": {
          "hue": 0,
          "sat": -42,
          "lum": -17
        }
      },
      "sharpness": 15,
      "noiseReduction": 10
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-kodachrome-64",
    "name": "Kodachrome 64",
    "vietnameseName": "Kodachrome 64",
    "description": "Preset FreePresets.com (Kodachrome 64): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -36,
      "shadows": 36,
      "whites": -8,
      "blacks": 27,
      "vibrance": -8,
      "saturation": -4,
      "hsl": {
        "red": {
          "hue": 11,
          "sat": -23,
          "lum": -22
        },
        "orange": {
          "hue": 3,
          "sat": 2,
          "lum": -6
        },
        "yellow": {
          "hue": -5,
          "sat": -1,
          "lum": -14
        },
        "green": {
          "hue": 5,
          "sat": -30,
          "lum": -6
        },
        "aqua": {
          "hue": 0,
          "sat": -23,
          "lum": 0
        },
        "blue": {
          "hue": 2,
          "sat": 6,
          "lum": -13
        },
        "purple": {
          "hue": 0,
          "sat": -27,
          "lum": 0
        },
        "magenta": {
          "hue": 2,
          "sat": -27,
          "lum": -14
        }
      }
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-35mm-film",
    "name": "35mm Film",
    "vietnameseName": "35mm Film",
    "description": "Preset FreePresets.com (35mm Film): khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 8,
      "highlights": -34,
      "shadows": 25,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 23,
          "sat": -17,
          "lum": -13
        },
        "orange": {
          "hue": -2,
          "sat": -3,
          "lum": -10
        },
        "yellow": {
          "hue": 14,
          "sat": -7,
          "lum": 0
        },
        "green": {
          "hue": 28,
          "sat": -52,
          "lum": -8
        },
        "aqua": {
          "hue": 0,
          "sat": -37,
          "lum": 0
        },
        "blue": {
          "hue": -3,
          "sat": -22,
          "lum": -12
        },
        "purple": {
          "hue": 14,
          "sat": -43,
          "lum": 10
        },
        "magenta": {
          "hue": 38,
          "sat": -30,
          "lum": 0
        }
      },
      "dehaze": 8,
      "noiseReduction": 10
    },
    "tags": [
      "retro",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-instant-100",
    "name": "Instant 100",
    "vietnameseName": "Instant 100",
    "description": "Preset FreePresets.com (Instant 100): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.92)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.56,
    "lightroomPreset": {
      "highlights": -7,
      "shadows": 14,
      "whites": -7,
      "blacks": 3,
      "fade": 40,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": -10,
          "lum": -17
        },
        "orange": {
          "hue": 0,
          "sat": -11,
          "lum": -7
        },
        "yellow": {
          "hue": -3,
          "sat": 0,
          "lum": -17
        },
        "green": {
          "hue": 0,
          "sat": -23,
          "lum": -21
        },
        "aqua": {
          "hue": 17,
          "sat": -14,
          "lum": -10
        },
        "blue": {
          "hue": -3,
          "sat": -21,
          "lum": -28
        },
        "purple": {
          "hue": 21,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -31,
          "lum": -14
        }
      },
      "clarity": -7,
      "noiseReduction": 8,
      "grain": 7,
      "grainSize": 10
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-olive-earth",
    "name": "Olive & Earth",
    "vietnameseName": "Olive & Earth",
    "description": "Preset FreePresets.com (Olive & Earth): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.71,
    "lightroomPreset": {
      "highlights": -30,
      "shadows": 13,
      "whites": -13,
      "blacks": 4,
      "fade": 27,
      "saturation": -4,
      "hsl": {
        "red": {
          "hue": 4,
          "sat": -9,
          "lum": -17
        },
        "orange": {
          "hue": 10,
          "sat": 0,
          "lum": 4
        },
        "yellow": {
          "hue": 10,
          "sat": 0,
          "lum": 0
        },
        "green": {
          "hue": 13,
          "sat": -21,
          "lum": 9
        },
        "aqua": {
          "hue": 0,
          "sat": -26,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -9,
          "lum": -9
        },
        "purple": {
          "hue": 3,
          "sat": -9,
          "lum": -13
        },
        "magenta": {
          "hue": 21,
          "sat": -17,
          "lum": 0
        }
      },
      "clarity": -4,
      "grain": 17,
      "grainSize": 30
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-fuji-pro",
    "name": "Fuji Pro",
    "vietnameseName": "Fuji Pro",
    "description": "Preset FreePresets.com (Fuji Pro): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.78,
    "lightroomPreset": {
      "highlights": -28,
      "shadows": 21,
      "whites": -15,
      "blacks": 18,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": 0,
          "lum": -12
        },
        "yellow": {
          "hue": 0,
          "sat": 0,
          "lum": 12
        },
        "green": {
          "hue": 13,
          "sat": -18,
          "lum": 8
        },
        "aqua": {
          "hue": 0,
          "sat": -17,
          "lum": -5
        },
        "blue": {
          "hue": -17,
          "sat": -8,
          "lum": -19
        },
        "purple": {
          "hue": 0,
          "sat": -27,
          "lum": -3
        },
        "magenta": {
          "hue": 4,
          "sat": -4,
          "lum": 0
        }
      },
      "noiseReduction": 10,
      "grain": 22,
      "grainSize": 33
    },
    "tags": [
      "fuji",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-portrait",
    "name": "Portrait ++",
    "vietnameseName": "Portrait ++",
    "description": "Preset FreePresets.com (Portrait ++): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.78,
    "lightroomPreset": {
      "highlights": -18,
      "shadows": 20,
      "whites": -10,
      "blacks": 22,
      "fade": 14,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 22,
          "sat": -13,
          "lum": -17
        },
        "orange": {
          "hue": 0,
          "sat": -6,
          "lum": -9
        },
        "yellow": {
          "hue": 17,
          "sat": -7,
          "lum": 0
        },
        "green": {
          "hue": 27,
          "sat": -51,
          "lum": -12
        },
        "aqua": {
          "hue": 0,
          "sat": -38,
          "lum": 0
        },
        "blue": {
          "hue": -7,
          "sat": -18,
          "lum": -8
        },
        "purple": {
          "hue": 17,
          "sat": -38,
          "lum": 9
        },
        "magenta": {
          "hue": 38,
          "sat": -32,
          "lum": 0
        }
      },
      "noiseReduction": 10,
      "grain": 22
    },
    "tags": [
      "retro",
      "creative"
    ]
  },
  {
    "id": "fp-interior-design",
    "name": "Interior Design",
    "vietnameseName": "Interior Design",
    "description": "Preset FreePresets.com (Interior Design): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#bfab8d",
      "#89664d"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 60,
      "highlights": -25,
      "shadows": 52,
      "whites": -68,
      "blacks": 65,
      "fade": 19,
      "vibrance": 14,
      "saturation": -7,
      "hsl": {
        "red": {
          "hue": 20,
          "sat": -35,
          "lum": -46
        },
        "orange": {
          "hue": 10,
          "sat": -45,
          "lum": -30
        },
        "yellow": {
          "hue": -5,
          "sat": -75,
          "lum": 2
        },
        "green": {
          "hue": 20,
          "sat": -69,
          "lum": -25
        },
        "aqua": {
          "hue": 10,
          "sat": -47,
          "lum": -20
        },
        "blue": {
          "hue": -15,
          "sat": -22,
          "lum": -30
        },
        "purple": {
          "hue": 10,
          "sat": -100,
          "lum": -10
        },
        "magenta": {
          "hue": 40,
          "sat": -83,
          "lum": -30
        }
      },
      "shadowHue": 15,
      "shadowSat": 5,
      "highlightHue": 355,
      "highlightSat": 5,
      "texture": -5,
      "clarity": 7,
      "dehaze": 5,
      "sharpness": 14,
      "noiseReduction": 15
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-kodak-simulation",
    "name": "Kodak Simulation",
    "vietnameseName": "Kodak Simulation",
    "description": "Preset FreePresets.com (Kodak Simulation): khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -60,
      "shadows": 45,
      "whites": -10,
      "blacks": 33,
      "vibrance": -10,
      "hsl": {
        "red": {
          "hue": 14,
          "sat": -28,
          "lum": -27
        },
        "orange": {
          "hue": 4,
          "sat": 3,
          "lum": -8
        },
        "yellow": {
          "hue": -6,
          "sat": -1,
          "lum": -17
        },
        "green": {
          "hue": 6,
          "sat": -37,
          "lum": -8
        },
        "aqua": {
          "hue": 0,
          "sat": -28,
          "lum": 0
        },
        "blue": {
          "hue": 3,
          "sat": 8,
          "lum": -16
        },
        "purple": {
          "hue": 0,
          "sat": -33,
          "lum": 0
        },
        "magenta": {
          "hue": 2,
          "sat": -33,
          "lum": -17
        }
      },
      "dehaze": 19,
      "sharpness": 14,
      "noiseReduction": 10
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-coastal-film",
    "name": "Coastal Film",
    "vietnameseName": "Coastal Film",
    "description": "Preset FreePresets.com (Coastal Film): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.77,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -21,
      "shadows": 21,
      "whites": -10,
      "blacks": 26,
      "fade": 11,
      "saturation": -6,
      "hsl": {
        "red": {
          "hue": 26,
          "sat": -16,
          "lum": -16
        },
        "orange": {
          "hue": 0,
          "sat": -6,
          "lum": -9
        },
        "yellow": {
          "hue": 16,
          "sat": -6,
          "lum": 0
        },
        "green": {
          "hue": 31,
          "sat": -52,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -42,
          "lum": 0
        },
        "blue": {
          "hue": -6,
          "sat": -21,
          "lum": -10
        },
        "purple": {
          "hue": 16,
          "sat": -42,
          "lum": 9
        },
        "magenta": {
          "hue": 42,
          "sat": -31,
          "lum": 0
        }
      },
      "sharpness": 10,
      "noiseReduction": 10,
      "grain": 21
    },
    "tags": [
      "retro",
      "cool"
    ]
  },
  {
    "id": "fp-chroma",
    "name": "Chroma",
    "vietnameseName": "Chroma",
    "description": "Preset FreePresets.com (Chroma): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -25,
      "shadows": 25,
      "whites": -9,
      "blacks": 32,
      "fade": 23,
      "hsl": {
        "red": {
          "hue": 12,
          "sat": -17,
          "lum": -17
        },
        "orange": {
          "hue": 0,
          "sat": -5,
          "lum": -5
        },
        "yellow": {
          "hue": 9,
          "sat": 0,
          "lum": -17
        },
        "green": {
          "hue": 9,
          "sat": -10,
          "lum": -13
        },
        "aqua": {
          "hue": 7,
          "sat": 12,
          "lum": -16
        },
        "blue": {
          "hue": 3,
          "sat": 17,
          "lum": -17
        },
        "purple": {
          "hue": 7,
          "sat": -12,
          "lum": -7
        },
        "magenta": {
          "hue": 0,
          "sat": -23,
          "lum": -6
        }
      }
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-moody-film",
    "name": "Moody Film",
    "vietnameseName": "Moody Film",
    "description": "Preset FreePresets.com (Moody Film): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.72,
    "lightroomPreset": {
      "highlights": -22,
      "shadows": 22,
      "whites": -22,
      "blacks": 22,
      "fade": 47,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": -18,
          "lum": -18
        },
        "orange": {
          "hue": 10,
          "sat": -4,
          "lum": 0
        },
        "yellow": {
          "hue": 10,
          "sat": -4,
          "lum": 0
        },
        "green": {
          "hue": 12,
          "sat": -24,
          "lum": 0
        },
        "aqua": {
          "hue": 6,
          "sat": -12,
          "lum": 0
        },
        "blue": {
          "hue": -4,
          "sat": -10,
          "lum": -12
        },
        "purple": {
          "hue": 8,
          "sat": 0,
          "lum": 0
        },
        "magenta": {
          "hue": 22,
          "sat": -18,
          "lum": 0
        }
      },
      "noiseReduction": 10,
      "grain": 18
    },
    "tags": [
      "retro",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-when-in-rome",
    "name": "When in Rome",
    "vietnameseName": "When in Rome",
    "description": "Preset FreePresets.com (When in Rome): khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": 0.05,
      "contrast": 20,
      "highlights": -75,
      "shadows": 52,
      "whites": 14,
      "blacks": 59,
      "hsl": {
        "green": {
          "hue": 0,
          "sat": 0,
          "lum": -1
        }
      },
      "clarity": 19,
      "dehaze": 15,
      "sharpness": 4,
      "noiseReduction": 11,
      "vignette": -12,
      "vignetteMidpoint": 0
    }
  },
  {
    "id": "fp-bohemian-film",
    "name": "Bohemian Film",
    "vietnameseName": "Bohemian Film",
    "description": "Preset FreePresets.com (Bohemian Film): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 10,
      "highlights": -20,
      "shadows": 16,
      "fade": 27,
      "vibrance": -15,
      "saturation": -10,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -10,
          "lum": -10
        },
        "orange": {
          "hue": 0,
          "sat": -15,
          "lum": -15
        },
        "yellow": {
          "hue": 0,
          "sat": -45,
          "lum": 0
        },
        "green": {
          "hue": 5,
          "sat": -15,
          "lum": -10
        },
        "aqua": {
          "hue": 0,
          "sat": -70,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -20,
          "lum": -15
        },
        "purple": {
          "hue": 0,
          "sat": -10,
          "lum": -10
        },
        "magenta": {
          "hue": 0,
          "sat": -10,
          "lum": -10
        }
      },
      "texture": -15,
      "clarity": -15,
      "sharpness": 14,
      "noiseReduction": 15
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-chill-out",
    "name": "Chill Out",
    "vietnameseName": "Chill Out",
    "description": "Preset FreePresets.com (Chill Out): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "exposure": -0.24,
      "contrast": -4,
      "highlights": -54,
      "shadows": 28,
      "whites": 53,
      "blacks": -45,
      "fade": 24,
      "vibrance": 20,
      "saturation": 6,
      "hsl": {
        "red": {
          "hue": 13,
          "sat": -13,
          "lum": -22
        },
        "orange": {
          "hue": 2,
          "sat": -7,
          "lum": -3
        },
        "yellow": {
          "hue": 3,
          "sat": -12,
          "lum": -14
        },
        "green": {
          "hue": 1,
          "sat": -27,
          "lum": -26
        },
        "aqua": {
          "hue": -6,
          "sat": -17,
          "lum": -11
        },
        "blue": {
          "hue": -6,
          "sat": -7,
          "lum": -13
        },
        "purple": {
          "hue": -2,
          "sat": 0,
          "lum": -10
        },
        "magenta": {
          "hue": 22,
          "sat": -7,
          "lum": -10
        }
      },
      "sharpness": 25,
      "noiseReduction": 10
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-vellum-fade",
    "name": "Vellum Fade",
    "vietnameseName": "Vellum Fade",
    "description": "Preset FreePresets.com (Vellum Fade): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 60,
      "highlights": -32,
      "shadows": 27,
      "whites": -38,
      "blacks": -18,
      "fade": 24,
      "vibrance": -21,
      "saturation": -9,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": -9,
          "lum": -9
        },
        "orange": {
          "hue": 0,
          "sat": -14,
          "lum": -9
        },
        "yellow": {
          "hue": 0,
          "sat": -27,
          "lum": 0
        },
        "green": {
          "hue": 0,
          "sat": -18,
          "lum": -24
        },
        "aqua": {
          "hue": 0,
          "sat": -49,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -18,
          "lum": -14
        },
        "purple": {
          "hue": 0,
          "sat": -9,
          "lum": -9
        },
        "magenta": {
          "hue": 0,
          "sat": -12,
          "lum": -9
        }
      },
      "texture": -18,
      "clarity": -14,
      "dehaze": 5,
      "sharpness": 13,
      "noiseReduction": 23
    },
    "tags": [
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-analog-film",
    "name": "Analog Film",
    "vietnameseName": "Analog Film",
    "description": "Preset FreePresets.com (Analog Film): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.82,
    "lightroomPreset": {
      "highlights": -17,
      "shadows": 21,
      "whites": -8,
      "blacks": 21,
      "fade": 25,
      "hsl": {
        "red": {
          "hue": 21,
          "sat": -8,
          "lum": 0
        },
        "orange": {
          "hue": 0,
          "sat": 0,
          "lum": -7
        },
        "yellow": {
          "hue": 8,
          "sat": -13,
          "lum": 0
        },
        "green": {
          "hue": 17,
          "sat": -42,
          "lum": 0
        },
        "aqua": {
          "hue": 0,
          "sat": -25,
          "lum": 8
        },
        "blue": {
          "hue": -13,
          "sat": -17,
          "lum": 4
        },
        "purple": {
          "hue": 13,
          "sat": -42,
          "lum": 17
        },
        "magenta": {
          "hue": 34,
          "sat": -17,
          "lum": 0
        }
      },
      "grain": 25
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-chrome-heritage",
    "name": "Chrome Heritage",
    "vietnameseName": "Chrome Heritage",
    "description": "Preset FreePresets.com (Chrome Heritage): độ mờ phim dịu mắt, phân màu sáng/tối tinh tế, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#80ccaf",
      "#406f96"
    ],
    "grainMultiplier": 0.95,
    "lightroomPreset": {
      "highlights": -23,
      "shadows": 21,
      "whites": -10,
      "blacks": 29,
      "fade": 24,
      "saturation": -6,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": -29,
          "lum": -24
        },
        "orange": {
          "hue": 2,
          "sat": 5,
          "lum": -5
        },
        "yellow": {
          "hue": -8,
          "sat": 0,
          "lum": -19
        },
        "green": {
          "hue": 14,
          "sat": -38,
          "lum": -10
        },
        "aqua": {
          "hue": 14,
          "sat": -43,
          "lum": -10
        },
        "blue": {
          "hue": 5,
          "sat": 10,
          "lum": -24
        },
        "purple": {
          "hue": 29,
          "sat": -38,
          "lum": 5
        },
        "magenta": {
          "hue": 0,
          "sat": -38,
          "lum": -14
        }
      },
      "shadowHue": 207,
      "shadowSat": 19,
      "highlightHue": 157,
      "highlightSat": 23,
      "sharpness": 15,
      "noiseReduction": 9,
      "grain": 33
    },
    "tags": [
      "retro",
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(112, 219, 178, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "fp-film-emulation",
    "name": "Film Emulation",
    "vietnameseName": "Film Emulation",
    "description": "Preset FreePresets.com (Film Emulation): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.63,
    "lightroomPreset": {
      "contrast": 5,
      "highlights": -28,
      "shadows": 15,
      "whites": -12,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": 0,
          "lum": -12
        },
        "yellow": {
          "hue": 0,
          "sat": 0,
          "lum": 12
        },
        "green": {
          "hue": 17,
          "sat": -17,
          "lum": 10
        },
        "aqua": {
          "hue": 0,
          "sat": -17,
          "lum": -6
        },
        "blue": {
          "hue": -17,
          "sat": -11,
          "lum": -18
        },
        "purple": {
          "hue": 0,
          "sat": -24,
          "lum": -7
        },
        "magenta": {
          "hue": 5,
          "sat": -5,
          "lum": 0
        }
      },
      "noiseReduction": 10,
      "grain": 12
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-wild-wind",
    "name": "Wild Wind",
    "vietnameseName": "Wild Wind",
    "description": "Preset FreePresets.com (Wild Wind): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 12,
      "highlights": -15,
      "shadows": 20,
      "whites": -10,
      "blacks": 25,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": 13,
          "sat": -6,
          "lum": -22
        },
        "orange": {
          "hue": 12,
          "sat": -6,
          "lum": -7
        },
        "yellow": {
          "hue": 12,
          "sat": -22,
          "lum": 0
        },
        "green": {
          "hue": 28,
          "sat": -33,
          "lum": 22
        },
        "aqua": {
          "hue": 0,
          "sat": -36,
          "lum": 18
        },
        "blue": {
          "hue": 1,
          "sat": 0,
          "lum": -1
        },
        "purple": {
          "hue": 0,
          "sat": -12,
          "lum": 3
        },
        "magenta": {
          "hue": 22,
          "sat": -18,
          "lum": -4
        }
      },
      "noiseReduction": 10
    }
  },
  {
    "id": "fp-adventure",
    "name": "Adventure",
    "vietnameseName": "Adventure",
    "description": "Preset FreePresets.com (Adventure): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 4,
      "highlights": -77,
      "shadows": 46,
      "whites": 15,
      "blacks": -20,
      "fade": 14,
      "vibrance": 20,
      "saturation": 8,
      "hsl": {
        "red": {
          "hue": 11,
          "sat": -37,
          "lum": 7
        },
        "orange": {
          "hue": -6,
          "sat": -9,
          "lum": 3
        },
        "yellow": {
          "hue": 0,
          "sat": -20,
          "lum": 10
        },
        "green": {
          "hue": 12,
          "sat": -39,
          "lum": 1
        },
        "aqua": {
          "hue": 9,
          "sat": -44,
          "lum": 8
        },
        "blue": {
          "hue": -7,
          "sat": -36,
          "lum": -23
        },
        "purple": {
          "hue": 0,
          "sat": -45,
          "lum": 14
        },
        "magenta": {
          "hue": 15,
          "sat": -42,
          "lum": 4
        }
      },
      "noiseReduction": 10
    },
    "tags": [
      "creative"
    ]
  },
  {
    "id": "fp-summer-sun",
    "name": "Summer Sun",
    "vietnameseName": "Summer Sun",
    "description": "Preset FreePresets.com (Summer Sun): độ mờ phim dịu mắt, phân màu sáng/tối tinh tế, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.93)",
    "swatchColors": [
      "#bbaa90",
      "#957141"
    ],
    "grainMultiplier": 0.78,
    "lightroomPreset": {
      "highlights": -18,
      "shadows": 18,
      "fade": 33,
      "saturation": 6,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": -34,
          "lum": 11
        },
        "orange": {
          "hue": 0,
          "sat": -23,
          "lum": -34
        },
        "yellow": {
          "hue": -14,
          "sat": -18,
          "lum": 10
        },
        "green": {
          "hue": 15,
          "sat": -38,
          "lum": 2
        },
        "aqua": {
          "hue": 0,
          "sat": -27,
          "lum": -2
        },
        "blue": {
          "hue": 0,
          "sat": -27,
          "lum": -3
        },
        "purple": {
          "hue": 5,
          "sat": -11,
          "lum": -14
        },
        "magenta": {
          "hue": 27,
          "sat": -10,
          "lum": 25
        }
      },
      "shadowHue": 34,
      "shadowSat": 18,
      "clarity": -5,
      "dehaze": 5,
      "sharpness": 13,
      "noiseReduction": 10,
      "grain": 22,
      "grainSize": 32
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(219, 172, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "fp-coastal-haze",
    "name": "Coastal Haze",
    "vietnameseName": "Coastal Haze",
    "description": "Preset FreePresets.com (Coastal Haze): khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.6,
    "lightroomPreset": {
      "contrast": -10,
      "highlights": -22,
      "shadows": 21,
      "whites": 38,
      "blacks": -3,
      "dehaze": 16,
      "noiseReduction": 10,
      "grain": 10,
      "grainSize": 23
    },
    "tags": [
      "cool",
      "creative"
    ]
  },
  {
    "id": "fp-movie-vibe",
    "name": "Movie Vibe",
    "vietnameseName": "Movie Vibe",
    "description": "Preset FreePresets.com (Movie Vibe): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bfab8d",
      "#6e5340"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 4,
      "highlights": -11,
      "shadows": 13,
      "whites": -4,
      "blacks": 4,
      "fade": 7,
      "hsl": {
        "red": {
          "hue": 7,
          "sat": 0,
          "lum": 4
        },
        "orange": {
          "hue": -4,
          "sat": 17,
          "lum": 14
        },
        "yellow": {
          "hue": -19,
          "sat": -17,
          "lum": 13
        },
        "green": {
          "hue": 9,
          "sat": -32,
          "lum": -18
        },
        "aqua": {
          "hue": -2,
          "sat": 0,
          "lum": 0
        },
        "blue": {
          "hue": -12,
          "sat": 0,
          "lum": -18
        },
        "purple": {
          "hue": 0,
          "sat": -2,
          "lum": 0
        },
        "magenta": {
          "hue": 0,
          "sat": -28,
          "lum": 0
        }
      },
      "shadowHue": 37,
      "shadowSat": 3,
      "highlightHue": 37,
      "highlightSat": 5,
      "sharpness": 14,
      "noiseReduction": 18
    },
    "tags": [
      "creative"
    ]
  },
  {
    "id": "fp-portra-film",
    "name": "Portra Film",
    "vietnameseName": "Portra Film",
    "description": "Preset FreePresets.com (Portra Film): độ mờ phim dịu mắt, hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(0.96)",
    "swatchColors": [
      "#89c2af",
      "#856751"
    ],
    "grainMultiplier": 0.93,
    "lightroomPreset": {
      "highlights": -40,
      "shadows": 10,
      "whites": -7,
      "blacks": 23,
      "fade": 20,
      "saturation": 4,
      "hsl": {
        "red": {
          "hue": 7,
          "sat": 3,
          "lum": 7
        },
        "orange": {
          "hue": 5,
          "sat": -3,
          "lum": 3
        },
        "yellow": {
          "hue": 7,
          "sat": -3,
          "lum": 2
        },
        "green": {
          "hue": 10,
          "sat": -32,
          "lum": -18
        },
        "aqua": {
          "hue": 4,
          "sat": -32,
          "lum": 0
        },
        "blue": {
          "hue": 0,
          "sat": -7,
          "lum": -10
        },
        "purple": {
          "hue": 7,
          "sat": -7,
          "lum": 7
        },
        "magenta": {
          "hue": 7,
          "sat": 3,
          "lum": 7
        }
      },
      "highlightHue": 160,
      "highlightSat": 10,
      "colorBalance": -92,
      "sharpness": 8,
      "noiseReduction": 8,
      "grain": 32
    },
    "tags": [
      "retro",
      "cool",
      "creative",
      "popular"
    ],
    "popular": true,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-fuji-astia",
    "name": "Fuji Astia",
    "vietnameseName": "Fuji Astia",
    "description": "Preset FreePresets.com (Fuji Astia): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": -20,
      "highlights": -22,
      "shadows": 22,
      "whites": -12,
      "blacks": 22,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": -8,
          "lum": -22
        },
        "orange": {
          "hue": -2,
          "sat": -4,
          "lum": 0
        },
        "green": {
          "hue": 16,
          "sat": -28,
          "lum": -17
        },
        "aqua": {
          "hue": 0,
          "sat": -18,
          "lum": 0
        },
        "blue": {
          "hue": 5,
          "sat": 0,
          "lum": -8
        },
        "purple": {
          "hue": 28,
          "sat": -8,
          "lum": -12
        },
        "magenta": {
          "hue": 13,
          "sat": -18,
          "lum": -23
        }
      },
      "sharpness": 15,
      "noiseReduction": 10
    },
    "tags": [
      "fuji"
    ]
  },
  {
    "id": "fp-moody-stock",
    "name": "Moody Stock",
    "vietnameseName": "Moody Stock",
    "description": "Preset FreePresets.com (Moody Stock): khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.53,
    "lightroomPreset": {
      "contrast": 13,
      "highlights": -44,
      "shadows": 37,
      "whites": -3,
      "blacks": 8,
      "vibrance": -9,
      "saturation": -29,
      "hsl": {
        "red": {
          "hue": 10,
          "sat": 9,
          "lum": 14
        },
        "orange": {
          "hue": 0,
          "sat": 11,
          "lum": 30
        },
        "yellow": {
          "hue": -19,
          "sat": -30,
          "lum": 0
        },
        "green": {
          "hue": 10,
          "sat": -68,
          "lum": 0
        },
        "aqua": {
          "hue": -5,
          "sat": 0,
          "lum": 1
        },
        "blue": {
          "hue": -5,
          "sat": -20,
          "lum": -17
        },
        "purple": {
          "hue": 21,
          "sat": -33,
          "lum": 0
        },
        "magenta": {
          "hue": 22,
          "sat": -34,
          "lum": 0
        }
      },
      "clarity": 10,
      "dehaze": 21,
      "sharpness": 8,
      "noiseReduction": 10,
      "grain": 5,
      "grainSize": 40
    },
    "tags": [
      "cool",
      "creative"
    ]
  },
  {
    "id": "fp-cinematic-fade",
    "name": "Cinematic Fade",
    "vietnameseName": "Cinematic Fade",
    "description": "Preset FreePresets.com (Cinematic Fade): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 9,
      "whites": -8,
      "blacks": 9,
      "fade": 13,
      "saturation": -8,
      "hsl": {
        "red": {
          "hue": 9,
          "sat": -13,
          "lum": -13
        },
        "orange": {
          "hue": 0,
          "sat": -13,
          "lum": -9
        },
        "yellow": {
          "hue": -9,
          "sat": 0,
          "lum": -28
        },
        "green": {
          "hue": -5,
          "sat": -17,
          "lum": -32
        },
        "aqua": {
          "hue": -10,
          "sat": -6,
          "lum": -2
        },
        "blue": {
          "hue": -25,
          "sat": -22,
          "lum": -14
        },
        "purple": {
          "hue": 0,
          "sat": -36,
          "lum": 17
        },
        "magenta": {
          "hue": 10,
          "sat": -32,
          "lum": 6
        }
      },
      "sharpness": 8,
      "noiseReduction": 8
    },
    "tags": [
      "creative",
      "popular"
    ],
    "popular": true
  },
  {
    "id": "fp-35mm-slide",
    "name": "35mm Slide",
    "vietnameseName": "35mm Slide",
    "description": "Preset FreePresets.com (35mm Slide): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "contrast(1.06)",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.72,
    "lightroomPreset": {
      "contrast": 40,
      "highlights": -20,
      "shadows": 20,
      "whites": -10,
      "blacks": 10,
      "fade": 12,
      "saturation": -6,
      "clarity": 15,
      "noiseReduction": 10,
      "grain": 18
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-agfa-vista",
    "name": "Agfa Vista",
    "vietnameseName": "Agfa Vista",
    "description": "Preset FreePresets.com (Agfa Vista): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -48,
      "shadows": 44,
      "whites": -33,
      "blacks": 24,
      "saturation": -4,
      "hsl": {
        "red": {
          "hue": 2,
          "sat": -19,
          "lum": 5
        },
        "orange": {
          "hue": 4,
          "sat": -19,
          "lum": 2
        },
        "yellow": {
          "hue": -2,
          "sat": -17,
          "lum": 10
        },
        "green": {
          "hue": 9,
          "sat": -33,
          "lum": 0
        },
        "aqua": {
          "hue": 6,
          "sat": -33,
          "lum": 2
        },
        "blue": {
          "hue": 0,
          "sat": -24,
          "lum": -20
        },
        "purple": {
          "hue": 16,
          "sat": -37,
          "lum": -13
        },
        "magenta": {
          "hue": 24,
          "sat": -43,
          "lum": 0
        }
      },
      "clarity": -4,
      "noiseReduction": 9
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-north",
    "name": "North",
    "vietnameseName": "North",
    "description": "Preset FreePresets.com (North): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 7,
      "highlights": -17,
      "shadows": 17,
      "saturation": -9,
      "hsl": {
        "red": {
          "hue": 23,
          "sat": -18,
          "lum": -10
        },
        "orange": {
          "hue": 2,
          "sat": -37,
          "lum": -28
        },
        "yellow": {
          "hue": -26,
          "sat": -65,
          "lum": -52
        },
        "green": {
          "hue": -20,
          "sat": -11,
          "lum": 33
        },
        "aqua": {
          "hue": -38,
          "sat": -28,
          "lum": 21
        },
        "blue": {
          "hue": 12,
          "sat": -24,
          "lum": -2
        },
        "purple": {
          "hue": 6,
          "sat": -53,
          "lum": 17
        },
        "magenta": {
          "hue": 15,
          "sat": -46,
          "lum": 19
        }
      },
      "clarity": -5,
      "sharpness": 4,
      "noiseReduction": 9
    },
    "tags": [
      "cool"
    ]
  },
  {
    "id": "fp-35mm-color",
    "name": "35mm Color",
    "vietnameseName": "35mm Color",
    "description": "Preset FreePresets.com (35mm Color): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.66,
    "lightroomPreset": {
      "contrast": 4,
      "highlights": -28,
      "shadows": 27,
      "whites": -30,
      "blacks": 20,
      "vibrance": 9,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": -14,
          "lum": -14
        },
        "orange": {
          "hue": 0,
          "sat": -10,
          "lum": -7
        },
        "yellow": {
          "hue": -8,
          "sat": -18,
          "lum": -10
        },
        "green": {
          "hue": -11,
          "sat": -7,
          "lum": -15
        },
        "aqua": {
          "hue": 8,
          "sat": -10,
          "lum": -9
        },
        "blue": {
          "hue": 9,
          "sat": -9,
          "lum": -18
        },
        "purple": {
          "hue": 19,
          "sat": -14,
          "lum": -9
        },
        "magenta": {
          "hue": 14,
          "sat": -27,
          "lum": 0
        }
      },
      "clarity": 9,
      "sharpness": 8,
      "noiseReduction": 8,
      "grain": 14,
      "grainSize": 20
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-honey-roll",
    "name": "Honey Roll",
    "vietnameseName": "Honey Roll",
    "description": "Preset FreePresets.com (Honey Roll): hạt phim analog.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.77,
    "lightroomPreset": {
      "highlights": -20,
      "shadows": 20,
      "whites": -5,
      "blacks": 20,
      "fade": 9,
      "saturation": 4,
      "hsl": {
        "red": {
          "hue": 18,
          "sat": -11,
          "lum": -10
        },
        "orange": {
          "hue": 2,
          "sat": -2,
          "lum": -5
        },
        "yellow": {
          "hue": 14,
          "sat": -27,
          "lum": 0
        },
        "green": {
          "hue": 26,
          "sat": -42,
          "lum": -10
        },
        "aqua": {
          "hue": 2,
          "sat": -22,
          "lum": -8
        },
        "blue": {
          "hue": -10,
          "sat": -18,
          "lum": -26
        },
        "purple": {
          "hue": 6,
          "sat": -30,
          "lum": 0
        },
        "magenta": {
          "hue": 22,
          "sat": -22,
          "lum": -6
        }
      },
      "grain": 21
    },
    "tags": [
      "warm"
    ]
  },
  {
    "id": "fp-iceland",
    "name": "Iceland",
    "vietnameseName": "Iceland",
    "description": "Preset FreePresets.com (Iceland): độ mờ phim dịu mắt, khử sương trong nét.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 25,
      "highlights": -57,
      "shadows": 32,
      "whites": 9,
      "blacks": -16,
      "fade": 25,
      "vibrance": 9,
      "saturation": -18,
      "hsl": {
        "red": {
          "hue": 0,
          "sat": 0,
          "lum": -17
        },
        "orange": {
          "hue": 0,
          "sat": -19,
          "lum": -15
        },
        "yellow": {
          "hue": -9,
          "sat": -23,
          "lum": 0
        },
        "green": {
          "hue": 14,
          "sat": -36,
          "lum": -19
        },
        "aqua": {
          "hue": -3,
          "sat": 3,
          "lum": -49
        },
        "blue": {
          "hue": -14,
          "sat": -14,
          "lum": 10
        },
        "purple": {
          "hue": 0,
          "sat": 0,
          "lum": -12
        },
        "magenta": {
          "hue": 0,
          "sat": 0,
          "lum": -12
        }
      },
      "texture": -9,
      "clarity": 12,
      "dehaze": 20,
      "sharpness": 12,
      "noiseReduction": 13
    },
    "tags": [
      "cool",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-western",
    "name": "Western",
    "vietnameseName": "Western",
    "description": "Preset FreePresets.com (Western): độ mờ phim dịu mắt, phân màu sáng/tối tinh tế.",
    "category": "freepresets",
    "cssFilter": "contrast(0.95)",
    "swatchColors": [
      "#ccbca4",
      "#955741"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "whites": -12,
      "blacks": -29,
      "fade": 24,
      "vibrance": -8,
      "saturation": -2,
      "hsl": {
        "red": {
          "hue": -29,
          "sat": -1,
          "lum": 50
        },
        "orange": {
          "hue": 8,
          "sat": 5,
          "lum": -4
        },
        "yellow": {
          "hue": 0,
          "sat": -6,
          "lum": 4
        },
        "green": {
          "hue": -20,
          "sat": 17,
          "lum": 36
        },
        "aqua": {
          "hue": -6,
          "sat": -13,
          "lum": 64
        },
        "blue": {
          "hue": -23,
          "sat": -40,
          "lum": 60
        },
        "purple": {
          "hue": -12,
          "sat": -7,
          "lum": 12
        },
        "magenta": {
          "hue": -4,
          "sat": -4,
          "lum": 21
        }
      },
      "shadowHue": 16,
      "shadowSat": 18,
      "highlightHue": 190,
      "highlightSat": 5,
      "texture": 16,
      "clarity": 16
    },
    "tags": [
      "warm",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)",
    "tintColor": "rgba(219, 140, 112, 0.10)",
    "tintBlend": "soft-light"
  },
  {
    "id": "fp-scenic-bold",
    "name": "Scenic Bold",
    "vietnameseName": "Scenic Bold",
    "description": "Preset FreePresets.com (Scenic Bold): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "highlights": -22,
      "shadows": 22,
      "blacks": 22,
      "saturation": 5,
      "hsl": {
        "red": {
          "hue": 8,
          "sat": -3,
          "lum": -18
        },
        "orange": {
          "hue": 2,
          "sat": 0,
          "lum": -8
        },
        "yellow": {
          "hue": -8,
          "sat": 0,
          "lum": -13
        },
        "green": {
          "hue": 0,
          "sat": -8,
          "lum": -8
        },
        "aqua": {
          "hue": 5,
          "sat": 0,
          "lum": -3
        },
        "blue": {
          "hue": 10,
          "sat": 3,
          "lum": -13
        },
        "purple": {
          "hue": 12,
          "sat": -2,
          "lum": 0
        },
        "magenta": {
          "hue": 13,
          "sat": -32,
          "lum": -23
        }
      },
      "sharpness": 14,
      "noiseReduction": 10
    }
  },
  {
    "id": "fp-elite-chrome",
    "name": "Elite Chrome",
    "vietnameseName": "Elite Chrome",
    "description": "Preset FreePresets.com (Elite Chrome): cân bằng màu sắc và đường cong ánh sáng hiện đại.",
    "category": "freepresets",
    "cssFilter": "none",
    "swatchColors": [
      "#bbaa90",
      "#6c5342"
    ],
    "grainMultiplier": 0.63,
    "lightroomPreset": {
      "highlights": -33,
      "shadows": 23,
      "whites": -32,
      "blacks": 38,
      "saturation": -8,
      "hsl": {
        "red": {
          "hue": 6,
          "sat": -13,
          "lum": -22
        },
        "orange": {
          "hue": 6,
          "sat": 0,
          "lum": -8
        },
        "yellow": {
          "hue": 0,
          "sat": 0,
          "lum": -2
        },
        "green": {
          "hue": 12,
          "sat": 0,
          "lum": -7
        },
        "aqua": {
          "hue": 0,
          "sat": 0,
          "lum": -3
        },
        "blue": {
          "hue": 16,
          "sat": 0,
          "lum": -13
        },
        "purple": {
          "hue": 0,
          "sat": -12,
          "lum": -6
        },
        "magenta": {
          "hue": 0,
          "sat": -8,
          "lum": 0
        }
      },
      "noiseReduction": 10,
      "grain": 12,
      "grainSize": 12
    },
    "tags": [
      "retro"
    ]
  },
  {
    "id": "fp-lifestyle",
    "name": "Lifestyle",
    "vietnameseName": "Lifestyle",
    "description": "Preset FreePresets.com (Lifestyle): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.45,
    "lightroomPreset": {
      "contrast": 15,
      "highlights": -20,
      "shadows": 22,
      "whites": -6,
      "blacks": 9,
      "fade": 43,
      "vibrance": 25,
      "saturation": -20,
      "hsl": {
        "red": {
          "hue": 20,
          "sat": -25,
          "lum": -30
        },
        "orange": {
          "hue": 15,
          "sat": -20,
          "lum": -40
        },
        "yellow": {
          "hue": -30,
          "sat": -45,
          "lum": 15
        },
        "green": {
          "hue": -35,
          "sat": -20,
          "lum": -60
        },
        "aqua": {
          "hue": 40,
          "sat": 10,
          "lum": -30
        },
        "blue": {
          "hue": 45,
          "sat": 15,
          "lum": -10
        },
        "purple": {
          "hue": 10,
          "sat": 0,
          "lum": -25
        },
        "magenta": {
          "hue": 30,
          "sat": 10,
          "lum": -50
        }
      },
      "clarity": 26,
      "sharpness": 14,
      "vignette": -25,
      "vignetteMidpoint": 40
    },
    "tags": [
      "creative"
    ],
    "vignette": true,
    "vignetteStrength": 0.25,
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  },
  {
    "id": "fp-35mm",
    "name": "35mm ++",
    "vietnameseName": "35mm ++",
    "description": "Preset FreePresets.com (35mm ++): độ mờ phim dịu mắt.",
    "category": "freepresets",
    "cssFilter": "contrast(0.91)",
    "swatchColors": [
      "#bbaa90",
      "#856751"
    ],
    "grainMultiplier": 0.57,
    "lightroomPreset": {
      "highlights": -10,
      "shadows": 10,
      "whites": -10,
      "blacks": 5,
      "fade": 44,
      "saturation": -5,
      "hsl": {
        "red": {
          "hue": -12,
          "sat": 0,
          "lum": -33
        },
        "orange": {
          "hue": 0,
          "sat": -6,
          "lum": 0
        },
        "yellow": {
          "hue": 2,
          "sat": 7,
          "lum": -11
        },
        "green": {
          "hue": -7,
          "sat": -10,
          "lum": -23
        },
        "aqua": {
          "hue": 0,
          "sat": -27,
          "lum": -3
        },
        "blue": {
          "hue": 2,
          "sat": -19,
          "lum": -28
        },
        "purple": {
          "hue": -2,
          "sat": -16,
          "lum": 8
        },
        "magenta": {
          "hue": 17,
          "sat": -22,
          "lum": -17
        }
      },
      "clarity": -10,
      "noiseReduction": 10,
      "grain": 8,
      "grainSize": 63
    },
    "tags": [
      "retro",
      "creative"
    ],
    "fadeOverlay": "rgba(32, 30, 34, 0.18)"
  }
];

export const SHUTTER_SPEEDS = [
  { value: "1/1000", seconds: 1 / 1000, label: "1/1000s" },
  { value: "1/500", seconds: 1 / 500, label: "1/500s" },
  { value: "1/250", seconds: 1 / 250, label: "1/250s" },
  { value: "1/125", seconds: 1 / 125, label: "1/125s" },
  { value: "1/60", seconds: 1 / 60, label: "1/60s" },
  { value: "1/30", seconds: 1 / 30, label: "1/30s" },
  { value: "1/15", seconds: 1 / 15, label: "1/15s" },
  { value: "1/4", seconds: 1 / 4, label: "1/4s" },
  { value: "1", seconds: 1, label: "1.0s" },
];

export const APERTURES = [1.4, 1.8, 2.8, 4.0, 5.6, 8.0, 11, 16];

export const ISO_VALUES = [50, 100, 200, 400, 800, 1600, 3200, 6400];

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
  mode: "auto",
  shutterSpeed: "1/125",
  aperture: 4.0,
  iso: 200,
  ev: 0,
  kelvin: 5500,
};

export const HSL_CHANNELS: {
  id: HslChannelId;
  label: string;
  hex: string;
  centerHue: number;
}[] = [
  { id: "red", label: "Đỏ", hex: "#ef4444", centerHue: 0 },
  { id: "orange", label: "Cam", hex: "#f97316", centerHue: 30 },
  { id: "yellow", label: "Vàng", hex: "#eab308", centerHue: 60 },
  { id: "green", label: "Lá", hex: "#22c55e", centerHue: 120 },
  { id: "aqua", label: "Ngọc", hex: "#06b6d4", centerHue: 180 },
  { id: "blue", label: "Lam", hex: "#3b82f6", centerHue: 225 },
  { id: "purple", label: "Tím", hex: "#a855f7", centerHue: 275 },
  { id: "magenta", label: "Hồng", hex: "#ec4899", centerHue: 320 },
];

/**
 * Tạo bản sao cấu hình mặc định (tất cả về 0) cho 8 dải màu HSL trong Lightroom.
 * @returns Đối tượng HslMixMap sạch với tất cả các kênh về 0
 * Created by: ntan - 06/12/2026
 */
export function createDefaultHslMix(): HslMixMap {
  return {
    red: { hue: 0, sat: 0, lum: 0 },
    orange: { hue: 0, sat: 0, lum: 0 },
    yellow: { hue: 0, sat: 0, lum: 0 },
    green: { hue: 0, sat: 0, lum: 0 },
    aqua: { hue: 0, sat: 0, lum: 0 },
    blue: { hue: 0, sat: 0, lum: 0 },
    purple: { hue: 0, sat: 0, lum: 0 },
    magenta: { hue: 0, sat: 0, lum: 0 },
  };
}

export const DEFAULT_COLOR_GRADING: ColorGrading = {
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  fade: 0,
  temperature: 0,
  tint: 0,
  vibrance: 0,
  saturation: 0,
  hsl: createDefaultHslMix(),
  shadowHue: 210,
  shadowSat: 0,
  highlightHue: 42,
  highlightSat: 0,
  colorBalance: 0,
  texture: 0,
  clarity: 0,
  dehaze: 0,
  sharpness: 0,
  noiseReduction: 0,
  vignette: 0,
  vignetteMidpoint: 50,
  grain: 0,
  grainSize: 25,
};

export const FRAME_SIZES: FrameSizeOption[] = [
  {
    id: "default",
    name: "Chuẩn theo bố cục",
    ratioLabel: "Mặc định",
    dimensionsLabel: "Tự động",
    width: 0,
    height: 0,
    category: "auto",
  },
  {
    id: "1:1",
    name: "Vuông Instagram",
    ratioLabel: "1:1",
    dimensionsLabel: "1080 × 1080",
    width: 1080,
    height: 1080,
    category: "social",
  },
  {
    id: "4:5",
    name: "Chân dung IG",
    ratioLabel: "4:5",
    dimensionsLabel: "1080 × 1350",
    width: 1080,
    height: 1350,
    category: "social",
  },
  {
    id: "9:16",
    name: "Story / Reels",
    ratioLabel: "9:16",
    dimensionsLabel: "1080 × 1920",
    width: 1080,
    height: 1920,
    category: "social",
  },
  {
    id: "3:4",
    name: "Chân dung 3:4",
    ratioLabel: "3:4",
    dimensionsLabel: "900 × 1200",
    width: 900,
    height: 1200,
    category: "print",
  },
  {
    id: "4:3",
    name: "Ngang cổ điển",
    ratioLabel: "4:3",
    dimensionsLabel: "1200 × 900",
    width: 1200,
    height: 900,
    category: "print",
  },
  {
    id: "2:3",
    name: "Khổ in 10×15cm",
    ratioLabel: "2:3",
    dimensionsLabel: "1000 × 1500",
    width: 1000,
    height: 1500,
    category: "print",
  },
  {
    id: "3:2",
    name: "In ngang 15×10cm",
    ratioLabel: "3:2",
    dimensionsLabel: "1500 × 1000",
    width: 1500,
    height: 1000,
    category: "print",
  },
  {
    id: "16:9",
    name: "Màn ảnh rộng",
    ratioLabel: "16:9",
    dimensionsLabel: "1600 × 900",
    width: 1600,
    height: 900,
    category: "cinema",
  },
];

export const LAYOUTS: FrameLayout[] = [
  {
    id: "polaroid",
    name: "Classic Polaroid",
    vietnameseName: "Polaroid Cổ Điển",
    description: "Một bức ảnh lớn với viền giấy trắng đặc trưng viết ghi chú ở dưới.",
    width: 600,
    height: 720,
    photoSlots: 1,
    aspectRatio: "1:1",
    hasBorder: true,
  },
  {
    id: "single",
    name: "Studio Full Frame",
    vietnameseName: "Khung Đơn Tinh Gọn",
    description: "Một bức ảnh lớn tràn khung viền mảnh, hợp mọi tỷ lệ in ấn và đăng mạng xã hội.",
    width: 900,
    height: 1125,
    photoSlots: 1,
    aspectRatio: "3:4",
    hasBorder: true,
  },
  {
    id: "filmstrip",
    name: "4-Strip Filmstrip",
    vietnameseName: "Dải Phim 4 Ô",
    description: "Dải phim 4 ảnh liên tiếp cùng viền đục lỗ phim retro.",
    width: 320,
    height: 1000,
    photoSlots: 4,
    aspectRatio: "4:3",
    hasBorder: true,
  },
  {
    id: "strip3",
    name: "3-Strip Classic",
    vietnameseName: "Dải Ảnh 3 Ô",
    description: "Bố cục 3 ảnh cân đối trên nền giấy ảnh cổ điển kèm chữ ký dưới chân.",
    width: 480,
    height: 1120,
    photoSlots: 3,
    aspectRatio: "4:3",
    hasBorder: true,
  },
  {
    id: "grid2x2",
    name: "2x2 Retro Grid",
    vietnameseName: "Khung Lưới 2x2",
    description: "Bố cục lưới gồm 4 bức ảnh cân xứng.",
    width: 600,
    height: 650,
    photoSlots: 4,
    aspectRatio: "1:1",
    hasBorder: true,
  },
  {
    id: "postcard",
    name: "Vintage Postcard",
    vietnameseName: "Bưu Thiếp Vintage",
    description: "Gồm 2 ảnh kèm tem bưu điện và dấu mộc gửi từ thế kỷ trước.",
    width: 800,
    height: 520,
    photoSlots: 2,
    aspectRatio: "3:4",
    hasBorder: true,
  },
];

export const FRAME_COLOR_PRESETS: FrameColorPreset[] = [
  { id: "auto", name: "Mặc định", color: "auto", swatch: "#FAF8F5" },
  { id: "ivory", name: "Trắng Kem", color: "#FAF8F5", swatch: "#FAF8F5" },
  { id: "cream", name: "Giấy Ngà", color: "#F2E6D0", swatch: "#F2E6D0" },
  { id: "butter", name: "Vàng Bơ", color: "#F6E2A2", swatch: "#F6E2A2" },
  { id: "blush", name: "Hồng Phấn", color: "#F6D6D8", swatch: "#F6D6D8" },
  { id: "sky", name: "Xanh Bầu Trời", color: "#D6EAFA", swatch: "#D6EAFA" },
  { id: "lavender", name: "Tím Lavender", color: "#E5DCF8", swatch: "#E5DCF8" },
  { id: "sage", name: "Xanh Bơ Nhạt", color: "#CFE0D1", swatch: "#CFE0D1" },
  { id: "charcoal", name: "Đen Nhám", color: "#171615", swatch: "#171615" },
  { id: "espresso", name: "Nâu Cà Phê", color: "#422E21", swatch: "#422E21" },
  { id: "matcha", name: "Xanh Rêu", color: "#2E4337", swatch: "#2E4337" },
  { id: "burgundy", name: "Đỏ Rượu Vang", color: "#5B1E26", swatch: "#5B1E26" },
  { id: "navy", name: "Xanh Đêm", color: "#1B2A41", swatch: "#1B2A41" },
];

export const FRAME_STYLE_PRESETS: FrameStylePreset[] = [
  {
    id: "classic",
    name: "Cổ điển",
    description: "Giấy ảnh mịn tối giản nguyên bản",
  },
  {
    id: "double-border",
    name: "Viền kép",
    description: "Khung viền đôi thanh lịch quanh mép",
  },
  {
    id: "film-margin",
    name: "Rìa phim 35mm",
    description: "Dải bìa đục lỗ cuộn phim 35mm & ký hiệu khung hình",
  },
  {
    id: "photo-corners",
    name: "Góc Album",
    description: "4 góc gài ảnh kiểu sổ lưu niệm cổ",
  },
  {
    id: "checkered",
    name: "Ca-rô Retro",
    description: "Họa tiết ca-rô Y2K chạy viền khung",
  },
  {
    id: "polka",
    name: "Chấm bi",
    description: "Họa tiết chấm bi nhẹ nhàng trên nền khung",
  },
  {
    id: "rounded-matte",
    name: "Bo góc mềm",
    description: "Ô ảnh bo tròn kèm bóng đổ nổi khối",
  },
];

export const DEFAULT_FRAME_APPEARANCE: FrameAppearance = {
  colorId: "auto",
  backgroundColor: "auto",
  style: "classic",
};
