import { describe, it, expect } from "vitest";
import { buildPool, buildCheapPool, buildExternalOllamaPool, ollamaBaseUrl } from "./pool.js";

/** Elk adres waar een Ollama-provider naartoe belt, over alle pools (ook de lokale stand). */
const adressen = (env: Record<string, string>): string[] =>
  [
    ...buildPool(env),
    ...buildCheapPool(env),
    ...buildExternalOllamaPool(env),
    ...buildPool({ ...env, YAD_LOKAAL: "1" }),
  ]
    .filter((p) => p.name.startsWith("ollama"))
    .map((p) => (p as unknown as { baseUrl: string }).baseUrl);

describe("OLLAMA_BASE_URL", () => {
  it("krijgt /v1 erachter als dat ontbreekt, in elke pool", () => {
    for (const staart of ["", "/", "/v1", "/v1/"]) {
      const gezien = adressen({ OLLAMA_BASE_URL: `http://localhost:11434${staart}` });
      expect(gezien).toHaveLength(5);
      expect([...new Set(gezien)]).toEqual(["http://localhost:11434/v1"]);
    }
  });

  it("laat een adres met een versiestuk staan en vult een los pad aan", () => {
    expect(ollamaBaseUrl({ OLLAMA_BASE_URL: "https://host/v1beta/openai" })).toBe("https://host/v1beta/openai");
    expect(ollamaBaseUrl({ OLLAMA_BASE_URL: "https://host/ollama" })).toBe("https://host/ollama/v1");
    expect(ollamaBaseUrl({})).toBe("http://localhost:11434/v1");
  });
});
