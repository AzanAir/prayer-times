// Shared by the documentation and explorer pages. No network calls.
let tr = language;
const t = (en, turkish) => tr ? turkish : en;
const byId = id => document.getElementById(id);
const main = document.querySelector("main");
const eventKeys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const eventLabels = () => t(["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"],["Sabah","Güneş","Öğle","İkindi","Akşam","Yatsı"]);
const urlFor = file => root + file + "?lang=" + t("en","tr");
const fmt = n => n.toLocaleString(t("en-US","tr-TR"),{maximumFractionDigits:2});
const heading = (tag,title,body) => `<section class="intro"><small>${tag}</small><h1>${title}</h1><p>${body}</p></section>`;
function mount(render) {
  function show() {
    navigation(tr);
    render();
    document.title = main.querySelector("h1").textContent + " · AzanAir";
  }
  byId("lang").onclick = () => { tr = !tr; show(); };
  show();
}
function picker(current,select) {
  const box=byId("search"), results=byId("matches");
  const fold=s=>s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ı","i");
  const index=atlas.points.map(p=>[fold(p[1]+" "+p[0]+" "+p[2]+" "+p[5]+" "+(atlas.names[p[0]]??"")),p]);
  box.placeholder=t("City, country code or ID","Şehir, ülke kodu veya kimlik");
  box.value=current[1].split(" · ")[0];
  box.onfocus=()=>box.select();
  box.oninput=()=>{
    results.replaceChildren();
    const q=fold(box.value.trim());
    if(!q) return;
    const list=index.filter(([key])=>key.includes(q)).sort(([a],[b])=>a.indexOf(q)-b.indexOf(q)).slice(0,8);
    if(!list.length)results.textContent=t("No matches","Sonuç bulunamadı");
    for(const [,p] of list) {
      const button=document.createElement("button");
      button.type="button"; button.textContent=p[1]+" · "+p[0];
      button.onclick=()=>{box.value=p[1].split(" · ")[0];results.replaceChildren();select(p);};
      results.append(button);
    }
  };
  box.onkeydown=e=>{
    if(e.key==="Enter") results.querySelector("button")?.click();
    if(e.key==="Escape") results.replaceChildren();
  };
}
const searchField=()=>`<div class="finder"><label for="search">${t("Location","Konum")}</label><input id="search" type="search" autocomplete="off"><div id="matches"></div></div>`;
