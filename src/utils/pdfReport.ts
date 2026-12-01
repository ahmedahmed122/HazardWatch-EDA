import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export interface PdfPageSlice {
  pageIndex: number;
  srcY: number;
  srcHeight: number;
  destHeightMm: number;
}

export interface PdfPaginationPlan {
  pageWidthMm: number;
  pageHeightMm: number;
  marginMm: number;
  contentWidthMm: number;
  contentHeightMm: number;
  pxPerMm: number;
  pages: PdfPageSlice[];
}

export function computePdfPaginationPlan(
  imageWidthPx: number,
  imageHeightPx: number,
  orientation: 'landscape' | 'portrait' = 'landscape',
  marginMm: number = 10
): PdfPaginationPlan {
  const pageWidthMm = orientation === 'landscape' ? 297 : 210;
  const pageHeightMm = orientation === 'landscape' ? 210 : 297;
  const contentWidthMm = pageWidthMm - marginMm * 2;
  const contentHeightMm = pageHeightMm - marginMm * 2;

  if (imageWidthPx <= 0 || imageHeightPx <= 0) {
    return {
      pageWidthMm,
      pageHeightMm,
      marginMm,
      contentWidthMm,
      contentHeightMm,
      pxPerMm: 1,
      pages: [],
    };
  }

  const pxPerMm = imageWidthPx / contentWidthMm;
  const maxSliceHeightPx = Math.max(1, Math.floor(contentHeightMm * pxPerMm));
  const pages: PdfPageSlice[] = [];

  let offsetPx = 0;
  let pageIndex = 0;
  while (offsetPx < imageHeightPx) {
    const remainingPx = imageHeightPx - offsetPx;
    const srcHeight = Math.min(maxSliceHeightPx, remainingPx);
    const destHeightMm = srcHeight / pxPerMm;
    pages.push({
      pageIndex,
      srcY: offsetPx,
      srcHeight,
      destHeightMm,
    });
    offsetPx += srcHeight;
    pageIndex += 1;
  }

  return {
    pageWidthMm,
    pageHeightMm,
    marginMm,
    contentWidthMm,
    contentHeightMm,
    pxPerMm,
    pages,
  };
}

export async function resolveImageToDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) {
    return url;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) return url;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : url);
      };
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function captureElementPng(element: HTMLElement): Promise<string> {
  const options = {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: false,
  };

  try {
    return await toPng(element, options);
  } catch {
    // Fallback if cross-origin font stylesheet blocks CSSRule inspection
    return await toPng(element, {
      ...options,
      skipFonts: true,
    });
  }
}

export async function exportElementToPdf(
  element: HTMLElement,
  options: {
    filename: string;
    orientation?: 'landscape' | 'portrait';
    marginMm?: number;
  }
): Promise<void> {
  const orientation = options.orientation ?? 'landscape';
  const marginMm = options.marginMm ?? 10;

  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font readiness errors
    }
  }

  const fullPngDataUrl = await captureElementPng(element);
  const img = await loadImage(fullPngDataUrl);

  const plan = computePdfPaginationPlan(
    img.naturalWidth,
    img.naturalHeight,
    orientation,
    marginMm
  );

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  if (plan.pages.length === 0) {
    pdf.save(options.filename);
    return;
  }

  const sliceCanvas = document.createElement('canvas');
  const sliceCtx = sliceCanvas.getContext('2d');
  if (!sliceCtx) {
    throw new Error('Could not initialize canvas context for PDF export.');
  }

  for (const slice of plan.pages) {
    if (slice.pageIndex > 0) {
      pdf.addPage('a4', orientation);
    }

    sliceCanvas.width = img.naturalWidth;
    sliceCanvas.height = slice.srcHeight;
    sliceCtx.fillStyle = '#ffffff';
    sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    sliceCtx.drawImage(
      img,
      0,
      slice.srcY,
      img.naturalWidth,
      slice.srcHeight,
      0,
      0,
      img.naturalWidth,
      slice.srcHeight
    );

    const sliceDataUrl = sliceCanvas.toDataURL('image/png');
    pdf.addImage(
      sliceDataUrl,
      'PNG',
      plan.marginMm,
      plan.marginMm,
      plan.contentWidthMm,
      slice.destHeightMm,
      undefined,
      'FAST'
    );
  }

  pdf.save(options.filename);
}
