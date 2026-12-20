// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { afterAll, describe, expect, it } from "vitest";

const outDir = mkdtempSync(join(tmpdir(), "sarwa-build-"));
afterAll(() => rmSync(outDir, { recursive: true, force: true }));

describe("production build", () => {
  it("ships no Reticle SDK", async () => {
    await build({ root: fileURLToPath(new URL("..", import.meta.url)), logLevel: "silent", mode: "production", build: { outDir, emptyOutDir: true } });

    const files = readdirSync(outDir, { recursive: true, encoding: "utf8" }).filter((f) => /\.(js|html)$/.test(f));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(readFileSync(join(outDir, file), "utf8").toLowerCase(), file).not.toContain("reticle");
    }
  }, 60_000);
});
