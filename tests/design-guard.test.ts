import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const ROOTS = ["app", "components"];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

const sources = ROOTS.flatMap(files).map((path) => ({ path, text: readFileSync(path, "utf8") }));

const offenders = (re: RegExp) => sources.filter((s) => re.test(s.text)).map((s) => s.path);

describe("design guard (DESIGN.md)", () => {
  test("no emoji", () => {
    expect(offenders(/\p{Extended_Pictographic}/u)).toEqual([]);
  });

  test("no leftover cold or violet palette classes", () => {
    expect(offenders(/\b(zinc|violet|emerald|rose|sky)-\d/)).toEqual([]);
  });

  test("no pure black", () => {
    expect(offenders(/#000\b|#000000\b|(?<!font-)\bblack\b/)).toEqual([]);
  });

  test("no blurred shadows or glass", () => {
    expect(offenders(/\bshadow-(sm|md|lg|xl|2xl)\b|backdrop-blur/)).toEqual([]);
  });
});
