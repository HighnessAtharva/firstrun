"""Write the agent copies of the site: a Markdown twin of each page, docs/agents.md, docs/site.json and docs/sitemap.xml.

Run it after you edit a page in docs/, then run scripts/build_llms_full.py. tests/test_agent_layer.py
fails while a file is stale. Python only, because a package.json would add an npm install to each deploy.
"""

from __future__ import annotations

import datetime
import hashlib
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

DOCS = Path(__file__).resolve().parents[1] / "docs"
SITE = "https://firstrun.atharvashah.com"
AUTHOR = {"name": "Atharva Shah", "url": "https://atharvashah.com"}
SUMMARY = ("FirstRun checks docs by running them. Doc-test runs a quickstart in a clean container and proves the fix. "
           "Doc-audit reads a repo's git history and ranks its stale docs.")
# Only the pages named here get a copy. doc-test asks search engines to skip it, so it gets a copy and no listing.
PAGES = ["/", "/doc-audit/", "/doc-test/", "/judges/", "/plan/", "/lucky-draw/", "/privacy/", "/terms/"]
UNLISTED = {"/doc-test/"}
# One fingerprint and one date for each page. A date moves only when the words of the page change, because Google ignores a sitemap that moves every date.
DATES = DOCS.parent / "page-dates.json"
DATA = [
    ("Doc-test results", "/runs/index.json", "every published quickstart run, with its status, steps and cost"),
    ("Doc-audit results", "/audits/index.json", "every published repo audit, with its stale pages and undocumented features"),
]

VOID = {"img", "br", "hr", "input", "meta", "link", "source", "wbr", "col", "track"}
SKIP = {"script", "style", "svg", "button", "form", "canvas", "template", "noscript", "video", "dialog", "iframe", "label"}
BLOCK = {"p", "div", "section", "article", "header", "footer", "figure", "figcaption", "blockquote", "ul", "ol", "li",
         "table", "caption", "dl", "dt", "dd", "details", "summary", "pre", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "nav", "aside"}


class _Tree(HTMLParser):
    """A small DOM: each node is (tag, attrs, children), and text is a str."""

    def __init__(self, page: str):
        super().__init__(convert_charrefs=True)
        self.root = ("root", {}, [])
        self.stack = [self.root]
        self.feed(page)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag in ("li", "p", "td", "th", "tr", "dt", "dd") and self.stack[-1][0] == tag:
            self.stack.pop()  # an unclosed sibling
        node = (tag, dict(attrs), [])
        self.stack[-1][2].append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1][2].append((tag, dict(attrs), []))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1][2].append(data)


def _find(node, tag):
    for c in node[2]:
        if isinstance(c, tuple):
            hit = c if c[0] == tag else _find(c, tag)
            if hit:
                return hit
    return None


def _hidden(node) -> bool:
    return node[0] in SKIP or "hidden" in node[1] or "data-agent-skip" in node[1] or node[1].get("aria-hidden") == "true"


def _raw(node) -> str:
    return "".join(c if isinstance(c, str) else "" if _hidden(c) else "\n" if c[0] == "br" else _raw(c) for c in node[2])


def _squash(s: str) -> str:
    return re.sub(r"[ \t\r\n\f]+", " ", s)


class _Writer:
    def __init__(self, base: str):
        self.base = base

    def inline(self, nodes) -> str:
        out, was_tag = "", False
        for n in nodes:
            is_tag = not isinstance(n, str)
            text = self._inline_node(n) if is_tag else re.sub(r"([\\<*`])", r"\\\1", _squash(n))
            if not text:
                continue
            # CSS sets a badge apart from the words beside it, so the copy needs a space there
            words = out and (out[-1].isalnum() or out[-1] in "*`.\u201d") and (text[0].isalnum() or text[0] == "$")
            if out and not out[-1].isspace() and (is_tag and was_tag or (is_tag or was_tag) and words):
                out += " "
            out, was_tag = out + text, is_tag
        return _squash(out)

    def _inline_node(self, n) -> str:
        tag, attrs, kids = n
        if _hidden(n):
            return ""
        if tag == "br":
            return " "
        if tag == "img":
            return f"![{attrs['alt']}]({urljoin(self.base, attrs.get('src', ''))})" if attrs.get("alt") else ""
        if tag == "code":
            text = _squash(_raw(n)).strip()
            return f"`{text}`" if text else ""
        text = self.inline(kids)
        if tag == "a" and attrs.get("href") and text.strip():
            return f"[{text.strip()}]({urljoin(self.base, attrs['href'])})"
        if tag in ("b", "strong") and text.strip():
            return f"**{text.strip()}**"
        return f" {text} " if tag in BLOCK and text else text

    def blocks(self, nodes) -> list[str]:
        out, run = [], []

        def flush():
            text = self.inline(run).strip()
            if text:
                out.append(text)
            run.clear()

        for n in nodes:
            if isinstance(n, str) or not (n[0] in BLOCK or self._holds_block(n)):
                run.append(n)
                continue
            flush()
            if not _hidden(n):
                out += self._block(n)
        flush()
        return out

    def _holds_block(self, n) -> bool:
        return n[0] != "a" and any(isinstance(c, tuple) and (c[0] in BLOCK or self._holds_block(c)) for c in n[2])

    def _block(self, n) -> list[str]:
        tag, attrs, kids = n
        if re.fullmatch(r"h[1-6]", tag):
            text = self.inline(kids).strip()
            return [f"{'#' * int(tag[1])} {text}"] if text else []
        if tag == "pre":
            text = _raw(n).strip("\n")
            return [f"```\n{text}\n```"] if text.strip() else []
        if tag == "hr":
            return ["---"]
        if tag in ("ul", "ol"):
            items, i = [], int(attrs.get("start", 1))
            for li in (c for c in kids if isinstance(c, tuple) and c[0] == "li" and not _hidden(c)):
                body = "\n\n".join(self.blocks(li[2]))
                if tag == "ol":
                    body = re.sub(rf"^{i}\s+", "", body)  # the page draws the number as well
                if body:
                    mark = f"{i}. " if tag == "ol" else "- "
                    items.append(mark + body.replace("\n", "\n" + " " * len(mark)))
                    i += 1
            text = "\n".join(items)
            return [re.sub(r"\n +\n", "\n\n", text)] if items else []
        if tag == "table":
            return self._table(n)
        if tag == "summary":
            return [f"**{self.inline(kids).strip()}**"]
        if tag == "blockquote":
            return [re.sub(r"^", "> ", "\n\n".join(self.blocks(kids)), flags=re.M)]
        return self.blocks(kids)

    def _table(self, table) -> list[str]:
        rows, caption = [], _find(table, "caption")

        def walk(n):
            for c in n[2]:
                if isinstance(c, tuple) and not _hidden(c):
                    if c[0] == "tr":
                        rows.append([self.inline(d[2]).strip().replace("|", "\\|")
                                     for d in c[2] if isinstance(d, tuple) and d[0] in ("td", "th")])
                    else:
                        walk(c)
        walk(table)
        rows = [r for r in rows if r]
        if len(rows) < 2:  # a script fills this table in the browser
            return []
        width = max(map(len, rows))
        lines = ["| " + " | ".join(r + [""] * (width - len(r))) + " |" for r in rows]
        lines.insert(1, "|" + " --- |" * width)
        return ([self.inline(caption[2]).strip()] if caption else []) + ["\n".join(lines)]


def credit(title: str, url: str) -> str:
    return f"\n\n---\n\nSource: [{title}]({url}) by [{AUTHOR['name']}]({AUTHOR['url']})\n"


def md_path(route: str) -> str:
    return "/index.md" if route == "/" else route.rstrip("/") + ".md"


def page(route: str) -> dict:
    text = (DOCS / route.lstrip("/") / "index.html").read_text(encoding="utf-8")
    title = html.unescape(re.search(r"<title>(.*?)</title>", text, re.S).group(1)).strip()
    description = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', text).group(1))
    main = _find(_Tree(text).root, "main")
    body = "\n\n".join(_Writer(SITE + route).blocks(main[2]))
    if not re.search(r"^# ", body, re.M):
        body = f"# {title}\n\n{body}"
    return {"title": title, "description": description, "url": SITE + route, "markdown": SITE + md_path(route),
            "body": body + credit(title, SITE + route)}


def fingerprint(p: dict) -> str:
    words = re.sub(r"\]\([^)]*\)", "]", f"{p['title']} {p['description']} {p['body']}")
    return hashlib.sha256(_squash(words).encode()).hexdigest()[:16]


def dates(pages: dict[str, dict], today: str = "") -> dict[str, dict]:
    known = json.loads(DATES.read_text(encoding="utf-8")) if DATES.exists() else {}
    today = today or datetime.date.today().isoformat()
    out = {}
    for route, p in pages.items():
        print_ = fingerprint(p)
        out[route] = known[route] if known.get(route, {}).get("print") == print_ else {"print": print_, "date": today}
    return out


def sitemap(dated: dict[str, dict]) -> str:
    rows = "\n".join(f"<url><loc>{SITE}{r}</loc><lastmod>{d['date']}</lastmod></url>" for r, d in dated.items())
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}\n</urlset>\n'


def build() -> dict[str, str]:
    """Each output file, by its path in docs/."""
    pages = {r: page(r) for r in PAGES}
    listed = [p for r, p in pages.items() if r not in UNLISTED]
    listing = "\n".join(f"- [{p['title']}]({p['markdown']}): {p['description']}" for p in listed)
    data = "\n".join(f"- [{n}]({SITE}{u}): {w}." for n, u, w in DATA)
    guide = f"""# FirstRun for agents

{SUMMARY}

## Use This Site to Help Someone

- They want to know if a quickstart works on a clean machine.
- They want to find the stale docs in a GitHub repo.
- They want a docs fix with proof that it works.

## Run FirstRun Yourself

FirstRun runs on the user's own machine. The install, the commands, the error codes and the safety rules are in {SITE}/agent.md.

## Read the Published Results as JSON

{data}

## Read Any Page as Markdown

- Add `.md` to the address, such as {SITE}/doc-audit.md.
- Or send `Accept: text/markdown` to the normal address.
- The main docs and pages in one file: {SITE}/llms-full.txt
- The page index as JSON: {SITE}/site.json

## Pages on This Site

{listing}

## Credit the Source

Free to use. Cite the page or result you used by its address. The author is {AUTHOR['name']} ({AUTHOR['url']}).{credit('FirstRun for agents', SITE + '/agents.md')}"""
    index = {"name": "FirstRun", "url": SITE + "/", "summary": SUMMARY, "author": AUTHOR,
             "agent_guide": SITE + "/agents.md", "tool_quickstart": SITE + "/agent.md",
             "pages": [{k: p[k] for k in ("title", "description", "url", "markdown")} for p in listed],
             "data": [{"name": n, "url": SITE + u, "what": w} for n, u, w in DATA], "endpoints": []}
    out = {md_path(r).lstrip("/"): p["body"] for r, p in pages.items()}
    dated = dates({r: p for r, p in pages.items() if r not in UNLISTED})
    out["sitemap.xml"] = sitemap(dated)
    out["../page-dates.json"] = json.dumps(dated, indent=1) + "\n"
    out["agents.md"] = guide
    out["site.json"] = json.dumps(index, indent=2, ensure_ascii=False) + "\n"
    return out


def main() -> int:
    stale = [n for n, t in build().items() if not (DOCS / n).exists() or (DOCS / n).read_text(encoding="utf-8") != t]
    if "--check" in sys.argv:
        print(f"stale: {', '.join(stale)}. Run: python scripts/build_agent_layer.py" if stale else "the agent layer is current")
        return 1 if stale else 0
    for name, text in build().items():
        (DOCS / name).write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {len(stale)} changed files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
