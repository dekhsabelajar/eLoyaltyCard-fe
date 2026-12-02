'use client';

import jsQR from 'jsqr';
import { FlipHorizontal2, Loader2, RefreshCw, StopCircle } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface QrCameraScannerProps {
  elementId: string;
  onDecoded: (decodedText: string) => void | Promise<void>;
  onClose: () => void;
  onError: (msg: string) => void;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

/**
 * Applies a fast grayscale + linear contrast stretch to help fixed-focus
 * laptop webcams decode low-contrast or glare-affected phone screen QR codes.
 */
function boostContrast(data: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(data.length);
  let min = 255;
  let max = 0;

  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    if (lum < min) min = lum;
    if (lum > max) max = lum;
  }

  const range = Math.max(1, max - min);
  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    const stretched = Math.min(255, Math.max(0, Math.round(((lum - min) * 255) / range)));
    out[i] = stretched;
    out[i + 1] = stretched;
    out[i + 2] = stretched;
    out[i + 3] = 255;
  }
  return out;
}

function tryJsQrDecode(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  withContrastFallback: boolean
): string | null {
  const imgData = ctx.getImageData(0, 0, w, h);
  const direct = jsQR(imgData.data, w, h, { inversionAttempts: 'attemptBoth' });
  if (direct?.data?.trim()) return direct.data.trim();

  if (withContrastFallback) {
    const boosted = boostContrast(imgData.data);
    const retry = jsQR(boosted, w, h, { inversionAttempts: 'attemptBoth' });
    if (retry?.data?.trim()) return retry.data.trim();
  }
  return null;
}

export function QrCameraScanner({ elementId, onDecoded, onClose, onError }: QrCameraScannerProps) {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [requestedDeviceId, setRequestedDeviceId] = useState<string>('');
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');
  const [cameraMeta, setCameraMeta] = useState<string>('');
  const [mirrored, setMirrored] = useState<boolean>(false);
  const [starting, setStarting] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onDecodedRef = useRef(onDecoded);
  const onErrorRef = useRef(onError);
  const onCloseRef = useRef(onClose);
  const scanLockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    onDecodedRef.current = onDecoded;
  }, [onDecoded]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const stopMedia = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      onErrorRef.current('Akses kamera membutuhkan HTTPS atau localhost.');
      onCloseRef.current();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      onErrorRef.current('Browser tidak mendukung akses kamera.');
      onCloseRef.current();
      return;
    }

    let cancelled = false;

    const boot = async () => {
      setStarting(true);
      scanLockRef.current = false;
      stopMedia();

      let stream: MediaStream | null = null;
      let lastErr: unknown = null;

      const constraintsList: MediaStreamConstraints[] = requestedDeviceId
        ? [
            {
              video: {
                deviceId: { exact: requestedDeviceId },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
              audio: false,
            },
          ]
        : [
            {
              video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
              audio: false,
            },
            { video: true, audio: false },
          ];

      for (const constraints of constraintsList) {
        if (cancelled) return;
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (cancelled) {
        if (stream) {
          for (const t of stream.getTracks()) t.stop();
        }
        return;
      }

      if (!stream) {
        if (mountedRef.current) setStarting(false);
        const msg = lastErr instanceof Error ? lastErr.message : String(lastErr || 'Kamera tidak tersedia');
        onErrorRef.current(`Kamera tidak dapat diakses: ${msg}`);
        onCloseRef.current();
        return;
      }

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const trackSettings = track?.getSettings();
      if (trackSettings?.deviceId && mountedRef.current) {
        setActiveDeviceId(trackSettings.deviceId);
      }

      // Auto-mirror preview on front/laptop webcams so aligning a phone screen feels natural
      const isFrontOrLaptop =
        trackSettings?.facingMode === 'user' ||
        (!trackSettings?.facingMode && /integrated|webcam|facetime|hd camera|front/i.test(track?.label || ''));
      if (mountedRef.current) {
        setMirrored(Boolean(isFrontOrLaptop));
        const resLabel =
          trackSettings?.width && trackSettings?.height
            ? ` • ${trackSettings.width}×${trackSettings.height}`
            : '';
        setCameraMeta(`${track?.label || 'Kamera Aktif'}${resLabel}`);
      }

      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        if (!cancelled && mountedRef.current) {
          setCameras(allDevices.filter((d) => d.kind === 'videoinput'));
        }
      } catch {
        // ignore enumerateDevices failure
      }

      const video = videoRef.current;
      if (!video) {
        stopMedia();
        return;
      }

      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        // autoplay may still succeed once metadata arrives
      }

      if (mountedRef.current) setStarting(false);

      const DetectorCtor = (
        window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike }
      ).BarcodeDetector;
      let detector: BarcodeDetectorLike | null = null;
      if (DetectorCtor) {
        try {
          detector = new DetectorCtor({ formats: ['qr_code'] });
        } catch {
          detector = null;
        }
      }

      const completeScan = (text: string) => {
        if (scanLockRef.current || cancelled) return;
        scanLockRef.current = true;
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(80);
        }
        stopMedia();
        if (mountedRef.current) onCloseRef.current();
        onDecodedRef.current(text);
      };

      let tickCount = 0;

      const scanFrame = async () => {
        if (cancelled || scanLockRef.current) return;
        const vid = videoRef.current;
        const canvas = canvasRef.current;

        if (vid && vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
          tickCount += 1;
          const doContrast = tickCount % 2 === 0;

          // Engine 1: Native BarcodeDetector on live video
          if (detector) {
            try {
              const hits = await detector.detect(vid);
              const val = hits.find((h) => Boolean(h.rawValue?.trim()))?.rawValue?.trim();
              if (val) {
                completeScan(val);
                return;
              }
            } catch {
              // continue to jsQR fallback
            }
          }

          // Engine 2: jsQR on center-cropped full-res ROI (ideal for laptop webcams) + full frame
          if (canvas) {
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              const vw = vid.videoWidth;
              const vh = vid.videoHeight;

              // Pass A: Center-cropped 1:1 region at native resolution (up to 640x640)
              const cropSize = Math.min(vw, vh);
              const sx = Math.floor((vw - cropSize) / 2);
              const sy = Math.floor((vh - cropSize) / 2);
              const targetCrop = Math.min(640, cropSize);
              if (canvas.width !== targetCrop) canvas.width = targetCrop;
              if (canvas.height !== targetCrop) canvas.height = targetCrop;
              ctx.drawImage(vid, sx, sy, cropSize, cropSize, 0, 0, targetCrop, targetCrop);

              const centerHit = tryJsQrDecode(ctx, targetCrop, targetCrop, doContrast);
              if (centerHit) {
                completeScan(centerHit);
                return;
              }

              // Pass B: Full frame scaled to max 720px (catches off-center QRs)
              const scale = Math.min(1, 720 / Math.max(vw, vh));
              const fw = Math.max(1, Math.round(vw * scale));
              const fh = Math.max(1, Math.round(vh * scale));
              canvas.width = fw;
              canvas.height = fh;
              ctx.drawImage(vid, 0, 0, fw, fh);

              const fullHit = tryJsQrDecode(ctx, fw, fh, doContrast);
              if (fullHit) {
                completeScan(fullHit);
                return;
              }
            }
          }
        }

        if (!cancelled && !scanLockRef.current) {
          timerRef.current = setTimeout(scanFrame, 120);
        }
      };

      timerRef.current = setTimeout(scanFrame, 120);
    };

    boot();

    return () => {
      cancelled = true;
      stopMedia();
    };
  }, [requestedDeviceId]);

  const handleFlipCamera = () => {
    if (cameras.length < 2) return;
    const currentId = requestedDeviceId || activeDeviceId;
    const idx = cameras.findIndex((c) => c.deviceId === currentId);
    const next = cameras[(idx + 1) % cameras.length];
    if (next?.deviceId) {
      setRequestedDeviceId(next.deviceId);
    }
  };

  return (
    <div id={elementId} className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {cameras.length > 1 && (
          <>
            <select
              value={requestedDeviceId || activeDeviceId}
              onChange={(e) => setRequestedDeviceId(e.target.value)}
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
              aria-label="Pilih Kamera"
            >
              {cameras.map((cam, i) => (
                <option key={cam.deviceId || i} value={cam.deviceId}>
                  {cam.label || `Kamera ${i + 1}`}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleFlipCamera}
              className="px-3 py-2 rounded-xl border border-[#C6A75E]/40 bg-[#1F2A44] dark:bg-[#121826] text-[#E8DCC8] text-xs font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#C6A75E]" /> Ganti Kamera
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setMirrored((m) => !m)}
          className="px-3 py-2 rounded-xl border border-[#C6A75E]/35 bg-white/70 dark:bg-[#121826] text-xs font-semibold flex items-center gap-1"
          title="Balik pratinjau kamera (berguna untuk webcam laptop)"
        >
          <FlipHorizontal2 className="w-3.5 h-3.5 text-[#C6A75E]" /> {mirrored ? 'Normal' : 'Mirror'}
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden bg-black min-h-[260px] sm:min-h-[300px] flex items-center justify-center border border-[#C6A75E]/30">
        {starting && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/80 text-[#E8DCC8] text-xs font-semibold">
            <Loader2 className="w-6 h-6 animate-spin text-[#C6A75E]" />
            <span>Membuka kamera...</span>
          </div>
        )}

        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`w-full max-h-[380px] object-cover block ${mirrored ? '-scale-x-100' : ''}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Gold viewfinder brackets */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative w-48 h-48 sm:w-56 sm:h-56">
            <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-[#C6A75E] rounded-tl-xl" />
            <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-[#C6A75E] rounded-tr-xl" />
            <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-[#C6A75E] rounded-bl-xl" />
            <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-[#C6A75E] rounded-br-xl" />
            <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-[#C6A75E]/80 shadow-[0_0_8px_#C6A75E] animate-pulse" />
          </div>
        </div>
      </div>

      <div className="text-[11px] opacity-75 space-y-0.5">
        <p>Arahkan QR pelanggan ke dalam kotak emas.</p>
        <p className="opacity-80">
          Tips webcam laptop: jaga jarak ~30–40 cm &amp; turunkan sedikit kecerahan layar HP agar tidak silau.
        </p>
        {cameraMeta && <p className="font-mono text-[10px] opacity-60 truncate">{cameraMeta}</p>}
      </div>

      <button
        type="button"
        onClick={() => {
          stopMedia();
          onClose();
        }}
        className="w-full py-3 rounded-2xl bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2"
      >
        <StopCircle className="w-4 h-4" /> Tutup Kamera
      </button>
    </div>
  );
}
