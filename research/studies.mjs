import {readFileSync, writeFileSync} from "node:fs";
import {calculatePrayerEvents,calculateDiyanetEstimate} from "../dist/index.js";
import {policyFor} from "../dist/methods.js";
import pkg from "../package.json" with {type:"json"};
const codeRoot = "https://github.com/AzanAir/prayer-times/blob/v"+pkg.version+"/";
import cases from "./study-points.json" with {type:"json"};
const pointsFor=method=>[cases[method],cases.control].map(({latitude,longitude,timezone,countryCode})=>
  ({latitude,longitude,timezone,countryCode}));
export function experiment(method, rows=[]){
  return pointsFor(method).map(point=>{
    const am=[],pm=[];
    let next=0,limited=0;
    for(let d=0;d<365;d++){
      const date=new Date(Date.UTC(2027,0,1+d)).toISOString().slice(0,10);
      const e=method==="diyanet" ?
        calculateDiyanetEstimate({...point,date,diyanetProfile:"world",polar:"seasonal"}) :
        calculatePrayerEvents({...point,date,method,madhab:"standard",ramadanNight:false});
      const minutes=k=>e[k].utcMinute;
      am.push(minutes("sunrise")-minutes("fajr"));
      pm.push(minutes("isha")-minutes("maghrib"));
      rows.push([date,point.countryCode,point.timezone,point.latitude,point.longitude,minutes("fajr"),minutes("sunrise"),minutes("maghrib"),minutes("isha"),am.at(-1),pm.at(-1),e.isha.dayOffset,Number(e.fajr.estimated),Number(e.isha.estimated)].join(","));
      if(e.isha.dayOffset===1)next++;
      if(e.fajr.estimated||e.isha.estimated)limited++;
    }
    const span=a=>[Math.min(...a),Math.max(...a)];
    return {...point,am:span(am),pm:span(pm),next,limited};
  });
}
const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function study(method,lang,title,stats,data){
  const tr=lang==="tr";
  const t=(a,b)=>tr?b:a;
  const dy=method==="diyanet";
  const p=dy?null:policyFor(method);
  const a=n=>n.toLocaleString(lang)+"°";
  const min=t("min","dk");
  const source=(i)=>`<a class="cite" href="#${lang}-ref-${i}">[${i}]</a>`;
  const sources=data.sources;
  const points=pointsFor(method);
  const cite=key=>data.origin[key].refs.map(source).join(" ");
  const origin=(key,i,en,turkish)=>`<section>${head(i,en,turkish)}<p>${escape(data.origin[key][lang])} ${cite(key)}</p></section>`;
  const types={institution:t("Institution","Kurum"),paper:t("Research","Araştırma"),technical:t("Technical source","Teknik kaynak")};
  const fixed=p?.afterSunset;
  const rule=dy?t("The experimental model combines solar thresholds with location-dependent corrections. We use its world profile and seasonal estimates.","Deneysel model, Güneş açılarını konuma bağlı düzeltmelerle birleştiriyor. Dünya profilini ve mevsimsel takdiri kullandık."):
    t(`The nominal morning threshold is ${a(p.fajr)} below the horizon. ${fixed?"Isha follows sunset by "+fixed+" minutes in this experiment.":"The nominal evening threshold is "+a(p.isha)+" below the horizon."}`,
      `Sabah için temel eşik ufkun ${a(p.fajr)} altındadır. ${fixed?"Bu deneyde yatsı gün batımından "+fixed+" dakika sonra başlar.":"Yatsı için temel eşik ufkun "+a(p.isha)+" altındadır."}`);
  const range=([lo,hi])=>lo===hi?String(lo):lo+"–"+hi;
  const cities=[cases[method][lang],"Oslo"];
  const head=(n,en,tr)=>`<h3><span>0${n}</span> ${t(en,tr)}</h3>`;
  const version="v"+pkg.version;
  const label=escape(title);
  return `<article lang="${lang}" class="study-paper" aria-labelledby="${lang}-title">
    <div class="study-meta">AzanAir · ${t("Technical study","Teknik inceleme")} · ${version} · ${t("Not peer reviewed","Hakem değerlendirmesinden geçmedi")}</div>
    <h2 id="${lang}-title">${label} · ${t("Origins and use of the calculation method","Yöntemin kökeni ve kullanım alanı")}</h2>
    <div class="origin">
    ${origin("authority",1,"Who set the rule?","Kuralı kim belirledi?")}
    ${origin("rationale",2,"Why these values?","Bu değerler neden seçildi?")}
    ${origin("scope",3,"Where does it apply?","Nerede uygulanabilir?")}
    </div>
    ${head(4,"What the sources establish","Kaynaklar neyi doğruluyor?")}
    ${sources.map((s,i)=>`<p>${escape(s[lang])} ${source(i+1)}</p>`).join("\n")}
    ${head(5,"Calculation and results","Hesaplama ve bulgular")}
    <p>${rule} ${p?.sunriseAdjustment?t("The reported sunrise is "+(-p.sunriseAdjustment)+" minutes earlier than astronomical sunrise.","Gösterilen doğuş astronomik doğuştan "+(-p.sunriseAdjustment)+" dakika öncedir.")+" ":""}<a href="${codeRoot}${dy?"src/turkey.ts":"src/methods.ts"}">${t("Profile definition","Profil tanımı")} ↗</a></p>
    <p>${t("We compared "+cities[0]+" with Oslo to see how changing the location affects this profile. These are test coordinates, not recommendations for either city.",cities[0]+" ve Oslo örneklerinde aynı yöntemin konuma göre nasıl değiştiğini inceledik. Bu noktaları hesaplamayı sınamak için seçtik. Deney iki şehir için de yöntem önerisi anlamına gelmiyor.")}</p>
    <p>${t("We evaluated 365 local dates per point, January 1 through December 31, 2027. We subtracted rounded UTC minutes before converting the intervals to ranges. Each row gives the minimum and maximum across the year.","Her noktada 1 Ocak–31 Aralık 2027 arasındaki 365 yerel günü hesapladık. Yuvarlanmış UTC dakikalarının farklarını aldık. Her satırda yılın en kısa ve en uzun süreleri yer alıyor.")}</p>
    <ul>${stats.map((r,i)=>`<li>${cities[i]} · ${Math.abs(r.latitude)}° ${r.latitude<0?"S":"N"}, ${Math.abs(r.longitude)}° ${r.longitude<0?"W":"E"} · ${r.timezone} · ${r.countryCode}</li>`).join("")}</ul>
    <p>${dy?t("The two morning fields use the same instant.","İki sabah alanı aynı anı gösterir."):t("Here Fajr denotes the morning prayer. The separate imsak reminder precedes it by ten minutes and is excluded from the table.","Burada sabah vaktini fajr alanından aldık. On dakika önceki imsak hatırlatmasını tabloya katmadık.")} </p>
    <p>${dy?"<code>calculateDiyanetEstimate</code> · world · seasonal":"<code>calculatePrayerEvents</code> · "+method+" · standard · ramadanNight = false"} · <a href="../methods/index.html?lang=${lang}#study">${t("Shared protocol and solar geometry","Ortak deney düzeni ve Güneş geometrisi")}</a></p>
    <details><summary>${t("Reproduce the daily intervals in JavaScript","Günlük süreleri JavaScript ile yeniden hesapla")}</summary><pre><code>import { ${dy?"calculateDiyanetEstimate":"calculatePrayerEvents"} } from "@azanair/prayer-times";

for (const point of ${JSON.stringify(points,null,2)}) {
  for (let d = 1; d &lt;= 365; d++) {
    const date = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
    const e = ${dy?"calculateDiyanetEstimate":"calculatePrayerEvents"}({
      ...point, date,
      ${dy?'diyanetProfile: "world", polar: "seasonal"':'method: "'+method+'", madhab: "standard", ramadanNight: false'}
    });
    console.log(date, point.timezone,
      e.sunrise.utcMinute - e.fajr.utcMinute,
      e.isha.utcMinute - e.maghrib.utcMinute,
      e.isha.dayOffset);
  }
}</code></pre></details>
    <table><caption>${t("Intervals in minutes and number of days with Isha after midnight","Dakika cinsinden süreler ve yatsının ertesi güne geçtiği gün sayısı")}</caption>
    <thead><tr><th scope="col">${t("City","Şehir")}</th><th scope="col">${t("Fajr to sunrise","Sabah – doğuş")}</th><th scope="col">${t("Maghrib to Isha","Akşam – yatsı")}</th><th scope="col">${t("Next day","Ertesi gün")}</th></tr></thead>
    <tbody>${stats.map((r,i)=>`<tr><th scope="row">${cities[i]}</th><td>${range(r.am)}</td><td>${range(r.pm)}</td><td>${r.next}</td></tr>`).join("")}</tbody></table>
    <p>${t("The library marked Fajr or Isha as estimated on "+stats[0].limited+" days in "+cities[0]+" and "+stats[1].limited+" days in Oslo.","Sabah veya yatsının tahmin olarak işaretlendiği gün sayısı "+cities[0]+" için "+stats[0].limited+", Oslo için "+stats[1].limited+" oldu.")}</p>
    <a class="dataset" download href="../studies/${method}.csv">${t("Download the 730 daily calculations","730 günlük hesaplamayı indir")} · CSV ↓</a>
    ${head(6,"Discussion and limitations","Tartışma ve sınırlılıklar")}
    <p>${escape(data[lang])} ${[...new Set(Object.values(data.origin).flatMap(o=>o.refs))].map(source).join(" ")}</p>
    <p>${t("These two locations illustrate the model’s response to latitude and season. They cannot establish local religious practice or the accuracy of an observed dawn. The literature selection is a narrative review and may omit unpublished decisions or studies in other languages.","Bu iki konum modelin enlem ve mevsime verdiği yanıtı gösterir. Yerel dinî uygulamayı ya da gözlenen fecrin doğruluğunu tek başına belirleyemez. Kaynakları anlatı derlemesi biçiminde seçtik. Yayımlanmamış kararlar ve başka dillerdeki çalışmalar eksik kalabilir.")}</p>
    ${head(7,"References","Kaynakça")}
    <ol class="study-refs">${sources.map((s,i)=>`<li id="${lang}-ref-${i+1}"><small>${types[s.kind]}</small> <bdi>${escape(s.by)}</bdi>${s.year?" ("+escape(s.year)+")":""}. <a href="${escape(s.url)}"><bdi>${escape(s.title)}</bdi></a>${s.journal?" · "+escape(s.journal):""}${s.doi?" · DOI "+escape(s.doi):s.url.startsWith("https://doi.org/")?" · DOI "+escape(s.url.slice(16)):""}</li>`).join("\n")}</ol>
    <p class="study-meta">${t("Suggested citation","Önerilen atıf")} · AzanAir. ${label}. ${t("Technical study","Teknik inceleme")}, ${version}. <a href="https://docs.azanair.com/${dy?"diyanet/":"methods/"+method}?lang=${lang}#study">${t("Article link","Makale bağlantısı")}</a></p>
  </article>`;
}
export function articles(method,names){
  if(method==="protocol")return protocol();
  const rows=["date,country,time_zone,latitude,longitude,fajr_unix_min,sunrise_unix_min,maghrib_unix_min,isha_unix_min,dawn_interval_min,evening_interval_min,isha_day_offset,fajr_estimated,isha_estimated"];
  const stats=experiment(method,rows);
  writeFileSync(new URL("../site/studies/"+method+".csv",import.meta.url),rows.join("\n")+"\n");
  const data=JSON.parse(readFileSync(new URL("../site/studies/"+method+".json",import.meta.url)));
  return '<div id="study">'+["en","tr"].map((lang,i)=>study(method,lang,names[i],stats,data)).join("\n")+'</div>';
}


// The shared evidence is kept out of the institutional bibliographies.
function protocol(){
  const sources=[
    {kind:"institution",by:"U.S. Naval Observatory",title:"Rise, Set, and Twilight Definitions",url:"https://aa.usno.navy.mil/faq/RST_defs"},
    {kind:"paper",by:"I. Reda, A. Andreas",year:"2004",title:"Solar position algorithm for solar radiation applications. Solar Energy 76(5), 577–589",url:"https://doi.org/10.1016/j.solener.2003.12.003"},
    {kind:"technical",by:"AzanAir",title:"@azanair/prayer-times v"+pkg.version+" · "+"src/methods.ts",url:codeRoot+"src/methods.ts"},
    {kind:"technical",by:"AzanAir",title:"@azanair/prayer-times v"+pkg.version+" · src/index.ts",url:codeRoot+"src/index.ts"},
    {kind:"paper",by:"A. A. Rofiuddin, A. Noor, C. R. Lestari, M. N. I. Fajri, M. Z. Mawahib",year:"2026",title:"Interpreting Fajr Ṣādiq Observations for Dawn Prayer Time Determination: A Comparative Atmospheric Framework Using Köppen Classification in Indonesia. Asy-Syari’ah 28(1), 57–74",url:"https://doi.org/10.15575/as.v28i1.45366"},
    {kind:"institution",by:"Sandia National Laboratories",title:"Basic Solar Position Models",url:"https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/sun-position/basic-solar-position-models/"},
    ...(["PrayerTimesCalculation","CalculationParameters"].map(name=>({kind:"technical",by:"AzanAir",title:"@azanair/prayer-times v"+pkg.version+" · "+name+".ts",url:codeRoot+"src/vendor/adhan/"+name+".ts"}))),

  ];

  sources.push({by:"AzanAir",title:"Diyanet · src/turkey.ts",url:codeRoot+"src/turkey.ts"});
  return '<div id="study">'+["en","tr"].map(lang=>{
    const t=(en,tr)=>lang==="tr"?tr:en;
    const c=n=>`<a href="#${lang}-ref-${n}">[${n}]</a>`;
    return `<article class="study-paper" lang="${lang}">
    <h2>${t("Shared protocol and solar geometry","Ortak deney düzeni ve Güneş geometrisi")}</h2>
    <p>${t("Each profile has its own sources for the authority, decision and area of use. This section documents the astronomy and software shared by the experiments.","Her profilin yetkili kurum, karar ve uygulama bölgesine ilişkin kaynakları kendi sayfasındadır. Bu bölüm deneylerin ortak astronomi ve yazılım kaynaklarını açıklar.")}</p>
    <p>${t("We rearrange the solar zenith relation with zenith distance 90° − h. At latitude φ and fixed declination δ, the hour angle H for altitude h satisfies the following relation when the denominator is nonzero.","Zenit uzaklığını 90° − h alarak Güneş konumu denklemini düzenledik. φ enleminde, δ deklinasyonu sabitken ve payda sıfırdan farklıyken h yüksekliği için H saat açısı aşağıdaki bağıntıyı sağlar.")} ${c(6)}</p>
    <div class="study-equation">cos H = (sin h − sin φ sin δ) / (cos φ cos δ)</div>
    <p>${t("A value outside [−1, 1] means there is no crossing in this approximation. Conventional sunrise uses −50′ at sea level. Reda and Andreas present an independent algorithm. Observations in Indonesia show how the detection technique affects the reported dawn angle.","Sağ taraf [−1, 1] dışındaysa bu yaklaşımda geçiş oluşmaz. Deniz seviyesinde standart doğuş hesabı −50′ kullanır. Reda ve Andreas farklı bir konum algoritması sunar. Endonezya’daki gözlemler ölçüm tekniğinin fecrin tespit edildiği açıyı nasıl etkilediğini gösterir.")} ${c(1)} ${c(2)} ${c(5)}</p>
    <p>${t("For standard profiles the daily calculation uses sunset to the next sunrise for the night duration. The default twilight bound multiplies it by the angle divided by 60. The morning limit counts back from the current sunrise. Fixed Isha intervals and Moonsighting use their own rules. A missing solar day can trigger a latitude substitution.","Standart profillerde günlük hesap gece süresini gün batımından ertesi günün doğuşuna kadar ölçer. Varsayılan sınır için bu süre açıyla çarpılıp 60’a bölünür. Sabah sınırı hesap gününün doğuşundan geriye sayılır. Sabit yatsı süreleri ve Moonsighting kendi kurallarını kullanır. Gerekli Güneş olayları oluşmazsa başka bir enlem kullanılabilir.")} ${c(3)} ${c(4)} ${c(7)} ${c(8)}</p>
    <p>${t("The Diyanet experiment uses a separate model. It uses −0.833° and applies seven-minute margins at sunrise and sunset before seasonal adjustments. All events are estimates.","Diyanet deneyi ayrı bir model kullanır. Ufuk açısı −0,833° alınır. Mevsimsel düzeltmelerden önce doğuş yedi dakika erkene, batış yedi dakika ileriye alınır. Tüm vakitler tahmin olarak işaretlenir.")} ${c(9)}</p>
    <p>${t("Test coordinates","Deney koordinatları")} · <a href="../map.html?lang=${lang}">AzanAir Location Catalog · GeoNames CC BY 4.0</a></p>
    <ol class="study-refs">${sources.map((s,i)=>`<li id="${lang}-ref-${i+1}">${escape(s.by)} ${s.year||""} · <a href="${escape(s.url)}">${escape(s.title)}</a></li>`).join("")}</ol>
    </article>`;
  }).join("")+"</div>";
}
