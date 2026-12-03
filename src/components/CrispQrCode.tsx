'use client';

import { Download, Maximize2, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import React, { useRef, useState } from 'react';

interface CrispQrCodeProps {
  value: string;
  size?: number;
  allowFullscreen?: boolean;
  caption?: string;
  downloadFileName?: string;
  downloadTitle?: string;
}

export function CrispQrCode({
  value,
  size = 208,
  allowFullscreen = true,
  caption,
  downloadFileName,
  downloadTitle,
}: CrispQrCodeProps) {
  const [open, setOpen] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  const handleDownload = () => {
    const sourceCanvas = qrWrapRef.current?.querySelector('canvas');
    if (!sourceCanvas) return;

    const out = document.createElement('canvas');
    const width = 900;
    const height = downloadTitle ? 1120 : 960;
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Pure white card background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle luxury gold border
    ctx.strokeStyle = '#C6A75E';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    let qrY = 90;
    if (downloadTitle) {
      ctx.fillStyle = '#C6A75E';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('E-LOYALTY CARD • SCAN DI MEJA KASIR', width / 2, 92);

      ctx.fillStyle = '#121826';
      ctx.font = 'bold 44px sans-serif';
      ctx.fillText(downloadTitle.slice(0, 32), width / 2, 152);
      qrY = 195;
    }

    const qrDrawSize = 680;
    const qrX = (width - qrDrawSize) / 2;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sourceCanvas, qrX, qrY, qrDrawSize, qrDrawSize);

    ctx.fillStyle = '#1F2A44';
    ctx.font = '600 22px monospace';
    ctx.textAlign = 'center';
    const footerText = caption || value;
    ctx.fillText(
      footerText.length > 56 ? `${footerText.slice(0, 53)}...` : footerText,
      width / 2,
      qrY + qrDrawSize + 58
    );

    const dataUrl = out.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = downloadFileName || 'qr-meja-eloyaltycard.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      <div className="inline-flex flex-col items-center gap-2.5">
        <div
          ref={qrWrapRef}
          onClick={allowFullscreen ? () => setOpen(true) : undefined}
          role={allowFullscreen ? 'button' : undefined}
          tabIndex={allowFullscreen ? 0 : undefined}
          onKeyDown={
            allowFullscreen
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setOpen(true);
                  }
                }
              : undefined
          }
          style={{ backgroundColor: '#FFFFFF', colorScheme: 'light', filter: 'none' }}
          className={`inline-flex flex-col items-center p-3 rounded-2xl border-2 border-[#C6A75E]/40 shadow-md ${
            allowFullscreen ? 'cursor-pointer hover:border-[#C6A75E] transition' : ''
          }`}
        >
          <QRCodeCanvas
            value={value}
            size={size * 3}
            fgColor="#000000"
            bgColor="#FFFFFF"
            level="M"
            marginSize={4}
            className="qr-crisp"
            style={{ width: size, height: size, imageRendering: 'pixelated', display: 'block' }}
          />
        </div>

        {caption && <p className="text-xs font-mono font-semibold opacity-75">{caption}</p>}

        {(allowFullscreen || downloadFileName) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {allowFullscreen && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1F2A44]/10 dark:bg-white/10 text-xs font-semibold hover:bg-[#C6A75E]/20 transition"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#C6A75E]" /> Perbesar QR
              </button>
            )}
            {downloadFileName && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1F2A44] text-[#E8DCC8] border border-[#C6A75E]/40 text-xs font-bold hover:border-[#C6A75E] transition shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-[#C6A75E]" /> Download QR (PNG)
              </button>
            )}
          </div>
        )}
      </div>

      {open && (
        <div
          style={{ backgroundColor: '#FFFFFF', colorScheme: 'light' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-white text-[#121826]"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-5 right-5 p-2.5 rounded-2xl bg-[#1F2A44] text-white shadow-lg"
            aria-label="Tutup QR Layar Penuh"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="text-xs uppercase tracking-widest text-[#1F2A44]/70 font-bold mb-4">
            {downloadTitle ? `Scan QR • ${downloadTitle}` : 'Arahkan ke Kamera Kasir'}
          </p>
          <div
            style={{ backgroundColor: '#FFFFFF', colorScheme: 'light' }}
            className="p-4 rounded-3xl border-2 border-[#1F2A44]/15 shadow-xl"
          >
            <QRCodeCanvas
              value={value}
              size={840}
              fgColor="#000000"
              bgColor="#FFFFFF"
              level="M"
              marginSize={4}
              className="qr-crisp"
              style={{ width: 280, height: 280, imageRendering: 'pixelated', display: 'block' }}
            />
          </div>
          {caption && <p className="mt-4 text-sm font-mono font-bold text-[#1F2A44]">{caption}</p>}
          <div className="mt-6 flex items-center gap-3">
            {downloadFileName && (
              <button
                type="button"
                onClick={handleDownload}
                className="px-5 py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs inline-flex items-center gap-1.5 shadow"
              >
                <Download className="w-4 h-4" /> Download QR (PNG)
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-6 py-3 rounded-2xl bg-[#1F2A44] text-[#E8DCC8] font-bold text-xs"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
