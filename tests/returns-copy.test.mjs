import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const root = new URL('../dist/client/', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const outdated = /Returns or exchanges within 14 days|เปลี่ยนหรือคืนสินค้าภายใน\s*14\s*วัน/i;
const copy = 'จัดส่งภายใน 1–3 วันทำการ และเปลี่ยนหรือคืนสินค้าภายใน 7 วันหลังได้รับสินค้า';
const english = 'Delivery within 1–3 business days. Returns or exchanges within 7 days of receipt.';
const ctx = {window: {}};
runInNewContext(read('translations.js'),ctx);
const {en,th} = ctx.window.AK_TRANSLATIONS;

for (const name of ['mary','daisy','jane','kyle','sample']) {
  test(name + ' specifies seven days from receipt before translation scripts run', () => {
    const html = read('shop/' + name + '/index.html');
    assert.ok(html.includes(copy));
    assert.doesNotMatch(html,outdated);
  });
}
test('Suede Q specifies seven days from receipt', () => {
  const html = read('shop/suede-q/index.html');
  assert.match(html.replace(/\s+/g,' '), /เปลี่ยนหรือคืนสินค้าภายใน 7 วันหลังได้รับสินค้า/);
});
test('cart and policy both specify seven days from receipt', () => {
  assert.ok(read('cart/index.html').includes('คืนและเปลี่ยนสินค้าภายใน 7 วันหลังได้รับสินค้า'));
  assert.ok(read('returns/index.html').includes('7 วันนับจากวันที่ได้รับสินค้า'));
});
test('both dictionaries agree and unrelated generic durations stay intact', () => {
  assert.equal(en[copy],english);
  assert.equal(th[english],copy);
  assert.equal(en['คืนและเปลี่ยนสินค้าภายใน 7 วันหลังได้รับสินค้า'],'Returns or exchanges within 7 days of receipt');
  assert.equal(th['Returns or exchanges within 7 days of receipt'],'คืนและเปลี่ยนสินค้าภายใน 7 วันหลังได้รับสินค้า');
  assert.equal(en['14 วัน'],'14 days');
  for (const dict of [en,th]) for (const [k,v] of Object.entries(dict)) assert.doesNotMatch(k+' '+v,outdated);
});
test('no built page advertises an outdated return period', () => {
  for (const rel of readdirSync(root,{recursive:true}).filter(path=>path.endsWith('.html'))) {
    assert.doesNotMatch(read(rel),outdated,rel);
  }
});
