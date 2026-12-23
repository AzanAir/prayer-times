// After npm run build, regenerate the individual profile entry points.
import { writeFileSync } from "node:fs";
import { methods } from "../dist/index.js";
function page(path, section, title, method = "") {
  const root = path.includes("/") ? "../" : "";
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · AzanAir</title>
  <meta name="description" content="Explore prayer time calculations, solar angles and local times with AzanAir’s offline TypeScript library.">
  <link rel="icon" href="${root}favicon.svg">
  <link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
  <link rel="stylesheet" href="${root}style.css">
  <script defer src="${root}navigation.js"></script>
  ${section === "diyanet" ? "" : `<script defer src="${root}examples.js"></script>`}
  <script defer src="${root}pages.js"></script>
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
page("index.html", "home", "Prayer Times");
page("methods/index.html", "methods", "Calculation methods");
page("diyanet/index.html", "diyanet", "Diyanet");
for (const method of methods)
  page(
    "methods/" + method + ".html",
    "methods",
    method + " prayer times",
    method,
  );
