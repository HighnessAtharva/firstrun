// One lucky draw runs across every site. Change the prize, the form or the date here,
// then copy this file and follow-links.js into each site.
export const DRAW = {
  prize: 'AI Skill Pack',
  worth: '$199',
  prizeUrl: 'https://atharvashah.com/skill-pack',
  rulesUrl: 'https://atharvashah.com/lucky-draw#rules',
  /** One winner for each group of this many entries. */
  odds: 100,
  /** If the last group is not full by this day, one winner is drawn from it anyway. */
  closes: '31 March 2027',
  mail: 'hello@atharvashah.com',
  /** The Tally form that holds the entries. Hidden fields: resource, source. */
  formId: 'KYq46M',
};

/** The form address. The site and the channel travel in the hidden `source` field, for example `lucky-draw:malazan:x`. */
export const drawFormUrl = (site, channel) =>
  `https://tally.so/embed/${DRAW.formId}?hideTitle=1&transparentBackground=1&dynamicHeight=1` +
  `&resource=lucky-draw&source=${encodeURIComponent(`lucky-draw:${site}:${channel}`)}`;

/** True when a window message is this form's submit event from Tally. */
export function isDrawSubmit(event) {
  if (event.origin !== 'https://tally.so') return false;
  let data = event.data;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return false;
    }
  }
  return data?.event === 'Tally.FormSubmitted' && (!data.payload?.formId || data.payload.formId === DRAW.formId);
}

// The rows each site adds to `stored`, `sent` and `loads` in its src/lib/privacy.ts, so every notice says the same thing.
export const DRAW_STORED = ['lucky-draw-entered', 'That you entered the lucky draw, so the page does not ask twice', 'You clear the site data'];
export const DRAW_SENT = ['Your name, email address, organization, role and goal, if you enter the lucky draw, plus the channel you picked and this site’s name. The link you paste is checked in your browser and never sent', 'Picks a winner and lets me contact the people who entered', 'You send the form', 'Tally, which runs the form', 'Until you ask me to delete it'];
export const DRAW_LOADS = 'Tally, on the lucky draw page, after you paste a link and press the button.';
