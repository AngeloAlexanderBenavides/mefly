import { Platform, ViewStyle } from 'react-native';

export const IS_WEB = Platform.OS === 'web';
export const USE_NATIVE_DRIVER = Platform.OS !== 'web';
export const IS_MOBILE_WEB =
  IS_WEB &&
  typeof navigator !== 'undefined' &&
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/** Blur the currently focused DOM element on web before modal/tab transitions to prevent aria-hidden warnings. */
export function blurActiveWeb(): void {
  if (
    IS_WEB &&
    typeof document !== 'undefined' &&
    document.activeElement instanceof HTMLElement
  ) {
    document.activeElement.blur();
  }
}

/** Return CSS backdrop-filter blur styles on web; undefined on native. */
export function webBackdropBlur(radiusPx: number): ViewStyle | undefined {
  if (!IS_WEB) return undefined;
  return {
    backdropFilter: `blur(${radiusPx}px)`,
    WebkitBackdropFilter: `blur(${radiusPx}px)`,
  } as unknown as ViewStyle;
}
