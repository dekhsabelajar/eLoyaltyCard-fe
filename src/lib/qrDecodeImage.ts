import jsQR from 'jsqr';

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat file gambar QR.'));
    img.src = url;
  });
}

function tryJsQrAtScale(img: HTMLImageElement, maxDim: number): string | null {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return null;

  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const result = jsQR(imgData.data, w, h, { inversionAttempts: 'attemptBoth' });
  return result?.data?.trim() || null;
}

export async function decodeQrFromImageFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);

    const DetectorCtor = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike })
      .BarcodeDetector;
    if (DetectorCtor) {
      try {
        const detector = new DetectorCtor({ formats: ['qr_code'] });
        const hits = await detector.detect(img);
        const val = hits.find((h) => Boolean(h.rawValue?.trim()))?.rawValue?.trim();
        if (val) return val;
      } catch {
        // Fallback to jsQR
      }
    }

    for (const maxDim of [1200, 640]) {
      const decoded = tryJsQrAtScale(img, maxDim);
      if (decoded) return decoded;
    }

    throw new Error('QR tidak terbaca dari foto. Gunakan input nomor WA.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
