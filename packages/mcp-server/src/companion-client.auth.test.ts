// De companion eist sinds 15 september 2026 de header X-Yad-Token op alles behalve GET /status.
// Deze proef draait tegen een nep-companion met dezelfde regel.
import { describe, it, expect, afterAll, beforeAll, vi } from "vitest";
import { createServer, type Server } from "node:http";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TOKEN = "a".repeat(64);
const seen: Array<string | undefined> = [];
let server: Server;
let url: string;
let home: string;

beforeAll(async () => {
  server = createServer((req, res) => {
    const token = req.headers["x-yad-token"] as string | undefined;
    seen.push(token);
    res.writeHead(token === TOKEN ? 200 : 401, { "Content-Type": "application/json" });
    res.end(JSON.stringify(token === TOKEN ? { ok: true } : { ok: false, detail: "Ongeldig of ontbrekend token." }));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

  // Een thuismap zoals na "npx yadagent pair": het token staat naast de native-messaging launcher.
  home = mkdtempSync(join(tmpdir(), "yad-mcp-home-"));
  mkdirSync(join(home, ".yadagent", "native-messaging", "data"), { recursive: true });
  writeFileSync(join(home, ".yadagent", "native-messaging", "data", "companion-token.txt"), `${TOKEN}\n`);
  // Een verouderde Windows-installatie met een ander token mag niet in de weg zitten.
  mkdirSync(join(home, "local", "YAD", "data"), { recursive: true });
  writeFileSync(join(home, "local", "YAD", "data", "companion-token.txt"), "b".repeat(64));
});

afterAll(() => {
  server.close();
  rmSync(home, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

async function client(env: Record<string, string>) {
  vi.unstubAllEnvs();
  for (const [k, v] of Object.entries({ YAD_TOKEN: "", YAD_TOKEN_FILE: "", YAD_DATA_DIR: "", ...env })) vi.stubEnv(k, v);
  vi.resetModules();
  return import("./companion-client.js");
}

describe("companion-client en het token", () => {
  const thuis = () => ({ YAD_COMPANION_URL: url, HOME: home, USERPROFILE: home, LOCALAPPDATA: join(home, "local") });

  it("vindt zelf het tokenbestand van een npm-installatie, ook naast een oud bestand", async () => {
    const c = await client(thuis());
    await expect(c.capture()).resolves.toEqual({ ok: true });
  });

  it("YAD_TOKEN gaat voor", async () => {
    const c = await client({ ...thuis(), YAD_TOKEN: TOKEN, HOME: join(home, "leeg"), USERPROFILE: join(home, "leeg") });
    await expect(c.lastResult()).resolves.toEqual({ ok: true });
  });

  it("zegt waar het gezocht heeft als geen token past", async () => {
    const c = await client({ ...thuis(), YAD_TOKEN_FILE: join(home, "bestaat-niet.txt") });
    await expect(c.navigate("https://example.com")).rejects.toThrow(/YAD_TOKEN_FILE.*bestaat-niet/s);
  });

  it("leest geen tokenbestand voor een companion op een andere machine", async () => {
    const elders = vi.fn().mockResolvedValue({ status: 401, text: async () => "{}" });
    vi.stubGlobal("fetch", elders);
    const c = await client({ ...thuis(), YAD_COMPANION_URL: "http://192.0.2.10:3747" });
    await expect(c.capture()).rejects.toThrow(/token/);
    expect(elders).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(elders.mock.calls[0])).not.toContain(TOKEN);
    vi.unstubAllGlobals();
  });
});
