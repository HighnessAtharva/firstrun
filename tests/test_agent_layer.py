"""The Markdown copies, agents.md and site.json match the pages, carry the credit and hold no private text. Offline."""

from __future__ import annotations

import importlib.util
import json
import re
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
SITE = "https://firstrun.atharvashah.com"
_spec = importlib.util.spec_from_file_location("build_agent_layer", ROOT / "scripts" / "build_agent_layer.py")
layer = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(layer)
NETLIFY = tomllib.loads((ROOT / "netlify.toml").read_text(encoding="utf-8"))


def test_every_file_is_current():
    for name, text in layer.build().items():
        assert (DOCS / name).read_text(encoding="utf-8") == text, f"docs/{name} is stale. Run: python scripts/build_agent_layer.py"


def test_each_copy_is_markdown_with_one_credit_line():
    for route in layer.PAGES:
        body = layer.page(route)["body"]
        assert re.search(r"^# ", body, re.M), route
        assert len(re.findall(r"^Source: \[", body, re.M)) == 1, route
        assert body.rstrip().endswith("by [Atharva Shah](https://atharvashah.com)"), route
        assert not re.search(r"<(div|span|script|style)\b", body), route


def test_only_public_pages_are_copied():
    """The private plan/ and business/ folders stay out, and so does each page that asks search engines to skip it."""
    index = json.loads((DOCS / "site.json").read_text(encoding="utf-8"))
    urls = {p["url"] for p in index["pages"]}
    assert urls == {SITE + r for r in layer.PAGES if r not in layer.UNLISTED}
    for route in layer.PAGES:
        text = (DOCS / route.lstrip("/") / "index.html").read_text(encoding="utf-8")
        assert ('content="noindex"' in text) == (route in layer.UNLISTED), route
    for d in index["data"]:
        assert (DOCS / d["url"].removeprefix(SITE + "/")).is_file()


def test_the_converter_drops_hidden_text_and_scripts():
    tree = layer._Tree('<main><h1>T</h1><p hidden>secret</p><script>x()</script><i aria-hidden="true">icon</i><p>a &lt;b&gt; <b>1</b>st</p></main>')
    assert layer._Writer(SITE + "/").blocks(layer._find(tree.root, "main")[2]) == ["# T", "a \\<b> **1** st"]


def test_netlify_links_each_page_and_its_copy():
    rules = {h["for"]: h["values"] for h in NETLIFY["headers"]}
    edge = (ROOT / "netlify" / "edge-functions" / "markdown.js").read_text(encoding="utf-8")
    for route in layer.PAGES:
        md = layer.md_path(route)
        assert f'<{md}>; rel="alternate"' in rules[route]["Link"] and rules[route]["Vary"] == "Accept"
        assert f'<{SITE + route}>; rel="canonical"' in rules[md]["Link"]
        assert rules[md]["Content-Type"] == "text/markdown; charset=utf-8"
        assert f'"{route}"' in edge


def test_the_sitemap_lists_each_indexable_page_once_with_its_own_date():
    xml = (DOCS / "sitemap.xml").read_text(encoding="utf-8")
    listed = re.findall(r"<loc>(.*?)</loc><lastmod>(\d{4}-\d{2}-\d{2})</lastmod>", xml)
    assert {u for u, _ in listed} == {SITE + r for r in layer.PAGES if r not in layer.UNLISTED}
    assert f"Sitemap: {SITE}/sitemap.xml" in (DOCS / "robots.txt").read_text(encoding="utf-8")
    for route in layer.PAGES:
        text = (DOCS / route.lstrip("/") / "index.html").read_text(encoding="utf-8")
        assert f'<link rel="canonical" href="{SITE}{route}">' in text
        assert re.search(r'og:image" content="https://', text), route


def test_a_date_moves_only_when_the_words_move(tmp_path, monkeypatch):
    monkeypatch.setattr(layer, "DATES", tmp_path / "page-dates.json")
    page = {"title": "T", "description": "D", "body": "Read [this](https://a.example)"}
    first = layer.dates({"/": page}, "2026-01-01")
    layer.DATES.write_text(json.dumps(first), encoding="utf-8")
    assert layer.dates({"/": {**page, "body": "Read [this](https://b.example)"}}, "2026-02-02") == first
    assert layer.dates({"/": {**page, "body": "Read that"}}, "2026-02-02")["/"]["date"] == "2026-02-02"


def test_no_page_loads_a_font_or_a_signup_from_another_site():
    for route in layer.PAGES:
        text = (DOCS / route.lstrip("/") / "index.html").read_text(encoding="utf-8")
        assert "fonts.googleapis.com" not in text and "<iframe" not in text, route
        assert text.count('src="/assets/newsletter.js"') == 1, route
