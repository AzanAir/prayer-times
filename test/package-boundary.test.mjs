import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import cities from "../research/cities.json" with { type: "json" };

test("npm files exclude research identifiers and provider-specific location links", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  assert.deepEqual(pkg.files, ["dist", "THIRD_PARTY_NOTICES.md", "docs", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md", "README.tr.md"]);
  const inputs = ["CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md", "README.tr.md", "README.md", "LICENSE", "package.json", "THIRD_PARTY_NOTICES.md"];
  for (const dir of ["docs", "dist"]) {
    for (const entry of readdirSync(resolve(root, dir), { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) inputs.push(resolve(entry.parentPath, entry.name));
    }
  }
  const ids = new RegExp("(?<![\\w.])(?:" + cities.map(c => c.id).join("|") + ")(?![\\w.])");
  for (const file of inputs) {
    const source = readFileSync(resolve(root, file), "utf8");
    assert.doesNotMatch(source, ids, file);
    assert.doesNotMatch(source, /namazvakitleri\.diyanet\.gov\.tr\/[^\s]*\/\d+\b/i, file);
    assert.doesNotMatch(source, /\b(?:districtId|district_id|id)\b["']?\s*[:=]\s*["']?\d+\b/i, file);
  }
});
