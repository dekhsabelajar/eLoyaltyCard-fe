'use client';

import jsQR from 'jsqr';
import { Loader2, RefreshCw, StopCircle } from 'lucide-react';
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

export function QrCameraScanner({ elementId, onDecoded, onClose, onError }: QrCameraScannerProps) {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [requestedDeviceId, setRequestedDeviceId] = useState<string>('');
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');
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
      const trackSettings = stream.getVideoTracks()[0]?.getSettings();
      if (trackSettings?.deviceId && mountedRef.current) {
        setActiveDeviceId(trackSettings.deviceId);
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

      const scanFrame = async () => {
        if (cancelled || scanLockRef.current) return;
        const vid = videoRef.current;
        const canvas = canvasRef.current;

        if (vid && vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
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

          if (canvas) {
            const scale = Math.min(1, 720 / Math.max(vid.videoWidth, vid.videoHeight));
            const cw = Math.max(1, Math.round(vid.videoWidth * scale));
            const ch = Math.max(1, Math.round(vid.videoHeight * scale));
            if (canvas.width !== cw) canvas.width = cw;
            if (canvas.height !== ch) canvas.height = ch;

            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(vid, 0, 0, cw, ch);
              const imgData = ctx.getImageData(0, 0, cw, ch);
              const decoded = jsQR(imgData.data, cw, ch, { inversionAttempts: 'attemptBoth' });
              if (decoded?.data?.trim()) {
                completeScan(decoded.data.trim());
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
      {cameras.length > 1 && (
        <div className="flex items-center gap-2">
          <select
            value={requestedDeviceId || activeDeviceId}
            onChange={(e) => setRequestedDeviceId(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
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
        </div>
      )}

      <div className="relative rounded-2xl overflow-hidden bg-black min-h-[280px] flex items-center justify-center border border-[#C6A75E]/30">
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
          className="w-full max-h-[360px] object-cover block"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Gold viewfinder brackets */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative w-52 h-52">
            <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-[#C6A75E] rounded-tl-xl" />
            <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-[#C6A75E] rounded-tr-xl" />
            <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-[#C6A75E] rounded-bl-xl" />
            <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-[#C6A75E] rounded-br-xl" />
            <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-[#C6A75E]/80 shadow-[0_0_8px_#C6A75E] animate-pulse" />
          </div>
        </div>
      </div>

      <p className="text-xs opacity-75">Arahkan kamera ke QR pada kartu pelanggan</p>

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
