import { FrameLayout, FrameSizeOption } from "../types";

interface VintageShowcaseProps {
  imageSrc: string;
  layout: FrameLayout;
  frameSize?: FrameSizeOption;
  captionText?: string;
  dateText?: string;
}

/**
 * Component hiển thị khung ảnh thành phẩm với tỷ lệ kích thước động và hiệu ứng giấy ảnh cổ điển.
 * Created by: ntan - 06/12/2026
 */
export default function VintageShowcase({
  imageSrc,
  layout,
  frameSize,
}: VintageShowcaseProps) {
  const targetW = frameSize && frameSize.width > 0 ? frameSize.width : layout.width;
  const targetH = frameSize && frameSize.height > 0 ? frameSize.height : layout.height;
  const ratio = targetW / targetH;

  let maxWidthPx = 360;
  if (ratio <= 0.45) maxWidthPx = 220;
  else if (ratio <= 0.62) maxWidthPx = 260;
  else if (ratio <= 0.85) maxWidthPx = 320;
  else if (ratio >= 1.4) maxWidthPx = 460;

  return (
    <div className="w-full flex flex-col items-center justify-center p-4">
      <div className="relative group w-full flex justify-center perspective-1000">
        <div
          className="relative w-full bg-[#FDFBF7] p-3 md:p-4 rounded-lg shadow-[0_15px_35px_rgba(0,0,0,0.5),0_5px_15px_rgba(0,0,0,0.22)] border border-[#e2d4be]/80 hover:scale-[1.02] hover:rotate-1 transition-all duration-500 ease-out"
          style={{
            maxWidth: `${maxWidthPx}px`,
            aspectRatio: `${targetW} / ${targetH}`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg pointer-events-none z-10" />
          <div className="absolute inset-0 pointer-events-none rounded-lg retro-grain opacity-40" />

          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Compiled Retro Masterpiece"
              className="w-full h-full object-contain rounded-sm select-auto"
              style={{
                filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.06))",
                WebkitTouchCallout: "default",
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center border-4 border-dashed border-amber-900/10 rounded bg-[#f4ead4]/30 p-6 text-center">
              <span className="text-4xl">📸</span>
              <p className="text-xs font-mono text-amber-800/60 mt-3 uppercase tracking-wider">
                Đang chờ chụp ảnh...
              </p>
            </div>
          )}
        </div>
      </div>

      {imageSrc && (
        <p className="mt-4 text-[11px] font-mono text-zinc-400 tracking-wide tabular-nums">
          {layout.vietnameseName.toUpperCase()} · {targetW} × {targetH}px
        </p>
      )}
    </div>
  );
}
