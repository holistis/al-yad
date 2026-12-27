// Draait de echte, gebouwde dist/main.js tegen een nagemaakte main-server.ts die vastlegt
// wat er binnenkomt. Vereist `pnpm --filter @yad/dashboard build`.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, request as httpRequest, type Server } from "node:http";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";
import { isAllowedHost, readCompanionToken } from "./guard.js";

const ENTRY = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "main.js");
const TOKEN = "a".repeat(64);
const goalCalls: Array<string | undefined> = [];

let companion: Server;
let proc: ChildProcess;
let dataDir: string;
let port: number;

const listen = (s: Server): Promise<number> =>
  new Promise((r) => s.listen(0, "127.0.0.1", () => r((s.address() as AddressInfo).port)));

/** fetch() mag de Host-header niet vervalsen, node:http wel. */
function call(method: string, path: string, host: string, body?: unknown): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      { host: "127.0.0.1", port, path, method, headers: { Host: host, "Content-Type": "application/json" } },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += String(c)));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: data }));
      },
    );
    req.on("error", reject);
    req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

beforeAll(async () => {
  dataDir = mkdtempSync(join(tmpdir(), "yad-dashboard-test-"));
  writeFileSync(join(dataDir, "companion-token.txt"), TOKEN);

  companion = createServer((req, res) => {
    const got = req.headers["x-yad-token"];
    goalCalls.push(Array.isArray(got) ? got[0] : got);
    const ok = got === TOKEN;
    req.resume();
    req.on("end", () => {
      res.writeHead(ok ? 200 : 401, { "Content-Type": "application/json" });
      res.end(JSON.stringify(ok ? { ok: true, status: "done", steps: 1 } : { ok: false, detail: "geen token" }));
    });
  });
  const companionPort = await listen(companion);

  const probe = createServer();
  port = await listen(probe);
  await new Promise((r) => probe.close(r));

  const env = { ...process.env, DASHBOARD_PORT: String(port), YAD_SERVER_URL: `http://127.0.0.1:${companionPort}`, YAD_DATA_DIR: dataDir };
  delete env["YAD_TOKEN"];
  delete env["YAD_TOKEN_FILE"];
  delete env["DASHBOARD_HOST"];
  proc = spawn(process.execPath, [ENTRY], { env, stdio: "pipe" });

  for (let i = 0; i < 150; i++) {
    try {
      if ((await call("GET", "/status", `127.0.0.1:${port}`)).status === 200) return;
    } catch {
      /* nog niet op */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("dashboard kwam niet online");
}, 45_000);

afterAll(async () => {
  proc?.kill();
  companion?.closeAllConnections();
  await new Promise((r) => companion?.close(r));
  rmSync(dataDir, { recursive: true, force: true });
});

describe("dashboard -> main-server", () => {
  it("stuurt het companion-token mee, zodat een taak niet op 401 strandt", async () => {
    const made = await call("POST", "/jobs", `127.0.0.1:${port}`, { goal: "open the page", url: "https://example.com" });
    expect(made.status).toBe(201);
    const { id } = JSON.parse(made.body) as { id: string };

    let status = "";
    for (let i = 0; i < 100 && status !== "done" && status !== "error"; i++) {
      await new Promise((r) => setTimeout(r, 100));
      status = (JSON.parse((await call("GET", `/jobs/${id}`, `localhost:${port}`)).body) as { job: { status: string } }).job.status;
    }
    expect(goalCalls.at(-1)).toBe(TOKEN);
    expect(status).toBe("done");
  }, 20_000);

  it("weigert een vreemde Host-header (DNS-rebinding), voor lezen en voor starten", async () => {
    const before = goalCalls.length;
    const read = await call("GET", "/jobs", `evil.example.com:${port}`);
    const write = await call("POST", "/jobs", `evil.example.com:${port}`, { goal: "open the page", url: "https://example.com" });
    expect(read.status).toBe(403);
    expect(write.status).toBe(403);
    await new Promise((r) => setTimeout(r, 300));
    expect(goalCalls.length).toBe(before);
  });
});

describe("guard", () => {
  it("laat alleen de eigen namen en het ingestelde bindadres toe", () => {
    expect(isAllowedHost("localhost:3760", 3760, "127.0.0.1")).toBe(true);
    expect(isAllowedHost("[::1]:3760", 3760, "::1")).toBe(true);
    expect(isAllowedHost("100.64.0.5:3760", 3760, "100.64.0.5")).toBe(true);
    expect(isAllowedHost("100.64.0.5:3760", 3760, "0.0.0.0")).toBe(false);
    expect(isAllowedHost("127.0.0.1.evil.example.com:3760", 3760, "127.0.0.1")).toBe(false);
    expect(isAllowedHost("localhost:9999", 3760, "127.0.0.1")).toBe(false);
    expect(isAllowedHost(undefined, 3760, "127.0.0.1")).toBe(false);
  });

  it("geeft het tokenbestand nooit aan een server op een ander adres", () => {
    const file = join(dataDir, "companion-token.txt");
    expect(readCompanionToken("http://localhost:3747", {}, [file])).toBe(TOKEN);
    expect(readCompanionToken("http://203.0.113.7:3747", {}, [file])).toBeNull();
    expect(readCompanionToken("http://localhost.evil.example.com", {}, [file])).toBeNull();
    expect(readCompanionToken("http://203.0.113.7:3747", { YAD_TOKEN: "explicit" }, [file])).toBe("explicit");
  });
});
