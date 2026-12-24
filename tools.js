// Set the palette before the first paint. Offline files can deny storage.
(() => {
  const page = document.documentElement;
  const key = "azanair-docs-theme";
  let theme = "system";
  try { theme = localStorage.getItem(key) || theme; } catch {}
  const modes = ["system","dark","light"];
  if (!modes.includes(theme)) theme = "system";
  const media = matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    page.dataset.theme = theme==="system" ? (media.matches?"dark":"light") : theme;
  }
  media.addEventListener("change",apply);
  apply();
  document.addEventListener("DOMContentLoaded",()=>{
    const nav=document.querySelector("nav"), lang=document.getElementById("lang");
    const dialog=document.createElement("dialog");
    dialog.id="findDocs";
    dialog.setAttribute("aria-labelledby","findTitle");
    dialog.innerHTML='<form method="dialog"><label id="findTitle" for="findText"></label><button value="close">×</button></form><input id="findText" type="search" autocomplete="off"><div id="findItems"></div>';
    document.body.append(dialog);
    lang.insertAdjacentHTML("beforebegin",'<button id="findButton" aria-haspopup="dialog"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button><button id="palette"></button>');
    const palette=nav.querySelector("#palette"), opener=nav.querySelector("#findButton");
    const search=dialog.querySelector("input"), items=dialog.querySelector("#findItems");
    const tr=()=>page.lang==="tr";
    const text=(a,b)=>tr()?b:a;
    function labels(){
      const title=text("Search documentation","Belgelerde ara");
      opener.title=title+" (⌘ K / Ctrl K)";
      opener.setAttribute("aria-label",title);
      dialog.querySelector("label").textContent=title;
      dialog.querySelector("button").setAttribute("aria-label",text("Close","Kapat"));
      search.placeholder=text("Library, API, method or city study","Kütüphane, API, yöntem veya şehir araştırması");
      palette.textContent={system:"◐",dark:"☾",light:"☀"}[theme];
      palette.title=text("Theme · ","Tema · ")+text({system:"System",dark:"Dark",light:"Light"}[theme],{system:"Sistem",dark:"Koyu",light:"Açık"}[theme]);
      palette.setAttribute("aria-label",palette.title);
    }
    labels();
    new MutationObserver(labels).observe(page,{attributes:true,attributeFilter:["lang"]});
    palette.onclick=()=>{
      theme=modes[(modes.indexOf(theme)+1)%3]; apply(); labels();
      try{localStorage.setItem(key,theme)}catch{}
    };
    const fold=x=>x.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ı","i");
    function results(){
      const terms=fold(search.value.trim()).split(/\s+/);
      items.replaceChildren();
      for(const [file,en,turkish,keywords] of docsIndex){
        const body=fold([en,turkish,keywords,file].join(" "));
        if(!terms.every(q=>body.includes(q)))continue;
        const a=document.createElement("a");
        const [path,hash]=file.split("#");
        a.href=document.body.dataset.root+path+"?lang="+page.lang+(hash?"#"+hash:"");
        a.textContent=text(en,turkish)+"  →";
        a.onclick=()=>dialog.close();
        items.append(a);
      }
      items.scrollTop=0;
      if(!items.children.length)items.textContent=text("No results","Sonuç bulunamadı");
    }
    opener.onclick=()=>{search.value="";results();dialog.showModal();search.focus()};
    search.oninput=results;
    dialog.onkeydown=e=>{
      if(e.key==="Enter"&&e.target===search)items.firstChild?.click?.();
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();
        const all=[search,...items.querySelectorAll("a")];
        all[(all.indexOf(e.target)+(e.key==="ArrowDown"?1:-1)+all.length)%all.length].focus();
      }
    };
    document.addEventListener("keydown",e=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();opener.click()}
    });
  });
})();
