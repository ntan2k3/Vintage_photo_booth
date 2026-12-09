import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle,
  ChevronDown,
  Film,
  Layers,
  RefreshCw,
  Sliders,
  Sparkles,
  SunMedium,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LAYOUTS } from "../data";
import { CameraSettings, ColorGrading, FilmFilter, FrameLayout } from "../types";
import {
  buildCombinedCssFilter,
  computeEffectiveEdgeBlur,
  computeGradingOverlays,
  computeGrainIntensity,
  computeKelvinTint,
  computeSlowShutterFactor,
  getCameraExifSummary,
} from "../utils/optics";
import CameraControlsPanel from "./CameraControlsPanel";

interface RetroWebcamProps {
  layout: FrameLayout;
  onSelectLayout: (layout: FrameLayout) => void;
  filter: FilmFilter;
  onSelectFilter: (filter: FilmFilter) => void;
  cameraSettings: CameraSettings;
  onChangeCameraSettings: (settings: CameraSettings) => void;
  colorGrading: ColorGrading;
  onChangeColorGrading: (grading: ColorGrading) => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onCapturesComplete: (photos: string[]) => void;
}

type MobileBoothTool = "presets" | "lightroom" | "exposure" | "layout" | "upload";

const MOBILE_BOOTH_ITEMS: {
  id: MobileBoothTool;
  label: string;
  title: string;
}[] = [
  { id: "presets", label: "Preset", title: "Preset Màu Phim" },
  { id: "lightroom", label: "Lightroom", title: "Chỉnh Màu Lightroom" },
  { id: "exposure", label: "Máy ảnh", title: "Thông Số Máy Ảnh" },
  { id: "layout", label: "Bố cục", title: "Bố Cục Khung Chụp" },
  { id: "upload", label: "Tải ảnh", title: "Tải Ảnh Từ Thiết Bị" },
];

/**
 * Giao diện buồng chụp ảnh trực tiếp qua webcam kèm xem trước hiệu ứng quang học, âm thanh màn trập và tải ảnh từ máy.
 * @param props Cấu hình bố cục, bộ lọc, thông số máy ảnh, bảng màu và callback hoàn tất chụp
 * Created by: ntan - 06/12/2026
 */
export default function RetroWebcam({
  layout,
  onSelectLayout,
  filter,
  onSelectFilter,
  cameraSettings,
  onChangeCameraSettings,
  colorGrading,
  onChangeColorGrading,
  soundEnabled = true,
  onToggleSound,
  onCapturesComplete,
}: RetroWebcamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const cancelledRef = useRef<boolean>(false);

  const [streamError, setStreamError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isStartingCamera, setIsStartingCamera] = useState<boolean>(false);

  // Capture states
  const [capturing, setCapturing] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [currentSlot, setCurrentSlot] = useState<number>(0);
  const [showFlash, setShowFlash] = useState<boolean>(false);

  // Upload fallback states
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Mobile docked booth controls
  const [activeMobileTool, setActiveMobileTool] = useState<MobileBoothTool | null>(null);
  const [liveThumbSrc, setLiveThumbSrc] = useState<string | undefined>(undefined);

  /**
   * Dừng toàn bộ track video hiện tại và giải phóng kết nối camera khỏi thẻ video.
   * Created by: ntan - 06/12/2026
   */
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  /**
   * Chờ phần tử video nạp xong dữ liệu khung hình đầu tiên trước khi cho phép chụp ảnh.
   * @param video Phần tử HTMLVideoElement đang phát luồng camera
   * @returns Promise hoàn tất khi video đã có kích thước khung hình hợp lệ
   * Created by: ntan - 06/12/2026
   */
  const waitForVideoReady = (video: HTMLVideoElement): Promise<void> => {
    return new Promise((resolve) => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        resolve();
        return;
      }

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        video.removeEventListener("loadeddata", done);
        video.removeEventListener("loadedmetadata", done);
        video.removeEventListener("canplay", done);
        clearTimeout(timeoutId);
        resolve();
      };

      video.addEventListener("loadeddata", done);
      video.addEventListener("loadedmetadata", done);
      video.addEventListener("canplay", done);
      const timeoutId = setTimeout(done, 1500);
    });
  };

  /**
   * Khởi tạo luồng camera từ trình duyệt, gắn vào thẻ video và liệt kê danh sách thiết bị khả dụng.
   * @param preferredDeviceId ID camera ưu tiên nếu người dùng chuyển đổi ống kính
   * Created by: ntan - 06/12/2026
   */
  const startCamera = async (preferredDeviceId?: string) => {
    stopCamera();
    setStreamError(null);
    setIsStartingCamera(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsStartingCamera(false);
      setStreamError(
        "Trình duyệt không hỗ trợ truy cập máy ảnh hoặc trang chưa chạy qua kết nối bảo mật (HTTPS). Bạn có thể tải ảnh lên trực tiếp ở khung bên dưới."
      );
      return;
    }

    try {
      let stream: MediaStream;
      const primaryConstraints: MediaStreamConstraints = {
        video: preferredDeviceId
          ? { deviceId: { exact: preferredDeviceId }, width: { ideal: 1280 }, height: { ideal: 960 } }
          : { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      };

      try {
        stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
      } catch (constraintErr: unknown) {
        const errName = constraintErr instanceof Error ? constraintErr.name : "";
        if (errName === "OverconstrainedError" || errName === "NotFoundError") {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw constraintErr;
        }
      }

      if (cancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await waitForVideoReady(video);
        try {
          await video.play();
        } catch (playErr) {
          console.warn("Video play warning:", playErr);
        }
      }

      if (cancelledRef.current) {
        stopCamera();
        return;
      }

      setIsCameraActive(true);

      try {
        const devicesInfo = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devicesInfo.filter((d) => d.kind === "videoinput");
        setDevices(videoDevices);
        const activeTrackDeviceId = stream.getVideoTracks()[0]?.getSettings()?.deviceId;
        if (activeTrackDeviceId) {
          setSelectedDeviceId(activeTrackDeviceId);
        } else if (preferredDeviceId) {
          setSelectedDeviceId(preferredDeviceId);
        } else if (videoDevices.length > 0) {
          setSelectedDeviceId(videoDevices[0].deviceId);
        }
      } catch (enumErr) {
        console.warn("Could not enumerate cameras:", enumErr);
      }
    } catch (err: unknown) {
      console.error("Camera permission denied or error:", err);
      setStreamError(
        "Không thể truy cập máy ảnh. Bạn hãy cấp quyền camera cho trình duyệt rồi bấm 'Kết nối lại máy ảnh', hoặc tải ảnh lên trực tiếp từ thiết bị ở khung bên dưới."
      );
      setIsCameraActive(false);
    } finally {
      if (!cancelledRef.current) {
        setIsStartingCamera(false);
      }
    }
  };

  useEffect(() => {
    cancelledRef.current = false;
    startCamera();

    return () => {
      cancelledRef.current = true;
      stopCamera();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  /**
   * Chuyển đổi vòng tròn sang camera tiếp theo khi thiết bị có nhiều hơn một camera.
   * Created by: ntan - 06/12/2026
   */
  const switchCamera = () => {
    if (devices.length < 2 || capturing) return;
    const currentIndex = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDeviceId = devices[nextIndex].deviceId;
    setSelectedDeviceId(nextDeviceId);
    startCamera(nextDeviceId);
  };

  /**
   * Lấy hoặc khởi tạo Web AudioContext dùng chung để phát tiếng bíp đếm ngược và tiếng màn trập.
   * @returns Đối tượng AudioContext hoặc null nếu tắt âm/không hỗ trợ
   * Created by: ntan - 06/12/2026
   */
  const getAudioContext = (): AudioContext | null => {
    if (!soundEnabled) return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  /**
   * Tổng hợp và phát hiệu ứng âm thanh tiếng màn trập cơ học khi chụp ảnh.
   * Created by: ntan - 06/12/2026
   */
  const playShutterSound = () => {
    const audioCtx = getAudioContext();
    if (!audioCtx) return;
    try {
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.12);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const highpass = audioCtx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.setValueAtTime(1200, audioCtx.currentTime);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      noise.connect(highpass);
      highpass.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start();
    } catch (e) {
      console.warn("Audio Context sound synth not available:", e);
    }
  };

  /**
   * Phát tiếng bíp ngắn mỗi giây trong quá trình đếm ngược trước khi chụp.
   * Created by: ntan - 06/12/2026
   */
  const playCountdownBeep = () => {
    const audioCtx = getAudioContext();
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch {
      // Ignore
    }
  };

  /**
   * Vẽ một khung hình video đã lật gương theo chiều ngang lên canvas chụp ảnh.
   * @param ctx Ngữ cảnh vẽ 2D của canvas chụp
   * @param video Phần tử video nguồn
   * @param width Chiều rộng canvas
   * @param height Chiều cao canvas
   * @param alpha Độ trong suốt dùng khi chồng ảnh tốc độ màn trập chậm
   * Created by: ntan - 06/12/2026
   */
  const drawMirroredVideoFrame = (
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    width: number,
    height: number,
    alpha: number = 1
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();
  };

  /**
   * Thực thi chuỗi chụp ảnh tự động theo số ô của bố cục, gồm đếm ngược 3 giây, chớp flash và phơi sáng chậm.
   * Created by: ntan - 06/12/2026
   */
  const triggerCaptureSession = async () => {
    if (capturing || !isCameraActive || !videoRef.current || !streamRef.current) return;

    setCapturing(true);
    setCapturedPhotos([]);
    setCurrentSlot(0);
    setStreamError(null);

    const neededPhotos = layout.photoSlots;
    const tempCaptures: string[] = [];
    const slowShutterFactor = computeSlowShutterFactor(cameraSettings);

    for (let current = 0; current < neededPhotos; current++) {
      if (cancelledRef.current) return;
      setCurrentSlot(current);

      for (let secondsLeft = 3; secondsLeft > 0; secondsLeft--) {
        if (cancelledRef.current) return;
        setCountdown(secondsLeft);
        playCountdownBeep();
        await new Promise((resolve) => setTimeout(resolve, 800));
      }

      if (cancelledRef.current) return;
      setCountdown(null);

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas) {
        setCapturing(false);
        setStreamError("Không tìm thấy luồng hình ảnh từ camera. Vui lòng kết nối lại máy ảnh.");
        return;
      }

      if (video.paused) {
        await video.play().catch(() => {});
      }

      if (video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2) {
        await waitForVideoReady(video);
      }

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        setCapturing(false);
        setCountdown(null);
        setStreamError(
          "Camera chưa xuất ra khung hình hợp lệ. Hãy kiểm tra quyền camera hoặc bấm 'Kết nối lại máy ảnh'."
        );
        return;
      }

      setShowFlash(true);
      playShutterSound();
      setTimeout(() => {
        if (!cancelledRef.current) setShowFlash(false);
      }, 200);

      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        drawMirroredVideoFrame(ctx, video, canvas.width, canvas.height, 1);

        // Slow shutter speed multi-frame motion trail exposure
        if (slowShutterFactor > 0) {
          const blendFrames = slowShutterFactor >= 0.7 ? 3 : 2;
          for (let f = 0; f < blendFrames; f++) {
            await new Promise((resolve) => setTimeout(resolve, 65));
            if (cancelledRef.current) return;
            drawMirroredVideoFrame(
              ctx,
              video,
              canvas.width,
              canvas.height,
              0.38 * slowShutterFactor
            );
          }
        }

        const snapUrl = canvas.toDataURL("image/png");
        tempCaptures.push(snapUrl);
        setCapturedPhotos([...tempCaptures]);
      }

      if (current < neededPhotos - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }

    if (cancelledRef.current) return;

    if (tempCaptures.length > 0) {
      setTimeout(() => {
        if (!cancelledRef.current) {
          onCapturesComplete(tempCaptures);
          setCapturing(false);
        }
      }, 600);
    } else {
      setCapturing(false);
      setStreamError("Không chụp được ảnh nào từ camera. Vui lòng thử lại.");
    }
  };

  /**
   * Xử lý sự kiện kéo tập tin ảnh vào vùng thả ảnh dự phòng.
   * @param e Sự kiện kéo React DragEvent
   * Created by: ntan - 06/12/2026
   */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  /**
   * Tắt trạng thái nổi bật khi con trỏ kéo tập tin rời khỏi vùng thả ảnh.
   * Created by: ntan - 06/12/2026
   */
  const handleDragLeave = () => {
    setIsDragging(false);
  };

  /**
   * Xử lý sự kiện thả các tập tin ảnh từ máy tính vào buồng chụp.
   * @param e Sự kiện thả React DragEvent chứa danh sách tệp
   * Created by: ntan - 06/12/2026
   */
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files) as File[];
    processFiles(files);
  };

  /**
   * Đọc danh sách ảnh khi người dùng chọn tệp qua hộp thoại input file.
   * @param e Sự kiện thay đổi của input file
   * Created by: ntan - 06/12/2026
   */
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      processFiles(files);
      e.target.value = "";
    }
  };

  /**
   * Lọc các tệp ảnh hợp lệ, chuyển sang Data URL và tự động chuyển sang bước chỉnh khung khi đủ số lượng ô ảnh.
   * @param files Mảng tệp tin được chọn hoặc kéo thả
   * Created by: ntan - 06/12/2026
   */
  const processFiles = (files: File[]) => {
    const validImageFiles = files.filter((file) => file.type.startsWith("image/"));
    if (validImageFiles.length === 0) return;

    validImageFiles.slice(0, layout.photoSlots - uploadedFiles.length).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedFiles((prev) => {
            if (prev.length >= layout.photoSlots) return prev;
            const next = [...prev, event.target!.result as string];
            if (next.length === layout.photoSlots) {
              setTimeout(() => {
                if (!cancelledRef.current) onCapturesComplete(next);
              }, 500);
            }
            return next;
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  /**
   * Xóa toàn bộ danh sách ảnh đã tải lên thủ công để người dùng chọn lại từ đầu.
   * Created by: ntan - 06/12/2026
   */
  const clearUploadedFiles = () => {
    setUploadedFiles([]);
  };

  /**
   * Chụp nhanh một khung hình nhỏ từ luồng video camera để làm ảnh xem trước cho dải Preset trên di động.
   * Created by: ntan - 06/12/2026
   */
  const captureLivePresetThumbnail = () => {
    const video = videoRef.current;
    if (!video || !isCameraActive || video.videoWidth === 0 || video.videoHeight === 0) return;
    try {
      const thumbCanvas = document.createElement("canvas");
      thumbCanvas.width = 148;
      thumbCanvas.height = 110;
      const tCtx = thumbCanvas.getContext("2d");
      if (!tCtx) return;
      drawMirroredVideoFrame(tCtx, video, thumbCanvas.width, thumbCanvas.height, 1);
      setLiveThumbSrc(thumbCanvas.toDataURL("image/jpeg", 0.65));
    } catch {
      // Bỏ qua nếu luồng video chưa sẵn sàng
    }
  };

  /**
   * Thay đổi bố cục khung ảnh trực tiếp ngay trong buồng chụp và điều chỉnh danh sách ảnh tải lên cho khớp số ô ảnh.
   * @param nextLayout Bố cục khung hình mới được chọn
   * Created by: ntan - 06/12/2026
   */
  const handleSelectLayout = (nextLayout: FrameLayout) => {
    if (capturing) return;
    onSelectLayout(nextLayout);
    setUploadedFiles((prev) =>
      prev.length > nextLayout.photoSlots ? prev.slice(0, nextLayout.photoSlots) : prev
    );
  };

  /**
   * Hiển thị hình minh họa thu gọn đại diện cho từng bố cục khung ảnh.
   * @param layoutId Mã định danh bố cục
   * @returns Phần tử JSX biểu tượng bố cục
   * Created by: ntan - 06/12/2026
   */
  const renderLayoutMiniGraphic = (layoutId: FrameLayout["id"]) => {
    switch (layoutId) {
      case "polaroid":
        return (
          <div className="w-6 h-6 border border-zinc-700 bg-zinc-800 rounded flex items-center justify-center">
            <div className="w-4 h-3 bg-zinc-900 border border-zinc-700 mb-0.5" />
          </div>
        );
      case "single":
        return (
          <div className="w-5 h-6 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex items-center justify-center">
            <div className="w-full h-full bg-zinc-900" />
          </div>
        );
      case "filmstrip":
        return (
          <div className="w-4 h-7 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex flex-col gap-0.5">
            <div className="w-full h-1 bg-zinc-900" />
            <div className="w-full h-1 bg-zinc-900" />
            <div className="w-full h-1 bg-zinc-900" />
            <div className="w-full h-1 bg-zinc-900" />
          </div>
        );
      case "strip3":
        return (
          <div className="w-5 h-7 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex flex-col gap-0.5">
            <div className="w-full h-1.5 bg-zinc-900" />
            <div className="w-full h-1.5 bg-zinc-900" />
            <div className="w-full h-1.5 bg-zinc-900" />
          </div>
        );
      case "grid2x2":
        return (
          <div className="w-6 h-6 border border-zinc-700 bg-zinc-800 rounded p-0.5 grid grid-cols-2 gap-0.5">
            <div className="bg-zinc-900" />
            <div className="bg-zinc-900" />
            <div className="bg-zinc-900" />
            <div className="bg-zinc-900" />
          </div>
        );
      case "postcard":
        return (
          <div className="w-7 h-5 border border-zinc-700 bg-zinc-800 rounded p-0.5 flex gap-0.5">
            <div className="w-1/2 h-full bg-zinc-900" />
            <div className="w-1/2 h-full bg-zinc-900" />
          </div>
        );
      default:
        return null;
    }
  };

  /**
   * Bật hoặc thu gọn bảng công cụ chỉnh nhanh trên giao diện buồng chụp di động.
   * @param tool Nhóm công cụ cần mở hoặc đóng
   * Created by: ntan - 06/12/2026
   */
  const toggleMobileBoothTool = (tool: MobileBoothTool) => {
    setActiveMobileTool((prev) => {
      const next = prev === tool ? null : tool;
      if (next === "presets") {
        captureLivePresetThumbnail();
      }
      return next;
    });
  };

  const activeMobileToolMeta = MOBILE_BOOTH_ITEMS.find((item) => item.id === activeMobileTool);

  // Live optical preview calculations
  const combinedCssFilter = buildCombinedCssFilter(filter, cameraSettings, colorGrading);
  const effectiveEdgeBlur = computeEffectiveEdgeBlur(cameraSettings);
  const kelvinTint = computeKelvinTint(cameraSettings.kelvin);
  const gradingOverlays = computeGradingOverlays(colorGrading);
  const grainIntensity = computeGrainIntensity(filter, cameraSettings, colorGrading);
  const baseVignette = filter.vignette ? filter.vignetteStrength ?? 0.5 : 0;
  const previewDarkVignette =
    colorGrading.vignette < 0
      ? Math.min(0.95, baseVignette + (Math.abs(colorGrading.vignette) / 100) * 0.78)
      : baseVignette;
  const previewLightVignette =
    colorGrading.vignette > 0 ? (colorGrading.vignette / 100) * 0.75 : 0;
  const vignetteInnerStop = Math.round(
    18 + (Math.max(0, Math.min(100, colorGrading.vignette !== 0 ? colorGrading.vignetteMidpoint : 50)) / 100) * 54
  );
  const grainPreviewSizePx = Math.round(120 + (Math.max(0, Math.min(100, colorGrading.grainSize)) / 100) * 240);
  const exifSummary = getCameraExifSummary(cameraSettings);
  const presetPreviewSrc = uploadedFiles[0] || liveThumbSrc;

  return (
    <div className="fixed inset-0 z-40 bg-[#0f0c0a] flex flex-col overflow-hidden lg:static lg:z-auto lg:bg-transparent lg:overflow-visible lg:w-full lg:max-w-6xl lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileInput}
      />

      {/* 1. VIEWFINDER CARD (Mobile: flex-1 min-h-0 frame; Desktop: lg:col-span-7 sticky card) */}
      <div className="flex-1 min-h-0 flex flex-col px-2.5 pt-2 pb-2 lg:block lg:p-0 lg:col-span-7">
        <div className="flex-1 min-h-0 w-full bg-[#161210] border border-[#2c221b] rounded-2xl p-2 shadow-[0_16px_40px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden relative lg:flex-none lg:items-center lg:bg-[#231d19]/95 lg:backdrop-blur-md lg:border-[#3b3026] lg:p-6 lg:shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {/* Mobile Compact Top Strip inside Viewfinder (< lg) */}
          <div className="lg:hidden shrink-0 flex items-center justify-between gap-2 pb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              {onToggleSound && (
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
                  title={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
                  className="w-9 h-9 rounded-xl bg-[#201915] border border-[#32271f] hover:border-amber-400/60 active:scale-95 text-zinc-200 flex items-center justify-center shrink-0 transition"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-zinc-500" />
                  )}
                </button>
              )}
              <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-mono text-zinc-400">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isCameraActive ? "bg-red-500 animate-pulse" : "bg-zinc-600"
                  }`}
                />
                <span className="truncate tabular-nums">
                  {isCameraActive
                    ? `${layout.vietnameseName} · ${layout.photoSlots} ảnh`
                    : isStartingCamera
                    ? "Đang kết nối..."
                    : "Chưa có camera"}
                </span>
              </div>
            </div>

            {devices.length > 1 && !capturing && (
              <button
                type="button"
                onClick={switchCamera}
                aria-label="Đổi Camera"
                title="Đổi Camera"
                className="w-9 h-9 rounded-xl bg-[#201915] border border-[#32271f] hover:border-amber-400/60 active:scale-95 text-amber-300 flex items-center justify-center shrink-0 transition"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Desktop Top Viewfinder Metadata Strip (lg+) */}
          <div className="hidden lg:flex w-full items-center justify-between gap-3 mb-3 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  isCameraActive ? "bg-red-500 animate-pulse" : "bg-zinc-600"
                }`}
              />
              <span>{isCameraActive ? "LIVE" : isStartingCamera ? "CONNECTING" : "OFFLINE"}</span>
            </div>
            <span className="tabular-nums truncate text-amber-300/90">{exifSummary}</span>
          </div>

          {/* Main retro cabinet viewport wrapper */}
          <div className="flex-1 min-h-0 w-full relative bg-[#100d0b] border-2 border-[#231b15] lg:flex-none lg:aspect-[4/3] lg:bg-[#14100e] lg:border-4 lg:border-[#1a1410] rounded-xl overflow-hidden shadow-[inset_0_4px_12px_rgba(0,0,0,0.9)] flex flex-col justify-center items-center">
          {/* Flash overlay screen */}
          {showFlash && (
            <div className="absolute inset-0 bg-white z-50 shutter-flash pointer-events-none" />
          )}

          {/* Live Camera Viewport - Always mounted in DOM */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-transform duration-200 ${
              isCameraActive && !streamError
                ? "opacity-100"
                : "opacity-0 pointer-events-none absolute inset-0"
            }`}
            style={{
              filter: combinedCssFilter,
              transform: "scaleX(-1)",
            }}
          />

          {/* Live Optical Previews (only when camera is active) */}
          {isCameraActive && !streamError && (
            <>

              {/* Film color split-tone & matte shadow fade overlay */}
              {filter.tintColor && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: filter.tintColor, mixBlendMode: "soft-light" }}
                />
              )}
              {filter.fadeOverlay && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: filter.fadeOverlay, mixBlendMode: "lighten" }}
                />
              )}

              {/* Kelvin temperature cast */}
              {kelvinTint && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: kelvinTint.color, mixBlendMode: "soft-light" }}
                />
              )}

              {/* Lightroom Temp & Tint overlays */}
              {gradingOverlays.tempOverlay && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: gradingOverlays.tempOverlay, mixBlendMode: "soft-light" }}
                />
              )}
              {gradingOverlays.tintOverlay && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: gradingOverlays.tintOverlay, mixBlendMode: "soft-light" }}
                />
              )}

              {/* Lightroom Blacks Fade / Tone Curve Fade / Dehaze milky mist */}
              {(gradingOverlays.blacksLift > 0 ||
                gradingOverlays.hazeOverlay > 0 ||
                gradingOverlays.fadeLift > 0) && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    backgroundColor: `rgba(225, 220, 212, ${Math.min(
                      0.42,
                      gradingOverlays.blacksLift +
                        gradingOverlays.hazeOverlay +
                        gradingOverlays.fadeLift
                    ).toFixed(3)})`,
                    mixBlendMode: "lighten",
                  }}
                />
              )}

              {/* Lightroom Color Grading Split-Toning overlays */}
              {gradingOverlays.shadowTintOverlay && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    backgroundColor: gradingOverlays.shadowTintOverlay,
                    mixBlendMode: "soft-light",
                  }}
                />
              )}
              {gradingOverlays.highlightTintOverlay && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    backgroundColor: gradingOverlays.highlightTintOverlay,
                    mixBlendMode: "soft-light",
                  }}
                />
              )}

              {/* Peripheral shallow DoF / soft focus blur */}
              {effectiveEdgeBlur > 0.05 && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    backdropFilter: `blur(${(effectiveEdgeBlur * 4.5).toFixed(1)}px)`,
                    WebkitBackdropFilter: `blur(${(effectiveEdgeBlur * 4.5).toFixed(1)}px)`,
                    maskImage:
                      "radial-gradient(circle at center, transparent 38%, rgba(0,0,0,0.95) 90%)",
                    WebkitMaskImage:
                      "radial-gradient(circle at center, transparent 38%, rgba(0,0,0,0.95) 90%)",
                  }}
                />
              )}

              {/* Halation film highlight bloom preview */}
              {filter.halation && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 45%, rgba(255,95,55,0.14), transparent 70%)",
                    mixBlendMode: "screen",
                  }}
                />
              )}

              {/* Vignette */}
              {previewDarkVignette > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none z-20"
                  style={{
                    background: `radial-gradient(circle at center, transparent ${vignetteInnerStop}%, rgba(0,0,0,${(
                      previewDarkVignette * 0.85
                    ).toFixed(2)}) 100%)`,
                  }}
                />
              )}
              {previewLightVignette > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none z-20"
                  style={{
                    background: `radial-gradient(circle at center, transparent ${vignetteInnerStop}%, rgba(255,250,240,${previewLightVignette.toFixed(
                      2
                    )}) 100%)`,
                  }}
                />
              )}

              {/* Live ISO Film Grain overlay */}
              <div
                className="absolute inset-0 pointer-events-none z-20 retro-grain"
                style={{
                  opacity: Math.min(0.95, 0.25 * grainIntensity),
                  ["--grain-size" as string]: `${grainPreviewSizePx}px`,
                }}
              />
            </>
          )}

          {/* Countdown overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-30 pointer-events-none">
              <div className="w-28 h-28 flex items-center justify-center bg-[#2d241e]/90 border-4 border-[#d4af37] text-[#d4af37] font-space-grotesk font-bold text-6xl rounded-full shadow-[0_0_20px_rgba(212,175,55,0.6)]">
                {countdown}
              </div>
            </div>
          )}

          {/* Shoot Progress Banner */}
          {capturing && (
            <div className="absolute top-4 left-4 right-4 py-2 px-4 bg-[#231d19]/90 border border-[#d4af37]/30 text-center rounded-lg z-30 shadow-md">
              <p className="text-sm font-space-grotesk text-[#d4af37] tracking-wide">
                Đang chụp ảnh {currentSlot + 1} trên {layout.photoSlots}... Hãy cười lên!
              </p>
              <div className="w-full bg-[#161210] h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-[#d4af37] h-full transition-all duration-300"
                  style={{ width: `${((currentSlot + 1) / layout.photoSlots) * 100}%` }}
                />
              </div>
            </div>
          )}

            {/* Camera Placeholder / Error State */}
            {(!isCameraActive || streamError) && (
              <div className="relative z-20 text-center p-5 sm:p-8 flex flex-col items-center justify-center gap-3 text-zinc-400">
                <div className="w-14 h-14 rounded-full bg-zinc-800/90 flex items-center justify-center border border-zinc-700">
                  <Camera className="w-7 h-7 text-zinc-500" />
                </div>
                <p className="text-xs sm:text-sm max-w-md text-zinc-300 font-sans leading-relaxed">
                  {streamError || "Đang khởi động ống kính máy ảnh cổ điển..."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => startCamera(selectedDeviceId || undefined)}
                    disabled={isStartingCamera}
                    className="px-4 py-2 bg-[#634832] text-amber-50 hover:bg-[#845e41] disabled:opacity-50 text-xs font-mono tracking-wider rounded-lg transition"
                  >
                    {isStartingCamera ? "ĐANG KẾT NỐI..." : "KẾT NỐI LẠI MÁY ẢNH"}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="lg:hidden px-4 py-2 bg-[#201915] border border-[#3b3026] text-amber-300 hover:border-amber-400/60 text-xs font-sans font-medium rounded-lg transition flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Chọn ảnh từ máy</span>
                  </button>
                </div>
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Mini preview strips of captured frames */}
          {capturing && capturedPhotos.length > 0 && (
            <div className="shrink-0 w-full flex items-center justify-center gap-2 mt-2 lg:mt-4 bg-[#14100e] p-2 lg:p-3 rounded-lg border border-[#3b3026]">
              {capturedPhotos.map((photo, i) => (
                <div
                  key={i}
                  className="relative w-14 lg:w-16 aspect-[4/3] rounded border border-[#d4af37]/40 overflow-hidden shadow-inner bg-black"
                >
                  <img
                    src={photo}
                    alt={`Shot ${i}`}
                    className="w-full h-full object-cover"
                    style={{ filter: combinedCssFilter }}
                  />
                  <span className="absolute bottom-0 right-0 px-1 bg-black/70 text-[9px] font-mono text-white">
                    #{i + 1}
                  </span>
                </div>
              ))}
              {Array.from({ length: Math.max(0, layout.photoSlots - capturedPhotos.length) }).map(
                (_, i) => (
                  <div
                    key={i}
                    className="w-14 lg:w-16 aspect-[4/3] rounded border border-dashed border-zinc-700 bg-zinc-900/40 flex items-center justify-center text-[10px] text-zinc-600 font-mono"
                  >
                    Trống
                  </div>
                )
              )}
            </div>
          )}

          {/* Mobile Capture Shutter Row inside Viewfinder Frame (< lg) */}
          <div className="lg:hidden shrink-0 pt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-zinc-400 truncate tabular-nums">
              {filter.vietnameseName} · {exifSummary}
            </span>

            <button
              type="button"
              onClick={() => {
                setActiveMobileTool(null);
                triggerCaptureSession();
              }}
              disabled={capturing || !isCameraActive}
              className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#e5c158] to-[#967009] border border-[#5a4303] text-[#1c1402] font-space-grotesk font-bold text-xs tracking-wider shadow-[0_2px_0_#4c3802] active:translate-y-0.5 transition-all disabled:opacity-45 disabled:pointer-events-none flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#3a2c00]" />
              <span>{capturing ? "ĐANG CHỤP..." : "CHỤP ẢNH"}</span>
            </button>
          </div>

          {/* Desktop Capture trigger actions (lg+) */}
          <div className="hidden lg:flex w-full mt-5 items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {devices.length > 1 && !capturing && (
                <button
                  onClick={switchCamera}
                  className="p-3 bg-[#332720] border border-[#523e33] hover:border-[#845e41] text-zinc-300 rounded-xl transition"
                  title="Đổi Camera"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              )}
              <span className="text-xs font-mono text-zinc-400 whitespace-nowrap">
                {layout.vietnameseName} · {layout.photoSlots} ảnh
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={triggerCaptureSession}
                disabled={capturing || !isCameraActive}
                className="relative px-6 py-3 bg-gradient-to-b from-[#e5c158] to-[#967009] border-2 border-[#5a4303] text-[#1c1402] font-space-grotesk font-bold text-sm tracking-wider rounded-xl shadow-[0_3px_0_#4c3802,0_6px_14px_rgba(0,0,0,0.4)] hover:brightness-110 active:translate-y-0.5 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#3a2c00]" />
                <span>{capturing ? "ĐANG CHỤP..." : "CHỤP ẢNH"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MOBILE (< lg): Docked Seamless Tool Tray (identical UX to customize step) */}
      {!capturing && activeMobileTool !== null && activeMobileToolMeta && (
        <div className="lg:hidden shrink-0 max-h-[37dvh] bg-[#14100d] border-t border-[#2c221b] rounded-t-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden">
          <div className="shrink-0 px-3 pt-1.5 pb-1 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setActiveMobileTool(null)}
              aria-label="Thu gọn bảng chỉnh sửa"
              className="w-full flex items-center justify-center pb-1 group"
            >
              <span className="w-9 h-1 rounded-full bg-zinc-600/80 group-hover:bg-zinc-400 transition" />
            </button>
            <div className="w-full flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-sans font-semibold tracking-wide text-zinc-300 truncate">
                {activeMobileToolMeta.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveMobileTool(null)}
                aria-label="Đóng bảng chỉnh sửa"
                className="w-6 h-6 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#221b16] flex items-center justify-center shrink-0 transition"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 px-3 pb-2.5 pt-0.5 overflow-y-auto no-scrollbar overscroll-contain">
            {activeMobileTool === "presets" && (
              <CameraControlsPanel
                selectedFilter={filter}
                onSelectFilter={onSelectFilter}
                cameraSettings={cameraSettings}
                onChangeCameraSettings={onChangeCameraSettings}
                colorGrading={colorGrading}
                onChangeColorGrading={onChangeColorGrading}
                compact
                controlledTab="presets"
                hideTopTabs
                horizontalLayout
                previewThumbSrc={presetPreviewSrc}
              />
            )}

            {activeMobileTool === "lightroom" && (
              <CameraControlsPanel
                selectedFilter={filter}
                onSelectFilter={onSelectFilter}
                cameraSettings={cameraSettings}
                onChangeCameraSettings={onChangeCameraSettings}
                colorGrading={colorGrading}
                onChangeColorGrading={onChangeColorGrading}
                compact
                controlledTab="lightroom"
                hideTopTabs
                horizontalLayout
                previewThumbSrc={presetPreviewSrc}
              />
            )}

            {activeMobileTool === "exposure" && (
              <CameraControlsPanel
                selectedFilter={filter}
                onSelectFilter={onSelectFilter}
                cameraSettings={cameraSettings}
                onChangeCameraSettings={onChangeCameraSettings}
                colorGrading={colorGrading}
                onChangeColorGrading={onChangeColorGrading}
                compact
                controlledTab="exposure"
                hideTopTabs
                horizontalLayout
                previewThumbSrc={presetPreviewSrc}
              />
            )}

            {activeMobileTool === "layout" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-zinc-300 font-medium truncate">
                    {layout.vietnameseName}
                  </span>
                  <span className="font-mono text-[11px] text-amber-400 tabular-nums shrink-0">
                    {layout.photoSlots} kiểu ảnh
                  </span>
                </div>

                <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar py-0.5">
                  {LAYOUTS.map((item) => {
                    const isSelected = layout.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectLayout(item)}
                        className={`w-[114px] shrink-0 p-2 rounded-xl border text-left transition flex flex-col justify-between gap-1.5 ${
                          isSelected
                            ? "border-amber-400 bg-amber-500/15 text-[#fcf9f2]"
                            : "border-[#2c221b] bg-[#1c1612] text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-1">
                          {renderLayoutMiniGraphic(item.id)}
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              isSelected ? "text-amber-300 font-semibold" : "text-zinc-400"
                            }`}
                          >
                            {item.photoSlots} ô
                          </span>
                        </div>
                        <p className="text-[11px] font-medium leading-tight truncate">
                          {item.vietnameseName}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeMobileTool === "upload" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-zinc-300 font-medium">
                    Đã chọn {uploadedFiles.length}/{layout.photoSlots} ảnh
                  </span>
                  {uploadedFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={clearUploadedFiles}
                      className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa ảnh</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-14 px-3.5 rounded-xl border border-dashed border-[#4e3c2f] hover:border-amber-400 bg-[#1c1612] text-amber-300 text-xs font-sans font-medium flex items-center gap-2 shrink-0 transition"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">Chọn ảnh từ máy</span>
                  </button>

                  {uploadedFiles.map((src, idx) => (
                    <div
                      key={idx}
                      className="w-14 h-14 rounded-xl overflow-hidden border border-amber-400/80 shadow-md relative shrink-0"
                    >
                      <img src={src} alt={`Ảnh ${idx + 1}`} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 right-0 bg-black/80 rounded-tl text-[9px] font-mono text-white px-1">
                        {idx + 1}
                      </span>
                    </div>
                  ))}

                  {Array.from({ length: Math.max(0, layout.photoSlots - uploadedFiles.length) }).map(
                    (_, idx) => (
                      <div
                        key={idx}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-14 h-14 rounded-xl border border-dashed border-zinc-700 bg-[#1a1410] flex items-center justify-center text-[10px] text-zinc-500 font-mono shrink-0 cursor-pointer"
                      >
                        +{uploadedFiles.length + idx + 1}
                      </div>
                    )
                  )}
                </div>

                <p className="text-[11px] text-zinc-400 truncate">
                  {uploadedFiles.length >= layout.photoSlots
                    ? "Đang chuyển sang bước chỉnh màu & ghép khung..."
                    : `Chọn đủ ${layout.photoSlots} ảnh có sẵn để ghép khung mà không cần chụp trực tiếp.`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. MOBILE (< lg): Bottom Single-Row Feature Bar (Preset, Lightroom, Máy ảnh, Bố cục, Tải ảnh) */}
      {!capturing && (
        <nav
          aria-label="Thanh công cụ buồng chụp di động"
          className="lg:hidden shrink-0 bg-[#0f0c0a] border-t border-[#2a211b] px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          <div className="grid grid-cols-5 gap-0.5 items-center">
            {MOBILE_BOOTH_ITEMS.map((item) => {
              const isActive = activeMobileTool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleMobileBoothTool(item.id)}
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
                  {item.id === "layout" && <Layers className="w-[18px] h-[18px] shrink-0" />}
                  {item.id === "upload" && <Upload className="w-[18px] h-[18px] shrink-0" />}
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

      {/* 4. DESKTOP (lg+ only): RIGHT LIVE CAMERA DIALS, LAYOUT & PRESET PANEL */}
      <div className="hidden lg:block lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 w-full bg-[#231d19] border border-[#3b3026] rounded-2xl p-6 shadow-xl">
        <div className="mb-4 pb-3 border-b border-[#3b3026]">
          <h2 className="text-base font-space-grotesk font-bold text-[#f4ebd0] tracking-tight">
            Tinh Chỉnh Trực Tiếp
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Chọn bố cục khung, preset màu, thông số Lightroom và phơi sáng ngay trên khung ngắm.
          </p>
        </div>

        {/* Compact Desktop Layout Selector */}
        <div className="mb-4 pb-4 border-b border-[#3b3026]/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-medium flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              Bố cục khung chụp
            </span>
            <span className="font-mono text-amber-400 tabular-nums">
              {layout.vietnameseName} · {layout.photoSlots} ô
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {LAYOUTS.map((item) => {
              const isSelected = layout.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={capturing}
                  onClick={() => handleSelectLayout(item)}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-50 ${
                    isSelected
                      ? "border-amber-500 bg-amber-500/15 text-amber-200 font-semibold"
                      : "border-[#3b3026] bg-[#161210] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span className="text-[11px]">{item.vietnameseName}</span>
                  <span className="text-[10px] font-mono opacity-75">({item.photoSlots})</span>
                </button>
              );
            })}
          </div>
        </div>

        <CameraControlsPanel
          selectedFilter={filter}
          onSelectFilter={onSelectFilter}
          cameraSettings={cameraSettings}
          onChangeCameraSettings={onChangeCameraSettings}
          colorGrading={colorGrading}
          onChangeColorGrading={onChangeColorGrading}
          compact
        />
      </div>

      {/* 5. DESKTOP (lg+ only): ALTERNATIVE FILE UPLOAD SECTION */}
      {!capturing && (
        <div className="hidden lg:block lg:col-span-7 w-full bg-[#231d19] border border-[#3b3026] rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <Upload className="w-3.5 h-3.5 text-amber-500" /> Hoặc tải ảnh từ thiết bị
            </h4>
            {uploadedFiles.length > 0 && (
              <button
                onClick={clearUploadedFiles}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Xóa ảnh đã chọn
              </button>
            )}
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full py-4 px-4 border-2 border-dashed rounded-xl cursor-pointer transition text-center ${
              isDragging
                ? "border-[#d4af37] bg-[#d4af37]/5"
                : uploadedFiles.length > 0
                ? "border-zinc-700 bg-zinc-900/20"
                : "border-[#4e3c2f] bg-zinc-950/20 hover:border-[#6e5543]"
            }`}
          >

            {uploadedFiles.length === 0 ? (
              <p className="text-xs text-zinc-400 font-sans">
                Kéo thả ảnh hoặc <span className="text-[#d4af37] hover:underline">chọn tập tin</span> ({layout.photoSlots} ảnh)
              </p>
            ) : (
              <div className="flex flex-col items-center gap-2.5">
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {uploadedFiles.map((src, idx) => (
                    <div
                      key={idx}
                      className="w-12 h-12 rounded-lg overflow-hidden border-2 border-[#d4af37] shadow-md relative"
                    >
                      <img src={src} alt="Uploaded preview" className="w-full h-full object-cover" />
                      <span className="absolute top-0 right-0 bg-black/80 rounded-bl text-[8px] font-mono text-white px-1">
                        {idx + 1}
                      </span>
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, layout.photoSlots - uploadedFiles.length) }).map(
                    (_, idx) => (
                      <div
                        key={idx}
                        className="w-12 h-12 rounded-lg border-2 border-dashed border-zinc-700 bg-zinc-950 flex items-center justify-center text-[10px] text-zinc-600 font-mono"
                      >
                        +{idx + 1}
                      </div>
                    )
                  )}
                </div>
                <p className="text-xs text-zinc-300 font-sans flex items-center gap-1.5">
                  {uploadedFiles.length >= layout.photoSlots ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-green-400 font-medium">Đang xử lý ảnh phim...</span>
                    </>
                  ) : (
                    <span>
                      Đã chọn {uploadedFiles.length}/{layout.photoSlots} ảnh
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
