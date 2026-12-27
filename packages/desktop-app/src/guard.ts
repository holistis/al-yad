/**
 * Alleen verzoeken die de app onder zijn eigen adres aanspreken. Zonder dit kon een webpagina
 * via DNS-rebinding (eigen domein dat naar 127.0.0.1 wijst) een browsertaak starten. Zelfde
 * regel als packages/dashboard/src/guard.ts en main-server.ts.
 */
export function isAllowedHost(hostHeader: string | undefined, port: number, bindHost: string): boolean {
  if (!hostHeader) return false;
  const names = ["localhost", "127.0.0.1", "[::1]"];
  if (bindHost !== "0.0.0.0" && bindHost !== "::") names.push(bindHost.includes(":") ? `[${bindHost}]` : bindHost);
  const host = hostHeader.toLowerCase();
  return names.some((n) => host === `${n}:${port}` || (port === 80 && host === n));
}
