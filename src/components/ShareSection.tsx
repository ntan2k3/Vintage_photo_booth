import React, { useEffect, useMemo, useState } from "react";
import {
  Printer,
  Download,
  Share2,
  Smartphone,
  RefreshCw,
  Check,
  Maximize2,
  X,
} from "lucide-react";
import {
  buildDownloadFilename,
  dataUrlToBlob,
  detectDownloadEnvironment,
  printPhotoDataUrl,
} from "../utils/download";

interface ShareSectionProps {
  finalImage: string;
  onReset: () => void;
}

/**
 * Component xuất ảnh thuần phía trình duyệt, hỗ trợ tải tệp trực tiếp qua thẻ neo Blob URL, lưu vào Thư viện ảnh di động qua Web Share API, chạm giữ để lưu và in ảnh.
 * @param props Chứa ảnh thành phẩm finalImage và hàm đặt lại phiên chụp onReset
 * Created by: ntan - 06/12/2026
 */
export default function ShareSection({ finalImage, onReset }: ShareSectionProps) {
  const [blobUrl, setBlobUrl] = useState<string>("");
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [canNativeFileShare, setCanNativeFileShare] = useState<boolean>(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState<boolean>(false);

  const downloadFilename = useMemo(() => buildDownloadFilename(), [finalImage]);

  useEffect(() => {
    if (!finalImage) {
      setBlobUrl("");
      setImageBlob(null);
      setCanNativeFileShare(false);
      return;
    }

    let createdUrl = "";
    try {
      const blob = dataUrlToBlob(finalImage);
      createdUrl = URL.createObjectURL(blob);
      setImageBlob(blob);
      setBlobUrl(createdUrl);

      if (typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
        try {
          const testFile = new File([blob], "vintage-photobooth.png", {
            type: blob.type || "image/png",
          });
          setCanNativeFileShare(navigator.canShare({ files: [testFile] }));
        } catch {
          setCanNativeFileShare(false);
        }
      }
    } catch (err) {
      console.error("Failed to create Blob URL for download:", err);
      setBlobUrl(finalImage);
    }

    return () => {
      if (createdUrl && createdUrl.startsWith("blob:")) {
        setTimeout(() => {
          URL.revokeObjectURL(createdUrl);
        }, 15000);
      }
    };
  }, [finalImage]);

  /**
   * Hiển thị thông báo trạng thái ngắn gọn sau khi người dùng nhấn nút tải hoặc chia sẻ ảnh.
   * @param message Nội dung thông báo
   * Created by: ntan - 06/12/2026
   */
  const showTemporaryFeedback = (message: string) => {
    setDownloadFeedback(message);
    setTimeout(() => {
      setDownloadFeedback((prev) => (prev === message ? null : prev));
    }, 5500);
  };

  /**
   * Mở hộp thoại in trình duyệt để in trực tiếp ảnh thành phẩm thông qua hàm tiện ích dùng chung.
   * Created by: ntan - 06/12/2026
   */
  const handlePrint = () => {
    printPhotoDataUrl(finalImage);
  };

  /**
   * Xử lý sự kiện nhấn trực tiếp lên thẻ liên kết tải ảnh: ưu tiên Web Share API trên iOS (để lưu thẳng vào Ảnh), mở hộp xem ảnh chạm-giữ trong app nhúng, hoặc giữ nguyên hành vi tải Blob mặc định trên Android/máy tính.
   * @param e Sự kiện click chuột/chạm của thẻ neo tải xuống
   * Created by: ntan - 06/12/2026
   */
  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!finalImage) {
      e.preventDefault();
      return;
    }

    const { isIOS, isInAppBrowser, isInIframe } = detectDownloadEnvironment();
    const isIOSThirdPartyBrowser =
      isIOS && typeof navigator !== "undefined" && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);

    // 1. Trình duyệt nhúng (Zalo, Messenger, Facebook, TikTok...) hoặc Chrome/Firefox trên iOS chặn thẻ a[download]
    if (isInAppBrowser || isIOSThirdPartyBrowser) {
      e.preventDefault();
      if (canNativeFileShare && imageBlob && typeof navigator.share === "function") {
        const file = new File([imageBlob], downloadFilename, {
          type: imageBlob.type || "image/png",
        });
        navigator
          .share({
            files: [file],
            title: "Vintage Photo Booth",
          })
          .then(() => showTemporaryFeedback("Đã mở bảng chia sẻ để lưu vào Thư viện Ảnh!"))
          .catch((err: unknown) => {
            if (err instanceof Error && err.name === "AbortError") return;
            setIsMobilePreviewOpen(true);
            showTemporaryFeedback("Hãy chạm giữ trực tiếp vào ảnh và chọn 'Lưu vào Ảnh'.");
          });
        return;
      }
      setIsMobilePreviewOpen(true);
      showTemporaryFeedback("Hãy chạm giữ trực tiếp vào ảnh 2 giây để chọn 'Lưu vào Ảnh'.");
      return;
    }

    // 2. Trên iPhone/iPad Safari: gọi Web Share API đồng bộ trong user gesture để lưu thẳng vào Camera Roll
    if (isIOS && canNativeFileShare && imageBlob && typeof navigator.share === "function") {
      e.preventDefault();
      const file = new File([imageBlob], downloadFilename, {
        type: imageBlob.type || "image/png",
      });
      navigator
        .share({
          files: [file],
          title: "Vintage Photo Booth",
        })
        .then(() => showTemporaryFeedback("Chọn 'Lưu hình ảnh (Save Image)' để lưu vào Ảnh!"))
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === "AbortError") return;
          setIsMobilePreviewOpen(true);
          showTemporaryFeedback("Bạn có thể chạm giữ trực tiếp vào ảnh để Lưu vào Ảnh.");
        });
      return;
    }

    // 3. Nếu trên iOS cũ không hỗ trợ Web Share files -> mở lightbox chạm giữ để lưu chắc chắn
    if (isIOS && !canNativeFileShare) {
      e.preventDefault();
      setIsMobilePreviewOpen(true);
      showTemporaryFeedback("Trên iPhone, hãy chạm giữ ảnh 2 giây rồi chọn 'Lưu vào Ảnh'.");
      return;
    }

    // 4. Desktop & Android Chrome: để trình duyệt thực thi <a href={blobUrl} download={filename}> tự nhiên
    if (isInIframe) {
      showTemporaryFeedback(
        "Đang tải ảnh về máy. Nếu trình duyệt xem trước chặn tải tự động, hãy bấm 'Mở Ảnh Lớn' để lưu trực tiếp."
      );
    } else {
      showTemporaryFeedback("Đang tải tệp ảnh PNG về thiết bị của bạn...");
    }
  };

  /**
   * Gọi Web Share API đồng bộ trong thao tác chạm để lưu trực tiếp vào Thư viện Ảnh trên điện thoại hoặc gửi qua ứng dụng khác.
   * Created by: ntan - 06/12/2026
   */
  const handleNativeSaveOrShare = () => {
    if (!finalImage) return;
    const blob = imageBlob || dataUrlToBlob(finalImage);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        const file = new File([blob], downloadFilename, {
          type: blob.type || "image/png",
        });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          navigator
            .share({
              files: [file],
              title: "Vintage Photo Booth",
              text: "Ảnh chụp từ Vintage Photo Booth",
            })
            .then(() => showTemporaryFeedback("Đã mở bảng chia sẻ & lưu vào Thư viện Ảnh!"))
            .catch((err: unknown) => {
              if (err instanceof Error && err.name === "AbortError") return;
              setIsMobilePreviewOpen(true);
            });
          return;
        }
      } catch {
        // Fallback below
      }
    }

    setIsMobilePreviewOpen(true);
  };

  const activeDownloadHref = blobUrl || finalImage;

  return (
    <div className="w-full bg-[#fdfaf2] border-2 border-[#e6dcce] rounded-2xl p-6 shadow-xl text-[#2d241e] relative paper-texture">
      <div className="absolute -top-3 right-8 w-20 h-7 bg-amber-100/60 border-l border-r border-dashed border-amber-200/50 shadow-sm rotate-[3deg] pointer-events-none" />

      <h3 className="text-lg font-space-grotesk font-bold tracking-tight mb-4 text-[#634832] uppercase border-b border-[#e5dcce] pb-2 flex items-center gap-2">
        <Download className="w-5 h-5 text-amber-700" />
        Lưu &amp; In Ảnh Thành Phẩm
      </h3>

      <div className="space-y-4">
        {/* Native anchor tag download for maximum browser compatibility */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={activeDownloadHref}
            download={downloadFilename}
            onClick={handleDownloadClick}
            className="flex items-center justify-center gap-2 py-3.5 px-4 bg-[#634832] hover:bg-[#78573c] text-amber-50 rounded-xl font-sans font-semibold shadow-md transition active:scale-[0.99] no-underline cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Tải Ảnh Về Máy</span>
          </a>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3.5 px-4 bg-white border-2 border-[#ebdcb9] rounded-xl hover:border-amber-700 font-sans font-medium hover:bg-amber-50/20 shadow-sm transition text-[#634832]"
          >
            <Printer className="w-4 h-4" />
            <span>In Trực Tiếp</span>
          </button>
        </div>

        {/* Mobile-first Save to Photos & Long-press Fallback */}
        <div className="bg-[#FAF8F5] border border-[#e1d3bf] rounded-xl p-4 space-y-3 shadow-inner">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#845e41] flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-amber-600" />
              Lưu Trên Điện Thoại (iPhone / Android)
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {canNativeFileShare && (
              <button
                type="button"
                onClick={handleNativeSaveOrShare}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-amber-100/80 hover:bg-amber-200/80 border border-amber-300 text-amber-950 rounded-xl text-xs font-sans font-semibold transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Lưu Vào Thư Viện / Chia Sẻ</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMobilePreviewOpen(true)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 bg-white hover:bg-amber-50/60 border border-[#dfd0b8] text-[#634832] rounded-xl text-xs font-sans font-medium transition ${
                !canNativeFileShare ? "sm:col-span-2" : ""
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Mở Ảnh Lớn (Chạm Giữ Lưu)</span>
            </button>
          </div>

          <p className="text-[11px] text-zinc-600 leading-relaxed">
            Mẹo cho iPhone, Zalo &amp; khung xem trước: Bạn có thể bấm{" "}
            <strong className="text-[#634832]">Mở Ảnh Lớn</strong> rồi chạm giữ vào ảnh (hoặc nhấp
            chuột phải trên máy tính) để lưu trực tiếp ảnh gốc.
          </p>
        </div>

        {downloadFeedback && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed">
            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{downloadFeedback}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onReset}
          className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white font-space-grotesk font-bold text-sm tracking-widest rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: "12s" }} />
          <span>CHỤP BỨC ẢNH MỚI</span>
        </button>
      </div>

      {/* Fullscreen Long-Press Save Lightbox for iOS / In-App Mobile Browsers / Iframe */}
      {isMobilePreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh lớn để lưu về thiết bị"
        >
          <div className="w-full max-w-lg flex items-center justify-between text-amber-100">
            <span className="text-xs font-mono tracking-wider uppercase text-amber-300">
              Chạm giữ ảnh → Lưu vào Ảnh
            </span>
            <button
              type="button"
              onClick={() => setIsMobilePreviewOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              aria-label="Đóng xem ảnh lớn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 w-full flex items-center justify-center overflow-auto my-3">
            <img
              src={activeDownloadHref}
              alt="Vintage Photo Booth Output"
              className="max-h-[72vh] max-w-full w-auto object-contain rounded shadow-2xl select-auto"
              style={{ WebkitTouchCallout: "default" }}
            />
          </div>

          <div className="w-full max-w-sm flex flex-col gap-2">
            <a
              href={activeDownloadHref}
              download={downloadFilename}
              className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 text-white font-space-grotesk font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition no-underline"
            >
              <Download className="w-4 h-4" />
              <span>Tải File PNG Về Máy</span>
            </a>
            <p className="text-[11px] text-center text-zinc-400">
              Điện thoại: chạm giữ vào ảnh 2 giây → Lưu ảnh · Máy tính: chuột phải vào ảnh → Lưu hình
              ảnh thành...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
