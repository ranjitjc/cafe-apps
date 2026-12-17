/**
 * Serving the app from a sub-folder, such as GitHub Pages (`/cafe-apps/<app>/`, ADR 0006).
 * Locally the base is `/` and both functions change nothing.
 *
 *  - routerBasename: the router's basename for Vite's `import.meta.env.BASE_URL`.
 *  - restoreDeepLink: GitHub Pages has no single-page-app fallback, so a reload or a shared link
 *    such as `/cafe-apps/<app>/order/abc` reaches the site's 404 page (`.github/pages/404.html`).
 *    That page sends the browser to the app's folder with the original path in `?__route=`; this
 *    puts the original address back before the router reads it.
 */
export const ROUTE_PARAM = '__route';

export function routerBasename(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '') || '/';
}

export function restoreDeepLink(
  baseUrl: string,
  location: Pick<Location, 'search'>,
  history: Pick<History, 'replaceState'>,
): void {
  const route = new URLSearchParams(location.search).get(ROUTE_PARAM);
  // Only an app path ("/order/abc?dev"), never a full address or a protocol-relative one.
  if (!route || !route.startsWith('/') || route.startsWith('//')) return;
  const base = routerBasename(baseUrl);
  history.replaceState(null, '', (base === '/' ? '' : base) + route);
}
