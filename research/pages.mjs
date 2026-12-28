// After npm run build, regenerate the individual profile entry points.
import { writeFileSync } from "node:fs";
import "./rules.mjs";
import { methods } from "../dist/index.js";
function page(path, section, title, method = "", assets) {
  const root = path.includes("/") ? "../" : "";
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · AzanAir</title>
  <meta name="description" content="Explore AzanAir’s offline prayer time calculator and location catalog.">
  <link rel="icon" href="${root}favicon.svg">
  <link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
  <link rel="stylesheet" href="${root}style.css">
  <script defer src="${root}navigation.js"></script>
  ${assets ? [...assets,"portal",section].map(file=>`<script defer src="${root}${file}.js"></script>`).join("\n  ") : section === "diyanet" ? `<script defer src="${root}annual.js"></script>
  <script defer src="${root}world.js"></script>
  <script defer src="${root}rules.js"></script>` : `<script defer src="${root}examples.js"></script>`}
  ${assets ? "" : `<script defer src="${root}pages.js"></script>`}
</head>
<body data-section="${section}" data-root="${root}" data-method="${method}">
  <header></header>
  <main><noscript>Enable JavaScript to explore the guide. <a href="https://github.com/AzanAir/prayer-times">GitHub</a></noscript></main>
  <footer>AzanAir &nbsp; / &nbsp; <a href="https://github.com/AzanAir/prayer-times">@azanair/prayer-times</a> &nbsp; · &nbsp; MIT</footer>
</body>
</html>
`;
  writeFileSync(
    new URL("../site/" + path, import.meta.url),
    html.replace(/^ +$/gm, ""),
  );
}
page("index.html", "home", "Open source documentation");
page("libraries.html","libraries","Libraries and API","",[]);
page("map.html","map","Location atlas","",["atlas"]);
page("compare.html","compare","Compare methods","",["engine","atlas"]);
page("catalog.html","catalog","Location catalog review","",["catalog-data"]);
page("diyanet/chart.html","chart","Monthly differences by city","",["months"]);
page("status.html","status","Changelog","",[]);
page("methods/index.html", "methods", "Calculation methods");
page("diyanet/index.html", "diyanet", "Diyanet");
for (const method of methods)
  page(
    "methods/" + method + ".html",
    "methods",
    method + " prayer times",
    method,
  );
page("research.html","research","Research · Prayer time comparisons","",["research-data"]);
page("accuracy.html","accuracy","Calendar comparisons for 22 methods","",["coverage","annual","supplement","world"]);
await import("./metadata.mjs");
