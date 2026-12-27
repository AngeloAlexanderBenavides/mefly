import { Share } from 'react-native';
import { IS_WEB } from './platform';

const MAX_CACHE_ENTRIES = 30;
const OVERSIZED_DATA_URL_LEN = 450_000;
const INLINE_CACHE = new Map<string, string>();
let captureQueue: Promise<unknown> = Promise.resolve();

function setCache(key: string, value: string): void {
  if (INLINE_CACHE.has(key)) {
    INLINE_CACHE.delete(key);
  } else if (INLINE_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldest = INLINE_CACHE.keys().next().value;
    if (oldest !== undefined) INLINE_CACHE.delete(oldest);
  }
  INLINE_CACHE.set(key, value);
}

function shouldInlineUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('blob:')) return true;
  if (/^https?:\/\//i.test(url)) return true;
  if (url.startsWith('/')) return true;
  if (url.startsWith('data:image/') && url.length > OVERSIZED_DATA_URL_LEN) return true;
  return false;
}

function shouldPreserveAlpha(url: string, mimeHint?: string): boolean {
  const lower = url.toLowerCase();
  const mime = (mimeHint ?? '').toLowerCase();
  if (mime.includes('png') || mime.includes('webp')) return true;
  if (lower.startsWith('data:image/png') || lower.startsWith('data:image/webp')) return true;
  if (/\.(png|webp)(\?|$)/i.test(lower)) return true;
  if (lower.includes('/storage/v1/')) return true;
  return false;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

function renderImageToDataUrl(
  img: HTMLImageElement,
  maxDim: number,
  preserveAlpha: boolean,
  quality = 0.88
): string | null {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return null;

  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }

  try {
    if (!preserveAlpha) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return preserveAlpha
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', quality);
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read blob'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToPngBlob(dataUrl: string): Blob | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const parts = dataUrl.split(',');
  if (parts.length < 2) return null;
  try {
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: 'image/png' });
  } catch {
    return null;
  }
}

function waitTwoFrames(): Promise<void> {
  if (typeof requestAnimationFrame !== 'function') return Promise.resolve();
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

/**
 * On web, convert temporary blob:/oversized gallery photos into compact,
 * permanent JPEG data URLs so mobile WebKit/Chrome can render and export cards repeatedly.
 */
export async function normalizeWebPhotoDataUrl(
  uri: string,
  maxDim = 1280,
  quality = 0.88
): Promise<string> {
  if (!IS_WEB || !uri || typeof document === 'undefined') return uri;
  if (uri.startsWith('data:image/') && uri.length <= OVERSIZED_DATA_URL_LEN) {
    return uri;
  }
  try {
    const img = await loadHtmlImage(uri);
    const out = renderImageToDataUrl(img, maxDim, false, quality);
    return out ?? uri;
  } catch {
    return uri;
  }
}

async function urlToInlineDataUrl(url: string): Promise<string | null> {
  const cached = INLINE_CACHE.get(url);
  if (cached) return cached;

  const preserveAlpha = shouldPreserveAlpha(url);

  if (url.startsWith('data:image/')) {
    try {
      const img = await loadHtmlImage(url);
      const resized = renderImageToDataUrl(img, 1080, preserveAlpha, 0.88);
      if (resized) {
        setCache(url, resized);
        return resized;
      }
    } catch {
      // Keep original data URL if canvas resize fails
    }
    return null;
  }

  // Try fetch first (works reliably for blob:, relative /assets/, and CORS-enabled URLs)
  let objectUrlToRevoke: string | null = null;
  try {
    const fetchOpts: RequestInit = /^https?:\/\//i.test(url) ? { mode: 'cors' } : {};
    const resp = await fetch(url, fetchOpts);
    if (resp.ok) {
      const blob = await resp.blob();
      const alpha = shouldPreserveAlpha(url, blob.type);
      objectUrlToRevoke = URL.createObjectURL(blob);
      try {
        const img = await loadHtmlImage(objectUrlToRevoke);
        const resized = renderImageToDataUrl(img, 1080, alpha, 0.88);
        if (resized) {
          setCache(url, resized);
          return resized;
        }
      } catch {
        // Fallback to raw data URL from blob
      }
      const raw = await blobToDataUrl(blob);
      setCache(url, raw);
      return raw;
    }
  } catch {
    // Fallback below via HTMLImageElement
  } finally {
    if (objectUrlToRevoke) {
      URL.revokeObjectURL(objectUrlToRevoke);
    }
  }

  try {
    const img = await loadHtmlImage(url);
    const out = renderImageToDataUrl(img, 1080, preserveAlpha, 0.88);
    if (out) {
      setCache(url, out);
      return out;
    }
  } catch {
    // Unreachable or tainted image
  }
  return null;
}

async function inlineCardImages(root: HTMLElement): Promise<() => void> {
  const restoreFns: Array<() => void> = [];
  const decodePromises: Array<Promise<void>> = [];

  // 1. Inline <img> tags (blob:, http(s):, relative /, oversized data:)
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      const origSrc = img.getAttribute('src') || img.src;
      if (!origSrc || !shouldInlineUrl(origSrc)) return;
      const dataUrl = await urlToInlineDataUrl(origSrc);
      if (!dataUrl || dataUrl === origSrc) return;
      const prevAttr = img.getAttribute('src');
      const prevCrossOrigin = img.getAttribute('crossorigin');
      img.setAttribute('src', dataUrl);
      if (typeof img.decode === 'function') {
        decodePromises.push(img.decode().catch(() => { }));
      }
      restoreFns.push(() => {
        if (prevAttr !== null) img.setAttribute('src', prevAttr);
        if (prevCrossOrigin !== null) {
          img.setAttribute('crossorigin', prevCrossOrigin);
        } else {
          img.removeAttribute('crossorigin');
        }
      });
    })
  );

  // 2. Inline CSS background-image URLs (used by react-native-web <Image>)
  const allNodes = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))];
  await Promise.all(
    allNodes.map(async (el) => {
      const bg = el.style?.backgroundImage;
      if (!bg || !bg.includes('url(')) return;
      const match = bg.match(/url\(["']?([^"')]+)["']?\)/i);
      if (!match) return;
      const url = match[1].trim();
      if (!shouldInlineUrl(url)) return;
      const dataUrl = await urlToInlineDataUrl(url);
      if (!dataUrl || dataUrl === url) return;
      const prevBg = el.style.backgroundImage;
      el.style.backgroundImage = prevBg.replace(url, dataUrl);
      restoreFns.push(() => {
        el.style.backgroundImage = prevBg;
      });
    })
  );

  if (decodePromises.length > 0) {
    await Promise.all(decodePromises);
  }
  await waitTwoFrames();

  return () => {
    for (let i = restoreFns.length - 1; i >= 0; i--) {
      try {
        restoreFns[i]();
      } catch {
        // Ignore restore errors
      }
    }
  };
}

async function runCaptureOnce(elementId: string): Promise<Blob | null> {
  if (!IS_WEB || typeof document === 'undefined') return null;
  const node = document.getElementById(elementId);
  if (!node) return null;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if font readiness rejects
  }

  const restore = await inlineCardImages(node);
  try {
    const { toBlob, toPng } = await import('html-to-image');

    // Tier 1: standard 2x PNG blob (cacheBust MUST be false to avoid corrupting blob: URLs)
    try {
      const blob = await toBlob(node, { pixelRatio: 2, cacheBust: false });
      if (blob && blob.size > 0) return blob;
    } catch {
      // Fall through to Tier 2
    }

    // Tier 2: skipFonts avoids CORS failures on external font stylesheets
    try {
      const blob = await toBlob(node, { pixelRatio: 2, cacheBust: false, skipFonts: true });
      if (blob && blob.size > 0) return blob;
    } catch {
      // Fall through to Tier 3
    }

    // Tier 3: iOS Safari fallback when canvas.toBlob returns null under memory pressure
    try {
      const dataUrl = await toPng(node, { pixelRatio: 1.5, cacheBust: false, skipFonts: true });
      const blob = dataUrlToPngBlob(dataUrl);
      if (blob && blob.size > 0) return blob;
    } catch {
      // Exhausted fallbacks
    }

    return null;
  } catch {
    return null;
  } finally {
    restore();
  }
}

export function captureElementToPngBlob(elementId: string): Promise<Blob | null> {
  if (!IS_WEB || typeof document === 'undefined') return Promise.resolve(null);
  const job = captureQueue.then(
    () => runCaptureOnce(elementId),
    () => runCaptureOnce(elementId)
  );
  captureQueue = job.catch(() => null);
  return job;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

export async function downloadCardPng(
  elementId: string,
  filename: string
): Promise<'downloaded' | 'unsupported' | 'error'> {
  if (!IS_WEB || typeof document === 'undefined') {
    return 'unsupported';
  }
  const blob = await captureElementToPngBlob(elementId);
  if (!blob) return 'error';
  try {
    triggerBlobDownload(blob, filename);
    return 'downloaded';
  } catch {
    return 'error';
  }
}

export async function shareCardPng(
  elementId: string,
  filename: string,
  title: string,
  fallbackText: string
): Promise<'shared' | 'downloaded' | 'cancelled' | 'error'> {
  if (!IS_WEB || typeof document === 'undefined') {
    try {
      await Share.share({ message: fallbackText });
      return 'shared';
    } catch {
      return 'error';
    }
  }

  const blob = await captureElementToPngBlob(elementId);
  if (!blob) return 'error';

  try {
    const file = new File([blob], filename, { type: 'image/png' });
    const canShareFiles =
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] });

    if (canShareFiles) {
      await navigator.share({
        files: [file],
        title,
        text: fallbackText,
      });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    // Fall through to PNG download if share sheet rejects (e.g. NotAllowedError / InvalidStateError)
  }

  try {
    triggerBlobDownload(blob, filename);
    return 'downloaded';
  } catch {
    return 'error';
  }
}
