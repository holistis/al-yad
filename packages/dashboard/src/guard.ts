// Twee poorten voor het dashboard, los van main.ts zodat ze zonder server te testen zijn.

import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Alleen verzoeken die het dashboard onder zijn eigen adres aanspreken. Zonder dit kon een
 * webpagina via DNS-rebinding (eigen domein dat naar 127.0.0.1 wijst) de takenlijst lezen en
 * nieuwe browsertaken starten. Zelfde regel als main-server.ts en http-api.ts.
 */
export function isAllowedHost(hostHeader: string | undefined, port: number, bindHost: string): boolean {
  if (!hostHeader) return false;
  const names = ["localhost", "127.0.0.1", "[::1]"];
  if (bindHost !== "0.0.0.0" && bindHost !== "::") names.push(bindHost.includes(":") ? `[${bindHost}]` : bindHost);
  const host = hostHeader.toLowerCase();
  return names.some((n) => host === `${n}:${port}` || (port === 80 && host === n));
}

function isLoopbackUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  } catch {
    return false;
  }
}

/**
 * main-server.ts eist sinds 2026-09-15 de header X-Yad-Token. YAD_TOKEN gaat voor. Het
 * tokenbestand wordt alleen gelezen als de server op deze machine draait: het lokale geheim
 * mag nooit naar een ander adres.
 */
export function readCompanionToken(
  serverUrl: string,
  env: Record<string, string | undefined>,
  candidates: string[],
): string | null {
  const explicit = env["YAD_TOKEN"]?.trim();
  if (explicit) return explicit;
  if (!isLoopbackUrl(serverUrl)) return null;
  const files = env["YAD_TOKEN_FILE"]
    ? [env["YAD_TOKEN_FILE"]]
    : env["YAD_DATA_DIR"]
      ? [join(env["YAD_DATA_DIR"], "companion-token.txt")]
      : candidates;
  for (const file of files) {
    try {
      const token = readFileSync(file, "utf8").trim();
      if (token) return token;
    } catch {
      /* bestand bestaat (nog) niet, volgende proberen */
    }
  }
  return null;
}
