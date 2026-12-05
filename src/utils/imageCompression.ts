export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  approximateBytes: number;
}

const MAX_DIMENSION = 640;
const FALLBACK_DIMENSION = 480;
const TARGET_MAX_BYTES = 95 * 1024;
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

function estimateBase64Bytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) return dataUrl.length;
  const base64Length = dataUrl.length - commaIndex - 1;
  return Math.floor((base64Length * 3) / 4);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function renderCompressedDataUrl(
  img: HTMLImageElement,
  maxDim: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  const scale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas rendering is unavailable in this browser.');
  }

  // Fill warm white backdrop in case a transparent PNG is uploaded
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  return { dataUrl, width, height };
}

/**
 * Compresses an uploaded image file client-side into a lightweight JPEG base64 data URL
 * so localStorage remains safely under browser storage limits.
 */
export async function compressImageToBase64(
  file: File
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Image is larger than 15 MB. Please choose a smaller photo.');
  }

  const img = await loadImageFromFile(file);

  const attempts: Array<{ maxDim: number; quality: number }> = [
    { maxDim: MAX_DIMENSION, quality: 0.76 },
    { maxDim: MAX_DIMENSION, quality: 0.6 },
    { maxDim: FALLBACK_DIMENSION, quality: 0.52 },
  ];

  let latest = renderCompressedDataUrl(img, attempts[0].maxDim, attempts[0].quality);
  let bytes = estimateBase64Bytes(latest.dataUrl);

  for (let i = 1; i < attempts.length && bytes > TARGET_MAX_BYTES; i++) {
    latest = renderCompressedDataUrl(img, attempts[i].maxDim, attempts[i].quality);
    bytes = estimateBase64Bytes(latest.dataUrl);
  }

  return {
    dataUrl: latest.dataUrl,
    width: latest.width,
    height: latest.height,
    approximateBytes: bytes,
  };
}
