import React, { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, Upload, Sparkles, CheckCircle, Trash2 } from "lucide-react";
import { CameraSettings, ColorGrading, FilmFilter, FrameLayout, LensPreset } from "../types";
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
  filter: FilmFilter;
  onSelectFilter: (filter: FilmFilter) => void;
  lens: LensPreset;
  onSelectLens: (lens: LensPreset) => void;
  cameraSettings: CameraSettings;
  onChangeCameraSettings: (settings: CameraSettings) => void;
  colorGrading: ColorGrading;
  onChangeColorGrading: (grading: ColorGrading) => void;
  soundEnabled?: boolean;
  onCapturesComplete: (photos: string[]) => void;
  onCancel: () => void;
}

/**
 * Giao diện buồng chụp ảnh trực tiếp qua webcam kèm xem trước hiệu ứng quang học, âm thanh màn trập và tải ảnh từ máy.
 * @param props Cấu hình bố cục, bộ lọc, ống kính, thông số máy ảnh, bảng màu và callback hoàn tất chụp
 * Created by: ntan - 06/12/2026
 */
export default function RetroWebcam({
  layout,
  filter,
  onSelectFilter,
  lens,
  onSelectLens,
  cameraSettings,
  onChangeCameraSettings,
  colorGrading,
  onChangeColorGrading,
  soundEnabled = true,
  onCapturesComplete,
  onCancel,
}: RetroWebcamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  // Live optical preview calculations
  const combinedCssFilter = buildCombinedCssFilter(filter, cameraSettings, colorGrading);
  const effectiveEdgeBlur = computeEffectiveEdgeBlur(lens, cameraSettings);
  const kelvinTint = computeKelvinTint(cameraSettings.kelvin);
  const gradingOverlays = computeGradingOverlays(colorGrading);
  const grainIntensity = computeGrainIntensity(filter, cameraSettings, colorGrading);
  const baseVignette = Math.max(
    filter.vignette ? filter.vignetteStrength ?? 0.5 : 0,
    lens.vignetteExtra
  );
  const previewDarkVignette =
    colorGrading.vignette < 0
      ? Math.min(0.95, baseVignette + (Math.abs(colorGrading.vignette) / 100) * 0.78)
      : baseVignette;
  const previewLightVignette =
    colorGrading.vignette > 0 ? (colorGrading.vignette / 100) * 0.75 : 0;
  const exifSummary = getCameraExifSummary(lens, cameraSettings);

  return (
    <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      {/* 1. PRIMARY STICKY VIEWFINDER + CAPTURE BAR (Pinned at top on mobile while tuning controls below) */}
      <div className="lg:col-span-7 flex flex-col items-center w-full bg-[#231d19]/95 backdrop-blur-md border border-[#3b3026] rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)] sticky top-2 z-30 lg:static overflow-hidden">
        {/* Clean Top Viewfinder Metadata Strip */}
        <div className="w-full flex items-center justify-between gap-3 mb-2 sm:mb-3 text-[11px] sm:text-xs font-mono text-zinc-400">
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
        <div className="w-full relative aspect-[16/10] sm:aspect-[4/3] max-h-[28vh] sm:max-h-[36vh] lg:max-h-none bg-[#14100e] border-4 border-[#1a1410] rounded-xl overflow-hidden shadow-[inset_0_4px_12px_rgba(0,0,0,0.9)] flex flex-col justify-center items-center">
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
              transform: `scaleX(${-lens.zoom}) scaleY(${lens.zoom})`,
            }}
          />

          {/* Live Optical Previews (only when camera is active) */}
          {isCameraActive && !streamError && (
            <>
              {/* Optical lens multi-coating cast */}
              {lens.coatingTint && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{ backgroundColor: lens.coatingTint, mixBlendMode: "soft-light" }}
                />
              )}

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

              {/* Lightroom Blacks Fade / Dehaze milky mist */}
              {(gradingOverlays.blacksLift > 0 || gradingOverlays.hazeOverlay > 0) && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    backgroundColor: `rgba(225, 220, 212, ${Math.min(
                      0.4,
                      gradingOverlays.blacksLift + gradingOverlays.hazeOverlay
                    ).toFixed(3)})`,
                    mixBlendMode: "lighten",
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

              {/* Mist / Halation bloom preview */}
              {(lens.bloom > 0 || filter.halation) && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background: filter.halation
                      ? "radial-gradient(circle at 50% 45%, rgba(255,95,55,0.14), transparent 70%)"
                      : `radial-gradient(circle at 50% 45%, rgba(255,245,230,${(
                          lens.bloom * 0.22
                        ).toFixed(2)}), transparent 72%)`,
                    mixBlendMode: "screen",
                  }}
                />
              )}

              {/* Anamorphic horizontal flare */}
              {lens.flare === "anamorphic" && (
                <div
                  className="absolute left-0 right-0 pointer-events-none z-10"
                  style={{
                    top: "32%",
                    height: "5%",
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(95,200,255,0.22) 30%, rgba(200,245,255,0.34) 50%, rgba(95,200,255,0.22) 70%, transparent 100%)",
                    mixBlendMode: "screen",
                  }}
                />
              )}

              {/* Holga corner light leak */}
              {lens.flare === "holga" && (
                <div
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background:
                      "radial-gradient(circle at 92% 12%, rgba(255,115,40,0.45) 0%, rgba(255,75,20,0.16) 35%, transparent 62%)",
                    mixBlendMode: "screen",
                  }}
                />
              )}

              {/* Fisheye circular lens mask or Vignette */}
              {lens.circularMask ? (
                <div
                  className="absolute inset-0 pointer-events-none z-20"
                  style={{
                    background:
                      "radial-gradient(circle at center, transparent 48%, rgba(10,9,8,0.94) 68%, #0a0908 75%)",
                  }}
                />
              ) : (
                <>
                  {previewDarkVignette > 0 && (
                    <div
                      className="absolute inset-0 pointer-events-none z-20"
                      style={{
                        background: `radial-gradient(circle at center, transparent 45%, rgba(0,0,0,${(
                          previewDarkVignette * 0.85
                        ).toFixed(2)}) 100%)`,
                      }}
                    />
                  )}
                  {previewLightVignette > 0 && (
                    <div
                      className="absolute inset-0 pointer-events-none z-20"
                      style={{
                        background: `radial-gradient(circle at center, transparent 45%, rgba(255,250,240,${previewLightVignette.toFixed(
                          2
                        )}) 100%)`,
                      }}
                    />
                  )}
                </>
              )}

              {/* Live ISO Film Grain overlay */}
              <div
                className="absolute inset-0 pointer-events-none z-20 retro-grain"
                style={{ opacity: Math.min(0.95, 0.25 * grainIntensity) }}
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
            <div className="relative z-20 text-center p-8 flex flex-col items-center justify-center gap-4 text-zinc-400">
              <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
                <Camera className="w-8 h-8 text-zinc-500" />
              </div>
              <p className="text-sm max-w-md text-zinc-300 font-sans leading-relaxed">
                {streamError || "Đang khởi động ống kính máy ảnh cổ điển..."}
              </p>
              <button
                onClick={() => startCamera(selectedDeviceId || undefined)}
                disabled={isStartingCamera}
                className="px-4 py-2 bg-[#634832] text-amber-50 hover:bg-[#845e41] disabled:opacity-50 text-xs font-mono tracking-wider rounded-lg transition"
              >
                {isStartingCamera ? "ĐANG KẾT NỐI..." : "KẾT NỐI LẠI MÁY ẢNH"}
              </button>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Mini preview strips of captured frames */}
        {capturing && capturedPhotos.length > 0 && (
          <div className="w-full flex items-center justify-center gap-2 mt-4 bg-[#14100e] p-3 rounded-lg border border-[#3b3026]">
            {capturedPhotos.map((photo, i) => (
              <div
                key={i}
                className="relative w-16 aspect-[4/3] rounded border border-[#d4af37]/40 overflow-hidden shadow-inner bg-black"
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
                  className="w-16 aspect-[4/3] rounded border border-dashed border-zinc-700 bg-zinc-900/40 flex items-center justify-center text-[10px] text-zinc-600 font-mono"
                >
                  Trống
                </div>
              )
            )}
          </div>
        )}

        {/* Capture trigger actions */}
        <div className="w-full mt-3 sm:mt-5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            {devices.length > 1 && !capturing && (
              <button
                onClick={switchCamera}
                className="p-2.5 sm:p-3 bg-[#332720] border border-[#523e33] hover:border-[#845e41] text-zinc-300 rounded-xl transition"
                title="Đổi Camera"
              >
                <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            <span className="text-[11px] sm:text-xs font-mono text-zinc-400 whitespace-nowrap">
              {layout.vietnameseName} · {layout.photoSlots} ảnh
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onCancel}
              disabled={capturing}
              className="px-3 sm:px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs sm:text-sm font-sans transition whitespace-nowrap"
            >
              Quay lại
            </button>

            <button
              onClick={triggerCaptureSession}
              disabled={capturing || !isCameraActive}
              className="relative px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-b from-[#e5c158] to-[#967009] border-2 border-[#5a4303] text-[#1c1402] font-space-grotesk font-bold text-xs sm:text-sm tracking-wider rounded-xl shadow-[0_3px_0_#4c3802,0_6px_14px_rgba(0,0,0,0.4)] hover:brightness-110 active:translate-y-0.5 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3a2c00]" />
              <span>{capturing ? "ĐANG CHỤP..." : "CHỤP ẢNH"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. RIGHT / LIVE CAMERA DIALS, LENS & PRESET PANEL */}
      <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 w-full bg-[#231d19] border border-[#3b3026] rounded-2xl p-4 sm:p-5 md:p-6 shadow-xl">
        <div className="mb-4 pb-3 border-b border-[#3b3026]">
          <h2 className="text-base font-space-grotesk font-bold text-[#f4ebd0] tracking-tight">
            Tinh Chỉnh Trực Tiếp
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Đổi preset màu, thông số ống kính và phơi sáng ngay trên khung ngắm.
          </p>
        </div>

        <CameraControlsPanel
          selectedFilter={filter}
          onSelectFilter={onSelectFilter}
          selectedLens={lens}
          onSelectLens={onSelectLens}
          cameraSettings={cameraSettings}
          onChangeCameraSettings={onChangeCameraSettings}
          colorGrading={colorGrading}
          onChangeColorGrading={onChangeColorGrading}
          compact
        />
      </div>

      {/* 3. ALTERNATIVE FILE UPLOAD SECTION (Placed cleanly below viewfinder on desktop, below controls on mobile) */}
      {!capturing && (
        <div className="lg:col-span-7 w-full bg-[#231d19] border border-[#3b3026] rounded-2xl p-4 sm:p-5 shadow-xl">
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
            onClick={() => document.getElementById("vintage-file-input")?.click()}
            className={`w-full py-4 px-4 border-2 border-dashed rounded-xl cursor-pointer transition text-center ${
              isDragging
                ? "border-[#d4af37] bg-[#d4af37]/5"
                : uploadedFiles.length > 0
                ? "border-zinc-700 bg-zinc-900/20"
                : "border-[#4e3c2f] bg-zinc-950/20 hover:border-[#6e5543]"
            }`}
          >
            <input
              id="vintage-file-input"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileInput}
            />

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
