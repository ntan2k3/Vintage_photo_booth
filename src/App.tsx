import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Volume2,
  VolumeX,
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
  Eye,
  Camera,
} from "lucide-react";
import {
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  DEFAULT_FRAME_APPEARANCE,
  FILTERS,
  FRAME_SIZES,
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
import PresetSidebar from "./components/PresetSidebar";
import { compileRetroFrame, computeCompiledDimensions } from "./utils/canvas";
import { displayDateToIso, isoToDisplayDate, openNativeDatePicker } from "./utils/date";
import { buildGradingFromPreset } from "./utils/optics";
import {
  buildDownloadFilename,
  dataUrlToBlob,
  detectDownloadEnvironment,
} from "./utils/download";

type MobileFeatureTab = "presets" | "lightroom" | "exposure" | "frame" | "caption";
type DesktopEditTab = "lightroom" | "exposure" | "frame" | "export";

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

const DESKTOP_EDIT_TABS: {
  id: DesktopEditTab;
  label: string;
}[] = [
  { id: "lightroom", label: "Lightroom" },
  { id: "exposure", label: "Máy ảnh" },
  { id: "frame", label: "Khung & Chữ" },
  { id: "export", label: "Xuất ảnh" },
];

const MOBILE_FONT_OPTIONS = [
  { id: "caveat", name: "Viết tay", cssClass: "font-caveat", sample: "Kỷ niệm đẹp" },
  { id: "special-elite", name: "Đánh chữ", cssClass: "font-special-elite", sample: "SOUVENIR" },
  { id: "playfair", name: "Cổ điển", cssClass: "font-playfair", sample: "CARTE POSTALE" },
  { id: "space-grotesk", name: "Hiện đại", cssClass: "font-space-grotesk", sample: "MEMORIES" },
] as const;

/**
 * Component gốc của ứng dụng Vintage Photo Booth theo bố cục Studio Darkroom toàn màn hình kiểu Lightroom / VSCO.
 * Created by: ntan - 06/12/2026
 */
export default function App() {
  // --- PHOTO BOOTH CORE STATES ---
  const [selectedLayout, setSelectedLayout] = useState<FrameLayout>(LAYOUTS[0]);
  const [selectedFrameSize, setSelectedFrameSize] = useState<FrameSizeOption>(FRAME_SIZES[0]);
  const [frameAppearance, setFrameAppearance] = useState<FrameAppearance>(DEFAULT_FRAME_APPEARANCE);
  const [selectedFilter, setSelectedFilter] = useState<FilmFilter>(FILTERS[0]);
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(DEFAULT_CAMERA_SETTINGS);
  const [colorGrading, setColorGrading] = useState<ColorGrading>(() =>
    buildGradingFromPreset(FILTERS[0])
  );

  const [step, setStep] = useState<"shooting" | "customize">("shooting");
  const [capturedImages, setCapturedImages] = useState<string[]>([]);

  // Customization States
  const [caption, setCaption] = useState<string>("");
  const [font, setFont] = useState<"caveat" | "special-elite" | "playfair" | "space-grotesk">(
    "caveat"
  );
  const [date, setDate] = useState<string>("");

  // Final Compiled Output & Before/After Baseline
  const [finalImage, setFinalImage] = useState<string>("");
  const [originalPreviewImage, setOriginalPreviewImage] = useState<string>("");
  const [isComparingOriginal, setIsComparingOriginal] = useState<boolean>(false);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const compileVersionRef = useRef<number>(0);

  // Studio Desktop Inspector Tab & Fullscreen Preview
  const [desktopEditTab, setDesktopEditTab] = useState<DesktopEditTab>("lightroom");
  const [isDesktopLightboxOpen, setIsDesktopLightboxOpen] = useState<boolean>(false);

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

  // Build Blob URL for instant icon-only download & Web Share API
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
      setBlobOrFallback(createdUrl);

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
      console.error("Failed to create Blob URL:", err);
      setQuickBlobUrl(finalImage);
    }

    function setBlobOrFallback(url: string) {
      setQuickBlobUrl(url);
    }

    return () => {
      if (createdUrl && createdUrl.startsWith("blob:")) {
        setTimeout(() => {
          URL.revokeObjectURL(createdUrl);
        }, 15000);
      }
    };
  }, [finalImage]);

  // Compile unedited original baseline for instant Before/After hold-to-compare
  useEffect(() => {
    if (step !== "customize" || capturedImages.length === 0) {
      setOriginalPreviewImage("");
      return;
    }

    let active = true;
    compileRetroFrame(
      capturedImages,
      FILTERS[0],
      selectedLayout,
      caption,
      font,
      date,
      DEFAULT_CAMERA_SETTINGS,
      DEFAULT_COLOR_GRADING,
      selectedFrameSize,
      frameAppearance,
      { renderMode: "preview" }
    )
      .then((res) => {
        if (active) setOriginalPreviewImage(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [capturedImages, selectedLayout, selectedFrameSize, frameAppearance, caption, font, date, step]);

  // Two-stage compile: fast preview (~50ms) during slider drag, then auto HD export (~180ms)
  useEffect(() => {
    if (step !== "customize" || capturedImages.length === 0) return;

    const version = ++compileVersionRef.current;

    const previewTimer = setTimeout(async () => {
      if (compileVersionRef.current !== version) return;
      setIsCompiling(true);
      try {
        const preview = await compileRetroFrame(
          capturedImages,
          selectedFilter,
          selectedLayout,
          caption,
          font,
          date,
          cameraSettings,
          colorGrading,
          selectedFrameSize,
          frameAppearance,
          { renderMode: "preview" }
        );
        if (compileVersionRef.current === version) {
          setFinalImage(preview);
        }
      } catch (err) {
        console.error("Preview compilation error:", err);
      } finally {
        if (compileVersionRef.current === version) {
          setIsCompiling(false);
        }
      }
    }, 50);

    const hdTimer = setTimeout(async () => {
      if (compileVersionRef.current !== version) return;
      try {
        const hdOutput = await compileRetroFrame(
          capturedImages,
          selectedFilter,
          selectedLayout,
          caption,
          font,
          date,
          cameraSettings,
          colorGrading,
          selectedFrameSize,
          frameAppearance,
          { renderMode: "export" }
        );
        if (compileVersionRef.current === version) {
          setFinalImage(hdOutput);
        }
      } catch (err) {
        console.error("HD compilation error:", err);
      }
    }, 180);

    return () => {
      clearTimeout(previewTimer);
      clearTimeout(hdTimer);
    };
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
   * Tổng hợp lại ảnh thành phẩm ở độ phân giải HD sắc nét mỗi khi người dùng nhấn cập nhật thủ công.
   * Created by: ntan - 06/12/2026
   */
  const triggerFrameCompilation = async () => {
    const version = ++compileVersionRef.current;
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
        frameAppearance,
        { renderMode: "export" }
      );
      if (compileVersionRef.current === version) {
        setFinalImage(compiled);
      }
    } catch (err) {
      console.error("Compilation error:", err);
    } finally {
      if (compileVersionRef.current === version) {
        setIsCompiling(false);
      }
    }
  };

  /**
   * Hiển thị thông báo ngắn gọn khi người dùng nhấn nút tải ảnh nhanh trên khung xem trước mobile.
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
   * Xử lý tải ảnh từ nút icon nhanh trên khung ảnh (hỗ trợ Web Share API trên iOS, fallback chạm giữ và tải Blob).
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
      isIOS &&
      typeof navigator !== "undefined" &&
      /CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);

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
   * Bật/tắt chế độ phóng to ảnh trên mobile.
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
    setDesktopEditTab("lightroom");
    setIsMobileZoomed(false);
    setIsMobileLightboxOpen(false);
    setIsDesktopLightboxOpen(false);
    setIsComparingOriginal(false);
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
   * Đặt lại phiên chụp hiện tại và đưa người dùng quay về buồng chụp ảnh ngay lập tức.
   * Created by: ntan - 06/12/2026
   */
  const startNewSession = () => {
    setCapturedImages([]);
    setFinalImage("");
    setOriginalPreviewImage("");
    setCaption("");
    setActiveMobileFeature(null);
    setIsMobileZoomed(false);
    setIsMobileLightboxOpen(false);
    setIsDesktopLightboxOpen(false);
    setIsComparingOriginal(false);
    setStep("shooting");
  };

  const exportDims = useMemo(
    () => computeCompiledDimensions(selectedLayout, selectedFrameSize, "export"),
    [selectedLayout, selectedFrameSize]
  );
  const targetW = exportDims.outputW;
  const targetH = exportDims.outputH;
  const activeDimensionsLabel = `${selectedFrameSize.ratioLabel} · ${targetW} × ${targetH}px`;

  const activeMobileFeatureMeta = MOBILE_FEATURE_ITEMS.find(
    (item) => item.id === activeMobileFeature
  );

  const stageImageSrc =
    isComparingOriginal && originalPreviewImage ? originalPreviewImage : finalImage;

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#0b0b0d] text-zinc-100 flex flex-col">
      {/* DESKTOP MINIMAL STUDIO TOP BAR (3 Clean Zones) */}
      <header className="hidden lg:flex h-12 shrink-0 px-5 border-b border-[#222227] bg-[#101013] items-center justify-between gap-8 z-30">
        {/* Zone 1: Single-line Brand Wordmark */}
        <span className="font-playfair font-bold text-lg tracking-tight text-zinc-100 whitespace-nowrap shrink-0">
          Vintage Photo Booth
        </span>

        {/* Zone 2: Unboxed Studio Metadata */}
        <div className="flex items-center gap-2.5 text-xs text-zinc-400 font-mono tabular-nums whitespace-nowrap truncate">
          <span className="text-zinc-200 font-sans font-medium">
            {step === "shooting" ? "Phòng chụp" : "Hậu kỳ"}
          </span>
          <span aria-hidden="true">·</span>
          <span>{selectedLayout.vietnameseName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-400">{selectedFilter.vietnameseName}</span>
          {step === "customize" && (
            <>
              <span aria-hidden="true">·</span>
              <span>{activeDimensionsLabel}</span>
            </>
          )}
        </div>

        {/* Zone 3: Sound & Primary Contextual Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-8 h-8 bg-[#18181c] hover:bg-[#222229] border border-[#2a2a32] text-zinc-200 rounded-lg transition flex items-center justify-center shrink-0"
            title={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
            aria-label={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-500" />
            )}
          </button>

          {step === "customize" && (
            <button
              type="button"
              onClick={startNewSession}
              className="h-8 px-3 bg-[#18181c] hover:bg-[#222229] border border-[#2a2a32] text-zinc-200 text-xs font-medium rounded-lg transition flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span>Chụp mới</span>
            </button>
          )}
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <main className="flex-1 min-h-0 w-full flex overflow-hidden">
        {step === "shooting" ? (
          <RetroWebcam
            layout={selectedLayout}
            onSelectLayout={setSelectedLayout}
            filter={selectedFilter}
            onSelectFilter={handleSelectFilter}
            cameraSettings={cameraSettings}
            onChangeCameraSettings={setCameraSettings}
            colorGrading={colorGrading}
            onChangeColorGrading={setColorGrading}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onCapturesComplete={handleCapturesComplete}
          />
        ) : (
          <>
            {/* DESKTOP (lg+): 3-Zone Pro Minimalist Darkroom Studio */}
            <div className="hidden lg:flex w-full h-full overflow-hidden bg-[#09090b]">
              {/* 1. LEFT RAIL: Live Preset Filmstrip */}
              <div className="w-[272px] xl:w-[292px] shrink-0 h-full border-r border-[#222227] bg-[#111114]">
                <PresetSidebar
                  selectedFilter={selectedFilter}
                  onSelectFilter={handleSelectFilter}
                  previewThumbSrc={capturedImages[0]}
                />
              </div>

              {/* 2. CENTER CANVAS: Full-Height Artwork Stage + Before/After + Bottom Filmstrip */}
              <div className="flex-1 min-w-0 h-full flex flex-col bg-[#09090b] overflow-hidden">
                {/* Stage Toolbar */}
                <div className="shrink-0 px-4 py-2 border-b border-[#222227] bg-[#0e0e11] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono tabular-nums">
                    <span className="text-zinc-200 font-sans font-medium">
                      {isComparingOriginal ? "Ảnh gốc" : selectedFilter.vietnameseName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {targetW} × {targetH}px
                    </span>
                    {isCompiling && (
                      <span className="inline-flex items-center gap-1 text-amber-400 ml-1">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Đang xuất...</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onMouseDown={() => setIsComparingOriginal(true)}
                      onMouseUp={() => setIsComparingOriginal(false)}
                      onMouseLeave={() => setIsComparingOriginal(false)}
                      onTouchStart={() => setIsComparingOriginal(true)}
                      onTouchEnd={() => setIsComparingOriginal(false)}
                      disabled={!originalPreviewImage}
                      title="Nhấn giữ để so sánh với ảnh gốc"
                      className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition select-none whitespace-nowrap disabled:opacity-40 ${
                        isComparingOriginal
                          ? "border-amber-400 bg-amber-500/20 text-amber-300"
                          : "border-[#2a2a32] bg-[#18181c] text-zinc-200 hover:border-zinc-500"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Giữ xem gốc</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsDesktopLightboxOpen(true)}
                      disabled={!finalImage}
                      className="h-8 px-2.5 rounded-lg border border-[#2a2a32] bg-[#18181c] hover:border-zinc-500 text-zinc-200 text-xs flex items-center gap-1.5 transition whitespace-nowrap disabled:opacity-40"
                      title="Xem ảnh toàn màn hình"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Phóng to</span>
                    </button>

                    <a
                      href={quickBlobUrl || finalImage || "#"}
                      download={quickFilename}
                      onClick={handleQuickDownloadClick}
                      className={`h-8 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition no-underline whitespace-nowrap ${
                        finalImage
                          ? "bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md"
                          : "bg-zinc-800 text-zinc-500 pointer-events-none"
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải ảnh</span>
                    </a>
                  </div>
                </div>

                {/* Main Artwork Canvas */}
                <div className="flex-1 min-h-0 p-4 xl:p-6 flex items-center justify-center overflow-hidden relative">
                  {isCompiling && !stageImageSrc ? (
                    <div className="flex flex-col items-center justify-center text-center gap-3">
                      <RefreshCw className="w-7 h-7 animate-spin text-amber-400" />
                      <p className="text-xs font-mono text-zinc-400">
                        Đang rọi màu phim và lồng ghép...
                      </p>
                    </div>
                  ) : (
                    <VintageShowcase
                      imageSrc={stageImageSrc}
                      layout={selectedLayout}
                      frameSize={selectedFrameSize}
                      fitContainer
                      hideMetaLabel
                    />
                  )}

                  {isComparingOriginal && (
                    <div className="absolute top-4 left-4 px-2.5 py-1 rounded bg-black/75 border border-amber-400/50 text-[11px] font-mono text-amber-300 pointer-events-none">
                      ẢNH GỐC (BEFORE)
                    </div>
                  )}
                </div>

                {/* Bottom Captured Filmstrip */}
                {capturedImages.length > 0 && (
                  <div className="shrink-0 border-t border-[#222227] bg-[#0d0d10] px-4 py-2 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-mono text-zinc-500 mr-1 whitespace-nowrap">
                      Cuộn phim ({capturedImages.length})
                    </span>
                    {capturedImages.map((src, i) => (
                      <div
                        key={i}
                        className="relative w-12 h-9 rounded-sm overflow-hidden border border-[#2c2c34] shrink-0 bg-black"
                      >
                        <img
                          src={src}
                          alt={`Frame ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0 right-0 px-1 bg-black/80 text-[8px] font-mono text-zinc-200">
                          {i + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. RIGHT INSPECTOR RAIL: Single-Column Unified Tabs */}
              <aside
                aria-label="Bảng chỉnh sửa hậu kỳ"
                className="w-[348px] xl:w-[380px] shrink-0 h-full border-l border-[#222227] bg-[#111114] flex flex-col overflow-hidden"
              >
                {/* Segmented Studio Inspector Tabs */}
                <div className="shrink-0 p-3 border-b border-[#222227] bg-[#0e0e11]">
                  <div className="grid grid-cols-4 gap-1 p-1 bg-[#16161a] border border-[#24242b] rounded-lg">
                    {DESKTOP_EDIT_TABS.map((t) => {
                      const active = desktopEditTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setDesktopEditTab(t.id)}
                          className={`h-8 px-1.5 rounded-md text-[11px] font-semibold transition whitespace-nowrap ${
                            active
                              ? "bg-amber-500 text-zinc-950 shadow-sm"
                              : "text-zinc-400 hover:text-zinc-100"
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tab Body */}
                <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
                  {(desktopEditTab === "lightroom" || desktopEditTab === "exposure") && (
                    <CameraControlsPanel
                      selectedFilter={selectedFilter}
                      onSelectFilter={handleSelectFilter}
                      cameraSettings={cameraSettings}
                      onChangeCameraSettings={setCameraSettings}
                      colorGrading={colorGrading}
                      onChangeColorGrading={setColorGrading}
                      compact
                      hidePresetsTab
                      hideTopTabs
                      controlledTab={desktopEditTab}
                    />
                  )}

                  {desktopEditTab === "frame" && (
                    <div className="space-y-4">
                      {/* Aspect Ratio Picker */}
                      <div className="space-y-2 pb-4 border-b border-[#222227]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-200 font-semibold flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Khung kích thước</span>
                          </span>
                          <span className="font-mono text-[11px] text-amber-300 tabular-nums">
                            {selectedFrameSize.ratioLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {FRAME_SIZES.map((size) => {
                            const active = selectedFrameSize.id === size.id;
                            return (
                              <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedFrameSize(size)}
                                className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono tabular-nums transition whitespace-nowrap border ${
                                  active
                                    ? "border-amber-400 bg-amber-500/15 text-amber-300 font-semibold"
                                    : "border-[#26262e] bg-[#16161a] text-zinc-400 hover:text-zinc-200"
                                }`}
                              >
                                {size.ratioLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <FrameCustomizer
                        variant="dark"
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
                    </div>
                  )}

                  {desktopEditTab === "export" && finalImage && (
                    <ShareSection
                      variant="dark"
                      finalImage={finalImage}
                      onReset={startNewSession}
                    />
                  )}
                </div>
              </aside>
            </div>

            {/* DESKTOP FULLSCREEN LIGHTBOX */}
            {isDesktopLightboxOpen && stageImageSrc && (
              <div
                className="hidden lg:flex fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex-col items-center justify-between p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Xem ảnh phóng to"
              >
                <div className="w-full max-w-5xl flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-300 tabular-nums">
                    {selectedLayout.vietnameseName} · {selectedFilter.vietnameseName} · {targetW} ×{" "}
                    {targetH}px
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsDesktopLightboxOpen(false)}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                    aria-label="Đóng xem phóng to"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 min-h-0 w-full flex items-center justify-center my-4">
                  <img
                    src={stageImageSrc}
                    alt="Compiled Retro Output"
                    className="max-h-full max-w-full object-contain rounded shadow-2xl"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={quickBlobUrl || finalImage}
                    download={quickFilename}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-bold text-xs rounded-lg flex items-center gap-2 transition no-underline"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải Ảnh PNG</span>
                  </a>
                </div>
              </div>
            )}

            {/* MOBILE (< lg): Zero-Scroll Native Mobile Photo Editor */}
            <div className="lg:hidden fixed inset-0 z-40 bg-[#0b0b0d] text-zinc-100 flex flex-col overflow-hidden">
              {/* 1. Top Photo Frame */}
              <div
                className={`flex-1 min-h-0 flex flex-col transition-all duration-200 ${
                  isMobileZoomed ? "p-1.5" : "px-2.5 pt-2 pb-2"
                }`}
              >
                <div
                  className={`flex-1 min-h-0 w-full border rounded-2xl shadow-2xl flex flex-col overflow-hidden relative transition-all duration-200 ${
                    isMobileZoomed
                      ? "bg-[#0e0e11] border-[#26262e] p-1.5"
                      : "bg-[#111114] border-[#222227] p-2"
                  }`}
                >
                  {/* Compact top strip inside frame */}
                  <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={startNewSession}
                        title="Chụp bức ảnh mới"
                        aria-label="Chụp bức ảnh mới"
                        className="h-9 px-2.5 rounded-xl bg-[#18181c] border border-[#2a2a32] hover:border-amber-500/60 active:scale-95 text-zinc-200 text-xs font-sans font-medium flex items-center gap-1.5 shrink-0 transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                        <span>Chụp mới</span>
                      </button>
                      <span className="text-[11px] font-mono text-zinc-400 truncate tabular-nums">
                        {isCompiling
                          ? "Đang cập nhật..."
                          : isComparingOriginal
                          ? "Ảnh gốc"
                          : isMobileZoomed
                          ? "Phóng to"
                          : `${selectedFilter.vietnameseName} · ${selectedFrameSize.ratioLabel}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onMouseDown={() => setIsComparingOriginal(true)}
                        onMouseUp={() => setIsComparingOriginal(false)}
                        onMouseLeave={() => setIsComparingOriginal(false)}
                        onTouchStart={() => setIsComparingOriginal(true)}
                        onTouchEnd={() => setIsComparingOriginal(false)}
                        disabled={!originalPreviewImage}
                        aria-label="Giữ để xem ảnh gốc"
                        title="Giữ xem ảnh gốc"
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition ${
                          isComparingOriginal
                            ? "bg-amber-500/20 border-amber-400 text-amber-300"
                            : "bg-[#18181c] border-[#2a2a32] text-zinc-200"
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <a
                        href={quickBlobUrl || finalImage || "#"}
                        download={quickFilename}
                        onClick={handleQuickDownloadClick}
                        aria-label="Tải ảnh về máy"
                        title="Tải ảnh về máy"
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition shadow-md no-underline ${
                          finalImage
                            ? "bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950"
                            : "bg-zinc-800 text-zinc-500 pointer-events-none"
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
                            ? "bg-amber-500/20 border-amber-400 text-amber-300"
                            : "bg-[#18181c] hover:bg-[#222229] border-[#2a2a32] text-zinc-200"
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
                  <div className="flex-1 min-h-0 w-full relative flex items-center justify-center overflow-hidden bg-[#060608] rounded-xl p-1.5 border border-[#1d1d22]">
                    {isCompiling && !stageImageSrc ? (
                      <div className="flex flex-col items-center justify-center text-center gap-2.5">
                        <RefreshCw className="w-7 h-7 animate-spin text-amber-400" />
                        <p className="text-xs font-mono text-zinc-400">
                          Đang rọi màu phim và lồng ghép...
                        </p>
                      </div>
                    ) : (
                      <VintageShowcase
                        imageSrc={stageImageSrc}
                        layout={selectedLayout}
                        frameSize={selectedFrameSize}
                        fitContainer
                        hideMetaLabel={isMobileZoomed}
                      />
                    )}

                    {isCompiling && stageImageSrc && (
                      <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/75 border border-amber-500/40 text-[10px] font-mono text-amber-300 flex items-center gap-1 pointer-events-none">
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

              {/* 2. Docked Seamless Tool Tray */}
              {!isMobileZoomed && activeMobileFeature !== null && activeMobileFeatureMeta && (
                <div className="shrink-0 max-h-[37dvh] bg-[#111114] border-t border-[#222227] rounded-t-2xl shadow-[0_-12px_32px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
                  <div className="shrink-0 px-3 pt-1.5 pb-1 flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setActiveMobileFeature(null)}
                      aria-label="Thu gọn thanh chỉnh sửa"
                      className="w-full flex items-center justify-center pb-1 group"
                    >
                      <span className="w-9 h-1 rounded-full bg-zinc-700 group-hover:bg-zinc-500 transition" />
                    </button>
                    <div className="w-full flex items-center justify-between gap-2">
                      <h3 className="text-[11px] font-sans font-semibold tracking-wide text-zinc-200 truncate">
                        {activeMobileFeatureMeta.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveMobileFeature(null)}
                        aria-label="Đóng bảng chỉnh sửa"
                        className="w-6 h-6 rounded-md text-zinc-400 hover:text-white hover:bg-[#1e1e24] flex items-center justify-center shrink-0 transition"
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
                            <span className="text-zinc-200 font-semibold shrink-0">Tỉ lệ khung</span>
                            <span className="font-mono text-[11px] text-amber-300 tabular-nums truncate">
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
                                      ? "border-amber-400 bg-amber-500/15 text-amber-300 font-semibold"
                                      : "border-[#26262e] bg-[#16161a] text-zinc-400 hover:text-zinc-200"
                                  }`}
                                >
                                  <span>{size.ratioLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#222227]">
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
                            className="flex-1 min-w-0 px-3 py-2 bg-[#16161a] border border-[#2a2a32] focus:border-amber-400 rounded-xl text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition"
                          />
                          <input
                            type="date"
                            value={displayDateToIso(date)}
                            onChange={(e) => setDate(isoToDisplayDate(e.target.value))}
                            onClick={(e) => openNativeDatePicker(e.currentTarget)}
                            aria-label="Chọn ngày tháng trên khung ảnh"
                            className="w-[132px] shrink-0 px-2.5 py-2 bg-[#16161a] border border-[#2a2a32] focus:border-amber-400 rounded-xl text-xs font-mono text-zinc-100 focus:outline-none transition cursor-pointer [color-scheme:dark]"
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
                                    ? "border-amber-400 bg-amber-500/15 text-zinc-100"
                                    : "border-[#26262e] bg-[#16161a] text-zinc-300"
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

              {/* 3. Bottom Single-Row Feature Bar */}
              {!isMobileZoomed && (
                <nav
                  aria-label="Thanh công cụ chỉnh ảnh di động"
                  className="shrink-0 bg-[#101013] border-t border-[#222227] px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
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
                              : "text-zinc-400 hover:text-zinc-200 active:text-white"
                          }`}
                        >
                          <span
                            className={`w-5 h-0.5 rounded-full transition-all ${
                              isActive ? "bg-amber-400 opacity-100" : "bg-transparent opacity-0"
                            }`}
                          />
                          {item.id === "presets" && <Film className="w-[18px] h-[18px] shrink-0" />}
                          {item.id === "lightroom" && (
                            <SunMedium className="w-[18px] h-[18px] shrink-0" />
                          )}
                          {item.id === "exposure" && (
                            <Sliders className="w-[18px] h-[18px] shrink-0" />
                          )}
                          {item.id === "frame" && (
                            <Palette className="w-[18px] h-[18px] shrink-0" />
                          )}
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
                  <div className="w-full flex items-center justify-between text-zinc-200">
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
                          className="flex-1 min-h-[44px] py-2.5 px-3 bg-[#18181c] border border-[#2c2c34] text-amber-300 font-sans font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>Lưu Thư Viện</span>
                        </button>
                      )}
                      <a
                        href={quickBlobUrl || finalImage}
                        download={quickFilename}
                        className="flex-1 min-h-[44px] py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition no-underline"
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
    </div>
  );
}
