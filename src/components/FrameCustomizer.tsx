import { useState, useEffect } from "react";
import { Type, Calendar, AlignLeft, Sparkles } from "lucide-react";
import { FrameAppearance } from "../types";
import { displayDateToIso, isoToDisplayDate, openNativeDatePicker } from "../utils/date";
import FrameStylePicker from "./FrameStylePicker";

interface FrameCustomizerProps {
  initialCaption: string;
  initialFont: "caveat" | "special-elite" | "playfair" | "space-grotesk";
  initialDate: string;
  frameAppearance: FrameAppearance;
  onChangeFrameAppearance: (next: FrameAppearance) => void;
  onChange: (
    caption: string,
    font: "caveat" | "special-elite" | "playfair" | "space-grotesk",
    date: string
  ) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  variant?: "dark" | "paper";
}

/**
 * Component tùy biến màu sắc, style khung ảnh, ghi chú, phông chữ hoài cổ và ngày tháng trên khung ảnh thành phẩm.
 * @param props Trạng thái hiện tại, giao diện sáng/tối và callback cập nhật nhãn, màu và style khung ảnh
 * Created by: ntan - 06/12/2026
 */
export default function FrameCustomizer({
  initialCaption,
  initialFont,
  initialDate,
  frameAppearance,
  onChangeFrameAppearance,
  onChange,
  onGenerate,
  isGenerating,
  variant = "dark",
}: FrameCustomizerProps) {
  const [caption, setCaption] = useState(initialCaption);
  const [font, setFont] = useState<"caveat" | "special-elite" | "playfair" | "space-grotesk">(
    initialFont
  );
  const [date, setDate] = useState(initialDate);

  const isDark = variant === "dark";

  useEffect(() => {
    setCaption((prev) => (prev !== initialCaption ? initialCaption : prev));
  }, [initialCaption]);

  useEffect(() => {
    setFont((prev) => (prev !== initialFont ? initialFont : prev));
  }, [initialFont]);

  useEffect(() => {
    setDate((prev) => (prev !== initialDate ? initialDate : prev));
  }, [initialDate]);

  useEffect(() => {
    if (caption !== initialCaption || font !== initialFont || date !== initialDate) {
      onChange(caption, font, date);
    }
  }, [caption, font, date]);

  const fonts = [
    {
      id: "caveat",
      name: "Chữ viết tay",
      cssClass: "font-caveat",
      sample: "Chuyến đi đáng nhớ",
    },
    {
      id: "special-elite",
      name: "Máy đánh chữ",
      cssClass: "font-special-elite",
      sample: "SOUVENIR - 1970",
    },
    {
      id: "playfair",
      name: "Serif Cổ Điển",
      cssClass: "font-playfair",
      sample: "CARTE POSTALE",
    },
    {
      id: "space-grotesk",
      name: "Retro Sans",
      cssClass: "font-space-grotesk",
      sample: "CAPSULE MEMORIES",
    },
  ] as const;

  return (
    <div
      className={
        isDark
          ? "w-full text-zinc-200 space-y-5"
          : "w-full bg-[#fdfaf2] border-2 border-[#e6dcce] rounded-2xl p-6 shadow-xl text-[#2d241e] relative paper-texture"
      }
    >
      {!isDark && (
        <>
          <div className="absolute -top-3 left-6 w-24 h-7 bg-amber-100/60 border-l border-r border-dashed border-amber-200/50 shadow-sm rotate-[-4deg] pointer-events-none" />
          <h3 className="text-lg font-space-grotesk font-bold tracking-tight mb-4 text-[#634832] uppercase border-b border-[#e5dcce] pb-2 flex items-center gap-2">
            <AlignLeft className="w-5 h-5 text-amber-700" />
            Tùy biến Khung, Màu &amp; Nhãn Retro
          </h3>
        </>
      )}

      <div className="space-y-4">
        <div className={`pb-4 border-b ${isDark ? "border-[#24242b]" : "border-[#e5dcce]"}`}>
          <FrameStylePicker
            appearance={frameAppearance}
            onChange={onChangeFrameAppearance}
            variant={isDark ? "dark" : "paper"}
          />
        </div>

        <div className="space-y-1.5">
          <label
            className={`text-xs font-medium flex items-center gap-1.5 ${
              isDark ? "text-zinc-300" : "font-mono font-bold uppercase tracking-wider text-amber-900"
            }`}
          >
            <Type className={`w-3.5 h-3.5 ${isDark ? "text-amber-400" : "text-[#845e41]"}`} />
            Ghi chú trên khung ảnh
          </label>
          <input
            type="text"
            maxLength={32}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ví dụ: Kỷ niệm Đà Lạt, 1985..."
            className={
              isDark
                ? "w-full px-3 py-2 bg-[#16161a] border border-[#26262e] focus:border-amber-400 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition"
                : "w-full px-4 py-2.5 bg-white border-2 border-[#e1d3bf] rounded-xl focus:outline-none focus:border-amber-700 font-sans shadow-inner transition"
            }
          />
        </div>

        <div className="space-y-2">
          <label
            className={`text-xs font-medium flex items-center gap-1.5 ${
              isDark ? "text-zinc-300" : "font-mono font-bold uppercase tracking-wider text-amber-900"
            }`}
          >
            <Type className={`w-3.5 h-3.5 ${isDark ? "text-amber-400" : "text-[#845e41]"}`} />
            Kiểu chữ hoài cổ
          </label>
          <div className="grid grid-cols-2 gap-2">
            {fonts.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFont(f.id)}
                className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between ${
                  font === f.id
                    ? isDark
                      ? "border-amber-400 bg-amber-500/15 text-zinc-100"
                      : "border-amber-700 bg-amber-50/70 shadow-sm"
                    : isDark
                    ? "border-[#26262e] hover:border-[#3e3e4a] bg-[#16161a] text-zinc-300"
                    : "border-[#ebdcb9] hover:border-amber-600 bg-white"
                }`}
              >
                <span className={`text-[10px] font-mono uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                  {f.name}
                </span>
                <span className={`text-sm mt-1 block truncate leading-tight ${f.cssClass}`}>
                  {f.sample}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className={`text-xs font-medium flex items-center gap-1.5 ${
              isDark ? "text-zinc-300" : "font-mono font-bold uppercase tracking-wider text-amber-900"
            }`}
          >
            <Calendar className={`w-3.5 h-3.5 ${isDark ? "text-amber-400" : "text-[#845e41]"}`} />
            Ngày tháng ghi chú
          </label>
          <input
            type="date"
            value={displayDateToIso(date)}
            onChange={(e) => setDate(isoToDisplayDate(e.target.value))}
            onClick={(e) => openNativeDatePicker(e.currentTarget)}
            aria-label="Chọn ngày tháng ghi chú"
            className={
              isDark
                ? "w-full px-3 py-2 bg-[#16161a] border border-[#26262e] focus:border-amber-400 rounded-lg font-mono text-xs text-zinc-100 focus:outline-none transition cursor-pointer [color-scheme:dark]"
                : "w-full px-4 py-2 bg-white border-2 border-[#e1d3bf] rounded-xl focus:outline-none focus:border-amber-700 font-mono text-sm text-[#2d241e] shadow-inner transition cursor-pointer [color-scheme:light]"
            }
          />
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className={
            isDark
              ? "w-full py-2.5 px-4 bg-[#1c1c22] hover:bg-[#25252d] border border-[#32323c] text-zinc-100 font-sans font-semibold text-xs rounded-lg transition flex items-center justify-center gap-2"
              : "w-full py-4 px-6 bg-[#634832] hover:bg-[#845e41] text-amber-50 font-space-grotesk font-bold text-base tracking-wide rounded-xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 mt-2"
          }
        >
          <Sparkles className={`w-4 h-4 ${isDark ? "text-amber-400" : "text-amber-300"}`} />
          <span>{isGenerating ? "Đang rọi lại ảnh..." : "Cập nhật bản xem trước"}</span>
        </button>
      </div>
    </div>
  );
}
