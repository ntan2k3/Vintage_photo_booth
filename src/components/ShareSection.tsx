import { useState, useEffect } from "react";
import { Printer, Download, Share2, Copy, Check, QrCode, RefreshCw } from "lucide-react";
import QRCode from "qrcode";

interface ShareSectionProps {
  finalImage: string;
  onReset: () => void;
}

/**
 * Component xử lý tải ảnh xuống, in trực tiếp và tạo mã QR chia sẻ ảnh qua máy chủ.
 * Created by: ntan - 06/12/2026
 */
export default function ShareSection({ finalImage, onReset }: ShareSectionProps) {
  const [shareId, setShareId] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    /**
     * Tải ảnh hoàn chỉnh lên máy chủ và sinh ảnh mã QR cho đường dẫn chia sẻ.
     * Created by: ntan - 06/12/2026
     */
    async function uploadAndGetQR() {
      setIsUploading(true);
      try {
        const response = await fetch("/api/share", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ image: finalImage }),
        });

        if (response.ok) {
          const data = await response.json();
          setShareId(data.id);

          const shareUrl = `${window.location.origin}/share/${data.id}`;
          const qrDataUrl = await QRCode.toDataURL(shareUrl, {
            margin: 1.5,
            width: 250,
            color: {
              dark: "#2d241e",
              light: "#FAF8F5",
            },
          });
          setQrCodeDataUrl(qrDataUrl);
        } else {
          console.error("Failed to upload image");
        }
      } catch (err) {
        console.error("Error sharing photo:", err);
      } finally {
        setIsUploading(false);
      }
    }

    if (finalImage) {
      uploadAndGetQR();
    }
  }, [finalImage]);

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
      document.body.removeChild(iframe);
    }, 2000);
  };

  /**
   * Sao chép liên kết chia sẻ ảnh vào clipboard và hiển thị trạng thái đã sao chép.
   * Created by: ntan - 06/12/2026
   */
  const handleCopyLink = () => {
    if (!shareId) return;
    const shareUrl = `${window.location.origin}/share/${shareId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  /**
   * Tải ảnh thành phẩm về thiết bị dưới định dạng PNG.
   * Created by: ntan - 06/12/2026
   */
  const handleDownload = () => {
    const link = document.createElement("a");
    link.download = `vintage-photobooth-${Date.now()}.png`;
    link.href = finalImage;
    link.click();
  };

  const shareUrl = shareId ? `${window.location.origin}/share/${shareId}` : "";

  return (
    <div className="w-full bg-[#fdfaf2] border-2 border-[#e6dcce] rounded-2xl p-6 shadow-xl text-[#2d241e] relative paper-texture">
      <div className="absolute -top-3 right-8 w-20 h-7 bg-amber-100/60 border-l border-r border-dashed border-amber-200/50 shadow-sm rotate-[3deg] pointer-events-none" />

      <h3 className="text-lg font-space-grotesk font-bold tracking-tight mb-4 text-[#634832] uppercase border-b border-[#e5dcce] pb-2 flex items-center gap-2">
        <Share2 className="w-5 h-5 text-amber-700" />
        In & Chia sẻ ảnh phim
      </h3>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-[#ebdcb9] rounded-xl hover:border-amber-700 font-sans font-medium hover:bg-amber-50/20 shadow-sm transition text-[#634832]"
          >
            <Download className="w-4 h-4" />
            Tải File Về
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-[#ebdcb9] rounded-xl hover:border-amber-700 font-sans font-medium hover:bg-amber-50/20 shadow-sm transition text-[#634832]"
          >
            <Printer className="w-4 h-4" />
            In Trực Tiếp
          </button>
        </div>

        <div className="bg-[#FAF8F5] border border-[#e1d3bf] rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-inner">
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#845e41] mb-3 flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-amber-600" />
            Chia sẻ tức thì qua mã QR
          </h4>

          {isUploading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-500">
              <RefreshCw className="w-8 h-8 animate-spin text-amber-700" />
              <p className="text-xs font-mono">Đang tải ảnh lên máy chủ chia sẻ...</p>
            </div>
          ) : qrCodeDataUrl ? (
            <div className="flex flex-col items-center gap-4">
              <div className="p-3 bg-white border-2 border-[#ebdcb9] rounded-xl shadow-md">
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code sharing link"
                  className="w-44 h-44 object-contain"
                />
              </div>
              <p className="text-xs text-zinc-600 max-w-sm leading-relaxed px-2">
                Quét mã này bằng camera điện thoại của bạn (hoặc ứng dụng Zalo, Viber) để xem ảnh và tải trực tiếp xuống thiết bị di động!
              </p>

              <div className="w-full flex items-center gap-2 bg-white border border-[#ebdcb9] p-2 rounded-xl mt-1.5">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="bg-transparent text-xs text-zinc-600 outline-none w-full font-mono px-1 select-all"
                />
                <button
                  onClick={handleCopyLink}
                  className="p-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-lg transition"
                  title="Copy link chia sẻ"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-xs text-red-500">
              Không thể khởi tạo cổng chia sẻ. Hãy chắc chắn rằng bạn có kết nối mạng ổn định hoặc máy chủ backend đang hoạt động.
            </div>
          )}
        </div>

        <button
          onClick={onReset}
          className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white font-space-grotesk font-bold text-sm tracking-widest rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: "12s" }} />
          CHỤP BỨC ẢNH MỚI
        </button>
      </div>
    </div>
  );
}
