// Tests for the GitHub Pages 404 page (scripts/pages/404.html, ADR 0006): it sends a deep link in
// one of the apps to that app's folder with the path in ?__route=, and does nothing otherwise.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const html = readFileSync(resolve(import.meta.dirname, 'pages/404.html'), 'utf8').replaceAll(
  '__SITE_BASE__',
  '/cafe-apps',
);
const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!;

function visit(pathname: string, search = '', hash = ''): string | undefined {
  let target: string | undefined;
  const window = { location: { pathname, search, hash, replace: (u: string) => (target = u) } };
  new Function('window', script)(window);
  return target;
}

describe('pages 404.html', () => {
  it('sends a deep link to its app with the path, query and hash in ?__route=', () => {
    assert.equal(
      visit('/cafe-apps/phone/order/abc', '?dev', '#x'),
      '/cafe-apps/phone/?__route=' + encodeURIComponent('/order/abc?dev#x'),
    );
    assert.equal(
      visit('/cafe-apps/tablet/orders/1'),
      '/cafe-apps/tablet/?__route=' + encodeURIComponent('/orders/1'),
    );
    assert.equal(visit('/cafe-apps/phone'), '/cafe-apps/phone/?__route=' + encodeURIComponent('/'));
  });

  it('leaves other addresses on the not-found page', () => {
    assert.equal(visit('/cafe-apps/nothing'), undefined);
    assert.equal(visit('/cafe-apps/phoney/x'), undefined);
    assert.equal(visit('/other-repo/phone/x'), undefined);
  });

  it('never loops: an address already sent once stays on the not-found page', () => {
    assert.equal(visit('/cafe-apps/phone/', '?__route=%2Forder%2Fabc'), undefined);
  });

  it('links back to the landing page under the site path', () => {
    assert.match(html, /href="\/cafe-apps\/"/);
  });
});
