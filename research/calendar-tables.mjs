import {reviewPanel} from "./review-panels.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {calendars,testArchives} from "./calendar-sources.mjs";
const path=name=>new URL("../site/calendar/"+name,import.meta.url);
const data=Object.fromEntries(Object.keys(calendars).map(s=>[s,JSON.parse(readFileSync(path(s+".json")))]));
data.diyanet.hist=JSON.parse(readFileSync(path("review/verified-hist.json")));
const sydney=JSON.parse(readFileSync(path("moonsighting-sydney.json")));
const reviewedSydney=JSON.parse(readFileSync(path("review/moonsighting-clocks.json"))).sydney.verified;
const polarMoon=JSON.parse(readFileSync(path("moonsighting-polar.json")));
const kinds={public:["Institutional calendar","Kurum takvimi"],local:["Local mosque or centre","Yerel cami veya merkez"],contrast:["Regional comparison only","Yalnızca bölgesel karşılaştırma"],relay:["Third-party table or software","Aktarılan takvim veya yazılım"],provider:["Provider calculator","Sağlayıcının hesaplayıcısı"]};
const events=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha","Total"];
const trEvents=["Sabah (Fajr)","Güneş","Öğle","İkindi","Akşam","Yatsı","Toplam"];
const esc=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
export function stats(hist){
 let n=0,exact=0,one=0,two=0,early=0,late=0,sum=0,max=0;
 for(const [delta,count] of hist.flatMap(h=>Object.entries(h))){
  const d=Math.abs(delta);
  n+=count; sum+=d*count; max=Math.max(max,d);
  if(d===0)exact+=count;
  if(d<=1)one+=count;
  if(d<=2)two+=count;
  if(delta<0)early+=count;
  if(delta>0)late+=count;
 }
 return [n,exact,one,two,early,late,n?(sum/n).toFixed(3):null,n?max:null];
}
function scores(s,hist=data[s].hist){
 return [...hist.map(h=>stats([h])),stats(hist)];
}
function csv(name,methods,variant){
 const rows=["method,source_type,preview,start,end,locations,location_days,event,compared,exact,within_1,within_2,early,late,mean_abs_minutes,max_abs_minutes"];
 for(const s of methods){
  const {start,end,locations,days}=data[s];
  scores(s,variant).forEach((row,i)=>rows.push([variant?name:s,calendars[s][0],!!variant,start,end,locations,days,events[i],...row].join(",")));
 }
 writeFileSync(path(name+".csv"),rows.join("\n")+"\n");
}
function panel(slug,labels,lang){
 const tr=lang==="tr",t=(a,b)=>tr?b:a;
 const fmt=(n,d=0)=>Number(n).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d});
 const link=(url,title)=>'<a href="'+esc(url)+'">'+esc(title)+'</a>';
 const date=s=>new Date(s).toLocaleDateString(lang,{timeZone:"UTC",dateStyle:"medium"});
 const range=({start,end})=>date(start)+(start===end?"":" – "+date(end));
 const type=s=>kinds[calendars[s][0]][+tr];
 const cell=v=>"<td>"+v+"</td>";
 const row=(name,[n,x,a,b,e,l,m,h],before="")=>{
  const rate=k=>n?(k===n?fmt(100):k===0?fmt(0):k/n>=.99995?"&gt;"+fmt(99.99,2):k/n<.00005?"&lt;"+fmt(.01,2):fmt(k*100/n,2))+"%":"—";
  return '<tr><th scope="row">'+name+'</th>'+before+[fmt(n),rate(x),rate(a),rate(b),...(slug?[n?fmt(e):"—",n?fmt(l):"—"]:[]),n?fmt(m,2):"—",n?fmt(h):"—"].map(cell).join("")+"</tr>";
 };
 const heads=[...(slug?[t("Event","Vakit")]:[t("Method","Yöntem"),t("Reference","Referans"),t("Sample","Örneklem"),t("Events covered","Vakit türü")]),t("Compared","Ölçüm"),t("Exact","Birebir"),"±1","±2",...(slug?[t("Earlier","Erken"),t("Later","Geç")]:[]),t("Mean |Δ|","Ort. |Δ|"),t("Max |Δ|","En büyük |Δ|")];
 const table=rows=>'<div class="scroll" tabindex="0"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 let html='<section class="panel calendar-panel" lang="'+lang+'">';
 if(slug){
  const [,org,url,pub,source,en,place,note,translation]=calendars[slug];
  const archive=testArchives[slug];
  const d=data[slug];
  html+='<h2>'+t("Comparison by prayer time","Vakit bazında karşılaştırma")+'</h2><p><strong>'+type(slug)+'</strong> · '+esc(t(en,place))+' · '+range(d)+' · '+fmt(d.days)+t(" location-days"," konum-gün")+'</p>'+
   '<p>'+t("Institution or provider","Kurum veya sağlayıcı")+' · '+link(url,org)+' &nbsp; '+(archive?t("Official calendar","Resmî takvim"):t("Calendar","Takvim"))+' · '+link(source,pub)+'</p>'+
   (archive?'<p>'+t("Test data archive","Test verisi arşivi")+' · '+link(archive.url,archive.label)+'</p>':"")+'<p>'+esc(t(note,translation))+'</p>'+
   (slug==="kemenag"?'<p>'+link("https://dki.kemenag.go.id/storage/files/Jadwal%20Imsakiyah%202026%20%281%29.pdf#page=1",t("DKI Jakarta official Ramadan calendar","Cakarta resmî Ramazan takvimi"))+" · "+link("https://dki.kemenag.go.id/berita/pemerintah-tetapkan-1-ramadan-1447-h-jatuh-pada-19-februari-2026-0pIkk",t("Start date","Başlangıç tarihi"))+'</p><p>'+t("All 180 times from 19 February to 20 March 2026 match the archive exactly. Eight more dates are corroborated by indexed SIMAS city pages. The remaining 327 rely on the archive alone. We count each day once.","19 Şubat–20 Mart 2026 arasındaki 180 vaktin tamamı arşivle birebir aynı. SIMAS’ın dizin kopyalarında sekiz tarihi daha doğruladık. Kalan 327 gün için yalnızca arşivi kullandık. Her günü bir kez saydık.")+'</p>':"")+
   (slug==="kemenag"?'<p>'+link("../research.html?lang="+lang+"#method-kemenag",t("Check the eight SIMAS dates","Sekiz SIMAS tarihini incele"))+'</p>':"")+
   (slug==="diyanet"?'<p>'+t("We compare published Imsak with Fajr. Both fields coincide in this profile.","Diyanet’in yayımladığı imsak saatini hesaplanan sabah vaktiyle karşılaştırdık. Bu profilde imsak ve sabah aynı saattir.")+'</p>':d.hist[0]&&Object.keys(d.hist[0]).length?'<p>'+t("Fajr is the start of the dawn prayer. The separate imsak field is ten minutes earlier and is excluded.","Sabah satırında namazın başlangıcı olan fajr değerini kullandık. On dakika önceki ayrı imsak değerini karşılaştırmaya katmadık.")+'</p>':"")+
   (slug==="diyanet"?'<p>'+link("../research.html?lang="+lang+"#regions",t("Review local clocks and raw counts","Yerel saat kontrolü ve ham sayılar"))+'</p>':"")+
   table(scores(slug).map((r,i)=>row(t(events,trEvents)[i],r)).join(""))+
   '<p>'+t("Earlier and later count AzanAir readings relative to the reference. A dash means no comparable reading.","Erken ve geç sütunları AzanAir’in referanstan önce ve sonra verdiği vakitleri sayar. Çizgi, karşılaştırılabilir veri olmadığını gösterir.")+'</p>';
  if(slug==="mwl"){
   html+='<h3>'+t("Athens","Atina")+' · 2024–26</h3><p>'+
    t("At both the printed coordinates and catalog point 2WFPN, all 6,576 times were within two minutes of the local IslamicFinder calendars using MWL 18°/17°. At the printed coordinates 948 of 1,096 Fajr times were within one minute.",
    "MWL 18°/17° kullanan yerel IslamicFinder takvimleriyle karşılaştırmada hem takvim koordinatlarında hem katalogdaki 2WFPN noktasında 6.576 vaktin tamamı iki dakika içinde kaldı. Takvim koordinatlarında 1.096 sabahın 948’i bir dakika içinde kaldı.")+" "+
    link("../research.html?lang="+lang+"#londonStudy",t("Sources and results","Kaynaklar ve sonuçlar"))+"</p>";
   html+='<h3>'+t("Local trial inside the M25","M25 içindeki Londra için yerel deneme")+'</h3><p>'+
    t("The London Unified Prayer Timetable uses Charing Cross, regional allowances and UK twilight observations. Its 2027 calendar matches East London Mosque on every date. In 2025 both Asr options and the other events were within two minutes on all 365 days. For 2026–32 the separate local trial matched each event within one minute over 2,557 days, including 2026 calibration. The general MWL score above is unchanged.",
    "Londra ortak takvimi Charing Cross noktasını, bölgesel dakika paylarını ve Birleşik Krallık’taki alacakaranlık gözlemlerini kullanır. 2027 tablosu her gün East London Mosque ile eşleşti. 2025’te 365 günün tamamında her iki ikindi seçeneği ve diğer vakitler iki dakika içinde kaldı. 2026–32 yerel denemesinde, modelin kurulduğu 2026 dahil 2.557 günün her birinde altı vakit bir dakika içinde kaldı. Yukarıdaki genel MWL puanı değişmedi.")+
    '</p><p><code>calculateLondonTimetableTrial({date, madhab})</code> · '+
    link("https://londonsalahtimes.com/technical/","LUPT")+" · "+link("https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained","ELM")+" · "+
    link("../research.html?lang="+lang+"#londonStudy",t("Yearly results","Yıllık sonuçlar"))+"</p>";
  }
  if(slug==="singapore"){
   html+='<h3>'+t("Singapore preview · round up","Singapur önizlemesi · yukarı yuvarlama")+'</h3>'+
    '<p><code>singaporeProfile: "upward"</code> · '+t("Round every clock up to the next whole minute when seconds remain. Add one minute at noon.","Saniye kalırsa tüm saatleri bir üst dakikaya yuvarla. Öğleye bir dakika ekle.")+'</p>'+
    table(scores(slug,d.upward).map((r,i)=>row(t(events,trEvents)[i],r)).join(""))+
    link("../calendar/singapore-upward.csv",t("Download preview (CSV)","Önizlemeyi indir (CSV)"));
  }
  if(slug==="moonsighting"||slug==="isna"){
   html+='<h3>'+t("ISNA Canada · local comparison","ISNA Kanada · yerel karşılaştırma")+'</h3><p>'+
    t("The Mississauga and Toronto calendars differ by year and mosque. We tested the Moonsighting General twilight rule with both Asr conventions. The results are separate from the main score.",
      "Mississauga ve Toronto takvimleri yıla ve camiye göre farklılık gösteriyor. Moonsighting genel şafak kuralını iki ikindi seçeneğiyle sınadık. Sonuçları ana puandan ayrı tuttuk.")+
    ' '+link("../research.html?lang="+lang+"#canadaStudy",t("Five calendars by prayer time","Vakitlere göre beş takvim"))+'</p>';
  }
  if(slug==="moonsighting"){
   const dual=JSON.parse(readFileSync(path("review/moon65.json")));
   html+='<h3>'+t("General twilight with standard Asr","Genel şafak ve standart ikindi")+'</h3><p>'+
    t("Printing both Asr columns in option 0 lets us check General twilight and standard Asr together. For London in 2026, the original General twilight calculation matches 365 of 365 Isha times within one minute here, compared with 102 against option 2. Both institutional tables agree for the other five events. With the general-standard margins, all six events match within one minute on all 365 days.",
    "0 numaralı seçenekte iki ikindi sütununu yazdırarak genel şafak ile standart ikindiyi birlikte kontrol ettik. Londra 2026’da varsayılan genel şafak hesabı bu takvimde 365 yatsının tamamıyla, 2 numaralı takvimde ise 102’siyle bir dakika içinde eşleşiyor. Kurumun iki çizelgesinde diğer beş vakit aynı. general-standard paylarıyla altı vaktin tamamı 365 gün boyunca bir dakika içinde kalıyor.")+
    ' '+link(dual.rows[0].url,t("London · both Asr columns","Londra · iki ikindi sütunu"))+' · '+link("../calendar/review/moon65.json",t("Ten cities","On şehir"))+'</p>';
   html+='<h3>'+t("Method 2 preview · same London calendar","2 numaralı seçenek · aynı Londra takvimiyle önizleme")+'</h3>'+
    '<p>'+t("The first table uses General twilight. This preview uses red twilight, standard Asr and margins of five minutes for Dhuhr and three for Maghrib. Both tables use the same 365 days. This comparison informed the option and is not an independent validation.",
    "İlk tablo genel şafak ayarını kullanıyor. Bu önizlemede kırmızı şafak, standart ikindi, öğle için beş ve akşam için üç dakika pay kullanıldı. Her iki tablo aynı 365 günü kapsıyor. Bu örneklem seçeneğin geliştirilmesinde kullanıldığı için bağımsız doğrulama sayılmaz.")+'</p>'+
    table(scores(slug,d.method2).map((r,i)=>row(t(events,trEvents)[i],r)).join(""))+
    '<p><code>moonsightingProfile: "method-2"</code> · '+link("../calendar/moonsighting-2.csv",t("Preview CSV","Önizleme CSV"))+'</p>';
  }
  if(slug==="moonsighting"){
   html+='<h3>'+t("Hanafi previews · 2027","Hanefî önizlemeleri · 2027")+'</h3><p>'+
    t("With Hanafi Asr, method-0 uses General twilight and method-1 uses white twilight. Both add the same margins as option 2. In Berlin, Cape Town and Tokyo each matched 365/365 for every event within one minute.",
    "Hanefî ikindiyle method-0 genel, method-1 beyaz şafağı kullanır. İkisi de 2 numaralı seçenekle aynı payları ekler. Berlin, Cape Town ve Tokyo’da her iki profil de her vakitte bir dakika içinde 365/365 eşleşti.")+
    ' '+link("../research.html?lang="+t("en","tr")+"#polarStudy",t("Six-city comparison","Altı şehir karşılaştırması"))+'</p>';
   const control=reviewedSydney.profile;
   html+='<h3>'+t("Method 2 · Sydney 2026 · separate validation","2 numaralı seçenek · Sidney 2026 · ayrı doğrulama")+'</h3>'+
    '<p>−33.8688, 151.2093 · Australia/Sydney · '+link("https://www.moonsighting.com/pray.php", "Moonsighting.com")+'</p>'+
    '<p>'+t("After converting the reference to local time, the default matched 1,095/2,190 within one minute and method 2 matched 2,190/2,190. Raw counts were 1,089 and 2,178. We added an hour to the reference on 4 April and subtracted one on 3 October, keeping all dates. The provider’s internal cause is unknown.",
    "Referansı yerel saate çevirdiğimizde bir dakika içinde varsayılan 1.095/2.190, yöntem 2 ise 2.190/2.190 eşleşme sağladı. Ham sayılar 1.089 ve 2.178 idi. 4 Nisan’da referansa bir saat ekledik, 3 Ekim’de bir saat çıkardık. Tüm tarihler korundu. Sağlayıcıdaki neden bilinmiyor.")+
    ' '+link("https://www.nsw.gov.au/about-nsw/daylight-saving","NSW")+' · '+link("https://www.timeanddate.com/time/change/australia/sydney?year=2026",t("Sydney clock changes","Sidney saat değişimleri"))+'</p>'+
    table(scores(slug,control).map((r,i)=>row(t(events,trEvents)[i],r)).join(""))+
    '<p>'+link("../calendar/moonsighting-sydney.csv",t("Raw CSV","Ham CSV"))+' · '+link("../calendar/moonsighting-sydney-local.csv",t("Local CSV","Yerel CSV"))+'</p>';
  }
  if(slug==="moonsighting"){
   const polarTable = rows => {
    const cols=[t("Event","Vakit"),t("Compared","Ölçüm"),t("Default ±1 min","Varsayılan ±1 dk"),t("Preview ±1 min","Önizleme ±1 dk"),t("Left tolerance","Sınırı aşan eski eşleşme")];
    const fields=["n","base","preview","lost"];
    const total=Object.fromEntries(fields.map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]));
    return '<div class="scroll" tabindex="0"><table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join("")+'</tr></thead><tbody>'+
      [...rows,total].map((r,i)=>'<tr><th scope="row">'+t(events,trEvents)[i]+'</th>'+fields.map(k=>cell(fmt(r[k]))).join("")+'</tr>').join("")+'</tbody></table></div>';
   };
   html+='<h3 id="polar-'+lang+'">'+t("Polar regions · 21 locations in 2027","Kutup bölgeleri · 2027 yılında 21 konum")+'</h3><p>'+
    t("We checked 7,665 days at the 21 locations affected by the noon margin. The provider left 5,797 clocks blank. The table counts only published clocks, including conflicting times. The preview keeps both local −18° crossings during polar night when they surround the estimated sunrise and Maghrib.",
    "Öğle payından etkilenen 21 konumda toplam 7.665 günü kontrol ettik. Sağlayıcı 5.797 vakti boş bıraktı. Çelişkili saatler dahil, yalnızca yayımlanan vakitleri saydık. Önizleme kutup gecesinde yerel −18° geçişleri tahminî doğuştan önce ve akşamdan sonra gerçekleşiyorsa ikisini de korur.")+
    '</p>'+polarTable(polarMoon.annual)+
    '<p>'+t("Of 2,935 preview misses, at least 211 are unavoidable with strict prayer order. On dates with all available clocks in order, 35,849 of 38,131 matched within one minute (94.02%).",
    "Önizlemede sınır dışında kalan 2.935 vaktin en az 211’i vakit sırası korunarak eşleştirilemiyor. Yayımlanmış saatlerin sıralı olduğu günlerde 38.131 vaktin 35.849’u bir dakika içinde eşleşti (%94,02).")+
    ' '+link("../calendar/moonsighting-polar-annual.csv",t("Annual breakdown by location (CSV)","Konum bazında yıllık sonuçlar (CSV)"))+'</p><p>'+
    t("All 741 local calculations outside the provider tolerance agreed with PyEphem within one minute. For 240 readings the two tolerance ranges do not overlap. Together with 209 separate Dhuhr–Asr conflicts, this limits annual agreement to 98.88% if we preserve prayer order and the tested solar model within one minute. Actual agreement is 92.70%.",
    "Sağlayıcının toleransı dışında kalan 741 yerel hesabın tamamı PyEphem ile bir dakika içinde eşleşti. 240 vakitte iki tolerans aralığı kesişmiyor. Bunlara 209 ayrı öğle–ikindi çelişkisi eklendiğinde, vakit sırasını ve test edilen güneş modelini bir dakika içinde koruyarak ulaşılabilecek yıllık uyum en fazla %98,88. Ölçülen uyum %92,70.")+
    ' '+link("../calendar/moonsighting-geometry.json",t("Geometry check (JSON)","Astronomi kontrolü (JSON)"))+'</p><h4>'+t("The 118 days with a latitude change","Enlemin değiştiği 118 gün")+'</h4><p>'+
    t("On 14 days the preview first needed a substitute latitude. On 104 it shifted an existing estimate. A five-minute delay made Dhuhr coincide with Asr, so the search moved 0.5° closer to the equator. On 59 days only Asr needed substitution. On 33 days the provider lists Asr at least two minutes before Dhuhr. Strict ordering limits agreement to at most 557 of 590 clocks within one minute. The default stays unchanged.",
    "Önizlemede 14 gün ilk kez takdire geçildi, 104 gün mevcut takdir enlemi değişti. Beş dakikalık pay öğleyi ikindiyle çakıştırdığı için hesap ekvatora 0,5° yaklaştı. 59 gün yalnızca ikindi için takdir gerekti. Sağlayıcı 33 günde ikindiyi öğleden en az iki dakika önce gösteriyor. Vakit sırasını koruyunca 590 vaktin en fazla 557’si bir dakika içinde eşleşebilir. Varsayılan profil korundu.")+
    '</p>'+polarTable(polarMoon.moved)+'<p>'+link("../calendar/moonsighting-polar.csv",t("118 daily comparisons (CSV)","118 günlük karşılaştırma (CSV)"))+
    ' · '+t("Signed minutes are AzanAir minus provider. Empty cells indicate missing clocks. Trial limits the noon margin to four minutes at the old latitude.",
    "Dakika farkı AzanAir eksi sağlayıcıdır. Boş hücreler eksik vakitleri gösterir. Trial sütunları eski enlemde öğle payını dört dakikayla sınırlayan denemedir.")+'</p>';
  }
  if(d.points)html+='<details><summary>'+t("Calculation coordinates and time zones","Hesaplama koordinatları ve saat dilimleri")+'</summary><ul>'+d.points.map(([id,name,lat,lon,tz])=>'<li>'+esc(name)+(id===name?"":" ("+esc(id)+")")+" · "+lat+", "+lon+" · "+esc(tz)+'</li>').join("")+'</ul></details>';
 }else{
  html+='<h2>'+t("Published samples","Yayımlanan takvimlerden örnekler")+'</h2><p>'+t("Select a method for individual prayers and sources. The Bahrain table is a contrast only. France uses a third-party calculator.","Vakitleri ve kaynakları görmek için yöntemi seçin. Bahreyn farklı kurallar kullanıyor. Fransa verileri bağımsız bir hesaplayıcıdan geliyor.")+'</p>'+
   table(Object.keys(data).map(s=>{
    const d=data[s],name=(labels[s]||"Diyanet").split(" · ").at(tr?-1:0);
    const href=(s==="diyanet"?"diyanet/index":"methods/"+s)+".html?lang="+lang+"#calendar";
    return row(link(href,name),stats(d.hist),cell(type(s))+cell(esc(calendars[s][tr?6:5])+"<small>"+range(d)+"</small>")+cell(d.hist.filter(h=>Object.keys(h).length).length+"/6"));
   }).join(""));
 }
 if(!slug)html+='<p>'+link("methods/moonsighting.html?lang="+lang+"#calendar", t("Moonsighting method 2 preview · London, Sydney and 21 polar locations","Moonsighting 2 önizlemesi · Londra, Sidney ve 21 kutup konumu"))+
   ' · '+t("The summary counts the default profile only. Diyanet uses reviewed reference clocks.","Özette yalnızca varsayılan profil sayıldı. Diyanet için kontrol edilmiş referans saatlerini kullandık.")+'</p>';
 html+=reviewPanel(slug,lang,link,fmt);
 return html+'<p class="note">'+t("±1 and ±2 include exact matches. Mean and maximum absolute differences use minutes on the local clock. Each observation counts once.","±1 ve ±2 dakika birebir eşleşmeleri içerir. Ortalama ve en büyük mutlak fark yerel saate göre dakika cinsindendir. Her ölçüm bir kez sayılır.")+'</p><p class="calendar-advice">'+t("If unsure, check the official timetable for your location or ask your local religious authority.","Emin değilseniz bulunduğunuz yerin resmî namaz vakitlerini kontrol edin veya yerel dinî kuruma danışın.")+'</p>'+link((slug?"../":"")+"calendar/"+(slug||"summary")+".csv",t("Download counts (CSV)","Sayıları indir (CSV)"))+" · "+(slug?link("../accuracy.html?lang="+lang+"#calendars",t("All methods","Tüm yöntemler")):link("#world",t("Diyanet by continent","Kıtalara göre Diyanet")))+"</section>";
}
export function calendarPanel(s){
 if(s==="moonsighting"){
  const {start,end,locations,days,method2}=data[s];
  const rows=["method,source_type,preview,start,end,locations,location_days,event,compared,exact,within_1,within_2,early,late,mean_abs_minutes,max_abs_minutes"];
  scores(s,method2).forEach((row,i)=>rows.push(["moonsighting-2","provider",true,start,end,locations,days,events[i],...row].join(",")));
  const control=[rows[0]],local=[rows[0]];
  for(const key of ["default","method-2"]){
   const variant=key==="method-2";
   scores(s,reviewedSydney[variant?"profile":"baseline"]).forEach((row,i)=>local.push([variant?"moonsighting-2":s,"provider",variant,start,end,1,365,events[i],...row].join(",")));
   scores(s,sydney[key]).forEach((row,i)=>control.push([variant?"moonsighting-2":s,"provider",variant,start,end,1,365,events[i],...row].join(",")));
  }
  writeFileSync(path("moonsighting-sydney-local.csv"),local.join("\n")+"\n");
  writeFileSync(path("moonsighting-sydney.csv"),control.join("\n")+"\n");
  writeFileSync(path("moonsighting-2.csv"),rows.join("\n")+"\n");
 }
 if(s==="singapore")csv("singapore-upward",[s],data[s].upward);
 csv(s,[s]);
 return '<div id="calendar">'+panel(s,null,"en")+panel(s,null,"tr")+"</div>";
}
export function calendarIndex(labels){
 csv("summary",Object.keys(data));
 return '<template id="calendar-summary"><div id="calendars">'+panel(null,labels,"en")+panel(null,labels,"tr")+"</div></template>";
}
