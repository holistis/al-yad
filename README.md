# Yad (يد), self-hostable, privacy-first AI browser automation agent

[![CI](https://github.com/holistis/al-yad/actions/workflows/ci.yml/badge.svg)](https://github.com/holistis/al-yad/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/yadagent?label=npm)](https://www.npmjs.com/package/yadagent)
[![npm downloads](https://img.shields.io/npm/dm/yadagent?label=downloads%2Fmonth)](https://www.npmjs.com/package/yadagent)
[![Chrome Web Store users](https://img.shields.io/chrome-web-store/users/dacfhekkemkiikecbjffmbdcohddodea?label=installs)](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea)
[![Chrome Web Store version](https://img.shields.io/chrome-web-store/v/dacfhekkemkiikecbjffmbdcohddodea?label=store%20version)](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea)
[![stars](https://img.shields.io/github/stars/holistis/al-yad?label=stars)](https://github.com/holistis/al-yad/stargazers)
[![forks](https://img.shields.io/github/forks/holistis/al-yad?label=forks)](https://github.com/holistis/al-yad/forks)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Built by [Abdellah Ouadoudi](https://github.com/holistis)

## Website / homepage / live URL

- **The YAD website (live landing page): https://yadagent.com**, own domain, purchased 2026-08-25, migrated live 2026-08-26. Also live in Dutch as a second language, every page has an `-nl` counterpart (for example `/yad-nl`, `/yad-business-nl`). Served from the same server as before (nginx vhost proxies `/` to the `/yad` route on the x402 server). The old https://wazir-x402.duckdns.org/yad URL still works and serves the same content, but yadagent.com is now the canonical one.
- **Chrome Web Store listing** (install page): https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea, live and installable today.
- **Microsoft Edge Add-ons**: submitted 2026-08-26.
- **Brave**: supported today, no separate submission needed. Brave installs the same Chrome Web Store extension directly, verified working via a real native-messaging handshake test, not assumed.
- Landing page source lives in `site/index.html`; the deployed copy lives at `/app/euler-liquidator/data/yad-landing.html` on the server. nginx config for the domain: `/etc/nginx/sites-available/yadagent` on the Hetzner box.

**Yad** ("the hand" in Arabic) is a thin Chrome extension (the Hand) controlled by a locally hosted brain (the Companion). It works inside the user's real, logged-in browser session, learns a task once, and then repeats it deterministically at near-zero cost.

Yad is two separate installs, on purpose. Part A, the extension, from the [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). Part B, the companion, as an npm package: `npx yadagent pair` (native messaging, pairs with Part A, your real logged-in browser) or `npx yadagent serve` (standalone, no extension, headless Chromium, your own Ollama instance). See [packages/companion/npm-package](packages/companion/npm-package) or the [package on npm](https://www.npmjs.com/package/yadagent).

**Second account / second profile, run side by side.** `YAD_INSTANCE=<name> YAD_PORT=<port>` on setup registers a second, fully independent companion (its own native-messaging host, its own port, its own data files), so a second Chrome profile can pair with it without ever touching the first instance's tabs or session. Point the second profile's extension at it under Settings → Advanced. Without those env vars, nothing changes for a single-instance setup.

## What Yad does today

Each point below is something the code does now. The dated build log is in [docs/MIJLPALEN.md](docs/MIJLPALEN.md).

- **Works in your own, logged-in browser.** Install the extension from the Chrome Web Store (Chrome and Brave) and pair it with the companion, or let the companion attach to a Chrome you already run over CDP. Cookies and sessions stay on your machine and the API key is encrypted on your device.
- **Plans, acts, checks and recovers.** A multi-step loop with guards against drifting from the goal, making no progress, or extracting in circles. When it gets stuck it asks for a recovery plan, capped so it cannot ask forever. A task it has solved before replays from a 7-day action cache with no model calls.
- **Reads pages compactly.** Accessibility-tree snapshots instead of screenshots, so it needs far fewer tokens, and it understands dropdowns and listboxes. It reads open shadow DOM, looks inside frames in standalone mode, and clicks with real, trusted mouse events over CDP.
- **Safety is enforced in code, not in the prompt.** Only http and https; paying, ordering, checking out and deleting are never executed (Dutch and English checkout paths included); irreversible actions need your confirmation even in autonomous mode; a scope guard stops an agent from being steered to another origin, proven with a live adversarial test; a spend guard caps what a run can cost; the local API needs a token.
- **Free models first, yours if you want.** A provider pool with a circuit breaker, free providers and a local Ollama. A paid fallback exists only if you switch it on.
- **Other agents can drive it.** [`yad-agent-mcp`](https://www.npmjs.com/package/yad-agent-mcp) is an MCP server that lets Claude Code, Cursor and similar tools use Yad as their browser.
- **Releases you can check.** `yadagent` is published from CI with npm provenance, and the repository has a security policy, dependency updates, code scanning and an SBOM. Our own adversarial re-audit in September 2026 found 23 confirmed issues: the five critical and high ones were fixed first and the rest followed (our own review, not an independent audit).

**Measured on 29 August 2026**, 12 tasks, free models, one run each: **Yad 11/12 fully correct, 1 partial, 0 failed, 1.5 steps and 10.9 s per task on average.** browser-use on the same tasks: 12/12 by our keyword scoring, 3.25 steps and 21.9 s per task, with one confidently wrong answer. Small sample, our own scoring: read the caveats under [Benchmark](#benchmark) before quoting it.

## Benchmark

YAD includes an open, reproducible benchmark suite. The task definitions (`data/benchmark-tasks*.jsonl`) and the scoring script (`scripts/benchmark.ts`) are in this repository, and so are the raw result files of the runs quoted below ([`docs/benchmark/`](docs/benchmark/)). Anyone can run it again with `pnpm benchmark`.

### Results

**Head-to-head with browser-use, 28 and 29 August 2026.** The same 12 tasks (`bk-001` to `bk-008` on books.toscrape.com, `qt-001` to `qt-004` on quotes.toscrape.com) for both, free models only, one run each.

| | Yad | browser-use (`minimax/minimax-m3:free`, no vision) |
|---|---|---|
| Fully correct | **11/12 (91.7%)**, 1 partial, 0 failed | 12/12 "pass" by our keyword scoring, but one answer was wrong (below) |
| Average steps | **1.5** | 3.25 |
| Average time per task | **10.9 s** | 21.9 s |

Yad was faster on 11 of the 12 tasks. Raw data: [`docs/benchmark/yad-2026-08-29T06-22-55.json`](docs/benchmark/yad-2026-08-29T06-22-55.json) and [`docs/benchmark/browser-use-2026-08-29.json`](docs/benchmark/browser-use-2026-08-29.json).

**The answer that matters most (task `bk-007`, "find a 5-star book").** browser-use answered "A Light in the Attic, 5 stars, £51.77". Checked against the page's HTML, that book has 3 stars; the four 5-star books on page 1 are Sapiens, Set Me Free, Scott Pilgrim's Precious Little Life and Rip it Up and Start Again. Yad returned an honest *partial*: star ratings are CSS icons rather than text, so it could not confirm the answer from text extraction. Our own keyword scoring did not catch the wrong answer (it only checked for a "£" sign), so that is also a lesson for our scoring.

**What went wrong on the way, and why it is published.** The same 12 tasks first scored 66.7% (8 fully correct, 4 partial), then 8.3% in a later run. That later run was not a measurement of the current code: the local checkout was behind `main`, still used old, broken model names and lacked the compare/rank/count guard from PR #2. After pulling `main`, the same tasks scored 91.7%. All four runs are in [`docs/benchmark/`](docs/benchmark/), with a note on each.

**What this does and does not show.** Twelve tasks, two practice sites, one run per setup, free models and our own scoring. It supports "fast, step-efficient, and honest about what it cannot verify". It does not prove Yad is better than browser-use in general.

An earlier version of this README quoted 92% on a 25-task suite and 95% on 40 tasks. The result files for those runs are not in this repository, so we no longer quote those numbers.

### Task categories

- **product-research** (8 tasks): navigate catalogue, find cheapest/rated item, open product page, read description
- **content-extraction** (7 tasks): read quotes, list authors, filter by tag, navigate to page 2, visit author profile
- **web-research** (5 tasks): Wikipedia infobox facts, publication years, geography
- **news-monitoring** (5 tasks): HackerNews titles, points, most-commented story
- **authenticated** (5 tasks): full login flow on saucedemo.com, sort, filter, navigate product pages
- **academic-research** (5 tasks): ArXiv paper titles, authors, abstracts
- **reference-lookup** (3 tasks): Cambridge Dictionary definitions
- **code-research** (2 tasks): GitHub public repository info

### How to run

```bash
# Install deps
pnpm install

# Run full 25-task benchmark (requires YAD companion on localhost:3747 + Chrome extension)
pnpm benchmark

# Run authenticated tasks
pnpm benchmark --tasks data/benchmark-tasks-auth.jsonl

# Run extended competitor-coverage tasks
pnpm benchmark --tasks data/benchmark-tasks-extended.jsonl

# Run a single task
pnpm benchmark --id bk-001

# Run with visible browser
pnpm benchmark --headed

# Use a custom model
YAD_MODEL=gpt-4o pnpm benchmark
```

**Scoring**: `pass` (1.0) = agent finished + all expected keywords matched in summary. `partial` (0.5) = agent finished but task has no verifiable keywords. `fail` (0.0) = agent did not complete the task.

### Methodology notes

YAD uses **accessibility tree snapshots** (roles, refs, text) rather than screenshots. This makes it faster and cheaper than vision-based agents, but blind to purely visual structure (canvas, icon-only controls, ratings drawn as CSS icons). A vision fallback for those cases is a known gap, not yet built.

The agent loop runs a multi-step plan-execute cycle with:
- 5-call same-URL goal-drift guard (with LLM judge check)
- 6-call no-progress guard
- Self-healing recovery loop: 8 stuck signals → LLM generates recovery plan → stored in recovery-store for future runs
- Extract-loop guard: forces finish after 2 consecutive extracts on the same URL (model already has the data)
- 7-day action-cache for zero-LLM-cost replays on repeated tasks

The benchmark measures whether the agent completes the goal and puts the correct data in its finish summary.

---

## Comparison with other web agents

| Agent | Score | Task count | Technique | Logged-in session? | Cost per task |
|-------|-------|------------|-----------|---------------------|---------------|
| **YAD** | **91.7% (11/12, our own tasks, 29 Aug 2026)** | 12 | Accessibility tree | **Yes, user's own Chrome** | Near-zero on repeats (cache replay) |
| NanoBrowser | Not measured by us | n/a | Unknown | Yes (extension) | Unknown |
| browser-use | 89.1% (WebVoyager) | 586 | DOM + screenshots | No, fresh browser | API cost per run |
| Skyvern 2.0 | 85.85% (WebVoyager) | 643 | Cloud browser pool | No, cloud browser | Paid cloud |
| WebVoyager (baseline) | 59.1% (WebVoyager) | 643 | GPT-4V + screenshots | No, fresh browser | High (GPT-4V tokens) |

The scores of the other agents are as reported by their vendors on WebVoyager, a different benchmark. We did not reproduce them and they are not comparable to our 12-task run. The only competitor we ran ourselves is browser-use, in the head-to-head above.

**Key differentiators:**

1. **Persistent logged-in session.** All major competitors (browser-use, Skyvern, WebVoyager) start a fresh browser per task. YAD works inside the user's real Chrome with all cookies and sessions intact. This is the difference between "demo on an empty account" and "real daily automation."

2. **Accessibility tree, not screenshots.** Reading roles and text directly is faster and cheaper than sending images to a vision model. In our 12-task run Yad averaged 10.9 s per task and browser-use 21.9 s. Yad's snapshot is deliberately compact (at most 120 elements and 1,500 characters of text per step); on 28 August 2026 browser-use's default prompt needed more than 14,500 tokens in a single step and exceeded the 8,000 tokens-per-minute limit of Groq's free tier for `openai/gpt-oss-120b`.

3. **Recovery loop, not yet claimed as full learning.** YAD detects 8 types of stuck signals (goal-drift, consecutive failures, url-regression, etc.), automatically generates an LLM recovery plan in under 3 seconds, and stores successful patterns in a recovery-store for instant reuse on the same site and signal. That is proven recovery, not general-purpose learning across sites, and this README will not claim more than that until it is built.

4. **Near-zero cost on repeated tasks.** The action-cache stores proven action sequences (7-day TTL). Repeated tasks run with 0 LLM calls, returning in about 2 seconds. Cache hit rate grows with usage.

5. **Not yet compared.** NanoBrowser, the closest Chrome-extension competitor, is not benchmarked by us.

### Benchmark scope note, read this before quoting a number from this README

Our suites are small (12 to 40 tasks), run on deterministic practice sites (books.toscrape.com, quotes.toscrape.com) and a few live sites, and are scored by our own keyword matching, which can miss a wrong answer (`bk-007`). WebVoyager's 643 tasks are a different benchmark and we did not reproduce the vendor-reported scores in the table. What the numbers support: Yad is fast, step-efficient and tends to admit what it cannot verify on a small, open benchmark, and it has an architectural difference the others lack by design: it works in your real, logged-in browser. A larger head-to-head that someone other than us runs is still to be done.

Raw result files: [`docs/benchmark/`](docs/benchmark/).

---

## Architecture

- `packages/shared`: shared types/protocol between Hand and Brain.
- `packages/companion`: the Brain. Native-messaging host, agent-loop, engine (LLM-router), memory (action-cache, recovery-store), key (session/vault), gate (guardrails). Published standalone as [`yadagent` on npm](https://www.npmjs.com/package/yadagent), see `packages/companion/npm-package`.
- `packages/extension`: the Hand. MV3 extension (WXT), keeps native-messaging port open, executes actions. Chrome and Brave live today, Edge submitted on 2026-08-26.
- `packages/dashboard`: v1 orchestrator UI in front of `main-server.ts`, an in-memory job-queue, worker-pool and a single polling page (single-tenant, no auth/billing yet, multi-tenant control and billing is a later phase, not built).
- `packages/desktop-app`: an early, working prototype of Yad as a standalone program window, no browser extension needed. Real and tested, not a mockup, but not yet a one-click installer. Requires building from source.

## Status

Live and installable on the Chrome Web Store and via Brave today. The Edge Add-ons submission went in on 2026-08-26. The website (yadagent.com) is live in English and Dutch, with a security writeup, a blog, and a hosted-teams offering. The desktop-app package is an early prototype, not yet packaged for non-technical users. Firefox and Safari are not built. This section is kept current, not left on an old milestone.

## License discipline

MIT/Apache-2.0 dependencies only. No AGPL (no browser-use/Skyvern/BrowserOS as dependency). See `LICENSES.md`. Enforced by `scripts/check-licenses.ts`, run in CI on every push and pull request.

## Development

Node 22.22.2 or newer (or 24.15 and up) is needed to build and test, because vitest 5, wxt 0.21 and jsdom 30 require it. The `yadagent` npm package itself still runs on Node 20 and up, and CI starts its built bundle under Node 20.

```
pnpm install
pnpm build
pnpm typecheck
pnpm test
```

`pnpm extension-smoke` builds the store variant of the extension, loads it into Chromium through Playwright and checks the manifest, the service worker, the side panel and legal pages, and the content script. Run `pnpm exec playwright install chromium` in `packages/companion` once if Chromium is not installed yet. `node scripts/extension-smoke.selftest.mjs` plants faults in a copy of the build and requires the smoke test to fail on every one of them; CI runs both.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, package layout, and what's genuinely open to help with right now (Firefox support, macOS support, the desktop-app installer).

## If you are running this

For most of this project's life there was no counter anywhere that could show whether anyone was actually using it. That is fixed now, badges above, and I would genuinely like to know.

I am working on this continuously: the extension, the companion, both operating modes. If Yad is doing its job for you, a star or a review on the Chrome Web Store tells me that in a way I can actually see, and it is the thing that tells me where to spend the next round of work.

If it broke, that is even more useful than a star. Open an issue with what happened.
