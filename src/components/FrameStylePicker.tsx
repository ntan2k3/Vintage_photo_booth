import { Palette, Sparkles } from "lucide-react";
import { FRAME_COLOR_PRESETS, FRAME_STYLE_PRESETS } from "../data";
import { FrameAppearance, FramePatternStyle } from "../types";

interface FrameStylePickerProps {
  appearance: FrameAppearance;
  onChange: (next: FrameAppearance) => void;
  variant?: "dark" | "paper";
  horizontalLayout?: boolean;
}

/**
 * Component cho phép người dùng chọn màu sắc khung ảnh (màu có sẵn hoặc bảng màu tự chọn) và phong cách họa tiết viền khung.
 * @param props Trạng thái màu/style khung hiện tại, callback cập nhật, giao diện nền sáng/tối và tùy chọn cuộn ngang
 * Created by: ntan - 06/12/2026
 */
export default function FrameStylePicker({
  appearance,
  onChange,
  variant = "dark",
  horizontalLayout = false,
}: FrameStylePickerProps) {
  const isPaper = variant === "paper";

  /**
   * Cập nhật màu nền khung từ danh sách màu dựng sẵn.
   * @param colorId ID màu được chọn
   * @param color Mã màu hex hoặc "auto"
   * Created by: ntan - 06/12/2026
   */
  const handleSelectColorPreset = (colorId: string, color: string) => {
    onChange({
      ...appearance,
      colorId,
      backgroundColor: color,
    });
  };

  /**
   * Cập nhật màu nền khung tùy chỉnh theo mã hex từ color picker của trình duyệt.
   * @param hex Mã màu hex người dùng chọn
   * Created by: ntan - 06/12/2026
   */
  const handleCustomColor = (hex: string) => {
    onChange({
      ...appearance,
      colorId: "custom",
      backgroundColor: hex,
    });
  };

  /**
   * Cập nhật kiểu trang trí viền và họa tiết khung ảnh.
   * @param style Kiểu khung ảnh được chọn
   * Created by: ntan - 06/12/2026
   */
  const handleSelectStyle = (style: FramePatternStyle) => {
    onChange({
      ...appearance,
      style,
    });
  };

  const activeColorName =
    appearance.colorId === "custom"
      ? appearance.backgroundColor.toUpperCase()
      : FRAME_COLOR_PRESETS.find((c) => c.id === appearance.colorId)?.name || "Mặc định";

  const activeStyleInfo = FRAME_STYLE_PRESETS.find((s) => s.id === appearance.style);

  return (
    <div className={horizontalLayout ? "space-y-2.5" : "space-y-4"}>
      {/* Frame Color Selector */}
      <div className={horizontalLayout ? "space-y-1.5" : "space-y-2"}>
        <div className="flex items-center justify-between text-xs">
          <span
            className={`font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isPaper ? "text-amber-900" : "text-zinc-300 font-sans normal-case font-medium"
            }`}
          >
            <Palette className={`w-3.5 h-3.5 ${isPaper ? "text-[#845e41]" : "text-amber-400"}`} />
            Màu khung:
          </span>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              isPaper ? "text-amber-800 font-semibold" : "text-amber-400"
            }`}
          >
            {activeColorName}
          </span>
        </div>

        <div
          className={
            horizontalLayout
              ? "flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5"
              : "flex items-center gap-2 flex-wrap"
          }
        >
          {FRAME_COLOR_PRESETS.map((preset) => {
            const active = appearance.colorId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectColorPreset(preset.id, preset.color)}
                title={preset.name}
                aria-label={`Màu khung ${preset.name}`}
                className={`relative w-8 h-8 rounded-full border-2 transition-transform flex items-center justify-center shrink-0 ${
                  active
                    ? isPaper
                      ? "border-amber-700 scale-110 ring-2 ring-amber-500/40"
                      : "border-amber-400 scale-110 ring-2 ring-amber-400/35"
                    : isPaper
                    ? "border-[#d8cbb8] hover:scale-105"
                    : "border-[#524235] hover:scale-105"
                }`}
                style={{
                  background:
                    preset.id === "auto"
                      ? "linear-gradient(135deg, #FAF8F5 50%, #262320 50%)"
                      : preset.swatch,
                }}
              >
                {active && (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      preset.id === "charcoal" ||
                      preset.id === "espresso" ||
                      preset.id === "matcha" ||
                      preset.id === "burgundy" ||
                      preset.id === "navy"
                        ? "bg-amber-300"
                        : "bg-amber-700"
                    }`}
                  />
                )}
              </button>
            );
          })}

          {/* Custom Color Picker */}
          <label
            title="Tự chọn màu bất kỳ"
            className={`relative w-8 h-8 rounded-full border-2 cursor-pointer overflow-hidden flex items-center justify-center shrink-0 transition-transform hover:scale-105 ${
              appearance.colorId === "custom"
                ? isPaper
                  ? "border-amber-700 scale-110 ring-2 ring-amber-500/40"
                  : "border-amber-400 scale-110 ring-2 ring-amber-400/35"
                : isPaper
                ? "border-[#d8cbb8]"
                : "border-[#524235]"
            }`}
            style={{
              background:
                appearance.colorId === "custom"
                  ? appearance.backgroundColor
                  : "conic-gradient(#ef4444, #f59e0b, #10b981, #3b82f6, #a855f7, #ef4444)",
            }}
          >
            <input
              type="color"
              value={
                appearance.backgroundColor === "auto" ? "#FAF8F5" : appearance.backgroundColor
              }
              onChange={(e) => handleCustomColor(e.target.value)}
              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              aria-label="Chọn màu khung tùy chỉnh"
            />
            <span className="text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] pointer-events-none">
              +
            </span>
          </label>
        </div>
      </div>

      {/* Frame Pattern Style Selector */}
      <div className={horizontalLayout ? "space-y-1.5" : "space-y-2"}>
        <div className="flex items-center justify-between text-xs">
          <span
            className={`font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isPaper ? "text-amber-900" : "text-zinc-300 font-sans normal-case font-medium"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isPaper ? "text-[#845e41]" : "text-amber-400"}`} />
            Style viền:
          </span>
          {activeStyleInfo && (
            <span className={`text-[11px] truncate max-w-[55%] ${isPaper ? "text-zinc-600" : "text-zinc-400"}`}>
              {activeStyleInfo.description}
            </span>
          )}
        </div>

        <div
          className={
            horizontalLayout
              ? "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              : "grid grid-cols-2 sm:grid-cols-3 gap-2"
          }
        >
          {FRAME_STYLE_PRESETS.map((styleItem) => {
            const active = appearance.style === styleItem.id;
            return (
              <button
                key={styleItem.id}
                type="button"
                onClick={() => handleSelectStyle(styleItem.id)}
                className={`${
                  horizontalLayout
                    ? "min-h-[38px] px-2.5 py-1.5 shrink-0 whitespace-nowrap"
                    : "min-h-[42px] px-2.5 py-2"
                } rounded-xl border text-left transition flex items-center gap-2 ${
                  active
                    ? isPaper
                      ? "border-amber-700 bg-amber-50 text-[#2d241e] font-semibold shadow-sm"
                      : "border-amber-500 bg-amber-500/15 text-[#fcf9f2] font-semibold"
                    : isPaper
                    ? "border-[#ebdcb9] hover:border-amber-600 bg-white text-zinc-700"
                    : "border-[#26262e] hover:border-[#3e3e4a] bg-[#141418] text-zinc-300"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center text-[8px] font-mono ${
                    isPaper ? "border-amber-900/30 bg-[#f6efe2]" : "border-white/20 bg-black/30"
                  }`}
                >
                  {styleItem.id === "classic" && "□"}
                  {styleItem.id === "double-border" && "▣"}
                  {styleItem.id === "film-margin" && "🎞"}
                  {styleItem.id === "photo-corners" && "⌞⌝"}
                  {styleItem.id === "checkered" && "▦"}
                  {styleItem.id === "polka" && "⠿"}
                  {styleItem.id === "rounded-matte" && "▢"}
                </span>
                <span className="text-xs truncate">{styleItem.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
