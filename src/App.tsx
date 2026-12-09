import React, { useState, useEffect, useMemo } from "react";
import {
  Camera,
  Layers,
  Volume2,
  VolumeX,
  Heart,
  RefreshCw,
  Sliders,
  Maximize2,
  Minimize2,
  Download,
  Film,
  SunMedium,
  Palette,
  Type,
  ChevronDown,
  Share2,
  X,
  Check,
} from "lucide-react";
import {
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_FRAME_APPEARANCE,
  FILTERS,
  FRAME_COLOR_PRESETS,
  FRAME_SIZES,
  FRAME_STYLE_PRESETS,
  LAYOUTS,
} from "./data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FrameAppearance,
  FrameLayout,
  FrameSizeOption,
} from "./types";
import RetroWebcam from "./components/RetroWebcam";
import FrameCustomizer from "./components/FrameCustomizer";
import FrameStylePicker from "./components/FrameStylePicker";
import ShareSection from "./components/ShareSection";
import VintageShowcase from "./components/VintageShowcase";
import CameraControlsPanel from "./components/CameraControlsPanel";
import { compileRetroFrame } from "./utils/canvas";
import { buildGradingFromPreset, getCameraExifSummary } from "./utils/optics";
import {
  buildDownloadFilename,
  dataUrlToBlob,
  detectDownloadEnvironment,
} from "./utils/download";

type MobileFeatureTab = "presets" | "lightroom" | "exposure" | "frame" | "caption";

const MOBILE_FEATURE_ITEMS: {
  id: MobileFeatureTab;
  label: string;
  title: string;
}[] = [
  { id: "presets", label: "Preset", title: "Preset Màu Phim" },
  { id: "lightroom", label: "Lightroom", title: "Chỉnh Màu Lightroom" },
  { id: "exposure", label: "Máy ảnh", title: "Thông Số Máy Ảnh" },
  { id: "frame", label: "Khung", title: "Khung, Màu & Tỉ Lệ" },
  { id: "caption", label: "Chữ", title: "Nhãn Chữ & Phông Chữ" },
];

const MOBILE_FONT_OPTIONS = [
  { id: "caveat", name: "Viết tay", cssClass: "font-caveat", sample: "Kỷ niệm đẹp" },
  { id: "special-elite", name: "Đánh chữ", cssClass: "font-special-elite", sample: "SOUVENIR" },
  { id: "playfair", name: "Cổ điển", cssClass: "font-playfair", sample: "CARTE POSTALE" },
  { id: "space-grotesk", name: "Hiện đại", cssClass: "font-space-grotesk", sample: "MEMORIES" },
] as const;

/**
 * Component gốc của ứng dụng Vintage Photo Booth, quản lý luồng Kiosk -> Chụp ảnh -> Hậu kỳ thuần phía trình duyệt.
 * Created by: ntan - 06/12/2026
 */
export default function App() {
  // --- PHOTO BOOTH CORE STATES ---
  const [selectedLayout, setSelectedLayout] = useState<FrameLayout>(LAYOUTS[0]);
  const [selectedFrameSize, setSelectedFrameSize] = useState<FrameSizeOption>(FRAME_SIZES[0]);
  const [frameAppearance, setFrameAppearance] = useState<FrameAppearance>(DEFAULT_FRAME_APPEARANCE);
  const [selectedFilter, setSelectedFilter] = useState<FilmFilter>(FILTERS[1]); // Kodak Portra 400
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(DEFAULT_CAMERA_SETTINGS);
  const [colorGrading, setColorGrading] = useState<ColorGrading>(() =>
    buildGradingFromPreset(FILTERS[1])
  );

  const [step, setStep] = useState<"kiosk" | "shooting" | "customize">("kiosk");
  const [capturedImages, setCapturedImages] = useState<string[]>([]);

  // Customization States
  const [caption, setCaption] = useState<string>("");
  const [font, setFont] = useState<"caveat" | "special-elite" | "playfair" | "space-grotesk">("caveat");
  const [date, setDate] = useState<string>("");

  // Final Compiled Output
  const [finalImage, setFinalImage] = useState<string>("");
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showPostOptics, setShowPostOptics] = useState<boolean>(true);

  // Mobile Docked Customize States
  const [activeMobileFeature, setActiveMobileFeature] = useState<MobileFeatureTab | null>(null);
  const [isMobileZoomed, setIsMobileZoomed] = useState<boolean>(false);
  const [isMobileLightboxOpen, setIsMobileLightboxOpen] = useState<boolean>(false);
  const [quickBlobUrl, setQuickBlobUrl] = useState<string>("");
  const [quickImageBlob, setQuickImageBlob] = useState<Blob | null>(null);
  const [canQuickShare, setCanQuickShare] = useState<boolean>(false);
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);

  const quickFilename = useMemo(() => buildDownloadFilename(), [finalImage]);

  useEffect(() => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yyyy = today.getFullYear();
    setDate(`${dd} / ${mm} / ${yyyy}`);
  }, []);

  // Build Blob URL for instant mobile icon-only download inside photo frame
  useEffect(() => {
    if (!finalImage) {
      setQuickBlobUrl("");
      setQuickImageBlob(null);
      setCanQuickShare(false);
      return;
    }

    let createdUrl = "";
    try {
      const blob = dataUrlToBlob(finalImage);
      createdUrl = URL.createObjectURL(blob);
      setQuickImageBlob(blob);
      setQuickBlobUrl(createdUrl);

      if (typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
        try {
          const testFile = new File([blob], "vintage-photobooth.png", {
            type: blob.type || "image/png",
          });
          setCanQuickShare(navigator.canShare({ files: [testFile] }));
        } catch {
          setCanQuickShare(false);
        }
      }
    } catch (err) {
      console.error("Failed to create mobile Blob URL:", err);
      setQuickBlobUrl(finalImage);
    }

    return () => {
      if (createdUrl && createdUrl.startsWith("blob:")) {
        setTimeout(() => {
          URL.revokeObjectURL(createdUrl);
        }, 15000);
      }
    };
  }, [finalImage]);

  // Trigger compilation whenever frame parameters change (debounced slightly for smooth Lightroom dragging)
  useEffect(() => {
    if (step !== "customize" || capturedImages.length === 0) return;

    const timer = setTimeout(() => {
      triggerFrameCompilation();
    }, 60);

    return () => clearTimeout(timer);
  }, [
    caption,
    font,
    date,
    selectedLayout,
    selectedFrameSize,
    frameAppearance,
    selectedFilter,
    cameraSettings,
    colorGrading,
    step,
    capturedImages,
  ]);

  /**
   * Tổng hợp lại ảnh thành phẩm mỗi khi thông số màu, khung kích thước, màu/style khung, máy ảnh hoặc chú thích thay đổi.
   * Created by: ntan - 06/12/2026
   */
  const triggerFrameCompilation = async () => {
    setIsCompiling(true);
    try {
      const compiled = await compileRetroFrame(
        capturedImages,
        selectedFilter,
        selectedLayout,
        caption,
        font,
        date,
        cameraSettings,
        colorGrading,
        selectedFrameSize,
        frameAppearance
      );
      setFinalImage(compiled);
    } catch (err) {
      console.error("Compilation error:", err);
    } finally {
      setIsCompiling(false);
    }
  };

  /**
   * Hiển thị thông báo ngắn gọn khi người dùng nhấn nút tải ảnh nhanh trong khung xem trước mobile.
   * @param message Nội dung thông báo
   * Created by: ntan - 06/12/2026
   */
  const showQuickFeedback = (message: string) => {
    setQuickFeedback(message);
    setTimeout(() => {
      setQuickFeedback((prev) => (prev === message ? null : prev));
    }, 4500);
  };

  /**
   * Xử lý tải ảnh từ nút icon nhỏ nằm ngay trong khung ảnh trên mobile (hỗ trợ Web Share API trên iOS, fallback chạm giữ và tải Blob).
   * @param e Sự kiện nhấp thẻ neo tải ảnh
   * Created by: ntan - 06/12/2026
   */
  const handleQuickDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!finalImage) {
      e.preventDefault();
      return;
    }

    const { isIOS, isInAppBrowser, isInIframe } = detectDownloadEnvironment();
    const isIOSThirdPartyBrowser =
      isIOS && typeof navigator !== "undefined" && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);

    if (isInAppBrowser || isIOSThirdPartyBrowser) {
      e.preventDefault();
      if (canQuickShare && quickImageBlob && typeof navigator.share === "function") {
        const file = new File([quickImageBlob], quickFilename, {
          type: quickImageBlob.type || "image/png",
        });
        navigator
          .share({ files: [file], title: "Vintage Photo Booth" })
          .then(() => showQuickFeedback("Đã mở bảng lưu vào Thư viện Ảnh!"))
          .catch((err: unknown) => {
            if (err instanceof Error && err.name === "AbortError") return;
            setIsMobileLightboxOpen(true);
            showQuickFeedback("Chạm giữ ảnh 2 giây để chọn 'Lưu vào Ảnh'.");
          });
        return;
      }
      setIsMobileLightboxOpen(true);
      showQuickFeedback("Chạm giữ ảnh 2 giây để chọn 'Lưu vào Ảnh'.");
      return;
    }

    if (isIOS && canQuickShare && quickImageBlob && typeof navigator.share === "function") {
      e.preventDefault();
      const file = new File([quickImageBlob], quickFilename, {
        type: quickImageBlob.type || "image/png",
      });
      navigator
        .share({ files: [file], title: "Vintage Photo Booth" })
        .then(() => showQuickFeedback("Chọn 'Lưu hình ảnh (Save Image)' để lưu vào Ảnh!"))
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === "AbortError") return;
          setIsMobileLightboxOpen(true);
        });
      return;
    }

    if (isIOS && !canQuickShare) {
      e.preventDefault();
      setIsMobileLightboxOpen(true);
      showQuickFeedback("Trên iPhone, hãy chạm giữ ảnh 2 giây để Lưu vào Ảnh.");
      return;
    }

    if (isInIframe) {
      showQuickFeedback("Đang tải ảnh về máy. Nếu trình duyệt chặn, hãy bấm nút Zoom để lưu.");
    } else {
      showQuickFeedback("Đang tải ảnh PNG về máy...");
    }
  };

  /**
   * Gọi Web Share API từ hộp xem ảnh phóng to trên mobile để lưu ảnh vào Thư viện hoặc chia sẻ.
   * Created by: ntan - 06/12/2026
   */
  const handleQuickNativeShare = () => {
    if (!finalImage) return;
    const blob = quickImageBlob || dataUrlToBlob(finalImage);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        const file = new File([blob], quickFilename, { type: blob.type || "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          navigator
            .share({ files: [file], title: "Vintage Photo Booth" })
            .catch(() => {});
          return;
        }
      } catch {
        // Bỏ qua nếu trình duyệt không hỗ trợ
      }
    }
  };

  /**
   * Bật/tắt khay tính năng trên mobile khi chọn từng mục ở thanh dưới cùng.
   * @param tab Tên tính năng cần mở hoặc thu gọn
   * Created by: ntan - 06/12/2026
   */
  const toggleMobileFeature = (tab: MobileFeatureTab) => {
    setActiveMobileFeature((prev) => (prev === tab ? null : tab));
  };

  /**
   * Bật/tắt chế độ phóng to ảnh trên mobile: nhấn lần 1 để zoom lớn toàn màn hình, nhấn lần 2 để zoom nhỏ trở lại giao diện chỉnh sửa.
   * Created by: ntan - 06/12/2026
   */
  const handleMobileZoomToggle = () => {
    if (!finalImage) return;
    setIsMobileZoomed((prev) => !prev);
  };

  /**
   * Nhận bộ ảnh vừa chụp hoặc tải lên xong và chuyển sang bước tùy chỉnh hậu kỳ.
   * @param photos Mảng chuỗi ảnh Data URL đã thu thập
   * Created by: ntan - 06/12/2026
   */
  const handleCapturesComplete = (photos: string[]) => {
    if (!photos || photos.length === 0) return;
    setCapturedImages(photos);
    setActiveMobileFeature(null);
    setIsMobileZoomed(false);
    setIsMobileLightboxOpen(false);
    setStep("customize");
  };

  /**
   * Chọn preset màu phim mới và tự động đồng bộ toàn bộ thanh thông số Lightroom tương ứng với preset đó.
   * @param filter Preset màu vừa được chọn
   * Created by: ntan - 06/12/2026
   */
  const handleSelectFilter = (filter: FilmFilter) => {
    setSelectedFilter(filter);
    setColorGrading(buildGradingFromPreset(filter));
  };

  /**
   * Đặt lại phiên chụp hiện tại và đưa người dùng quay về màn hình cấu hình Kiosk ban đầu.
   * Created by: ntan - 06/12/2026
   */
  const startNewSession = () => {
    setCapturedImages([]);
    setFinalImage("");
    setCaption("");
    setActiveMobileFeature(null);
    setIsMobileZoomed(false);
    setIsMobileLightboxOpen(false);
    setStep("kiosk");
  };

  const activeDimensionsLabel =
    selectedFrameSize.width > 0
      ? `${selectedFrameSize.ratioLabel} (${selectedFrameSize.width} × ${selectedFrameSize.height}px)`
      : `Mặc định (${selectedLayout.width} × ${selectedLayout.height}px)`;

  const activeFrameColorLabel =
    frameAppearance.colorId === "custom"
      ? frameAppearance.backgroundColor.toUpperCase()
      : FRAME_COLOR_PRESETS.find((c) => c.id === frameAppearance.colorId)?.name || "Mặc định";

  const activeFrameStyleLabel =
    FRAME_STYLE_PRESETS.find((s) => s.id === frameAppearance.style)?.name || "Cổ điển";

  const activeMobileFeatureMeta = MOBILE_FEATURE_ITEMS.find((item) => item.id === activeMobileFeature);

  // --- MAIN RETRO PHOTO BOOTH VIEW ---
  return (
    <div className="min-h-screen bg-[#1c1613] text-[#ebdcb9] flex flex-col items-center justify-between p-3 sm:p-4 md:p-8 relative retro-grain">
      {/* Sound toggle */}
      <div
        className={`absolute top-3 right-3 sm:top-4 sm:right-4 items-center gap-3 z-30 ${
          step === "customize" ? "hidden lg:flex" : "flex"
        }`}
      >
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 sm:p-2.5 bg-[#2d241e] hover:bg-[#3d3128] border border-[#523e33] text-zinc-300 rounded-lg transition"
          title={soundEnabled ? "Tắt Âm Click Shutter" : "Bật Âm Click Shutter"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" /> : <VolumeX className="w-4 h-4 sm:w-4.5 sm:h-4.5" />}
        </button>
      </div>

      {/* Header */}
      <header
        className={`text-center max-w-2xl mx-auto ${
          step === "kiosk"
            ? "my-3 sm:my-4"
            : step === "customize"
            ? "hidden lg:block my-4"
            : "my-1.5 sm:my-4"
        }`}
      >
        <p
          className={`text-[10px] sm:text-xs font-mono text-[#d4af37] tracking-widest uppercase mb-1 sm:mb-2 ${
            step === "kiosk" ? "block" : "hidden sm:block"
          }`}
        >
          Phòng Tráng Phim Cổ Điển · Analog &amp; Lightroom Booth
        </p>
        <h1
          className={`font-playfair font-bold tracking-tight text-[#f4ebd0] leading-none ${
            step === "kiosk"
              ? "text-2xl sm:text-3xl md:text-5xl mb-2"
              : "text-xl sm:text-3xl md:text-5xl mb-1 sm:mb-2"
          }`}
        >
          VINTAGE PHOTO BOOTH
        </h1>
        <p
          className={`text-xs md:text-sm text-[#a68973] font-sans max-w-lg mx-auto leading-relaxed ${
            step === "kiosk" ? "block" : "hidden sm:block"
          }`}
        >
          Chọn bố cục và khổ ảnh, chỉnh màu chuyên sâu như Lightroom, tinh chỉnh màn trập, khẩu độ, ISO và xuất ảnh lấy ngay.
        </p>
      </header>

      {/* Main interactive compartment */}
      <main
        className={`flex-1 w-full flex flex-col items-center ${
          step === "customize" ? "max-w-7xl" : "max-w-6xl"
        } ${
          step === "kiosk"
            ? "justify-center my-4 sm:my-6"
            : "justify-start lg:justify-center my-2 sm:my-4 lg:my-6"
        }`}
      >
        {step === "kiosk" ? (
          /* ================= STEP 1: CONFIGURATION KIOSK ================= */
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left side: Layout, Frame Size & Film/Lightroom/Camera Config */}
            <div className="lg:col-span-7 bg-[#231d19] border border-[#3b3026] p-6 rounded-2xl shadow-xl flex flex-col justify-between gap-6">
              <div className="space-y-6">
                {/* 1. Layout Selector */}
                <div>
                  <h2 className="text-base font-space-grotesk font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b3026] pb-3 mb-4 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-500" />
                    1. Chọn Bố Cục Khung Hình
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {LAYOUTS.map((layout) => {
                      const isSelected = selectedLayout.id === layout.id;
                      return (
                        <button
                          key={layout.id}
                          onClick={() => setSelectedLayout(layout)}
                          className={`p-3 rounded-xl border text-left transition flex flex-col justify-between h-26 ${
                            isSelected
                              ? "border-amber-500 bg-amber-500/12 text-white"
                              : "border-[#3d3127] hover:border-[#634e3e] bg-[#1a1512] text-zinc-400"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span
                              className={`text-[10px] font-mono uppercase ${
                                isSelected ? "text-amber-400" : "text-zinc-500"
                              }`}
                            >
                              {layout.id}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                              {layout.photoSlots} ô
                            </span>
                          </div>
                          <div className="my-1 flex items-center justify-center">
                            {layout.id === "polaroid" && (
                              <div className="w-7 h-7 border border-zinc-700 bg-zinc-800 rounded flex items-center justify-center">
                                <div className="w-5 h-4 bg-zinc-900 border border-zinc-700 mb-1" />
                              </div>
                            )}
                            {layout.id === "single" && (
                              <div className="w-6 h-8 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex items-center justify-center">
                                <div className="w-full h-full bg-zinc-900" />
                              </div>
                            )}
                            {layout.id === "filmstrip" && (
                              <div className="w-5 h-8 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex flex-col gap-0.5">
                                <div className="w-full h-1.5 bg-zinc-900" />
                                <div className="w-full h-1.5 bg-zinc-900" />
                                <div className="w-full h-1.5 bg-zinc-900" />
                              </div>
                            )}
                            {layout.id === "strip3" && (
                              <div className="w-6 h-8 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex flex-col gap-0.5">
                                <div className="w-full h-2 bg-zinc-900" />
                                <div className="w-full h-2 bg-zinc-900" />
                                <div className="w-full h-2 bg-zinc-900" />
                              </div>
                            )}
                            {layout.id === "grid2x2" && (
                              <div className="w-7 h-7 border border-zinc-700 bg-zinc-800 rounded p-0.5 grid grid-cols-2 gap-0.5">
                                <div className="bg-zinc-900" />
                                <div className="bg-zinc-900" />
                                <div className="bg-zinc-900" />
                                <div className="bg-zinc-900" />
                              </div>
                            )}
                            {layout.id === "postcard" && (
                              <div className="w-9 h-6 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex gap-0.5">
                                <div className="w-1/2 h-full bg-zinc-900" />
                                <div className="w-1/2 h-full bg-zinc-900" />
                              </div>
                            )}
                          </div>
                          <p className="text-[11px] font-medium leading-tight text-zinc-200 truncate">
                            {layout.vietnameseName}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Frame Size & Color/Style Selector */}
                <div className="space-y-4">
                  <h2 className="text-base font-space-grotesk font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b3026] pb-3 flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-amber-500" />
                    2. Khung Kích Thước, Màu &amp; Style Khung
                  </h2>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {FRAME_SIZES.map((size) => {
                      const isSelected = selectedFrameSize.id === size.id;
                      return (
                        <button
                          key={size.id}
                          type="button"
                          onClick={() => setSelectedFrameSize(size)}
                          className={`min-h-[54px] p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                            isSelected
                              ? "border-amber-500 bg-amber-500/12 text-white"
                              : "border-[#3d3127] hover:border-[#634e3e] bg-[#1a1512] text-zinc-400"
                          }`}
                        >
                          <span
                            className={`text-xs font-mono font-bold tabular-nums ${
                              isSelected ? "text-amber-400" : "text-zinc-200"
                            }`}
                          >
                            {size.ratioLabel}
                          </span>
                          <span className="text-[10px] text-zinc-400 truncate mt-1">
                            {size.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-[#3b3026]/80">
                    <FrameStylePicker
                      appearance={frameAppearance}
                      onChange={setFrameAppearance}
                      variant="dark"
                    />
                  </div>
                </div>

                {/* 3. Presets, Lightroom & Exposure */}
                <div>
                  <h2 className="text-base font-space-grotesk font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b3026] pb-3 mb-4 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-500" />
                    3. Preset Màu, Lightroom &amp; Thông Số Máy Ảnh
                  </h2>

                  <CameraControlsPanel
                    selectedFilter={selectedFilter}
                    onSelectFilter={handleSelectFilter}
                    cameraSettings={cameraSettings}
                    onChangeCameraSettings={setCameraSettings}
                    colorGrading={colorGrading}
                    onChangeColorGrading={setColorGrading}
                  />
                </div>
              </div>
            </div>

            {/* Right side: Camera Booth Summary & Start CTA */}
            <div className="lg:col-span-5 bg-[#231d19] border border-[#3b3026] p-6 md:p-8 rounded-2xl shadow-xl flex flex-col justify-between text-center">
              <div className="flex flex-col items-center my-auto py-4">
                <div className="w-24 h-24 bg-[#14100e] rounded-full border-4 border-[#3d3127] flex items-center justify-center shadow-lg mb-5">
                  <div className="w-12 h-12 bg-zinc-900 rounded-full border border-zinc-700 flex items-center justify-center">
                    <div
                      className="w-5 h-5 rounded-full border border-amber-400/50"
                      style={{
                        background: `linear-gradient(135deg, ${selectedFilter.swatchColors[0]}, ${selectedFilter.swatchColors[1]})`,
                      }}
                    />
                  </div>
                </div>

                <h3 className="text-2xl font-playfair font-bold text-[#f4ebd0] mb-2">
                  Sẵn Sàng Vào Buồng Chụp
                </h3>
                <p className="text-sm text-zinc-400 max-w-sm font-sans leading-relaxed mb-6">
                  Hệ thống đếm ngược <strong>3 giây</strong> cho mỗi kiểu ảnh. Toàn bộ preset, bảng màu Lightroom và khung kích thước đều có thể tinh chỉnh lại trực tiếp sau khi chụp.
                </p>

                <div className="w-full text-left border-t border-[#3b3026] divide-y divide-[#3b3026]/80 text-xs">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Bố cục khung</span>
                    <span className="font-medium text-[#f4ebd0] tabular-nums">
                      {selectedLayout.vietnameseName} ({selectedLayout.photoSlots} kiểu)
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Kích thước ảnh</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {activeDimensionsLabel}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Màu &amp; style khung</span>
                    <span className="font-medium text-amber-400">
                      {activeFrameColorLabel} · {activeFrameStyleLabel}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Preset màu phim</span>
                    <span className="font-medium text-amber-400">{selectedFilter.vietnameseName}</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Thông số chụp</span>
                    <span className="font-mono text-zinc-200 tabular-nums">
                      {getCameraExifSummary(cameraSettings)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep("shooting")}
                className="w-full mt-6 py-4 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white font-space-grotesk font-bold text-base tracking-wider rounded-xl shadow-lg active:scale-[0.99] transition flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Camera className="w-5 h-5" />
                <span>VÀO BUỒNG CHỤP ẢNH</span>
              </button>
            </div>
          </div>
        ) : step === "shooting" ? (
          /* ================= STEP 2: ACTIVE SHOOTING VIEWPORT ================= */
          <RetroWebcam
            layout={selectedLayout}
            filter={selectedFilter}
            onSelectFilter={handleSelectFilter}
            cameraSettings={cameraSettings}
            onChangeCameraSettings={setCameraSettings}
            colorGrading={colorGrading}
            onChangeColorGrading={setColorGrading}
            soundEnabled={soundEnabled}
            onCapturesComplete={handleCapturesComplete}
            onCancel={() => setStep("kiosk")}
          />
        ) : (
          /* ================= STEP 3: CUSTOMIZE LABEL, LIGHTROOM, SIZE & SHARE ================= */
          <>
            {/* DESKTOP (lg+): Classic Two-Column Studio Layout */}
            <div className="hidden lg:flex w-full flex-row gap-7 items-start justify-center">
              {/* Visualizer Frame Preview */}
              <div className="w-[58%] max-w-2xl bg-[#231d19]/95 backdrop-blur-md border border-[#3b3026] p-3.5 rounded-2xl shadow-[0_14px_34px_rgba(0,0,0,0.6)] flex flex-col items-center justify-center sticky top-6 z-30">
                {isCompiling && !finalImage ? (
                  <div className="w-full h-[62vh] flex flex-col items-center justify-center text-center gap-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-amber-500" />
                    <p className="text-xs font-mono text-zinc-400">Đang rọi màu phim và lồng ghép...</p>
                  </div>
                ) : (
                  <div className="relative w-full flex justify-center">
                    <VintageShowcase
                      imageSrc={finalImage}
                      layout={selectedLayout}
                      frameSize={selectedFrameSize}
                    />
                    {isCompiling && finalImage && (
                      <div className="absolute top-2 right-2 px-2 py-1 rounded-md bg-black/75 border border-amber-500/40 text-[10px] font-mono text-amber-300 flex items-center gap-1 pointer-events-none">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Đang xử lý...</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Post-Capture Lightroom / Size / Label / Share Panel */}
              <div className="w-[42%] max-w-lg space-y-6">
                <div className="bg-[#231d19] border border-[#3b3026] rounded-2xl p-5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => setShowPostOptics(!showPostOptics)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <div>
                      <h3 className="text-sm font-space-grotesk font-bold text-[#f4ebd0] flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-amber-400" />
                        <span>Chỉnh Màu Lightroom, Kích Thước &amp; Máy Ảnh</span>
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                        {selectedFilter.vietnameseName} · {selectedFrameSize.ratioLabel}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-amber-400 whitespace-nowrap ml-2">
                      {showPostOptics ? "Thu gọn" : "Mở chỉnh"}
                    </span>
                  </button>

                  {showPostOptics && (
                    <div className="mt-4 pt-4 border-t border-[#3b3026] space-y-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                            Khung kích thước ảnh
                          </span>
                          <span className="font-mono text-amber-400 tabular-nums">
                            {activeDimensionsLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {FRAME_SIZES.map((size) => {
                            const active = selectedFrameSize.id === size.id;
                            return (
                              <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedFrameSize(size)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono tabular-nums transition whitespace-nowrap shrink-0 border ${
                                  active
                                    ? "border-amber-500 bg-amber-500/20 text-amber-300 font-semibold"
                                    : "border-[#3b3026] bg-[#161210] text-zinc-400 hover:text-zinc-200"
                                }`}
                              >
                                {size.ratioLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <CameraControlsPanel
                        selectedFilter={selectedFilter}
                        onSelectFilter={handleSelectFilter}
                        cameraSettings={cameraSettings}
                        onChangeCameraSettings={setCameraSettings}
                        colorGrading={colorGrading}
                        onChangeColorGrading={setColorGrading}
                        compact
                        defaultTab="lightroom"
                      />
                    </div>
                  )}
                </div>

                <FrameCustomizer
                  initialCaption={caption}
                  initialFont={font}
                  initialDate={date}
                  frameAppearance={frameAppearance}
                  onChangeFrameAppearance={setFrameAppearance}
                  onChange={(c, f, d) => {
                    setCaption(c);
                    setFont(f);
                    setDate(d);
                  }}
                  onGenerate={triggerFrameCompilation}
                  isGenerating={isCompiling}
                />

                {finalImage && (
                  <ShareSection finalImage={finalImage} onReset={startNewSession} />
                )}
              </div>
            </div>

            {/* MOBILE (< lg): Zero-Scroll Native Mobile Photo Editor */}
            <div className="lg:hidden fixed inset-0 z-40 bg-[#0f0c0a] flex flex-col overflow-hidden">
              {/* 1. Top Photo Frame (flex-1 dynamically adapts when drawer opens/closes or zooms fullscreen) */}
              <div
                className={`flex-1 min-h-0 flex flex-col transition-all duration-200 ${
                  isMobileZoomed ? "p-1.5" : "px-2.5 pt-2 pb-2"
                }`}
              >
                <div
                  className={`flex-1 min-h-0 w-full border rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden relative transition-all duration-200 ${
                    isMobileZoomed
                      ? "bg-[#120e0c] border-[#3d3025] p-1.5"
                      : "bg-[#161210] border-[#2c221b] p-2"
                  }`}
                >
                  {/* Compact top strip inside frame: Retake + Status on left, Icon-only Download + Zoom side-by-side on right */}
                  <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={startNewSession}
                        title="Chụp bức ảnh mới"
                        aria-label="Chụp bức ảnh mới"
                        className="h-9 px-2.5 rounded-xl bg-[#201915] border border-[#32271f] hover:border-amber-400/60 active:scale-95 text-zinc-200 text-xs font-sans font-medium flex items-center gap-1.5 shrink-0 transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                        <span>Chụp mới</span>
                      </button>
                      <span className="text-[11px] font-mono text-zinc-400 truncate tabular-nums">
                        {isCompiling
                          ? "Đang cập nhật..."
                          : isMobileZoomed
                          ? "Phóng to · Nhấn thu nhỏ để chỉnh"
                          : `${selectedFilter.vietnameseName} · ${selectedFrameSize.ratioLabel}`}
                      </span>
                    </div>

                    {/* Icon-only Download button right next to Zoom button inside the photo frame */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={quickBlobUrl || finalImage || "#"}
                        download={quickFilename}
                        onClick={handleQuickDownloadClick}
                        aria-label="Tải ảnh về máy"
                        title="Tải ảnh về máy"
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition shadow-sm no-underline ${
                          finalImage
                            ? "bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950"
                            : "bg-[#201915] text-zinc-600 pointer-events-none border border-[#32271f]"
                        }`}
                      >
                        <Download className="w-4 h-4 stroke-[2.25]" />
                      </a>

                      <button
                        type="button"
                        onClick={handleMobileZoomToggle}
                        aria-label={isMobileZoomed ? "Zoom nhỏ ảnh lại" : "Phóng to ảnh"}
                        title={isMobileZoomed ? "Zoom nhỏ lại" : "Phóng to ảnh"}
                        className={`w-9 h-9 rounded-xl active:scale-95 border flex items-center justify-center transition ${
                          isMobileZoomed
                            ? "bg-amber-500/20 border-amber-400 text-amber-200"
                            : "bg-[#201915] hover:bg-[#2c221b] border-[#32271f] text-amber-300"
                        }`}
                      >
                        {isMobileZoomed ? (
                          <Minimize2 className="w-4 h-4" />
                        ) : (
                          <Maximize2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Photo Preview Area */}
                  <div className="flex-1 min-h-0 w-full relative flex items-center justify-center overflow-hidden">
                    {isCompiling && !finalImage ? (
                      <div className="flex flex-col items-center justify-center text-center gap-2.5">
                        <RefreshCw className="w-7 h-7 animate-spin text-amber-400" />
                        <p className="text-xs font-mono text-zinc-400">
                          Đang rọi màu phim và lồng ghép...
                        </p>
                      </div>
                    ) : (
                      <VintageShowcase
                        imageSrc={finalImage}
                        layout={selectedLayout}
                        frameSize={selectedFrameSize}
                        fitContainer
                        hideMetaLabel={isMobileZoomed}
                      />
                    )}

                    {isCompiling && finalImage && (
                      <div className="absolute top-1.5 right-1.5 px-2 py-1 rounded-lg bg-black/75 border border-amber-500/40 text-[10px] font-mono text-amber-300 flex items-center gap-1 pointer-events-none">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      </div>
                    )}

                    {quickFeedback && (
                      <div className="absolute bottom-2 left-2 right-2 mx-auto max-w-xs px-3 py-2 rounded-xl bg-black/85 border border-emerald-500/40 text-emerald-200 text-[11px] flex items-center gap-2 shadow-lg">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="leading-snug">{quickFeedback}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Docked Seamless Tool Tray (between Photo Preview & Bottom Tab Bar) */}
              {!isMobileZoomed && activeMobileFeature !== null && activeMobileFeatureMeta && (
                <div className="shrink-0 max-h-[37dvh] bg-[#14100d] border-t border-[#2c221b] rounded-t-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden">
                  {/* Slim Grab-Handle + Minimal Header */}
                  <div className="shrink-0 px-3 pt-1.5 pb-1 flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setActiveMobileFeature(null)}
                      aria-label="Thu gọn thanh chỉnh sửa"
                      className="w-full flex items-center justify-center pb-1 group"
                    >
                      <span className="w-9 h-1 rounded-full bg-zinc-600/80 group-hover:bg-zinc-400 transition" />
                    </button>
                    <div className="w-full flex items-center justify-between gap-2">
                      <h3 className="text-[11px] font-sans font-semibold tracking-wide text-zinc-300 truncate">
                        {activeMobileFeatureMeta.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveMobileFeature(null)}
                        aria-label="Đóng bảng chỉnh sửa"
                        className="w-6 h-6 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#221b16] flex items-center justify-center shrink-0 transition"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 px-3 pb-2.5 pt-0.5 overflow-y-auto no-scrollbar overscroll-contain">
                    {activeMobileFeature === "presets" && (
                      <CameraControlsPanel
                        selectedFilter={selectedFilter}
                        onSelectFilter={handleSelectFilter}
                        cameraSettings={cameraSettings}
                        onChangeCameraSettings={setCameraSettings}
                        colorGrading={colorGrading}
                        onChangeColorGrading={setColorGrading}
                        compact
                        controlledTab="presets"
                        hideTopTabs
                        horizontalLayout
                        previewThumbSrc={capturedImages[0]}
                      />
                    )}

                    {activeMobileFeature === "lightroom" && (
                      <CameraControlsPanel
                        selectedFilter={selectedFilter}
                        onSelectFilter={handleSelectFilter}
                        cameraSettings={cameraSettings}
                        onChangeCameraSettings={setCameraSettings}
                        colorGrading={colorGrading}
                        onChangeColorGrading={setColorGrading}
                        compact
                        controlledTab="lightroom"
                        hideTopTabs
                        horizontalLayout
                        previewThumbSrc={capturedImages[0]}
                      />
                    )}

                    {activeMobileFeature === "exposure" && (
                      <CameraControlsPanel
                        selectedFilter={selectedFilter}
                        onSelectFilter={handleSelectFilter}
                        cameraSettings={cameraSettings}
                        onChangeCameraSettings={setCameraSettings}
                        colorGrading={colorGrading}
                        onChangeColorGrading={setColorGrading}
                        compact
                        controlledTab="exposure"
                        hideTopTabs
                        horizontalLayout
                        previewThumbSrc={capturedImages[0]}
                      />
                    )}

                    {activeMobileFeature === "frame" && (
                      <div className="space-y-2.5">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="text-zinc-300 font-medium shrink-0">Tỉ lệ khung</span>
                            <span className="font-mono text-[11px] text-amber-400 tabular-nums truncate">
                              {activeDimensionsLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                            {FRAME_SIZES.map((size) => {
                              const active = selectedFrameSize.id === size.id;
                              return (
                                <button
                                  key={size.id}
                                  type="button"
                                  onClick={() => setSelectedFrameSize(size)}
                                  className={`h-8 px-3 rounded-lg text-xs font-mono tabular-nums transition whitespace-nowrap shrink-0 border flex items-center gap-1.5 ${
                                    active
                                      ? "border-amber-400 bg-amber-500/15 text-amber-200 font-semibold"
                                      : "border-[#2c221b] bg-[#1c1612] text-zinc-400 hover:text-zinc-200"
                                  }`}
                                >
                                  <span>{size.ratioLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#2c221b]">
                          <FrameStylePicker
                            appearance={frameAppearance}
                            onChange={setFrameAppearance}
                            variant="dark"
                            horizontalLayout
                          />
                        </div>
                      </div>
                    )}

                    {activeMobileFeature === "caption" && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={32}
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="Ghi chú trên khung (VD: Đà Lạt...)"
                            aria-label="Ghi chú trên khung ảnh"
                            className="flex-1 min-w-0 px-3 py-2 bg-[#1c1612] border border-[#2c221b] focus:border-amber-400 rounded-xl text-xs text-[#f4ebd0] placeholder:text-zinc-500 focus:outline-none transition"
                          />
                          <input
                            type="text"
                            maxLength={16}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            placeholder="15 / 07 / 2026"
                            aria-label="Ngày tháng trên khung ảnh"
                            className="w-[108px] shrink-0 px-2.5 py-2 bg-[#1c1612] border border-[#2c221b] focus:border-amber-400 rounded-xl text-xs font-mono text-[#f4ebd0] placeholder:text-zinc-500 focus:outline-none text-center transition"
                          />
                        </div>

                        <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5">
                          {MOBILE_FONT_OPTIONS.map((f) => {
                            const active = font === f.id;
                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setFont(f.id)}
                                className={`relative w-[118px] shrink-0 px-2.5 py-2 rounded-xl border text-left transition flex flex-col justify-between ${
                                  active
                                    ? "border-amber-400 bg-amber-500/15 text-[#fcf9f2]"
                                    : "border-[#2c221b] bg-[#1c1612] text-zinc-300"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase truncate">
                                    {f.name}
                                  </span>
                                  {active && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                  )}
                                </div>
                                <span className={`text-sm truncate mt-0.5 ${f.cssClass}`}>
                                  {f.sample}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. Bottom Single-Row Feature Bar (native editor navigation style) */}
              {!isMobileZoomed && (
                <nav
                  aria-label="Thanh công cụ chỉnh ảnh di động"
                  className="shrink-0 bg-[#0f0c0a] border-t border-[#2a211b] px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
                >
                  <div className="grid grid-cols-5 gap-0.5 items-center">
                    {MOBILE_FEATURE_ITEMS.map((item) => {
                      const isActive = activeMobileFeature === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleMobileFeature(item.id)}
                          className={`relative min-h-[46px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition whitespace-nowrap ${
                            isActive
                              ? "text-amber-300"
                              : "text-zinc-500 hover:text-zinc-300 active:text-zinc-200"
                          }`}
                        >
                          <span
                            className={`w-5 h-0.5 rounded-full transition-all ${
                              isActive ? "bg-amber-400 opacity-100" : "bg-transparent opacity-0"
                            }`}
                          />
                          {item.id === "presets" && <Film className="w-[18px] h-[18px] shrink-0" />}
                          {item.id === "lightroom" && <SunMedium className="w-[18px] h-[18px] shrink-0" />}
                          {item.id === "exposure" && <Sliders className="w-[18px] h-[18px] shrink-0" />}
                          {item.id === "frame" && <Palette className="w-[18px] h-[18px] shrink-0" />}
                          {item.id === "caption" && <Type className="w-[18px] h-[18px] shrink-0" />}
                          <span
                            className={`text-[10px] font-sans tracking-tight truncate max-w-full ${
                              isActive ? "font-semibold" : "font-medium"
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </nav>
              )}

              {/* Fullscreen Zoom & Long-Press Save Lightbox on Mobile */}
              {isMobileLightboxOpen && finalImage && (
                <div
                  className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col items-center justify-between p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Xem ảnh phóng to và lưu về thiết bị"
                >
                  <div className="w-full flex items-center justify-between text-amber-100">
                    <span className="text-xs font-mono tracking-wider uppercase text-amber-300">
                      Chạm giữ ảnh → Lưu vào Ảnh
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsMobileLightboxOpen(false)}
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                      aria-label="Đóng xem ảnh lớn"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden my-3">
                    <img
                      src={quickBlobUrl || finalImage}
                      alt="Vintage Photo Booth Output"
                      className="max-h-full max-w-full w-auto object-contain rounded shadow-2xl select-auto"
                      style={{ WebkitTouchCallout: "default" }}
                    />
                  </div>

                  <div className="w-full max-w-sm flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      {canQuickShare && (
                        <button
                          type="button"
                          onClick={handleQuickNativeShare}
                          className="flex-1 min-h-[44px] py-2.5 px-3 bg-[#2d241e] border border-[#523e33] text-amber-200 font-sans font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>Lưu Thư Viện</span>
                        </button>
                      )}
                      <a
                        href={quickBlobUrl || finalImage}
                        download={quickFilename}
                        className="flex-1 min-h-[44px] py-2.5 px-3 bg-amber-600 hover:bg-amber-500 text-white font-space-grotesk font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition no-underline"
                      >
                        <Download className="w-4 h-4" />
                        <span>Tải File PNG</span>
                      </a>
                    </div>
                    <p className="text-[11px] text-center text-zinc-400">
                      Chạm giữ trực tiếp vào ảnh 2 giây để lưu nhanh vào Thư viện ảnh.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer
        className={`py-6 mt-8 border-t border-[#2d241e] w-full max-w-4xl text-center text-[11px] font-mono text-[#7a614f] flex-col md:flex-row items-center justify-between gap-3 ${
          step === "customize" ? "hidden lg:flex" : "flex"
        }`}
      >
        <p>© 1974 - 2026 VINTAGE PHOTO BOOTH · SÀI GÒN PHIM TRÁNG CHẬM</p>
        <div className="flex items-center gap-1">
          <span>Khám phá hoài niệm cùng</span>
          <Heart className="w-3.5 h-3.5 text-red-800 fill-red-800" />
          <span>phục chế ký ức</span>
        </div>
      </footer>
    </div>
  );
}
