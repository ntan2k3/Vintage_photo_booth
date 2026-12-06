import { useState } from "react";
import { Aperture, Film, Sliders, RotateCcw, SunMedium } from "lucide-react";
import {
  APERTURES,
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  FILTERS,
  ISO_VALUES,
  LENSES,
  SHUTTER_SPEEDS,
} from "../data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FilterCategory,
  LensPreset,
} from "../types";
import { computeExposureStops, formatExposureStops, hasActiveColorGrading } from "../utils/optics";

interface CameraControlsPanelProps {
  selectedFilter: FilmFilter;
  onSelectFilter: (filter: FilmFilter) => void;
  selectedLens: LensPreset;
  onSelectLens: (lens: LensPreset) => void;
  cameraSettings: CameraSettings;
  onChangeCameraSettings: (settings: CameraSettings) => void;
  colorGrading: ColorGrading;
  onChangeColorGrading: (grading: ColorGrading) => void;
  compact?: boolean;
  defaultTab?: ControlTab;
}

type ControlTab = "presets" | "lightroom" | "lens" | "exposure";
type LightroomSubTab = "light" | "color" | "effects";

const CATEGORY_TABS: { id: "all" | FilterCategory; label: string }[] = [
  { id: "popular", label: "Phổ biến" },
  { id: "fuji", label: "Fujifilm" },
  { id: "retro", label: "Retro / Vintage" },
  { id: "warm", label: "Ấm áp" },
  { id: "cool", label: "Lạnh" },
  { id: "bw", label: "Đen trắng" },
  { id: "creative", label: "Sáng tạo" },
  { id: "all", label: "Tất cả" },
];

/**
 * Bảng điều khiển tổng hợp cho phép chọn preset màu phim, chỉnh màu kiểu Lightroom, chọn ống kính và chỉnh thông số máy ảnh.
 * @param props Các callback và trạng thái hiện tại của bộ lọc, ống kính, máy ảnh và bảng màu
 * Created by: ntan - 06/12/2026
 */
export default function CameraControlsPanel({
  selectedFilter,
  onSelectFilter,
  selectedLens,
  onSelectLens,
  cameraSettings,
  onChangeCameraSettings,
  colorGrading,
  onChangeColorGrading,
  compact = false,
  defaultTab = "presets",
}: CameraControlsPanelProps) {
  const [activeTab, setActiveTab] = useState<ControlTab>(defaultTab);
  const [filterCategory, setFilterCategory] = useState<"all" | FilterCategory>("popular");
  const [lrSubTab, setLrSubTab] = useState<LightroomSubTab>("light");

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

  const lrModified = hasActiveColorGrading(colorGrading);

  return (
    <div className="w-full flex flex-col">
      {/* Segmented Control Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-[#14100e] border border-[#3b3026] rounded-xl mb-4">
        <button
          type="button"
          onClick={() => setActiveTab("presets")}
          className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1 whitespace-nowrap ${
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
          onClick={() => setActiveTab("lightroom")}
          className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1 whitespace-nowrap ${
            activeTab === "lightroom"
              ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <SunMedium className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span>Lightroom</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("lens")}
          className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1 whitespace-nowrap ${
            activeTab === "lens"
              ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Aperture className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span>Lens</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("exposure")}
          className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-space-grotesk font-semibold transition flex items-center justify-center gap-1 whitespace-nowrap ${
            activeTab === "exposure"
              ? "bg-[#3d3025] text-[#f4ebd0] shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span>Máy ảnh</span>
        </button>
      </div>

      {/* TAB 1: POPULAR FILM PRESETS */}
      {activeTab === "presets" && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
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

          <p className="text-xs text-zinc-400 leading-relaxed pt-1 border-t border-[#3b3026]/80">
            <span className="text-amber-400 font-medium">{selectedFilter.vietnameseName}:</span>{" "}
            {selectedFilter.description}
          </p>
        </div>
      )}

      {/* TAB 2: LIGHTROOM COLOR GRADING */}
      {activeTab === "lightroom" && (
        <div className="space-y-4">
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
                  onClick={() => setLrSubTab(sub.id)}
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

          {lrSubTab === "light" && (
            <div className="space-y-3 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5">
              {renderSlider("exposure", "Phơi sáng (Exposure)", -2, 2, 0.1, 1)}
              {renderSlider("contrast", "Tương phản (Contrast)", -100, 100, 1)}
              {renderSlider("highlights", "Vùng sáng (Highlights)", -100, 100, 1)}
              {renderSlider("shadows", "Vùng tối (Shadows)", -100, 100, 1)}
              {renderSlider("whites", "Điểm trắng (Whites)", -100, 100, 1)}
              {renderSlider("blacks", "Điểm đen (Blacks · Fade)", -100, 100, 1)}
            </div>
          )}

          {lrSubTab === "color" && (
            <div className="space-y-3.5 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5">
              {renderSlider(
                "temperature",
                "Nhiệt độ màu (Temp)",
                -100,
                100,
                1,
                0,
                "linear-gradient(90deg, #3b82f6 0%, #52525b 50%, #f59e0b 100%)"
              )}
              {renderSlider(
                "tint",
                "Sắc độ (Tint)",
                -100,
                100,
                1,
                0,
                "linear-gradient(90deg, #22c55e 0%, #52525b 50%, #ec4899 100%)"
              )}
              {renderSlider("vibrance", "Độ rực thông minh (Vibrance)", -100, 100, 1)}
              {renderSlider("saturation", "Bão hòa màu (Saturation)", -100, 100, 1)}
            </div>
          )}

          {lrSubTab === "effects" && (
            <div className="space-y-3.5 bg-[#161210] border border-[#3b3026] rounded-xl p-3.5">
              {renderSlider("sharpness", "Độ nét / Làm mịn (Sharpness)", -100, 100, 1)}
              {renderSlider("clarity", "Độ sắc khối (Clarity)", -100, 100, 1)}
              {renderSlider("dehaze", "Khử sương mù (Dehaze)", -100, 100, 1)}
              {renderSlider("vignette", "Tối / Sáng 4 góc (Vignette)", -100, 100, 1)}
              {renderSlider("grain", "Hạt phim (Film Grain)", 0, 100, 1)}
            </div>
          )}

          <p className="text-[11px] text-zinc-500">
            Mẹo: Nhấp vào tên thông số bất kỳ để đưa nhanh về 0. Kéo Độ nét sang phải để tăng sắc nét, sang trái để làm mịn da dịu nhẹ.
          </p>
        </div>
      )}

      {/* TAB 3: LENS STYLES */}
      {activeTab === "lens" && (
        <div className="space-y-3">
          <div
            className={`grid gap-2 ${
              compact
                ? "grid-cols-2 max-h-64 overflow-y-auto pr-1"
                : "grid-cols-2 max-h-[300px] overflow-y-auto pr-1"
            }`}
          >
            {LENSES.map((lens) => {
              const isSelected = selectedLens.id === lens.id;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => onSelectLens(lens)}
                  className={`min-h-[62px] p-2.5 sm:p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                    isSelected
                      ? "border-amber-500 bg-amber-500/12 text-[#fcf9f2]"
                      : "border-[#3b3026] hover:border-[#634e3e] bg-[#161210] text-zinc-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    <span className="text-xs font-semibold truncate">
                      {lens.vietnameseName}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-amber-400/90 tabular-nums mt-1">
                    {lens.focalLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#14100e] border border-[#3b3026] rounded-xl p-3 space-y-2">
            <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
              <div className="bg-[#1c1613] rounded-lg py-1.5 px-1 border border-[#3b3026]/60">
                <span className="block text-[9px] text-zinc-500 uppercase">Tiêu cự</span>
                <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
                  {selectedLens.focalMm}mm
                </span>
              </div>
              <div className="bg-[#1c1613] rounded-lg py-1.5 px-1 border border-[#3b3026]/60">
                <span className="block text-[9px] text-zinc-500 uppercase">Khẩu max</span>
                <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
                  f/{selectedLens.nativeAperture.toFixed(1)}
                </span>
              </div>
              <div className="bg-[#1c1613] rounded-lg py-1.5 px-1 border border-[#3b3026]/60">
                <span className="block text-[9px] text-zinc-500 uppercase">Góc nhìn</span>
                <span className="text-[11px] font-semibold text-[#f4ebd0] tabular-nums">
                  {selectedLens.fovDegrees}°
                </span>
              </div>
              <div className="bg-[#1c1613] rounded-lg py-1.5 px-1 border border-[#3b3026]/60">
                <span className="block text-[9px] text-zinc-500 uppercase">Méo hình</span>
                <span className="text-[11px] font-semibold text-[#f4ebd0] tabular-nums">
                  {selectedLens.distortion === 0
                    ? "0%"
                    : `${selectedLens.distortion > 0 ? "+" : ""}${Math.round(
                        selectedLens.distortion * 100
                      )}%`}
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed pt-1">
              <span className="text-amber-400 font-medium">{selectedLens.name}:</span>{" "}
              {selectedLens.description}
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: MANUAL EXPOSURE & CAMERA DIALS */}
      {activeTab === "exposure" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#14100e] border border-[#3b3026] rounded-lg">
              <button
                type="button"
                onClick={() => updateSetting("mode", "auto")}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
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
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition ${
                  cameraSettings.mode === "manual"
                    ? "bg-amber-600 text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                MANUAL (M)
              </button>
            </div>

            <button
              type="button"
              onClick={resetExposure}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-amber-300 transition flex items-center gap-1.5"
              title="Đặt lại thông số chuẩn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại</span>
            </button>
          </div>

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
        </div>
      )}
    </div>
  );
}
