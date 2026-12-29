// Answers "Accept: text/markdown" on a page with the Markdown copy of that page.
// Netlify runs this only for a request whose Accept header names text/markdown, so browsers never reach it.
const SITE = "https://firstrun.atharvashah.com";

export function wantsMarkdown(accept = "") {
  const q = {};
  for (const part of accept.toLowerCase().split(",")) {
    const [type, ...params] = part.trim().split(";");
    const v = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    q[type.trim()] = v ? Number(v.slice(2)) || 0 : 1;
  }
  return (q["text/markdown"] ?? 0) > 0 && q["text/markdown"] >= (q["text/html"] ?? 0);
}

export default async (request) => {
  if (request.method !== "GET" && request.method !== "HEAD") return; // Netlify's "method" setting rejects HEAD, so the check sits here
  if (!wantsMarkdown(request.headers.get("accept") ?? "")) return;
  const url = new URL(request.url);
  const page = url.pathname.replace(/\/+$/, "");
  const copy = await fetch(new URL(`${page || "/index"}.md`, url.origin));
  if (!copy.ok) return; // the normal page answers instead
  return new Response(request.method === "HEAD" ? null : copy.body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=0, must-revalidate",
      vary: "Accept",
      link: `<${SITE}${page}/>; rel="canonical", <https://atharvashah.com>; rel="author"`,
    },
  });
};

export const config = {
  path: ["/", "/doc-audit/", "/doc-test/", "/judges/", "/plan/", "/lucky-draw/", "/privacy/", "/terms/"],
  header: { accept: "text/markdown" },
  onError: "bypass",
};
