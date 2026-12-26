// Share links with no third-party script. Source: backup-config/agent-kit/share. Edit it there, then copy it into each site.
const HANDLE = 'cultist_dev';

export const shareLinks = ({ text, url }) => {
  const t = encodeURIComponent(text), u = encodeURIComponent(url);
  return {
    x: `https://x.com/intent/post?text=${t}&url=${u}&via=${HANDLE}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    reddit: `https://www.reddit.com/submit?url=${u}&title=${t}`,
  };
};

// Opens the phone's own share sheet, with the picture when the device takes files.
// Answers 'shared', 'closed' or 'unsupported', so the page can fall back to the links.
export async function nativeShare({ title, text, url, file }) {
  if (!navigator.share) return 'unsupported';
  const data = { title, text, url }, withFile = file && navigator.canShare?.({ files: [file] }) ? { ...data, files: [file] } : data;
  try { await navigator.share(withFile); return 'shared'; }
  catch (error) { return error.name === 'AbortError' ? 'closed' : 'unsupported'; }
}

export async function copyLink(url) {
  try { await navigator.clipboard.writeText(url); return true; } catch { return false; }
}
