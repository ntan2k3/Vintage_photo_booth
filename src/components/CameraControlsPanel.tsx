import { useState } from "react";
import { Film, Sliders, RotateCcw, SunMedium, Check } from "lucide-react";
import {
  APERTURES,
  createDefaultHslMix,
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  FILTERS,
  HSL_CHANNELS,
  ISO_VALUES,
  SHUTTER_SPEEDS,
} from "../data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FilterCategory,
  HslChannelAdjustment,
  HslChannelId,
} from "../types";
import {
  computeExposureStops,
  formatExposureStops,
  hasActiveColorGrading,
  hasHslChanges,
} from "../utils/optics";

interface CameraControlsPanelProps {
  selectedFilter: FilmFilter;
  onSelectFilter: (filter: FilmFilter) => void;
  cameraSettings: CameraSettings;
  onChangeCameraSettings: (settings: CameraSettings) => void;
  colorGrading: ColorGrading;
  onChangeColorGrading: (grading: ColorGrading) => void;
  compact?: boolean;
  defaultTab?: ControlTab;
  controlledTab?: ControlTab;
  hideTopTabs?: boolean;
  horizontalLayout?: boolean;
  previewThumbSrc?: string;
}

type ControlTab = "presets" | "lightroom" | "exposure";
type LightroomSubTab = "light" | "color" | "hsl" | "grading" | "detail";
type NumericGradingKey = Exclude<keyof ColorGrading, "hsl">;
type HslMetric = keyof HslChannelAdjustment;
type ExposureField = "shutter" | "aperture" | "iso" | "ev" | "kelvin";

interface LightroomSliderConfig {
  key: NumericGradingKey;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  defaultValue?: number;
  unit?: string;
  trackGradient?: string;
}

const HUE_SPECTRUM_GRADIENT =
  "linear-gradient(90deg, #ef4444 0%, #f59e0b 14%, #eab308 24%, #22c55e 38%, #06b6d4 52%, #3b82f6 64%, #a855f7 78%, #ec4899 90%, #ef4444 100%)";

const LR_SUBTABS: { id: LightroomSubTab; label: string }[] = [
  { id: "light", label: "Ánh sáng" },
  { id: "color", label: "Màu sắc" },
  { id: "hsl", label: "HSL" },
  { id: "grading", label: "Phân màu" },
  { id: "detail", label: "Chi tiết" },
];

/**
 * Trả về danh sách thanh trượt Lightroom tương ứng với từng phân hệ (Ánh sáng, Màu sắc, Phân màu, Chi tiết).
 * @param sub Phân hệ Lightroom đang chọn
 * @param grading Thông số chỉnh màu hiện tại (để tạo dải gradient động cho Color Grading)
 * @returns Mảng cấu hình thanh trượt
 * Created by: ntan - 06/12/2026
 */
function getLrSlidersForTab(
  sub: Exclude<LightroomSubTab, "hsl">,
  grading: ColorGrading
): LightroomSliderConfig[] {
  switch (sub) {
    case "light":
      return [
        { key: "exposure", label: "Phơi sáng (Exposure)", shortLabel: "Phơi sáng", min: -2, max: 2, step: 0.1, decimals: 1 },
        { key: "contrast", label: "Tương phản (Contrast)", shortLabel: "Tương phản", min: -100, max: 100, step: 1 },
        { key: "highlights", label: "Vùng sáng (Highlights)", shortLabel: "Vùng sáng", min: -100, max: 100, step: 1 },
        { key: "shadows", label: "Vùng tối (Shadows)", shortLabel: "Vùng tối", min: -100, max: 100, step: 1 },
        { key: "whites", label: "Điểm trắng (Whites)", shortLabel: "Điểm trắng", min: -100, max: 100, step: 1 },
        { key: "blacks", label: "Điểm đen (Blacks)", shortLabel: "Điểm đen", min: -100, max: 100, step: 1 },
        { key: "fade", label: "Độ mờ phim (Matte Fade)", shortLabel: "Mờ phim", min: 0, max: 100, step: 1 },
      ];
    case "color":
      return [
        {
          key: "temperature",
          label: "Nhiệt độ màu (Temp)",
          shortLabel: "Nhiệt màu",
          min: -100,
          max: 100,
          step: 1,
          trackGradient: "linear-gradient(90deg, #3b82f6 0%, #52525b 50%, #f59e0b 100%)",
        },
        {
          key: "tint",
          label: "Sắc độ (Tint)",
          shortLabel: "Sắc độ",
          min: -100,
          max: 100,
          step: 1,
          trackGradient: "linear-gradient(90deg, #22c55e 0%, #52525b 50%, #ec4899 100%)",
        },
        { key: "vibrance", label: "Độ rực thông minh (Vibrance)", shortLabel: "Vibrance", min: -100, max: 100, step: 1 },
        { key: "saturation", label: "Bão hòa màu (Saturation)", shortLabel: "Bão hòa", min: -100, max: 100, step: 1 },
      ];
    case "grading":
      return [
        {
          key: "shadowHue",
          label: "Màu vùng tối (Shadows Hue)",
          shortLabel: "Màu tối",
          min: 0,
          max: 360,
          step: 1,
          defaultValue: 210,
          unit: "°",
          trackGradient: HUE_SPECTRUM_GRADIENT,
        },
        {
          key: "shadowSat",
          label: "Độ đậm vùng tối (Shadows Sat)",
          shortLabel: "Đậm tối",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 0,
          trackGradient: `linear-gradient(90deg, #3f342a 0%, hsl(${Math.round(grading.shadowHue)}, 85%, 52%) 100%)`,
        },
        {
          key: "highlightHue",
          label: "Màu vùng sáng (Highlights Hue)",
          shortLabel: "Màu sáng",
          min: 0,
          max: 360,
          step: 1,
          defaultValue: 42,
          unit: "°",
          trackGradient: HUE_SPECTRUM_GRADIENT,
        },
        {
          key: "highlightSat",
          label: "Độ đậm vùng sáng (Highlights Sat)",
          shortLabel: "Đậm sáng",
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 0,
          trackGradient: `linear-gradient(90deg, #3f342a 0%, hsl(${Math.round(grading.highlightHue)}, 85%, 58%) 100%)`,
        },
        {
          key: "colorBalance",
          label: "Cân bằng tối / sáng (Balance)",
          shortLabel: "Cân bằng",
          min: -100,
          max: 100,
          step: 1,
          defaultValue: 0,
        },
      ];
    case "detail":
      return [
        { key: "texture", label: "Kết cấu bề mặt (Texture)", shortLabel: "Texture", min: -100, max: 100, step: 1 },
        { key: "clarity", label: "Độ sắc khối (Clarity)", shortLabel: "Clarity", min: -100, max: 100, step: 1 },
        { key: "dehaze", label: "Khử sương mù (Dehaze)", shortLabel: "Dehaze", min: -100, max: 100, step: 1 },
        { key: "sharpness", label: "Độ nét / Làm mịn (Sharpness)", shortLabel: "Độ nét", min: -100, max: 100, step: 1 },
        { key: "noiseReduction", label: "Khử nhiễu mịn (Noise Reduction)", shortLabel: "Khử nhiễu", min: 0, max: 100, step: 1 },
        { key: "vignette", label: "Tối / Sáng 4 góc (Vignette)", shortLabel: "Vignette", min: -100, max: 100, step: 1 },
        { key: "vignetteMidpoint", label: "Điểm giữa viền tối (Midpoint)", shortLabel: "Midpoint", min: 0, max: 100, step: 1, defaultValue: 50 },
        { key: "grain", label: "Hạt phim (Film Grain)", shortLabel: "Hạt phim", min: 0, max: 100, step: 1 },
        { key: "grainSize", label: "Kích thước hạt (Grain Size)", shortLabel: "Cỡ hạt", min: 0, max: 100, step: 1, defaultValue: 25 },
      ];
  }
}

const CATEGORY_TABS: { id: "all" | FilterCategory; label: string }[] = [
  { id: "popular", label: "Phổ biến" },
  { id: "vsco", label: "VSCO Film" },
  { id: "retro", label: "RNI & Retro" },
  { id: "pretty", label: "Pretty & Wedding" },
  { id: "freepresets", label: "FreePresets" },
  { id: "fuji", label: "Fujifilm" },
  { id: "warm", label: "Ấm áp" },
  { id: "cool", label: "Lạnh / Pastel" },
  { id: "bw", label: "Đen trắng" },
  { id: "creative", label: "Sáng tạo" },
  { id: "all", label: "Tất cả" },
];

/**
 * Bảng điều khiển tổng hợp cho phép chọn preset màu phim, chỉnh màu kiểu Lightroom và chỉnh thông số máy ảnh.
 * @param props Các callback và trạng thái hiện tại của bộ lọc, máy ảnh và bảng màu
 * Created by: ntan - 06/12/2026
 */
export default function CameraControlsPanel({
  selectedFilter,
  onSelectFilter,
  cameraSettings,
  onChangeCameraSettings,
  colorGrading,
  onChangeColorGrading,
  compact = false,
  defaultTab = "presets",
  controlledTab,
  hideTopTabs = false,
  horizontalLayout = false,
  previewThumbSrc,
}: CameraControlsPanelProps) {
  const [internalTab, setInternalTab] = useState<ControlTab>(defaultTab);
  const activeTab = controlledTab ?? internalTab;
  const [filterCategory, setFilterCategory] = useState<"all" | FilterCategory>("popular");
  const [lrSubTab, setLrSubTab] = useState<LightroomSubTab>("light");
  const [selectedLrKey, setSelectedLrKey] = useState<NumericGradingKey>("exposure");
  const [selectedHslChannel, setSelectedHslChannel] = useState<HslChannelId>("red");
  const [selectedHslMetric, setSelectedHslMetric] = useState<HslMetric>("sat");
  const [selectedExposureField, setSelectedExposureField] = useState<ExposureField>("shutter");

  const visibleFilters =
    filterCategory === "all"
      ? FILTERS
      : filterCategory === "popular"
      ? FILTERS.filter((f) => f.popular)
      : FILTERS.filter((f) => f.category === filterCategory || f.tags?.includes(filterCategory));

  const exposureStops = computeExposureStops(cameraSettings);
  const meterPercent = Math.max(0, Math.min(100, ((exposureStops + 2.5) / 5) * 100));

  /**
   * Cập nhật một trường đơn lẻ trong cấu hình thông số máy ảnh hiện tại.
   * @param key Tên thuộc tính trong CameraSettings cần thay đổi
   * @param value Giá trị mới của thuộc tính
   * Created by: ntan - 06/12/2026
   */
  const updateSetting = <K extends keyof CameraSettings>(
    key: K,
    value: CameraSettings[K]
  ) => {
    onChangeCameraSettings({
      ...cameraSettings,
      [key]: value,
    });
  };

  /**
   * Cập nhật thông số phơi sáng và tự động chuyển máy ảnh sang chế độ Manual (M).
   * @param key Tên thuộc tính phơi sáng cần thay đổi
   * @param value Giá trị mới được chọn
   * Created by: ntan - 06/12/2026
   */
  const updateManualSetting = <K extends keyof CameraSettings>(
    key: K,
    value: CameraSettings[K]
  ) => {
    onChangeCameraSettings({
      ...cameraSettings,
      mode: "manual",
      [key]: value,
    });
  };

  /**
   * Cập nhật một thanh trượt số trong bảng Lightroom ColorGrading.
   * @param key Tên thông số Lightroom cần chỉnh
   * @param value Giá trị số mới của thanh trượt
   * Created by: ntan - 06/12/2026
   */
  const updateGrading = <K extends NumericGradingKey>(key: K, value: number) => {
    onChangeColorGrading({
      ...colorGrading,
      [key]: value,
    });
  };

  /**
   * Cập nhật giá trị Hue, Saturation hoặc Luminance cho một dải màu trong bảng HSL Mixer.
   * @param channelId Mã dải màu cần chỉnh (red..magenta)
   * @param metric Thuộc tính hue, sat hoặc lum
   * @param value Giá trị mới (-100..100)
   * Created by: ntan - 06/12/2026
   */
  const updateHslChannel = (
    channelId: HslChannelId,
    metric: HslMetric,
    value: number
  ) => {
    onChangeColorGrading({
      ...colorGrading,
      hsl: {
        ...colorGrading.hsl,
        [channelId]: {
          ...colorGrading.hsl[channelId],
          [metric]: value,
        },
      },
    });
  };

  /**
   * Đặt lại riêng một dải màu HSL (Hue/Sat/Lum) về 0.
   * @param channelId Mã dải màu cần đặt lại
   * Created by: ntan - 06/12/2026
   */
  const resetHslChannel = (channelId: HslChannelId) => {
    onChangeColorGrading({
      ...colorGrading,
      hsl: {
        ...colorGrading.hsl,
        [channelId]: { hue: 0, sat: 0, lum: 0 },
      },
    });
  };

  /**
   * Khôi phục toàn bộ thông số máy ảnh về cấu hình mặc định ban đầu.
   * Created by: ntan - 06/12/2026
   */
  const resetExposure = () => {
    onChangeCameraSettings(DEFAULT_CAMERA_SETTINGS);
  };

  /**
   * Khôi phục toàn bộ các thông số chỉnh màu Lightroom (bao gồm 8 dải HSL và Color Grading) về mặc định.
   * Created by: ntan - 06/12/2026
   */
  const resetColorGrading = () => {
    onChangeColorGrading({
      ...DEFAULT_COLOR_GRADING,
      hsl: createDefaultHslMix(),
    });
  };

  /**
   * Chuyển nhóm thông số Lightroom và tự động chọn thanh trượt đầu tiên của nhóm đó trong chế độ cuộn ngang.
   * @param sub Nhóm Lightroom cần mở
   * Created by: ntan - 06/12/2026
   */
  const handleSelectLrSubTab = (sub: LightroomSubTab) => {
    setLrSubTab(sub);
    if (sub !== "hsl") {
      const list = getLrSlidersForTab(sub, colorGrading);
      if (list.length > 0) {
        setSelectedLrKey(list[0].key);
      }
    }
  };

  /**
   * Kiểm tra xem một phân hệ Lightroom có chứa thông số đã thay đổi so với mặc định hay không.
   * @param sub Phân hệ Lightroom cần kiểm tra
   * @returns True nếu phân hệ đang có chỉnh sửa
   * Created by: ntan - 06/12/2026
   */
  const isLrSubTabDirty = (sub: LightroomSubTab): boolean => {
    if (sub === "hsl") {
      return hasHslChanges(colorGrading.hsl);
    }
    const list = getLrSlidersForTab(sub, colorGrading);
    return list.some((cfg) => colorGrading[cfg.key] !== (cfg.defaultValue ?? 0));
  };

  /**
   * Định dạng giá trị hiển thị cho thanh trượt Lightroom (thêm dấu + khi có khoảng âm-dương hoặc đơn vị độ °).
   * @param val Giá trị số cần hiển thị
   * @param decimals Số chữ số thập phân
   * @param unit Đơn vị kèm theo (nếu có)
   * @param showPlus Cờ hiển thị dấu + với số dương
   * @returns Chuỗi giá trị đã định dạng
   * Created by: ntan - 06/12/2026
   */
  const formatLrVal = (val: number, decimals = 0, unit = "", showPlus = true) => {
    const fixed = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
    const prefix = showPlus && val > 0 ? "+" : "";
    return `${prefix}${fixed}${unit}`;
  };

  /**
   * Hiển thị một thanh trượt chỉnh màu Lightroom kèm nút đặt lại nhanh khi nhấp vào nhãn.
   * @param cfg Cấu hình thanh trượt Lightroom
   * @returns Phần tử JSX của thanh trượt
   * Created by: ntan - 06/12/2026
   */
  const renderSlider = (cfg: LightroomSliderConfig) => {
    const val = colorGrading[cfg.key];
    const defVal = cfg.defaultValue ?? 0;
    const isDirty = val !== defVal;
    const showPlus = cfg.min < 0;
    return (
      <div key={cfg.key} className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => updateGrading(cfg.key, defVal)}
            title={`Nhấp để đưa về ${defVal}${cfg.unit || ""}`}
            className="text-zinc-300 hover:text-amber-300 transition text-left"
          >
            {cfg.label}
          </button>
          <span
            className={`font-mono tabular-nums ${
              isDirty ? "text-amber-400 font-semibold" : "text-zinc-500"
            }`}
          >
            {formatLrVal(val, cfg.decimals || 0, cfg.unit || "", showPlus)}
          </span>
        </div>
        <div className="relative flex items-center">
          <input
            type="range"
            min={cfg.min}
            max={cfg.max}
            step={cfg.step}
            value={val}
            onChange={(e) => updateGrading(cfg.key, parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-amber-400"
            style={{
              background: cfg.trackGradient || "#332820",
            }}
          />
        </div>
      </div>
    );
  };

  /**
   * Hiển thị thanh trượt thước đo chính xác (kiểu Lightroom Mobile / Apple Photos) với các vạch chia và dải màu chạy từ tâm 0.
   * @param value Giá trị hiện tại
   * @param min Giá trị nhỏ nhất
   * @param max Giá trị lớn nhất
   * @param step Bước nhảy
   * @param onChange Callback khi kéo thanh trượt
   * @param trackGradient Dải màu nền tùy chọn (nhiệt màu / sắc độ)
   * @returns Phần tử JSX thanh trượt thước đo
   * Created by: ntan - 06/12/2026
   */
  const renderPrecisionRuler = (
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (next: number) => void,
    trackGradient?: string
  ) => {
    const isBipolar = min < 0 && max > 0;
    const span = max - min || 1;
    const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
    const zeroPct = isBipolar ? ((0 - min) / span) * 100 : 0;
    const fillLeft = Math.min(pct, zeroPct);
    const fillWidth = Math.abs(pct - zeroPct);

    return (
      <div className="relative h-7 flex items-center select-none">
        {/* Tick ruler backdrop */}
        <div className="absolute inset-x-2.5 flex items-center justify-between pointer-events-none">
          {Array.from({ length: 17 }).map((_, idx) => {
            const isCenter = isBipolar && idx === 8;
            const isMajor = idx % 4 === 0;
            return (
              <span
                key={idx}
                className={`w-[1px] rounded-full ${
                  isCenter
                    ? "h-3.5 bg-amber-400/75"
                    : isMajor
                    ? "h-2.5 bg-zinc-500/60"
                    : "h-1.5 bg-zinc-700/60"
                }`}
              />
            );
          })}
        </div>

        {/* Base track */}
        <div
          className="absolute inset-x-2.5 h-1 rounded-full overflow-hidden pointer-events-none"
          style={{ background: trackGradient || "rgba(63, 52, 42, 0.75)" }}
        >
          {!trackGradient && (
            <div
              className={`absolute top-0 bottom-0 rounded-full ${
                value < 0 ? "bg-sky-400/85" : "bg-amber-400"
              }`}
              style={{
                left: `${fillLeft}%`,
                width: `${fillWidth}%`,
              }}
            />
          )}
        </div>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="editor-range-input relative z-10 w-full h-7"
        />
      </div>
    );
  };

  const lrModified = hasActiveColorGrading(colorGrading);

  const currentLrSliders =
    lrSubTab !== "hsl" ? getLrSlidersForTab(lrSubTab, colorGrading) : [];
  const activeLrConfig =
    currentLrSliders.find((s) => s.key === selectedLrKey) ||
    currentLrSliders[0] ||
    getLrSlidersForTab("light", colorGrading)[0];

  const activeHslMeta =
    HSL_CHANNELS.find((c) => c.id === selectedHslChannel) || HSL_CHANNELS[0];
  const activeHslAdj = colorGrading.hsl[selectedHslChannel];
  const hslChannelDirty =
    activeHslAdj.hue !== 0 || activeHslAdj.sat !== 0 || activeHslAdj.lum !== 0;

  const hslMetricConfig: Record<
    HslMetric,
    { label: string; shortLabel: string; gradient: string }
  > = {
    hue: {
      label: `Sắc độ màu ${activeHslMeta.label} (Hue)`,
      shortLabel: "Hue",
      gradient: `linear-gradient(90deg, hsl(${activeHslMeta.centerHue - 32}, 82%, 52%) 0%, ${activeHslMeta.hex} 50%, hsl(${activeHslMeta.centerHue + 32}, 82%, 52%) 100%)`,
    },
    sat: {
      label: `Bão hòa màu ${activeHslMeta.label} (Sat)`,
      shortLabel: "Sat",
      gradient: `linear-gradient(90deg, #52525b 0%, ${activeHslMeta.hex} 100%)`,
    },
    lum: {
      label: `Độ sáng màu ${activeHslMeta.label} (Lum)`,
      shortLabel: "Lum",
      gradient: `linear-gradient(90deg, #18181b 0%, ${activeHslMeta.hex} 50%, #f4f4f5 100%)`,
    },
  };

  return (
    <div className="w-full flex flex-col">
      {/* Segmented Control Tabs */}
      {!hideTopTabs && (
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#14100e] border border-[#3b3026] rounded-xl mb-4">
          <button
            type="button"
            onClick={() => setInternalTab("presets")}
            className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === "presets"
                ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span>Preset</span>
          </button>
          <button
            type="button"
            onClick={() => setInternalTab("lightroom")}
            className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === "lightroom"
                ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <SunMedium className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span>Lightroom</span>
            {lrModified && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setInternalTab("exposure")}
            className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === "exposure"
                ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span>Máy ảnh</span>
          </button>
        </div>
      )}

      {/* TAB 1: POPULAR FILM PRESETS */}
      {activeTab === "presets" && (
        <div className={horizontalLayout ? "space-y-2" : "space-y-3"}>
          {horizontalLayout ? (
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-[#2c231c]">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCategory(cat.id)}
                  className={`pb-1.5 text-[11px] font-sans transition whitespace-nowrap shrink-0 border-b-2 -mb-[1px] ${
                    filterCategory === cat.id
                      ? "border-amber-400 text-amber-300 font-semibold"
                      : "border-transparent text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-sans font-medium transition whitespace-nowrap shrink-0 ${
                    filterCategory === cat.id
                      ? "bg-amber-600 text-white"
                      : "bg-[#161210] text-zinc-400 hover:text-zinc-200 border border-[#3b3026]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          {horizontalLayout ? (
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar py-0.5 snap-x">
              {visibleFilters.map((filter) => {
                const isSelected = selectedFilter.id === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onSelectFilter(filter)}
                    className={`w-[74px] shrink-0 snap-start rounded-xl overflow-hidden border text-left transition flex flex-col relative ${
                      isSelected
                        ? "border-amber-400 ring-1 ring-amber-400/50 bg-[#231a14]"
                        : "border-[#32271f] bg-[#14100d] opacity-85 hover:opacity-100"
                    }`}
                  >
                    <div className="w-full h-[54px] relative overflow-hidden bg-[#1a1512]">
                      {previewThumbSrc ? (
                        <img
                          src={previewThumbSrc}
                          alt={filter.vietnameseName}
                          className="w-full h-full object-cover"
                          style={{ filter: filter.cssFilter }}
                        />
                      ) : (
                        <div
                          className="w-full h-full"
                          style={{
                            background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`,
                          }}
                        />
                      )}
                      <span
                        className="absolute bottom-1 left-1 w-2.5 h-2.5 rounded-full border border-white/50 shadow"
                        style={{
                          background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`,
                        }}
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-500 text-black flex items-center justify-center shadow">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="px-1 py-1 bg-[#120e0b] text-center">
                      <p
                        className={`text-[10px] truncate leading-tight ${
                          isSelected ? "text-amber-300 font-semibold" : "text-zinc-300"
                        }`}
                      >
                        {filter.vietnameseName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className={`grid gap-2 ${
                compact
                  ? "grid-cols-2 max-h-64 overflow-y-auto pr-1"
                  : "grid-cols-2 max-h-[330px] overflow-y-auto pr-1"
              }`}
            >
              {visibleFilters.map((filter) => {
                const isSelected = selectedFilter.id === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onSelectFilter(filter)}
                    className={`min-h-[52px] p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      isSelected
                        ? "border-amber-500 bg-amber-500/12 text-[#fcf9f2]"
                        : "border-[#3b3026] hover:border-[#634e3e] bg-[#161210] text-zinc-300"
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg border border-white/15 shrink-0 shadow-inner"
                      style={{
                        background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate leading-tight">
                        {filter.vietnameseName}
                      </p>
                      <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {filter.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {horizontalLayout ? (
            <p className="text-[11px] text-zinc-400 truncate">
              <span className="text-amber-300 font-medium">{selectedFilter.vietnameseName}</span>
              <span className="mx-1.5 text-zinc-600">·</span>
              <span>{selectedFilter.description}</span>
            </p>
          ) : (
            <div className="pt-1.5 border-t border-[#3b3026]/80 space-y-1">
              <p className="text-xs text-zinc-400 leading-relaxed">
                <span className="text-amber-400 font-medium">{selectedFilter.vietnameseName}:</span>{" "}
                {selectedFilter.description}
              </p>
              <p className="text-[11px] text-zinc-500">
                Chọn preset sẽ tự động điều chỉnh các thanh thông số trong tab{" "}
                <span className="text-amber-400/90">Lightroom</span> tương ứng để bạn tùy biến tiếp.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIGHTROOM COLOR GRADING */}
      {activeTab === "lightroom" && (
        <div className={horizontalLayout ? "space-y-2" : "space-y-4"}>
          {horizontalLayout ? (
            <div className="flex items-center justify-between gap-2 border-b border-[#2c231c]">
              <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar">
                {LR_SUBTABS.map((sub) => {
                  const subDirty = isLrSubTabDirty(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSelectLrSubTab(sub.id)}
                      className={`pb-1.5 text-[11px] font-sans transition whitespace-nowrap shrink-0 border-b-2 -mb-[1px] flex items-center gap-1 ${
                        lrSubTab === sub.id
                          ? "border-amber-400 text-amber-300 font-semibold"
                          : "border-transparent text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {subDirty && (
                        <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {lrModified && (
                <button
                  type="button"
                  onClick={resetColorGrading}
                  className="pb-1.5 text-[11px] text-zinc-400 hover:text-amber-300 transition flex items-center gap-1 whitespace-nowrap shrink-0"
                  title="Đặt lại tất cả thông số Lightroom"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 p-1 bg-[#14100e] border border-[#3b3026] rounded-lg overflow-x-auto">
                {LR_SUBTABS.map((sub) => {
                  const subDirty = isLrSubTabDirty(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSelectLrSubTab(sub.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-sans font-medium transition whitespace-nowrap flex items-center gap-1.5 ${
                        lrSubTab === sub.id
                          ? "bg-amber-600 text-white"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <span>{sub.label}</span>
                      {subDirty && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            lrSubTab === sub.id ? "bg-white" : "bg-amber-400"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {lrModified && (
                <button
                  type="button"
                  onClick={resetColorGrading}
                  className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-amber-300 transition flex items-center gap-1 whitespace-nowrap"
                  title="Đặt lại tất cả thông số Lightroom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          )}

          {lrSubTab === "hsl" ? (
            horizontalLayout ? (
              <div className="space-y-1.5">
                {/* 8 Color Band Swatches (Mobile Horizontal) */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  {HSL_CHANNELS.map((ch) => {
                    const adj = colorGrading.hsl[ch.id];
                    const dirty = adj.hue !== 0 || adj.sat !== 0 || adj.lum !== 0;
                    const isSelected = selectedHslChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setSelectedHslChannel(ch.id)}
                        className={`shrink-0 flex flex-col items-center gap-1 px-1.5 py-1 rounded-xl border transition min-w-[42px] ${
                          isSelected
                            ? "border-amber-400 bg-amber-500/15"
                            : "border-transparent bg-[#181310]"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full border shadow-inner relative ${
                            isSelected ? "border-white scale-105" : "border-white/25"
                          }`}
                          style={{ backgroundColor: ch.hex }}
                        >
                          {dirty && (
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border border-[#120e0b]" />
                          )}
                        </span>
                        <span
                          className={`text-[10px] leading-none ${
                            isSelected ? "text-amber-300 font-semibold" : "text-zinc-400"
                          }`}
                        >
                          {ch.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Metric Chips (Hue / Sat / Lum) + Active Precision Ruler */}
                <div className="pt-0.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div className="flex items-center gap-1.5">
                      {(["hue", "sat", "lum"] as HslMetric[]).map((m) => {
                        const val = activeHslAdj[m];
                        const isActive = selectedHslMetric === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setSelectedHslMetric(m)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono border transition flex items-center gap-1 ${
                              isActive
                                ? "border-amber-400 bg-amber-500/15 text-amber-300 font-semibold"
                                : "border-[#2f251e] bg-[#14100d] text-zinc-400"
                            }`}
                          >
                            <span>{hslMetricConfig[m].shortLabel}</span>
                            <span className={val !== 0 ? "text-amber-300" : "text-zinc-500"}>
                              {formatLrVal(val, 0)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {hslChannelDirty && (
                      <button
                        type="button"
                        onClick={() => resetHslChannel(selectedHslChannel)}
                        className="text-[10px] font-mono text-amber-400 hover:underline shrink-0"
                      >
                        Đặt lại {activeHslMeta.label}
                      </button>
                    )}
                  </div>

                  {renderPrecisionRuler(
                    activeHslAdj[selectedHslMetric],
                    -100,
                    100,
                    1,
                    (next) => updateHslChannel(selectedHslChannel, selectedHslMetric, next),
                    hslMetricConfig[selectedHslMetric].gradient
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3.5 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5">
                  <div className="grid grid-cols-8 gap-1.5">
                    {HSL_CHANNELS.map((ch) => {
                      const adj = colorGrading.hsl[ch.id];
                      const dirty = adj.hue !== 0 || adj.sat !== 0 || adj.lum !== 0;
                      const isSelected = selectedHslChannel === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSelectedHslChannel(ch.id)}
                          className={`flex flex-col items-center gap-1 py-1.5 rounded-lg border transition ${
                            isSelected
                              ? "border-amber-400 bg-amber-500/15"
                              : "border-[#2a211b] bg-[#120e0b] hover:border-[#4b3b2f]"
                          }`}
                          title={`Chỉnh dải màu ${ch.label}`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-white/25 relative"
                            style={{ backgroundColor: ch.hex }}
                          >
                            {dirty && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border border-[#120e0b]" />
                            )}
                          </span>
                          <span
                            className={`text-[10px] ${
                              isSelected ? "text-amber-300 font-semibold" : "text-zinc-400"
                            }`}
                          >
                            {ch.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#2d241e] pt-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                      <span
                        className="w-3 h-3 rounded-full border border-white/30"
                        style={{ backgroundColor: activeHslMeta.hex }}
                      />
                      <span>Dải màu {activeHslMeta.label}</span>
                    </div>
                    {hslChannelDirty && (
                      <button
                        type="button"
                        onClick={() => resetHslChannel(selectedHslChannel)}
                        className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Đặt lại {activeHslMeta.label}</span>
                      </button>
                    )}
                  </div>

                  {(["hue", "sat", "lum"] as HslMetric[]).map((m) => {
                    const val = activeHslAdj[m];
                    return (
                      <div key={m} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={() => updateHslChannel(selectedHslChannel, m, 0)}
                            title="Nhấp để đưa về 0"
                            className="text-zinc-300 hover:text-amber-300 transition text-left"
                          >
                            {hslMetricConfig[m].label}
                          </button>
                          <span
                            className={`font-mono tabular-nums ${
                              val !== 0 ? "text-amber-400 font-semibold" : "text-zinc-500"
                            }`}
                          >
                            {formatLrVal(val, 0)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-100}
                          max={100}
                          step={1}
                          value={val}
                          onChange={(e) =>
                            updateHslChannel(
                              selectedHslChannel,
                              m,
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-amber-400"
                          style={{ background: hslMetricConfig[m].gradient }}
                        />
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-zinc-500">
                  Mẹo HSL: Chọn từng dải màu (như Cam cho tone da, Lá cho cây xanh, Lam cho bầu trời) để đổi sắc thái, rực màu hoặc độ sáng riêng biệt.
                </p>
              </>
            )
          ) : horizontalLayout ? (
            <div className="space-y-1.5">
              {/* Circular Dial Strip (Apple Photos / Lightroom style) */}
              <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar py-0.5">
                {currentLrSliders.map((cfg) => {
                  const val = colorGrading[cfg.key];
                  const defVal = cfg.defaultValue ?? 0;
                  const isDirty = val !== defVal;
                  const isActive = activeLrConfig.key === cfg.key;
                  const normRatio =
                    defVal === 0
                      ? Math.min(1, Math.abs(val) / (Math.max(Math.abs(cfg.min), Math.abs(cfg.max)) || 1))
                      : Math.min(1, (val - cfg.min) / (cfg.max - cfg.min || 1));
                  const circumference = 2 * Math.PI * 16;
                  const dashOffset = circumference * (1 - normRatio);
                  const ringColor =
                    cfg.key === "shadowHue"
                      ? `hsl(${Math.round(colorGrading.shadowHue)}, 85%, 56%)`
                      : cfg.key === "highlightHue"
                      ? `hsl(${Math.round(colorGrading.highlightHue)}, 85%, 60%)`
                      : val < defVal
                      ? "#38bdf8"
                      : "#f59e0b";

                  return (
                    <button
                      key={cfg.key}
                      type="button"
                      onClick={() => setSelectedLrKey(cfg.key)}
                      className="shrink-0 flex flex-col items-center gap-1 min-w-[54px] group"
                    >
                      <div
                        className={`relative w-10 h-10 rounded-full flex items-center justify-center transition ${
                          isActive
                            ? "bg-amber-500/15 ring-2 ring-amber-400/70"
                            : "bg-[#1a1512]"
                        }`}
                      >
                        <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
                          <circle
                            cx="20"
                            cy="20"
                            r="16"
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="2.5"
                          />
                          {(isDirty || cfg.key === "shadowHue" || cfg.key === "highlightHue") && (
                            <circle
                              cx="20"
                              cy="20"
                              r="16"
                              fill="none"
                              stroke={ringColor}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={dashOffset}
                            />
                          )}
                        </svg>
                        <span
                          className={`absolute text-[10px] font-mono tabular-nums ${
                            isDirty
                              ? val < defVal
                                ? "text-sky-300 font-semibold"
                                : "text-amber-300 font-semibold"
                              : "text-zinc-400"
                          }`}
                        >
                          {formatLrVal(val, cfg.decimals || 0, cfg.unit || "", cfg.min < 0)}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-sans leading-tight truncate max-w-[60px] ${
                          isActive ? "text-amber-300 font-semibold" : "text-zinc-400"
                        }`}
                      >
                        {cfg.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Precision Ruler Slider */}
              <div className="pt-0.5">
                <div className="flex items-center justify-between text-[11px] px-1 mb-0.5">
                  <span className="text-zinc-300 font-medium truncate">
                    {activeLrConfig.label}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono tabular-nums ${
                        colorGrading[activeLrConfig.key] !== (activeLrConfig.defaultValue ?? 0)
                          ? "text-amber-300 font-semibold"
                          : "text-zinc-500"
                      }`}
                    >
                      {formatLrVal(
                        colorGrading[activeLrConfig.key],
                        activeLrConfig.decimals || 0,
                        activeLrConfig.unit || "",
                        activeLrConfig.min < 0
                      )}
                    </span>
                    {colorGrading[activeLrConfig.key] !== (activeLrConfig.defaultValue ?? 0) && (
                      <button
                        type="button"
                        onClick={() =>
                          updateGrading(activeLrConfig.key, activeLrConfig.defaultValue ?? 0)
                        }
                        className="text-[10px] font-mono text-amber-400 hover:underline"
                      >
                        Mặc định
                      </button>
                    )}
                  </div>
                </div>
                {renderPrecisionRuler(
                  colorGrading[activeLrConfig.key],
                  activeLrConfig.min,
                  activeLrConfig.max,
                  activeLrConfig.step,
                  (next) => updateGrading(activeLrConfig.key, next),
                  activeLrConfig.trackGradient
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5 max-h-[380px] overflow-y-auto pr-2">
                {lrSubTab === "grading" && (
                  <div className="flex items-center justify-between gap-2 pb-2 mb-1 border-b border-[#2d241e] text-[11px]">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{
                          backgroundColor:
                            colorGrading.shadowSat > 0
                              ? `hsl(${Math.round(colorGrading.shadowHue)}, ${Math.min(90, 25 + colorGrading.shadowSat * 0.7)}%, 44%)`
                              : "#2a2420",
                        }}
                      />
                      <span className="text-zinc-300">
                        Vùng tối:{" "}
                        <span className="font-mono text-zinc-400">
                          {Math.round(colorGrading.shadowHue)}° ({Math.round(colorGrading.shadowSat)}%)
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{
                          backgroundColor:
                            colorGrading.highlightSat > 0
                              ? `hsl(${Math.round(colorGrading.highlightHue)}, ${Math.min(90, 25 + colorGrading.highlightSat * 0.7)}%, 62%)`
                              : "#403730",
                        }}
                      />
                      <span className="text-zinc-300">
                        Vùng sáng:{" "}
                        <span className="font-mono text-zinc-400">
                          {Math.round(colorGrading.highlightHue)}° ({Math.round(colorGrading.highlightSat)}%)
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {currentLrSliders.map((cfg) => renderSlider(cfg))}
              </div>

              <p className="text-[11px] text-zinc-500">
                {lrSubTab === "grading"
                  ? "Mẹo Phân màu: Kéo Độ đậm vùng tối/sáng lên trước (ví dụ tối xanh Teal 205°, sáng cam 38°) để tạo màu điện ảnh."
                  : lrSubTab === "detail"
                  ? "Mẹo Chi tiết: Kéo Texture hoặc Độ nét sang trái để làm mịn da dịu nhẹ; chỉnh Midpoint & Cỡ hạt để tạo chất phim thật."
                  : "Mẹo: Nhấp vào tên thông số bất kỳ để đưa nhanh về giá trị chuẩn ban đầu."}
              </p>
            </>
          )}
        </div>
      )}

      {/* TAB 3: MANUAL EXPOSURE & CAMERA DIALS */}
      {activeTab === "exposure" && (
        <div className={horizontalLayout ? "space-y-2" : "space-y-4"}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-0.5 bg-[#120e0b] border border-[#32271f] rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => updateSetting("mode", "auto")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                  cameraSettings.mode === "auto"
                    ? "bg-amber-600 text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                AUTO
              </button>
              <button
                type="button"
                onClick={() => updateSetting("mode", "manual")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                  cameraSettings.mode === "manual"
                    ? "bg-amber-600 text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                MANUAL
              </button>
            </div>

            {horizontalLayout && (
              <div className="flex-1 min-w-0 flex items-center gap-2 px-1">
                <div className="relative flex-1 h-1.5 bg-[#120e0b] rounded-full overflow-hidden">
                  <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-500 -translate-x-1/2" />
                  <div
                    className="absolute top-0 bottom-0 w-2 h-2 -mt-[1px] bg-amber-400 rounded-full transition-all duration-150 -translate-x-1/2"
                    style={{ left: `${meterPercent}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-amber-400 tabular-nums shrink-0">
                  {formatExposureStops(exposureStops)}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={resetExposure}
              className="px-2 py-1 text-[11px] text-zinc-400 hover:text-amber-300 transition flex items-center gap-1 shrink-0"
              title="Đặt lại thông số chuẩn"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Đặt lại</span>
            </button>
          </div>

          {horizontalLayout ? (
            <div className="space-y-2">
              {/* Horizontal scrolling camera LCD parameter chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    {
                      id: "shutter",
                      label: "Màn trập",
                      val:
                        cameraSettings.mode === "auto"
                          ? "Auto"
                          : `${cameraSettings.shutterSpeed}s`,
                    },
                    {
                      id: "aperture",
                      label: "Khẩu độ",
                      val:
                        cameraSettings.mode === "auto"
                          ? "Auto"
                          : `f/${cameraSettings.aperture.toFixed(1)}`,
                    },
                    {
                      id: "iso",
                      label: "ISO",
                      val:
                        cameraSettings.mode === "auto"
                          ? "Auto"
                          : `${cameraSettings.iso}`,
                    },
                    {
                      id: "ev",
                      label: "Bù sáng",
                      val:
                        cameraSettings.ev > 0
                          ? `+${cameraSettings.ev.toFixed(1)}`
                          : cameraSettings.ev.toFixed(1),
                    },
                    {
                      id: "kelvin",
                      label: "WB",
                      val: `${cameraSettings.kelvin}K`,
                    },
                  ] as const
                ).map((field) => {
                  const isActive = selectedExposureField === field.id;
                  return (
                    <button
                      key={field.id}
                      type="button"
                      onClick={() => setSelectedExposureField(field.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-left transition whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        isActive
                          ? "border-amber-400 bg-amber-500/15 text-[#fcf9f2]"
                          : "border-[#2f251e] bg-[#14100d] text-zinc-300"
                      }`}
                    >
                      <span className="text-[11px] font-sans font-medium">{field.label}</span>
                      <span className="text-[11px] font-mono text-amber-400 tabular-nums font-semibold">
                        {field.val}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Camera Dial / Horizontal Control */}
              {selectedExposureField === "shutter" && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {SHUTTER_SPEEDS.map((s) => {
                    const active =
                      cameraSettings.mode === "manual" &&
                      cameraSettings.shutterSpeed === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => updateManualSetting("shutterSpeed", s.value)}
                        className={`px-3 py-2 rounded-lg text-xs font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-400 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#2f251e] bg-[#14100d] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedExposureField === "aperture" && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {APERTURES.map((ap) => {
                    const active =
                      cameraSettings.mode === "manual" && cameraSettings.aperture === ap;
                    return (
                      <button
                        key={ap}
                        type="button"
                        onClick={() => updateManualSetting("aperture", ap)}
                        className={`px-3 py-2 rounded-lg text-xs font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-400 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#2f251e] bg-[#14100d] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        f/{ap}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedExposureField === "iso" && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {ISO_VALUES.map((isoVal) => {
                    const active =
                      cameraSettings.mode === "manual" && cameraSettings.iso === isoVal;
                    return (
                      <button
                        key={isoVal}
                        type="button"
                        onClick={() => updateManualSetting("iso", isoVal)}
                        className={`px-3 py-2 rounded-lg text-xs font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-400 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#2f251e] bg-[#14100d] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        ISO {isoVal}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedExposureField === "ev" && (
                <div className="pt-0.5">
                  <div className="flex items-center justify-between text-[11px] px-1 mb-0.5">
                    <span className="text-zinc-300 font-medium">Bù sáng (EV)</span>
                    <span className="font-mono text-amber-300 tabular-nums font-semibold">
                      {cameraSettings.ev > 0
                        ? `+${cameraSettings.ev.toFixed(1)}`
                        : cameraSettings.ev.toFixed(1)}{" "}
                      EV
                    </span>
                  </div>
                  {renderPrecisionRuler(
                    cameraSettings.ev,
                    -2,
                    2,
                    0.5,
                    (next) => updateSetting("ev", next)
                  )}
                </div>
              )}

              {selectedExposureField === "kelvin" && (
                <div className="pt-0.5">
                  <div className="flex items-center justify-between text-[11px] px-1 mb-0.5">
                    <span className="text-zinc-300 font-medium">Nhiệt màu (WB)</span>
                    <span className="font-mono text-amber-300 tabular-nums font-semibold">
                      {cameraSettings.kelvin}K
                    </span>
                  </div>
                  {renderPrecisionRuler(
                    cameraSettings.kelvin,
                    3200,
                    7500,
                    100,
                    (next) => updateSetting("kelvin", Math.round(next)),
                    "linear-gradient(90deg, #60a5fa 0%, #e4e4e7 50%, #f59e0b 100%)"
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="bg-[#14100e] border border-[#3b3026] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">Đo sáng (Light Meter)</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      Math.abs(exposureStops) > 1.6 ? "text-amber-400" : "text-[#f4ebd0]"
                    }`}
                  >
                    {formatExposureStops(exposureStops)}
                  </span>
                </div>
                <div className="relative h-2 bg-[#231d19] rounded-full overflow-hidden">
                  <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-500 -translate-x-1/2" />
                  <div
                    className="absolute top-0 bottom-0 w-2.5 h-2.5 -mt-[1px] bg-amber-400 rounded-full shadow transition-all duration-150 -translate-x-1/2"
                    style={{ left: `${meterPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-zinc-500 tabular-nums">
                  <span>-2.5</span>
                  <span>-1</span>
                  <span>0</span>
                  <span>+1</span>
                  <span>+2.5</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Tốc độ màn trập (Shutter)</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    {cameraSettings.mode === "auto" ? "Auto" : `${cameraSettings.shutterSpeed}s`}
                  </span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {SHUTTER_SPEEDS.map((s) => {
                    const active =
                      cameraSettings.mode === "manual" &&
                      cameraSettings.shutterSpeed === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => updateManualSetting("shutterSpeed", s.value)}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-500 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#3b3026] bg-[#161210] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Khẩu độ (Aperture)</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    {cameraSettings.mode === "auto"
                      ? "Auto"
                      : `f/${cameraSettings.aperture.toFixed(1)}`}
                  </span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {APERTURES.map((ap) => {
                    const active =
                      cameraSettings.mode === "manual" && cameraSettings.aperture === ap;
                    return (
                      <button
                        key={ap}
                        type="button"
                        onClick={() => updateManualSetting("aperture", ap)}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-500 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#3b3026] bg-[#161210] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        f/{ap}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Độ nhạy sáng (ISO · Hạt phim)</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    {cameraSettings.mode === "auto" ? "Auto" : `ISO ${cameraSettings.iso}`}
                  </span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {ISO_VALUES.map((isoVal) => {
                    const active =
                      cameraSettings.mode === "manual" && cameraSettings.iso === isoVal;
                    return (
                      <button
                        key={isoVal}
                        type="button"
                        onClick={() => updateManualSetting("iso", isoVal)}
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                          active
                            ? "border-amber-500 bg-amber-500/20 text-amber-300 font-semibold"
                            : "border-[#3b3026] bg-[#161210] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {isoVal}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#3b3026]/80">
                <label className="space-y-1.5 block">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">Bù sáng (EV)</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {cameraSettings.ev > 0
                        ? `+${cameraSettings.ev.toFixed(1)}`
                        : cameraSettings.ev.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.5}
                    value={cameraSettings.ev}
                    onChange={(e) => updateSetting("ev", parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">Nhiệt màu (WB)</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {cameraSettings.kelvin}K
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3200}
                    max={7500}
                    step={100}
                    value={cameraSettings.kelvin}
                    onChange={(e) => updateSetting("kelvin", parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </label>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
