

<!-- entire-agent:begin -->
Read .entire/agent-guide.md for this repository's workflow, source inspection, and verification guidance.
@.entire/agent-guide.md
<!-- entire-agent:end -->

## Site Rules for `docs/`

Every change to the site passes these checks before a commit. The shared scripts come from `backup-config/agent-kit`. Edit them there first, then copy them here.

### Run the Build and the Gates

```bash
node scripts/build_lucky_draw.mjs && python3 scripts/build_agent_layer.py && python3 scripts/build_llms_full.py && node scripts/agent-discovery.mjs docs
PYTHONPATH=src python -m pytest -q
```

The next three need a preview of `docs/` on port 4412 that follows `netlify.toml`. The last two also need Playwright. Set `PLAYWRIGHT_FROM` to the `package.json` of a project that has it.

```bash
node scripts/agent-gate.mjs http://localhost:4412 https://firstrun.atharvashah.com
node --test scripts/site.test.mjs
node scripts/speed-gate.mjs http://localhost:4412
```

Add no `package.json`. Netlify would run an npm install on every deploy.

### Keep the Site Fast and Cheap

1. Keep each page under the limits in `speed.budget.json`. Raise a limit only when the feature is worth it, and write the reason in the `why` field.
2. Add no third-party script, font or tracker. The visit counter in each page head is an exception: it is our own inline script, sets no cookie and posts to Google Analytics after the page loads. The Substack widget and the X posts further down the home page load late. The Tally form on `/lucky-draw/` loads after a visitor pastes a link. GitHub pictures in an audit are the other exception.
3. Save pictures as WebP with `width` and `height`. Add a 720 or 800 px copy in `srcset` for a wide one. Use `loading="lazy"` for every picture below the first screen.
4. Give a changed picture, film or font a new name. `netlify.toml` lets browsers keep pictures for 30 days and fonts for a year.
5. Load an audit JSON only when a reader comes near the part that needs it. One file can weigh 260 KB.
6. Stop every animation when it leaves the screen or the tab is hidden. Animate `transform` and `opacity` only.

### Keep Search Engines and AI Agents Current

1. `scripts/build_agent_layer.py` writes `docs/sitemap.xml`, `docs/site.json`, `docs/agents.md` and the Markdown copies. Never edit them by hand. `scripts/build_lucky_draw.mjs` writes `docs/lucky-draw/index.html` from `docs/assets/follow-draw/`, a copy of `backup-config/agent-kit/follow-draw`. The `FOLLOW_CHANNELS` line in `follow-links.js` picks the channels.
2. Commit `page-dates.json`. It holds the true date of each page, and a date moves only when the words change.
3. A new page needs a row in `PAGES`, a canonical link and a full `og:image` address.
4. Never rename or delete a public address without a redirect in `netlify.toml`.
5. The launcher tells Bing and the other IndexNow engines after each publish. Google reads the sitemap on its own.

### Keep the Newsletter and the Share Loop Quiet

1. The newsletter sits in the shared footer. One quiet line also shows after a visitor copies the docs gap report or the PR text. Never add a popup or a box over a tool.
2. Three things can be shared: a run, an audit and one finding. Each link opens the same thing.
3. Every X link comes from `docs/assets/share.js`. Load nothing from X, LinkedIn or Substack for these before a click.

### Tell Visitors About Their Data

1. Keep `docs/privacy/index.html` and `docs/terms/index.html` true. Change them in the same commit as any code that stores or sends data, and move the date on the page.
2. Link both pages in every footer. The visit count runs by default, with an off switch at `/privacy/#choice`. Never add a consent popup.
3. Paste the same counter script into each new page. `tests/test_privacy.py` fails when one copy drifts or a storage key is missing from the notice.
4. Cloudflare adds its load speed count outside this repo. The switch does not stop it, and the notice says so.
