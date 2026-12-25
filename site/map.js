const initial = new URLSearchParams(location.search).get("id");
let point=atlas.points.find(p=>p[0]===initial)||atlas.points.find(p=>p[0]==="BJU89");
const paths=atlas.shapes.map(s=>new Path2D(s));
let scale=initial?7:1, cx=initial?point[4]:10, cy=initial?point[3]:19;
let observer;
mount(()=>{
  main.innerHTML=heading("Location Catalog",t("Explore the map","Konum haritası"),t("Search 8,490 places by name or select a dot. Zoom in to see nearby places.","8.490 konum arasında adla arama yapın veya haritada bir nokta seçin. Yakın yerleri ayırt etmek için haritayı büyütün."))+
  `<section class="atlas"><div class="plot"><canvas id="earth" aria-label="${t("Location map","Konum haritası")}"></canvas>
  <div class="zoom"><button id="plus" aria-label="${t("Zoom in","Büyüt")}">+</button><button id="minus" aria-label="${t("Zoom out","Küçült")}">−</button><button id="reset">${t("World","Dünya")}</button></div></div>
  <aside>${searchField()}<div id="place" aria-live="polite"></div></aside></section>
  <p class="note">${t("Dots show representative locations. Simplified borders are for orientation only. Data adapted from","Noktalar temsili konumlardır. Sadeleştirilmiş sınırlar yalnızca görsel rehberdir. Uyarlanan veriler")} <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · <a href="https://www.naturalearthdata.com/">Natural Earth</a> · <a href="${urlFor("status.html")}">${t("Coverage","Kapsam")}</a></p>`;
  const canvas=byId("earth"),ctx=canvas.getContext("2d");
  let w,h,u,start;
  function paint(){
    const ratio=window.devicePixelRatio||1;
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*ratio;canvas.height=h*ratio;
    u=Math.min(w/362,h/164)*scale;
    const x=lon=>w/2+(lon-cx)*u,y=lat=>h/2+(cy-lat)*u;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.save();ctx.translate(x(-180),y(90));ctx.scale(u/10,u/10);
    ctx.fillStyle="#bad8cb";ctx.strokeStyle="#f6fbf8";ctx.lineWidth=7/u;
    for(const path of paths){ctx.fill(path,"evenodd");ctx.stroke(path)}
    ctx.restore();ctx.fillStyle="#08645aca";
    ctx.beginPath();
    for(const p of atlas.points){
      const a=x(p[4]),b=y(p[3]);
      if(a<0||b<0||a>w||b>h)continue;
      const r=Math.min(4,1+scale*.23);ctx.moveTo(a+r,b);ctx.arc(a,b,r,0,Math.PI*2);
    }
    ctx.fill();ctx.beginPath();ctx.arc(x(point[4]),y(point[3]),7,0,Math.PI*2);
    ctx.fillStyle="#b94e15";ctx.fill();ctx.strokeStyle="white";ctx.lineWidth=2;ctx.stroke();
  }
  function select(p,center=true){
    point=p;
    if(center){scale=Math.max(scale,9);cx=p[4];cy=p[3]}
    byId("search").value=p[1].split(" · ")[0];
    const degrees = value => value.toLocaleString(t("en","tr"), {maximumFractionDigits: 12});
    byId("place").innerHTML=`<small>${p[2]} · ${p[0]}</small><h2></h2><p>${degrees(p[3])}° · ${degrees(p[4])}°<br>${p[5]}</p>
    <a class="primary" href="${urlFor("compare.html")}&id=${p[0]}">${t("Compare times","Vakitleri karşılaştır")} →</a>`;
    byId("place").querySelector("h2").textContent=p[1].split(" · ").slice(0,-1).join(" · ");
    paint();
  }
  picker(point,select);
  canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,cx,cy];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!start)return;
    cx=Math.max(-180,Math.min(180,start[2]-(e.clientX-start[0])/u));
    cy=Math.max(-90,Math.min(90,start[3]+(e.clientY-start[1])/u));paint()};
  canvas.onpointercancel=()=>start=null;
  canvas.onpointerup=e=>{
    if(!start)return;
    const click=Math.hypot(e.clientX-start[0],e.clientY-start[1])<6;
    start=null;if(!click)return;
    let nearest,dist=20;
    for(const p of atlas.points){
      const d=Math.hypot((p[4]-cx)*u+w/2-e.offsetX,(cy-p[3])*u+h/2-e.offsetY);
      if(d<dist){dist=d;nearest=p}
    }
    if(nearest)select(nearest);
  };
  byId("plus").onclick=()=>{scale=Math.min(512,scale*2);paint()};
  byId("minus").onclick=()=>{scale=Math.max(1,scale/2);paint()};
  byId("reset").onclick=()=>{scale=1;cx=10;cy=19;paint()};
  observer?.disconnect();observer=new ResizeObserver(paint);observer.observe(canvas);
  select(point,false);
});
