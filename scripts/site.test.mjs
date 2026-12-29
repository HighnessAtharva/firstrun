// Browser checks for docs/. Needs a running preview and Playwright from any project:
//   PLAYWRIGHT_FROM=/path/to/project/package.json BASE=http://localhost:4412 node --test scripts/site.test.mjs
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { build } from './build_lucky_draw.mjs';

const BASE = process.env.BASE ?? 'http://localhost:4412', AUDIT = '/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? join(process.cwd(), 'package.json'))('@playwright/test');
let browser; before(async () => { browser = await chromium.launch(); }); after(() => browser.close());

async function open(path) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 850 } }), page = await context.newPage(), asked = [], errors = [];
  await context.route(/^https?:\/\/(?!localhost)/, r => { asked.push(r.request().url()); const script = r.request().resourceType() === 'script'; return r.fulfill({ status: 200, contentType: script ? 'text/javascript' : 'text/html', body: script ? '' : 'stand-in' }); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + path); await page.waitForTimeout(700);
  return { page, asked, errors };
}
const post = async (page, sel) => { await page.locator(sel + '[href*="intent"]').waitFor({ state: 'attached' }); const u = new URL(await page.locator(sel).getAttribute('href')); return { text: u.searchParams.get('text'), url: u.searchParams.get('url'), via: u.searchParams.get('via') }; };
const good = p => { assert.equal(p.via, 'cultist_dev'); assert.ok(p.text.length < 200, p.text); assert.doesNotMatch(p.text, /[–—;]/); };

for (const path of ['/', '/doc-audit/', '/doc-test/', '/judges/', '/plan/', '/lucky-draw/', '/privacy/', '/terms/']) test(`${path} loads the signup only after a click`, async () => {
  const { page, asked, errors } = await open(path);
  assert.deepEqual(asked.filter(u => /substack|blog\.atharvashah|google|x\.com/.test(u)), []);
  assert.equal(await page.locator('[data-news-frame]').count(), 0);
  await page.locator('.sf [data-news-open]').click(); await page.locator('[data-news-frame]').waitFor();
  assert.ok(asked.some(u => u.startsWith('https://blog.atharvashah.com/embed'))); assert.deepEqual(errors, []);
});

test('the lucky draw page is current', () => assert.equal(readFileSync(new URL('../docs/lucky-draw/index.html', import.meta.url), 'utf8'), build(), 'run node scripts/build_lucky_draw.mjs'));

test('a shared run opens the same run', async () => {
  const { page, errors } = await open('/doc-test/#ex=dbt');
  await page.locator('#shBtn').click(); const p = await post(page, '#shX'); good(p);
  const b = await open(p.url.replace(BASE, ''));
  assert.equal(await b.page.locator('#ttl').textContent(), await page.locator('#ttl').textContent()); assert.deepEqual(errors, []);
});

test('a shared audit and a shared finding open the same thing', async () => {
  const { page, errors } = await open(AUDIT + '#c=3');
  const whole = await post(page, '#sh-x'), one = await post(page, '#shf-x'); good(whole); good(one);
  assert.ok(whole.url.endsWith(AUDIT)); assert.ok(one.url.endsWith(AUDIT + '#c=3'));
  const b = await open(one.url.replace(BASE, ''));
  assert.equal(await b.page.locator('#dw-t').textContent(), await page.locator('#dw-t').textContent()); assert.deepEqual(errors, []);
});

test('the quiet newsletter line waits for a copied result', async () => {
  const { page } = await open(AUDIT);
  assert.ok(await page.locator('#news-gap').isHidden());
  await page.locator('#gr-copy').click(); assert.ok(await page.locator('#news-gap').isVisible());
  const t = await open('/doc-test/#ex=dbt&stage=pr');
  assert.equal(await t.page.locator('.newsline:visible').count(), 0);
  await t.page.getByRole('button', { name: 'Copy PR text' }).first().click(); assert.equal(await t.page.locator('.newsline:visible').count(), 1);
});

test('the finding rows on the home page fill in when a reader gets there', async () => {
  const { page, asked, errors } = await open('/');
  const got = []; page.on('request', r => got.push(r.url()));
  await page.locator('#finds').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  assert.ok(got.some(u => u.includes('/audits/audit-'))); assert.match(await page.locator('#finds .fd [data-f=when]').first().textContent(), /Last edited/); assert.deepEqual(errors, []);
});

// The visit count runs only on the public address, so this visitor sees the preview under that name. Every outside call gets a stand-in.
for (const width of [1280, 375]) test(`the visit count runs by default and stops after the off button at ${width} px`, async () => {
  const LIVE = 'https://firstrun.atharvashah.com', context = await browser.newContext({ viewport: { width, height: 800 } }), hits = [];
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  await context.route('**/*', async r => {
    const u = new URL(r.request().url());
    if (u.origin !== LIVE) { if (/google/.test(u.host)) hits.push(u.href); return r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); }
    return r.fulfill({ response: await r.fetch({ url: BASE + u.pathname + u.search }) });
  });
  const page = await context.newPage(), press = v => page.locator(`[data-visit-choice] button[value=${v}]`).click();
  const open = async path => { hits.length = 0; await page.goto(LIVE + path); await page.waitForTimeout(1600); return hits.length; };
  assert.ok(await open('/privacy/') > 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the page scrolls sideways');
  await press('off');
  for (const path of ['/', '/doc-audit/', '/doc-test/', '/judges/', '/plan/', '/lucky-draw/', '/terms/', '/privacy/']) assert.equal(await open(path), 0, `${path} still calls Google`);
  assert.deepEqual(await context.cookies(), []);
  await press('on'); assert.ok(await open('/') > 0); await context.close();
});
