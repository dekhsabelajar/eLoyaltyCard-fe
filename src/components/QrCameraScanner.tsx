'use client';

import { CameraDevice, Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Loader2, RefreshCw, StopCircle } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface QrCameraScannerProps {
  elementId: string;
  onDecoded: (decodedText: string) => void | Promise<void>;
  onClose: () => void;
  onError: (msg: string) => void;
}

function pickPreferredCameraId(cameras: CameraDevice[]): string {
  if (cameras.length === 0) return '';
  const rearRegex = /back|rear|environment|belakang/i;
  const ultraOrMacroRegex = /ultra|wide|macro/i;

  const standardBack = cameras.find((c) => rearRegex.test(c.label) && !ultraOrMacroRegex.test(c.label));
  if (standardBack) return standardBack.id;

  const anyBack = cameras.find((c) => rearRegex.test(c.label));
  if (anyBack) return anyBack.id;

  return cameras[cameras.length - 1].id;
}

export function QrCameraScanner({ elementId, onDecoded, onClose, onError }: QrCameraScannerProps) {
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [starting, setStarting] = useState(true);

  const onDecodedRef = useRef(onDecoded);
  const onErrorRef = useRef(onError);
  const onCloseRef = useRef(onClose);
  const scannerRef = useRef<Html5Qrcode | null>(null);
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

  const safeStopScanner = async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    if (!inst) return;
    try {
      if (inst.isScanning) {
        await inst.stop();
      }
      inst.clear();
    } catch {
      // ignore stop/clear cleanup errors
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      onErrorRef.current('Akses kamera membutuhkan HTTPS atau localhost.');
      onCloseRef.current();
      return;
    }

    let cancelled = false;

    const boot = async () => {
      setStarting(true);
      scanLockRef.current = false;
      await safeStopScanner();
      if (cancelled) return;

      let cameraList: CameraDevice[] = cameras;
      if (cameraList.length === 0) {
        try {
          cameraList = await Html5Qrcode.getCameras();
          if (cancelled || !mountedRef.current) return;
          setCameras(cameraList);
        } catch {
          // Proceed with facingMode fallbacks if enumerateDevices fails
        }
      }

      const initialId = selectedCameraId || pickPreferredCameraId(cameraList);
      if (!selectedCameraId && initialId && mountedRef.current) {
        setSelectedCameraId(initialId);
      }

      const qr = new Html5Qrcode(elementId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      scannerRef.current = qr;

      const config = {
        fps: 15,
        qrbox: (vw: number, vh: number) => {
          const edge = Math.max(150, Math.floor(Math.min(vw, vh) * 0.75));
          return { width: edge, height: edge };
        },
        aspectRatio: 1.0,
      };

      const handleSuccess = (decodedText: string) => {
        if (scanLockRef.current) return;
        scanLockRef.current = true;
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(80);
        }
        const inst = scannerRef.current;
        scannerRef.current = null;
        Promise.resolve()
          .then(async () => {
            if (inst?.isScanning) {
              await inst.stop().catch(() => {});
              inst.clear();
            }
          })
          .finally(() => {
            if (mountedRef.current) onCloseRef.current();
            onDecodedRef.current(decodedText);
          });
      };

      const targets: Array<string | MediaTrackConstraints> = [];
      if (initialId) targets.push(initialId);
      targets.push({ facingMode: 'environment' });
      targets.push({ facingMode: 'user' });

      let lastErr: unknown = null;
      let started = false;
      for (const target of targets) {
        if (cancelled) break;
        try {
          await qr.start(target, config, handleSuccess, () => {});
          started = true;
          break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (cancelled) {
        await safeStopScanner();
        return;
      }

      if (mountedRef.current) setStarting(false);

      if (!started) {
        await safeStopScanner();
        const msg = lastErr instanceof Error ? lastErr.message : String(lastErr || 'Kamera tidak tersedia');
        onErrorRef.current(`Kamera tidak dapat diakses: ${msg}`);
        onCloseRef.current();
      }
    };

    boot();

    return () => {
      cancelled = true;
      safeStopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elementId, selectedCameraId]);

  const handleFlipCamera = () => {
    if (cameras.length < 2) return;
    const idx = cameras.findIndex((c) => c.id === selectedCameraId);
    const next = cameras[(idx + 1) % cameras.length];
    if (next) setSelectedCameraId(next.id);
  };

  return (
    <div className="space-y-3">
      {cameras.length > 1 && (
        <div className="flex items-center gap-2">
          <select
            value={selectedCameraId}
            onChange={(e) => setSelectedCameraId(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
            aria-label="Pilih Kamera"
          >
            {cameras.map((cam, i) => (
              <option key={cam.id} value={cam.id}>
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

      <div className="relative rounded-2xl overflow-hidden bg-black min-h-[280px]">
        {starting && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/75 text-[#E8DCC8] text-xs font-semibold">
            <Loader2 className="w-6 h-6 animate-spin text-[#C6A75E]" />
            <span>Membuka kamera...</span>
          </div>
        )}
        <div id={elementId} className="w-full min-h-[280px] rounded-2xl overflow-hidden bg-black" />
      </div>

      <p className="text-xs opacity-75">Arahkan kamera ke QR pada kartu pelanggan</p>

      <button
        type="button"
        onClick={async () => {
          await safeStopScanner();
          onClose();
        }}
        className="w-full py-3 rounded-2xl bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2"
      >
        <StopCircle className="w-4 h-4" /> Tutup Kamera
      </button>
    </div>
  );
}
