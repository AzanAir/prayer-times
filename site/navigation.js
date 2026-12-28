const root = document.body.dataset.root;
const section = document.body.dataset.section;
const language = (
  new URLSearchParams(location.search).get("lang") || navigator.language
).startsWith("tr");
const repo = "https://github.com/AzanAir/prayer-times";
document.querySelector("header").innerHTML = `<nav>
<a class="brand" href="${root}index.html"><img src="${root}favicon.svg" width="36" height="36" alt="">AzanAir</a>
<div id="navlinks" class="links"></div><button id="lang" type="button"></button><button type="button" id="menu" aria-controls="navlinks" aria-expanded="false"></button></nav>`;
function navigation(turkish) {
  const lang = turkish ? "tr" : "en";
  document.documentElement.lang = lang;
  const nav = document.querySelector("nav");
  nav.querySelector(".brand").href = root + "index.html?lang=" + lang;
  const menu = nav.querySelector("#menu");
  menu.textContent = turkish ? "Menü ☰" : "Menu ☰";
  menu.onclick = () => {
    const open = nav.classList.toggle("expanded");
    menu.setAttribute("aria-expanded",String(open));
  };
  nav.onkeydown = e => {
    if(e.key==="Escape" && nav.classList.contains("expanded")) { menu.click(); menu.focus(); }
  };
  const path = file => root + file + "?lang=" + lang;
  const footer = document.querySelector("footer");
  if (footer) footer.innerHTML = `<strong>AzanAir</strong> · <a href="${path("libraries.html")}">API</a> · <a href="${path("accuracy.html")}">${turkish?"Takvim karşılaştırmaları":"Calendar comparisons"}</a> · <a href="${path("status.html")}">${turkish?"Sürüm geçmişi":"Changelog"}</a> · <a href="https://github.com/AzanAir">GitHub ↗</a>`;
  const activeSection = section === "catalog" ? "libraries" : ["diyanet", "chart"].includes(section) ? "methods" : section;
  nav.querySelector(".links").innerHTML = [
    ["libraries","libraries.html","Libraries","Kütüphaneler"],
    ["map","map.html","Map","Harita"],
    ["calculator", "calculator.html", "Calculator", "Hesapla"],
    ["compare","compare.html","Compare","Karşılaştır"],
    ["guide", "guide.html", "Guide", "Rehber"],
    ["research","research.html","Research","Araştırma"],
    ["methods", "methods/index.html", "Methods", "Yöntemler"],
  ]
    .map(
      ([id, path, en, tr]) =>
        `<a ${id === activeSection ? 'aria-current="page"' : ""} href="${root}${path}?lang=${lang}">${turkish ? tr : en}</a>`,
    )
    .join("");
  nav.querySelector("#lang").textContent = turkish ? "English" : "Türkçe";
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
