# yadagent

Part B of [Yad](https://yadagent.com), the companion (the brain).

Yad is two separate pieces you install separately:

- **Part A, the hand**: the Yad browser extension. Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/dacfhekkemkiikecbjffmbdcohddodea). Also works in Brave.
- **Part B, the brain**: this package. It runs locally on your machine and either pairs with Part A to drive your own real, logged-in browser, or runs on its own as a standalone automation server.

Source and full docs: [github.com/holistis/al-yad](https://github.com/holistis/al-yad)

## Two modes, not one

This package does not try to hide that it has two genuinely different modes behind one CLI. Picking the wrong one for what you actually want is worse than reading one extra paragraph first.

### `npx yadagent pair`

Sets up native messaging so this companion can pair with the Yad Chrome extension (Part A) and drive **your own real, logged-in browser**. Your session, your cookies and your logins stay in your own browser. What does leave your machine is listed below.

Windows only today for the registration step. macOS and Linux support is an open, tracked task in the project's CONTRIBUTING.md, not a silent gap. Running this on another OS still generates the pairing manifest correctly, it just tells you plainly that the registration step is not there yet for your platform, instead of failing confusingly.

You still need to install the extension itself from the Chrome Web Store separately. This command only sets up the local half of the pairing.

The registration points Chrome at this exact copy of the package, wherever `npx` happened to install it. If you run `pair` from a throwaway project and later delete that project, the pairing breaks and needs to be set up again from wherever you keep it. For a pairing that should stick around, install globally first (`npm install -g yadagent`) and run `pair` from there instead of through a one-off `npx`.

#### When a run gets stuck

`pair` mode contains a request for online help with a stuck run, and it is switched on by default. In this version a built-in suggestion is always found first, so in practice the request is not made. If it ever is made, it sends three things to `https://wazir-x402.duckdns.org`: the host name of the site (for example `shop.example.com`), a fixed code for why it got stuck (for example `repeat` or `no-progress`) and the kind of the last action (for example `click`). If the advice that comes back works, the host name and the code are sent once more. This request does not contain page text, the full address or your task.

To switch it off, set the environment variable `YAD_HERSTELBREIN=uit`. On Windows: `setx YAD_HERSTELBREIN uit`, then quit Chrome completely and start it again (sign out and back in if the setting does not take effect).

`serve` mode does not make this request.

### `npx yadagent serve`

Runs a standalone HTTP automation server. No browser extension, no paired session. Headless Chromium via Playwright, your own [Ollama](https://ollama.com) instance for the model. Cross-platform.

Every run starts a fresh, empty browser. Nothing from your real browser profile carries over, no saved logins, no cookies. That is a real tradeoff, not a limitation to work around: if you want your own logged-in session, that is what `pair` is for.

```bash
npx playwright install chromium   # once: downloads the headless browser
ollama pull qwen2.5:7b-instruct   # once: downloads the default model
OLLAMA_BASE_URL=http://localhost:11434 npx yadagent serve
```

Environment variables:

| Variable | Required | Default | What it does |
|---|---|---|---|
| `OLLAMA_BASE_URL` | yes | none | Where your Ollama instance is reachable, with or without `/v1` |
| `OLLAMA_MODEL` | no | `qwen2.5:7b-instruct` | Which model to use |
| `YAD_PORT` | no | `3747` | Port to listen on |
| `YAD_HOST` | no | `127.0.0.1` | Interface to bind to. Set this explicitly (e.g. `0.0.0.0`) to reach the server from another machine. Non-local requests then still require `YAD_EXTERNAL_MODE=1` plus a valid `X-API-Key` from `YAD_API_KEYS` — set only `YAD_HOST`, without those, and remote requests keep getting a 403. |

Endpoints once running: `GET /status`, `POST /goal` (body: `{ goal, url?, domains?, maxSteps?, sync? }`).

Everything except `GET /status` needs the header `X-Yad-Token`. The server writes the token to `companion-token.txt` in its data folder on first start (`YAD_DATA_DIR`, or `data/` under the folder you start it from), so only something that can read that file can give it a task:

```bash
curl -X POST http://127.0.0.1:3747/goal -H "X-Yad-Token: $(cat data/companion-token.txt)" \
  -d '{"goal":"Read the page title","url":"https://example.com"}'
```

Versions before 0.1.3 did not have this check. Upgrade if you run `serve`.

Built-in guardrails, always on regardless of configuration: a hard concurrency limit, goal text sanitization, a scope guard that blocks actions outside domains you allow, a hard deny-list on payment and checkout paths, a 10 MB request-body cap, and a Host-header check against DNS-rebinding attempts.

## What this package will never do

No cloud copy of your browser session. Apart from visiting the sites you give it, data leaves your machine through the model calls you already configured (your own Ollama instance, or in `pair` mode, whatever the extension is set to use). The only other request this package can make by itself is the one described under "When a run gets stuck", which you can switch off. Read the security writeup at [yadagent.com](https://yadagent.com) for the fuller picture, including the project's own red-team testing results, published rather than just claimed.

MIT licensed.
