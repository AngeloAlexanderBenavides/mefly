import { Platform, Share } from 'react-native';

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

function isCrossOriginHttp(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  if (typeof window === 'undefined') return false;
  try {
    return new URL(url, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const resp = await fetch(url, { mode: 'cors' });
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return await blobToDataUrl(blob);
  } catch {
    return null;
  }
}

async function inlineExternalImages(root: HTMLElement): Promise<() => void> {
  const restoreFns: Array<() => void> = [];

  // 1. Inline cross-origin <img> tags
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      const origSrc = img.getAttribute('src') || img.src;
      if (!origSrc || !isCrossOriginHttp(origSrc)) return;
      const dataUrl = await fetchAsDataUrl(origSrc);
      if (!dataUrl) return;
      const prevAttr = img.getAttribute('src');
      const prevCrossOrigin = img.getAttribute('crossorigin');
      img.setAttribute('src', dataUrl);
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

  // 2. Inline cross-origin CSS background-image URLs (used by react-native-web <Image>)
  const allNodes = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))];
  await Promise.all(
    allNodes.map(async (el) => {
      const bg = el.style?.backgroundImage;
      if (!bg || !bg.includes('url(')) return;
      const match = bg.match(/url\(["']?(https?:\/\/[^"')]+)["']?\)/i);
      if (!match) return;
      const url = match[1];
      if (!isCrossOriginHttp(url)) return;
      const dataUrl = await fetchAsDataUrl(url);
      if (!dataUrl) return;
      const prevBg = el.style.backgroundImage;
      el.style.backgroundImage = prevBg.replace(url, dataUrl);
      restoreFns.push(() => {
        el.style.backgroundImage = prevBg;
      });
    })
  );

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

export async function captureElementToPngBlob(elementId: string): Promise<Blob | null> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return null;
  const node = document.getElementById(elementId);
  if (!node) return null;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if font readiness rejects
  }

  const restore = await inlineExternalImages(node);
  try {
    const { toBlob } = await import('html-to-image');
    try {
      return await toBlob(node, { pixelRatio: 2.5, cacheBust: true });
    } catch {
      // Retry without embedding external CSS font rules if CORS blocks Google Fonts stylesheet
      return await toBlob(node, { pixelRatio: 2.5, cacheBust: true, skipFonts: true });
    }
  } catch {
    return null;
  } finally {
    restore();
  }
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
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export async function downloadCardPng(
  elementId: string,
  filename: string
): Promise<'downloaded' | 'unsupported' | 'error'> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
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
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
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
    // Fall through to PNG download if share sheet fails for another reason
  }

  try {
    triggerBlobDownload(blob, filename);
    return 'downloaded';
  } catch {
    return 'error';
  }
}
