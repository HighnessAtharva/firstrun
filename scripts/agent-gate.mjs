#!/usr/bin/env node
// agent-kit v2. Source: backup-config/agent-kit.
// Acts like a visiting agent. Usage: node scripts/agent-gate.mjs http://localhost:8787 https://name.atharvashah.com
const [base, origin] = process.argv.slice(2); let bad = 0, n = 0;
if (!origin) { console.error('Usage: agent-gate.mjs <running site> <public origin>'); process.exit(2); }
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const get = (p, h = {}) => fetch(base + p, { headers: h, redirect: 'follow' });
const site = await (await get('/site.json')).json(), guide = await (await get('/agents.md')).text(), full = await (await get('/llms-full.txt')).text();
ok(guide.includes('https://atharvashah.com'), 'agents.md names atharvashah.com');
ok((await get('/AGENTS.md')).ok, '/AGENTS.md works'); ok((await (await get('/llms.txt')).text()).startsWith('# '), 'llms.txt starts with a title');
for (const p of site.pages) {
  const path = p.url.replace(origin, ''), md = p.markdown.replace(origin, ''), r = await get(md), t = await r.text();
  ok(r.ok && /text\/markdown/.test(r.headers.get('content-type') ?? ''), `${md} is Markdown`);
  ok(t.trimEnd().endsWith('by [Atharva Shah](https://atharvashah.com)'), `${md} ends with its source`);
  ok((t.match(/^Source: \[/gm) ?? []).length === 1, `${md} has one source line`);
  ok(/^# /m.test(t) && t.length > 600, `${md} has real content`); ok(!/<(div|span|script|style)\b/i.test(t), `${md} has no leftover HTML`);
  ok((r.headers.get('link') ?? '').includes(`<${p.url}>; rel="canonical"`), `${md} names its public canonical page`); ok(full.includes(p.url), `llms-full.txt holds ${path}`);
  const a = await get(path, { accept: 'text/markdown, text/html;q=0.9, */*;q=0.1' }); ok(await a.text() === t, `${path} answers Accept: text/markdown`);
  const h = await get(path, { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }); ok(/text\/html/.test(h.headers.get('content-type') ?? ''), `${path} still gives people HTML`);
  ok(/accept/i.test(h.headers.get('vary') ?? ''), `${path} varies on Accept`); ok((h.headers.get('link') ?? '').includes('text/markdown'), `${path} points to its Markdown`);
}
const miss = await get('/no-such-page.md'); ok(miss.status === 404 && (await miss.text()).includes('/llms.txt'), 'a missing page is a 404 that says where to go');
for (const e of site.endpoints) for (const t of e.tests ?? []) {
  const r = await fetch(base + t.path, t.body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(t.body) } : {}), s = await r.text(); let j = {}; try { j = JSON.parse(s); } catch {}
  ok(r.status === (t.status ?? 200), `${e.name}: ${t.path} gives ${t.status ?? 200}, got ${r.status}`); ok(!t.includes || s.includes(t.includes), `${e.name}: answer includes ${t.includes}`);
  ok(j.source?.url?.startsWith(origin) && j.source?.author_url === 'https://atharvashah.com' && j.credit?.includes('atharvashah.com'), `${e.name}: answer carries its credit`);
}
console.log(`${n - bad} of ${n} agent checks pass`); process.exit(bad ? 1 : 0);
