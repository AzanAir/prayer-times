import {readFileSync,writeFileSync} from "node:fs";
import {methods} from "../dist/index.js";
const site=new URL("../site/",import.meta.url);
const base=new URL(process.env.DOCS_BASE || "https://docs.azanair.com/");
if(base.protocol!=="https:" || !base.href.endsWith("/"))throw Error("Expected an HTTPS base ending in /");
const pages=[
 ["index.html","AzanAir open source","AzanAir açık kaynak","Open source tools for offline prayer times, location search and time zones."],
 ["libraries.html","Library guide","Kütüphane rehberi","API reference and JavaScript and TypeScript examples for Prayer Times and Location Catalog."],
 ["calculator.html","Prayer time calculator","Namaz vakitlerini hesapla","Calculate a local schedule by date, time zone and location offline."],
 ["map.html","Location map","Konum haritası","Explore 8,490 catalog locations, country codes and IANA time zones."],
 ["compare.html","Compare methods","Yöntemleri karşılaştır","Compare two prayer time methods at one place and date. See differences in minutes."],
 ["guide.html","Why do prayer times differ?","Namaz vakitleri neden değişir?","Explore twilight angles, shadows, seasonal changes and rounding."],
 ["methods/index.html","Calculation methods","Hesaplama yöntemleri","Learn the rules of 21 prayer time profiles and the experimental Diyanet estimate."],
 ["diyanet/index.html","Experimental Diyanet","Deneysel Diyanet","Study country profiles, high latitude rules, and the 750-place Diyanet calendar comparison."],
 ["catalog.html","Location catalog review","Konum kataloğu incelemesi","Compare names, coordinates and time zones for 8,490 locations with sources and release history."],
 ["diyanet/chart.html","Earlier study · Monthly differences by city","Önceki çalışma · Şehirlere göre aylık farklar","Compare raw and adjusted monthly differences for six daily events in 78 cities."],
 ["diyanet/comparison.html","Earlier study · 13 cities","Önceki çalışma · 13 şehir","Explore the historical 13-city Diyanet comparison."],
 ["accuracy.html","Diyanet calendar comparison by continent","Kıtalara göre Diyanet takvimiyle uyum","Compare 750 places across 204 country and territory codes using the experimental seasonal policy. Explore exact matches and one-minute differences."],
 ["status.html","Changelog","Sürüm geçmişi","Prayer Times and Location Catalog releases, changes and limitations."],
];
const labels={mwl:"Muslim World League · Dünya İslam Birliği",isna:"Islamic Society of North America · Kuzey Amerika İslam Topluluğu",egypt:"Egypt · Mısır",france:"France · Fransa",jakim:"JAKIM Malaysia · Malezya",kemenag:"Kemenag Indonesia · Endonezya",russia:"Russia · Rusya",tehran:"Tehran · Tahran",karachi:"Karachi · Karaçi",qatar:"Qatar · Katar",kuwait:"Kuwait · Kuveyt",gulf:"Gulf · Körfez",jordan:"Jordan · Ürdün",singapore:"Singapore · Singapur",morocco:"Morocco · Fas",portugal:"Portugal · Portekiz",algeria:"Algeria · Cezayir",tunisia:"Tunisia · Tunus",moonsighting:"Moonsighting Committee",dubai:"Dubai","umm-al-qura":"Umm al-Qura · Ümmü’l-Kurâ"};
for(const method of methods){
 const name=labels[method].split(" · ");
 pages.push(["methods/"+method+".html",name[0],name.at(-1),method+" prayer times, Fajr and Isha settings and a worked example."]);
}
const entries=pages.concat([
 ["libraries.html#prayer-times","Prayer Times API","Prayer Times API","calculatePrayerEvents calculatePrayerTimes calculateOvernightEvents calculateCheckedOvernightEvents isRamadanNight isMethod createCatalogCalculator calculateDiyanetEstimate explainPrayerEvents"],
 ["libraries.html#location-catalog","Location Catalog API","Location Catalog API","locations konum katalog createCountryLookup"],
 ["diyanet/index.html#rules","Diyanet rule sources","Diyanet kural kaynakları","imsak yatsı takdir fecr last dawn high latitude"],
 ["diyanet/index.html#winnipeg","Winnipeg winter time","Winnipeg kış saati","Canada Kanada UTC"]
]);
writeFileSync(new URL("search.js",site),"const docsIndex = "+JSON.stringify(entries,null,2)+";\n");
const xml=[];
for(const [file,title,,description] of pages){
 const pathName=file.replace(/index\.html$/,"");
 // Cloudflare redirects .html requests to extensionless URLs.
 const url=new URL(base.hostname==="docs.azanair.com" ? pathName.replace(/\.html$/,"") : pathName,base).href;
 const prefix=file.includes("/")?"../":"";
 const path=new URL(file,site);
 const source=readFileSync(path,"utf8").replace(/\s*<!-- metadata -->[\s\S]*?<!-- end metadata -->/,"").replace(/\s*<meta\s+name="description"[^>]+>/,"");
 const meta=`
  <!-- metadata -->
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title} · AzanAir">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${new URL("share.png",base)}">
  <meta property="og:image:alt" content="AzanAir offline prayer times and location catalog">
  <meta name="twitter:card" content="summary_large_image">
  <script src="${prefix}tools.js"></script>
  <script defer src="${prefix}search.js"></script>
  <!-- end metadata -->`;
 writeFileSync(path,source.replace(/<title>.*?<\/title>/,m=>m+meta));
 xml.push("  <url><loc>"+url+"</loc></url>");
}
writeFileSync(new URL("sitemap.xml",site),'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+xml.join("\n")+"\n</urlset>\n");
