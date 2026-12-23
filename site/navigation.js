const root = document.body.dataset.root;
const section = document.body.dataset.section;
const language = (
  new URLSearchParams(location.search).get("lang") || navigator.language
).startsWith("tr");
const repo = "https://github.com/AzanAir/prayer-times";
document.querySelector("header").innerHTML = `<nav>
<a class="brand" href="${root}index.html"><img src="${root}favicon.svg" width="36" height="36" alt="">AzanAir</a>
<div class="links"></div><button id="lang" type="button"></button></nav>`;
function navigation(turkish) {
  const lang = turkish ? "tr" : "en";
  document.documentElement.lang = lang;
  const nav = document.querySelector("nav");
  nav.querySelector(".brand").href = root + "index.html?lang=" + lang;
  nav.querySelector(".links").innerHTML = [
    ["calculator", "calculator.html", "Calculator", "Hesapla"],
    ["guide", "guide.html", "Guide", "Rehber"],
    ["methods", "methods/index.html", "Methods", "Yöntemler"],
    ["diyanet", "diyanet/index.html", "Diyanet", "Diyanet"],
  ]
    .map(
      ([id, path, en, tr]) =>
        `<a ${id === section ? 'aria-current="page"' : ""} href="${root}${path}?lang=${lang}">${turkish ? tr : en}</a>`,
    )
    .join("");
  nav.querySelector("button").textContent = turkish ? "English" : "Türkçe";
  if (
    location.protocol !== "file:" &&
    new URLSearchParams(location.search).get("lang") !== lang &&
    (turkish !== language || location.search.includes("lang="))
  ) {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }
}
