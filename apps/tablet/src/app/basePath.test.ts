import { describe, expect, it, vi } from 'vitest';
import { restoreDeepLink, routerBasename } from './basePath.ts';

describe('routerBasename', () => {
  it('is / locally and the folder without its trailing slash on GitHub Pages', () => {
    expect(routerBasename('/')).toBe('/');
    expect(routerBasename('/cafe-apps/tablet/')).toBe('/cafe-apps/tablet');
  });
});

describe('restoreDeepLink', () => {
  const run = (base: string, search: string) => {
    const replaceState = vi.fn();
    restoreDeepLink(base, { search }, { replaceState });
    return replaceState;
  };

  it('puts the original path, query and hash back under the base', () => {
    expect(run('/cafe-apps/tablet/', '?__route=%2Forder%2Fabc%3Fdev%23top')).toHaveBeenCalledWith(
      null,
      '',
      '/cafe-apps/tablet/order/abc?dev#top',
    );
    expect(run('/', '?__route=%2Fbasket')).toHaveBeenCalledWith(null, '', '/basket');
  });

  it('does nothing without the parameter, or for anything but an app path', () => {
    expect(run('/cafe-apps/tablet/', '')).not.toHaveBeenCalled();
    expect(run('/cafe-apps/tablet/', '?dev')).not.toHaveBeenCalled();
    expect(run('/cafe-apps/tablet/', '?__route=https%3A%2F%2Fexample.com')).not.toHaveBeenCalled();
    expect(run('/cafe-apps/tablet/', '?__route=%2F%2Fexample.com')).not.toHaveBeenCalled();
    expect(run('/', '?__route=%2F%5Cexample.com')).not.toHaveBeenCalled();
    expect(run('/cafe-apps/tablet/', '?__route=%2F..%2F..%2Fother')).not.toHaveBeenCalled();
  });
});
