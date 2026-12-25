import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

// Match the checked-in site and the checks run on GitHub before publishing.
execFileSync("npm", ["run", "check"], { stdio: "inherit" });
execFileSync("git", ["diff", "--exit-code", "HEAD", "--", "site"], { stdio: "inherit" });
const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
writeFileSync("site/version.json", JSON.stringify({ commit }) + "\n");
