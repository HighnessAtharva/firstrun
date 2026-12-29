"""The privacy notice stays true to the code, and every page links it. Offline."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
PAGES = {p: p.read_text(encoding="utf-8") for p in sorted(DOCS.rglob("*.html"))}
NOTICE = PAGES[DOCS / "privacy" / "index.html"]


def test_every_footer_links_both_pages():
    for path, text in PAGES.items():
        if "<footer" in text:
            foot = text[text.rindex("<footer"):]
            assert '/privacy/">Privacy</a>' in foot and '/terms/">Terms</a>' in foot, path


def test_every_counter_honors_the_off_switch():
    counters = {re.search(r"<script>(\(\(\)=>\{const n=navigator.*?)</script>", t, re.S).group(1) for t in PAGES.values() if "g/collect" in t}
    assert len(counters) == 1, "the visit counter differs between pages"
    assert counters.pop().count("off()") == 2


def test_the_notice_names_every_storage_key():
    code = "".join(PAGES.values()) + "".join(p.read_text(encoding="utf-8") for p in DOCS.glob("assets/*.js"))
    keys = set(re.findall(r"""(?:local|session)Storage\.setItem\(["']([\w-]+)["']""", code))
    assert keys, "the pattern finds no key"
    keys.add(re.search(r"const KEY = '([\w-]+)'", (DOCS / "assets/follow-draw/draw.js").read_text(encoding="utf-8")).group(1))
    assert not [k for k in keys if k not in NOTICE]


def test_the_visible_date_moves_with_the_words():
    dates = json.loads((ROOT / "page-dates.json").read_text(encoding="utf-8"))
    for name in ("privacy", "terms"):
        shown = re.search(r'<time datetime="(.*?)">', PAGES[DOCS / name / "index.html"]).group(1)
        assert shown == dates[f"/{name}/"]["date"], f"move the date in docs/{name}/index.html"
