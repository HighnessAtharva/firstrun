// Writes docs/lucky-draw/index.html. The head, counter and footer come from docs/terms/index.html, so they stay the same.
// Run it before scripts/build_agent_layer.py, after you edit docs/assets/follow-draw/ or the footer. scripts/site.test.mjs fails while the page is stale.
// docs/assets/follow-draw/ is a copy of backup-config/agent-kit/follow-draw. The FOLLOW_CHANNELS line in follow-links.js picks the channels.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { drawHtml } from '../docs/assets/follow-draw/render.mjs';
import { channelNames } from '../docs/assets/follow-draw/follow-links.js';

const docs = new URL('../docs/', import.meta.url);
const TITLE = 'Lucky Draw: Win My AI Skill Pack';
const DESCRIPTION = `One in every 100 entries wins my AI Skill Pack, which sells for $199. Follow me on ${channelNames()}, paste one link and leave your email.`;
// The wall is 100 terminal steps. Each one shows a command and the exit code it failed with. lucky-draw.css draws the step that passed.
const COMMANDS = ['pip', 'npm', 'git', 'curl', 'make', 'uv', 'brew', 'node', 'go', 'tar', 'cd', 'ssh', 'dbt'];
const CODES = [1, 127, 1, 2, 1, 126, 1];
const tiles = Array.from({ length: 100 }, (_, i) => `<b>${COMMANDS[(i * 5 + Math.floor(i / 10) * 3) % COMMANDS.length]}<i>✕ ${CODES[(i * 3 + Math.floor(i / 10)) % CODES.length]}</i></b>`);

export function build() {
  const terms = readFileSync(new URL('terms/index.html', docs), 'utf8');
  const swap = (text, pattern, value) => {
    if (!pattern.test(text)) throw new Error(`docs/terms/index.html has nothing that matches ${pattern}`);
    return text.replace(pattern, () => value);
  };
  let page = swap(terms, /(?<=<title>)[^<]*/, TITLE);
  page = swap(page, /(?<=property="og:title" content=")[^"]*/, TITLE);
  page = swap(page, /(?<=name="description" content=")[^"]*/, DESCRIPTION);
  page = swap(page, /(?<=property="og:description" content=")[^"]*/, DESCRIPTION);
  page = swap(page, /(?<=data-cur=")[^"]*/, 'lucky-draw');
  page = swap(page, /<link rel="canonical"/, '<link rel="stylesheet" href="/assets/follow-draw/draw.css">\n<link rel="stylesheet" href="/assets/lucky-draw.css">\n<link rel="canonical"');
  page = swap(page, /<main[\s\S]*<\/main>/, `<main>\n${drawHtml({ site: 'firstrun', tiles })}\n</main>`);
  page = swap(page, /<\/body>/, '<script data-cfasync="false" type="module">import { startDraw } from "/assets/follow-draw/draw.js"; startDraw();</script>\n</body>');
  // The address changes in the head only. The footer keeps its link to the terms.
  const end = page.indexOf('</head>');
  return page.slice(0, end).replaceAll('/terms/', '/lucky-draw/').replaceAll('/terms.md', '/lucky-draw.md') + page.slice(end);
}

if (process.argv[1]?.endsWith('build_lucky_draw.mjs')) {
  mkdirSync(new URL('lucky-draw/', docs), { recursive: true });
  writeFileSync(new URL('lucky-draw/index.html', docs), build());
  console.log('wrote docs/lucky-draw/index.html');
}
