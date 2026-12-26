# neatHack 2026, for judges: Check Every FirstRun Claim in 60 Seconds

[Watch the 2:54 film](https://www.youtube.com/watch?v=9xxgu_1bH-E) [Tick the 7 evidence rows](https://firstrun.atharvashah.com/judges/#evidence) [See v1 against v2](https://firstrun.atharvashah.com/judges/#agent) [Open a real receipt](https://firstrun.atharvashah.com/receipts/FR-20261010-091740-help-accuknox-com.html) Receipts re-issued Oct 11 from saved run state.

1. [**30%** The agent Agent](https://firstrun.atharvashah.com/judges/#agent)
2. [**25%** neatlogs, Entire, cfo.ai Tools](https://firstrun.atharvashah.com/judges/#tools)
3. [**20%** Demo video Demo](https://firstrun.atharvashah.com/judges/#demo)
4. [**15%** Building in public Public](https://firstrun.atharvashah.com/judges/#public)
5. [**10%** Usefulness Useful](https://firstrun.atharvashah.com/judges/#useful)

## Behind Every Run, neatlogs Watched, Entire Recorded and cfo.ai Priced

[![neatlogs Investigate on the planner directory incident: 52.8x spike, medium confidence 66%, root cause in the planner.](https://firstrun.atharvashah.com/assets/t-neatlogs-investigate-800.webp)](https://firstrun.atharvashah.com/assets/t-neatlogs-investigate.webp)

neatlogs Investigate names the planner bug at 66% confidence.

### neatlogs Caught the Agent Getting It Wrong

1. **132** traces, one per run, $0.9071 in total
2. **52.8x** spike in failed steps, traced to its cause at 66% and fixed in commit 2de852f
3. **46 of 52** runs where the neatlogs AI judge named the right failed step

[Open neatlogs.md](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs.md) [All 10 screenshots](https://firstrun.atharvashah.com/judges/#neatlogs)

## All 7 Official Evidence Rows Have Proof You Can Open

“Back up each claim in your submission with evidence that judges can check.” Official neatHack criterion

1. ### 1 [The agent improved](https://firstrun.atharvashah.com/judges/#agent) “A run before your change and a run after it, e.g., two neatlogs traces, with the numbers you compared”

   In repo

   2 of 4 finished, then 3 of 4. [8 traces](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/before_after_traces.json)
2. ### 2 [You used neatlogs](https://firstrun.atharvashah.com/judges/#neatlogs) “Links to neatlogs traces from your project, or screenshots of them”

   Screenshots

   10 dashboard screenshots. [See them](https://firstrun.atharvashah.com/judges/#neatlogs)
3. ### 3 [You used Entire](https://firstrun.atharvashah.com/judges/#entire) “Checkpoints or entire-graph output from your repository”

   Public

   91 of 132 commits carry a checkpoint. [the checkpoint commit](https://entire.io/gh/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299)
4. ### 4 [You used cfo.ai](https://firstrun.atharvashah.com/judges/#cfoai) “A business plan covering your agent's pricing, costs, revenue and runway”

   Public

   All four, in a public model. [cfo.ai model](https://cfo.ai/s/_u5lbrHIl9KX_JQE)
5. ### 5 [The agent recovers from failures](https://firstrun.atharvashah.com/judges/#agent) “A run where an action failed, showing what the agent did next”

   In repo

   Step 1 failed, then 4 of 4 passed clean. [the recovered run](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/trace-recovered-entire-v2.md) 5520c5cf
6. ### 6 [You built in public](https://firstrun.atharvashah.com/judges/#public) “Links to what you shared during the hackathon, tagged #neatHack”

   Public

   11 tagged posts, 9 after kickoff. [See them](https://firstrun.atharvashah.com/judges/#public)
7. ### 7 [You wrote the code during the hackathon](https://firstrun.atharvashah.com/judges/#reproduce) “A public repository with commits dated during the hackathon”

   Public

   First commit 12:34 IST, kickoff 12:30. [96541a8](https://github.com/HighnessAtharva/firstrun/commit/96541a8b88ba2cb758f055c265f9f3d875ef4b08)
8. Trace pages need a neatlogs login. [Read the recovered trace in the repo](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/trace-recovered-entire-v2.md), and screenshots stand in for the rest.

## The Agent Runs a Quickstart Start to Finish, and v2 Beat v1

“How well the agent, or the system of agents, handles a substantial task from start to finish.” Official neatHack criterion

### Same 4 quickstarts, v1 against v2

**Finished, of 4**

v1 2

v2 3

+1

**Failed steps recovered**

v1 0

v2 3

+3

**Fixes verified clean**

v1 0

v2 1

+1

**Cost per run**

v1 $0.0262

v2 $0.0200

-24%

[Open the 8 neatlogs traces](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/before_after_traces.json)

### Recovery in trace 5520c5cf

1. `step.1` failed: curl: command not found
2. `recover.1` installed curl
3. `step.2` failed: ~/.local/bin not on PATH
4. `recover.2` added it to PATH
5. `verify` fresh container, 4 of 4, no model calls

[Open the exported trace](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/trace-recovered-entire-v2.md)

**Show details**

#### Every part of a run points to code

- Plan: copies each docs command. [planner.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/planner.py#L319)
- Tools: Firecrawl, Docker and Jev. [classify.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/classify.py#L128)
- State: saved after every step. [state.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/state.py#L52)
- Context: reads only the quickstart page. [planner.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/planner.py#L140)
- Run: one fresh container per run. [executor.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/executor.py#L87)
- Recover: classify, patch, retry, 3 tries. [recovery.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/recovery.py#L300)
- Verify: second container, no model calls. [verify.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/verify.py#L57)
- Ask once: a human is asked only below 0.7 confidence. [recovery.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/recovery.py#L29) [precedents.py](https://github.com/HighnessAtharva/firstrun/blob/main/src/firstrun/precedents.py)

#### All six numbers

| Metric | v1 | v2 |
| --- | --- | --- |
| Finished, passed or verified | 2 of 4 | 3 of 4 |
| Failed steps recovered | 0 | 3 |
| Fixes verified clean | 0 | 1 |
| Tool calls per run | 4.25 | 6.0 |
| Cost per run | $0.0262 | $0.0200 |
| Run time, verify included | 128 s | 201 s |

List price, not billed. The fix is [commit 3ca6f11](https://github.com/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299). Trace IDs: [neatlogs.md](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs.md#before-and-after-traces-measure-the-fix-from-neatlogs). The trace status reads ERROR because a failed step rolls up, but the run ended verified.

## neatlogs Improved the Agent, Entire Recorded the Build, cfo.ai Planned the Business

“How effectively you used neatlogs, Entire and cfo.ai to build, improve and plan a business around the agent.” Official neatHack criterion

### neatlogs

A **52.8x** spike led to fix 2de852f.

[Open neatlogs.md](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs.md) Trace pages need a neatlogs login, so the screenshots below stand in.

1. [**N1**](https://firstrun.atharvashah.com/assets/t-neatlogs-trace.webp)

   One run is one trace
2. [**N2**](https://firstrun.atharvashah.com/assets/t-neatlogs-recovery.webp)

   A recover.3 span retries a step
3. [**N3**](https://firstrun.atharvashah.com/assets/t-neatlogs-investigate.webp)

   Investigate: 52.8x spike, cause at 66%
4. [**N4**](https://firstrun.atharvashah.com/assets/j-nl-detection.webp)

   Detection "docs step broke": 78 flagged spans
5. [**N5**](https://firstrun.atharvashah.com/assets/t-neatlogs-detection.webp)

   Flagged spans, 40 at capture time
6. [**N6**](https://firstrun.atharvashah.com/assets/t-neatlogs-analysis.webp)

   Detection analysis over 132 traces
7. [**N7**](https://firstrun.atharvashah.com/assets/t-neatlogs-analytics.webp)

   Analytics: 132 traces, $0.9071 total cost
8. [**N8**](https://firstrun.atharvashah.com/assets/j-nl-eval-run.webp)

   AI judge on trace 5520c5cf: right step
9. [**N9**](https://firstrun.atharvashah.com/assets/judges/nl-eval-audit.webp)

   AI judge on audit 4e936e06: 5 of 5
10. [**N10**](https://firstrun.atharvashah.com/assets/t-neatlogs-bisect.webp)

    Bisect trace: jafgen 0.4.6 first bad

### Entire

**91** of 132 commits carry a checkpoint.

[Open a checkpoint](https://entire.io/gh/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299) No login needed. Trails need an Entire login, so the screenshots below stand in. [graph.ndjson](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/graph.ndjson)

91 37

- **91** with a checkpoint
- **4** setup commits
- **37** site commits
- git log on main up to f5d73eb, 2026-10-11

1. [**E1**](https://firstrun.atharvashah.com/assets/t-entire-checkpoint.webp)

   Commit 3a0dcad carries its checkpoint
2. [**E2**](https://firstrun.atharvashah.com/assets/t-entire-gate.webp)

   Trail 3 blocked merge on a high finding
3. [**E3**](https://firstrun.atharvashah.com/assets/t-entire-findings.webp)

   Trail 3 review: 1 high, 1 medium
4. [**E4**](https://firstrun.atharvashah.com/assets/t-entire-review.webp)

   Inline review on recovery.py line 228
5. [**E5**](https://firstrun.atharvashah.com/assets/t-entire-board.webp)

   Entire Trails board with trail #1
6. [**E6**](https://firstrun.atharvashah.com/assets/t-entire-analytics.webp)

   Entire analytics after the first checkpoint

### cfo.ai

The old $0.50 cap runs out of cash in month **14**.

[Open the cfo.ai model](https://cfo.ai/s/_u5lbrHIl9KX_JQE) Public, no login needed. [BUSINESS_PLAN.md](https://github.com/HighnessAtharva/firstrun/blob/main/business/BUSINESS_PLAN.md)

#### Free

$0

Cap a run

$0.01355

Margin

no revenue

#### Team

$49

Cap a run

$0.04697

Margin

87.8%

#### Scale

$299

Cap a run

$0.02787

Margin

80.1%

How it earns: DevRel and docs teams pay a monthly tier, Free, Team $49 or Scale $299. Plan, no paying customers yet. [BUSINESS_PLAN.md](https://github.com/HighnessAtharva/firstrun/blob/main/business/BUSINESS_PLAN.md)

1. [**C1**](https://firstrun.atharvashah.com/assets/t-cfo-drivers.webp)

   Costs measured from 88 traces
2. [**C2**](https://firstrun.atharvashah.com/assets/e-cfo-caps.webp)

   Caps written to the CLI, 2026-10-11
3. [**C3**](https://firstrun.atharvashah.com/assets/judges/receipt-full.webp)

   Receipt: $0.0453, 96.4% of Team cap
4. [**C4**](https://firstrun.atharvashah.com/assets/judges/plan-costcaps.webp)

   51 runs' cost against the 3 caps
5. [**C5**](https://firstrun.atharvashah.com/assets/judges/plan-alerts.webp)

   Cap alerts fired 3 times in 2 days

**Show details**

#### neatlogs

An AI judge named the right failed step in 46 of 52 runs. The audit judge averaged 4.87 of 5 over 15 audits. [Scores](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs.md#two-launched-evals-scored-67-traces-and-found-where-the-agent-overclaims)

Investigate traced invented planner steps to the prompt, and [commit 3ca6f11](https://github.com/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299) fixed them. [Investigate result](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/neatlogs-investigation.md)

N1, N2 and N5 to N7 come from the dashboard on Oct 10. The repo does not record their trace IDs.

#### cfo.ai

| Scenario, from $5,000 | Month 18 cash | Runway |
| --- | --- | --- |
| Base, $2,069 a month revenue | $16,685 | No limit |
| Every run at $0.05286 | $12,503 | No limit |
| Scale at $529 | $21,146 | No limit |
| Old $0.50 Scale cap | -$12,212 | Below $0, month 14 |

Average run $0.01782 over 88 traces. Each cap keeps a 70% margin. Revenue per run: Team $0.1633, Scale $0.0997. No customer has paid yet. The PR 15 run stopped at the Free cap of the time, $0.0108. [PR 15](https://github.com/HighnessAtharva/firstrun/pull/15) [cfo-model.json](https://github.com/HighnessAtharva/firstrun/blob/main/docs/data/cfo-model.json)

#### Entire output from the repo

A checkpoint on the planner fix commit [3ca6f11](https://github.com/HighnessAtharva/firstrun/commit/3ca6f118ecb0a8915315eea27b5588dd8a7c6299)

```
$ git log -1 --format="%h %s%n%(trailers:key=Entire-Checkpoint)" 3ca6f11
3ca6f11 Planner fix from neatlogs Investigate: copy commands only, guard against invented steps
Entire-Checkpoint: 01M4JGJ6NTE7YNB9Z0YW5FYVHN
```

entire-graph output, last line, trimmed [graph.ndjson](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/graph.ndjson)

```
$ tail -1 evidence/graph.ndjson
{"record_type": "summary", "stats": {"files": 102, "symbols": 1587, "relations": 4644, "completeness_level": "ok"}}
```

Of the 41 commits without a checkpoint, 4 came before the first session. On many of the 37 site commits the Entire hook hung and was stopped. Trail reviews found 3 real bugs, all fixed. [Findings](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/entire.md#trails-reviewed-every-layer-and-the-runners-found-3-real-bugs). The Entire judge plugin scored 3.93 of 5, integrity 5.0, and flags thin commit-to-session coverage. [jury-selftest.txt](https://github.com/HighnessAtharva/firstrun/blob/main/evidence/jury-selftest.txt)

## The 2:54 Film Gives Each Tool Its Own Chapter

“How clearly the demo video explains the agent and your use of neatlogs, Entire and cfo.ai.” Official neatHack criterion

[2:54](https://www.youtube.com/watch?v=9xxgu_1bH-E)

[neatlogs 1:41](https://www.youtube.com/watch?v=9xxgu_1bH-E&t=101s) [Entire 2:16](https://www.youtube.com/watch?v=9xxgu_1bH-E&t=136s) [cfo.ai 2:27](https://www.youtube.com/watch?v=9xxgu_1bH-E&t=147s)

[Watch the film](https://www.youtube.com/watch?v=9xxgu_1bH-E) [The 2:59 long cut](https://www.youtube.com/watch?v=JJNWWhSV9pc) Adds each tool's architecture, implementation and runtime. Times are under Show details. [Doc-audit film, 1:56](https://www.youtube.com/watch?v=2vZb6pZAF8Q)

**Show details**

| Part | neatlogs | Entire | cfo.ai |
| --- | --- | --- | --- |
| Architecture | [1:10](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=70s)One run is one trace. | [1:57](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=117s)A checkpoint per commit. | [2:22](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=142s)Costs come from traces. |
| Implementation | [1:16](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=76s)One init call. | [2:00](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=120s)One command, before commit 1. | [2:25](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=145s)Ari built 6 Scenarios. |
| Runtime | [1:18](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=78s)A budget check before recovery. | [2:03](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=123s)The fix session, prompt by prompt. | [2:31](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=151s)Every Scale run at $0.50. |
| Reasoning | [1:25](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=85s)52.8x incident, cause at 66%. | [2:08](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=128s)Trails found 3 real bugs. | [2:34](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=154s)Cash runs out, month 14. |
| Result | [1:41](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=101s)Commit 2de852f fixed it. | [2:13](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=133s)68 checkpoints on GitHub. | [2:37](https://www.youtube.com/watch?v=JJNWWhSV9pc&t=157s)A 2.8 cent cap stopped a run. |

Chapters are the video's own: 0:00 problem, 0:12 dbt guide, 0:36 Docs Bisect, 0:57 the 4 PRs, 1:07 neatlogs, 1:51 Entire, 2:19 cfo.ai, 2:43 its own README. Times in the table come from the captions.

## 11 Posts Tagged #neatHack Show the Build as It Happened

“How you shared your project with other people while you built it.” Official neatHack criterion

12:30 kickoff [X](https://twitter.com/cultist_dev/status/2108788557670125946) [X](https://twitter.com/cultist_dev/status/2108792303611429152) [X](https://twitter.com/cultist_dev/status/2108815318541844954) [X](https://twitter.com/cultist_dev/status/2108826005854937357) [X](https://twitter.com/cultist_dev/status/2108828983194206308) [X](https://twitter.com/cultist_dev/status/2108856505566921210) [X](https://twitter.com/cultist_dev/status/2108901819426431407) [X](https://twitter.com/cultist_dev/status/2108903653411021062) [in](https://www.linkedin.com/feed/update/urn:li:share:7514686677714665473/) [X](https://twitter.com/cultist_dev/status/2108947112809378291) [X](https://twitter.com/cultist_dev/status/2109102359779365016) Sat 10:00 Sat 18:00 Sun 00:00 Sun 08:00 IST

10 on X, 1 on LinkedIn. Green: after kickoff.

[Open the full build log](https://github.com/HighnessAtharva/firstrun/blob/main/hackathon.md#built-in-public)

**Show all 11 posts**

1. Sat 10:45 my neatlogs hackathon project has already caught doc issues [X](https://twitter.com/cultist_dev/status/2108788557670125946)
2. Sat 11:00 built this weekend at #neatHack [X](https://twitter.com/cultist_dev/status/2108792303611429152)
3. Sat 12:32 #neatHack kickoff, 12:30 IST [X](https://twitter.com/cultist_dev/status/2108815318541844954)
4. Sat 13:14 #neatHack, day one. all three required tools are up [X](https://twitter.com/cultist_dev/status/2108826005854937357)
5. Sat 13:26 your quickstart is the only part of your product [X](https://twitter.com/cultist_dev/status/2108828983194206308)
6. Sat 15:15 a quickstart breaks the way an agent breaks [X](https://twitter.com/cultist_dev/status/2108856505566921210)
7. Sat 18:15 send me your quickstart and FirstRun runs it [X](https://twitter.com/cultist_dev/status/2108901819426431407)
8. Sat 18:23 4 docs PRs opened on day one of #neatHack [X](https://twitter.com/cultist_dev/status/2108903653411021062)
9. Sat 19:30 Never let an AI agent fix every failure on its own [LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7514686677714665473/)
10. Sat 21:15 an agent that heals every failure on its own drifts [X](https://twitter.com/cultist_dev/status/2108947112809378291)
11. Sun 07:32 a maintainer who gets a PR from an agent asks one question [X](https://twitter.com/cultist_dev/status/2109102359779365016)

## FirstRun Found 4 Real Docs Bugs and Sent 4 Upstream PRs

“Whether the agent solves a problem that people have, in a new way.” Official neatHack criterion

1. [**P1**](https://firstrun.atharvashah.com/assets/pr-10149.webp)

   [dbt #10149](https://github.com/dbt-labs/docs.getdbt.com/pull/10149): jafgen --years is gone
2. [**P2**](https://firstrun.atharvashah.com/assets/pr-10150.webp)

   [dbt #10150](https://github.com/dbt-labs/docs.getdbt.com/pull/10150): guide needs Python 3.12
3. [**P3**](https://firstrun.atharvashah.com/assets/pr-2724.webp)

   [Entire #2724](https://github.com/entireio/cli/pull/2724): entire not on PATH
4. [**P4**](https://firstrun.atharvashah.com/assets/pr-671.webp)

   [AccuKnox #671](https://github.com/accuknox/help/pull/671): latest is 0.9.58, not 0.9.0

[**$0** model calls to find the bad release](https://github.com/dbt-labs/docs.getdbt.com/pull/10149#issuecomment-6096827074) [**76** checkable receipts](https://github.com/HighnessAtharva/firstrun/tree/main/docs/receipts) [**7** repos audited](https://firstrun.atharvashah.com/doc-audit/)

**Show details**

All 4 PRs are open. Each came from a run verified in a fresh container.

`firstrun receipt --check` fails when a receipt or its evidence changed. [A run receipt](https://firstrun.atharvashah.com/receipts/FR-20261010-091740-help-accuknox-com.html) [An audit receipt](https://firstrun.atharvashah.com/receipts/FR-audit-20261010-163620-dbt-labs-dbt-core.html) Receipts re-issued Oct 11 from saved run state.

Each Doc-audit board maps who works on what, from 14 to 247 people. dbt-core shows 15 stale pages and 72 features with no docs. [dbt-core board](https://firstrun.atharvashah.com/doc-audit/?id=audit-20261010-163620-dbt-labs-dbt-core)

Older audits show an estimated cost, $0.0001 to $0.0055. [How it is measured](https://github.com/HighnessAtharva/firstrun/blob/main/scripts/audit_cost_estimates.py)

## Five Things Broke While Building, and Each One Has a Number

1. **206 s** Git 2.33 hung the Entire hook.
2. **3** traces from one run, now one.
3. **50** empty traces per test run, now 0.
4. **39%** higher cost count than neatlogs.
5. **2** Dagster gaps already documented, no PR.

[Full list](https://github.com/HighnessAtharva/firstrun#what-broke-while-building) [known-limits.md](https://github.com/HighnessAtharva/firstrun/blob/main/docs/known-limits.md)

## Verify the Repo From Your Own Terminal

First commits and their dates

```
$ git clone https://github.com/HighnessAtharva/firstrun && cd firstrun
$ git log --reverse --date=iso --format="%h %ad %s" | head -3
```

First line: `96541a8 2026-10-10 12:34:51 +0530`

Commits with a checkpoint

```
$ git log --no-merges --format="%(trailers:key=Entire-Checkpoint,valueonly)" | grep -c .
$ git rev-list --no-merges --count HEAD
```

91 and 132 on main up to f5d73eb, 2026-10-11. Both grow.

Offline tests 384 passed

```
$ pip install -e ".[dev]" && pytest -q
```

No keys needed. 65 live tests skip. [Actions](https://github.com/HighnessAtharva/firstrun/actions)

Run it on any quickstart

```
$ pip install git+https://github.com/HighnessAtharva/firstrun
$ firstrun https://docs.example.com/quickstart
```

Python 3.11, Git, Docker, a Claude token. [README](https://github.com/HighnessAtharva/firstrun#run-your-first-check-in-5-minutes)

---

Source: [For Judges | FirstRun](https://firstrun.atharvashah.com/judges/) by [Atharva Shah](https://atharvashah.com)
