import { useState, useEffect } from "react";
import {
  Camera,
  Layers,
  Volume2,
  VolumeX,
  Download,
  Heart,
  ArrowLeft,
  RefreshCw,
  Sliders,
  Maximize2,
} from "lucide-react";
import {
  DEFAULT_CAMERA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  FILTERS,
  FRAME_SIZES,
  LAYOUTS,
  LENSES,
} from "./data";
import {
  CameraSettings,
  ColorGrading,
  FilmFilter,
  FrameLayout,
  FrameSizeOption,
  LensPreset,
} from "./types";
import RetroWebcam from "./components/RetroWebcam";
import FrameCustomizer from "./components/FrameCustomizer";
import ShareSection from "./components/ShareSection";
import VintageShowcase from "./components/VintageShowcase";
import CameraControlsPanel from "./components/CameraControlsPanel";
import { compileRetroFrame } from "./utils/canvas";
import { getCameraExifSummary } from "./utils/optics";

/**
 * Component gốc của ứng dụng Vintage Photo Booth, quản lý luồng Kiosk -> Chụp ảnh -> Hậu kỳ và trang xem ảnh chia sẻ.
 * Created by: ntan - 06/12/2026
 */
export default function App() {
  // --- STATE-BASED ROUTER FOR SHARE PAGE ---
  const [isSharePage, setIsSharePage] = useState<boolean>(false);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [sharedImage, setSharedImage] = useState<string | null>(null);
  const [loadingShare, setLoadingShare] = useState<boolean>(false);
  const [shareError, setShareError] = useState<string | null>(null);

  // --- PHOTO BOOTH CORE STATES ---
  const [selectedLayout, setSelectedLayout] = useState<FrameLayout>(LAYOUTS[0]);
  const [selectedFrameSize, setSelectedFrameSize] = useState<FrameSizeOption>(FRAME_SIZES[0]);
  const [selectedFilter, setSelectedFilter] = useState<FilmFilter>(FILTERS[1]); // Kodak Portra 400
  const [selectedLens, setSelectedLens] = useState<LensPreset>(LENSES[0]); // 35mm Classic Prime
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(DEFAULT_CAMERA_SETTINGS);
  const [colorGrading, setColorGrading] = useState<ColorGrading>(DEFAULT_COLOR_GRADING);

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

  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/share/")) {
      const id = path.split("/share/")[1];
      if (id) {
        setIsSharePage(true);
        setSharedId(id);
        fetchSharedPhoto(id);
      }
    }

    const today = new Date();
    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yyyy = today.getFullYear();
    setDate(`${dd} / ${mm} / ${yyyy}`);
  }, []);

  /**
   * Tải dữ liệu bức ảnh đã được chia sẻ từ máy chủ theo mã định danh trên đường dẫn URL.
   * @param id Mã chia sẻ duy nhất của bức ảnh
   * Created by: ntan - 06/12/2026
   */
  const fetchSharedPhoto = async (id: string) => {
    setLoadingShare(true);
    setShareError(null);
    try {
      const res = await fetch(`/api/share/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSharedImage(data.image);
      } else {
        setShareError("Bức ảnh này không tồn tại hoặc đã hết hạn lưu trữ sau 24 giờ.");
      }
    } catch {
      setShareError("Không thể kết nối tới máy chủ. Vui lòng thử lại sau.");
    } finally {
      setLoadingShare(false);
    }
  };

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
    selectedFilter,
    selectedLens,
    cameraSettings,
    colorGrading,
    step,
    capturedImages,
  ]);

  /**
   * Tổng hợp lại ảnh thành phẩm mỗi khi thông số màu, ống kính, khung kích thước hoặc chú thích thay đổi.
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
        selectedLens,
        cameraSettings,
        colorGrading,
        selectedFrameSize
      );
      setFinalImage(compiled);
    } catch (err) {
      console.error("Compilation error:", err);
    } finally {
      setIsCompiling(false);
    }
  };

  /**
   * Nhận bộ ảnh vừa chụp hoặc tải lên xong và chuyển sang bước tùy chỉnh hậu kỳ.
   * @param photos Mảng chuỗi ảnh Data URL đã thu thập
   * Created by: ntan - 06/12/2026
   */
  const handleCapturesComplete = (photos: string[]) => {
    if (!photos || photos.length === 0) return;
    setCapturedImages(photos);
    setStep("customize");
  };

  /**
   * Đặt lại phiên chụp hiện tại và đưa người dùng quay về màn hình cấu hình Kiosk ban đầu.
   * Created by: ntan - 06/12/2026
   */
  const startNewSession = () => {
    setCapturedImages([]);
    setFinalImage("");
    setCaption("");
    setStep("kiosk");
  };

  /**
   * Kích hoạt tải xuống bức ảnh kỷ niệm trên trang liên kết chia sẻ.
   * Created by: ntan - 06/12/2026
   */
  const handleDownloadShared = () => {
    if (!sharedImage) return;
    const link = document.createElement("a");
    link.download = `shared-vintage-photo-${sharedId}.png`;
    link.href = sharedImage;
    link.click();
  };

  const activeDimensionsLabel =
    selectedFrameSize.width > 0
      ? `${selectedFrameSize.ratioLabel} (${selectedFrameSize.width} × ${selectedFrameSize.height}px)`
      : `Mặc định (${selectedLayout.width} × ${selectedLayout.height}px)`;

  // --- RENDERING SHARED PAGE ---
  if (isSharePage) {
    return (
      <div className="min-h-screen bg-[#1c1613] text-[#ebdcb9] flex flex-col justify-between items-center p-4 md:p-8 retro-grain">
        <header className="text-center max-w-xl mx-auto my-6">
          <h1 className="text-2xl md:text-3xl font-playfair font-bold tracking-tight text-[#f4ebd0] mb-1">
            VINTAGE PHOTO BOOTH
          </h1>
          <p className="text-xs font-mono uppercase tracking-widest text-[#845e41]">
            Hồi Ức Được Gửi Từ Quá Khứ
          </p>
        </header>

        <main className="flex-1 w-full max-w-lg flex flex-col items-center justify-center my-4">
          {loadingShare ? (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <RefreshCw className="w-10 h-10 animate-spin text-amber-500" />
              <p className="font-mono text-xs text-zinc-400">Đang tráng rọi phim từ máy chủ...</p>
            </div>
          ) : shareError ? (
            <div className="bg-[#2d241e] border border-red-900/40 p-8 rounded-2xl text-center shadow-lg">
              <h3 className="font-bold font-space-grotesk text-red-400 text-lg mb-2">Ống Kính Đã Mờ</h3>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-sm mb-6">{shareError}</p>
              <a
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-800 hover:bg-amber-700 text-white rounded-xl text-sm font-space-grotesk font-bold transition-all shadow-md"
              >
                <ArrowLeft className="w-4 h-4" /> Tạo Bức Ảnh Khác
              </a>
            </div>
          ) : sharedImage ? (
            <div className="w-full flex flex-col items-center gap-6">
              <div className="relative w-full max-w-[340px] bg-[#FAF8F5] p-3 md:p-4 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-[#e2d4be]/60 rotate-[-1deg]">
                <div className="absolute inset-0 pointer-events-none rounded-lg z-20 retro-grain opacity-40" />
                <img
                  src={sharedImage}
                  alt="Shared photobooth memories"
                  className="w-full object-contain rounded-sm"
                />
              </div>

              <div className="w-full max-w-xs space-y-3">
                <button
                  onClick={handleDownloadShared}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-amber-700 to-amber-900 hover:brightness-110 text-[#fcf9f2] font-space-grotesk font-bold text-base rounded-xl shadow-lg active:scale-95 transition"
                >
                  <Download className="w-5 h-5" /> TẢI ẢNH VỀ ĐIỆN THOẠI
                </button>

                <a
                  href="/"
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-[#2d241e] hover:bg-[#3d3128] border border-[#523e33] text-[#ebdcb9] font-space-grotesk font-medium text-sm rounded-xl transition"
                >
                  <Camera className="w-4 h-4" /> TỰ CHỤP ẢNH RETRO
                </a>
              </div>
            </div>
          ) : null}
        </main>

        <footer className="py-6 text-center text-[10px] font-mono text-[#5c493b] flex items-center gap-1">
          <span>Made with</span>
          <Heart className="w-3 h-3 text-red-800 fill-red-800" />
          <span>at Antique Photo Booth</span>
        </footer>
      </div>
    );
  }

  // --- MAIN RETRO PHOTO BOOTH VIEW ---
  return (
    <div className="min-h-screen bg-[#1c1613] text-[#ebdcb9] flex flex-col items-center justify-between p-4 md:p-8 relative retro-grain">
      {/* Sound toggle */}
      <div className="absolute top-4 right-4 flex items-center gap-3 z-30">
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2.5 bg-[#2d241e] hover:bg-[#3d3128] border border-[#523e33] text-zinc-300 rounded-lg transition"
          title={soundEnabled ? "Tắt Âm Click Shutter" : "Bật Âm Click Shutter"}
        >
          {soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
        </button>
      </div>

      {/* Header */}
      <header className="text-center max-w-2xl mx-auto my-4">
        <p className="text-xs font-mono text-[#d4af37] tracking-widest uppercase mb-2">
          Phòng Tráng Phim Cổ Điển · Analog &amp; Lightroom Booth
        </p>
        <h1 className="text-3xl md:text-5xl font-playfair font-bold tracking-tight text-[#f4ebd0] mb-2 leading-none">
          VINTAGE PHOTO BOOTH
        </h1>
        <p className="text-xs md:text-sm text-[#a68973] font-sans max-w-lg mx-auto leading-relaxed">
          Chọn bố cục và khổ ảnh, gắn ống kính, chỉnh màu chuyên sâu như Lightroom, tinh chỉnh màn trập, khẩu độ, ISO và xuất ảnh lấy ngay.
        </p>
      </header>

      {/* Main interactive compartment */}
      <main className="flex-1 w-full max-w-6xl flex flex-col items-center justify-center my-6">
        {step === "kiosk" ? (
          /* ================= STEP 1: CONFIGURATION KIOSK ================= */
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left side: Layout, Frame Size & Film/Lightroom/Lens/Camera Config */}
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

                {/* 2. Frame Size / Aspect Ratio Selector */}
                <div>
                  <h2 className="text-base font-space-grotesk font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b3026] pb-3 mb-4 flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-amber-500" />
                    2. Khung Kích Thước Ảnh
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
                </div>

                {/* 3. Presets, Lightroom, Lens & Exposure */}
                <div>
                  <h2 className="text-base font-space-grotesk font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b3026] pb-3 mb-4 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-500" />
                    3. Preset Màu, Lightroom, Ống Kính &amp; Thông Số
                  </h2>

                  <CameraControlsPanel
                    selectedFilter={selectedFilter}
                    onSelectFilter={setSelectedFilter}
                    selectedLens={selectedLens}
                    onSelectLens={setSelectedLens}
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
                  Hệ thống đếm ngược <strong>3 giây</strong> cho mỗi kiểu ảnh. Toàn bộ preset, bảng màu Lightroom, ống kính và khung kích thước đều có thể tinh chỉnh lại trực tiếp sau khi chụp.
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
                    <span className="text-zinc-400">Preset màu phim</span>
                    <span className="font-medium text-amber-400">{selectedFilter.vietnameseName}</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Ống kính</span>
                    <span className="font-medium text-amber-400">
                      {selectedLens.vietnameseName} · {selectedLens.focalLabel}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-zinc-400">Thông số chụp</span>
                    <span className="font-mono text-zinc-200 tabular-nums">
                      {getCameraExifSummary(selectedLens, cameraSettings)}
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
            onSelectFilter={setSelectedFilter}
            lens={selectedLens}
            onSelectLens={setSelectedLens}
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
          <div className="w-full flex flex-col lg:flex-row gap-8 items-start justify-center">
            {/* Visualizer Frame Preview */}
            <div className="flex-1 max-w-md w-full bg-[#231d19] border border-[#3b3026] p-4 rounded-2xl shadow-xl flex items-center justify-center lg:sticky lg:top-6">
              {isCompiling && !finalImage ? (
                <div className="w-full aspect-[1/1.2] flex flex-col items-center justify-center text-center gap-3">
                  <RefreshCw className="w-8 h-8 animate-spin text-amber-500" />
                  <p className="text-xs font-mono text-zinc-400">Đang rọi màu phim và lồng ghép...</p>
                </div>
              ) : (
                <VintageShowcase
                  imageSrc={finalImage}
                  layout={selectedLayout}
                  frameSize={selectedFrameSize}
                />
              )}
            </div>

            {/* Post-Capture Lightroom / Size / Label / Share Panel */}
            <div className="flex-1 max-w-lg w-full space-y-6">
              <div className="bg-[#231d19] border border-[#3b3026] rounded-2xl p-5 shadow-xl">
                <button
                  type="button"
                  onClick={() => setShowPostOptics(!showPostOptics)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div>
                    <h3 className="text-sm font-space-grotesk font-bold text-[#f4ebd0] flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-amber-400" />
                      <span>Chỉnh Màu Lightroom, Kích Thước &amp; Lens</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                      {selectedFilter.vietnameseName} · {selectedLens.vietnameseName} ·{" "}
                      {selectedFrameSize.ratioLabel}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-amber-400 whitespace-nowrap ml-2">
                    {showPostOptics ? "Thu gọn" : "Mở chỉnh"}
                  </span>
                </button>

                {showPostOptics && (
                  <div className="mt-4 pt-4 border-t border-[#3b3026] space-y-5">
                    {/* Quick Frame Size Switcher in Post-Processing */}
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
                      onSelectFilter={setSelectedFilter}
                      selectedLens={selectedLens}
                      onSelectLens={setSelectedLens}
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
        )}
      </main>

      <footer className="py-6 mt-8 border-t border-[#2d241e] w-full max-w-4xl text-center text-[11px] font-mono text-[#7a614f] flex flex-col md:flex-row items-center justify-between gap-3">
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
