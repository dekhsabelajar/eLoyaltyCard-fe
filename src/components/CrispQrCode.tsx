'use client';

import { Maximize2, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import React, { useState } from 'react';

interface CrispQrCodeProps {
  value: string;
  size?: number;
  allowFullscreen?: boolean;
  caption?: string;
}

export function CrispQrCode({
  value,
  size = 208,
  allowFullscreen = true,
  caption,
}: CrispQrCodeProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="inline-flex flex-col items-center gap-2.5">
        <div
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

        {allowFullscreen && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1F2A44]/10 dark:bg-white/10 text-xs font-semibold hover:bg-[#C6A75E]/20 transition"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#C6A75E]" /> Perbesar QR
          </button>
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
            Arahkan ke Kamera Kasir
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
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-6 px-6 py-3 rounded-2xl bg-[#1F2A44] text-[#E8DCC8] font-bold text-xs"
          >
            Tutup
          </button>
        </div>
      )}
    </>
  );
}
