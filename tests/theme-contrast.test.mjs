import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
function vars(theme) {
  const block = css.match(new RegExp(`\\[data-theme="${theme}"\\]\\{([^}]*)\\}`))[1];
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):(#[0-9a-fA-F]{6})/g)].map(m => [m[1], m[2]]));
}
function lum(hex) {
  const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255)
    .map(c => c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  return 0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
test('AA text contrast in both themes', () => {
  const pairs = [["--ink", "--paper"], ["--ink-soft", "--paper"], ["--brass", "--paper"], ["--on-brass", "--brass"], ["--sage", "--ivory"], ["--clay", "--paper"]];
  for (const theme of ['light','dark']) {
    const v = vars(theme);
    for (const [fg,bg] of pairs) {
      assert.ok(v[fg] && v[bg], `${theme} missing ${fg}/${bg}`);
      assert.ok(ratio(v[fg], v[bg]) >= 4.5, `${theme} ${fg} on ${bg} = ${ratio(v[fg],v[bg]).toFixed(2)}`);
    }
  }
});
