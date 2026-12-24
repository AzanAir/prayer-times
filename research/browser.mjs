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
