#!/usr/bin/env node
// Speed gate. Source: backup-config/agent-kit/speed. Edit it there, then copy it into each site.
//   node scripts/speed-gate.mjs http://localhost:4411            test the pages in speed.budget.json
//   node scripts/speed-gate.mjs http://localhost:4411 --report   print the numbers and never fail
// It loads each page as a mid-range phone: 4 times slower CPU, 1.6 Mbps down, 150 ms delay.
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const LIMITS = { totalKB: 500, jsKB: 100, cssKB: 50, fontKB: 120, imageKB: 300, requests: 40, lcpMs: 2500, cls: 0.1, blockMs: 200, nodes: 1500, heapMB: 30, idleCpu: 5, thirdParty: 0 };
const [base, flag] = process.argv.slice(2);
if (!base) { console.error('Give the address of a running site, such as http://localhost:4411'); process.exit(2); }
const file = join(process.cwd(), 'speed.budget.json');
const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const pages = config.pages ?? ['/'];
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? join(process.cwd(), 'package.json'))('@playwright/test');
const browser = await chromium.launch(), origin = new URL(base).origin;
let failed = 0;

const median = list => [...list].sort((a, b) => a - b)[list.length >> 1];

async function load(path) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage(), cdp = await context.newCDPSession(page), files = new Map(), problems = [];
  await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  cdp.on('Network.responseReceived', e => files.set(e.requestId, { url: e.response.url, type: e.type, cache: e.response.headers['cache-control'] ?? e.response.headers['Cache-Control'] ?? '', size: 0 }));
  cdp.on('Network.loadingFinished', e => { const f = files.get(e.requestId); if (f) f.size = e.encodedDataLength; });
  await page.addInitScript(() => {
    window.__speed = { lcp: 0, cls: 0, block: 0, at: '' };
    new PerformanceObserver(l => { for (const e of l.getEntries()) { __speed.lcp = e.startTime; __speed.at = e.element?.tagName + (e.url ? ' ' + e.url.split('/').pop() : ''); } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) __speed.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) __speed.block += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(base.replace(/\/$/, '') + path, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForTimeout(1500);
  const cpu = async () => (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value;
  const speed = await page.evaluate(() => __speed);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const before = await cpu(); await page.waitForTimeout(3000); const idleCpu = (await cpu() - before) / 3 * 100;
  await cdp.send('HeapProfiler.collectGarbage');
  const heap = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'JSHeapUsedSize').value;
  const dom = await page.evaluate(() => ({
    nodes: document.querySelectorAll('*').length,
    big: [...document.images].filter(i => i.complete && i.naturalWidth && i.clientWidth && !i.currentSrc.includes('.svg') && i.naturalWidth > i.clientWidth * devicePixelRatio * 1.6 && i.naturalWidth - i.clientWidth * devicePixelRatio > 200).map(i => `${i.currentSrc.split('/').pop()} is ${i.naturalWidth} px wide and shows at ${i.clientWidth}`),
    eager: [...document.images].filter(i => i.loading !== 'lazy' && i.getBoundingClientRect().top > innerHeight * 1.5).map(i => i.currentSrc.split('/').pop()),
    unsized: [...document.images].filter(i => !(i.hasAttribute('width') && i.hasAttribute('height')) && getComputedStyle(i).aspectRatio === 'auto').map(i => i.currentSrc.split('/').pop()),
  }));
  const list = [...files.values()].filter(f => /^http/.test(f.url)), kb = type => list.filter(f => !type || f.type === type).reduce((n, f) => n + f.size, 0) / 1024;
  if (dom.big.length) problems.push(`${dom.big.length} pictures are larger than the screen needs: ${dom.big.slice(0, 3).join(', ')}`);
  if (dom.eager.length) problems.push(`${dom.eager.length} pictures far down the page load at once: ${dom.eager.slice(0, 3).join(', ')}`);
  if (dom.unsized.length) problems.push(`${dom.unsized.length} pictures have no width and height: ${dom.unsized.slice(0, 3).join(', ')}`);
  const stale = list.filter(f => /\/(_astro|fonts)\//.test(f.url) && !/immutable|max-age=\d{7,}/.test(f.cache));
  if (stale.length) problems.push(`${stale.length} fixed files are not kept in the browser cache: ${stale[0].url.split('/').pop()}`);
  await context.close();
  return { problems, lcpAt: speed.at, totalKB: kb(), jsKB: kb('Script'), cssKB: kb('Stylesheet'), fontKB: kb('Font'), imageKB: kb('Image'), requests: list.length, lcpMs: speed.lcp, cls: speed.cls, blockMs: speed.block, nodes: dom.nodes, heapMB: heap / 1048576, idleCpu, thirdParty: list.filter(f => new URL(f.url).origin !== origin).length };
}

for (const entry of pages) {
  const path = entry.path ?? entry, limits = { ...LIMITS, ...config.limits, ...entry.limits };
  const runs = []; for (let i = 0; i < (flag === '--report' ? 1 : 3); i++) runs.push(await load(path));
  const result = Object.fromEntries(Object.keys(LIMITS).map(k => [k, median(runs.map(r => r[k]))]));
  const over = Object.keys(LIMITS).filter(k => result[k] > limits[k]).map(k => `${k} ${Number(result[k].toFixed(2))} is over ${limits[k]}`);
  const problems = [...over, ...runs[0].problems];
  failed += problems.length;
  const n = k => Math.round(result[k]);
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${path}  ${n('totalKB')} KB (js ${n('jsKB')}, css ${n('cssKB')}, fonts ${n('fontKB')}, pictures ${n('imageKB')}), ${n('requests')} files, main content ${n('lcpMs')} ms [${runs[0].lcpAt}], shift ${result.cls.toFixed(3)}, blocked ${n('blockMs')} ms, ${n('nodes')} nodes, heap ${result.heapMB.toFixed(1)} MB, idle CPU ${result.idleCpu.toFixed(1)}%`);
  for (const p of problems) console.log(`     ${p}`);
}
await browser.close();
console.log(failed ? `${failed} speed problems` : `${pages.length} pages are inside the speed budget`);
process.exit(failed && flag !== '--report' ? 1 : 0);
