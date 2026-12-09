/**
 * Chuyển đổi chuỗi Data URL (base64) sang đối tượng nhị phân Blob để tải xuống ổn định trên cả máy tính lẫn điện thoại.
 * @param dataUrl Chuỗi ảnh Data URL từ canvas
 * @returns Đối tượng Blob tương ứng với định dạng ảnh
 * Created by: ntan - 06/12/2026
 */
export function dataUrlToBlob(dataUrl: string): Blob {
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
export function buildDownloadFilename(): string {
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
 * Nhận diện môi trường thiết bị và trình duyệt hiện tại (iOS, Android, trình duyệt nhúng trong app, hoặc iframe) để chọn cơ chế lưu ảnh phù hợp nhất.
 * @returns Các cờ nhận diện môi trường trình duyệt
 * Created by: ntan - 06/12/2026
 */
export function detectDownloadEnvironment(): {
  isIOS: boolean;
  isAndroid: boolean;
  isInAppBrowser: boolean;
  isInIframe: boolean;
} {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return { isIOS: false, isAndroid: false, isInAppBrowser: false, isInIframe: false };
  }
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isInAppBrowser =
    /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line|MicroMessenger|TikTok|Telegram|GSA/i.test(ua);
  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }
  return { isIOS, isAndroid, isInAppBrowser, isInIframe };
}

/**
 * Mở hộp thoại in trình duyệt để in trực tiếp ảnh thành phẩm thông qua iframe ẩn.
 * @param finalImage Chuỗi Data URL ảnh thành phẩm
 * Created by: ntan - 06/12/2026
 */
export function printPhotoDataUrl(finalImage: string): void {
  if (!finalImage) return;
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
}
