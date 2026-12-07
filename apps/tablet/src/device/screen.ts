/**
 * Full screen and keep awake (tablet flow §5 item 7: "Screen stays awake during service and the
 * app stays full screen (Build: a screen wake lock where the browser supports it)"; brief
 * decision 11: the tablet app runs full screen in the tablet's browser).
 *
 * Both start from the T0 "Show orders" tap (browsers require a user gesture for full screen).
 * Graceful fallbacks: where the Fullscreen API or the Screen Wake Lock API is missing or refused
 * (older Safari, an insecure LAN origin for wake lock), nothing is shown and the app works as
 * normal; the build notes tell the owner how to keep the screen on in the tablet's settings.
 * The wake lock is released by the browser when the page is hidden, so it is requested again
 * whenever the page becomes visible.
 */

export interface ScreenControl {
  /** Call from a user gesture. */
  enter(): void;
}

interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
  addEventListener(type: 'release', listener: () => void): void;
}

interface WakeLockLike {
  request(type: 'screen'): Promise<WakeLockSentinelLike>;
}

export class BrowserScreenControl implements ScreenControl {
  private sentinel: WakeLockSentinelLike | null = null;
  private wanted = false;

  enter(): void {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => void;
    };
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {
            // Refused or unsupported: carry on in the normal browser window.
          });
        } else el.webkitRequestFullscreen?.();
      }
    } catch {
      // Not available.
    }
    if (!this.wanted) {
      this.wanted = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void this.keepAwake();
      });
    }
    void this.keepAwake();
  }

  private async keepAwake() {
    const wakeLock = (navigator as Navigator & { wakeLock?: WakeLockLike }).wakeLock;
    if (!wakeLock || (this.sentinel && !this.sentinel.released)) return;
    try {
      this.sentinel = await wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        this.sentinel = null;
      });
    } catch {
      // Refused (battery saver, insecure origin): the screen follows the tablet's own settings.
    }
  }
}
