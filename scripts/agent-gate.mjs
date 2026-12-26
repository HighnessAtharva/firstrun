#!/usr/bin/env node
// agent-kit v3. Source: backup-config/agent-kit.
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
// The files that help an agent find the site's tools, and the MCP server behind them.
const wk = async (p, type) => { const r = await get(p), t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} ok(r.ok && (r.headers.get('content-type') ?? '').includes(type), `${p} is ${type}`); ok(r.headers.get('access-control-allow-origin') === '*', `${p} is open to every origin`); return j ?? {}; };
const index = await wk('/.well-known/agent-skills/index.json', 'application/json'), sha = async s => 'sha256:' + Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).toString('hex');
for (const s of index.skills ?? [{}]) { const t = await (await get((s.url ?? '/none').replace(origin, ''))).text(); ok(s.url?.startsWith(origin) && s.digest === await sha(t) && t.startsWith('---\nname: ' + s.name), `the skill ${s.name} matches its digest`); }
const ai = await wk('/.well-known/ai-catalog.json', 'application/ai-catalog+json'); for (const e of ai.entries ?? [{}]) ok(e.url?.startsWith(origin) && (await get(e.url.replace(origin, ''))).ok, `the AI catalog entry ${e.identifier} answers`);
if (site.endpoints?.length) { const c = await wk('/.well-known/api-catalog', 'application/linkset+json'); ok(c.linkset?.every(l => l.anchor?.startsWith(origin) && l['service-doc']?.length), 'the API catalog names each API and its guide'); }
if (site.mcp) {
  const card = await wk('/mcp/server-card', 'application/mcp-server-card+json'); ok(card.description?.length <= 100 && card.remotes?.[0]?.url === origin + '/mcp', 'the MCP card is valid'); ok(/[.!?]$/.test(card.description) && !/ (into|or|and|the|exact|for|to|a|ten|how)\.$/.test(card.description), 'the MCP card description is a whole sentence. Set `card` in agent.config.mjs');
  ok((await (await get('/')).text()).includes("import('/webmcp.js')") && (await get('/webmcp.js')).ok, 'the home page offers its tools to a browser agent');
  const rpc = async (method, params, id = 1) => { const r = await fetch(base + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', ...(id && { id }), method, params }) }); return { status: r.status, ...(r.status === 200 ? await r.json() : {}) }; };
  ok((await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'gate', version: '1' } })).result?.protocolVersion === '2025-06-18', 'MCP starts'); ok((await rpc('notifications/initialized', {}, 0)).status === 202, 'MCP takes a notification');
  const tools = (await rpc('tools/list')).result?.tools ?? []; ok(tools.length === site.tools.length + 1 && new Set(tools.map(t => t.name)).size === tools.length, 'MCP lists every tool once');
  for (const t of tools) { const a = t.inputSchema.examples?.[0] ?? (t.name === 'read_page' ? { path: '/' } : {}), r = (await rpc('tools/call', { name: t.name, arguments: a })).result; ok(r && !r.isError && r.content[0].text.includes('atharvashah.com'), `MCP tool ${t.name} runs and names its source`); }
  ok((await rpc('tools/call', { name: 'nope' })).error?.code === -32602, 'MCP refuses an unknown tool');
}
console.log(`${n - bad} of ${n} agent checks pass`); process.exit(bad ? 1 : 0);
