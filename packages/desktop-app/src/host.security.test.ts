// Draait de echte, gebouwde dist/main.js. Vereist `pnpm build`. Er start geen browser:
// elk verzoek hier wordt afgewezen of leest alleen de status.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, request as httpRequest, type Server } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";

const ENTRY = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "main.js");
let proc: ChildProcess;
let port: number;

/** fetch() mag de Host-header niet vervalsen, node:http wel. */
function call(method: string, path: string, host: string, body = ""): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      { host: "127.0.0.1", port, path, method, headers: { Host: host, "Content-Type": "application/json" } },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode ?? 0));
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

beforeAll(async () => {
  const probe: Server = createServer();
  port = await new Promise((r) => probe.listen(0, "127.0.0.1", () => r((probe.address() as AddressInfo).port)));
  await new Promise((r) => probe.close(r));

  const env = { ...process.env, YAD_DESKTOP_PORT: String(port) };
  delete env["YAD_DESKTOP_HOST"];
  proc = spawn(process.execPath, [ENTRY], { env, stdio: "pipe" });

  for (let i = 0; i < 150; i++) {
    try {
      if ((await call("GET", "/run/status", `127.0.0.1:${port}`)) === 200) return;
    } catch {
      /* nog niet op */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("desktop-app kwam niet online");
}, 45_000);

afterAll(() => {
  proc?.kill();
});

describe("desktop-app Host-controle", () => {
  it("bedient het eigen adres", async () => {
    expect(await call("GET", "/run/status", `localhost:${port}`)).toBe(200);
    // Ongeldige body: komt voorbij de Host-controle en strandt op de invoercontrole.
    expect(await call("POST", "/run", `127.0.0.1:${port}`, "{")).toBe(400);
  });

  it("weigert een vreemde Host-header (DNS-rebinding), voor lezen en voor starten", async () => {
    expect(await call("GET", "/run/status", `evil.example.com:${port}`)).toBe(403);
    expect(await call("POST", "/run", `evil.example.com:${port}`, "{")).toBe(403);
  });
});
