// De bedieningspagina van server-playwright toont eerdere opdrachten met hun samenvatting. Die
// samenvatting komt van een model dat vreemde webpagina's las, dus mag nooit als HTML draaien:
// op deze pagina staat de API-sleutel. Draait de gebouwde dist-server (vereist `pnpm build`).

import { describe, it, expect, afterAll } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";
import { chromium, type Browser } from "playwright";

const SERVER = join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "server-playwright.js");
const dir = mkdtempSync(join(tmpdir(), "yad-ui-test-"));
let proc: ChildProcess | undefined;
let browser: Browser | undefined;

afterAll(async () => {
  await browser?.close();
  if (proc && proc.exitCode === null) await new Promise((r) => (proc!.once("exit", r), proc!.kill()));
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    // Windows geeft de map soms pas later vrij; een tijdelijke map achterlaten mag.
  }
});

describe("server-playwright.ts bedieningspagina", () => {
  it("toont eerdere opdrachten als tekst, niet als HTML", async () => {
    const probe = createServer();
    const port = await new Promise<number>((r) => probe.listen(0, "127.0.0.1", () => r((probe.address() as AddressInfo).port)));
    await new Promise((r) => probe.close(r));
    proc = spawn(process.execPath, [SERVER], {
      cwd: dir,
      env: { ...process.env, YAD_SERVER_PORT: String(port), YAD_SERVER_HOST: "127.0.0.1", YAD_API_KEYS: "test-key-123", YAD_EXTERNAL_AUDIT_PATH: join(dir, "audit.jsonl") },
      stdio: "ignore",
    });
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 150; i++) {
      if (await fetch(`${base}/status`, { headers: { "X-API-Key": "test-key-123" } }).then((r) => r.ok, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }

    const goal = `zoek "iets" <img src=x> 'en meer'`;
    const summary = `<img src=x onerror="window.__geraakt=1">gevonden`;
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(`${base}/?key=test-key-123`);
    await page.evaluate((entry) => sessionStorage.setItem("yad-hist", JSON.stringify([entry])), { goal, summary, ts: "12:00" });
    await page.reload();

    expect(await page.locator("#history-list img").count()).toBe(0);
    expect(await page.locator(".hist-result").textContent()).toBe(summary);
    await page.locator(".hist-item").click();
    expect(await page.locator("#goal").inputValue()).toBe(goal);
  }, 240_000);
});
