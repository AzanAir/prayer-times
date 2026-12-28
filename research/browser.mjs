// Run after npm run build with esbuild 0.28.1 available on PATH.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import groups from "./country-groups.json" with { type: "json" };
import cities from "./calculator-cities.json" with { type: "json" };
const cli = process.env.ESBUILD || "esbuild";
if (execFileSync(cli, ["--version"], { encoding: "utf8" }).trim() !== "0.28.1")
  throw Error("Use esbuild 0.28.1");
const js = execFileSync(
  cli,
  [
    "dist/index.js",
    "--bundle",
    "--format=iife",
    "--global-name=AzanAir",
    "--platform=browser",
    "--target=es2022",
    "--minify",
  ],
  { encoding: "utf8" },
);
const notice = ["LICENSE", "THIRD_PARTY_NOTICES.md"]
  .map((x) => readFileSync(x, "utf8"))
  .join("\n");
writeFileSync(
  "site/engine.js",
  "/*!\n" +
    notice +
    "\n*/\n" +
    js +
    "\nconst cities = " +
    JSON.stringify(cities) +
    ";\nconst catalogCountryCodes = " + JSON.stringify(groups) +
    ";\n",
);

// Generate links by symbol so adding an API entry cannot shift unrelated links.
const guideFile = "site/libraries.js";
const guide = readFileSync(guideFile, "utf8");
const symbols = {};
for (const name of ["index","methods","ramadan"]) {
  const file = "src/" + name + ".ts";
  readFileSync(file, "utf8").split("\n").forEach((line,i)=>{
    const key = /^(?:export (?:function|const) (\w+)|  (\w+)\?: )/.exec(line);
    if (key) symbols[key[1] || key[2]] ??= file + "#L" + (i+1);
  });
}
const api = guide.split("const entries=[")[1].split('[["locations"')[0];
const links = {};
for (const [,name] of api.matchAll(/^\s*\[\[?["'](\w+)/gm)) {
  if (!symbols[name]) throw Error("No source for "+name);
  links[name] = symbols[name];
}
const line = "  const prayerSources = " + JSON.stringify(links) + ";";
if (!/^  const prayerSources = .*;$/m.test(guide)) throw Error("Missing library source map");
writeFileSync(guideFile, guide.replace(/^  const prayerSources = .*;$/m, line));
