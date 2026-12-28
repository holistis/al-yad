import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BASE_URL = process.env["YAD_COMPANION_URL"] ?? "http://127.0.0.1:3747";

export class CompanionError extends Error {}

/** Where the companion writes its token: what the user set, otherwise the folder each install type uses. */
function tokenFiles(): string[] {
  const file = process.env["YAD_TOKEN_FILE"];
  if (file) return [file];
  const dataDir = process.env["YAD_DATA_DIR"];
  if (dataDir) return [join(dataDir, "companion-token.txt")];
  const local = process.env["LOCALAPPDATA"];
  return [
    ...(local ? [join(local, "YAD", "data")] : []), // Windows app
    join(homedir(), ".yadagent", "native-messaging", "data"), // npx yadagent pair: the host starts in its own folder
    join(homedir(), ".yadagent", "data"),
  ].map((dir) => join(dir, "companion-token.txt"));
}

/** YAD_TOKEN goes first. Token files are only read for a companion on this machine, so the local secret never leaves it. */
function tokens(): string[] {
  const explicit = process.env["YAD_TOKEN"]?.trim();
  if (explicit) return [explicit];
  const { hostname } = new URL(BASE_URL);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) return [];
  return tokenFiles().flatMap((file) => {
    try {
      const token = readFileSync(file, "utf8").trim();
      return token ? [token] : [];
    } catch {
      return [];
    }
  });
}

async function request(path: string, opts: { method: "GET" | "POST"; body?: unknown }): Promise<unknown> {
  const candidates = tokens();
  let res: Response;
  let attempt = 0;
  do {
    const token = candidates[attempt++];
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        method: opts.method,
        headers: {
          ...(opts.body ? { "Content-Type": "application/json" } : {}),
          ...(token ? { "X-Yad-Token": token } : {}),
        },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        redirect: "error", // the token must not follow a redirect elsewhere
      });
    } catch (e) {
      throw new CompanionError(
        `Could not reach the Yad companion at ${BASE_URL}. Is Yad installed and running, with Chrome open and the extension connected? (${(e as Error).message})`,
      );
    }
    // A 401 means nothing was executed, so trying the next install's token is safe.
  } while (res.status === 401 && attempt < candidates.length);
  if (res.status === 401) {
    throw new CompanionError(
      `The Yad companion at ${BASE_URL} refused the request: missing or wrong token. Set YAD_TOKEN, or YAD_TOKEN_FILE to the companion-token.txt of your install. Looked in: ${tokenFiles().join(", ")}`,
    );
  }
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new CompanionError(`Yad companion returned a non-JSON response (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }
  return data;
}

export function status(): Promise<unknown> {
  return request("/status", { method: "GET" });
}

export function navigate(url: string): Promise<unknown> {
  return request("/navigate", { method: "POST", body: { url } });
}

export function capture(): Promise<unknown> {
  return request("/capture", { method: "POST" });
}

export interface GoalOptions {
  url?: string;
  maxSteps?: number;
  autonomy?: "confirm" | "auto";
}

export function runGoal(goal: string, opts: GoalOptions = {}): Promise<unknown> {
  return request("/goal", {
    method: "POST",
    body: { goal, url: opts.url, maxSteps: opts.maxSteps, autonomy: opts.autonomy ?? "auto", sync: true },
  });
}

export function lastResult(): Promise<unknown> {
  return request("/result", { method: "GET" });
}
