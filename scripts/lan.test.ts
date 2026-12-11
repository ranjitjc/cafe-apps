import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  appOrigins,
  buildBanner,
  mergeOrigins,
  parseEnvFile,
  pickLanIp,
  type NetInterfaces,
} from './lan.ts';

const v4 = (address: string, internal = false) => ({ address, family: 'IPv4', internal });

describe('pickLanIp', () => {
  it('prefers en0', () => {
    const nets: NetInterfaces = { bridge0: [v4('10.0.0.9')], en0: [v4('192.168.1.20')] };
    assert.equal(pickLanIp(nets), '192.168.1.20');
  });
  it('falls back to another non-internal IPv4, skipping loopback, IPv6 and link-local', () => {
    const nets: NetInterfaces = {
      lo0: [v4('127.0.0.1', true)],
      en1: [{ address: 'fe80::1', family: 'IPv6', internal: false }, v4('169.254.3.4')],
      eth0: [v4('10.1.2.3')],
    };
    assert.equal(pickLanIp(nets), '10.1.2.3');
  });
  it('accepts numeric family 4', () => {
    assert.equal(
      pickLanIp({ wlan0: [{ address: '172.16.0.5', family: 4, internal: false }] }),
      '172.16.0.5',
    );
  });
  it('returns null when there is none', () => {
    assert.equal(pickLanIp({ lo0: [v4('127.0.0.1', true)] }), null);
  });
  it('uses the override, and rejects one that is not IPv4', () => {
    assert.equal(pickLanIp({ en0: [v4('192.168.1.20')] }, '10.9.9.9'), '10.9.9.9');
    assert.equal(pickLanIp({ en0: [v4('192.168.1.20')] }, 'my-mac.local'), null);
    assert.equal(pickLanIp({ en0: [v4('192.168.1.20')] }, '300.1.1.1'), null);
  });
});

describe('origins', () => {
  it('builds full origins for both apps', () => {
    assert.deepEqual(appOrigins('192.168.1.20', 5173, 5174), [
      'http://192.168.1.20:5173',
      'http://192.168.1.20:5174',
    ]);
  });
  it('merges with existing entries without repeats and trims blanks', () => {
    const added = ['http://192.168.1.20:5173', 'http://192.168.1.20:5174'];
    assert.equal(
      mergeOrigins(' https://cafe.example , http://192.168.1.20:5173,, ', added),
      'https://cafe.example,http://192.168.1.20:5173,http://192.168.1.20:5174',
    );
    assert.equal(mergeOrigins(undefined, added), added.join(','));
  });
});

describe('parseEnvFile', () => {
  it('reads values, skips comments, handles quotes and empty values', () => {
    const env = parseEnvFile(
      ['# c', 'BARISTA_PASSCODE=', 'A="x y"', "B='z'", 'C=1 # note', '# D=4', 'export E=5'].join(
        '\n',
      ),
    );
    assert.deepEqual(env, { BARISTA_PASSCODE: '', A: 'x y', B: 'z', C: '1', E: '5' });
  });
});

describe('buildBanner', () => {
  it('lists the URLs and never an env value it was not given', () => {
    const text = buildBanner({
      ip: '192.168.1.20',
      phonePort: 5173,
      tabletPort: 5174,
      serverPort: 8787,
      origins: 'http://192.168.1.20:5173,http://192.168.1.20:5174',
    });
    assert.match(text, /Phone app: {3}http:\/\/192\.168\.1\.20:5173/);
    assert.match(text, /Tablet app: {2}http:\/\/192\.168\.1\.20:5174/);
    assert.match(text, /192\.168\.1\.20:8787\/health/);
    assert.match(text, /BARISTA_PASSCODE/);
  });
});
