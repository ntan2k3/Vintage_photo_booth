import { FrameLayout, FrameSizeOption } from "../types";

interface VintageShowcaseProps {
  imageSrc: string;
  layout: FrameLayout;
  frameSize?: FrameSizeOption;
  captionText?: string;
  dateText?: string;
}

/**
 * Component hiển thị khung ảnh thành phẩm với tỷ lệ kích thước động, co giãn gọn gàng trên mobile để ghim trực tiếp ở đầu màn hình và hiệu ứng giấy ảnh cổ điển.
 * Created by: ntan - 06/12/2026
 */
export default function VintageShowcase({
  imageSrc,
  layout,
  frameSize,
}: VintageShowcaseProps) {
  const targetW = frameSize && frameSize.width > 0 ? frameSize.width : layout.width;
  const targetH = frameSize && frameSize.height > 0 ? frameSize.height : layout.height;

  return (
    <div className="w-full flex flex-col items-center justify-center p-1 sm:p-2 lg:p-4">
      <div className="relative group w-full flex justify-center perspective-1000">
        <div
          className="relative inline-flex items-center justify-center bg-[#FDFBF7] p-1.5 sm:p-2.5 lg:p-3.5 rounded-lg shadow-[0_12px_28px_rgba(0,0,0,0.5),0_4px_12px_rgba(0,0,0,0.22)] border border-[#e2d4be]/80 lg:hover:scale-[1.02] lg:hover:rotate-1 transition-all duration-300 ease-out"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg pointer-events-none z-10" />
          <div className="absolute inset-0 pointer-events-none rounded-lg retro-grain opacity-40" />

          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Compiled Retro Masterpiece"
              className="max-h-[28vh] sm:max-h-[34vh] lg:max-h-[68vh] w-auto max-w-full object-contain rounded-sm select-auto"
              style={{
                filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.06))",
                WebkitTouchCallout: "default",
              }}
            />
          ) : (
            <div
              className="w-40 sm:w-56 lg:w-72 flex flex-col items-center justify-center border-4 border-dashed border-amber-900/10 rounded bg-[#f4ead4]/30 p-4 sm:p-6 text-center"
              style={{ aspectRatio: `${targetW} / ${targetH}`, maxHeight: "28vh" }}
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
        <p className="mt-2 lg:mt-3 text-[10px] sm:text-[11px] font-mono text-zinc-400 tracking-wide tabular-nums text-center">
          {layout.vietnameseName.toUpperCase()} · {targetW} × {targetH}px
        </p>
      )}
    </div>
  );
}
