import { FrameLayout, FrameSizeOption } from "../types";

interface VintageShowcaseProps {
  imageSrc: string;
  layout: FrameLayout;
  frameSize?: FrameSizeOption;
  captionText?: string;
  dateText?: string;
  expandedMobile?: boolean;
  fitContainer?: boolean;
  hideMetaLabel?: boolean;
}

/**
 * Component hiển thị khung ảnh thành phẩm kích thước lớn rõ nét, hỗ trợ co giãn vừa khung trên mobile để xem thay đổi màu trực tiếp không cần cuộn.
 * @param props Dữ liệu ảnh thành phẩm, bố cục, kích thước khung và chế độ co vừa khung
 * Created by: ntan - 06/12/2026
 */
export default function VintageShowcase({
  imageSrc,
  layout,
  frameSize,
  expandedMobile = false,
  fitContainer = false,
  hideMetaLabel = false,
}: VintageShowcaseProps) {
  const targetW = frameSize && frameSize.width > 0 ? frameSize.width : layout.width;
  const targetH = frameSize && frameSize.height > 0 ? frameSize.height : layout.height;

  const sizeClass = expandedMobile
    ? "max-h-[58vh] sm:max-h-[64vh] lg:max-h-[78vh]"
    : "max-h-[42vh] sm:max-h-[48vh] lg:max-h-[78vh]";

  if (fitContainer) {
    return (
      <div className="w-full h-full min-h-0 flex flex-col items-center justify-center">
        <div className="flex-1 min-h-0 w-full flex items-center justify-center p-0.5">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Compiled Retro Masterpiece"
              className="max-h-full max-w-full h-auto w-auto object-contain rounded-md shadow-[0_14px_34px_rgba(0,0,0,0.65)] ring-1 ring-white/10 select-auto transition-all duration-200"
              style={{
                WebkitTouchCallout: "default",
                touchAction: hideMetaLabel ? "pinch-zoom" : "auto",
              }}
            />
          ) : (
            <div
              className="max-h-full max-w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-amber-900/30 rounded-md bg-[#14100e]/60 p-4 text-center"
              style={{ aspectRatio: `${targetW} / ${targetH}` }}
            >
              <span className="text-3xl">📸</span>
              <p className="text-[11px] font-mono text-amber-200/60 mt-2 uppercase tracking-wider">
                Đang chờ chụp ảnh...
              </p>
            </div>
          )}
        </div>
        {imageSrc && !hideMetaLabel && (
          <p className="shrink-0 pt-1 text-[10px] font-mono text-zinc-400 tracking-wide tabular-nums text-center truncate max-w-full">
            {layout.vietnameseName.toUpperCase()} · {targetW} × {targetH}px
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center p-0.5 sm:p-1.5 lg:p-2">
      <div className="relative group w-full flex justify-center perspective-1000">
        <div
          className="relative inline-flex items-center justify-center rounded-md shadow-[0_18px_40px_rgba(0,0,0,0.62),0_4px_14px_rgba(0,0,0,0.3)] ring-1 ring-white/10 lg:hover:scale-[1.015] transition-all duration-300 ease-out overflow-hidden"
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Compiled Retro Masterpiece"
              className={`${sizeClass} w-auto max-w-full object-contain rounded-sm select-auto transition-all duration-200`}
              style={{
                WebkitTouchCallout: "default",
              }}
            />
          ) : (
            <div
              className="w-48 sm:w-64 lg:w-80 flex flex-col items-center justify-center border-4 border-dashed border-amber-900/20 rounded bg-[#14100e]/60 p-6 sm:p-8 text-center"
              style={{ aspectRatio: `${targetW} / ${targetH}`, maxHeight: "42vh" }}
            >
              <span className="text-3xl sm:text-4xl">📸</span>
              <p className="text-[11px] font-mono text-amber-200/60 mt-2 uppercase tracking-wider">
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
