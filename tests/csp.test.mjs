import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('external scripts only under CSP script-src self plus auth host', () => {
  assert.ok(html.includes('<script src="theme.js"></script>'), 'pre-paint theme script');
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    assert.match(m[1], /\bsrc=/, 'script must be external');
    assert.equal(m[2].trim(), '', 'no inline script body');
    const src = m[1].match(/src="([^"]+)"/)[1];
    assert.ok(!src.startsWith('http') || src.startsWith('https://auth.productbyronee.me/'), `unexpected script host ${src}`);
  }
  assert.doesNotMatch(html, /\son(?:click|input|change|submit|load)=/i, 'no inline handlers');
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/, 'no Google Fonts');
  assert.ok(existsSync(new URL('../theme.js', import.meta.url)));
  const theme = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');
  assert.match(theme, /prefers-color-scheme: dark/);
  assert.match(theme, /sitevisit-agent:theme/);
});
