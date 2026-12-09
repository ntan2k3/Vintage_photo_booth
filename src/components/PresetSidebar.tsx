import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { DEFAULT_CAMERA_SETTINGS, FILTERS } from "../data";
import { FilmFilter, FilterCategory } from "../types";
import {
  buildCombinedCssFilter,
  buildGradingFromPreset,
  computeGradingOverlays,
} from "../utils/optics";

interface PresetSidebarProps {
  selectedFilter: FilmFilter;
  onSelectFilter: (filter: FilmFilter) => void;
  previewThumbSrc?: string;
}

const SIDEBAR_CATEGORIES: { id: "all" | FilterCategory; label: string }[] = [
  { id: "popular", label: "Phổ biến" },
  { id: "vsco", label: "VSCO Film" },
  { id: "freepresets", label: "FreePresets" },
  { id: "retro", label: "RNI & Retro" },
  { id: "pretty", label: "Pretty & Wedding" },
  { id: "fuji", label: "Fujifilm" },
  { id: "warm", label: "Ấm áp" },
  { id: "cool", label: "Lạnh / Pastel" },
  { id: "bw", label: "Đen trắng" },
  { id: "creative", label: "Sáng tạo" },
  { id: "all", label: "Tất cả" },
];

/**
 * Tạo chuỗi CSS preview nhanh cho thẻ thumbnail của từng preset để người dùng xem trước sắc thái màu trực tiếp trên ảnh thật.
 * @param filter Preset màu phim cần xem trước
 * @returns Chuỗi CSS filter và màu phủ minh họa
 * Created by: ntan - 09/12/2026
 */
function getThumbnailStyle(filter: FilmFilter): {
  cssFilter: string;
  tint?: string;
} {
  if (filter.id === "none") {
    return { cssFilter: "none" };
  }
  const grading = buildGradingFromPreset(filter);
  const cssFilter = buildCombinedCssFilter(filter, DEFAULT_CAMERA_SETTINGS, grading);
  const overlays = computeGradingOverlays(grading);
  return {
    cssFilter: cssFilter || "none",
    tint: filter.tintColor || overlays.tempOverlay || overlays.highlightTintOverlay,
  };
}

/**
 * Thanh thư viện Preset kiểu danh mục cuộn phim cổ điển trên nền giấy ngà ấm, hỗ trợ tìm kiếm nhanh, lọc theo bộ sưu tập và xem trước trực tiếp trên ảnh chụp.
 * @param props Preset đang chọn, callback chọn preset và ảnh nguồn để xem trước thumbnail
 * Created by: ntan - 09/12/2026
 */
export default function PresetSidebar({
  selectedFilter,
  onSelectFilter,
  previewThumbSrc,
}: PresetSidebarProps) {
  const [category, setCategory] = useState<"all" | FilterCategory>("popular");
  const [query, setQuery] = useState<string>("");

  const visibleFilters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FILTERS.filter((f) => {
      const catMatch =
        category === "all" ||
        f.category === category ||
        f.tags?.includes(category) ||
        (category === "popular" && f.popular);
      if (!catMatch) return false;
      if (!q) return true;
      return (
        f.vietnameseName.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <aside
      aria-label="Thư viện Preset màu phim"
      className="w-full h-full flex flex-col bg-[#111114] text-zinc-200 overflow-hidden select-none"
    >
      {/* Header + Search */}
      <div className="shrink-0 px-3.5 pt-3.5 pb-2.5 border-b border-[#222227] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans font-semibold text-sm tracking-tight text-zinc-100">
            Kho Preset Màu
          </h2>
          <span className="text-[11px] font-mono tabular-nums text-zinc-400">
            {visibleFilters.length}
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm VSCO, Portra, Gold 200..."
            aria-label="Tìm nhanh preset màu"
            className="w-full pl-8 pr-7 py-1.5 bg-[#18181d] border border-[#282830] focus:border-amber-400 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          {SIDEBAR_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-amber-500 text-zinc-950 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-[#1b1b20]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Visual Thumbnail Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3">
        {visibleFilters.length === 0 ? (
          <div className="py-10 text-center space-y-1.5">
            <p className="text-xs text-zinc-500">Không tìm thấy preset phù hợp.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="text-xs text-amber-400 hover:underline"
            >
              Xem tất cả preset
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {visibleFilters.map((filter) => {
              const isSelected = selectedFilter.id === filter.id;
              const previewStyle = getThumbnailStyle(filter);

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onSelectFilter(filter)}
                  className={`group rounded-lg overflow-hidden border text-left transition flex flex-col p-1 ${
                    isSelected
                      ? "bg-[#1b1b22] border-amber-400 ring-1 ring-amber-400/35"
                      : "bg-[#16161a] border-[#26262e] hover:border-[#3e3e4a]"
                  }`}
                >
                  <div className="w-full aspect-[4/3] relative overflow-hidden bg-black rounded">
                    {previewThumbSrc ? (
                      <>
                        <img
                          src={previewThumbSrc}
                          alt={filter.vietnameseName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                          style={{ filter: previewStyle.cssFilter }}
                        />
                        {previewStyle.tint && (
                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{ backgroundColor: previewStyle.tint, mixBlendMode: "soft-light" }}
                          />
                        )}
                      </>
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{
                          background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`,
                        }}
                      />
                    )}

                    <span
                      className="absolute bottom-1 left-1 w-2.5 h-2.5 rounded-full border border-white/75 shadow"
                      style={{
                        background: `linear-gradient(135deg, ${filter.swatchColors[0]} 0%, ${filter.swatchColors[1]} 100%)`,
                      }}
                    />

                    {isSelected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="pt-1.5 px-1 pb-0.5">
                    <p
                      className={`text-[11px] leading-tight truncate ${
                        isSelected ? "text-amber-300 font-semibold" : "text-zinc-300 font-medium"
                      }`}
                    >
                      {filter.vietnameseName}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Preset Info Footer */}
      <div className="shrink-0 px-3.5 py-2.5 border-t border-[#222227] bg-[#0e0e11]">
        <p className="text-xs font-medium text-zinc-100 truncate">
          {selectedFilter.vietnameseName}
        </p>
        <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">
          {selectedFilter.description}
        </p>
      </div>
    </aside>
  );
}
