# Benchmark result files

Raw output of the runs quoted in the main README. Nothing was removed or edited, including the runs that went wrong, because a number is only worth quoting if the runs behind it can be read.

All five files are from 28 and 29 August 2026, run with free models only. Scoring is keyword matching (`scripts/benchmark.ts`): `pass` needs all expected keywords in the agent's summary, `partial` means the agent finished but the task has no verifiable keywords.

| File | What it is | Valid measurement of `main`? |
|---|---|---|
| `yad-2026-08-28T21-08-03.json` | 12 tasks, 8 fully correct, 4 partial, 0 failed (66.7%). | Yes, but it ran before the compare/rank/count guard (PR #2) was merged. |
| `yad-2026-08-28T22-42-15.json` | The same 12 tasks, 1 fully correct, 11 failed (8.3%). | No. The local checkout was behind `main`, still used old model names and lacked the PR #2 guard. |
| `yad-2026-08-29T04-20-08.json` | The same 12 tasks, all 12 ended in an error before an answer. | No. Kept for transparency; no separate cause was recorded for this run. |
| `yad-2026-08-29T06-22-55.json` | The same 12 tasks after pulling `main`: 11 fully correct, 1 partial, 0 failed (91.7%), 1.5 steps and 10.9 s on average. | Yes. This is the run quoted in the README. |
| `browser-use-2026-08-29.json` | browser-use on the same 12 tasks with `minimax/minimax-m3:free`, no vision: 12/12 by our keyword scoring, 3.25 steps, 21.9 s on average. | Yes, with one caveat: its answer to `bk-007` was wrong although the keyword score passed it. |

One run per setup and two practice sites: read these as a small, honest data point, not as a general ranking.
