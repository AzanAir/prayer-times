import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
const site=new URL("../site/",import.meta.url);
const read=file=>readFileSync(new URL(file,site),"utf8");

test("monthly charts reconcile with every city and both 2027 study views",()=>{
  const {annual,annualRaw,months}=runInNewContext(read("annual.js")+"\n"+read("months.js")+"\n;({annual,annualRaw,months})");
  assert.deepEqual(Object.keys(months).sort(),Object.keys(annual.cities).sort());
  for(const [city,year] of Object.entries(months)){
    assert.equal(year.length,12);
    const totals=[0,0,0,0];
    for(const [i,month] of year.entries()){
      assert.equal(month.length,6);
      for(const row of month){
        assert.equal(row[0],new Date(Date.UTC(2027,i+1,0)).getUTCDate());
        row.forEach((v,j)=>totals[j]+=v);
      }
    }
    const [count,aligned,raw,miss]=totals;
    assert.equal(annual.cities[city][4]<=1,true);
    assert.equal(aligned,annual.cities[city][3]);
    assert.equal(count-aligned,annual.cities[city][1]);
    assert.equal(raw,annualRaw.cities[city][3]);
    assert.equal(count-miss,annualRaw.cities[city][1]);
  }
});

test("atlas uses public five-character IDs, distinct points and only display geometry",()=>{
  const {points,shapes}=runInNewContext(read("atlas.js")+"\natlas");
  assert.equal(points.length,8490);
  assert.equal(new Set(points.map(p=>p[0])).size,8490);
  assert.equal(new Set(points.map(p=>p.slice(3,5).join(","))).size,8490);
  assert.deepEqual([...points.find(p=>p[0]==="KVNCX")], ["KVNCX","الجبلية · Syria","SY",36.65784,36.77634,"Asia/Damascus"]);
  assert.equal(shapes.length,282);
  for(const [id,city,code,lat,lon,tz] of points){
    assert.match(id,/^[A-HJ-NP-Z2-9]{5}$/);
    assert.match(code,/^[A-Z]{2}$/);
    assert.ok(city && tz.includes("/") && Math.abs(lat)<=90 && Math.abs(lon)<=180);
  }
  assert.deepEqual([...points.find(p=>p[0]==="K4NCS").slice(3)], [54,128,"Asia/Yakutsk"]);
});

test("static entry points keep heavy assets local to explorer pages",()=>{
  const files=readdirSync(site,{recursive:true}).filter(f=>f.endsWith(".html"));
  for(const path of ["libraries","map","compare","status","diyanet/chart"])
    assert.ok(files.includes(path+".html"));
  for(const file of files){
    const html=read(file);
    for(const [,asset] of html.matchAll(/<script defer src="([^"]+)"/g))
      assert.ok(existsSync(new URL(asset,new URL(file,site))),file+" "+asset);
    assert.equal(html.includes("atlas.js"),["map.html","compare.html"].includes(file));
    assert.equal(html.includes("months.js"),file==="diyanet/chart.html");
  }
});

test("Diyanet uses Methods and the catalog uses Libraries in both languages", () => {
  for (const section of ["methods","diyanet","chart","catalog"]) for (const lang of ["tr","en"]) {
    const links = {};
    const nav = {querySelector:selector=>selector===".links"?links:{}};
    const document = {body:{dataset:{section,root:"../"}},documentElement:{},
      querySelector:selector=>selector==="nav"?nav:{}};
    runInNewContext(read("navigation.js")+"\nnavigation(language)", {
      document, URLSearchParams, location:{search:"?lang="+lang,protocol:"file:"}
    });
    assert.doesNotMatch(links.innerHTML,/diyanet/i);
    const parent=section==="catalog"?"libraries.html":"methods/index.html";
    assert.ok(links.innerHTML.includes('aria-current="page" href="../'+parent+'?lang='+lang+'"'));
  }
});

test("seven-continent coverage keeps solar research separate from API comparisons",()=>{
  const scripts=["annual","coverage","supplement","accuracy"].map(name=>read(name+".js"));
  const {calendarRows,coverage,continents}=runInNewContext(scripts.join("\n")+"\n;({calendarRows,coverage,continents})",{mount(){}});
  assert.deepEqual([...continents].sort(),["AF","AN","AS","EU","NA","OC","SA"]);
  for(const [key,count] of Object.entries({count:8489,mwl:8476,experimental:6017}))
    assert.equal(continents.reduce((sum,c)=>sum+coverage[c][key],0),count);
  for(const [mode,expected] of Object.entries({
    trial:[445,884911,948749],expanded:[305,621973,661788],raw:[78,160490,170058],
    aligned:[78,161239,170820],solar:[183,345741,372764]
  })){
    const totals=[0,0,0];
    for(const [code,[n,x,y]] of Object.entries(calendarRows(mode))){
      assert.ok(continents.includes(code) && n>0 && x<=y && y<=n*2190);
      totals[0]+=n; totals[1]+=x; totals[2]+=y;
    }
    assert.deepEqual(totals,expected);
  }
  for(const code of ["AF","OC"]){
    assert.equal(calendarRows("expanded")[code],undefined);
    assert.equal(calendarRows("solar")[code][0],15);
  }
});

test("every page has unique metadata and appears in search and the sitemap",()=>{
  const paths=runInNewContext(read("search.js")+"\ndocsIndex").map(e=>e[0]);
  const sitemap=read("sitemap.xml");
  const urls=new Set();
  for(const file of readdirSync(site,{recursive:true}).filter(path=>path.endsWith(".html"))){
    const html=read(file);
    const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    assert.equal(links.length,1,file);
    const url=links[0][1];
    assert.ok(!urls.has(url)&&sitemap.includes("<loc>"+url+"</loc>"),file);
    urls.add(url);
    assert.ok(paths.includes(file),file);
    assert.equal(html.split('property="og:image"').length,2);
  }
});

test("clock review requires every reading, all dates, and the reviewed seasonal pattern",async()=>{
  const {clockReview}=await import("../research/clock-review.mjs");
  const year=Array.from({length:365},(_,i)=>{
    const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    return [date,Array(6).fill(i<93||i>=275?60:0)];
  });
  assert.deepEqual(clockReview("Australia/Perth",year),{shifted:1098,exact:2190,near:2190,max:0});
  assert.equal(clockReview("Australia/Sydney",year),null);
  assert.equal(clockReview("Australia/Perth",year.slice(1)),null);
  year[92][1][5]=59;
  assert.equal(clockReview("Australia/Perth",year).exact,2189);
  year[92][1][5]=58;
  assert.equal(clockReview("Australia/Perth",year),null);
  assert.equal(clockReview("Asia/Hovd",year.map(([date])=>[date,Array(6).fill(0)])),null);
});

test("local clock view preserves raw rows and sample sizes",()=>{
  const scripts=["annual","coverage","supplement","accuracy"].map(name=>read(name+".js"));
  const rows=runInNewContext(scripts.join("\n")+"\ncalendarRows",{mount(){}});
  for(const [key,expected] of Object.entries({
    trial:[445,905729,970661,8],expanded:[305,626792,666930,8],
    raw:[78,161239,170820,1],solar:[183,349919,377156,156]
  })){
    const before=JSON.stringify(rows(key));
    const local=rows(key,true);
    const total=Object.values(local).reduce(([n,x,y,m],[a,b,c,d])=>[n+a,x+b,y+c,Math.max(m,d)],[0,0,0,0]);
    assert.deepEqual(total,expected);
    assert.equal(JSON.stringify(rows(key)),before);
    for(const [code,row] of Object.entries(local))assert.equal(row[0],rows(key)[code][0]);
  }
});

test("geographic footnotes keep all thirteen records and leave scores intact",()=>{
  const scripts=["annual","coverage","supplement","accuracy"].map(name=>read(name+".js"));
  const result=runInNewContext(scripts.join("\n")+
    "\n;({referencePoints,figures,continents})",{mount(){},t:en=>en,fmt:String});
  const {referencePoints,figures,continents}=result;
  assert.equal(referencePoints.length,13);
  assert.equal(new Set(referencePoints.map(row=>row[0])).size,13);
  for(const [,angle,km,a,d,b,e] of referencePoints){
    assert.ok(Number.isInteger(angle)&&Number.isInteger(km));
    assert.ok([angle,a,b].every(v=>v>=0&&v<360));
    assert.ok([km,d,e].every(v=>v>0&&v<20100));
  }
  for(const [mode,count] of Object.entries({trial:2,solar:1,expanded:1,raw:0})){
    const html=figures(mode,continents);
    assert.equal(html.split('href="#reference-points"').length-1,count);
    if(mode==="trial")assert.match(html,/99\.6%/);
  }
});

test("fitted reference rates appear only in the 445-place footnote and follow the clock setting",()=>{
  const scripts=["annual","coverage","supplement","accuracy"].map(name=>read(name+".js"));
  const render=runInNewContext(scripts.join("\n")+
    "\n(mode,local)=>{localClocks=local;return figures(mode,continents)}",
    {mount(){},t:en=>en,fmt:String});
  for(const local of [false,true]){
    const html=render("trial",local);
    const [main,note]=html.split('id="fit-study"');
    for(const [id,n] of [["clock-sources",1],["hargeisa",2],["reference-points",3],["fit-study",4]]){
      const links=[...main.matchAll(new RegExp(`href="#${id}"[^>]*>([^<]+)</a></sup>`,"g"))];
      assert.equal(links.length>0,n!==1||local,id);
      for(const link of links)assert.equal(link[1],String(n),id);
    }
    assert.match(note,/⁴ 11 estimated reference points/);
    assert.match(main,local?/99\.6%/:/97\.35%/);
    assert.match(note,local?/99\.92%/:/97\.67%/);
    assert.match(note,/8 to 13 minutes/);
    for(const mode of ["expanded","solar","raw"])
      assert.doesNotMatch(render(mode,local),/fit-study/);
  }
});

test("the API guide and search list only the two package releases",()=>{
  const expected=["prayer-times","location-catalog"];
  const libs=runInNewContext(read("libraries.js")+"\npackages",{
    location:{hash:""}, window:{addEventListener(){}}, mount(){}
  });
  assert.deepEqual([...libs],expected);
  const links=runInNewContext(read("search.js")+"\ndocsIndex");
  assert.deepEqual(Array.from(links,row=>row[0]).filter(path=>path.startsWith("libraries.html#")),
    expected.map(name=>"libraries.html#"+name));
});

test("package guides pin npm versions and keep offline downloads in both languages",()=>{
  for(const [name,version] of [["prayer-times","0.7.0"],["location-catalog","1.4.2"]]){
    for(const tr of [false,true]){
      const main={};
      runInNewContext(read("libraries.js"),{
        location:{hash:"#"+name},window:{addEventListener(){}},main,
        mount:render=>render(),t:(en,turkish)=>tr?turkish:en,
        heading:()=>"",urlFor:path=>path,byId:()=>({})
      });
      const file="azanair-"+name+"-"+version+".tgz";
      const releases="https://github.com/AzanAir/"+name+"/releases/";
      const downloads=releases+"download/v"+version+"/";
      const archive=downloads+file;
      assert.ok(main.innerHTML.includes('href="'+releases+'tag/v'+version+'"'));
      assert.equal(main.innerHTML.includes('href="'+downloads+'locations.json"'),name==="location-catalog");
      const sources=[...main.innerHTML.matchAll(/class="source" href="([^"]+)"/g)];
      assert.equal(sources.length,(main.innerHTML.match(/class="entry"/g)||[]).length);
      assert.ok(sources.length>0);
      for(const [,link] of sources){
        if(name==="prayer-times")assert.match(link,/\/blob\/v0\.7\.0\/src\/\w+\.ts#L\d+$/);
        else assert.match(link,/\/blob\/v1\.4\.2\/\w+\.mjs#L\d+$/);
      }
      assert.ok(main.innerHTML.includes("npm install --save-exact @azanair/"+name+"@"+version));
      assert.ok(main.innerHTML.includes('href="'+archive+'"'));
      assert.ok(main.innerHTML.includes("npm install ./"+file));
      assert.ok(main.innerHTML.includes("https://www.npmjs.com/package/@azanair/"+name+"/v/"+version));
    }
  }
});

test("Darh Obası is a separate Asia footnote in both languages and clock views",()=>{
  const scripts=["annual","coverage","supplement","accuracy"].map(name=>read(name+".js"));
  for(const tr of [false,true]){
    const render=runInNewContext(scripts.join("\n")+
      "\n(mode,local)=>{localClocks=local;return figures(mode,continents)}",
      {mount(){},t:(en,translated)=>tr?translated:en,fmt:String});
    for(const local of [false,true]){
      for(const mode of ["expanded","trial"]){
        const html=render(mode,local);
        assert.match(html,/AS[^<]*(?:<sup>.*?<\/sup>)?<sup>.*?href="#darh-obasi"[^>]*>5<\/a>/);
        const note=html.split('id="darh-obasi"')[1];
        assert.match(note,tr?/yıllık oranları etkilemiyor/:/does not affect the annual totals/);
        assert.match(note,/13–15.*?Al Ghurrah.*?96/s);
      }
      for(const mode of ["solar","raw"])assert.doesNotMatch(render(mode,local),/darh-obasi/);
    }
  }
});

test("the catalog review reconciles 1.4.2 with the candidate atlas", () => {
  const rows = runInNewContext(read("catalog-data.js")+"\ncatalogReview");
  const {points} = runInNewContext(read("atlas.js")+"\natlas");
  const baseline = new Map(points.map(p => [p[0],p]));
  assert.equal(rows.length,8490);
  assert.equal(new Set(rows.map(r=>r.id)).size,8490);
  assert.equal(rows.filter(r=>r.prior).length,444);
  assert.equal(rows.find(r=>r.id==="5RGVA").latin,"Aqshi");
  assert.equal(rows.filter(r=>r.days).length,4);
  assert.equal(rows.filter(r=>r.zone!==r.was).length,11);
  assert.equal(rows.filter(r=>r.prev).length,149);
  assert.equal(rows.filter(r=>r.distance>10).length,8);
  assert.equal(rows.filter(r=>r.initialKm>10).length,67);
  assert.equal(rows.filter(r=>r.initialKm && r.prev).length,60);
  assert.doesNotMatch(read("catalog-data.js")+read("catalog.js"),/diyanet|calendar|takvim/i);
  assert.equal(rows.filter(r=>r.kind==="review").length,23);
  for (const r of rows) {
    const [id, label, code, lat, lon, tz] = baseline.get(r.id);
    assert.deepEqual([r.id,r.label,r.code,...r.xy,r.zone],[id,label,code,lat,lon,tz],id);
    assert.ok(r.sources.length && r.sources.every(s=>new URL(s).protocol==="https:"),id);
  }
  assert.ok(read("libraries.js").includes("catalog.html") && read("pages.js").includes("id=R42R9"));
  assert.ok(read("catalog.html").includes("catalog-data.js"));
});

test("both current comparison pages share the 750-place raw calendar totals",()=>{
  const {worldResults,worldStudy}=runInNewContext(read("world.js")+"\n;({worldResults,worldStudy})");
  const rows=Object.values(worldResults);
  assert.equal(rows.length,204);
  assert.equal(new Set(rows.map(r=>r[0])).size,6);
  assert.deepEqual([1,2,3,4].map(i=>rows.reduce((n,r)=>n+r[i],0)),
    [750,1641522,1483215,1599745]);
  for(const [,n,total,a,b] of rows){
    assert.ok(a<=b && b<=total && total<=n*2190);
  }
  for(const path of ["accuracy.html","diyanet/index.html"])assert.match(read(path),/world\.js/);
  for(const tr of [false,true]){
    const html=worldStudy((a,b)=>tr?b:a,true);
    assert.ok(html.includes(tr?"1.641.522":"1,641,522"));
    assert.equal((html.match(/<tr>/g)||[]).length,3+1+6+rows.length);
    assert.ok(!html.includes("seasonal-horizon"));
    assert.match(html,/href="research\.html\?lang=(tr|en)#movingStudy"/);
    assert.match(worldStudy((a,b)=>tr?b:a,false),/href="\.\.\/research\.html\?lang=(tr|en)#movingStudy"/);
  }
});

test("release history stays accessible for both libraries",()=>{
  for(const tr of [true,false]){
    const main={};
    runInNewContext(read("status.js"),{main,mount:f=>f(),t:(a,b)=>tr?b:a,heading:()=>"",urlFor:p=>p});
    for(const id of ["prayer-times","location-catalog"]){
      assert.ok(main.innerHTML.includes('id="'+id+'"'));
      assert.ok(main.innerHTML.includes(id+"/blob/main/CHANGELOG.md"));
    }
    const log=readFileSync(new URL("../CHANGELOG.md",import.meta.url),"utf8");
    for(const [,v] of log.matchAll(/^## (\d\S*)/gm))assert.ok(main.innerHTML.includes(">v"+v+"<"));
    assert.ok(main.innerHTML.includes(">v1.4.2<"));
    assert.ok(main.innerHTML.includes("prayer-times/releases/tag/v0.7.0"));
    assert.ok(main.innerHTML.includes("location-catalog/releases/tag/v1.4.2"));
    assert.ok(main.innerHTML.includes("npmjs.com/package/@azanair/prayer-times/v/0.7.0"));
    assert.ok(main.innerHTML.includes("npmjs.com/package/@azanair/location-catalog/v/1.4.2"));
  }
});

test("bibliography titles are inline and chart swatches are scoped",()=>{
  assert.match(read("guide.html"),/<cite>Astronomical Algorithms<\/cite>/);
  assert.match(read("style.css"),/#legend i\s*\{/);
  assert.doesNotMatch(read("style.css"),/^i\s*\{/m);
});
