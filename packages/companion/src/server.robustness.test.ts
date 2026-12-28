// Eén raar verzoek mag een server niet omver duwen, en de concurrency-grens moet ook
// gelden voor verzoeken die tegelijk binnenkomen. Draait de echte gebouwde dist-servers
// (vereist `pnpm build`). Er start geen browser: het CDP-adres is bewust onbereikbaar.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, request as httpRequest, type ClientRequest } from "node:http";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const dir = mkdtempSync(join(tmpdir(), "yad-robustness-test-"));
const procs: ChildProcess[] = [];

async function freePort(): Promise<number> {
  const probe = createServer();
  const port = await new Promise<number>((r) => probe.listen(0, "127.0.0.1", () => r((probe.address() as AddressInfo).port)));
  await new Promise((r) => probe.close(r));
  return port;
}

async function start(entry: string, env: Record<string, string>, ready: () => Promise<boolean>): Promise<ChildProcess> {
  const proc = spawn(process.execPath, [join(DIST, entry)], { cwd: dir, env: { ...process.env, ...env }, stdio: "pipe" });
  procs.push(proc);
  for (let i = 0; i < 150; i++) {
    if (await ready().catch(() => false)) return proc;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${entry} kwam niet online`);
}

/** Open een POST en houd de body nog vast. */
function openPost(port: number, path: string, headers: Record<string, string>): { req: ClientRequest; status: Promise<number> } {
  const req = httpRequest({ host: "127.0.0.1", port, path, method: "POST", headers });
  const status = new Promise<number>((resolve) => {
    req.on("response", (res) => {
      res.resume();
      res.on("end", () => resolve(res.statusCode ?? 0));
    });
    req.on("error", () => resolve(0)); // 0 = verbinding verbroken, de server is weg
  });
  return { req, status };
}

afterAll(async () => {
  await Promise.all(
    procs.map((p) => (p.exitCode !== null ? undefined : new Promise((r) => (p.once("exit", r), p.kill())))),
  );
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    // Windows geeft de map soms pas later vrij; een tijdelijke map achterlaten mag.
  }
});

describe("main-server.ts", () => {
  let port: number;
  let headers: Record<string, string>;
  let proc: ChildProcess;

  beforeAll(async () => {
    port = await freePort();
    proc = await start(
      "main-server.js",
      // Poort 9: connectOverCDP faalt, dus een geaccepteerde taak opent geen browser.
      { YAD_PORT: String(port), YAD_HOST: "127.0.0.1", YAD_DATA_DIR: dir, YAD_CDP_ENDPOINT: "http://127.0.0.1:9" },
      async () => (await fetch(`http://127.0.0.1:${port}/status`)).ok,
    );
    headers = { "X-Yad-Token": readFileSync(join(dir, "companion-token.txt"), "utf8").trim() };
  }, 45_000);

  it("antwoordt 400 op de body `null` en blijft draaien", async () => {
    const { req, status } = openPost(port, "/goal", headers);
    req.end("null");
    expect(await status).toBe(400);
    expect(proc.exitCode).toBeNull();
    expect((await fetch(`http://127.0.0.1:${port}/status`)).status).toBe(200);
  });

  it("laat niet meer dan 10 gelijktijdige runs toe, ook als alle bodies tegelijk aankomen", async () => {
    const body = JSON.stringify({ goal: "open the page", url: "https://example.com" });
    const posts = Array.from({ length: 12 }, () => openPost(port, "/goal", headers));
    for (const p of posts) p.req.write(body.slice(0, 10));
    await new Promise((r) => setTimeout(r, 1000)); // alle twaalf voorbij de eerste controle
    for (const p of posts) p.req.end(body.slice(10));
    const statuses = await Promise.all(posts.map((p) => p.status));
    expect(statuses.filter((s) => s === 429)).toHaveLength(2);
  }, 120_000);
});

describe("server-playwright.ts", () => {
  it("antwoordt 400 op de body `null` en blijft draaien", async () => {
    const port = await freePort();
    const headers = { "X-API-Key": "test-key-123" };
    const proc = await start(
      "server-playwright.js",
      {
        YAD_SERVER_PORT: String(port),
        YAD_SERVER_HOST: "127.0.0.1",
        YAD_EXTERNAL_MODE: "1",
        YAD_API_KEYS: "test-key-123",
        YAD_EXTERNAL_AUDIT_PATH: join(dir, "audit.jsonl"),
        OLLAMA_BASE_URL: "http://127.0.0.1:9",
      },
      async () => (await fetch(`http://127.0.0.1:${port}/status`, { headers })).ok,
    );
    const { req, status } = openPost(port, "/goal", headers);
    req.end("null");
    expect(await status).toBe(400);
    expect(proc.exitCode).toBeNull();
  }, 60_000);
});
