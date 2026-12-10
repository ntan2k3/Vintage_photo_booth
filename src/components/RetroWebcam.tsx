import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle,
  ChevronDown,
  Eye,
  Film,
  FlipHorizontal2,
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
import PresetSidebar from "./PresetSidebar";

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
  const [activeFacingMode, setActiveFacingMode] = useState<"user" | "environment">("user");
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const isMirroredRef = useRef<boolean>(true);
  const frontCameraMirrorPrefRef = useRef<boolean>(true);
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

  // Mobile & Desktop studio controls
  const [activeMobileTool, setActiveMobileTool] = useState<MobileBoothTool | null>(null);
  const [desktopInspectorTab, setDesktopInspectorTab] = useState<"lightroom" | "exposure" | "upload">("lightroom");
  const [isComparingOriginal, setIsComparingOriginal] = useState<boolean>(false);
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
   * Suy đoán hướng ống kính (trước hay sau) dựa trên tên thiết bị camera.
   * @param label Tên thiết bị camera từ trình duyệt
   * @returns "user" (camera trước), "environment" (camera sau) hoặc null nếu không rõ
   * Created by: ntan - 10/12/2026
   */
  const inferFacingFromLabel = (label?: string): "user" | "environment" | null => {
    if (!label) return null;
    if (/\b(back|rear|environment|world|sau|triple|dual|telephoto|ultra\s*wide|macro)\b/i.test(label) || /facing\s*back/i.test(label)) {
      return "environment";
    }
    if (/\b(front|user|selfie|facetime|trước|true\s*depth)\b/i.test(label) || /facing\s*front/i.test(label)) {
      return "user";
    }
    return null;
  };

  /**
   * Bật/tắt chế độ lật gương (mirror) cho khung hình camera và ảnh chụp thực tế.
   * Created by: ntan - 10/12/2026
   */
  const toggleMirrorMode = () => {
    setIsMirrored((prev) => {
      const next = !prev;
      isMirroredRef.current = next;
      if (activeFacingMode === "user") {
        frontCameraMirrorPrefRef.current = next;
      }
      return next;
    });
  };

  /**
   * Khởi tạo luồng camera từ trình duyệt, gắn vào thẻ video, tự động nhận diện camera trước/sau và thiết lập lật gương phù hợp.
   * @param preferredDeviceId ID camera ưu tiên nếu người dùng chuyển đổi ống kính
   * @param preferredFacing Hướng camera ưu tiên ("user" hoặc "environment")
   * Created by: ntan - 06/12/2026
   */
  const startCamera = async (
    preferredDeviceId?: string,
    preferredFacing: "user" | "environment" = "user"
  ) => {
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
          ? {
              deviceId: { exact: preferredDeviceId },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            }
          : {
              facingMode: preferredFacing,
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
        audio: false,
      };

      try {
        stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
      } catch (constraintErr: unknown) {
        const errName = constraintErr instanceof Error ? constraintErr.name : "";
        if (errName === "OverconstrainedError" || errName === "NotFoundError") {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: preferredFacing },
              audio: false,
            });
          } catch {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          }
        } else {
          throw constraintErr;
        }
      }

      if (cancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      // Thử nâng lên độ phân giải tối đa của cảm biến (tối đa 2560px) nếu thiết bị hỗ trợ
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === "function") {
        try {
          const caps = videoTrack.getCapabilities();
          const maxW = caps.width?.max;
          const maxH = caps.height?.max;
          if (maxW && maxW > 1920) {
            await videoTrack.applyConstraints({
              width: { ideal: Math.min(2560, maxW) },
              height: { ideal: Math.min(1920, maxH || 1440) },
            });
          }
        } catch {
          // Giữ nguyên độ phân giải hiện tại nếu trình duyệt không hỗ trợ nâng thêm
        }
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

      let resolvedFacing: "user" | "environment" = preferredFacing;
      const trackSettings = videoTrack?.getSettings?.();
      if (trackSettings?.facingMode === "user" || trackSettings?.facingMode === "environment") {
        resolvedFacing = trackSettings.facingMode;
      } else {
        const labelFacing = inferFacingFromLabel(videoTrack?.label);
        if (labelFacing) {
          resolvedFacing = labelFacing;
        }
      }

      try {
        const devicesInfo = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devicesInfo.filter((d) => d.kind === "videoinput");
        setDevices(videoDevices);
        const activeTrackDeviceId = trackSettings?.deviceId;
        const resolvedDeviceId =
          activeTrackDeviceId ||
          preferredDeviceId ||
          (videoDevices.length > 0 ? videoDevices[0].deviceId : "");
        if (resolvedDeviceId) {
          setSelectedDeviceId(resolvedDeviceId);
        }

        if (trackSettings?.facingMode !== "user" && trackSettings?.facingMode !== "environment") {
          const matched = videoDevices.find((d) => d.deviceId === resolvedDeviceId);
          const matchedFacing = inferFacingFromLabel(matched?.label);
          if (matchedFacing) {
            resolvedFacing = matchedFacing;
          }
        }
      } catch (enumErr) {
        console.warn("Could not enumerate cameras:", enumErr);
      }

      setActiveFacingMode(resolvedFacing);
      const nextMirrored =
        resolvedFacing === "environment" ? false : frontCameraMirrorPrefRef.current;
      isMirroredRef.current = nextMirrored;
      setIsMirrored(nextMirrored);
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
   * Chuyển đổi nhanh giữa camera trước và camera sau trên thiết bị di động (hoặc vòng tròn các ống kính khả dụng).
   * Created by: ntan - 06/12/2026
   */
  const switchCamera = () => {
    if (devices.length < 2 || capturing) return;
    const targetFacing: "user" | "environment" =
      activeFacingMode === "user" ? "environment" : "user";

    const matchingDevices = devices.filter(
      (d) => inferFacingFromLabel(d.label) === targetFacing
    );

    if (matchingDevices.length > 0) {
      const preferred =
        targetFacing === "environment"
          ? matchingDevices.find(
              (d) => !/\b(ultra|tele|macro|depth|0\.5)\b/i.test(d.label)
            ) || matchingDevices[0]
          : matchingDevices[0];
      setSelectedDeviceId(preferred.deviceId);
      startCamera(preferred.deviceId, targetFacing);
      return;
    }

    const currentIndex = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDeviceId = devices[nextIndex].deviceId;
    setSelectedDeviceId(nextDeviceId);
    startCamera(nextDeviceId, targetFacing);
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
   * Vẽ một khung hình video lên canvas chụp ảnh (tùy chọn lật gương theo chiều ngang nếu đang ở chế độ mirror).
   * @param ctx Ngữ cảnh vẽ 2D của canvas chụp
   * @param video Phần tử video nguồn
   * @param width Chiều rộng canvas
   * @param height Chiều cao canvas
   * @param alpha Độ trong suốt dùng khi chồng ảnh tốc độ màn trập chậm
   * @param mirrored Cờ xác định có lật gương theo chiều ngang hay không
   * Created by: ntan - 06/12/2026
   */
  const drawVideoFrame = (
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    width: number,
    height: number,
    alpha: number = 1,
    mirrored: boolean = isMirroredRef.current
  ) => {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = alpha;
    if (mirrored) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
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

        drawVideoFrame(ctx, video, canvas.width, canvas.height, 1, isMirroredRef.current);

        // Slow shutter speed multi-frame motion trail exposure
        if (slowShutterFactor > 0) {
          const blendFrames = slowShutterFactor >= 0.7 ? 3 : 2;
          for (let f = 0; f < blendFrames; f++) {
            await new Promise((resolve) => setTimeout(resolve, 65));
            if (cancelledRef.current) return;
            drawVideoFrame(
              ctx,
              video,
              canvas.width,
              canvas.height,
              0.38 * slowShutterFactor,
              isMirroredRef.current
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
      drawVideoFrame(tCtx, video, thumbCanvas.width, thumbCanvas.height, 1, isMirroredRef.current);
      setLiveThumbSrc(thumbCanvas.toDataURL("image/jpeg", 0.65));
    } catch {
      // Bỏ qua nếu luồng video chưa sẵn sàng
    }
  };

  useEffect(() => {
    if (!isCameraActive) return;
    const initTimer = setTimeout(captureLivePresetThumbnail, 500);
    const interval = setInterval(captureLivePresetThumbnail, 4000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [isCameraActive]);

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
          <div className="w-6 h-6 border border-zinc-500 bg-zinc-900 rounded flex items-center justify-center">
            <div className="w-4 h-3 bg-zinc-700 mb-0.5" />
          </div>
        );
      case "single":
        return (
          <div className="w-5 h-6 border border-zinc-500 bg-zinc-900 rounded p-0.5 flex items-center justify-center">
            <div className="w-full h-full bg-zinc-700" />
          </div>
        );
      case "filmstrip":
        return (
          <div className="w-4 h-7 border border-zinc-500 bg-zinc-900 rounded p-0.5 flex flex-col gap-0.5">
            <div className="w-full h-1 bg-zinc-700" />
            <div className="w-full h-1 bg-zinc-700" />
            <div className="w-full h-1 bg-zinc-700" />
            <div className="w-full h-1 bg-zinc-700" />
          </div>
        );
      case "strip3":
        return (
          <div className="w-5 h-7 border border-zinc-500 bg-zinc-900 rounded p-0.5 flex flex-col gap-0.5">
            <div className="w-full h-1.5 bg-zinc-700" />
            <div className="w-full h-1.5 bg-zinc-700" />
            <div className="w-full h-1.5 bg-zinc-700" />
          </div>
        );
      case "grid2x2":
        return (
          <div className="w-6 h-6 border border-zinc-500 bg-zinc-900 rounded p-0.5 grid grid-cols-2 gap-0.5">
            <div className="bg-zinc-700" />
            <div className="bg-zinc-700" />
            <div className="bg-zinc-700" />
            <div className="bg-zinc-700" />
          </div>
        );
      case "postcard":
        return (
          <div className="w-7 h-5 border border-zinc-500 bg-zinc-900 rounded p-0.5 flex gap-0.5">
            <div className="w-1/2 h-full bg-zinc-700" />
            <div className="w-1/2 h-full bg-zinc-700" />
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
    <div className="fixed inset-0 z-40 bg-[#0b0b0d] text-zinc-100 flex flex-col overflow-hidden lg:static lg:z-auto lg:w-full lg:h-full lg:flex-row lg:overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileInput}
      />

      {/* 1. DESKTOP LEFT RAIL (lg+): Live Visual Preset Library */}
      <div className="hidden lg:block lg:w-[272px] xl:w-[292px] shrink-0 h-full border-r border-[#222227] bg-[#111114]">
        <PresetSidebar
          selectedFilter={filter}
          onSelectFilter={onSelectFilter}
          previewThumbSrc={presetPreviewSrc}
        />
      </div>

      {/* 2. CENTER VIEWFINDER STAGE (Full-Height Optical Preview) */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-col px-2.5 pt-2 pb-2 lg:p-0 lg:bg-[#09090b] lg:h-full lg:justify-between">
        {/* Main Mobile Card / Desktop Stage Canvas */}
        <div className="flex-1 min-h-0 w-full bg-[#111114] border border-[#222227] rounded-2xl p-2 shadow-2xl flex flex-col overflow-hidden relative lg:rounded-none lg:border-0 lg:shadow-none lg:bg-transparent lg:p-4 xl:p-6 lg:items-center lg:justify-center">
          {/* Mobile Compact Top Strip inside Viewfinder (< lg) */}
          <div className="lg:hidden shrink-0 flex items-center justify-between gap-2 pb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              {onToggleSound && (
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
                  title={soundEnabled ? "Tắt âm thanh chụp" : "Bật âm thanh chụp"}
                  className="w-9 h-9 rounded-xl bg-[#18181c] border border-[#2a2a32] hover:border-amber-500/60 active:scale-95 text-zinc-200 flex items-center justify-center shrink-0 transition"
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
                    isCameraActive ? "bg-red-500" : "bg-zinc-600"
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

            <div className="flex items-center gap-1.5 shrink-0">
              {isCameraActive && !capturing && (
                <button
                  type="button"
                  onClick={toggleMirrorMode}
                  aria-label={isMirrored ? "Tắt lật gương" : "Bật lật gương"}
                  title={isMirrored ? "Đang lật gương (nhấn để tắt)" : "Chế độ thường (nhấn để lật gương)"}
                  className={`w-9 h-9 rounded-xl border active:scale-95 flex items-center justify-center shrink-0 transition ${
                    isMirrored
                      ? "bg-amber-500/15 border-amber-400/70 text-amber-300"
                      : "bg-[#18181c] border-[#2a2a32] text-zinc-300 hover:border-amber-500/60"
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
              )}

              {devices.length > 1 && !capturing && (
                <button
                  type="button"
                  onClick={switchCamera}
                  aria-label="Đổi Camera"
                  title="Đổi Camera"
                  className="w-9 h-9 rounded-xl bg-[#18181c] border border-[#2a2a32] hover:border-amber-500/60 active:scale-95 text-amber-300 flex items-center justify-center shrink-0 transition"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Dominant Optical Viewfinder Viewport */}
          <div className="flex-1 min-h-0 w-full relative bg-[#060608] border border-[#222227] lg:max-h-full lg:w-auto lg:max-w-full lg:aspect-[4/3] rounded-xl overflow-hidden shadow-inner flex flex-col justify-center items-center">
            {/* Desktop Minimal EXIF Corner Readout inside Viewfinder */}
            {isCameraActive && !streamError && (
              <div className="hidden lg:flex absolute top-3 left-3.5 right-3.5 z-25 items-center justify-between pointer-events-none">
                <span className="px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm border border-white/10 text-[10px] font-mono text-zinc-200 tabular-nums">
                  {isComparingOriginal ? "ẢNH GỐC (BEFORE)" : filter.vietnameseName}
                </span>
                <span className="px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm border border-white/10 text-[10px] font-mono text-zinc-300 tabular-nums">
                  {exifSummary}
                </span>
              </div>
            )}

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
                filter: isComparingOriginal ? "none" : combinedCssFilter,
                transform: isMirrored ? "scaleX(-1)" : "none",
              }}
            />

            {/* Live Optical Previews (only when camera active & not holding Before/After compare) */}
            {isCameraActive && !streamError && !isComparingOriginal && (
              <>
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
                {kelvinTint && (
                  <div
                    className="absolute inset-0 pointer-events-none z-10"
                    style={{ backgroundColor: kelvinTint.color, mixBlendMode: "soft-light" }}
                  />
                )}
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
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-30 pointer-events-none">
                <div className="w-24 h-24 flex items-center justify-center bg-zinc-950/95 border-2 border-amber-400 text-amber-400 font-mono font-bold text-5xl rounded-full shadow-[0_0_24px_rgba(245,158,11,0.45)] tabular-nums">
                  {countdown}
                </div>
              </div>
            )}

            {/* Shoot Progress Banner */}
            {capturing && (
              <div className="absolute top-11 left-4 right-4 py-2 px-4 bg-black/80 backdrop-blur-md border border-amber-500/40 text-center rounded-lg z-30">
                <p className="text-xs font-sans font-medium text-amber-200 tracking-wide">
                  Đang chụp ảnh {currentSlot + 1} / {layout.photoSlots}
                </p>
                <div className="w-full bg-zinc-800 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full transition-all duration-300"
                    style={{ width: `${((currentSlot + 1) / layout.photoSlots) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Camera Placeholder / Error State */}
            {(!isCameraActive || streamError) && (
              <div className="relative z-20 text-center p-6 sm:p-10 flex flex-col items-center justify-center gap-3.5 text-zinc-400">
                <div className="w-14 h-14 rounded-full bg-[#16161a] flex items-center justify-center border border-[#2a2a32]">
                  <Camera className="w-6 h-6 text-amber-400" />
                </div>
                <p className="text-xs sm:text-sm max-w-md text-zinc-300 font-sans leading-relaxed">
                  {streamError || "Đang khởi động ống kính máy ảnh..."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => startCamera(selectedDeviceId || undefined)}
                    disabled={isStartingCamera}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-50 text-xs font-semibold rounded-lg transition whitespace-nowrap"
                  >
                    {isStartingCamera ? "Đang kết nối..." : "Kết nối máy ảnh"}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-[#16161a] border border-[#2c2c34] text-zinc-200 hover:border-amber-500/60 text-xs font-medium rounded-lg transition flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Chọn ảnh từ máy</span>
                  </button>
                </div>
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Mini preview strips of captured frames while capturing */}
          {capturing && capturedPhotos.length > 0 && (
            <div className="shrink-0 w-full max-w-xl flex items-center justify-center gap-2 mt-2.5 bg-[#141418] p-2 rounded-lg border border-[#26262e]">
              {capturedPhotos.map((photo, i) => (
                <div
                  key={i}
                  className="relative w-14 lg:w-16 aspect-[4/3] rounded border border-amber-500/60 overflow-hidden bg-black"
                >
                  <img
                    src={photo}
                    alt={`Shot ${i}`}
                    className="w-full h-full object-cover"
                    style={{ filter: combinedCssFilter }}
                  />
                  <span className="absolute bottom-0 right-0 px-1 bg-black/75 text-[9px] font-mono text-white">
                    #{i + 1}
                  </span>
                </div>
              ))}
              {Array.from({ length: Math.max(0, layout.photoSlots - capturedPhotos.length) }).map(
                (_, i) => (
                  <div
                    key={i}
                    className="w-14 lg:w-16 aspect-[4/3] rounded border border-dashed border-zinc-700 bg-zinc-900/60 flex items-center justify-center text-[10px] text-zinc-500 font-mono"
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
              className="h-10 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-bold text-xs tracking-wide shadow-md active:translate-y-0.5 transition-all disabled:opacity-45 disabled:pointer-events-none flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{capturing ? "Đang chụp..." : "Chụp ảnh"}</span>
            </button>
          </div>
        </div>

        {/* Desktop Bottom Camera Studio Deck (lg+): Layout Strip + Hold-Compare + Primary Shutter + Upload Shortcut */}
        <div className="hidden lg:flex shrink-0 border-t border-[#222227] bg-[#101013] px-4 xl:px-5 py-2.5 items-center justify-between gap-3">
          {/* Quick Layout Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {LAYOUTS.map((item) => {
              const isSelected = layout.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={capturing}
                  onClick={() => handleSelectLayout(item)}
                  className={`px-2.5 py-1.5 rounded-md border text-xs transition whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-50 ${
                    isSelected
                      ? "border-amber-400 bg-amber-500/15 text-amber-300 font-semibold"
                      : "border-[#26262e] bg-[#16161a] text-zinc-400 hover:text-zinc-200 hover:border-zinc-600"
                  }`}
                >
                  <span>{item.vietnameseName}</span>
                  <span className="text-[10px] font-mono opacity-75 tabular-nums">
                    {item.photoSlots}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Action Cluster: Mirror Flip, Switch Cam, Hold Before/After, Upload Shortcut, Shutter CTA */}
          <div className="flex items-center gap-2 shrink-0">
            {isCameraActive && !capturing && (
              <button
                type="button"
                onClick={toggleMirrorMode}
                className={`h-9 px-2.5 border rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap ${
                  isMirrored
                    ? "bg-amber-500/15 border-amber-400/70 text-amber-300"
                    : "bg-[#18181c] border-[#2a2a32] hover:border-zinc-500 text-zinc-200"
                }`}
                title={isMirrored ? "Đang lật gương (nhấn để tắt)" : "Chế độ thường (nhấn để lật gương)"}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>Lật gương</span>
              </button>
            )}

            {devices.length > 1 && !capturing && (
              <button
                type="button"
                onClick={switchCamera}
                className="h-9 px-2.5 bg-[#18181c] border border-[#2a2a32] hover:border-zinc-500 text-zinc-200 rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap"
                title="Đổi Camera"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Đổi cam</span>
              </button>
            )}

            <button
              type="button"
              onMouseDown={() => setIsComparingOriginal(true)}
              onMouseUp={() => setIsComparingOriginal(false)}
              onMouseLeave={() => setIsComparingOriginal(false)}
              onTouchStart={() => setIsComparingOriginal(true)}
              onTouchEnd={() => setIsComparingOriginal(false)}
              disabled={!isCameraActive}
              title="Nhấn giữ để xem ảnh gốc trước khi áp màu"
              className={`h-9 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap disabled:opacity-40 select-none ${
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
              onClick={() => setDesktopInspectorTab("upload")}
              className="h-9 px-3 rounded-lg border border-[#2a2a32] bg-[#18181c] hover:border-amber-500/60 text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Tải ảnh{uploadedFiles.length > 0 ? ` (${uploadedFiles.length}/${layout.photoSlots})` : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={triggerCaptureSession}
              disabled={capturing || !isCameraActive}
              className="h-9 px-5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-bold text-xs tracking-wide rounded-lg shadow-md transition active:translate-y-0.5 disabled:opacity-45 disabled:pointer-events-none flex items-center gap-1.5 whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{capturing ? "Đang chụp..." : "Chụp ảnh"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. MOBILE (< lg): Docked Seamless Tool Tray */}
      {!capturing && activeMobileTool !== null && activeMobileToolMeta && (
        <div className="lg:hidden shrink-0 max-h-[37dvh] bg-[#111114] border-t border-[#222227] rounded-t-2xl shadow-[0_-12px_32px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
          <div className="shrink-0 px-3 pt-1.5 pb-1 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setActiveMobileTool(null)}
              aria-label="Thu gọn bảng chỉnh sửa"
              className="w-full flex items-center justify-center pb-1 group"
            >
              <span className="w-9 h-1 rounded-full bg-zinc-700 group-hover:bg-zinc-500 transition" />
            </button>
            <div className="w-full flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-sans font-semibold tracking-wide text-zinc-200 truncate">
                {activeMobileToolMeta.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveMobileTool(null)}
                aria-label="Đóng bảng chỉnh sửa"
                className="w-6 h-6 rounded-md text-zinc-400 hover:text-white hover:bg-[#1e1e24] flex items-center justify-center shrink-0 transition"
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
                  <span className="text-zinc-200 font-medium truncate">
                    {layout.vietnameseName}
                  </span>
                  <span className="font-mono text-[11px] text-amber-300 tabular-nums shrink-0">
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
                            ? "border-amber-400 bg-amber-500/15 text-zinc-100"
                            : "border-[#26262e] bg-[#16161a] text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-1">
                          {renderLayoutMiniGraphic(item.id)}
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              isSelected ? "text-amber-300" : "text-zinc-500"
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
                  <span className="text-zinc-200 font-medium">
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
                    className="h-14 px-3.5 rounded-xl border border-dashed border-amber-500/50 hover:border-amber-400 bg-amber-500/10 text-amber-300 text-xs font-sans font-medium flex items-center gap-2 shrink-0 transition"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">Chọn ảnh từ máy</span>
                  </button>

                  {uploadedFiles.map((src, idx) => (
                    <div
                      key={idx}
                      className="w-14 h-14 rounded-xl overflow-hidden border border-amber-500 shadow relative shrink-0"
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
                        className="w-14 h-14 rounded-xl border border-dashed border-[#2c2c34] bg-[#16161a] flex items-center justify-center text-[10px] text-zinc-500 font-mono shrink-0 cursor-pointer"
                      >
                        +{uploadedFiles.length + idx + 1}
                      </div>
                    )
                  )}
                </div>

                <p className="text-[11px] text-zinc-500 truncate">
                  {uploadedFiles.length >= layout.photoSlots
                    ? "Đang chuyển sang bước chỉnh màu & ghép khung..."
                    : `Chọn đủ ${layout.photoSlots} ảnh có sẵn để ghép khung mà không cần chụp trực tiếp.`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. MOBILE (< lg): Bottom Single-Row Feature Bar */}
      {!capturing && (
        <nav
          aria-label="Thanh công cụ buồng chụp di động"
          className="lg:hidden shrink-0 bg-[#101013] border-t border-[#222227] px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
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
                      : "text-zinc-400 hover:text-zinc-200 active:text-white"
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

      {/* 5. DESKTOP RIGHT INSPECTOR RAIL (lg+): Single-Column Lightroom / Camera / Upload */}
      <aside
        aria-label="Bảng chỉnh thông số và tải ảnh"
        className="hidden lg:flex lg:w-[348px] xl:w-[380px] shrink-0 h-full border-l border-[#222227] bg-[#111114] flex-col overflow-hidden"
      >
        {/* Top Segmented Mode Switcher */}
        <div className="shrink-0 p-3 border-b border-[#222227] bg-[#0e0e11]">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#16161a] border border-[#24242b] rounded-lg">
            <button
              type="button"
              onClick={() => setDesktopInspectorTab("lightroom")}
              className={`h-8 px-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                desktopInspectorTab === "lightroom"
                  ? "bg-amber-500 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <SunMedium className="w-3.5 h-3.5 shrink-0" />
              <span>Lightroom</span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopInspectorTab("exposure")}
              className={`h-8 px-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                desktopInspectorTab === "exposure"
                  ? "bg-amber-500 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span>Máy ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopInspectorTab("upload")}
              className={`h-8 px-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                desktopInspectorTab === "upload"
                  ? "bg-amber-500 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Tải ảnh</span>
            </button>
          </div>
        </div>

        {/* Inspector Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
          {desktopInspectorTab === "upload" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Ghép khung từ ảnh có sẵn
                </h3>
                {uploadedFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={clearUploadedFiles}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa tất cả</span>
                  </button>
                )}
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full py-7 px-4 border-2 border-dashed rounded-xl cursor-pointer transition text-center ${
                  isDragging
                    ? "border-amber-400 bg-amber-500/10"
                    : "border-[#2a2a32] bg-[#16161a] hover:border-amber-500/60"
                }`}
              >
                <Upload className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <p className="text-xs text-zinc-200 font-medium">
                  Kéo thả hoặc nhấn chọn ảnh từ máy
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                  Cần đủ {layout.photoSlots} ảnh cho bố cục {layout.vietnameseName}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {uploadedFiles.map((src, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-lg overflow-hidden border border-amber-500 shadow relative"
                  >
                    <img src={src} alt={`Đã chọn ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute top-1 right-1 bg-black/80 rounded text-[9px] font-mono text-white px-1">
                      {idx + 1}
                    </span>
                  </div>
                ))}
                {Array.from({ length: Math.max(0, layout.photoSlots - uploadedFiles.length) }).map(
                  (_, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-lg border border-dashed border-[#2a2a32] bg-[#16161a] hover:border-amber-500/50 flex items-center justify-center text-[11px] text-zinc-500 font-mono transition"
                    >
                      +{uploadedFiles.length + idx + 1}
                    </button>
                  )
                )}
              </div>

              {uploadedFiles.length >= layout.photoSlots && (
                <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 flex items-center gap-2 text-xs text-emerald-300">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Đã đủ ảnh, đang mở phòng hậu kỳ...</span>
                </div>
              )}
            </div>
          ) : (
            <CameraControlsPanel
              selectedFilter={filter}
              onSelectFilter={onSelectFilter}
              cameraSettings={cameraSettings}
              onChangeCameraSettings={onChangeCameraSettings}
              colorGrading={colorGrading}
              onChangeColorGrading={onChangeColorGrading}
              compact
              hidePresetsTab
              hideTopTabs
              controlledTab={desktopInspectorTab}
            />
          )}
        </div>
      </aside>
    </div>
  );
}
