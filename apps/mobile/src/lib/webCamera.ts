import { normalizeWebPhotoDataUrl } from './cardExport';
import { IS_WEB } from './platform';

/**
 * Synchronously open the phone's real native Photo Camera via <input capture>.
 * Must be invoked directly inside a user tap handler (no await beforehand)
 * for iOS Safari & Android Chrome gesture policies.
 */
export function openWebNativeCamera(
  facing: 'environment' | 'user',
  onPhoto: (dataUrl: string) => void
): boolean {
  if (!IS_WEB || typeof document === 'undefined') return false;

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
    void normalizeWebPhotoDataUrl(tempUrl, 1280)
      .then((dataUrl) => {
        onPhoto(dataUrl);
      })
      .finally(() => {
        URL.revokeObjectURL(tempUrl);
      });
  };

  input.addEventListener('change', handleChange);
  input.addEventListener('cancel', handleCancel);
  document.body.appendChild(input);
  input.click();
  return true;
}
