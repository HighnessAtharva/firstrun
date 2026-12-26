#!/usr/bin/env node
// agent-kit v3. Source: backup-config/agent-kit. Edit it there, then copy it into each site.
// Writes the files that let an agent find a site's tools: an API catalog, a skill, an AI catalog and an MCP server card.
// agent-layer.mjs calls it. A site with its own build runs: node scripts/agent-discovery.mjs <built folder> [--mcp]
// It reads site.json and agents.md from that folder, so it lists only what the site already has.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const typeOf = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
export function schemaOf(v) {
  const type = typeOf(v);
  if (type === 'array') return v.length ? { type, items: schemaOf(v[0]) } : { type };
  if (type === 'object') return { type, properties: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, schemaOf(x)])) };
  return { type };
}
const common = sets => sets.length ? [...new Set(sets.flat())].filter(k => sets.every(s => s.includes(k))) : [];

// Turns the tested endpoints of agent.config.mjs into MCP tools. The tests are the examples, so a schema never claims an input nobody ran.
// An endpoint can add `input`: { name: { type, description } } for an input its tests leave out.
export function toolsFrom(endpoints = []) {
  return endpoints.flatMap(e => {
    const good = (e.tests ?? []).filter(t => t.path?.startsWith('/api/') && (t.status ?? 200) === 200);
    if (!good.length) return [];
    const posts = good.filter(t => t.body), properties = {}; let required = [], path, method = 'GET', example = {};
    const slot = e.what.match(/(\/api\/[\w/-]*)<(\w+)>/);
    if (posts.length) {
      method = 'POST'; path = new URL(posts[0].path, 'http://x').pathname; example = posts[0].body;
      for (const t of posts) for (const [k, v] of Object.entries(t.body)) properties[k] ??= schemaOf(v);
      required = common(posts.map(t => Object.keys(t.body)));
    } else if (slot) {
      path = `${slot[1]}{${slot[2]}}`; const values = good.map(t => decodeURIComponent(t.path.slice(slot[1].length)));
      properties[slot[2]] = { type: 'string', enum: [...new Set(values)] }; required = [slot[2]]; example = { [slot[2]]: values[0] };
    } else {
      const urls = good.map(t => new URL(t.path, 'http://x')); path = urls[0].pathname;
      // A refused call still names real inputs. Only its values are wrong.
      const refused = (e.tests ?? []).filter(t => (t.status ?? 200) !== 200 && !t.body && t.path).map(t => ({ ...t, url: new URL(t.path, 'http://x') })).filter(t => t.url.pathname === path);
      for (const u of [...urls, ...refused.map(t => t.url)]) for (const k of u.searchParams.keys()) properties[k] ??= { type: 'string' };
      for (const [, k] of e.what.matchAll(/(?<![\w/#])([a-z][a-z_]*)=/g)) properties[k] ??= { type: 'string' };
      required = common(urls.map(u => [...u.searchParams.keys()])); example = Object.fromEntries(urls[0].searchParams);
      // Inputs are required only when a test proves it: a call with some of them, and nothing else, is refused.
      if (!refused.some(t => t.status === 400 && t.url.searchParams.size < required.length && [...t.url.searchParams.keys()].every(k => required.includes(k)))) required = [];
    }
    for (const [k, v] of Object.entries(e.input ?? {})) properties[k] = { ...properties[k], ...v };
    return [{
      name: e.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60), title: e.name, description: e.what,
      inputSchema: { type: 'object', properties, ...(required.length && { required }), ...(JSON.stringify(example).length < 1500 && Object.keys(example).length && { examples: [example] }) },
      annotations: { readOnlyHint: true, openWorldHint: false }, call: { method, path },
    }];
  });
}

// Cuts at the end of a sentence when it can, so a short description still reads whole.
const short = (s, n) => s.length <= n ? s : s.slice(0, n + 1).match(/^[\s\S]*[.!?](?=\s)/)?.[0] ?? s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[,.:;]$/, '') + '.';
export function writeDiscovery(dir, { mcp = false, card } = {}) {
  const read = p => readFileSync(join(dir, p), 'utf8'), put = (p, s) => { const f = join(dir, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s, null, 2) + '\n'); };
  const site = JSON.parse(read('site.json')), guide = read('agents.md'), origin = site.url.replace(/\/+$/, ''), host = new URL(origin).hostname;
  const labels = host.split('.'), id = labels.length > 2 ? labels[0] : 'home', root = labels.slice(-2).reverse().join('.');
  const useWhen = (guide.match(/## Use This Site to Help Someone\n+([\s\S]*?)\n\n/)?.[1] ?? '').split('\n').map(l => l.replace(/^- /, '').trim()).filter(Boolean);
  const files = [];
  const add = (p, s) => { put(p, s); files.push(p); };

  // One skill per site. Its text is the public agent guide, so the two never disagree.
  const name = `use-${id === 'home' ? labels.at(-2) : id}`.replace(/[^a-z0-9]+/g, '-');
  const skill = `---\nname: ${name}\ndescription: ${JSON.stringify(short(`${site.summary}${useWhen[0] ? /^they /i.test(useWhen[0]) ? ` Use it when t${useWhen[0].slice(1)}` : ` Use it to ${useWhen[0]}` : ''}`.replace(/\s+/g, ' '), 1000))}\n---\n\n${guide}`;
  add(`.well-known/agent-skills/${name}/SKILL.md`, skill);
  add('.well-known/agent-skills/index.json', { $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills: [{ name, type: 'skill-md', description: short(site.summary, 1000), url: `${origin}/.well-known/agent-skills/${name}/SKILL.md`, digest: 'sha256:' + createHash('sha256').update(skill).digest('hex') }] });

  const entries = [{ identifier: `urn:air:${host}:${name}:skill`, displayName: `${site.name} skill`, type: 'text/markdown', url: `${origin}/.well-known/agent-skills/${name}/SKILL.md`, description: short(site.summary, 300) }];
  const tools = toolsFrom(site.endpoints);
  if (mcp) {
    add('mcp/server-card', { $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json', name: `${root}/${id}`, version: '1.0.0', title: site.name, description: short(card ?? site.summary, 100), websiteUrl: `${origin}/`, remotes: [{ type: 'streamable-http', url: `${origin}/mcp` }] });
    entries.unshift({ identifier: `urn:air:${host}:${id}:mcp`, displayName: `${site.name} tools`, type: 'application/mcp-server-card+json', url: `${origin}/mcp/server-card`, description: short(site.summary, 300) });
    put('site.json', { ...site, mcp: `${origin}/mcp`, tools });
    add('webmcp.js', WEBMCP);
    for (const f of readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.html'))) {
      const html = read(f); if (!html.includes("import('/webmcp.js')") && html.includes('</body>')) put(f, html.replace(/<\/body>(?![\s\S]*<\/body>)/, `${HOOK}</body>`));
    }
  }
  if (site.endpoints?.length) add('.well-known/api-catalog', { linkset: [...(tools.length ? ['/api/'] : new Set(site.endpoints.map(e => e.tests?.[0]?.path ?? '/')))].map(at => ({ anchor: origin + at, 'service-doc': [{ href: `${origin}/agents.md`, type: 'text/markdown', title: `${site.name}: every endpoint with an example` }], 'service-meta': [{ href: `${origin}/site.json`, type: 'application/json' }] })).concat(mcp ? [{ anchor: `${origin}/mcp`, 'service-doc': [{ href: `${origin}/agents.md`, type: 'text/markdown' }], 'service-meta': [{ href: `${origin}/mcp/server-card`, type: 'application/mcp-server-card+json' }] }] : []) });
  add('.well-known/ai-catalog.json', { specVersion: '0.9', host: { displayName: site.name, identifier: `did:web:${host}` }, entries });
  return { files, tools };
}

// Runs only in a browser that offers page tools to an agent. Other visitors never download webmcp.js.
export const HOOK = `<script>(window.toolManager||document.modelContext)&&import('/webmcp.js')</script>`;
const WEBMCP = `// Offers this site's tools to an AI agent inside the browser. Each call goes to /mcp on this site.
const { tools } = await (await fetch('/site.json')).json();
for (const { name, title, description, inputSchema, annotations } of tools) {
  const execute = async args => (await (await fetch('/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args ?? {} } }) })).json()).result;
  if (window.toolManager) window.toolManager.registerTool({ name, title, annotations, naturalLanguageProperties: { description, inputSchema, outputSchema: { type: 'object' } }, execute });
  else document.modelContext?.registerTool?.({ name, title, description, inputSchema, annotations, execute });
}
`;

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, tools } = writeDiscovery(process.argv[2] ?? 'dist', { mcp: process.argv.includes('--mcp') });
  console.log(`agent discovery: ${files.length} files${process.argv.includes('--mcp') ? `, ${tools.length} tools` : ''}`);
}
