import { useEffect, useState } from "react";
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

interface ShareSectionProps {
  finalImage: string;
  onReset: () => void;
}

/**
 * Chuyển đổi chuỗi Data URL (base64) sang đối tượng nhị phân Blob để tải xuống ổn định trên cả máy tính lẫn điện thoại.
 * @param dataUrl Chuỗi ảnh Data URL từ canvas
 * @returns Đối tượng Blob tương ứng với định dạng ảnh
 * Created by: ntan - 06/12/2026
 */
function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const base64 = parts[1] || "";
  const binaryString = atob(base64);
  const length = binaryString.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Tạo tên tệp ảnh PNG gắn dấu thời gian dễ nhận diện khi lưu trên điện thoại và máy tính.
 * @returns Tên tệp hợp lệ kết thúc bằng .png
 * Created by: ntan - 06/12/2026
 */
function buildDownloadFilename(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  return `vintage-photobooth-${yyyy}${mm}${dd}-${hh}${min}${ss}.png`;
}

/**
 * Kiểm tra xem trình duyệt hiện tại có nằm trong ứng dụng di động nhúng (Zalo, Facebook, Messenger, Instagram, TikTok) hay thiết bị iOS không.
 * @returns Đối tượng cho biết thiết bị có phải iOS hoặc trình duyệt nhúng trong app
 * Created by: ntan - 06/12/2026
 */
function detectMobileEnvironment(): { isIOS: boolean; isInAppBrowser: boolean } {
  if (typeof navigator === "undefined") {
    return { isIOS: false, isInAppBrowser: false };
  }
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isInAppBrowser = /Zalo|FBAN|FBAV|Instagram|Line|MicroMessenger|TikTok/i.test(ua);
  return { isIOS, isInAppBrowser };
}

/**
 * Component xuất ảnh, hỗ trợ tải tệp Blob trên mọi trình duyệt, lưu trực tiếp vào Thư viện ảnh di động qua Web Share API, chạm giữ để lưu và in ảnh không cần backend.
 * @param props Chứa ảnh thành phẩm finalImage và hàm đặt lại phiên chụp onReset
 * Created by: ntan - 06/12/2026
 */
export default function ShareSection({ finalImage, onReset }: ShareSectionProps) {
  const [blobUrl, setBlobUrl] = useState<string>("");
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [canNativeFileShare, setCanNativeFileShare] = useState<boolean>(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!finalImage) {
      setBlobUrl("");
      setImageBlob(null);
      return;
    }

    let activeUrl = "";
    try {
      const blob = dataUrlToBlob(finalImage);
      activeUrl = URL.createObjectURL(blob);
      setImageBlob(blob);
      setBlobUrl(activeUrl);

      if (typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
        try {
          const testFile = new File([blob], "vintage-photobooth.png", { type: blob.type || "image/png" });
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
      if (activeUrl && activeUrl.startsWith("blob:")) {
        URL.revokeObjectURL(activeUrl);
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
    }, 4500);
  };

  /**
   * Mở hộp thoại in trình duyệt để in trực tiếp ảnh thành phẩm thông qua iframe ẩn.
   * Created by: ntan - 06/12/2026
   */
  const handlePrint = () => {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(`
        <html>
          <head>
            <title>Vintage Photo Booth Print</title>
            <style>
              @page { margin: 0; }
              body { margin: 0; display: flex; justify-content: center; align-items: center; background: white; }
              img { max-width: 100%; max-height: 100vh; object-fit: contain; }
            </style>
          </head>
          <body>
            <img src="${finalImage}" onload="setTimeout(function(){ window.print(); }, 200);" />
          </body>
        </html>
      `);
      doc.close();
    }

    setTimeout(() => {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    }, 2000);
  };

  /**
   * Tải ảnh thành phẩm về thiết bị dưới dạng tệp PNG thông qua Blob URL; tự động mở chế độ chạm-giữ trên trình duyệt nhúng di động nếu bị chặn tải tệp.
   * Created by: ntan - 06/12/2026
   */
  const handleDownload = async () => {
    if (!finalImage) return;
    const filename = buildDownloadFilename();
    const { isIOS, isInAppBrowser } = detectMobileEnvironment();

    if (isInAppBrowser) {
      setIsMobilePreviewOpen(true);
      showTemporaryFeedback("Hãy chạm giữ trực tiếp vào ảnh và chọn 'Lưu ảnh' (Save Image).");
      return;
    }

    const downloadHref = blobUrl || finalImage;
    const link = document.createElement("a");
    link.href = downloadHref;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (isIOS) {
      showTemporaryFeedback(
        "Đã gửi lệnh tải! Trên iPhone bạn cũng có thể bấm 'Lưu Vào Ảnh' hoặc chạm giữ ảnh để lưu vào Thư viện."
      );
    } else {
      showTemporaryFeedback("Đã bắt đầu tải ảnh về máy!");
    }
  };

  /**
   * Gọi Web Share API của hệ điều hành di động (iOS/Android) để người dùng lưu thẳng vào Thư viện Ảnh hoặc gửi qua ứng dụng khác.
   * Created by: ntan - 06/12/2026
   */
  const handleNativeSaveOrShare = async () => {
    if (!finalImage) return;
    const blob = imageBlob || dataUrlToBlob(finalImage);
    const filename = buildDownloadFilename();

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        const file = new File([blob], filename, { type: blob.type || "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "Vintage Photo Booth",
            text: "Ảnh chụp từ Vintage Photo Booth",
          });
          showTemporaryFeedback("Đã mở bảng chia sẻ & lưu vào Thư viện Ảnh!");
          return;
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    setIsMobilePreviewOpen(true);
  };

  return (
    <div className="w-full bg-[#fdfaf2] border-2 border-[#e6dcce] rounded-2xl p-6 shadow-xl text-[#2d241e] relative paper-texture">
      <div className="absolute -top-3 right-8 w-20 h-7 bg-amber-100/60 border-l border-r border-dashed border-amber-200/50 shadow-sm rotate-[3deg] pointer-events-none" />

      <h3 className="text-lg font-space-grotesk font-bold tracking-tight mb-4 text-[#634832] uppercase border-b border-[#e5dcce] pb-2 flex items-center gap-2">
        <Download className="w-5 h-5 text-amber-700" />
        Lưu &amp; In Ảnh Thành Phẩm
      </h3>

      <div className="space-y-4">
        {/* Primary Desktop + Android + iOS File Download */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 py-3.5 px-4 bg-[#634832] hover:bg-[#78573c] text-amber-50 rounded-xl font-sans font-semibold shadow-md transition active:scale-[0.99]"
          >
            <Download className="w-4 h-4" />
            <span>Tải Ảnh Về Máy</span>
          </button>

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
              <span>Mở Ảnh Lớn Để Chạm Giữ Lưu</span>
            </button>
          </div>

          <p className="text-[11px] text-zinc-600 leading-relaxed">
            Mẹo cho iPhone &amp; Zalo/Messenger: Nếu trình duyệt chặn nút tải trực tiếp, hãy bấm{" "}
            <strong className="text-[#634832]">Mở Ảnh Lớn</strong> rồi chạm giữ vào ảnh 2 giây để
            chọn <strong className="text-[#634832]">Lưu vào Ảnh (Save Image)</strong>.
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

      {/* Fullscreen Long-Press Save Lightbox for iOS Safari / In-App Mobile Browsers */}
      {isMobilePreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh lớn để lưu về điện thoại"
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
              src={blobUrl || finalImage}
              alt="Vintage Photo Booth Output"
              className="max-h-[75vh] max-w-full w-auto object-contain rounded shadow-2xl select-auto"
              style={{ WebkitTouchCallout: "default" }}
            />
          </div>

          <div className="w-full max-w-sm flex flex-col gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 text-white font-space-grotesk font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              <span>Tải File PNG Về Máy</span>
            </button>
            <p className="text-[11px] text-center text-zinc-400">
              Nếu đang dùng iPhone, chạm giữ vào bức ảnh ở trên để lưu thẳng vào Camera Roll.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
