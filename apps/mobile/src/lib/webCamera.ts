import { normalizeWebPhotoDataUrl } from './cardExport';
import { IS_WEB } from './platform';

export interface OpenWebNativeCameraOptions {
  maxDim?: number;
  quality?: number;
  onError?: (msg: string) => void;
}

function readFileAsDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
          resolve(reader.result);
        } else {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Synchronously open the phone's real native Photo Camera via <input capture>.
 * Must be invoked directly inside a user tap handler (no await beforehand)
 * for iOS Safari & Android Chrome gesture policies.
 */
export function openWebNativeCamera(
  facing: 'environment' | 'user',
  onPhoto: (dataUrl: string) => void,
  options?: OpenWebNativeCameraOptions
): boolean {
  if (!IS_WEB || typeof document === 'undefined') return false;

  const maxDim = options?.maxDim ?? 1024;
  const quality = options?.quality ?? 0.84;
  const onError = options?.onError;

  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('capture', facing === 'user' ? 'user' : 'environment');
  input.style.position = 'fixed';
  input.style.left = '-9999px';
  input.style.opacity = '0';
  input.style.pointerEvents = 'none';

  const cleanup = () => {
    input.removeEventListener('change', handleChange);
    input.removeEventListener('cancel', handleCancel);
    if (input.parentNode) input.parentNode.removeChild(input);
  };

  const handleCancel = () => {
    cleanup();
  };

  const handleChange = () => {
    const file = input.files?.[0];
    cleanup();
    if (!file) return;
    const tempUrl = URL.createObjectURL(file);
    void (async () => {
      try {
        const normalized = await normalizeWebPhotoDataUrl(tempUrl, maxDim, quality);
        if (normalized.startsWith('data:image/')) {
          onPhoto(normalized);
          return;
        }
        const fallbackDataUrl = await readFileAsDataUrl(file);
        if (fallbackDataUrl) {
          onPhoto(fallbackDataUrl);
          return;
        }
        onError?.('No pudimos leer esa foto. Intenta nuevamente.');
      } catch {
        const fallbackDataUrl = await readFileAsDataUrl(file);
        if (fallbackDataUrl) {
          onPhoto(fallbackDataUrl);
          return;
        }
        onError?.('No pudimos leer esa foto. Intenta nuevamente.');
      } finally {
        URL.revokeObjectURL(tempUrl);
      }
    })();
  };

  input.addEventListener('change', handleChange);
  input.addEventListener('cancel', handleCancel);
  document.body.appendChild(input);
  input.click();
  return true;
}
