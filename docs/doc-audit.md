# Doc-audit

Point it at any GitHub repo, with or without a docs folder. It reads the whole git history, code and docs. It shows which pages the code left behind, who works on which part of the code, and what to ship next.

Public repos are audited on GitHub Actions in about 2 minutes. The board link lands on the request issue. Agents can read [agent.md](https://firstrun.atharvashah.com/agent.md).

[![Doc-audit video thumbnail: 15 stale pages found in dbt-core, each fix goes to the person who knows the code](https://firstrun.atharvashah.com/assets/vid-docaudit-journey.webp)](https://www.youtube.com/watch?v=2vZb6pZAF8Q)

[Watch the Doc-audit journey, 1:56](https://www.youtube.com/watch?v=2vZb6pZAF8Q) Short on time? [The 57 s tour](https://www.youtube.com/watch?v=zo94agwRAXc)

1. **Clone** One blobless clone, on GitHub Actions or on your machine. $0 in model calls.
2. **Match** Each commit is matched to the docs pages on its topic, and to the part of the code it changed.
3. **Board** Stale pages, missing docs and the team map of the code land on one board.

## Open a Real Audit

Recorded 2026-10-10

---

Source: [Doc-audit | FirstRun](https://firstrun.atharvashah.com/doc-audit/) by [Atharva Shah](https://atharvashah.com)
