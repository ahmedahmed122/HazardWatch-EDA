export interface CompressionOptions {
  maxBytes: number;
  maxDimension: number;
  allowSvg?: boolean;
}

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    img.src = src;
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.ceil((base64.length * 3) / 4);
}

export async function compressImageFile(
  file: File,
  options: CompressionOptions
): Promise<string> {
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

  if (isSvg) {
    if (!options.allowSvg) {
      throw new Error('UNSUPPORTED_FORMAT');
    }
    const text = await file.text();
    // Sanitize basic script tags in SVG before encoding
    const sanitized = text.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
    const dataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(sanitized)))}`;
    if (estimateDataUrlBytes(dataUrl) > options.maxBytes) {
      throw new Error('FILE_TOO_LARGE');
    }
    return dataUrl;
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('UNSUPPORTED_FORMAT');
  }

  const originalDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(originalDataUrl);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > options.maxDimension || height > options.maxDimension) {
    const scale = Math.min(options.maxDimension / width, options.maxDimension / height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas compression is unavailable in this browser.');
  }

  const preferPng = file.type === 'image/png' && options.allowSvg; // preserve transparency for logos
  let quality = 0.85;
  let result = '';

  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    if (preferPng && attempt < 2) {
      result = canvas.toDataURL('image/png');
    } else {
      result = canvas.toDataURL('image/jpeg', quality);
    }

    if (estimateDataUrlBytes(result) <= options.maxBytes) {
      return result;
    }

    quality = Math.max(0.45, quality - 0.12);
    width = Math.max(64, Math.round(width * 0.82));
    height = Math.max(64, Math.round(height * 0.82));
  }

  if (estimateDataUrlBytes(result) > options.maxBytes) {
    throw new Error('FILE_TOO_LARGE');
  }
  return result;
}

export function updateDocumentFavicon(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = href;
}
