import { FrameLayout, FrameSizeOption } from "../types";

interface VintageShowcaseProps {
  imageSrc: string;
  layout: FrameLayout;
  frameSize?: FrameSizeOption;
  captionText?: string;
  dateText?: string;
  expandedMobile?: boolean;
}

/**
 * Component hiển thị khung ảnh thành phẩm kích thước lớn rõ nét, hỗ trợ co giãn và phóng to trên mobile để xem thay đổi màu trực tiếp.
 * @param props Dữ liệu ảnh thành phẩm, bố cục, kích thước khung và trạng thái phóng to trên mobile
 * Created by: ntan - 06/12/2026
 */
export default function VintageShowcase({
  imageSrc,
  layout,
  frameSize,
  expandedMobile = false,
}: VintageShowcaseProps) {
  const targetW = frameSize && frameSize.width > 0 ? frameSize.width : layout.width;
  const targetH = frameSize && frameSize.height > 0 ? frameSize.height : layout.height;

  const sizeClass = expandedMobile
    ? "max-h-[58vh] sm:max-h-[64vh] lg:max-h-[78vh]"
    : "max-h-[42vh] sm:max-h-[48vh] lg:max-h-[78vh]";

  return (
    <div className="w-full flex flex-col items-center justify-center p-0.5 sm:p-1.5 lg:p-2">
      <div className="relative group w-full flex justify-center perspective-1000">
        <div
          className="relative inline-flex items-center justify-center bg-[#FDFBF7] p-1 sm:p-2 lg:p-3 rounded-lg shadow-[0_14px_32px_rgba(0,0,0,0.52),0_4px_12px_rgba(0,0,0,0.22)] border border-[#e2d4be]/80 lg:hover:scale-[1.015] transition-all duration-300 ease-out"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg pointer-events-none z-10" />
          <div className="absolute inset-0 pointer-events-none rounded-lg retro-grain opacity-40" />

          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Compiled Retro Masterpiece"
              className={`${sizeClass} w-auto max-w-full object-contain rounded-sm select-auto transition-all duration-200`}
              style={{
                filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.06))",
                WebkitTouchCallout: "default",
              }}
            />
          ) : (
            <div
              className="w-48 sm:w-64 lg:w-80 flex flex-col items-center justify-center border-4 border-dashed border-amber-900/10 rounded bg-[#f4ead4]/30 p-6 sm:p-8 text-center"
              style={{ aspectRatio: `${targetW} / ${targetH}`, maxHeight: "42vh" }}
            >
              <span className="text-3xl sm:text-4xl">📸</span>
              <p className="text-[11px] font-mono text-amber-800/60 mt-2 uppercase tracking-wider">
                Đang chờ chụp ảnh...
              </p>
            </div>
          )}
        </div>
      </div>

      {imageSrc && (
        <p className="mt-1.5 lg:mt-2.5 text-[10px] sm:text-[11px] font-mono text-zinc-400 tracking-wide tabular-nums text-center">
          {layout.vietnameseName.toUpperCase()} · {targetW} × {targetH}px
        </p>
      )}
    </div>
  );
}
