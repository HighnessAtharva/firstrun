# Find the Broken Step Before Your Users Do

For teams that own a docs quickstart. FirstRun runs every command, not only the links, and proves each fix in a fresh container.

**Doc-test** Takes a docs URL

Runs your quickstart in a clean container, fixes the step that breaks, and proves it in a second run.

You get

- The first broken step, named
- A docs fix that passed a clean rerun
- A receipt with what the run cost

dbt + DuckDB guide, step 10 `$ jafgen --years 6` `No such option: --years` `Fixed: jafgen 6` `9 of 9 steps passed`

**Doc-audit** Takes a GitHub repo

Reads the whole repo's git history, code and docs. Lists stale pages, shipped features with no docs, and who works on which part of the code.

You get

- Stale pages, with the commits behind each one
- Features that shipped with no docs
- A ranked list of fixes, each with an owner
- A map of who works on which part of the code

dbt-core, 11,552 commits read `project-flags.md` `last edit 453 days ago` `29 code changes since` `15 stale pages` `72 features with no docs`

Try

- Proven in a clean container

  dbt guide: 3 steps fixed, 9 of 9 pass

  Two were docs bugs: `jafgen --years 6` at step 10, and a guide that never says it needs Python 3.12. Step 1 only needed git. The rerun made no model calls.

  [See the run in Doc-test](https://firstrun.atharvashah.com/#steps)
- Priced before you scale

  $5.35 a month for 300 runs, projected

  Basis: 300 runs at $0.0178, the mean model cost of 88 real runs, at list price. The Team plan caps a run at $0.047.

  [See a sample receipt](https://firstrun.atharvashah.com/#receipt)
- Assigned to who knows the code

  1. Write a page for workspace Haider wrote 13 of its 22 changes

  2. Altimate Base hosted model for anandgupta42
  3. YOLO mode on ctrl+y for Haider

  [See who knows the code](https://firstrun.atharvashah.com/#team)

How Doc-test works. Broken steps go in. Real ones FirstRun found: jafgen --years 6 failed with No such option in the dbt guide. entire: command not found after the Entire install. A migration guide link that returns 404. A dbt guide that never states it needs Python 3.12. No module named typer. curl: command not found. AccuKnox docs that say 0.9.0 while the installer fetches 0.9.58. KeyError NEATLOGS_API_KEY.

How Doc-audit works, on dbt-labs/dbt-core. The project flags page was last edited 453 days ago, with 29 code changes since. The infer-configs page is 709 days old. 15 of 1,405 pages are stale. 72 shipped features have no docs. AccuKnox/help has 87 stale pages, and its oldest page is 1,100 days old.

[![Portrait of Atharva Shah](https://firstrun.atharvashah.com/assets/atharva-90.webp)Atharva Shah](https://firstrun.atharvashah.com/#about) Built for [neatHack](https://neatlogs.com/hackathon), the neatlogs hackathon [Watch on YouTube](https://www.youtube.com/watch?v=9xxgu_1bH-E)

Doc-test

## FirstRun Runs Your Quickstart Like a Brand-New User

### You give it

- A public docs URL, like `docs.getdbt.com/guides/duckdb`
- A tool name. Your coding agent finds its quickstart page.
- A GitHub repo, for Doc-audit

### It plans, runs and proves

- The page becomes at most 10 steps, one command each.
- Each step runs in a clean Docker container.
- A broken step gets a fix. Then a fresh container reruns every step.

### Not yet

- Pages behind a login
- API specs and bug reports as input
- Long-running servers. It skips them and says why, like `dbt docs serve` below.

Every step runs on your machine. Only the docs page and the output of a failed step go to the model. [Read the known limits](https://github.com/HighnessAtharva/firstrun/blob/main/docs/known-limits.md)

1. A step breaks

   jafgen --years 6 Error: No such option: --years The dbt guide never worked on a fresh machine.
2. FirstRun fixes the docs

   jafgen --years 6 jafgen 6 The tool now takes the years as a plain number.
3. A second clean run proves it

   **9 of 9 steps passed**

### The Plan FirstRun Made From the dbt Page

10 steps, one command each

1. `git clone https://github.com/dbt-labs/jaffle_shop_duckdb.git` The container had no git, so FirstRun installs it first. Fixed
2. `cd jaffle_shop_duckdb` Passed
3. `pip install -r requirements.txt` A docs bug. The guide never says it needs Python 3.12, which networkx 3.7 needs. The fix pins 3.6.1. Fixed
4. `dbt seed` Passed
5. `dbt build` Passed
6. `dbt docs generate` Passed
7. `dbt docs serve` It starts a web server, which a headless container cannot check. Skipped
8. `ls -lah *.duckdb` Passed
9. `python -m pip install jafgen` Passed
10. `jafgen --years 6` A docs bug. The tool now takes `jafgen 6`. Fixed

Fresh container: 9 of 9 runnable steps passed.

A real run on the dbt + DuckDB quickstart. [Replay this run](https://firstrun.atharvashah.com/doc-test/?s=10#ex=dbt)

## FirstRun Already Sent Fixes and Bug Reports to dbt, Entire, Polars, Chroma and HTTPX

- [dbt Labs](https://github.com/dbt-labs)
- [Entire](https://github.com/entireio)
- [AccuKnox](https://github.com/accuknox)
- [Polars](https://github.com/pola-rs)
- [Chroma](https://github.com/chroma-core)
- [HTTPX](https://github.com/encode)

[Test your docs](https://firstrun.atharvashah.com/#hero)

Doc-audit

## Each Fix Goes to the Person Who Knows the Code

**AltimateAI/altimate-code** 14 people, 619 commits in 12 months

People

Code · share of each part

### Top 3 Tasks on This Board

Built from public commits in the last 12 months. Suggestions, not assignments.

[Open the full board](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163411-altimateai-altimate-code) [See the dbt-core team](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core)

Doc-audit

## Find the Pages Your Code Left Behind

1. Paste a repo

   dbt-labs/dbt-core

   Any public GitHub repo with docs in it.
2. FirstRun reads the history

   Page edited Jul 2025 29 code changes since

   fix(flags): normalize project flag keys to uppercase Jul 2, 2026
3. You get the list

   **15** stale pages

   **72** features with no docs

[![The Doc-audit board for dbt-labs/dbt-core: 15 stale pages and 72 features with no docs, in columns to ship next](https://firstrun.atharvashah.com/assets/app-doc-audit.webp)](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core)

[Open the dbt-core audit](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core)

- [Stale page **project-flags.md** dbt-labs/dbt-core Last edited Jul 14, 2025 29 code changes since](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core#c=3)
- [Missing docs **databricks-qs.md** dbt-labs/dbt-core Shipped since Aug 28, 2026 5 changes with no docs](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core#c=0)
- [Stale page **Process-based-asset-access.md** AccuKnox/help Last edited Oct 25, 2023 7 code changes since](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261011-054325-accuknox-help#c=3)

[Audit a repo](https://firstrun.atharvashah.com/doc-audit/)

Receipt

## Every Run Ends With a Receipt

**FirstRun** Oct 10, 2026

Docs page **help.accuknox.com/knoxctl** Broke at step 2. Missing curl, gnupg and sudo.

1 Model cost **$0.0453**

2 Team plan cap **$0.04697** 96.4% of the cap used

3 Clean rerun **5 of 5**

Verified

1. **Priced** You see what the run cost.
2. **Capped** Your plan sets the most a run may spend.
3. **Proven** A clean rerun passed every step.

[Open the sample receipt](https://firstrun.atharvashah.com/receipts/FR-20261010-091740-help-accuknox-com.html) [See how cfo.ai sets each cap](https://firstrun.atharvashah.com/plan/)

## Watch FirstRun Test a Guide and Audit a Repo

[![FirstRun film thumbnail: the dbt guide broke, fixed and proven, 9 of 9 steps pass](https://firstrun.atharvashah.com/assets/vid-hero.webp)](https://www.youtube.com/watch?v=9xxgu_1bH-E)

The film · 2:54

### FirstRun Finds, Fixes and Proves Broken Docs

A real run with its receipt, and a real audit.

[![Doc-test thumbnail: step 10 of a quickstart fails with no such option --years, then the fix passes 9 of 9 steps](https://firstrun.atharvashah.com/assets/vid-doctest.webp)](https://www.youtube.com/watch?v=JJNWWhSV9pc)

Doc-test · 2:59

### Your Docs Lie. FirstRun DocTest Proves It

[![Doc-audit thumbnail: 15 stale pages found in dbt-core, each fix goes to the person who knows the code](https://firstrun.atharvashah.com/assets/vid-docaudit-journey.webp)](https://www.youtube.com/watch?v=2vZb6pZAF8Q)

Doc-audit · 1:56

### Find the Docs Your Code Left Behind

A real audit of dbt-core: one repo in, a run on a laptop, the board, an owner for each fix, and the receipt.

[![Teaser thumbnail: step 10 of the dbt DuckDB guide fails because jafgen rejects the --years flag](https://firstrun.atharvashah.com/assets/vid-teaser.webp)](https://www.youtube.com/watch?v=jKL8Ocb0Ki8)

Teaser · 0:36

### The dbt Guide That Never Worked

[![Doc-audit thumbnail: a dbt-core page is 453 days stale after 29 commits changed the code](https://firstrun.atharvashah.com/assets/vid-docaudit.webp)](https://www.youtube.com/watch?v=zo94agwRAXc)

Doc-audit · 0:57

### Docs Rot Quietly. FirstRun DocAudit Finds It

## Powered by neatlogs, Entire CLI and cfo.ai

neatlogs

[neatlogs](https://neatlogs.com) traces every run, so a failed step comes with its cause.

1. [![neatlogs incident: 25 Execution Failed detections against a baseline of 0.5, a 52.8x spike, investigated with a root cause at 66% confidence](https://firstrun.atharvashah.com/assets/e-nl-investigate.webp)](https://firstrun.atharvashah.com/assets/t-neatlogs-investigate.webp)

   Investigate traced a 52.8x spike in failed steps to one root cause.

   [Read the neatlogs evidence](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs.md)
2. [![neatlogs trace of a FirstRun run: step 3 fails, the recover.3 agent span classifies the failure and retries, and step 3 runs again](https://firstrun.atharvashah.com/assets/e-nl-recovery.webp)](https://firstrun.atharvashah.com/assets/t-neatlogs-recovery.webp)

   Step 3 of this Dagster run failed twice, and FirstRun retried it.

   [Read another recovered run in full](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/trace-recovered-entire-v2.md)
3. [![neatlogs trace of a Docs Bisect run: 5 probes across jafgen releases, last good 0.3.1, first bad 0.4.6](https://firstrun.atharvashah.com/assets/e-nl-bisect.webp)](https://firstrun.atharvashah.com/assets/t-neatlogs-bisect.webp)

   A Bisect trace tested 5 jafgen releases and found the first bad one, 0.4.6.

   [Read the finding on dbt PR #10149](https://github.com/dbt-labs/docs.getdbt.com/pull/10149#issuecomment-6096827074)

Entire

[Entire](https://entire.io) records the session behind each commit and reviews code before it merges.

1. [![GitHub commit 3a0dcad whose message ends with an Entire-Checkpoint ID](https://firstrun.atharvashah.com/assets/e-en-checkpoint.webp)](https://firstrun.atharvashah.com/assets/t-entire-checkpoint.webp)

   91 of 132 commits link to the Entire session that wrote them.

   [Open a commit's session on Entire](https://entire.io/gh/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299)
2. [![Entire Trail 3 for Layer 1: merge blocked, no approvals and 1 unresolved high finding](https://firstrun.atharvashah.com/assets/e-en-gate.webp)](https://firstrun.atharvashah.com/assets/t-entire-gate.webp)

   Trail 3 blocked the merge while 1 high finding stayed open.

   [Read the Entire evidence](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/entire.md)
3. [![Entire Trail Review findings: a high finding in recovery.py, a retry loop on a missing secret, and a medium finding in config.py, a Docker default that only works on the author's machine](https://firstrun.atharvashah.com/assets/e-en-findings.webp)](https://firstrun.atharvashah.com/assets/t-entire-findings.webp)

   Trail reviews caught 3 real bugs before merge, and each one was fixed.

   [See the fix commit](https://github.com/HighnessAtharva/firstrun/commit/e2aacb7)

cfo.ai

Ari, the [cfo.ai](https://cfo.ai) agent, built the 18-month model that sets each plan's cost cap.

1. Under the old $0.50 cap, the model runs out of cash in month 14.

   [Open the public cfo.ai model](https://cfo.ai/s/_u5lbrHIl9KX_JQE)
2. [![cfo.ai drivers table: the mean, p50, p90, p95 and max cost per run are marked Measured yes, with drivers.csv as the source](https://firstrun.atharvashah.com/assets/e-cfo-drivers.webp)](https://firstrun.atharvashah.com/assets/t-cfo-drivers.webp)

   Its cost per run comes from 88 neatlogs traces, and each row names its source.

   [See drivers.csv](https://github.com/HighnessAtharva/firstrun/blob/main/business/drivers.csv)
3. [![cfo.ai model notes: caps written to the FirstRun CLI, Scale $0.0279, Team $0.0470 and Free $0.0135 per run](https://firstrun.atharvashah.com/assets/e-cfo-caps.webp)](https://firstrun.atharvashah.com/assets/e-cfo-caps.webp)

   The plan caps a Scale run at $0.0279 and a Team run at $0.0470.

   [See how each cap is set](https://firstrun.atharvashah.com/plan/)

[See all the proof](https://firstrun.atharvashah.com/judges/)

## Compare FirstRun With Claude Code, GitHub Actions and GitHub Agents

FirstRun does one job: it runs the quickstart, fixes the docs, proves the fix and opens the PR. A link checker or a docs linter only reads the page.

Yes Partly or with setup No

| Feature | FirstRun | Claude Code | GitHub Actions | GitHub Agents | Custom workflow |
| --- | --- | --- | --- | --- | --- |
| Runs the quickstart as a new developer | Every step runs in a fresh Docker container | Runs on your machine. An optional sandbox limits files and network | A fresh runner per job, but you script every step | Works in its own VM on your repo, not a new-user setup | Only as clean as the environment you build |
| Plans steps from a docs URL | Writes one step per command on the page | When you prompt it with the page | You write each step | Starts from an issue or task, not a docs page | You write the parser |
| Tries again when a step fails | Finds the cause, patches, retries up to 3 times per step | Iterates inside one session | The job fails and stops | Iterates and pushes commits to its draft PR | Only what you code |
| Proves the fix | A second clean container must pass the whole quickstart | Only if you ask for it | Only if you script a second run | Your repo's own tests, not a clean-user rerun | Only if you code it |
| Shows the cost of each run | neatlogs traces every run. The mean run costs $0.018 | Cost and token metrics, after you set them up | Logs and run history, no agent traces | A session log, with no cost trace you own | You build it |
| Opens the docs PR | After you approve once | When you ask | Only if you script it | Opens a draft PR and asks you for review | Only if you code it |
| Easy to start | Paste a docs URL, then paste the prompt into your coding agent | One prompt, but you define the test and the clean setup | A YAML file per quickstart | Assign an issue to Copilot | Highest effort |
| Proof in public repos | 4 upstream docs PRs, all open | Not specific to docs | Not specific to docs | Not specific to docs | Depends on your build |

## The Build Happened in Public

1. **Sat Oct 10, 10:45**

   > my neatlogs hackathon project has already caught doc issues for a chroma (24K+ github stars). chromadb's deprecated-config error sends you to its own migration guide. that page returns 404.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108788557670125946)
2. **Sat Oct 10, 11:00**

   > built this weekend at #neatHack, the AI agent hackathon by @neatlogs. stack: @EntireHQ records every coding session, @arithecfo builds the business plan.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108792303611429152)
3. **Sat Oct 10, 13:26**

   > your quickstart is the only part of your product tested by people who leave instead of filing a bug. so for #neatHack i'm building FirstRun. break. fix. prove.
   > 
   > [Watch the video on X](https://twitter.com/cultist_dev/status/2108828983194206308)
4. **Sat Oct 10, 15:15**

   > a quickstart breaks the way an agent breaks. quietly. so the plan for this weekend: every FirstRun run becomes a trace in @neatlogs.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108856505566921210)
5. **Sat Oct 10, 18:15**

   > send me your quickstart and FirstRun runs it in a clean container before monday, 7 PM IST. reply with the name of a public quickstart page.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108901819426431407)
6. **Sat Oct 10, 18:23**

   > 4 docs PRs opened on day one of #neatHack, from an agent that runs a quickstart the way a new developer would. dbt-labs: 2, entireio/cli: 1, accuknox/help: 1.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108903653411021062)
7. **Sat Oct 10, 21:15**

   > an agent that heals every failure on its own drifts toward its own guess of how your product works. FirstRun hits that call on every red step. #neatHack
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2108947112809378291)
8. **Sun Oct 11, 07:32**

   > a maintainer who gets a PR from an agent asks one question. why should i trust this change? the session behind the diff answers it.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2109102359779365016)
9. **Sun Oct 11, 10:32**

   > FirstRun had no web UI at kickoff. that was the bet. by 3 PM on saturday it had one.
   > 
   > [Read the post on X](https://twitter.com/cultist_dev/status/2109147626390097946)
10. **Sun Oct 11 to Mon Oct 12**

    [Follow the rest on X, @cultist_dev](https://x.com/cultist_dev)

![Portrait of Atharva Shah](https://firstrun.atharvashah.com/assets/atharva.webp)

## Atharva Shah

Atharva is a DevRel engineer. He owns developer docs at AccuKnox and works with Altimate AI. He built FirstRun alone, in public.

[atharvashah.com](https://atharvashah.com) [GitHub](https://github.com/HighnessAtharva) [@cultist_dev](https://x.com/cultist_dev)

---

Source: [FirstRun: Docs that work (literally)](https://firstrun.atharvashah.com/) by [Atharva Shah](https://atharvashah.com)
