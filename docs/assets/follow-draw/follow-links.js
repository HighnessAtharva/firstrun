// The three channels and the link check for the follow step.
// Master copy: backup-config/agent-kit/follow-draw/follow-links.js. Edit it there, then copy it.
// The check is loose on purpose. Any link on the right network passes, whoever wrote the post.

/**
 * THE ONE SWITCH. The channels people can follow, in the order they show: linkedin, youtube, x.
 * Add or remove a name here, run `node sync.mjs`, then publish the sites. Buttons, copy and rules follow it.
 */
export const FOLLOW_CHANNELS = 'linkedin,x';

const ALL_CHANNELS = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/atharva-shah-tech/',
    thing: 'LinkedIn post',
    example: 'linkedin.com/posts/...',
    how: 'On the post, open the three dots and pick Copy link to post.',
    color: '#0A66C2',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com/@cozy-console',
    thing: 'YouTube video',
    example: 'youtube.com/watch?v=...',
    how: 'Under the video, tap Share, then Copy.',
    color: '#E60000',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  {
    id: 'x',
    name: 'X',
    url: 'https://x.com/cultist_dev',
    thing: 'X post',
    example: 'x.com/cultist_dev/status/...',
    how: 'On the post, tap Share, then Copy link.',
    color: '#0F0F0F',
    path: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  },
];

/** The channels that are switched on. A misspelled name stops the build instead of hiding a button. */
export const CHANNELS = FOLLOW_CHANNELS.split(',').map((id) => {
  const channel = ALL_CHANNELS.find((c) => c.id === id.trim());
  if (!channel) throw new Error(`FOLLOW_CHANNELS has no channel called "${id.trim()}". Use linkedin, youtube or x.`);
  return channel;
});

/** The names that are on, as text: "LinkedIn or X", "LinkedIn, YouTube and X". */
export function channelNames(word = 'or') {
  const names = CHANNELS.map((c) => c.name);
  return names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} ${word} ${names.at(-1)}`;
}

/** "Follow Me on One", or the channel's own name when only one is on. */
export const FOLLOW_ON = CHANNELS.length > 1 ? 'One' : CHANNELS[0].name;

const HOSTS = {
  'linkedin.com': 'linkedin',
  'lnkd.in': 'linkedin',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'x.com': 'x',
  'twitter.com': 'x',
  't.co': 'x',
};

/** The network a pasted text links to, or null. Reads the first known link inside a longer share text. */
export function networkOf(text) {
  for (const word of String(text ?? '').split(/[\s<>"']+/)) {
    const m = word.match(/^\W*(?:https?:\/\/)?([a-z0-9.-]+)\/([^\s]+)/i);
    if (!m) continue;
    const host = m[1].toLowerCase();
    for (const known in HOSTS) {
      if (host === known || host.endsWith(`.${known}`)) return HOSTS[known];
    }
  }
  return null;
}

/** Checks a pasted link against the channel the reader picked. Returns '' when it is fine, or the message to show. */
export function linkProblem(channelId, text) {
  const want = ALL_CHANNELS.find((c) => c.id === channelId);
  if (!String(text ?? '').trim()) return `Paste a ${want.name} link here first.`.replace('a X', 'an X');
  const got = networkOf(text);
  if (got === channelId) return '';
  if (got) {
    const other = ALL_CHANNELS.find((c) => c.id === got);
    const pick = CHANNELS.includes(other) ? `, or pick ${other.name}` : '';
    return `That link is from ${other.name}. Paste one from ${want.name}${pick}.`;
  }
  return `That does not look like a ${want.name} link. It starts like ${want.example}`.replace('a X', 'an X');
}
