// Het gepubliceerde pakket hoort de licentietekst zelf mee te dragen, gelijk aan die van de repo.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("pakket", () => {
  it("draagt dezelfde LICENSE als de repo", () => {
    expect(readFileSync(join(PACKAGE, "LICENSE"), "utf8")).toBe(readFileSync(join(PACKAGE, "..", "..", "LICENSE"), "utf8"));
  });
});
