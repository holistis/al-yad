<p align="center">
  <img src="packages/extension/public/icons/icon-128.png" alt="Yad logo" width="96" height="96">
</p>

<h1 align="center">Yad (يد)</h1>

<h3 align="center">Your own hand in the browser.</h3>

<p align="center">
  A free, open-source, privacy-first AI agent that does tasks on websites for you.<br>
  It clicks and types in your own logged-in Chrome or Brave, and you stay in control.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea"><b>Get Yad on the Chrome Web Store</b></a>
  &nbsp;|&nbsp;
  <a href="https://yadagent.com"><b>yadagent.com</b></a>
  &nbsp;|&nbsp;
  <a href="https://yadagent.com/yad-invoice-demo-en.mp4">Watch the demo</a>
  &nbsp;|&nbsp;
  <a href="https://www.npmjs.com/package/yadagent">npm</a>
</p>

<p align="center">
  <a href="https://yadagent.com"><img alt="Website: yadagent.com" src="https://img.shields.io/badge/website-yadagent.com-1F4FD1"></a>
  <a href="https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea"><img alt="Chrome Web Store version" src="https://img.shields.io/chrome-web-store/v/dacfhekkemkiikecbjffmbdcohddodea?label=Chrome%20Web%20Store"></a>
  <a href="https://www.npmjs.com/package/yadagent"><img alt="npm version" src="https://img.shields.io/npm/v/yadagent?label=npm"></a>
  <a href="https://github.com/holistis/al-yad/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/holistis/al-yad/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/license-MIT-2EA043"></a>
</p>

<p align="center"><sub><a href="README.nl.md">Nederlandse versie</a></sub></p>

<p align="center">
  <img src="docs/winkelplaatjes/yad-3-klaar-met-resultaat.png" alt="The Yad side panel next to a demo supplier portal. Yad has fetched six invoices from 2026, reports 1,598.65 euro in total and points out the one that is still open." width="880">
</p>
<p align="center"><sub>A demo supplier portal with made-up invoices. Task: fetch all invoices from 2026 and save them to my downloads folder. The panel is shown in Dutch, Yad also speaks English.</sub></p>

## Why people pick Yad

- <b>It works where you already are.</b> Yad uses your real, logged-in browser. No new accounts and no copied logins. Your cookies and sessions stay on your computer.
- <b>It finishes the job.</b> It plans the steps, acts, checks the result and recovers when it gets stuck, with a cap so it never loops forever. A task it has solved before replays from a 7-day cache with no model calls.
- <b>It reads pages lightly.</b> Accessibility-tree snapshots instead of screenshots, so a task needs far fewer tokens. It also understands dropdowns and listboxes, reads open shadow DOM and clicks with real, trusted mouse events.
- <b>Safety lives in code, not in a prompt.</b> Paying, ordering, checking out and deleting are never executed. Irreversible actions ask you first, even in autonomous mode. A scope guard stops it from being steered to another site, and a spend guard caps what a run can cost.
- <b>Free to start.</b> Free model providers, a local Ollama, or your own key. Your API key is encrypted on your device. A paid fallback exists only if you switch it on.
- <b>Open and checkable.</b> MIT licence, releases built in CI, and a benchmark whose tasks and raw results are in this repository.
- <b>Other tools can drive it.</b> [`yad-agent-mcp`](https://www.npmjs.com/package/yad-agent-mcp) is an MCP server that lets Claude Code, Cursor and similar tools use Yad as their browser.

### What it is good at

These are the kinds of tasks in our benchmark.

- Fetching documents from a portal you are logged in to, such as invoices (shown above).
- Researching products on a shop: find, compare and rank.
- Pulling the key content out of long pages.
- Looking up the latest headlines on news sites.

## Get started in three steps

1. <b>Add the extension.</b> Install Yad from the [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). It is free and works in Chrome and Brave.
2. <b>Run the companion.</b> Download the small companion app from [yadagent.com](https://yadagent.com) and run it once, or run `npx yadagent pair`. It connects itself from then on. Windows only for now, see Good to know.
3. <b>Type a task.</b> Open the side panel, say what you want and watch it work.

## Proof, not promises

We measured Yad against browser-use on the same 12 tasks, with free models, one run each, on 29 August 2026.

| | Yad | browser-use |
|---|---|---|
| Fully correct | 11 of 12 | 12 of 12 by our keyword scoring, but one answer was wrong |
| Average steps per task | 1.5 | 3.25 |
| Average time per task | 10.9 s | 21.9 s |

On the one task where the answer was drawn as star icons, Yad said it could not confirm the answer from the page text instead of guessing. browser-use answered with confidence, and it was wrong. This is a small sample scored by us, so read the caveats under [Benchmark](#benchmark) before you quote it. Every run is published in [docs/benchmark](docs/benchmark), including the ones that went wrong on our side.

We also attacked our own code. Our adversarial re-audit in September 2026 found 23 confirmed issues. The five critical and high ones were fixed first and the rest followed. That was our own review, not an independent audit.

### Do not take our word for it

| What you can check | Where |
|---|---|
| The code | This repository, MIT licence |
| The releases | `yadagent` is published from CI with npm provenance, see the [package](https://www.npmjs.com/package/yadagent) |
| The security process | [SECURITY.md](SECURITY.md), plus dependency updates, code scanning and an SBOM in CI |
| The licences of what we depend on | [LICENSES.md](LICENSES.md), checked on every push |
| The benchmark | Task files in `data/`, the scoring script in `scripts/`, and the raw results in [docs/benchmark](docs/benchmark) |

## Good to know

- The companion is Windows only today. macOS and Linux are open tasks, see [CONTRIBUTING.md](CONTRIBUTING.md). `npx yadagent serve` runs on any system in standalone mode, with a headless browser and your own Ollama.
- Chrome and Brave work today. Edge: submitted to Edge Add-ons on 2026-08-26. Firefox and Safari are not built.
- The model you choose sees the page content a task needs. A local Ollama keeps everything on your machine.
- Windows may warn that the companion installer is "not commonly downloaded". It is a small open-source tool without a paid signing certificate. Read the source first if you like.
- Yad is young: version 0.1.x, one maintainer and a small benchmark. We say so instead of hiding it.

## How it fits together

**Yad** ("the hand" in Arabic) is a thin Chrome extension (the Hand) controlled by a locally hosted brain (the Companion). It works inside the user's real, logged-in browser session, learns a task once, and then repeats it deterministically at near-zero cost.

Yad is two separate installs, on purpose. Part A, the extension, from the [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). Part B, the companion, as an npm package: `npx yadagent pair` (native messaging, pairs with Part A, your real logged-in browser) or `npx yadagent serve` (standalone, no extension, headless Chromium, your own Ollama instance). See [packages/companion/npm-package](packages/companion/npm-package) or the [package on npm](https://www.npmjs.com/package/yadagent).

**Second account / second profile, run side by side.** `YAD_INSTANCE=<name> YAD_PORT=<port>` on setup registers a second, fully independent companion (its own native-messaging host, its own port, its own data files), so a second Chrome profile can pair with it without ever touching the first instance's tabs or session. Point the second profile's extension at it under Settings → Advanced. Without those env vars, nothing changes for a single-instance setup.

## Links

- Website, in English and Dutch: [yadagent.com](https://yadagent.com)
- Chrome Web Store: [install Yad](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea)
- npm: [yadagent](https://www.npmjs.com/package/yadagent) and [yad-agent-mcp](https://www.npmjs.com/package/yad-agent-mcp)
- Security writeup: [yadagent.com/yad-security](https://yadagent.com/yad-security)
- Dated build log: [docs/MIJLPALEN.md](docs/MIJLPALEN.md)

<p align="center">Built by <a href="https://github.com/holistis">Abdellah Ouadoudi</a></p>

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

I would genuinely like to know whether Yad is useful to you.

I am working on this continuously: the extension, the companion, both operating modes. If Yad is doing its job for you, a star or a review on the Chrome Web Store tells me that in a way I can actually see, and it is the thing that tells me where to spend the next round of work.

If it broke, that is even more useful than a star. Open an issue with what happened.
