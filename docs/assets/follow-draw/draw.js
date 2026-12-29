// Runs the lucky draw page: pick a channel, paste one link, then the form. Nothing loads from Tally before the link step.
// Master copy: backup-config/agent-kit/follow-draw/draw.js.
import { CHANNELS, linkProblem, networkOf } from './follow-links.js';
import { DRAW, drawFormUrl, isDrawSubmit } from './draw-config.js';

const KEY = 'lucky-draw-entered';

export function startDraw(root = document.querySelector('[data-draw]')) {
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const site = root.dataset.draw;
  const [follow, form, done] = ['[data-draw-follow]', '[data-draw-form]', '[data-draw-done]'].map($);
  const ticket = $('.draw-ticket');
  const input = $('#draw-link');
  const note = $('#draw-note');
  const tiles = [...root.querySelectorAll('.draw-wall > span')];
  let picked = null;
  let entered = false;

  const show = (panel, focus = true) => {
    for (const p of [follow, form, done]) p.hidden = p !== panel;
    if (focus) panel.querySelector('h2').focus({ preventScroll: true });
  };
  const finish = (focus) => {
    entered = true;
    const lit = tiles.find((t) => 'lit' in t.dataset);
    if (lit) lit.dataset.mine = '';
    show(done, focus);
  };

  for (const a of root.querySelectorAll('[data-channel]')) {
    a.addEventListener('click', () => {
      const channel = CHANNELS.find((c) => c.id === a.dataset.channel);
      if (picked !== channel) input.value = note.textContent = '';
      picked = channel;
      ticket.removeAttribute('data-bad');
      for (const other of root.querySelectorAll('[data-channel]')) other.toggleAttribute('data-on', other === a);
      a.closest('ul').toggleAttribute('data-picked', true);
      $('[data-draw-label]').textContent = `Paste the link of my latest ${channel.thing}`;
      $('[data-draw-how]').textContent = channel.how;
      input.placeholder = channel.example;
      ticket.hidden = false;
    });
  }
  // The visitor comes back from the other tab to paste, so the box takes focus.
  addEventListener('focus', () => picked && !follow.hidden && input.focus({ preventScroll: true }));
  input.addEventListener('input', () => {
    ticket.removeAttribute('data-bad');
    input.removeAttribute('aria-invalid');
    note.textContent = networkOf(input.value) === picked?.id ? 'That works.' : '';
  });

  ticket.addEventListener('submit', (e) => {
    e.preventDefault();
    const wrong = linkProblem(picked.id, input.value);
    if (wrong) {
      ticket.setAttribute('data-bad', '');
      input.setAttribute('aria-invalid', 'true');
      note.textContent = wrong;
      input.focus();
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = 'Lucky draw entry form';
    frame.dataset.tallySrc = drawFormUrl(site, picked.id);
    frame.width = '100%';
    frame.height = '330';
    $('[data-draw-slot]').replaceChildren(frame);
    const script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.onload = () => window.Tally?.loadEmbeds();
    // Without Tally's sizing script the form still opens, at a fixed height.
    script.onerror = () => { frame.src = frame.dataset.tallySrc; frame.height = '420'; };
    document.body.append(script);
    show(form);
  });

  addEventListener('message', (e) => {
    if (form.hidden || !isDrawSubmit(e)) return;
    try { localStorage.setItem(KEY, '1'); } catch { /* The page forgets the entry. Tally still has it. */ }
    finish(true);
  });
  try { if (localStorage.getItem(KEY)) finish(false); } catch { /* Storage is blocked, so the page asks again. */ }

  // The light moves to a new tile while the wall is on screen and the tab is open.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let timer;
  const hop = () => {
    if (entered) return clearInterval(timer);
    const from = tiles.findIndex((t) => 'lit' in t.dataset);
    delete tiles[from].dataset.lit;
    tiles[(from + 17 + Math.floor(Math.random() * 60)) % DRAW.odds].dataset.lit = '';
  };
  let seen = false;
  const set = () => { clearInterval(timer); if (seen && !document.hidden && !entered) timer = setInterval(hop, 2200); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); }).observe($('.draw-wall'));
  document.addEventListener('visibilitychange', set);
}
