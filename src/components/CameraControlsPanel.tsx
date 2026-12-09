import { useState } from "react";
import { Film, Sliders, RotateCcw, SunMedium, Check } from "lucide-react";
import {
  APERTURES,
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  FILTERS,
  ISO_VALUES,
  SHUTTER_SPEEDS,
} from "../data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FilterCategory,
} from "../types";
import { computeExposureStops, formatExposureStops, hasActiveColorGrading } from "../utils/optics";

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
type LightroomSubTab = "light" | "color" | "effects";
type ExposureField = "shutter" | "aperture" | "iso" | "ev" | "kelvin";

interface LightroomSliderConfig {
  key: keyof ColorGrading;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  trackGradient?: string;
}

const LR_SLIDERS_BY_TAB: Record<LightroomSubTab, LightroomSliderConfig[]> = {
  light: [
    { key: "exposure", label: "Phơi sáng (Exposure)", shortLabel: "Phơi sáng", min: -2, max: 2, step: 0.1, decimals: 1 },
    { key: "contrast", label: "Tương phản (Contrast)", shortLabel: "Tương phản", min: -100, max: 100, step: 1 },
    { key: "highlights", label: "Vùng sáng (Highlights)", shortLabel: "Vùng sáng", min: -100, max: 100, step: 1 },
    { key: "shadows", label: "Vùng tối (Shadows)", shortLabel: "Vùng tối", min: -100, max: 100, step: 1 },
    { key: "whites", label: "Điểm trắng (Whites)", shortLabel: "Điểm trắng", min: -100, max: 100, step: 1 },
    { key: "blacks", label: "Điểm đen (Blacks · Fade)", shortLabel: "Điểm đen", min: -100, max: 100, step: 1 },
  ],
  color: [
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
  ],
  effects: [
    { key: "sharpness", label: "Độ nét / Làm mịn (Sharpness)", shortLabel: "Độ nét", min: -100, max: 100, step: 1 },
    { key: "clarity", label: "Độ sắc khối (Clarity)", shortLabel: "Clarity", min: -100, max: 100, step: 1 },
    { key: "dehaze", label: "Khử sương mù (Dehaze)", shortLabel: "Dehaze", min: -100, max: 100, step: 1 },
    { key: "vignette", label: "Tối / Sáng 4 góc (Vignette)", shortLabel: "Vignette", min: -100, max: 100, step: 1 },
    { key: "grain", label: "Hạt phim (Film Grain)", shortLabel: "Hạt phim", min: 0, max: 100, step: 1 },
  ],
};

const CATEGORY_TABS: { id: "all" | FilterCategory; label: string }[] = [
  { id: "popular", label: "Phổ biến" },
  { id: "shared", label: "Preset Chia Sẻ" },
  { id: "vsco", label: "VSCO Film" },
  { id: "fuji", label: "Fujifilm" },
  { id: "retro", label: "Retro / Vintage" },
  { id: "warm", label: "Ấm áp" },
  { id: "cool", label: "Lạnh" },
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
  const [selectedLrKey, setSelectedLrKey] = useState<keyof ColorGrading>("exposure");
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
   * Cập nhật một thanh trượt chỉnh màu trong bảng Lightroom ColorGrading.
   * @param key Tên thông số Lightroom cần chỉnh
   * @param value Giá trị số mới của thanh trượt
   * Created by: ntan - 06/12/2026
   */
  const updateGrading = <K extends keyof ColorGrading>(key: K, value: number) => {
    onChangeColorGrading({
      ...colorGrading,
      [key]: value,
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
   * Khôi phục toàn bộ các thanh trượt chỉnh màu Lightroom về giá trị 0 mặc định.
   * Created by: ntan - 06/12/2026
   */
  const resetColorGrading = () => {
    onChangeColorGrading(DEFAULT_COLOR_GRADING);
  };

  /**
   * Chuyển nhóm thông số Lightroom và tự động chọn thanh trượt đầu tiên của nhóm đó trong chế độ cuộn ngang.
   * @param sub Nhóm Lightroom cần mở
   * Created by: ntan - 06/12/2026
   */
  const handleSelectLrSubTab = (sub: LightroomSubTab) => {
    setLrSubTab(sub);
    const list = LR_SLIDERS_BY_TAB[sub];
    if (list && list.length > 0) {
      setSelectedLrKey(list[0].key);
    }
  };

  /**
   * Định dạng giá trị hiển thị cho thanh trượt Lightroom (thêm dấu + với số dương).
   * @param val Giá trị số cần hiển thị
   * @param decimals Số chữ số thập phân
   * @returns Chuỗi giá trị đã định dạng
   * Created by: ntan - 06/12/2026
   */
  const formatLrVal = (val: number, decimals = 0) => {
    const fixed = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
    return val > 0 ? `+${fixed}` : fixed;
  };

  /**
   * Hiển thị một thanh trượt chỉnh màu Lightroom kèm nút đặt lại nhanh khi nhấp vào nhãn.
   * @param key Khóa thuộc tính trong ColorGrading
   * @param label Nhãn hiển thị tiếng Việt/Anh
   * @param min Giá trị nhỏ nhất
   * @param max Giá trị lớn nhất
   * @param step Bước nhảy thanh trượt
   * @param decimals Số chữ số thập phân khi hiển thị
   * @param trackGradient Dải màu nền tùy chọn cho thanh trượt
   * @returns Phần tử JSX của thanh trượt
   * Created by: ntan - 06/12/2026
   */
  const renderSlider = (
    key: keyof ColorGrading,
    label: string,
    min: number,
    max: number,
    step: number,
    decimals = 0,
    trackGradient?: string
  ) => {
    const val = colorGrading[key];
    return (
      <div key={key} className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => updateGrading(key, 0)}
            title="Nhấp để đưa về 0"
            className="text-zinc-300 hover:text-amber-300 transition text-left"
          >
            {label}
          </button>
          <span
            className={`font-mono tabular-nums ${
              val !== 0 ? "text-amber-400 font-semibold" : "text-zinc-500"
            }`}
          >
            {formatLrVal(val, decimals)}
          </span>
        </div>
        <div className="relative flex items-center">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={val}
            onChange={(e) => updateGrading(key, parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-amber-400"
            style={{
              background: trackGradient || "#332820",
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

  const currentLrSliders = LR_SLIDERS_BY_TAB[lrSubTab];
  const activeLrConfig =
    currentLrSliders.find((s) => s.key === selectedLrKey) || currentLrSliders[0];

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
              <div className="flex items-center gap-4">
                {(
                  [
                    { id: "light", label: "Ánh sáng" },
                    { id: "color", label: "Màu sắc" },
                    { id: "effects", label: "Chi tiết" },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleSelectLrSubTab(sub.id)}
                    className={`pb-1.5 text-[11px] font-sans transition whitespace-nowrap border-b-2 -mb-[1px] ${
                      lrSubTab === sub.id
                        ? "border-amber-400 text-amber-300 font-semibold"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {lrModified && (
                <button
                  type="button"
                  onClick={resetColorGrading}
                  className="pb-1.5 text-[11px] text-zinc-400 hover:text-amber-300 transition flex items-center gap-1 whitespace-nowrap"
                  title="Đặt lại tất cả thông số Lightroom"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#14100e] border border-[#3b3026] rounded-lg">
                {(
                  [
                    { id: "light", label: "Ánh sáng" },
                    { id: "color", label: "Màu sắc" },
                    { id: "effects", label: "Chi tiết" },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleSelectLrSubTab(sub.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-sans font-medium transition whitespace-nowrap ${
                      lrSubTab === sub.id
                        ? "bg-amber-600 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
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

          {horizontalLayout ? (
            <div className="space-y-1.5">
              {/* Circular Dial Strip (Apple Photos / Lightroom style) */}
              <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar py-0.5">
                {currentLrSliders.map((cfg) => {
                  const val = colorGrading[cfg.key];
                  const isActive = activeLrConfig.key === cfg.key;
                  const maxAbs = Math.max(Math.abs(cfg.min), Math.abs(cfg.max)) || 1;
                  const normRatio = Math.min(1, Math.abs(val) / maxAbs);
                  const circumference = 2 * Math.PI * 16;
                  const dashOffset = circumference * (1 - normRatio);
                  const ringColor = val < 0 ? "#38bdf8" : "#f59e0b";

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
                          {val !== 0 && (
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
                            val !== 0
                              ? val < 0
                                ? "text-sky-300 font-semibold"
                                : "text-amber-300 font-semibold"
                              : "text-zinc-400"
                          }`}
                        >
                          {formatLrVal(val, cfg.decimals || 0)}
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
                        colorGrading[activeLrConfig.key] !== 0
                          ? "text-amber-300 font-semibold"
                          : "text-zinc-500"
                      }`}
                    >
                      {formatLrVal(
                        colorGrading[activeLrConfig.key],
                        activeLrConfig.decimals || 0
                      )}
                    </span>
                    {colorGrading[activeLrConfig.key] !== 0 && (
                      <button
                        type="button"
                        onClick={() => updateGrading(activeLrConfig.key, 0)}
                        className="text-[10px] font-mono text-amber-400 hover:underline"
                      >
                        Về 0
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
              <div className="space-y-3 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5">
                {currentLrSliders.map((cfg) =>
                  renderSlider(
                    cfg.key,
                    cfg.label,
                    cfg.min,
                    cfg.max,
                    cfg.step,
                    cfg.decimals || 0,
                    cfg.trackGradient
                  )
                )}
              </div>

              <p className="text-[11px] text-zinc-500">
                Mẹo: Nhấp vào tên thông số bất kỳ để đưa nhanh về 0. Kéo Độ nét sang phải để tăng sắc nét, sang trái để làm mịn da dịu nhẹ.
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
