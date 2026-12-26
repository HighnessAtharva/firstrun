// A wrong .md address gets a 404 that names the page list. Every other answer passes through unchanged.
export default async (request, context) => {
  if (request.method !== "GET" && request.method !== "HEAD") return; // Netlify's "method" setting rejects HEAD, so the check sits here
  const res = await context.next({ sendConditionalRequest: true });
  if (res.status !== 404) return res;
  const { pathname } = new URL(request.url);
  return new Response(`# Page not found\n\nNo page at ${pathname}. Every page is listed at https://firstrun.atharvashah.com/llms.txt\n`, {
    status: 404,
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
};

export const config = { path: "/*.md", onError: "bypass" };
