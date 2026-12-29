// The lucky draw page body as an HTML string, for the sites that do not run on Astro. LuckyDraw.astro prints the same string.
//   import { drawHtml } from './render.mjs';  page = head + drawHtml({ site: 'firstrun' }) + foot
// The page also needs draw.css, and draw.js started with: <script type="module">import { startDraw } from '/follow-draw/draw.js'; startDraw();</script>
import { CHANNELS, FOLLOW_ON, channelNames } from './follow-links.js';
import { DRAW } from './draw-config.js';

/**
 * @param {{ site: string, title?: string, tiles?: string[], apart?: string, privacy?: string }} options
 * tiles: up to 100 pieces of trusted HTML from the site's own art. apart: one line for a fan site, who it is not connected with.
 */
export function drawHtml({ site, title = `One in ${DRAW.odds} Wins My ${DRAW.prize}`, tiles = [], apart = '', privacy = '/privacy/' }) {
  const mail = `<a href="mailto:${DRAW.mail}?subject=Lucky%20draw%20entry">${DRAW.mail}</a>`;
  return `<div class="draw" data-draw="${site}">
  <div class="draw-top">
    <div class="draw-ask">
      <h1>${title}</h1>
      <p class="draw-lead">The <a href="${DRAW.prizeUrl}">${DRAW.prize}</a> sells for ${DRAW.worth}. It teaches Claude Code the jobs I do each week. Entry is free and takes about a minute.</p>

      <div data-draw-follow data-agent-skip>
        <h2>Follow Me on ${FOLLOW_ON} to Enter</h2>
        <ul class="draw-channels">
          ${CHANNELS.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener" data-channel="${c.id}" aria-label="Follow me on ${c.name}, opens in a new tab"><span style="background:${c.color}"><svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="${c.path}"></path></svg></span>${c.name}</a></li>`).join('\n          ')}
        </ul>
        <form class="draw-ticket" novalidate hidden>
          <div class="draw-stub">
            <label for="draw-link" data-draw-label>Paste the link of my latest post</label>
            <p data-draw-how></p>
            <input id="draw-link" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="draw-note">
            <p id="draw-note" role="status"></p>
          </div>
          <div class="draw-tear" aria-hidden="true"></div>
          <button type="submit">Next, my details</button>
        </form>
        <noscript><p>This form needs JavaScript. Email ${mail} to enter instead.</p></noscript>
      </div>

      <div data-draw-form data-agent-skip hidden>
        <h2 tabindex="-1">Tell Me Where to Send the Prize</h2>
        <div data-draw-slot></div>
        <p class="draw-small">I use this to run the draw and to contact you. Tally holds the form. Read the <a href="${privacy}">privacy page</a>.</p>
      </div>

      <div class="draw-done" data-draw-done data-agent-skip hidden>
        <h2 tabindex="-1">You Are in the Draw</h2>
        <p>I email the winner. Your entry counts once, so there is nothing else to do.</p>
        <p><a href="https://atharvashah.com/handbooks">Read a free handbook</a></p>
      </div>
    </div>

    <div class="draw-wall" role="img" aria-label="${DRAW.odds} tiles. One is lit, because one in every ${DRAW.odds} wins." data-agent-skip>
      ${Array.from({ length: DRAW.odds }, (_, i) => `<span${i === 36 ? ' data-lit' : ''}>${tiles[i] ?? i + 1}</span>`).join('')}
    </div>
  </div>

  <section class="draw-rules">
    <h2>Rules of the Draw</h2>
    <ul>
      <li>One winner for every ${DRAW.odds} entries across all my sites, picked with a random number generator.</li>
      <li>The draw closes on ${DRAW.closes}. If the last group is short, I still pick one winner from it.</li>
      <li>One entry per person, aged 18 or over, where a free prize draw is legal.</li>
      <li>You can enter without following. Email ${mail} with your name and the subject “Lucky draw entry”.</li>
      <li>Atharva Shah runs this draw alone. No social network sponsors, runs or endorses it, and that includes ${channelNames('and')}.${apart ? ` ${apart}` : ''}</li>
    </ul>
    <p><a href="${DRAW.rulesUrl}">Read the full rules</a></p>
  </section>
</div>`;
}
