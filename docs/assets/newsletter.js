// The Substack signup, loaded on click. Source: backup-config/agent-kit/newsletter. Edit it there, then copy it into each site.
// Substack's widget downloads about 225 files and sets tracking cookies, so nothing loads before the visitor asks for it.
// Markup: <div data-news><a data-news-open href="https://blog.atharvashah.com/subscribe">Get the newsletter</a></div>
// With JavaScript off, the link opens the signup page.
const HOME = 'https://blog.atharvashah.com', WIDGET = HOME + '/embed?simple=true';

// The link stays, and says so, until the widget is ready. If the widget never comes, the link works as a plain link again.
const reset = link => { link.hidden = false; link.removeAttribute('aria-busy'); if (link.dataset.newsText) link.textContent = link.dataset.newsText; };

document.addEventListener('click', event => {
  const link = event.target.closest?.('[data-news-open]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button || 'newsFailed' in link.dataset) return;
  event.preventDefault();
  if (link.getAttribute('aria-busy')) return;
  document.querySelectorAll('[data-news-frame]').forEach(old => { reset(old.previousElementSibling); old.remove(); }); // one widget at a time
  const frame = Object.assign(document.createElement('iframe'), { src: WIDGET, title: 'Subscribe to the newsletter by Atharva Shah' });
  frame.dataset.newsFrame = '';
  frame.style.cssText = 'position:absolute;visibility:hidden;width:1px;height:1px';
  link.dataset.newsText = link.textContent;
  link.textContent = 'Opening...';
  link.setAttribute('aria-busy', 'true');
  const late = setTimeout(() => { frame.remove(); reset(link); link.dataset.newsFailed = ''; link.textContent = 'Open the signup page'; }, 15_000);
  frame.addEventListener('load', () => {
    clearTimeout(late);
    const focused = document.activeElement === link || document.activeElement === document.body;
    frame.style.cssText = '';
    reset(link);
    link.hidden = true;
    if (focused) frame.focus({ preventScroll: true });
  }, { once: true });
  link.after(frame);
});
