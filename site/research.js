// The same reviewed counts generate both the tables and the downloadable CSV.
const {methods:profiles,areas,countries,previews,zoneRows}=reportData;
let placeMethod="diyanet",placeQuery="",clockVersion="verified";
const reviewedById=new Map(reportData.verifiedClocks.sites.map(r=>[r.id,r]));
const refreshedCities=new Map(reportData.annualClocks.sites.filter(r=>r.revisions[60]||r.revisions[-60]).map(r=>[r.city,r]));
const districtPair=reportData.transitionCoverage.pair;
function placeVersion(d){
 if(clockVersion==="verified"&&d.method==="diyanet"&&d.districtKey===districtPair.after.id){
  const row=districtPair.after;
  return {...d,name:d.name+" · 33439",events:row.original.map(c=>[row.days,c[0],c[1]]),windows:row.original.map(c=>c.slice(2))};
 }
 const verified=clockVersion==="verified"&&reviewedById.get(d.clockId);
 if(verified)return {...d,hour:0,name:d.name+" · "+verified.id,events:verified.verified.map(r=>r.slice(0,3)),windows:verified.verified.map(r=>r.slice(3))};
 const row=clockVersion!=="archive"&&d.method==="diyanet"&&refreshedCities.get(d.name);
 return row?{...d,hour:row.hour,events:row.current.map(r=>r.slice(0,3)),windows:row.current.map(r=>r.slice(3))}:d;
}
// NA, SA and AF can identify either a continent or a country.
const versionRows=(code,scope)=>{
 const original=reportData.tolerance[scope][code];
 if(clockVersion==="verified"){
  if(scope==="regions"&&["world","AS"].includes(code)){
   const g=reportData.transitionCoverage.groups[code];
   return g.original.events.map(c=>[g.days,...c]);
  }
  if(scope==="country"&&code==="AZ")return original.map(([days,...a],i)=>[days,...a.map((v,j)=>
   v+districtPair.after.original[i][j]-districtPair.before.original[i][j])]);
 }
 const correction=study=>study.byScope[scope].includes(code)?study.summary[code]:undefined;
 const annual=correction(reportData.annualClocks);
 return clockVersion==="verified"?correction(reportData.verifiedClocks)?.verified??annual?.current??original:
   annual?.[clockVersion]??original;
};
let selected=-1,below=false,query="",area="all";
const methodLink=id=>urlFor(id==="diyanet"?"diyanet/index.html":"methods/"+id+".html")+"#calendar";
const rate=(w,n)=>new Intl.NumberFormat(t("en","tr"),{style:"percent",maximumFractionDigits:2}).format(w/n);
const qualifies=([n,,w])=>n>0&&100*w>=99*n;
const total=events=>events.reduce(([n,w],[k,,j])=>[n+k,w+j],[0,0]);
const summary=events=>{const [n,w]=total(events);return rate(w,n)};
const selectedEvents=events=>selected<0?events:[events[selected]];
const regionLabels=()=>t(
 {EU:"Europe",NA:"North America",SA:"South America",AS:"Asia",AF:"Africa",OC:"Oceania",world:"World",americas:"Americas",TR:"Türkiye",US:"United States"},
 {EU:"Avrupa",NA:"Kuzey Amerika",SA:"Güney Amerika",AS:"Asya",AF:"Afrika",OC:"Okyanusya",world:"Dünya",americas:"Amerika",TR:"Türkiye",US:"ABD"});
const kinds=()=>t({public:"Institution",local:"Local timetable",relay:"Third party",provider:"Provider",contrast:"Different rules"},
 {public:"Kurum",local:"Yerel takvim",relay:"Üçüncü taraf",provider:"Sağlayıcı",contrast:"Farklı kural"});
function eventCell([n,x,w],contrast,tol){
 if(!n)return '<td class="no-data" aria-label="'+t("No observation","Ölçüm yok")+'">—</td>';
 const good=100*w>=99*n;
 const gap=Math.ceil(99*n/100)-w;
 const text=(x===null?"":t("Exact ","Birebir ")+fmt(x)+" · ")+minuteLabel(tol)+" · "+fmt(w)+"/"+fmt(n)+
  (contrast?"":gap>0?t(" · Short by "," · Eksik ")+fmt(gap):t(" · Target met"," · Hedef sağlandı"));
 return '<td class="score '+(contrast?"neutral":good?"hit":"shortfall")+'" title="'+text+'"><strong>'+rate(w,n)+'</strong><small>'+fmt(w)+' / '+fmt(n)+'</small></td>';
}
function comparison(rows,first,where,context){
 const labels=selectedEvents(eventLabels());
 const head=[first,where,...labels,...(selected<0?[t("All clocks","Toplam")]:[])];
 const body=rows.map(d=>{
  const events=selectedEvents(d.events), contrast=d.type==="contrast";
  const values=events.map(e=>eventCell(e,contrast,["askeranRows","Canada","Malaysia 2019","Kulim","Sungai Petani","KDH02","Tracy 2026","Austin 2026","JAKIM 2020–24","JAKIM 2025","JAKIM · 2025","transfer","Oakbrook","Jakarta","Diyanet","overview","ditibRelay","combinedNoon","africaPoints","springWeek","printedWeek","noonForecast","indexedComparison","dohaPreview","dohaPoints","moonWorldTable","my27Table","jakimAnnual","JAKIM","JAKIM · "+t("City","Şehir"),"austin","minneapolis","Selangor","selangorReuse","mwlAthens","tunisiaYears","moscowLocal","londonUnified","ammanPreview","moroccoPreview","moroccoGuard",t("Places","Konumlar")].includes(context)?minutes:1)).join("");
  return '<tr><th scope="row">'+d.label+'</th><td>'+d.place+'</td>'+values+(selected<0?'<td class="aggregate">'+summary(d.events)+'</td>':"")+"</tr>";
 }).join("");
 return '<div class="scroll" tabindex="0" role="region" aria-label="'+context+'"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+body+'</tbody></table></div>'+
 (!rows.length?'<p role="status">'+t("No matching rows.","Bu filtreye uyan satır yok.")+'</p>':"");
}
function locations(d){
 return fmt(d.locations)+" / "+fmt(d.catalog)+'<small>'+fmt(d.days)+t(" location-days"," konum-gün")+(d.missing?" · "+fmt(d.missing)+t(" missing"," eksik"):"")+"</small>";
}
function countryTable(){
 const display=new Intl.DisplayNames(t("en","tr"),{type:"region"});
 const name=d=>display.of(d.code)||d.code;
 const lower=s=>s.toLocaleLowerCase(t("en","tr")).normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ı","i");
 const visible=countries.map(d=>scored(d,versionRows(d.code,"country"))).filter(d=>(area==="all"||area===d.region)&&lower(name(d)+" "+d.code).includes(lower(query.trim())))
  .filter(matches).sort((a,b)=>name(a).localeCompare(name(b),t("en","tr")));
 byId("countryCount").textContent=fmt(visible.length)+" / "+fmt(countries.length);
 byId("countryTable").innerHTML=comparison(visible.map(d=>({...d,label:name(d)+'<small>'+d.code+' · '+regionLabels()[d.region]+'</small>',place:locations(d)})),
  t("Country or territory","Ülke veya bölge"),t("Sample / catalog","Örnek / katalog"),"Diyanet");
}
function placeTable(){
 const fold=s=>s.toLocaleLowerCase(t("en","tr")).normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ı","i");
 const places=reportData.places.map(placeVersion).filter(d=>d.method===placeMethod&&fold(d.name+" "+d.code).includes(fold(placeQuery.trim()))).map(d=>({...scored(d,d.events.map((e,i)=>[...e,...d.windows[i]])),type:profiles.find(p=>p.id===d.method).type}))
  .filter(matches).sort((a,b)=>a.name.localeCompare(b.name,t("en","tr")));
 byId("placeWindow").textContent=minuteLabel(minutes);
 byId("placeCount").textContent=fmt(places.length);
 byId("placeTable").innerHTML=comparison(places.map(d=>({...d,
  label:d.name.replaceAll("&","&amp;").replaceAll("<","&lt;"),
  place:fmt(d.days)+t(" days"," gün")+"<small>"+d.start+(d.end===d.start?"":" – "+d.end)+"</small>"+(d.hour?"<small>"+fmt(d.hour)+t(" days · ≈1 h"," gün · ≈1 sa")+"</small>":"")})),
  t("Place","Konum"),t("Sample","Örneklem"),t("Places","Konumlar"));
}
function matches(d){
 return !below||d.type!=="contrast"&&selectedEvents(d.events).some(e=>e[0]&&!qualifies(e));
}
function limits(visible,index){
 const head=t(["Method","Event","Verified / observed","Incompatible","Upper bound"],["Yöntem","Vakit","Doğrulanan / ölçülen","Bağdaşmayan","Üst sınır"]);
 const events=eventLabels();
 const rows=reportData.conflicts.flatMap(c=>{
  const d=visible.find(p=>p.id===c.id);
  if(!d||(selected>=0&&selected!==c.i))return [];
  return ['<tr><th scope="row"><a href="'+methodLink(c.id)+'">'+d.names[index]+'</a></th><td>'+events[c.i]+'</td><td>'+fmt(c.verified)+' / '+fmt(c.n)+'</td><td>'+fmt(c.disjoint)+'</td><td>'+rate(c.n-c.disjoint,c.n)+'<small>'+fmt(c.n-c.disjoint)+' / '+fmt(c.n)+'</small></td></tr>'];
 });
 byId("boundPanel").hidden=!rows.length;
 byId("boundsCount").textContent=fmt(rows.length);
 byId("limitTable").innerHTML='<div class="scroll" tabindex="0" role="region" aria-label="PyEphem"><table><thead><tr>'+
  head.map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>';
}
function neighbourCheck(as){
 const {witnesses,eligible,total,conflicts}=reportData.neighbours;
 const head=t(["Catalog IDs","Distance (km)","Minimum gap (min)","Maximum gap (min)","Largest calculated gap (min)"],
 ["Katalog kimlikleri","Uzaklık (km)","En az fark (dk)","En çok fark (dk)","Hesapta en çok fark (dk)"]);
 const rows=witnesses.map(p=>{
  const gaps=p.ranges.flat().map(Math.abs);
  return '<tr><th scope="row">'+p.ids.join(" / ")+'</th><td>'+p.km.toLocaleString(t("en","tr"))+'</td><td>'+Math.min(...gaps)+'</td><td>'+Math.max(...gaps)+'</td><td>'+Math.max(...p.engineMax)+'</td></tr>';
 });
 return '<h4>'+t("Neighbouring calendars","Yakın konumların takvimleri")+'</h4><p>'+
  t("We compared "+total+" pairs within 50 km in the same country and civil time zone among "+eligible+" complete 2027 calendars. In "+conflicts+" pairs, all in Mongolia, every day showed a 50–70 minute gap in the same direction across all six events. The two Билүү records are 3.3 km apart.",
    "2027 yılı tam olan "+eligible+" takvimde aynı ülkede ve saat diliminde, arası en fazla 50 km olan "+total+" çifti karşılaştırdık. Tümü Moğolistan’da bulunan "+conflicts+" çiftte her gün altı vakit birden aynı yönde 50–70 dakika ayrıldı. İki Билүү kaydı arasında 3,3 km var.")+
  '</p><div id="nearbyClocks" class="scroll" tabindex="0"><table><thead><tr>'+head.map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("The five pairs above share no sites. If predictions for each pair differ by less than 50 minutes, at least one must miss by more than a minute every day. That limits Asian agreement per event to ",
    "Yukarıdaki beş çiftte hiçbir konum iki kez kullanılmadı. Her çift için tahminler arasındaki fark 50 dakikadan azsa her gün en az bir sonuç bir dakikalık sınırı aşar. Bu koşulda Asya’da vakit başına üst sınır ")+
  rate(as.observed-witnesses.length*365,as.observed)+t(". This separate bound does not identify which clock is correct.",". Bu ayrı sınır hangi saatin doğru olduğunu belirlemez.")+
  ' <a href="calendar/review/nearby-clocks.json">JSON</a></p>';
}
function eveningStudy(){
 const head=t(["Area or site","Days","Moving Sun","Declination at transit","Declination at 00:00 UTC"],
  ["Bölge veya konum","Gün","Hareketli Güneş","Geçiş anındaki dik açıklık","UTC 00.00 dik açıklığı"]);
 const rows=reportData.eveningTrials.map(r=>'<tr><th scope="row">'+(regionLabels()[r.id]||r.id)+'</th><td>'+fmt(r.days)+'</td>'+r.within.map(n=>'<td>'+fmt(n)+'</td>').join("")+'</tr>');
 return '<h4>'+t("When is solar declination sampled?","Güneşin dik açıklığı hangi anda alınıyor?")+'</h4><p>'+
  t("For Maghrib, we held solar noon, the horizon and the seven-minute margin fixed. The counts show how often each version agreed with the archive within a minute. The four locations are already in the Asia row.",
    "Akşam hesabında güneş öğlesini, ufku ve yedi dakikalık payı sabit tuttuk. Sayılar her seçeneğin arşive en fazla bir dakika uzak olduğu günleri gösteriyor. Dört konum Asya satırına zaten dahil.")+
  '</p><div id="eveningStudy" class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("The remaining 37 conflicts were sunsets at two sites in Kazakhstan and one in Uzbekistan. Using the UTC day’s opening declination resolved them all and reproduced the library’s 365 matches at each site. It resolved none of Pingxiang’s 147 sunset conflicts. These tests describe calendar conventions, not observations of the horizon.",
    "Kalan 37 fark Kazakistan’daki iki ve Özbekistan’daki bir konumun akşam vaktine ait. UTC günü başındaki dik açıklığı kullanınca 37 farkın tamamı düzeldi ve kütüphanedeki gibi her konumda 365 gün uyum sağlandı. Pingxiang’daki 147 akşam çelişkisinin hiçbiri bu yolla çözülmedi. Bu deneme takvim kurallarını karşılaştırıyor. Ufuk gözlemi içermiyor.")+'</p>';
}
function twilightStudy(){
 const head=t(["Region","Event","Raw crossing","Hour gaps","Moving Sun","Transit","UTC of transit","UTC of mean noon","Regional ceiling"],
  ["Bölge","Vakit","Ham geçiş","Saat farkı","Hareketli Güneş","Geçiş anı","Geçişin UTC günü","Ortalama öğlenin UTC günü","Bölgesel üst sınır"]);
 const rows=reportData.twilightRows.map(r=>{
  const count=n=>'<td>'+rate(n,r.days)+'<small>'+fmt(n)+' / '+fmt(r.days)+'</small></td>';
  return '<tr><th scope="row">'+regionLabels()[r.region]+'</th><td>'+eventLabels()[r.i]+'</td>'+count(r.raw)+'<td>'+fmt(r.offset)+'</td>'+r.adjusted.map(count).join("")+
   '<td>'+rate(r.ceiling,r.total)+'<small>'+fmt(r.ceiling)+' / '+fmt(r.total)+'</small></td></tr>';
 });
 return '<h4 id="twilightStudy">'+t("Fajr and Isha · independent solar check","İmsak ve yatsı · bağımsız güneş hesabı")+'</h4><p>'+
 t("We used sunrise, noon, Asr and Maghrib to flag one-hour differences without reading the two twilight times. We checked 73,870 dates in Asia and 10,220 in Oceania per event. We set aside 15,190 March–October dates at 44° N and above. The raw column compares each actual crossing calculated by PyEphem with the printed time.",
   "İmsak ve yatsıyı kullanmadan, diğer dört vaktin birlikte bir saat ayrıldığı günleri saptadık. Her vakit için Asya’da 73.870, Okyanusya’da 10.220 konum-günü inceledik. 44° kuzey ve üstünde mart–ekim arasındaki 15.190 konum-günü ayrı tuttuk. Ham sütun PyEphem ile hesaplanan geçişi basılı saatle karşılaştırıyor.")+
 '</p><p>'+t("The next four percentages adjust the comparison copy by the flagged hour. We compared the moving Sun with declination fixed at transit, at 00 UTC on the transit date or at 00 UTC on the mean solar noon date. The last column uses the unadjusted crossing and gives all untested dates full credit. It assumes the result must stay within 60 seconds of the crossing.",
  "Saat farkından sonraki dört yüzde için yalnız karşılaştırma kopyasında bir saati düzelttik. Hareketli Güneş hesabını, dik açıklığı üç farklı anda sabitleyerek karşılaştırdık. Bunlar öğle geçişi, geçişin UTC günü başı ve ortalama güneş öğlesinin UTC günü başı. Son sütun ham geçişe en fazla 60 saniye uzaklık şartıyla, incelenmeyen tüm günleri başarılı varsayıyor.")+
 '</p><div class="scroll" id="twilightTable" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
 t("The two UTC dates differed on 29 days in Rotorua, 41 in Waipukurau and 84 in Suva. Using the mean solar date recovered 37 dawns and 37 nightfalls in New Zealand. Suva matched either way. The library already selects the mean solar date. Its six clocks matched all 6,570 observations at these sites within a minute without any clock correction.",
 "İki UTC tarihi Rotorua’da 29, Waipukurau’da 41, Suva’da 84 gün ayrıldı. Ortalama güneş öğlesiyle günü seçince Yeni Zelanda’da 37 imsak ve 37 yatsı tekrar eşleşti. Suva’da iki seçenek de uydu. Kütüphane zaten ortalama güneş öğlesini kullanıyor. Bu üç konumda altı vaktin 6.570 ölçümü de saat düzeltmesi olmadan bir dakika içinde kaldı.")+
 ' <a href="https://aa.usno.navy.mil/faq/eqtime">USNO</a> · <a href="calendar/review/asia-oceania-solar.json">JSON</a></p>';
}
function daylightStudy(){
 const head=t(["Region","Event","Within one minute","Hour gaps","Other conflicts","Upper limit"],
   ["Bölge","Vakit","Bir dakika içinde","Saat farkları","Diğer çelişkiler","Üst sınır"]);
 const rows=reportData.daylightRows.map(d=>'<tr><th scope="row">'+regionLabels()[d.region]+'</th><td>'+eventLabels()[d.i]+'</td><td>'+fmt(d.near)+' / '+fmt(d.days)+'</td><td>'+fmt(d.shift)+'</td><td>'+fmt(d.residual)+'</td><td>'+rate(d.days-d.shift-d.residual,d.days)+'</td></tr>');
 return '<h4>'+t("Four daytime events across 272 locations","272 konumda dört gündüz vakti")+'</h4><p>'+
  t("PyEphem independently checked every day of 2027 at the original coordinates and local time. We rounded the model before comparing. For the upper limit we allowed any whole minute within 60 seconds of the unrounded model. A conflict means none lies within a minute of the timetable. Hour gaps require all four events to differ in the same direction by 57–63 minutes.",
    "PyEphem ile 2027’nin her gününü özgün koordinat ve yerel saatte kontrol ettik. Karşılaştırmada modeli dakikaya yuvarladık. Üst sınırda ise yuvarlanmamış modelden en çok 60 saniye uzaktaki her tam dakikayı kabul ettik. Bunların hiçbiri takvime bir dakika kadar yakın değilse çelişki var. Saat farkı sütununda dört vakit birden aynı yönde 57–63 dakika ayrılıyor.")+
  '</p><div id="daylightStudy" class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("These limits assume a fixed horizon, one-shadow Asr and the margins in the study. They do not measure Fajr or Isha. Of the 611 other conflicts, 574 occur at Pingxiang in Jiangxi.",
  "Bu sınırlar sabit ufuk, tek gölge ikindi ve araştırmadaki paylar için geçerli. Sabah ve yatsı bu kontrolde yok. Diğer 611 çelişkinin 574’ü Jiangxi’deki Pingxiang’da.")+
  ' <a href="calendar/review/daylight.json">JSON</a></p>';
}
function lastDawnTrials(){
 const labels=t({utc:"JPL at 00:00 UTC",actual:"JPL at the location",ephem:"PyEphem at the location"},
  {utc:"JPL · 00:00 UTC",actual:"JPL · konumda",ephem:"PyEphem · konumda"});
 const head=t(["2027 comparison","Event","Changed","Gained","Lost","Net"],
  ["2027 karşılaştırması","Vakit","Değişen","Kazanılan","Kaybedilen","Net"]);
 const rows=reportData.lastDawnTrials.flatMap(({mode,events})=>Object.entries(events).map(([key,v])=>
  '<tr><th scope="row">'+labels[mode]+'</th><td>'+eventLabels()[key==="fajr"?0:5]+'</td>'+
  [v.changed,v.gained,v.lost,v.gained-v.lost].map(x=>'<td>'+fmt(x)+'</td>').join("")+'</tr>'));
 return '<h4>'+t("When does the last dawn occur?","Son imsak hangi gün oluşuyor?")+'</h4><p>'+
  t("At 223 of 225 northern sites, the Sun stopped reaching 18° below the horizon for part of the summer. JPL and PyEphem agreed on all 892 nights bracketing the start and end. The dates differed from our calendar model at 51 sites.",
    "Kuzeydeki 225 konumdan 223’ünde yazın bir süre Güneş ufkun 18° altına inmedi. JPL ve PyEphem, dönemin başlangıç ve bitişini çevreleyen 892 gecenin tamamında aynı sonuca vardı. Tarihler 51 konumda takvim modelimizden ayrıldı.")+
  '</p><div id="lastDawnTrials" class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("We tested only the dates where a boundary moved and the adjacent dawn used for the calculation. Counts cover the full 750-site comparison. In Höshööt, Mongolia, the last dawn moved from 10 to 11 June and the JPL trial recovered 210 readings without losing any. In Ölgii the same rule lost 219. We kept the original model and civil clocks.",
    "Yalnız sınırın değiştiği günleri ve hesapta kullanılan komşu imsak vaktini değiştirdik. Sayılar 750 konumun tamamını kapsıyor. Moğolistan’ın Höşööt yerleşiminde son imsak 10 Haziran’dan 11 Haziran’a geçti. JPL denemesi burada kayıpsız 210 eşleşme kazandırdı. Aynı kural Ölgiy’de 219 eşleşmeyi bozdu. Mevcut modeli ve yerel saatleri koruduk.")+
  ' <a href="https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/">IGMG</a> · <a href="https://rhodesmill.org/skyfield/planets.html">JPL DE421</a> · <a href="calendar/review/last-dawn-jpl.json">JSON</a></p>';
}
function clockCeilings(){
 const head=t(["Region","Sites checked","Days checked","Six-clock gaps","Regional ceiling per clock"],
   ["Bölge","Konum","Konum-gün","Altı vakitte fark","Vakit başına üst sınır"]);
 const rows=reportData.clockBounds.map(d=>'<tr><th scope="row">'+regionLabels()[d.region]+'</th><td>'+fmt(d.sites)+'</td><td>'+fmt(d.days)+'</td><td>'+fmt(d.conflicts)+'</td><td>'+rate(d.observed-d.conflicts,d.observed)+'<small>'+fmt(d.observed-d.conflicts)+' / '+fmt(d.observed)+'</small></td></tr>');
 const as=reportData.clockBounds.find(d=>d.region==="AS");
 return '<h4>'+t("Clock differences across all six events","Altı vakitte birden görülen saat farkı")+'</h4><p>'+
  t("We checked every archived site in Australia and Georgia for 2027 and all Mongolian sites in January, February, November and December to avoid summer estimates. At 17 sites, all six clocks differed from the independent local calculation in the same direction by 58–62 minutes on the dates counted below.",
  "Avustralya ve Gürcistan’daki tüm arşiv konumlarını 2027 boyunca sınadık. Yaz takdirlerini dışarıda tutmak için Moğolistan’daki tüm konumları ocak, şubat, kasım ve aralıkta kontrol ettik. Aşağıdaki fark sayıları, 17 konumda altı vaktin de bağımsız yerel hesaptan aynı yönde 58–62 dakika ayrıldığı konum-günleri gösterir.")+
  '</p><div id="clockCeilings" class="scroll" tabindex="0" role="region" aria-label="PyEphem · 2027"><table><thead><tr>'+
  head.map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("The ceiling preserves the local calculation within a minute and gives every other regional observation full credit. Even counting only the eight affected Asia/Hovd sites and keeping the full Asian denominator, the ceiling is ",
  "Üst sınır, bağımsız yerel hesapla en fazla bir dakika farkı korur ve bölgedeki diğer tüm gözlemleri başarılı varsayar. Yalnız Asia/Hovd dilimindeki sekiz konumu esas alıp Asya paydasını korursak bile üst sınır ")+rate(as.observed-as.westOnly,as.observed)+
  t(". Nine other sites in the same time zone showed no such pattern. The archive alone does not establish the cause.",
  ". Aynı saat dilimindeki diğer dokuz konumda bu fark görülmedi. Arşiv tek başına farkın nedenini göstermiyor.")+
  ' <a href="calendar/review/clock-geometry.json">JSON</a></p>'+neighbourCheck(as)+daylightStudy()+eveningStudy()+twilightStudy();
}
function noonControl(){
 const head=t(["Place","Civil zone","Dates in 2027","Difference (min)","Days"],["Konum","Yerel saat dilimi","2027 tarihleri","Fark (dk)","Gün"]);
 const rows=reportData.noon.map(r=>{
  const dates=r.intervals.map(([a,b])=>a+" – "+b).join("<br>");
  const signs=r.intervals.map(([,,v])=>v===1?"+59 … +61":"−61 … −59").join("<br>");
  const name=r.name.replaceAll("&","&amp;").replaceAll("<","&lt;");
  return '<tr><th scope="row">'+name+'<small>'+r.id+'</small></th><td>'+r.zone+'</td><td>'+dates+'</td><td>'+signs+'</td><td>'+r.days+'</td></tr>';
 }).join("");
 return '<details><summary>'+t("19 locations with hour-scale differences","Yaklaşık bir saat fark görülen 19 konum")+'</summary><div id="noonRows" class="scroll" tabindex="0" role="region" aria-label="Diyanet · 2027"><table><thead><tr>'+
  head.map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div></details>';
}
function dawnAngles(){
 const head=t(["Site","Year","Days","One angle","One angle and margin"],["Yer","Yıl","Gün","Tek açı","Tek açı ve pay"]);
 const rows=reportData.dawnAngles.map(d=>{
  const city=d.city==="Lisbon"?t("Lisbon","Lizbon"):d.city;
  const count=n=>fmt(n)+" / "+fmt(d.days)+" · "+rate(n,d.days);
  return '<tr><th scope="row">'+city+'</th><td>'+(d.year==="all"?t("Pooled","Birlikte"):d.year)+'</td><td>'+fmt(d.days)+'</td><td>'+count(d.fixed)+'</td><td>'+count(d.best)+'</td></tr>';
 });
 return '<h4>'+t("Could a single angle explain dawn?","Tek açı imsak farklarını açıklıyor mu?")+'</h4><p>'+
  t("For each printed dawn we used PyEphem to find the solar angles compatible with nearest-minute rounding and a one-minute tolerance. The last column also allows one fixed adjustment from −5 to +5 whole minutes. Each row gives the highest possible overlap at that point. Pooled rows use the same rule across years.",
  "Her imsak için en yakın dakikaya yuvarlama ve bir dakikalık toleransla uyumlu Güneş açılarını PyEphem ile bulduk. Son sütunda ayrıca −5 ile +5 dakika arasında sabit bir tam dakika payına izin verdik. Her satır o noktada ulaşılabilecek en yüksek ortak uyumu gösteriyor. Birlikte satırlarında aynı kural tüm yıllarda geçerli.")+
  '</p><div class="scroll" id="dawnAngles" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("Kingston’s 2025 sample permits a single angle. In 2026 even the best angle and margin miss at least 59 days. These limits apply only to this rounding rule. Mississauga covers Ramadan only and remains a separate comparison.",
  "Kingston’da 2025 örneklemi tek açıyla açıklanabiliyor. 2026’da en iyi açı ve payla bile en az 59 gün dışarıda kalıyor. Bu sınırlar yalnızca bu yuvarlama kuralı için geçerli. Mississauga yalnız Ramazan’ı kapsıyor ve ayrı değerlendiriliyor.")+
  ' <a href="https://www.isnacanada.com/wp-content/uploads/2024/03/ICCPrayer-Calendar-WEB.pdf">ICC 2024</a> · <a href="https://www.isnacanada.com/wp-content/uploads/2025/02/ICCPrayer-Calendar_WEB.pdf">ICC 2025</a> · <a href="calendar/review/dawn-angles.json">JSON</a></p>';
}
function selangorMinute(){
 const head=t(["District","Library","DE421","PyEphem","DE421 · whole seconds","PyEphem · whole seconds"],
   ["İlçe","Kütüphane","DE421","PyEphem","DE421 · tam saniye","PyEphem · tam saniye"]);
 const rows=reportData.selangorMinute.map(s=>'<tr><th scope="row"><a href="'+s.source+'">'+s.area.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join(" ")+'</a></th>'+
   [s.library,s.jpl,s.ephem,s.wholeJpl,s.wholeEphem].map(v=>'<td>'+v+' / '+s.n+'</td>').join("")+'</tr>');
 return '<details id="selangorMinuteStudy"><summary>'+t("Selangor 2027 · can fractions of a second change Fajr?","Selangor 2027 · saniyenin kesirleri sabah vaktini değiştirir mi?")+'</summary><p>'+
  t("At the same two candidate points per district we used the later −18° crossing. Each cell counts days within one minute of the printed Subuh. DE421 and PyEphem round directly up in the first two independent columns. The last two discard fractional seconds first, as the library does.",
    "Her ilçede aynı iki aday noktadaki −18° geçişlerinden geç olanını aldık. Her hücre basılı Subuh saatine ±1 dakika içinde uyan gün sayısıdır. DE421 ve PyEphem ilk iki bağımsız sütunda doğrudan yukarı yuvarlanıyor. Son iki sütunda kütüphanedeki gibi önce saniyenin kesri atılıyor.")+
  '</p><div id="selangorMinuteTable" class="scroll" tabindex="0"><table><thead><tr>'+head.map(name=>'<th scope="col">'+name+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("With whole seconds both independent models miss 7 January in Klang instead of 18 November. With fractional seconds both crossings are more than 60 seconds after print on 20 district-days. On five more, only one is. Requiring a whole minute at or after both crossings would lose 20 prior matches and 63 exact readings. These estimates depend on the chosen points. We kept the calculation unchanged.",
    "Tam saniyeyle iki bağımsız model de Klang’da 18 Kasım yerine 7 Ocak’ta sınırı aşıyor. Kesirli saniyelerle 20 ilçe-günde her iki geçiş de basılı saatten 60 saniyeden fazla sonra. Beşinde yalnız biri bu sınırı geçiyor. Her iki geçişten de önce olmayan bir tam dakika şartı, ±1 dakika içinde 20 eşleşme ve 63 birebir isabet kaybettiriyor. Sonuçlar seçilen noktalara bağlı. Hesaplamayı koruduk.")+
  '</p><p><a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/selangor-minute.json">JSON</a></p></details>';
}
function malaysiaRounding(){
 const areas=t({historical:"Four zones · 2025–26",district:"Nine districts · 2027",federal:"WLY01 · 2027"},
   {historical:"Dört bölge · 2025–26",district:"Dokuz ilçe · 2027",federal:"WLY01 · 2027"});
 const methods=t({base:"Whole seconds, up",ceiling:"Fractional seconds, up",nearest:"Nearest minute",floor:"Down",old8:"20° + 8 min"},
   {base:"Tam saniyeden yukarı",ceiling:"Kesirli saniyeden yukarı",nearest:"En yakın dakika",floor:"Aşağı",old8:"20° + 8 dk"});
 const head=t(["Calendar","Rounding","Exact","Within 1 min","Lost","Before 18°","Over 60 s early"],
   ["Takvim","Yuvarlama","Birebir","±1 dk","Kayıp","18° öncesi","60 sn’den fazla erken"]);
 const rows=reportData.dawnRounding.map(r=>'<tr><th scope="row">'+areas[r.area]+'</th><td>'+methods[r.mode]+'</td><td>'+fmt(r.exact)+'</td><td>'+fmt(r.within)+' / '+fmt(r.n)+'</td><td>'+fmt(r.lost)+'</td><td>'+fmt(r.early)+'</td><td>'+fmt(r.overMinuteEarly)+'</td></tr>');
 return '<h4>'+t("Rounding at dawn","Sabah vaktinde yuvarlama")+'</h4><p>'+
  t("The library first keeps whole seconds and rounds up. We tested four alternatives against 18 annual schedules. The last two columns compare with PyEphem’s latest 18° crossing at the same candidate points. The historical eight-minute adjustment was an average, not a new angle.",
  "Kütüphane önce tam saniyeyi alıp yukarı yuvarlar. 2025–27 dönemine ait 18 ayrı takvimde dört alternatifi sınadık. Son iki sütun, aynı aday noktalarda PyEphem ile bulunan en geç 18° geçişini esas alıyor. Geçmişte duyurulan sekiz dakikalık fark ortalamaydı.")+
  '</p><div id="dawnRounding" class="scroll" tabindex="0"><table><thead><tr>'+head.map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("Rounding down removes the five district misses but loses 221 earlier zone matches. On the five dates, the independent crossing was 60.92–62.00 seconds after the printed minute. With these points, no whole minute can satisfy both the timetable tolerance and a start at or after the crossing. We retained the current rule.",
  "Aşağı yuvarlama beş ilçe sapmasını giderirken eski bölgelerde 221 uyumlu sonucu bozdu. Beş tarihte bağımsız geçiş basılı dakikadan 60,92–62,00 saniye sonraydı. Bu noktalarla hem geçişten önce başlamayan hem de takvime bir dakika içinde uyan bir tam dakika yok. Mevcut kuralı koruduk.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9">Mufti Selangor</a> · <a href="calendar/review/malaysia-dawn.json">JSON</a></p>';
}
function singaporeNoon(){
 const heading=t(["Point","Default","Local rounding + 1","Fixed reference","Prior matches lost locally","Earliest reference after transit (s)"],
  ["Nokta","Varsayılan","Yerel yuvarlama + 1","Sabit referans","Yerel denemede kayıp","Referansın geçişten en az farkı (sn)"]);
 const body=reportData.singaporeNoon.map(r=>{
  const label=r.name==="Example"?t("Article example","Makale örneği"):r.name;
  const title=r.url?'<a href="'+r.url+'">'+label+'</a>':label;
  const cells=[r.base,r.point,r.reference].map(a=>'<td>'+rate(a.within,r.days)+'<small>'+fmt(a.within)+' / '+fmt(r.days)+'</small></td>').join("");
  return '<tr><th scope="row">'+title+'</th>'+cells+'<td>'+fmt(r.point.lost)+'</td><td>'+r.reference.min.toLocaleString(t("en","tr"),{maximumFractionDigits:3})+'</td></tr>';
 });
 return '<div class="scroll" tabindex="0" role="region" aria-label="Singapore"><table id="sgNoon"><thead><tr>'+heading.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+body.join("")+'</tbody></table></div>';
}
function regionalStudy(){
 const pointLabels=t(["No northwest","No east","No Tanjung Rhu","Swap east","No northeast","No southwest","No southeast"],
   ["Kuzeybatı çıkarıldı","Doğu çıkarıldı","Tanjung Rhu çıkarıldı","Doğu değiştirildi","Kuzeydoğu çıkarıldı","Güneybatı çıkarıldı","Güneydoğu çıkarıldı"]);
 const pointRows=reportData.regional.filter(d=>/^(wly27|wly|sgr)(drop|swapEast)/.test(d.id)).filter(matches).map(d=>{
   const recent=d.id.startsWith("wly27"),i=d.id.endsWith("East")?3:Number(d.id.slice(-1));
   const label=recent?"WLY01 · 2027":d.id.startsWith("sgr")?"SGR01 · 2023–26":"WLY01 · 2020–26";
   return {...d,label,place:pointLabels[recent&&i?i+3:i],type:"contrast"};
 });
 byId("pointRemoval").innerHTML=comparison(pointRows,t("Calendar","Takvim"),t("Change","Değişiklik"),"WLY01 / SGR01");
 byId("malaysiaSummary").innerHTML=comparison(reportData.malaysiaSummary.filter(matches).map(d=>({
   label:d.id,place:d.first+"–"+d.last,events:d.events,type:"contrast"
 })),t("Zone","Bölge"),t("Years","Yıllar"),t("Malaysian zone calendars","Malezya bölge takvimleri"));
 const modes=t({base:"Original",point:"Point only",clock:"Clock only",joint:"Point and clock",transfer:"Longitude adjustment"},
   {base:"Ham",point:"Yalnız nokta",clock:"Yalnız saat",joint:"Nokta ve saat",transfer:"Boylam düzeltmesi"});
 const probes=reportData.locationStudy.filter(matches).map(r=>({...r,type:"contrast",
   label:regionLabels()[r.region]+'<small>'+r.available+' / '+r.all+t(" sites"," konum")+'</small>',
   place:modes[r.mode]+'<small>'+t("Lost across six events ","Altı vakitte kayıp ")+fmt(r.lost)+'</small>'}));
 const locations=t({SXHWY:"Catalog",west:"Western longitude",fit:"Table fit"},{SXHWY:"Katalog",west:"Batı sınırı boylamı",fit:"Takvimden çıkarılan"});
 byId("pingxiang").innerHTML=comparison(reportData.pingxiang.map(d=>({...d,label:locations[d.id],place:d.longitude.toFixed(4)+"° E",type:"contrast"})),t("Test point","Deneme noktası"),t("Longitude","Boylam"),"Pingxiang");
 byId("pointChecks").innerHTML=comparison(probes,t("Coverage","Kapsam"),t("Experiment","Deneme"),"Mihrab");
 const ontario=reportData.ontario.map(r=>({...r,label:"London, ON",place:r.id==="icswo"?t("Mosque","Cami"):t("Catalog","Katalog")}));
 byId("ontarioTable").innerHTML=comparison(ontario.filter(matches),t("Place","Konum"),"12/2026","ISNA · Ontario");
 const districts=reportData.districts.map(r=>({...r,
  events:reportData.jakim27.find(z=>z.reuse&&z.area===r.id).trial.map(c=>[365,c[0],c[minutes]]),label:'<a href="'+r.source+'">'+r.id.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join(" ")+'</a>',place:"2027 · 365",type:"contrast"}));
 byId("districtTable").innerHTML=comparison(districts.filter(r=>!below||matches({...r,type:"sample"})),t("District","İlçe"),t("Year · days","Yıl · gün"),"Selangor");
 const edgeName=id=>id.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join(" ");
 byId("myEdgeLimit").textContent=minuteLabel(minutes);
 byId("myEdgeTable").innerHTML=comparison(reportData.myEdges.flatMap(r=>["pair","all"].map(k=>({
   label:'<a href="'+r.source+'">'+edgeName(r.area)+'</a>',
   place:k==="pair"?t("Current trial","Mevcut deneme"):r.vertices+t(" vertices"," sınır noktası"),
   type:"contrast",events:r.events.map(v=>[365,v[k][0],v[k][minutes]])
 }))),t("Area","Bölge"),t("Reference points","Referans noktaları"),"Selangor");
 const sec=v=>v.toLocaleString(tr?"tr":"en",{minimumFractionDigits:2,maximumFractionDigits:2});
 const hhmm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
 const heads=t(["Area","Date","Printed","West · PyEphem","West · DE421","Latest · PyEphem","Latest · DE421","Vertices >60 s"],
   ["Bölge","Tarih","Takvim","Batı · PyEphem","Batı · DE421","En geç · PyEphem","En geç · DE421","60 sn üzeri nokta"]);
 byId("myEdgeDays").innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
  reportData.myCrossings.map(r=>'<tr><th scope="row">'+edgeName(r.area)+'</th>'+
   [r.date,hhmm(r.minute),sec(r.western.ephem),sec(r.western.jpl),sec(r.latest.ephem),sec(r.latest.jpl),r.over60].map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 byId("athensLimit").textContent=minuteLabel(minutes);
 byId("athensTable").innerHTML=comparison(reportData.mwlAthens.flatMap(r=>
  Object.entries({printed:t("PDF coordinates","PDF koordinatları"),catalog:"2WFPN",solar:"PyEphem"}).map(([key,place])=>({
   label:t("Athens","Atina")+" "+r.year,place,type:"contrast",
   events:r[key].map(c=>[r.days,c[0],c[minutes]])
  }))),t("Calendar","Takvim"),t("Calculation","Hesap"),"mwlAthens");
 const lupt=reportData.londonUnified.slice().sort((a,b)=>a.id.localeCompare(b.id));
 lupt.unshift({id:"somers2025",days:365,baseline:reportData.london54.baseline,trial:reportData.london54.annual});
 const hanafi=byId("londonAsr").value==="hanafi";
 byId("londonTolerance").textContent=minuteLabel(minutes);
 byId("londonUnified").innerHTML=comparison(lupt.flatMap(r=>[r.baseline,r.trial].map((counts,i)=>({
  label:(r.id==="somers2025"?"Somers Town ":r.id.startsWith("elm")?"ELM ":"LUPT ")+r.id.slice(-4),
  place:i?t("Local trial","Yerel deneme"):"MWL",type:"contrast",
  events:[0,1,2,hanafi?4:3,5,6].map(k=>[r.days,counts[k][0],counts[k][minutes]])
 }))),t("Calendar","Takvim"),t("Profile","Profil"),"londonUnified");
 const office=reportData.londonOffice.map((r,i)=>({...r,label:"MWL · W1T 4LU",
  place:i?"Southall":t("18° / 17° calculation","18° / 17° hesabı"),type:"contrast"}));
 byId("mwlOffice").innerHTML=comparison(office.filter(r=>matches({...r,type:"sample"})),t("Office","Ofis"),t("Compared with","Karşılaştırma"),"MWL · 12/2026");
 const ocean=reportData.ocean.map(r=>({...r,label:"Toms River · 20"+r.id.slice(2,4),
   place:r.id.includes("-")?t("Asr ±","İkindi ±")+r.id.slice(-2)+t(" s"," sn"):t("Default","Varsayılan"),type:"contrast"}));
 byId("oceanTrial").innerHTML=comparison(ocean.filter((r,i)=>!below||ocean.slice(i-i%3,i-i%3+3).some(x=>matches({...x,type:"sample"}))),
   t("Site and year","Konum ve yıl"),t("Calculation","Hesap"),"Toms River");
 const us=[{...reportData.american[0],label:"Toms River",place:t("Default","Varsayılan")},
  {...reportData.sensitivity[0],label:"Toms River",place:t("Symmetry / fixed Asr","Simetri / sabit açılı ikindi"),type:"contrast"}];
 byId("isnaUS").innerHTML=comparison(!below||us.some(r=>matches({...r,type:"sample"}))?us:[],t("Place","Konum"),"2026","ISNA · US");
 const names={previousNight:t("21 polar sites","21 kutup konumu"),lisbon2026:"Lisboa · 2026",lisbon2027:"Lisboa · 2027",petaling27:"Petaling · 01/2027",moscow26:"04/2026",moscow21:"2021",moscow20:"2020",ammanFit:t("2026 · calibration","2026 · pay seçimi"),amman25:t("2025 · control","2025 · kontrol"),amman26:t("2026 · control","2026 · kontrol"),ma40:t("40 places · 8 Oct–31 Dec","40 yer · 8 Eki–31 Ara"),ma15:t("15 cities · Nov–Dec","15 şehir · Kas–Ara"),ma25:t("25 cities · Dec","25 şehir · Ara"),AS:regionLabels().AS,OC:regionLabels().OC,ASControl:regionLabels().AS,OCControl:regionLabels().OC,
 kingston24:"Kingston · 2024 A",kingston24hold:"Kingston · 2024 B",bound24:"Kingston · 2024",bound25:"Kingston · 2025",bound26:"Kingston · 2026","kingston25-c":"Kingston · 2025 C",ceil24:"Kingston · 2024",
 peerworld:t("World","Dünya"),peerAS:t("Asia","Asya"),peerOC:t("Oceania","Okyanusya"),peerEU:t("Europe","Avrupa"),
 peerNA:t("North America","Kuzey Amerika"),peerSA:t("South America","Güney Amerika"),peerAF:t("Africa","Afrika"),
 printKing02:t("Feb 2022","Şubat 2022"),printKing05:t("May 2022","Mayıs 2022"),printKing24:"2024",printKing25:"2025",printKing26:"2026",
 kingGuard24:"Kingston · 2024",kingGuard25:"Kingston · 2025",kingGuard26:"Kingston · 2026",
 pair24:"Kingston · 2024",pair25:"Kingston · 2025",pair26:"Kingston · 2026",
 row24:"Kingston · 2024",row25:"Kingston · 2025",row26:"Kingston · 2026",
 isna:"Kingston · 2026",kingston25:"Kingston · 2025 A","kingston25-extra":"Kingston · 2025 B",ceil25:"Kingston · 2025 A+B+C",ceil26:"Kingston · 2026",portugal:t("Lisbon","Lizbon")+" · 2027",
 sgr25:"SGR01 · 2025",sgr26:"SGR01 · 2026",wly25:"WLY01 · 2025",wly26:"WLY01 · 2026",wly27:"WLY01 · 2027"};
 const sources={petaling27:"https://www.muftiselangor.gov.my/jadual-waktu-solat/?jmns_bulan=2027-01","sgr25":"https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf","wly25":"https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf","wly27":"https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_WP_KL-PUTRAJAYA_2027.pdf","sgr26":"https://www.muftiselangor.gov.my/wp-content/uploads/2025/10/JADUAL-WAKTU-SOLAT-ZON-1-1.pdf","wly26":"https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_2026_WP_KL_PUTRAJAYA.pdf"};
 const historic=[];
 for(const d of reportData.regional.filter(r=>/^zone[23]-\d{2}$/.test(r.id))){
  names[d.id]="SGR0"+d.id[4]+" · 20"+d.id.slice(-2);
  sources[d.id]=d.url;
  historic.push(d.id);
 }
 names.jugra26="Bukit Jugra · 2026";
 sources.jugra26=sources["zone3-26"];
 const years=reportData.regional.filter(d=>/^my(?:lbn|sgr|wly)\d{2}$/.test(d.id))
   .sort((a,b)=>a.zone.localeCompare(b.zone)||a.year-b.year);
 for(const d of years){
  names[d.id]=d.zone+" · "+d.year;
  sources[d.id]=d.url;
 }
 const dz=reportData.regional.filter(d=>d.id.startsWith("dz"));
 names.dzAdrar="Adrar";names.dzDjelfa=t("Djelfa","Celfa");names.dzAdditional=t("Additional dates","Ek tarihler");
 for(const d of dz)if(d.url)sources[d.id]=d.url;
 const controls=reportData.transfer;
 const showControl=(group,rows)=>{
   byId(group+"Control").innerHTML=comparison(rows.map(([key,label,place])=>({
     type:"contrast",label,place,events:controls[group][key].map(e=>[e.n,e.hits[0],e.hits[minutes]])
   })),t("Sample","Örnek"),t("Calculation","Hesap"),"transfer");
 };
 const pointLabel=t("Default","Varsayılan"),localLabel=t("Trial","Deneme");
 showControl("isna",Object.entries({king2026:"Kingston 2026",king2025:"Kingston 2025",king2024:"Kingston 2024",king2022:"Kingston 2022",
   london:"London ON 2026",austin:"Austin 2025",icna:"ICNA 2026",ocean:"Ocean County 2025–27"}).flatMap(([key,label])=>[
   [key,label,pointLabel],[key+"-epochs",label,t("Six epochs","Altı hesap anı")],[key+"-ceil",label,t("Round Fajr up","Sabahı yukarı yuvarla")]
 ]));
 showControl("cleveland",[["base","Cleveland 2026",pointLabel],["epochs","Cleveland 2026",t("Six epochs","Altı hesap anı")]]);
 showControl("tehran",[["UT","1405",t("University point","Üniversitenin noktası")],["2MY67","1405","2MY67"]]);
 showControl("karachi",[["hamari","Hamariweb","24.8667, 67.05"],["urdu","UrduPoint","VSUY9"]]);
 for(const [key,label] of [["lisbon","Lisboa 02/2025"],["singapore","MUIS 2023"]])
   showControl(key,[["point",label,pointLabel],["trial",label,localLabel]]);
 const sgLocal=reportData.regional.filter(d=>d.id.startsWith("sgLocal"));
 for(const d of sgLocal){
   names[d.id]="MUIS · "+d.id.slice(-4);
   sources[d.id]=d.sources[0];
 }
 byId("singaporeFasting").innerHTML=sgLocal.map(d=>'<a href="'+d.sources[1]+'">'+d.id.slice(-4)+'</a>').join(" · ");
 byId("moscowLimit").textContent=minuteLabel(minutes);
 const siteNames={gafsa:"Gafsa",bizerte:"Bizerte",kairouan:t("Kairouan","Kayrevan")};
 const groups={original:t("Original","İlk örnek"),prior:t("Earlier control","Önceki kontrol"),new:t("Additional dates","Ek tarihler"),verify:t("Holdout","Ayrı kontrol")};
 byId("tnYearLimit").textContent=minuteLabel(minutes);
 const mixed=reportData.tunisiaMixed;
 byId("tnMixed").innerHTML=comparison(["base","trial"].map((k,i)=>({
  label:t("Eight locations","Sekiz konum"),place:i?t("Three site trials","Üç yerel deneme"):t("Default","Varsayılan"),
  type:"contrast",events:mixed[k].map((c,j)=>[mixed.observed[j],c[0],c[minutes]])
 })),t("Sample","Örneklem"),t("Calculation","Hesap"),"tunisiaYears");
 byId("tnYears").innerHTML=comparison(reportData.tunisiaYears.flatMap(r=>
  ["base","trial","local"].map((k,i)=>({
   label:siteNames[r.site]+"<small>"+groups[r.group]+" · "+[...new Set(r.dates.map(d=>d.slice(0,4)))].join("–")+"</small>",
   place:[t("Default","Varsayılan"),t("Site trial","Yerel deneme"),"PyEphem"][i],type:"contrast",
   events:r[k].map(c=>[r.days,c[0],c[minutes]])
  }))),t("INM point","Enstitü noktası"),t("Calculation","Hesap"),"tunisiaYears");
 const localMoscow=reportData.regional.filter(d=>/^ru(?:Trial|Check|Winter)/.test(d.id));
 const links=[];
 for(const d of localMoscow){
  const year=d.id.slice(-4);
  names[d.id]=d.id==="ruWinter2025"?t("Jan–Apr 2025","Oca–Nis 2025"):d.id.startsWith("ruCheck")?(year==="2026"?t("Jan, Feb, Sep 2026","Oca, Şub, Eyl 2026"):t("Sep–Dec 2025","Eyl–Ara 2025")):
   year==="2026"?"2026":year==="2025"?t("May–Dec 2025","May–Ara 2025"):t("Ramadan ","Ramazan ")+year;
  if(d.sources?.length===1)sources[d.id]=d.sources[0];
  if(d.sources?.length>1)links.push('<p>'+year+' · '+d.sources.map((href,i)=>{
    const date=new Date(Date.UTC(+year,(year==="2025"?4:0)+i,1));
    return '<a href="'+href+'">'+date.toLocaleDateString(t("en","tr"),{month:"short",timeZone:"UTC"})+'</a>';
  }).join(" · ")+'</p>');
 }
 byId("moscowSources").innerHTML=links.join("");
 const moscow=reportData.regional.filter(d=>/^moscow(?:Current|\d{2}26)$/.test(d.id));
 for(const d of moscow){
  names[d.id]=d.id==="moscowCurrent"?t("9 months","9 ay"):d.id.slice(6,8)+"/2026";
  if(d.source)sources[d.id]=d.source;
 }
 for(const [key,ids] of Object.entries({dzYear:dz.map(d=>d.id),sgLocal:sgLocal.map(d=>d.id),peerClocks:["peerAS","peerOC","peerEU","peerNA","peerSA","peerAF","peerworld"],clocks:["AS","ASControl","OC","OCControl"],morning:["kingston24","kingston24hold","kingston25","kingston25-extra","kingston25-c","isna","ceil24","ceil25","ceil26","row24","row25","row26","pair24","pair25","pair26","bound24","bound25","bound26","portugal"],printKing:["printKing02","printKing05","printKing24","printKing25","printKing26"],kingGuard:["kingGuard24","kingGuard25","kingGuard26"],moonNight:["previousNight"],lisbonTable:["lisbon2026","lisbon2027"],malaysiaYears:years.map(d=>d.id),zoneStudy:["petaling27","sgr25","sgr26","wly25","wly26","wly27"],westStudy:historic,jugraStudy:["jugra26"],horizons:["ma15","ma25","ma40"],moscowTable:["moscow21","moscow20","moscow26"],moscowCurrentTable:moscow.map(d=>d.id),moscowLocal:localMoscow.map(d=>d.id),ammanTable:["ammanFit","amman26","amman25"]})){
  const rows=ids.flatMap(id=>{
   const d=reportData.regional.find(r=>r.id===id);
   const name=sources[id]?'<a href="'+sources[id]+'">'+names[id]+'</a>':names[id];
   const label=name+'<small>'+fmt(d.days)+t(" location-days"," konum-gün")+"</small>";
   const trial=key==="dzYear"?t("Local default","Yerel varsayılan"):key==="sgLocal"?t("Local trial","Yerel deneme"):key==="peerClocks"?t("Other five clocks","Diğer beş vakit"):key==="printKing"?t("Print estimate","Baskı tahmini"):key==="moscowLocal"?t("Local trial","Yerel deneme"):key==="jugraStudy"?t("Summit rule","Zirve kuralı"):key==="malaysiaYears"?t("Zone trial","Bölge denemesi"):key==="kingGuard"?t("One-minute limit","Bir dakika sınırı"):key==="westStudy"?t("West + two eastern points","Batı ve iki doğu noktası"):key==="moonNight"?t("Preceding night","Önceki gece"):(key==="lisbonTable"||id.startsWith("bound"))?t("Bounded reflection","Sınırlı simetri"):id.startsWith("pair")?t("Spring clock check","İlkbahar saat kontrolü"):id.startsWith("row")?t("Summer row lag","Yazın bir gün geriden"):id==="petaling27"?t("District edges","İlçe uçları"):key==="moscowCurrentTable"?t("2026 trial","2026 denemesi"):key==="moscowTable"?t("Spring trial","İlkbahar denemesi"):key==="ammanTable"?t("Two points + margins","İki nokta ve paylar"):key==="horizons"?t("Local horizons","Yerel ufuklar"):id.startsWith("ceil")?t("Round dawn up","Sabahı yukarı yuvarla"):key==="clocks"?t("Clock diagnostic","Saat analizi"):key==="morning"?t("Symmetry","Simetri"):id==="wly27"?t("Four edges","Dört uç nokta"):t("Three points","Üç nokta");
   const measured=(rows,limits)=>key==="moscowLocal"&&minutes>1?
    rows.map(([n,x],i)=>[n,x,limits[i][minutes-2]]):rows;
   return [{label,events:measured(d.baseline,d.baselineLimits),place:key==="dzYear"?t("Sunset","Gün batımı"):key==="sgLocal"?t("Fasting dates","Oruç günleri dahil"):key==="jugraStudy"?"SGR03":key==="malaysiaYears"?t("City point","Şehir noktası"):key==="westStudy"?t("Western point","Batı noktası"):key==="moonNight"?"Moonsighting 2":id==="petaling27"?t("Old SGR01","Eski SGR01"):key==="zoneStudy"?t("Two points","İki nokta"):t("Original","Ham")},
    {label,events:measured(d.events,d.trialLimits),place:trial,type:"contrast"}];
  });
  const visible=rows.filter((d,i)=>!below||rows.slice(i-i%2,i-i%2+2).some(r=>matches({...r,type:"study"})));
  byId(key).innerHTML=comparison(visible,t("Sample","Örneklem"),t("Comparison","Karşılaştırma"),key);
 }
}
const thresholds=[90,95,99];
let active="",minutes=3;
const percent=n=>rate(n,100);
const minuteLabel=n=>"±"+n+t(" min"," dk");
function scored(d,rows){
 return {...d,events:rows.map(r=>[r[0],r[1],r[minutes+1]])};
}
function previewOwner(id){
 if(id.startsWith("doha"))return "qatar";
 if(id.startsWith("iftar"))return "singapore";
 return ["london","sydney","polar"].includes(id)?"moonsighting":id;
}
// Keep the first sample, implemented catalog rules and opt-in trials distinct.
function catalogComparison(){
 const examples = [["Doha","NPZJS","2025-06-26"],[t("Gafsa","Kafsa"),"26TG9","2026-03-20"],["Kota Bharu","PLL9H","2026-03-15"],["Khouribga","JPJKX","2026-12-01"]];
 return '<h3>'+t("Location and rule changes","Konum ve kural değişiklikleri")+'</h3><p>'+
 t("In Kota Bharu, 277 of 365 Isha times were within three minutes at the original point. Using the catalog coordinates alone raised this to 315. At that same point the local rule reached 365, including 339 exact matches. The other five events stayed within three minutes, but each lost some one-minute matches when the point moved. This does not cover KTN02.",
 "Kota Bharu’da 365 yatsının 277’si ilk noktada üç dakika içindeydi. Yalnız katalog koordinatlarına geçince sayı 315’e, aynı noktada yerel kuralı uygulayınca 365’e çıktı. Bunların 339’u birebir eşleşti. Konum değişince diğer beş vaktin tamamı üç dakika içinde kaldı ancak her birinde bir dakika içindeki eşleşme sayısı azaldı. Bu sonuç KTN02’yi kapsamıyor.")+
 '</p><p>'+t("Compare both calculations on an archived date","Arşivdeki bir tarihte iki hesabı karşılaştırın")+' · '+
 examples.map(([name,id,date])=>'<a href="calculator.html?lang='+t("en","tr")+'&amp;catalogId='+id+'&amp;date='+date+'">'+name+'</a>').join(" · ")+
 ' · <a href="calendar/review/catalog57.json">JSON</a></p>';
}
function profileEvidence(){
 const choices={
  mwl:["M25","londonTrial=1","2026-12-01"],
  jordan:["Amman","ammanTrial=1","2026-01-03"],
  russia:["retain-close","moscowTrial=1","2021-05-01"],
  qatar:["NPZJS","catalogId=NPZJS","2026-02-25"],
  tunisia:["26TG9","catalogId=26TG9","2026-06-21"],
  jakim:["KTN01","kelantanIsha=KTN01","2026-03-15"],
  moonsighting:["method-2","moonLondon=method-2","2026-06-21"],
  morocco:[t("Khouribga","Huribga"),"catalogId=JPJKX","2026-12-01"]
 };
 const example=([label,query,date])=>'<a href="'+urlFor("calculator.html")+'&amp;'+query+'&amp;date='+date+'">'+label+'</a>';
 const rows=reportData.goalMatrix.filter(r=>r.status==="below").map(r=>{
  const label=profiles.find(d=>d.id===r.id).names[tr?1:0];
  const clock=eventLabels()[["fajr","sunrise","dhuhr","asr","maghrib","isha"].indexOf(r.event)];
  const result=reportData.profileChecks[r.id]?.find(s=>s.key===r.event);
  const choice=example(choices[r.id])+(r.id==="jakim"?" / "+example(["KTN02","kelantanIsha=KTN02","2026-03-15"]):"");
  const score=result?result.profile[3]+"/"+r.n:"—";
  const mode=["mwl","jordan"].includes(r.id)?t("Local trial","Yerel deneme"):["qatar","tunisia","morocco"].includes(r.id)?t("Catalog ID","Katalog kimliği"):t("Explicit","Açık seçim");
  return '<tr><th scope="row"><a href="#'+r.id+'-targetAudit">'+label+'</a></th><td>'+clock+'</td><td>'+r.three+'/'+r.n+'</td><td>'+mode+(choice?' · '+choice:'')+'</td><td>'+score+'</td><td>'+(result?r.one+" → "+result.profile[1]:"—")+'</td><td>'+(result?result.lost[0]:"—")+'</td></tr>';
 });
 const head=t(["Method","Event","Original ±3","Selection","Result ±3","±1 before → after","Exact matches lost"],["Yöntem","Vakit","İlk ±3","Seçim","Sonuç ±3","±1 önce → sonra","Bozulan birebir"]);
 return '<h3>'+t("Rechecking the same dates","Aynı tarihleri yeniden hesaplama")+'</h3><p>'+
  t("Only rows below 99% in the original sample appear here. For Doha and Gafsa we used catalog IDs where available. Gafsa’s catalog coordinates differ slightly from the INM station. Moscow uses a historical option for the 2021 Ramadan sample. For Kelantan only Isha uses the two zone codes. Morocco uses elevation for sunrise at 15 verified catalog points only. Moonsighting uses the provider’s red twilight choice. The M25 and Amman trials match the original dates, but M25 misses 64 Southall times by more than three minutes across 2026 and the wider Amman check matches 267 of 274 sunrises. Neither is a regional default.",
    "Yalnız ilk örneklemde %99 altında kalan satırlar gösteriliyor. Doha ve Kafsa’da ilgili kayıt için katalog kimliğini kullandık. Kafsa’nın katalog noktası INM noktasından biraz farklı. Moskova için 2021 Ramazan örneğine özgü tarihsel seçenek kullanıldı. Kelantan’da iki bölge kodunu yalnız yatsı için kullandık. Fas’ta yalnız 15 doğrulanmış katalog noktasında doğuş için rakım kuralını, Moonsighting’de sağlayıcının kızıl şafak seçeneğini sınadık. M25 ve Amman denemeleri ilk tarihlerde uyum sağlıyor. Ancak 2026 boyunca M25 ile Southall’da 64 vakit üç dakikayı aşıyor. Amman’da genişletilmiş kontrolde 274 doğuşun 267’si uyuyor. İkisi de bölge varsayılanı değil.")+
  '</p><div class="scroll" tabindex="0"><table id="profile78"><thead><tr>'+head.map(c=>'<th scope="col">'+c+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("The loss column covers the named event only. Across all six events, M25 moves 20 previously exact Southall Asr times by one minute. The red twilight option moves four previously exact London Isha times by one minute. All remain within one minute.",
    "Kayıp sütunu yalnız o satırdaki vakti kapsıyor. Altı vakit birlikte incelendiğinde M25, Southall’da 20 birebir ikindi eşleşmesini bir dakika değiştiriyor. Kızıl şafak seçeneği Londra’da dört birebir yatsıyı bir dakika kaydırıyor. Hepsi bir dakika içinde kalıyor.")+
  ' <a href="#southall71">Southall</a> · <a href="#amman75">Amman</a></p><p><a href="calendar/review/profile-checks48.json">'+t("All thresholds and losses · JSON","Tüm toleranslar ve kayıplar · JSON")+'</a></p>';
}
function sampleScope(){
 const scope=reportData.scope54;
 const passed=reportData.goalMatrix.filter(r=>r.status==="within");
 const few=passed.filter(r=>scope[r.id].find(x=>x.key===r.event).dates<100);
 const rows=profiles.map(d=>{
  const data=scope[d.id];
  const count=new Set(data.flatMap(r=>Object.keys(r.sites))).size;
  return '<tr><th scope="row">'+d.names[tr?1:0]+'</th><td>'+count+'</td>'+data.map(r=>'<td>'+(r.dates?fmt(r.dates):"—")+'</td>').join("")+'</tr>';
 });
 return '<details data-overview class="panel" id="sampleScope"><summary>'+t("How many different dates did we test?","Kaç farklı tarihi sınadık?")+'</summary><p>'+
  t("Of the "+passed.length+" pairs at or above 99% within three minutes, "+few.length+" cover fewer than 100 dates. One date in 19 cities still counts as one date here. We count each location separately in the scores. The table covers the original samples only. It includes development dates and cannot establish independent validation.",
    "Üç dakika içinde %99’a ulaşan "+passed.length+" çiftin "+few.length+"’inde 100’den az tarih var. Burada 19 şehirde aynı gün tek tarih sayılır. Puanlarda her konumu ayrı sayıyoruz. Tablo yalnız ilk örneklemleri gösteriyor. Geliştirmede kullanılan günler de dahil olduğu için bağımsız doğrulamayı tek başına göstermez.")+
  '</p><div class="scroll" tabindex="0"><table><thead><tr>'+[t("Method","Yöntem"),t("Sites","Konum"),...eventLabels()].map(h=>'<th scope="col">'+h+'</th>').join("")+
  '</tr></thead><tbody>'+rows.join("")+'</tbody></table></div><p>'+
  t("Diyanet covers Türkiye and Germany here. Marl-Hamm alone accounts for all misses beyond three minutes in those two countries. Fajr matched on 240/365 days and Isha on 260/365. All misses fell between April and September. Gulf is a comparison with another convention and has no target score.",
    "Burada Diyanet için Türkiye ve Almanya’yı inceledik. Bu iki ülkede üç dakikayı aşan farkların tamamı Marl-Hamm’da. İmsak 240/365, yatsı 260/365 gün uydu. Tüm farklar nisan–eylül aralığında. Körfez satırı farklı kurallarla karşılaştırmadır, hedef puanı yoktur.")+
  '</p><p><a href="#marlStudy">Marl-Hamm</a> · <a href="calendar/review/scope54.csv" download>'+t("Dates and sites · CSV","Tarih ve konumlar · CSV")+'</a> · <a href="calendar/review/scope54.json">'+t("Quarterly counts · JSON","Çeyrek dönem sayıları · JSON")+'</a></p></details>';
}
function openPairs(){
 const routes={
  mwl:["minhajLondon",t("Local mosque and MWL disagree","Cami ve MWL saatleri farklı")],
  qatar:["dohaCatalog",t("Doha ID only","Yalnız Doha kimliği")],
  russia:["moscowSpring",t("Transitions differ by year","Geçişler yıla göre değişiyor")],
  moonsighting:["moonRounding",t("Explicit option 2","Açık seçim · 2")],
  jakim:["jeliZone",t("Check the zone","Bölgeyi kontrol edin")],
  tunisia:["gafsaCatalog",t("Gafsa ID only","Yalnız Kafsa kimliği")],
  morocco:["habousJanuary",t("Elevation at 15 catalog IDs","15 katalog kimliğinde rakım")],
  jordan:["ammanCombined",t("Seasonal gaps remain","Mevsimsel farklar sürüyor")],
  karachi:["karachiNoon",t("Independent Dhuhr check","Bağımsız öğle kontrolü")],
  tehran:["iranControl",t("Geometry check only","Yalnız geometri kontrolü")],
  gulf:["gulfControl",t("Different local conventions","Farklı yerel kurallar")]
 };
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 const lines=profiles.flatMap(d=>{
  const rows=reportData.goalMatrix.filter(r=>r.id===d.id&&r.status!=="within");
  if(!rows.length)return [];
  const [id,title]=routes[d.id]??["method-"+d.id,t("Method","Yöntem")];
  const clocks=rows.map(r=>eventLabels()[keys.indexOf(r.event)]).join(", ");
  const reason=rows[0].status==="missing"?t("Missing","Eksik"):rows[0].status==="incompatible"?t("Different rules","Farklı kural"):t("Below 99%","%99 altında");
  return ['<tr><th scope="row">'+d.names[tr?1:0]+'</th><td>'+reason+'</td><td>'+clocks+'</td><td><a href="#'+id+'">'+title+'</a></td></tr>'];
 });
 return '<details data-overview class="panel" id="openPairs"><summary>'+t("Remaining checks at ±3 minutes","±3 dakikada açık kalan kontroller")+'</summary><p>'+
  t("This list always uses ±3 minutes. Each link opens the evidence for that method. Local options do not replace the first sample.","Bu liste her zaman ±3 dakikayı kullanır. Bağlantılar ilgili yöntemin incelemesini açar. Yerel seçenekler ilk örneklemin puanını değiştirmez.")+
  '</p><div class="scroll" tabindex="0"><table><thead><tr>'+t(["Method","Status","Events","Evidence"],["Yöntem","Durum","Vakitler","İnceleme"]).map(c=>'<th scope="col">'+c+'</th>').join("")+'</tr></thead><tbody>'+lines.join("")+'</tbody></table></div>'+profileEvidence()+catalogComparison()+'</details>';
}
function stageSummary(){
 const data=profiles.filter(d=>d.type!=="contrast").map(d=>reportData.tolerance.methods[d.id]);
 const rows=data.flat();
 const pairs=reportData.goalMatrix;
 const count=status=>pairs.filter(r=>r.status===status).length;
 const observed=pairs.filter(r=>r.status==="within"||r.status==="below");
 const pass=observed.filter(r=>100*r[["","one","two","three"][minutes]]>=99*r.n);
 const secondary=pass.filter(r=>r.type==="relay").length;
 byId("targetSummary").textContent=t(
  "Of "+pairs.length+" method and event pairs, "+observed.length+" have comparable clocks. "+count("missing")+" lack an event time and "+count("incompatible")+" use a different convention. At "+minuteLabel(minutes)+", "+pass.length+" meet 99% in this sample, including "+secondary+" based on secondary sources. "+(observed.length-pass.length)+" fall short. A sample result alone cannot establish regional accuracy.",
  pairs.length+" yöntem ve vakit çiftinden "+observed.length+"’ünde karşılaştırılabilir saat var. "+count("missing")+" vakit eksik, "+count("incompatible")+" vakitte takvimin kuralı farklı. "+minuteLabel(minutes)+" içinde "+pass.length+" çift bu örneklemde %99’a ulaştı. İkincil kaynağa dayanan başarılı çift sayısı "+secondary+". "+(observed.length-pass.length)+" çift hedefin altında. Örneklem sonucu tek başına bölgesel doğruluğu kanıtlamaz.");
 byId("milestones").innerHTML=thresholds.map(goal=>{
  const pass=r=>r[0]&&100*r[minutes+1]>=goal*r[0];
  const count=rows.filter(pass).length;
  return '<div><span>'+percent(goal)+' · '+minuteLabel(minutes)+'</span><strong>'+count+' / '+rows.length+'</strong><span>'+
   t("All six events in ","Altı vakti de geçen ")+data.filter(events=>events.every(pass)).length+t(" methods"," yöntem")+'</span></div>';
 }).join("");
}
function differenceNote(d){
 const {study,explanation,gaps,authority,institution}=d.note;
 const rows=gaps.filter(r=>r.early+r.late);
 const missing=gaps.flatMap((r,i)=>r.observed?[]:[eventLabels()[i]]);
 const signed=v=>v<0?"−"+Math.abs(v):"+"+v;
 const table=(head,body)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
  body.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map((c,i)=>'<td data-label="'+head[i+1]+'">'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const formatDate=s=>new Date(s+"T00:00:00Z").toLocaleDateString(tr?"tr-TR":"en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
 const overview=rows.length?t("Differences over one minute","Bir dakikayı aşan farklar"):t("No observed gap over one minute","Ölçülen vakitlerde bir dakikayı aşan fark yok");
 byId("differenceTitle").textContent=overview;
 byId("differenceText").textContent=explanation[tr?1:0];
 byId("missingClocks").textContent=missing.length?t("No start time to compare for ","Başlangıç saati bulunmayan vakitler · ")+missing.join(", "):"";
 byId("missingClocks").hidden=!missing.length;
 byId("differenceRows").innerHTML=rows.length?table(t(["Event","Outside / observed","Earlier","Later","Gap (min)","First and last miss"],
  ["Vakit","Sınır dışı / ölçülen","Erken","Geç","Fark (dk)","İlk ve son fark"]),gaps.flatMap((r,i)=>{
   if(!r.early&&!r.late)return [];
   const range=r.min===r.max?signed(r.min):signed(r.min)+" … "+signed(r.max);
   return [[eventLabels()[i],fmt(r.early+r.late)+" / "+fmt(r.observed),fmt(r.early),fmt(r.late),range,
    formatDate(r.first)+(r.first===r.last?"":" – "+formatDate(r.last))]];
  })):"";
 byId("differenceCaution").hidden=!rows.length;
 byId("differenceKey").hidden=!rows.length;
 byId("differenceSources").innerHTML='<a href="'+d.url+'">'+t("Calendar","Takvim")+' · <bdi>'+d.publisher+'</bdi></a>'+
  (institution===d.url?"":' · <a href="'+institution+'"><bdi>'+authority+'</bdi></a>')+
  (study?' · <a href="#'+study+'">'+t("Related study","İlgili araştırma")+'</a>':"")+
  ' · <a href="calendar/review/difference-notes.json">JSON</a>';
 byId("worldClockNote").hidden=d.id!=="diyanet";
 if(d.id==="diyanet"){
  const annual=reportData.annualClocks.summary.world,world=reportData.transitionCoverage.groups.world;
  const reviewed=world.original.events.map(c=>[world.days,...c]);
  byId("worldClockRows").innerHTML=table(t(["Event","Original archive","Updated calendar","Verified local time","With district correction"],
   ["Vakit","İlk arşiv","Güncel takvim","Doğrulanmış yerel saat","İlçe düzeltmesiyle"]),eventLabels().map((name,i)=>[name,...[annual.archive,annual.current,reportData.verifiedClocks.summary.world.verified,reviewed].map(a=>{
    const [n,,w]=a[i];return rate(w,n)+"<small>"+fmt(w)+" / "+fmt(n)+"</small>";
   })]));
 }
}
function targetAudit(method){
 const group=reportData.targetAudit.filter(r=>r.method===method);
 const panel=byId("targetAudit");
 panel.hidden=!group.length;
 if(!group.length)return;
 const units={site:t("location","konum"),month:t("month","ay"),week:t("seven-day block","yedi günlük blok"),date:t("date","tarih")};
 const unit=units[group[0].unit];
 const source={mwl:"north46",russia:"north46",qatar:"east46",jordan:"east46",jakim:"east46",morocco:"atlas46",tunisia:"atlas46",moonsighting:"target-audit"}[method];
 const note={
  mwl:t("The London trial also displaced 20 exact Asr times. Four additional months did not repeat the December result.","Londra denemesi ayrıca 20 birebir ikindi eşleşmesini bozdu. Dört ek ayda aralık sonucu tekrarlanmadı."),
  russia:t("The original Moscow trial displaced three exact Isha matches. The separate retain-close option preserves them. The 2021 dawn rule failed on all 60 spring checks in 2025 and 2026.","İlk Moskova denemesi üç birebir yatsı eşleşmesini bozdu. Ayrı retain-close seçeneği üçünü de koruyor. 2021 imsak kuralı 2025 ve 2026 ilkbaharındaki 60 kontrolde eşleşmedi."),
  qatar:t("The doha-evening option leaves the other four events unchanged. Check local calendar coverage before using it.","doha-evening seçeneği diğer dört vakti koruyor. Kullanmadan önce yerel takvimin kapsamını kontrol edin."),
  jordan:t("The Amman trial covers just three January days here. In May it matched 29 of 31 sunrises.","Amman denemesi burada yalnızca üç ocak gününü kapsıyor. Mayısta 31 doğuşun 29’u eşleşti."),
  jakim:t("Only KTN01 and KTN02 use the zone timetable for Isha in this test. All other zones keep their original city times.","Bu denemede yalnız KTN01 ve KTN02 yatsı için bölge takvimini kullanıyor. Diğer bölgelerde şehir saatleri korundu."),
  moonsighting:t("Option 2 matches the London calendar with standard Asr and red twilight. General twilight alone matches 109 of 365 Isha times.","Londra takvimindeki 2 numaralı seçenek standart ikindi ve kızıl şafak kullanıyor. Genel şafakla 365 yatsının 109’u eşleşiyor."),
  morocco:t("The catalog rule for 1 October 2026 through 9 January 2027 keeps the earlier of the default and the SRTM estimate. Station heights left 14 misses in Tétouan. Catalog elevations resolved them in October–December 2026. In the separate January 1–9, 2027 check, sunrise improved from 103 to 135 of 135 at ±3 minutes.","1 Ekim 2026–9 Ocak 2027 için katalog kuralı varsayılan doğuş ile SRTM tahmininden erken olanı alıyor. İstasyon rakımında Tetuan’da 14 fark kaldı. Katalog noktasının rakımıyla Ekim–Aralık 2026’da bu farklar kapandı. 1–9 Ocak 2027 kontrolünde ±3 dakika içindeki doğuşlar 103/135’ten 135/135’e çıktı."),
  tunisia:t("The elevation trial uses shifts of at least three minutes. All gains came from Gafsa. Elevation alone cannot establish the true horizon.","Rakım denemesi en az üç dakikalık değişimleri kullanıyor. Tüm kazanımlar Kafsa’da. Tek başına rakım gerçek ufku belirlemiyor.")
 }[method];
 panel.querySelector("summary").textContent=t("Local alternatives and losses · ±3 min","Yerel seçenekler ve kayıplar · ±3 dk");
 const comparisonTable=(model,title)=>{
  const head=[t("Event","Vakit"),t("Current","Mevcut"),t("Needed for 99%","%99 için eksik"),title,t("Gained","Kazanılan"),t("Lost","Kaybedilen"),t("Exact matches lost","Bozulan birebir")];
  const rows=group.map(r=>{
   const label=eventLabels()[["fajr","sunrise","dhuhr","asr","maghrib","isha"].indexOf(r.key)],score=r[model];
   return '<tr><th scope="row">'+label+'</th>'+[r.counts[3]+"/"+r.days,r.needed,score.hits+"/"+r.days,score.gains,score.lost,score.displaced]
    .map(c=>'<td>'+c+'</td>').join("")+'</tr>';
  });
  return '<div class="scroll" tabindex="0"><table><thead><tr>'+head.map(c=>'<th scope="col">'+c+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>';
 };
 byId("targetAuditBody").innerHTML='<p>'+note+'</p>'+comparisonTable("candidate",t("Local trial","Yerel deneme"))+
  '<p>'+t("Each row compares the same dates. The main scores still use the defaults.","Her satırda tarihler aynı. Ana puanlar hâlâ varsayılan hesabı kullanıyor.")+
  ' · <a href="calendar/review/'+source+'.json">JSON</a></p><h4>'+t("Fixed minute shifts","Sabit dakika düzeltmeleri")+'</h4><p>'+t(
  'Each '+unit+' was set aside in turn. We selected the smallest whole-minute shift giving the most matches on the remaining data, then scored the omitted group. The table totals those tests. A lost exact match can still be within three minutes.',
  'Her '+unit+' sırayla ayrıldı. Kalan veride en çok eşleşmeyi veren, sıfıra en yakın tam dakika düzeltmesini seçtik. Tabloda yalnızca ayrılan grupların test sonuçlarını topladık. Bozulan bir birebir eşleşme üç dakika içinde kalabilir.')+
  '</p>'+comparisonTable("transfer",t("Held out","Ayrılan gruplarda"))+'<p>'+
  t("The library does not apply these shifts. Small samples can give misleading results.","Kütüphane bu düzeltmeleri uygulamıyor. Küçük örneklemler yanıltıcı olabilir.")+
  ' · <a href="calendar/review/target-audit.json">JSON</a></p>';
}
function methodBreakdown(d){
 targetAudit(d.id);
 const rows=reportData.tolerance.methods[d.id];
 const heads=[t("Event","Vakit"),t("Exact","Birebir"),...([1,2,3].map(minuteLabel)),t("Min. for 99%","%99 için en az"),t("Next step","Sonraki hedef")];
 const body=rows.map((r,i)=>{
  const [n]=r,contrast=d.type==="contrast";
  const first=r.slice(1).findIndex(v=>n&&100*v>=99*n);
  const next=thresholds.find(k=>n*k>100*r[minutes+1]);
  const label=!n||contrast?"—":first<0?t("Over 3 min","3 dk üzeri"):first===0?t("Exact","Birebir"):minuteLabel(first);
  const step=!n?t("No data","Veri yok"):contrast?t("Context","Bilgi"):!next?t("99% met","%99 sağlandı"):
    percent(next)+" · +"+fmt(Math.ceil(n*next/100)-r[minutes+1]);
  return '<tr><th scope="row">'+eventLabels()[i]+'</th>'+r.slice(1).map((w,j)=>'<td data-label="'+heads[j+1]+'" class="'+(j===minutes?"picked ":"")+
   (contrast||!n?"neutral":w*100>=99*n?"hit":"shortfall")+'">'+(n?'<strong>'+rate(w,n)+'</strong><small>'+fmt(w)+' / '+fmt(n)+'</small>':"—")+'</td>').join("")+
   '<td data-label="'+heads[5]+'">'+label+'</td><td data-label="'+heads[6]+'">'+step+'</td></tr>';
 }).join("");
 byId("methodBreakdown").innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+body+'</tbody></table></div>';
 byId("nextHint").textContent=minuteLabel(minutes)+t(" · The last column counts extra matches needed at the next threshold. The first qualifying tolerance includes exact matches."," · Son sütun bir sonraki eşik için gereken ek eşleşme sayısıdır. İlk %99 sütununda birebir eşleşme de hesaba katılır.");
}
function groupStudies(){
 // Split the shared long-form panels at their existing link targets.
 for(const [panel,sections] of [
  ["validation",{clockStudy:"diyanet",karachiStudy:"karachi",tehranYear:"tehran",kingLocation:"isna",austinStudy:"isna",minneapolisStudy:"isna",usStudy:"isna",dawnLimits:"isna",dawnStudy:"isna",kingPaper:"isna",kingHorizon:"isna",lisbonStudy:"portugal",jakartaExtra:"kemenag",kelantanStudy:"jakim",myStudy:"jakim",malaysiaStudy:"jakim"}],
  ["experiments",{dohaStudy:"qatar",singaporeStudy:"singapore",tunisStudy:"tunisia",moonOptions:"moonsighting",polarStudy:"moonsighting",allZones:"jakim"}]
 ]){
  let group;
  for(const node of [...byId(panel).children]){
   if(sections[node.id]){
    group=document.createElement("div");
    group.dataset.owner=sections[node.id];
    node.before(group);
   }
   if(group)group.append(node);
  }
 }
 for(const [id,owner] of Object.entries({regions:"diyanet",londonStudy:"mwl",moscowLocalStudy:"russia",moscowStudy:"russia",moscow2026:"russia",ammanStudy:"jordan",moroccoStudy:"morocco",algeriaStudy:"algeria"}))
  byId(id).dataset.owner=owner;
}
function showReport(){
 const key=location.hash.slice(1);
 const scoped=key.match(/^([a-z-]+)-(locations|experiments|validation|targetAudit)$/);
 const anchor=key?byId(scoped?scoped[2]:key):null;
 const owner=anchor&&anchor.closest("[data-owner]")?.dataset.owner;
 const id=scoped?.[1]||owner||(anchor?.closest?.("#locations")?placeMethod:key==="validation"?"diyanet":key==="experiments"?"qatar":key.replace(/^method-/,""));
 const d=profiles.find(p=>p.id===id);
 const changed=active!==(d?.id??"");
 active=d?.id??"";
 if(changed){
  selected=-1;below=false;placeQuery="";
  byId("placeSearch").value="";
  byId("clockFilter").value="-1";byId("belowTarget").checked=false;
  byId("allPlaces").open=!!d&&d.id!=="diyanet";
 }
 byId("methodPicker").value=active;
 for(const el of main.querySelectorAll("[data-owner]"))el.hidden=el.dataset.owner!==active;
 for(const el of main.querySelectorAll("[data-overview]"))el.hidden=!!d;
 for(const el of main.querySelectorAll("[data-detail]"))el.hidden=!d;
 const trials=previews.some(r=>previewOwner(r.id)===active);
 byId("validation").hidden=!byId("validation").querySelector("[data-owner]:not([hidden])");
 byId("experiments").hidden=!trials&&!byId("experiments").querySelector("[data-owner]:not([hidden])");
 byId("previewTable").hidden=!trials;
 byId("trialIntro").textContent=({qatar:t("The first table covers the original 90 days and a 29-day spring control. The next comparison adds a second 29-day control.","İlk tablo 90 günlük geliştirme ve 29 günlük ilkbahar kontrolünü içeriyor. Alttaki karşılaştırmaya 29 günlük ikinci bir kontrol ekledik."),
 singapore:t("The 2025–27 trial adds one minute to Maghrib on local Ramadan fasting days. We also checked 2024 separately.","2025–27 denemesi yerel Ramazan oruç günlerinde akşama bir dakika ekliyor. 2024’ü ayrıca kontrol ettik."),
 moonsighting:t("London and Sydney use provider option 2. The polar study retains all available clocks.","Londra ve Sidney’de sağlayıcının 2 numaralı seçeneği kullanıldı. Kutup çalışması mevcut tüm vakitleri kapsıyor.")})[active]??"";
 byId("hourNote").hidden=active!=="diyanet";
 const links=[byId("locations"),byId("regions"),byId("validation"),...Array.from(main.querySelectorAll("section[data-owner]:not(#regions)"),panel=>panel.id?panel:panel.querySelector("details")),byId("experiments")].filter(el=>!el.closest("[hidden]"));
 byId("outline").innerHTML=links.map(el=>'<a href="#'+(["locations","experiments","validation"].includes(el.id)?active+"-"+el.id:el.id)+'">'+(el.id==="locations"?t("Locations","Konumlar"):el.id==="regions"?t("Regions","Bölgeler"):el.querySelector("h2,summary").textContent)+'</a>').join("");
 const title=d?d.names[tr?1:0]:t("Prayer times across 22 methods","22 yöntemde namaz vakitleri");
 main.querySelector("h1").textContent=title;
 document.title=title+" · AzanAir";
 if(d){
  placeMethod=d.id;

  byId("reportSource").href=methodLink(d.id);
  byId("sampleInfo").textContent=[d.locations[tr?1:0],d.start+" – "+d.end,fmt(d.days)+t(" location-days"," konum-gün"),kinds()[d.type]].join(" · ");
  if(anchor?.id==="locations")byId("allPlaces").open=true;
 }
 tables();
 if(anchor&&main.contains(anchor)&&!anchor.closest("[hidden]")){
  for(let el=anchor;el&&el!==main;el=el.parentElement)if(el.tagName==="DETAILS")el.open=true;
  anchor.scrollIntoView();
 }else if(changed||key==="overview")window.scrollTo(0,0);
}
function calendarChecks(){
 const origin=t("Default","Varsayılan");
 const grid=(id,head,rows)=>{
  byId(id).innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
   rows.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 };
 const prayers=t(["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"],["İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"]);
 grid("civilDatesTable",t(["Year","Sites with changes","Changed days","Previous evening","No crossing","Crossing"],["Yıl","Değişen konum","Değişen gün","Önceki akşam","Geçiş yok","Geçiş var"]),
  reportData.transitionDates.map(r=>[r.year,r.sites,fmt(r.changed),r.rows.length,r.absent,r.rows.length-r.absent]));
 const {M3M6P2027:a,M3M6P2026:b,TMBJ32027:h}=reportData.africaHistory;
 grid("africaHistoryTable",[t("Point","Nokta"),...prayers],
  [["Abuja · 2027",a.catalog],[t("National Mosque","Ulusal Cami"),a.mosque],["Suleja · Getty",a.sulejaGetty],["Suleja · GeoNames",a.sulejaGeo],
   ["Abuja · 12/2026",b.catalog],["Suleja · Getty · 12/2026",b.sulejaGetty],["Hargeisa",h.catalog],["Hargeisa · +1°",h.eastDegree]]
   .map(([name,v])=>[name,...v.counts.map(c=>c[minutes]+"/"+v.days)]));
 const names={austin:"Austin",king:"Kingston",ocean:"Ocean County",london:"London, ON",icna:"Oakbrook Terrace",cleveland:"Cleveland",all:t("Total","Toplam")};
 grid("austinTransferTable",t(["Sample","Default","55 s","Lost","Exact losses","60 s"],["Örneklem","Varsayılan","55 sn","Kayıp","Birebir kayıp","60 sn"]),
  Object.entries(reportData.austinTransfer.results).map(([id,r])=>[names[id],r.raw.hits[minutes]+"/"+r.n,r.standard.hits[minutes]+"/"+r.n,r.standard.loss[minutes],r.standard.loss[0],r.full.hits[minutes]+"/"+r.n]));
 const l=reportData.labuan2018;
 grid("labuanCheckTable",[t("Sample","Örneklem"),...prayers],
  [[t("All dates","Tüm tarihler"),l.literal],[t("Outside August","Ağustos hariç"),l.unaffected],[t("August · shifted columns","Ağustos · kaydırılmış sütunlar"),l.augustHypothesis]]
  .map(([name,v])=>[name,...v.map(c=>c[minutes+1]+"/"+c[0])]));
 grid("singaporeShadowTable",t(["Year","Days","Default","Round up","57 s","Exact losses","Earlier trial"],["Yıl","Gün","Varsayılan","Yukarı yuvarla","57 sn","Birebir kayıp","Önceki deneme"]),
  reportData.singaporeShadow.rows.map(r=>[r.year,r.days,r.raw.within,r.ordinary.within,r.s57.within,r.s57.lost,r.trial.within]));
 grid("kelantan66Rows",[t("Zone · year","Bölge · yıl"),t("City 18°","Şehir 18°"),t("Station 17°","İstasyon 17°"),t("Lost","Kayıp"),t("Available","Kullanılabilir")],
  reportData.kelantan66.map(r=>[r.zone+" · "+r.year+" · ±"+minutes,r.controls.city18.hits[minutes]+"/"+r.days,r.selected[minutes]+"/"+r.days,r.controls.city18.loss[minutes],r.zone==="KTN02"&&r.year===2021?t("No","Hayır"):t("Yes","Evet")]));
 const dipNames=t(["Point","Catalog rule","Angle only","Margin only","Both changes"],["Nokta","Katalog kuralı","Yalnız açı","Yalnız pay","İki değişiklik"]);
 grid("dip66Rows",[t("Study · model","Çalışma · model"),t("Exact","Birebir"),"±1","±2","±3",t("Exact losses","Birebir kayıp")],
  Object.entries(reportData.dip66).flatMap(([k,r])=>r.scores.map((v,i)=>[
   (k.startsWith("catalog")?15:25)+" · "+(k.endsWith("autumn")?"2026-10–12":"2027-01")+" · "+dipNames[i],...v.hits.map(n=>n+"/"+r.days),v.lost[0]])));
 const ru71=[[reportData.winter71,"01"],[reportData.aug71,"08"],[reportData.september72,"09"]];
 const series71=(id,sets)=>grid(id+"Rows",[t("Sample","Örneklem")+" · ±"+minutes,...prayers,t("Larger errors","Büyüyen fark")],
  sets.map(([label,days,s])=>[label,...s.map(e=>e.hits[minutes]+"/"+days),s.reduce((n,e)=>n+e.worse,0)]));
 series71("moscow71",ru71.flatMap(([dataset,month])=>dataset.flatMap(r=>["base","trial","selected"].map((k,i)=>[
  r.year+"-"+month+" · "+[origin,t("Local","Yerel"),"retain-close"][i],r.days??31,r.scores[k]]))));
 series71("southall71",reportData.southall71.map((r,j)=>[r,[t("March 2025","Mart 2025"),t("December 2026","Aralık 2026"),"Southall 2026",t("MWL office 2026","MWL ofisi 2026")][j]]).flatMap(([r,name])=>["base","london","keepAsr"].map((k,i)=>[name+" · "+["MWL","M25",t("M25 with local Asr","M25 ve yerel ikindi")][i],r.days,r.scores[k]])));
 series71("moscow77",reportData.moscow77.rows.flatMap(r=>["base","selected"].map((k,i)=>[
  '<a href="'+r.url+'">'+r.month+'</a> · '+(i?t("Trial","Deneme"):origin),r.days,r.scores[k]])));
 grid("noon77Rows",[t("December","Aralık"),t("Current","Mevcut")+" ±"+minutes,t("One minute later","Bir dakika sonra")+" ±"+minutes,t("Exact matches lost","Kaybolan birebir eşleşme")],
  reportData.moscow77.noon.map(y=>[y.year,y.current[minutes]+"/31",y.later[minutes]+"/31",y.lost]));
 series71("moscow76",reportData.moscow76.rows.flatMap(r=>["base","september"].map((k,i)=>[
  '<a href="'+r.url+'">'+r.month+'</a> · '+(i?t("Trial","Deneme"):origin),r.days,r.scores[k]])));
 const us76=reportData.isna76;
 grid("isna76Rows",["Cleveland 2027",...prayers],
 [[t("Exact","Birebir"),...us76.keys.map(k=>us76.result[k].hits[0]+"/365")],["±"+minutes,...us76.keys.map(k=>us76.result[k].hits[minutes]+"/365")]]);
 grid("amman129Rows",[t("Amman Arab University","Amman Arap Üniversitesi")+" · ±"+minutes,...prayers],
  ["city","sunrise","pair"].map((mode,i)=>[[t("City","Şehir"),t("Sunrise only","Yalnız doğuş"),t("Two points","İki nokta")][i],
   ...reportData.amman129.results[mode].map(r=>r.hits[minutes]+"/"+reportData.amman129.days)]));
 const amman124=reportData.amman124;
 grid("amman124Rows",[t("Month","Ay")+" · ±"+minutes,t("City sunrise","Şehir doğuşu"),t("Trial sunrise","Deneme doğuşu"),t("Marka vs PyEphem","Marka ve PyEphem")],
  Object.entries(amman124.months).map(([month,r],i)=>['<a href="'+amman124.url+'#page='+(i+1)+'">'+month+'</a>',...[r.base[1],r.pair[1],r.solar[1]].map(c=>c[minutes]+"/"+r.days)]));
 const jo75=reportData.amman75, jo113=reportData.amman113, jo141=reportData.amman141;
 grid("amman75Rows",[t("Source","Kaynak")+" · ±"+minutes,...prayers],
  [...jo75.rows.map(r=>["Awqaf · "+(r.year==="all"?t("previous total","önceki toplam"):r.year),r.events]),["Awqaf · "+t("winter additions","kış ekleri"),jo113.fresh],["Awqaf · "+t("March additions","Mart ekleri"),jo141.fresh],["Awqaf · "+t("combined","toplam"),jo141.combined],["Iftaa · "+t("all","tümü"),reportData.amman92.all],["Iftaa · "+t("added","eklenen"),reportData.amman92.fresh]]
   .flatMap(([name,events])=>["base","trial","rise"].map((k,i)=>[name+" · "+[t("standard","standart"),t("two points","iki nokta"),t("sunrise only","yalnız doğuş")][i],
     ...events.map(s=>s[k==="rise"?(s.key==="sunrise"?"trial":"base"):k][minutes]+"/"+s.n)])));
 const jo142=reportData.amman142;
 grid("amman142Rows",[t("Date · event","Tarih · vakit"),t("Nearby days","Yakın gün"),t("Index","Dizin"),t("Two points","İki nokta"),"Al-Ghad"],
  jo142.rows.map(r=>['<a href="'+r.url+'">'+r.date+'</a> · '+prayers[jo142.scores.findIndex(s=>s.key===r.key)],r.n,...[r.index,r.trial,r.paper].map(v=>v.toLocaleString(t("en","tr"),{minimumFractionDigits:1}))]));
 grid("amman142Windows",[t("Days either side","İki yönde gün"),t("Checked","İncelenen"),t("Flagged","İşaretlenen"),t("In common","Ortak")],
  jo142.windows.map(r=>["±"+r.radius,r.checked,r.flagged,r.shared]));
 grid("paper75Rows",["Al-Ghad",t("Event","Vakit"),t("Ministry − paper (min)","Bakanlık − gazete (dk)"),t("Trial − paper (min)","Deneme − gazete (dk)")],
  [...jo75.audit,jo113.audit].map(r=>['<a href="'+r.url+'">'+r.date+' · '+r.issue+'</a>',prayers[jo75.rows[2].events.findIndex(e=>e.key===r.key)],r.ministry,r.trial]));
 grid("winter74Rows",[t("Place · year","Yer · yıl"),t("Before","Önce")+" ±"+minutes,t("Trial","Deneme")+" ±"+minutes,t("Changed","Değişen"),t("Below horizon at noon","Öğleyin ufuk altında"),t("Low shadow target","Alçak gölge açısı"),t("Local crossing","Yerel geçiş"),t("Order conflicts","Sıra çelişkisi")],
  reportData.winter74.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',r.old[minutes]+"/"+r.days,r.now[minutes]+"/"+r.days,r.changed,r.below,r.low,r.local,r.impossible]));
 grid("moon121Rows",[t("City","Şehir"),t("Morning","Sabah"),t("Night (min)","Gece (dk)"),t("PyEphem (min)","PyEphem (dk)"),t("Isha to Fajr (min)","Yatsıdan sabaha (dk)"),t("Reminder","Hatırlatma")],
  reportData.moon121.map(r=>[r.city.split(" · ")[0],r.date,r.night,r.solarNight,r.gap??"—",
   !r.gap?t("Unresolved","Çözülemedi"):r.merged?t("At Fajr","Sabah vaktinde"):t("10 min early","10 dk önce")]));
 grid("moon120Rows",[t("City","Şehir"),t("Date","Tarih"),t("Twilight","Şafak"),prayers[0]+" (min)",prayers[1]+" (min)"],
  reportData.moon120.map(r=>[
   '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+'</a>'+(r.pin?" *":""),r.changes[0].date,
   r.option?t("White","Beyaz"):t("General","Genel"),...r.changes.map(c=>c.after===null?"—":c.before+" → "+c.after)]));
 grid("moon119Rows",[t("City","Şehir"),t("Date","Tarih"),t("Twilight","Şafak"),t("Event","Vakit"),t("Before (min)","Önce (dk)"),t("After (min)","Sonra (dk)")],
  reportData.moon119.flatMap(r=>r.changes.map(c=>[
   '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+'</a>'+(r.pin?" *":""),c.date,
   r.option?t("White","Beyaz"):t("General","Genel"),prayers[c.key==="fajr"?0:5],c.before,c.after])));
 grid("moon118Rows",[t("City","Şehir"),t("Date","Tarih"),t("Twilight","Şafak"),t("Event","Vakit"),t("Before (min)","Önce (dk)"),t("After (min)","Sonra (dk)")],
  reportData.moon118.flatMap(r=>r.changes.map(c=>[
   '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+'</a>'+(r.pin?" *":""),c.date,
   r.option?t("White","Beyaz"):t("General","Genel"),prayers[c.key==="fajr"?0:5],c.before,c.after])));
 grid("moon108Rows",[t("City","Şehir"),t("Date","Tarih"),t("Twilight","Şafak"),t("Event","Vakit"),t("Before (min)","Önce (dk)"),t("After (min)","Sonra (dk)")],
  reportData.moon108.flatMap(r=>r.changes.map(c=>[
   '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+'</a>'+(r.pin?" *":""),c.date,
   r.option?t("White","Beyaz"):t("General","Genel"),prayers[c.key==="fajr"?0:5],c.before,c.after])));
 grid("moon107Rows",[t("City · year","Şehir · yıl"),t("Twilight","Şafak"),t("Changed days","Değişen gün"),...[0,1,4,5].map(i=>prayers[i]+" ±"+minutes)],
  reportData.moon107.map(r=>[
    '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>'+(r.prediction?" *":""),
    r.option?t("White","Beyaz"):t("General","Genel"),r.changed,
    ...[0,1,4,5].map(i=>{const e=r.events[i];return e.before[minutes]+" → "+e.after[minutes]+" / "+e.available;})]));
 grid("moon106Rows",[t("City · evening","Şehir · akşam"),t("Twilight","Şafak"),t("Night (min)","Gece (dk)"),t("Old error (min)","Eski fark (dk)"),t("New error (min)","Yeni fark (dk)"),t("Year before","Yıllık önce")+" ±"+minutes,t("Year after","Yıllık sonra")+" ±"+minutes],
  reportData.moon106.rows.filter(r=>r.focus).map(r=>{
   const c=r.changes[0];
   return ['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+c.date+'</a>',
    r.option?t("White","Beyaz"):t("General","Genel"),c.minutes,c.before??"—",c.after??"—",
    r.before[minutes]+"/"+r.available,r.after[minutes]+"/"+r.available];
  }));
 grid("moon105Rows",[t("City · year","Şehir · yıl"),t("Twilight","Şafak"),t("Changed","Değişen"),t("Before","Önce")+" ±"+minutes,t("After","Sonra")+" ±"+minutes,t("Missing","Eksik")],
  reportData.moon105.rows.filter(r=>r.madhab==="standard"&&(!r.option||r.holdout)).map(r=>[
   '<a href="'+r.url+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',r.option?t("White","Beyaz"):t("General","Genel"),r.changed,
   r.base[minutes]+"/"+r.available,r.now[minutes]+"/"+r.available,r.days-r.available]));
 grid("moon104Rows",[t("City · year","Şehir · yıl"),t("Profile","Profil"),t("Days changed","Değişen gün"),t("Fajr","Sabah")+" ±"+minutes,t("Isha","Yatsı")+" ±"+minutes],
  reportData.moon104.rows.flatMap(r=>r.profiles.map((profile,i)=>[
   '<a href="'+r.url+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',profile,r.changed,
   ...(i?r.hanafi:r.events).map(e=>e.base[minutes]+" → "+e.now[minutes]+" / "+e.available)])));
 grid("moon112Rows",[t("City · option","Şehir · seçenek")+" ±"+minutes,...prayers.slice(0,3),"Asr(S)","Asr(H)",...prayers.slice(4)],
  reportData.moon112.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" "+r.year+'</a> · '+(r.option?t("Red","Kızıl"):t("General","Genel")),...r.matched.map(c=>c[minutes]+"/"+r.days)]));
 grid("moon99Rows",[t("2026 · comparison","2026 · karşılaştırma")+" ±"+minutes,...prayers.slice(0,3),"Asr(S)","Asr(H)",...prayers.slice(4)],
  reportData.moon99.flatMap(r=>["base","now"].map(k=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+'</a> · '+(k==="base"?t("point","nokta"):t("catalog","katalog")),...r[k].map(e=>e[minutes]+"/"+r.days)])));
 grid("moon88Rows",t(["Location · year","Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha"],["Konum · yıl","Sabah","Güneş","Öğle","İkindi (S)","İkindi (H)","Akşam","Yatsı"]),
  reportData.moon88.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',...r.now.map(e=>e[minutes]+"/"+r.days)]));
 for(const key of ["moon85","moon86"])grid(key+"Rows",[t("Place · year","Yer · yıl"),t("Profile","Profil"),t("Before","Önce")+" ±"+minutes,t("After","Sonra")+" ±"+minutes,t("Changed","Değişen"),"JPL ±1",t("Asr ≤ Dhuhr","İkindi ≤ Öğle")],
  reportData[key].map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',r.moonsightingProfile,r.base[minutes]+"/"+r.observed,r.now[minutes]+"/"+r.observed,r.changed,r.jpl[1]+"/"+r.changed,r.unordered]));
 grid("moon73Rows",[t("Place · year","Yer · yıl"),t("Before","Önce")+" ±"+minutes,t("After","Sonra")+" ±"+minutes,t("Changed · matched","Değişenlerde uyum"),"JPL ±1",t("Asr ≤ Dhuhr","İkindi ≤ öğle")],
  reportData.moon73.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+" · "+r.year+'</a>',r.old[minutes]+"/"+r.observed,r.now[minutes]+"/"+r.observed,r.changedHits[minutes]+"/"+r.changed,r.jpl[1]+"/"+r.valid,r.unordered]));
 const pairedMoon=reportData.moon70;
 const pairedDays=pairedMoon.rows.filter(r=>r.method===1).reduce((n,r)=>n+r.days,0);
 grid("moon70Totals",[t("Twilight · Asr","Şafak · ikindi"),...prayers],
  pairedMoon.modes.map((mode,i)=>[mode,...pairedMoon.totals[i].map(c=>c[minutes]+"/"+pairedDays)]));
 grid("moon70Sources",[t("City","Şehir"),t("White","Beyaz"),t("Red","Kızıl"),t("Isha gap >3 min","Yatsı farkı >3 dk"),t("White after midnight","Gece yarısından sonra beyaz şafak")],
  pairedMoon.rows.filter(r=>r.method===2).map(r=>{
   const white=pairedMoon.rows.find(s=>s.id===r.id&&s.year===r.year&&s.method===1);
   return [r.city.split(" · ")[0],...[white,r].map(s=>'<a href="'+s.url.replaceAll("&","&amp;")+'">'+s.year+'</a>'),r.ishaDifference[3]+"/"+r.days,white.rollovers];
  }));
 const twilight149=t(["General","White","Red"],["Genel","Beyaz","Kızıl"]);
 grid("moon149Rows",[t("City · calculation","Şehir · hesap")+" ±"+minutes,...twilight149],
  reportData.moon149.rows.flatMap(r=>r.checked.map((row,i)=>[
   r.city.split(" · ")[0]+" "+r.year+" · "+twilight149[i],
   ...row.map((h,j)=>'<a href="'+r.urls[j].replaceAll("&","&amp;")+'">'+h[minutes]+"/"+r.days+'</a>')])));
 grid("moon140Rows",[t("White twilight","Beyaz şafak")+" ±"+minutes,...prayers,t("Isha gap >3 min","Yatsı farkı >3 dk")],
  reportData.moon140.rows.flatMap(r=>r.checked.map((hits,i)=>[
   '<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+' '+r.year+'</a> · '+(i?t("Hanafi","Hanefî"):t("Standard","Standart")),
   ...hits.map(h=>h[minutes]+"/"+r.days),r.gap+"/"+r.days])));
 const london130=reportData.moon130;
 grid("moon130Rows",[t("London 2026","Londra 2026")+" ±"+minutes,...prayers,t("All pairs ≥99%","Tüm çiftler ≥%99")],
  ["original","explicit"].map((k,i)=>[i?t("Explicit red","Açık kızıl şafak"):t("Default General","Varsayılan genel şafak"),
   ...london130.rows.map(r=>r[k][minutes]+"/"+london130.days),(i?london130.after:london130.before)[minutes]+"/132"]));
 const paired=reportData.moon123;
 grid("moon123Rows",[t("City · year","Şehir · yıl"),t("General","Genel")+" ±"+minutes,t("Red","Kızıl")+" ±"+minutes,t("General vs red","Genel / kızıl")+" ±"+minutes,t("Largest gap","En büyük fark"),t("Calculator","Hesaplayıcı")],
  paired.rows.map(r=>{
   const link=(url,score)=>'<a href="'+url.replaceAll("&","&amp;")+'">'+score[minutes]+'/'+r.days+'</a>';
   const example=(profile,label)=>'<a href="'+urlFor("calculator.html")+'&amp;moonCity='+r.id+'&amp;date='+r.example.date+'&amp;moonProfile='+profile+'">'+label+'</a>';
   return [r.city.split(" · ")[0]+" · "+r.year,link(r.url,r.general),link(r.redUrl,r.red),r.cross[minutes]+"/"+r.days,r.example.date+" · "+r.example.minutes+t(" min"," dk"),example("general-standard",t("General","Genel"))+" · "+example("method-2",t("Red","Kızıl"))];
  }));
 grid("moon123Totals",[t("Timetable","Takvim")+" · ±"+minutes,...prayers],
  [paired.total,paired.extra].flatMap((r,i)=>["general","red"].map(key=>[(i?t("New pairs","Yeni çiftler"):t("All pairs","Tüm çiftler"))+" · "+(key==="red"?t("Red","Kızıl"):t("General","Genel")),...[...r.other,r[key]].map(h=>h[minutes]+"/"+r.days)])));
 const dual=reportData.moon65;
 const dualScore=(r,k,kind)=>r.models[k][kind].map(h=>h[minutes]+"/"+r.days);
 grid("moon65Totals",[t("Profile","Profil")+" · ±"+minutes,...prayers],
  dual.models.flatMap((name,k)=>["printed","reviewed"].map(kind=>[
   (k?name:t("Default","Varsayılan"))+" · "+(kind==="printed"?t("printed","basılı"):t("verified clock","doğrulanmış saat")),...dualScore(dual.total,k,kind)])));
 grid("moon65Rows",[t("Place · year","Yer · yıl"),...prayers,t("Isha gap >3 min","Yatsı farkı >3 dk")],
  dual.rows.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+' · '+r.year+'</a>',...dualScore(r,1,"reviewed"),
   '<a href="'+r.redSource.replaceAll("&","&amp;")+'">'+r.ishaOverThree+'/'+r.days+'</a>']));
 grid("moonTransferTable",[t("City · year · option","Şehir · yıl · seçenek"),...prayers,t("Exact losses","Birebir kayıp")],
  reportData.moonTransfer.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+r.city.split(" · ")[0]+' · '+r.year+' · '+r.method+'</a>',...r.option.map(h=>h[minutes]+"/"+r.days),r.loss.reduce((n,h)=>n+h[0],0)]));
 const stations=reportData.moroccoStations.sites;
 const stationTotal=(k,i,field)=>stations.reduce((sum,r)=>sum+r[k][i][field][minutes],0);
 grid("moroccoStationsTable",[t("Model","Model"),...prayers,t("Lost","Kayıp")],
  [["base",t("Default","Varsayılan")],["elevation",t("Elevation","Yükseklik")],["weekly",t("First week","İlk hafta")]].map(([k,label])=>
   [label,...prayers.map((_,i)=>stationTotal(k,i,"hits")+"/1785"),prayers.reduce((n,_,i)=>n+stationTotal(k,i,"loss"),0)]));
 const cairo=reportData.cairoYear;
 byId("cairoYearLimit").textContent=minuteLabel(minutes);
 grid("cairoYearTable",[t("Month","Ay"),...prayers],
  [...cairo.rows,cairo.total].map(r=>[r.id==="annual"?t("Year","Yıl"):r.id,...r.hits.map(c=>c[minutes]+"/"+r.days)]));
 const control=Object.fromEntries(reportData.regionalTransfer.rows.map(r=>[r.id,r]));
 const six=(id,samples)=>grid(id+"Table",[t("Sample","Örneklem"),...prayers],
  samples.map(([label,days,row])=>[label,...row.map(n=>n+"/"+days)]));
 const names89={gafsa:t("Gafsa","Kafsa"),bizerte:"Bizerte",kairouan:t("Kairouan","Kayrevan")};
 grid("gafsa122Rows",[t("Point · ±","Nokta · ±")+minutes,...prayers],
  reportData.gafsa122.results.map(r=>[r.sample==="INM"?"INM":t("855 cells","855 hücre"),...r.events.slice(0,6).map(e=>e.local[minutes]+"/"+e.total)]));
 grid("gafsa103Rows",t(["Gafsa · reference","Reminder · point","Reminder · 314 m","Iftar · point","Iftar · 314 m"],["Kafsa · konum","Hatırlatma · nokta","Hatırlatma · 314 m","İftar · nokta","İftar · 314 m"]),
  reportData.gafsa103.rows.map(r=>['<a href="'+r.url+'">'+r.year+'</a> · '+(r.point==="inm"?"INM":"26TG9"),...r.events.flatMap(e=>["base","trial"].map(k=>e[k][minutes]+"/30"))]));
 grid("inm89Rows",t(["INM · year","Reminder · point","Reminder · trial","Iftar · point","Iftar · trial"],["INM · yıl","Hatırlatma · nokta","Hatırlatma · deneme","İftar · nokta","İftar · deneme"]),
  reportData.inm89.results.map(r=>['<a href="'+r.url+'">'+names89[r.site]+" · "+r.year+'</a>',...r.events.flatMap(e=>["base","trial"].map(k=>e.n?e[k][minutes]+"/"+e.n:"—"))]));
 grid("inm89Catalog",t(["Catalog ID","Maghrib · point","Maghrib · local","Larger differences"],["Katalog kimliği","Akşam · nokta","Akşam · yerel","Büyüyen fark"]),
  reportData.inm89.summary.map(r=>[names89[r.site]+" · "+r.id,r.base[minutes]+"/"+r.days,r.now[minutes]+"/"+r.days,r.worse]));
 const pointAudit=reportData.points69;
 for(const [id,groups,labels] of [
  ["tn69",["tunisia2026"],[origin,t("Gafsa only","Yalnız Kafsa"),t("Three INM points","Üç INM noktası")]],
  ["my69",["jakim2026","jakim2027"],[origin,t("Kelantan Isha","Kelantan yatsı"),t("Full zone","Tam bölge")]]
 ]){
  grid(id+"Rows",[t("Calculation","Hesap")+" · ±"+minutes,...prayers,t("Exact matches lost","Birebir kayıp")],
   groups.flatMap(k=>["base","selected","full"].map((mode,i)=>[k.slice(-4)+" · "+labels[i],
    ...pointAudit[k].map(r=>r[mode][minutes]+"/"+r.n),i?pointAudit[k].reduce((n,r)=>n+r[i===1?"lost":"fullLost"][0],0):"—"])));
 }
 grid("marl148Rows",[t("Month","Ay")+" · 2027",t("Fajr only","Yalnız imsak"),t("Isha only","Yalnız yatsı"),t("Both","İkisi de"),t("Other four events","Diğer dört vakit"),t("38 other sites","Diğer 38 konum")],
  reportData.marl148.months.map(m=>{
   const c=m.counts[minutes-1];
   return [m.month,c.onlyFajr,c.onlyIsha,c.both,c.daytime,c.other.reduce((a,b)=>a+b,0)+"/"+(6*c.otherDays)];
  }));
 const localSites=reportData.routes147;
 const perMethod=[...new Set(localSites.map(s=>s.method))].map(id=>{
  const sites=localSites.filter(s=>s.method===id);
  const counts=prayers.map((_,j)=>{
   const available=sites.filter(s=>s.observed[j]>0);
   if(id==="gulf"||!available.length)return null;
   return [available.filter(s=>s.hits[j][minutes]*100>=99*s.observed[j]).length,available.length];
  });
  return {id,counts};
 });
 const complete=c=>c&&c[0]===c[1];
 const pairCount=perMethod.flatMap(m=>m.counts).filter(complete).length;
 const methodCount=perMethod.filter(m=>m.counts.every(complete)).length;
 grid("routes147Rows",[t("Sites at 99%","%99’a ulaşan konumlar")+" · ±"+minutes,...prayers],
  perMethod.map(m=>[profiles.find(d=>d.id===m.id).names[tr?1:0],...m.counts.map(c=>c?c.join("/"):"—")]));
 const marl=localSites.find(s=>s.method==="diyanet"&&s.source==="U3YA6");
 grid("routes147Totals",[t("Local inputs","Yerel girdiler"),t("Pairs","Çiftler"),t("Methods","Yöntemler"),"Marl-Hamm · "+prayers[0],"Marl-Hamm · "+prayers[5]],
  [[t("Every measured site","Ölçülen her konum"),pairCount+"/132",methodCount+"/22",...[0,5].map(j=>marl.hits[j][minutes]+"/"+marl.observed[j])]]);
 const routeStudy=reportData.routes67;
 const routeModes=["archive","exactId","localInput","mappedPoint","mappedId"];
 const routeLabels=t(["Archive","Same point + ID","ID or local GPS","Two new points","New points + ID"],["Arşiv","Aynı nokta + kimlik","Kimlik veya yerel GPS","İki yeni nokta","Yeni noktalar + kimlik"]);
 grid("routeRows",[t("Method · event","Yöntem · vakit")+" · ±"+minutes,...routeLabels],[
  [t("Pairs at 99%","%99’a ulaşan çiftler"),...routeModes.map(k=>routeStudy.passing[k][minutes]+"/132")],
  ...routeStudy.rows.map(r=>[profiles.find(d=>d.id===r.method).names[tr?1:0]+" · "+prayers[["fajr","sunrise","dhuhr","asr","maghrib","isha"].indexOf(r.event)],...routeModes.map(k=>r[k].hits[minutes]+"/"+r.days)])]);
 const atThreshold=matrix=>matrix.map(c=>c[minutes]);
 six("atlanta67",reportData.atlanta67.flatMap((s,i)=>["base","plusFive"].map(k=>[(i?"2026":"2021, 2023–25")+" · "+(k==="base"?origin:"+5 "+t("min","dk")),s.days,atThreshold(s[k])])));
 six("gulf67",reportData.gulf67.map(s=>[s.start,s.days,atThreshold(s.hits)]));
 const ammanAudit=reportData.sunrise67;
 six("sunrise67",[ammanAudit.complete,ammanAudit.paper].flatMap((s,i)=>["city","trial"].map(k=>[(i?"Al-Ghad":t("Ministry","Bakanlık"))+" · "+(k==="city"?origin:t("Two points","İki nokta")),s.days,atThreshold(s[k])])));
 const trial63=reportData.return63;
 grid("return63Rows",[t("Location","Konum")+" · ±"+minutes,t("Changed","Değişen"),...trial63.variants],
  trial63.changed.map(s=>[reportData.autumnDawn.changed.find(r=>r.id===s.id).city,s.changed,...["base","extended","selected"].map(k=>s[k][minutes]+"/"+s.n)]));
 const worldLabels=t(["World","Europe","Asia","Oceania","Africa","North America","South America","Germany (subset)"],
   ["Dünya","Avrupa","Asya","Okyanusya","Afrika","Kuzey Amerika","Güney Amerika","Almanya (alt küme)"]);
 grid("worldPairsTable",[t("Region","Bölge")+" · ±"+minutes+" "+t("min","dk"),...t(["Complete pairs","Below · printed","Below · verified clocks","Below · moving-sun-first","Below · retain-close","Incomplete"],
  ["Tam çift","Hedef altı · basılı","Hedef altı · doğrulanmış saat","Hedef altı · moving-sun-first","Hedef altı · retain-close","Eksik"])],
  Object.values(reportData.world62[minutes-1].regions).map((r,i)=>[worldLabels[i],r.n,r.printed,r.reviewed,r.moving,r.selected,r.missing]));
 grid("worldMissesTable",[t("Location","Konum"),t("Prayer","Vakit"),t("Verified clocks","Doğrulanmış saat"),"moving-sun-first","autumn-retain-close",t("Needed","Gereken")],
  reportData.world62[minutes-1].misses.map(r=>[r.city+" · "+r.id,prayers[r.i],r.reviewed+"/"+r.days,r.moving+"/"+r.days,r.selected+"/"+r.days,r.days===365?362:t("Incomplete","Eksik")]));
 six("munich62",reportData.munich62.flatMap(r=>["standard","candidate"].map(k=>[
   r.id+" · "+(k==="standard"?origin:t("Munich trial","Münih denemesi"))+" · ±"+minutes+" "+t("min","dk"),r.days,r[k].map(a=>a[minutes])])));
 const observed=(id,label,model="within")=>[label,control[id].days,control[id][model]];
 six("qatarAutumn",[observed("NPZJS",origin,"raw"),observed("NPZJSEvening","doha-evening"),observed("NPZJS","doha")]);
 six("moscowTransfer",[observed("moscow2025","2025 · 2025","raw"),observed("moscow2025","2025 · 2026"),observed("moscow2026","2026 · 2026","raw"),observed("moscow2026","2026 · 2025")]);
 six("kairouanTransfer",[observed("kairouanAll",origin,"raw"),observed("kairouanAll",t("Four events","Dört vakit")),observed("kairouanSet",t("Maghrib only","Yalnız akşam"))]);
 const {jordan,mwl,gulf}=reportData.additionalSources;
 const within=series=>series.map(c=>c[1]);
 const {france48,indonesia48,mwl48}=reportData;
 grid("franceMosquesTable",[t("Mosque","Cami"),t("From","Başlangıç"),t("Isha ±3","Yatsı ±3"),t("Trial ±3","Deneme ±3"),t("Before Maghrib","Akşamdan önce")],
  france48.rows.map(r=>[r.city==="saint"?"Saint-Geniès":"Cachan",r.start,r.base[5][3]+"/"+r.days,r.trial[5][3]+"/"+r.days,r.invalidOrder]));
 six("indonesiaCities",indonesia48.rows.map(r=>[r.city.split(" ·")[0]+" "+r.start.slice(0,4),r.days,r.hits.map(c=>c[1])]));
 const london48=mwl48.portal.find(r=>r.id==="southall");
 const archive={...reportData.mwl51.regions,...reportData.belgium51.regions,...reportData.france51.regions,...reportData.mwl114.regions};
 grid("mwlHistoryTable",[t("2010 · sample","2010 · örneklem"),...prayers],
  Object.entries(archive).flatMap(([code,r])=>[["base",origin],["trial",t("Trial","Deneme")],["lost",t("Lost matches","Kayıplar")]]
   .map(([key,title])=>[code+" · "+title,...r.total.map(c=>key==="lost"?c.lost[minutes]:c[key][minutes]+"/"+c.n)])));
 const boundary115=reportData.mwl115;
 const roundLabels=t(["Round clocks","No rounding","Round gap"],["Saatleri yuvarla","Yuvarlama yok","Farkı yuvarla"]);
 grid("mwl115Rows",[t("Twilight · 10 min test","Alacakaranlık · 10 dk testi"),t("Event","Vakit"),"±"+minutes,t("Gained","Kazanım"),t("Lost","Kayıp"),t("Lost vs MWL","MWL’ye göre kayıp")],
  boundary115.modes.flatMap((mode,i)=>boundary115.total[mode].map((r,j)=>[
   (mode.startsWith("ephem")?"PyEphem":"AzanAir")+" · "+roundLabels[[0,1,0,1,2,2][i]],
   prayers[j?5:0],r.hits[minutes]+"/"+r.n,r.gains[minutes],r.losses[minutes],r.standardLoss[minutes]])));
 const office51=reportData.london51.all;
 six("londonOffice",[[t("Office","Ofis"),"officeMwl"],["Southall","mwl"],[t("Office · trial","Ofis · deneme"),"officeTrial"],[t("Southall · trial","Southall · deneme"),"trial"]]
  .map(([title,k])=>[title,office51.days,office51[k].map(a=>a[minutes])]));
 const spring51=reportData.russia51.periods.all;
 six("moscow2024",[[origin,"base"],["2025","v25"],["2026","v26"]].map(([label,k])=>[label,spring51.days,spring51[k+"Within3"]]));
 const l54=reportData.london54;
 grid("london2025Table",[t("Publication","Yayın"),...prayers.slice(0,4),t("Hanafi Asr","Hanefî ikindi"),...prayers.slice(4)],
  [["Somers Town",365,l54.annual],["MWL London",31,l54.office]].map(([label,n,a])=>[label,...a.map(v=>v?v[minutes]+"/"+n:"—")]));
 const m54=reportData.moscow54.groups.all;
 six("moscow2022",[[origin,"ordinary"],["2020–21","old"],["2025","v25"],["2026","v26"]].map(([label,k])=>[label,m54.days,m54[k].within3]));
 const {jordan53,amman53,moscow53}=reportData;
 six("ammanEditions",[
  ...[["catalog",origin],["reference",t("Published point","Basılı nokta")],["solar",t("Solar model","Güneş modeli")],["amman",t("Local trial","Yerel deneme")]]
   .map(([k,label])=>["1982 · "+label,jordan53.dates.length,jordan53.models[k].counters.map(a=>a[minutes])]),
  [t("2025 · Husna · local trial","2025 · Husna · yerel deneme"),amman53.days,amman53.trial.map(a=>a[minutes])]
 ]);
 const may53=moscow53.comparisons;
 six("moscowMay",[["HTML · DUM RF 2024",31,may53.htmlVs2024],["HTML · DUM RF 2025",31,may53.htmlVs2025],
  [t("DUM RF · regional 2025","DUM RF · bölge 2025"),31,may53.official2025VsRegion]]);
 const amman51=reportData.jordan51;
 grid("ammanIftaaTable",t(["Date","Prayer","Iftaa − Awqaf (min)","Trial − Iftaa (min)"],["Tarih","Vakit","İftâ − Bakanlık (dk)","Deneme − İftâ (dk)"]),
   amman51.conflicts.map(r=>[r.date,prayers[amman51.keys.indexOf(r.key)],r.iftaaMinusAwqaf,r.trialMinusIftaa]));
 const mwlNames={STK4J:"Madrid","5ZFPR":t("London","Londra"),"7Z46E":"Berlin","25W9J":"Cape Town","35Z5Y":t("Nasr City","Nasr"),southall:"Southall",mwllo:t("London office","Londra ofisi"),"9TBAN":t("Makkah","Mekke")};
 const conejo=reportData.mwl96;
 grid("mwl96Rows",[t("Point · Asr · ±","Nokta · İkindi · ±")+minutes,...prayers],
  [[t("Mosque · standard","Cami · standart"),conejo.site],
   [conejo.id+t(" · standard"," · standart"),conejo.city],
   [t("Mosque · Hanafi","Cami · Hanefi"),conejo.hanafi]]
   .map(([label,run])=>[label,...run.counts.map(c=>c[minutes]+"/"+conejo.days)]));
 const sample95=reportData.mwl95;
 grid("mwl95Rows",[t("Source · ±","Kaynak · ±")+minutes,...prayers],
  [...sample95.portal.map(p=>["Minhaj · "+mwlNames[p.id],...p.counts.map(c=>c[minutes]+"/"+sample95.dates.length)]),
   ["Vista · 2026",...sample95.vista.counts.map(c=>c[minutes]+"/"+sample95.vista.days)]]);
 grid("minhajLondonTable",[t("Difference (min)","Fark (dk)"),...prayers],
  [["AzanAir − Minhaj",...london48.delta],[t("Minhaj − mosque","Minhaj − cami"),...london48.portalMinusMosque]]);
 six("madridMonths",mwl48.madrid.map(r=>["Madrid 2026-"+String(r.month).padStart(2,"0"),r.days,r.counts.map(c=>c[3])]));
 const {gafsa48,kelantan48,jordan48}=reportData;
 const gafsaRows=Object.values(gafsa48.studies).map(g=>g.sites["26TG9"]);
 const gafsaDays=gafsaRows.reduce((n,r)=>n+r[0].n,0);
 six("gafsaCatalog",[[origin,"base",3],["26TG9","trial",3],["26TG9","trial",1]].map(([label,key,m])=>
  [label+" ±"+m,gafsaDays,prayers.map((_,i)=>gafsaRows.reduce((n,r)=>n+r[i][key][m],0))]));
 grid("jeliZoneTable",[t("Isha at","Yatsı noktası"),t("Exact","Birebir"),"±1 min","±3 min"],
  [["Jeli 18°","jeli18"],["Jeli 17°","jeli17"],["Pos Dakoh 17°","posDakoh17"],["Rantau Panjang 17°","rantauPanjang17"]].map(([label,k])=>[label,...[0,1,3].map(i=>kelantan48.isha[k][i]+"/"+kelantan48.days)]));
 const joined=jordan48.groups.combined,extra=jordan48.groups.newCombined;
 six("ammanCombined",[[origin,joined.days,joined.base3],[t("Local trial","Yerel deneme"),joined.days,joined.trial3],[t("New dates only · trial","Yalnız yeni tarihler · deneme"),extra.days,extra.trial3]]);
 six("habousJanuary",[[origin,135,reportData.morocco48.official.map(r=>r.base[3])],["SRTM",135,reportData.morocco48.official.map(r=>r.trial[3])]]);
 const {moonProfiles48,iranControl,gulfControl}=reportData;
 grid("karachi146Rows",[t("Site · extra seconds","Yer · ek saniye"),t("Sunrise","Doğuş")+" ±"+minutes*60+" s",t("Maghrib","Akşam")+" ±"+minutes*60+" s",t("PyEphem sunrise","PyEphem doğuş")+" ±3 s",t("PyEphem Maghrib","PyEphem akşam")+" ±3 s"],
  reportData.karachi146.rows.flatMap(r=>r.controls.map(c=>['<a href="'+r.url+'#page=13">'+r.city+'</a> · '+c.seconds,...c.model.map(v=>v.hits[minutes+2]+"/366"),...c.independent.map(v=>v.hits[1]+"/366")])));
 const pk126=[...reportData.karachi126.rows,...reportData.karachi145.rows];
 const dawatSources=[...reportData.karachiPair,...pk126];
 grid("karachi131Rows",[t("29 February","29 Şubat"),t("Same fields as 28 Feb","28 Şubat ile aynı alan"),t("Printed Dhuhr change (s)","Basılı öğle farkı (sn)"),t("Trial error (s)","Deneme farkı (sn)"),t("Using 28 Feb (s)","28 Şubat ile (sn)")],
  reportData.karachi131.rows.map(r=>['<a href="'+r.url+'">'+r.site+'</a>',r.sameColumns+"/7",r.noonDelta,r.trialError,r.previousDayError]));
 grid("karachi126Rows",[t("Dhuhr · printed site","Öğle · basılı nokta"),t("Years","Dönem"),t("Margin","Pay"),t("Same rounded minute","Aynı yuvarlanmış dakika"),"±"+minutes*60+t(" sec"," sn"),t("Max gap","En büyük fark")],
  reportData.dawat126.rows.map((r,i)=>{
   const p=dawatSources[i],start=p.start??p.startYear??2010;
   return ['<a href="'+p.url+'#page=13">'+["Karachi","Rawalpindi / Islamabad","Faisalabad","Gujranwala","Lahore","Multan","Hyderabad","Quetta"][i]+'</a>',start+"–"+(start+25),p.margin+" s",r.exact+"/"+r.days,(r.days-r.losses.filter(l=>Math.abs(l.diff)>60*minutes).length)+"/"+r.days,r.max+" s"];
  }));
 grid("karachi126Check",[t("Transfer · Dhuhr","Yeni şehirler · öğle"),t("Standard","Standart")+" ±"+minutes*60+" s",t("Trial","Deneme")+" ±"+minutes*60+" s","PyEphem ±1 s","AzanAir ±3 s"],
  pk126.map((r,i)=>[r.city,r.base.hits[minutes+2]+"/366",(366-reportData.dawat126.rows[i+2].losses.filter(l=>Math.abs(l.diff)>60*minutes).length)+"/366",r.noon.hits[0]+"/366",r.clocks[2].hits[1]+"/366"]));
 const pk125=reportData.karachi125;
 grid("karachi125Rows",[t("Month · ±","Ay · ±")+minutes*60+t(" sec"," sn"),t("Printed point","Basılı nokta"),"VSUY9",t("Point +1 min","Nokta +1 dk"),t("Solar transit","Meridyen geçişi")],
  Object.entries(pk125.months).sort(([a],[b])=>a.localeCompare(b)).map(([m,r])=>['<a href="'+pk125.url+'#page='+Number(m)+'">2028-'+m+'</a>',...[r.station[2],r.city[2],r.plusOne,r.transit].map(h=>h.hits[minutes]+"/"+r.days)]));
 grid("karachiPairRows",[t("Table · Dhuhr","Çizelge · öğle"),t("Margin","Pay"),"PyEphem ±1 s","AzanAir ±1 s","AzanAir ±3 s",t("29 Feb · PyEphem gap","29 Şub · PyEphem farkı")],
  reportData.karachiPair.map((r,i)=>['<a href="'+r.url+'#page=13">'+(i?"Rawalpindi / Islamabad":"Karachi")+" · "+r.start+"–"+(r.start+25)+'</a>',r.margin+" s",r.total.py[0]+"/366",r.total.engine[0]+"/366",r.total.engine[1]+"/366",r.outliers[0].deltaMs/1000+" s"]));
 const pk93=reportData.karachi93.rows;
 grid("karachi93Rows",[t("December · ±","Aralık · ±")+minutes*60+t(" sec"," sn"),...prayers],
  [...pk93.map(r=>['<a href="'+r.url+'">'+r.city[0].toUpperCase()+r.city.slice(1)+' · '+r.year+'</a>',...r.scores.map(s=>s.within[minutes]+"/31")]),
   [t("Total","Toplam"),...prayers.map((_,j)=>pk93.reduce((n,r)=>n+r.scores[j].within[minutes],0)+"/186")]]);
 grid("karachiNoonTable",[t("City","Şehir"),t("Exact","Birebir"),"±1 min","±3 min"],
  reportData.karachiControl.academy.map(r=>[r.city==="Karachi"?t("Karachi","Karaçi"):t("Lahore","Lahor"),...[0,1,3].map(i=>r.hits[i]+"/"+r.days)]));
 const total48=moonProfiles48.reduce((n,r)=>n+r.days,0);
 const counts48=(key,threshold)=>moonProfiles48.reduce((s,r)=>s+r[key][5][threshold],0);
 grid("moonRoundingTable",t(["Isha rule","Exact","±1 min","±3 min","Lost exact"],["Yatsı kuralı","Birebir","±1 dk","±3 dk","Bozulan birebir"]),
  [[origin,"base",null],["method-2","option","loss"],[t("Rounded difference","Yuvarlanmış fark"),"retained","retainedLoss"],[t("Before rounding","Yuvarlama öncesi"),"seconds","secondsLoss"]]
   .map(([label,key,loss])=>[label,...[0,1,3].map(i=>counts48(key,i)+"/"+total48),loss?counts48(loss,0):"—"]));
 const iranCities={Tehran:t("Tehran","Tahran"),Mashhad:t("Mashhad","Meşhed"),Isfahan:t("Isfahan","İsfahan")};
 grid("iran132Rows",[t("Solar check","Astronomi kontrolü")+" ±"+minutes,t("Standard Asr","Standart ikindi"),t("Hanafi Asr","Hanefî ikindi"),t("Isha","Yatsı")],
  reportData.iran132.map(r=>[r.year,...r.hits.map(h=>h[minutes]+"/"+r.days)]));
 grid("iran94Rows",[t("City · year · ±","Şehir · yıl · ±")+minutes,...prayers],
  reportData.iran94.flatMap(r=>["station","catalog"].map(k=>[
    '<a href="'+r.source+'">'+iranCities[r.city]+' · '+r.year+'</a> · '+(k==="station"?t("university","üniversite"):r.id),
    ...r.scores.map(s=>s.official?s.official[k][minutes]+"/365":"—")])));
 grid("iran94Exact",[t("Exact minute","Aynı dakika"),...prayers],
  [["station",t("University point","Üniversite noktası")],["catalog",t("Catalog point","Katalog noktası")]].map(([k,label])=>[
   label,...prayers.map((_,j)=>reportData.iran94[0].scores[j].official?reportData.iran94.reduce((n,r)=>n+r.scores[j].official[k][0],0)+"/2190":"—")]));
 grid("iranControlTable",[t("Control","Kontrol"),prayers[3]+" ±1",prayers[5]+" ±1"],
  [["AlAdhan 7",...[3,5].map(i=>iranControl.total.software[i][1]+"/"+iranControl.total.days)],["PyEphem",...iranControl.total.geometry.map(c=>c[1]+"/"+iranControl.total.days)]]);
 const gulfCountries={BH:t("Bahrain","Bahreyn"),KW:t("Kuwait","Kuveyt"),AE:t("UAE","BAE"),SA:t("Saudi Arabia","Suudi Arabistan"),QA:t("Qatar","Katar"),OM:t("Oman","Umman")};
 const gulfCities={WBTPP:t("Manama","Manama"),BEZZB:t("Kuwait City","Kuveyt"),QLB6B:"Dubai","9TBAN":t("Makkah","Mekke"),NPZJS:"Doha"};
 const gulfRules={gulf:t("Gulf","Körfez"),"split-gulf":t("Gulf · two points","Körfez · iki nokta"),angles:"18° / 18°","split-angles":t("18° / 18° · two points","18° / 18° · iki nokta"),kuwait:"Kuwait",dubai:"Dubai","umm-al-qura":t("Umm al-Qura · 90","Ümmü’l-Kurâ · 90"),ramadan:t("Umm al-Qura · 90/120","Ümmü’l-Kurâ · 90/120"),qatar:"Qatar","doha-id":t("Qatar · catalog","Katar · katalog")};
 grid("gulf144Rows",[t("City","Şehir")+" ±"+minutes,t("Days","Gün"),t("Needed","Gereken"),t("Best fixed point","En iyi sabit nokta"),t("Shift ceiling","Kaydırma üst sınırı"),t("Joint ceiling","Birlikte üst sınır")],
  reportData.gulf144.sites.map((s,i)=>{
   const x=s.limits[minutes-1];
   const cities=t(["Manama","Kuwait City","Dubai","Makkah","Doha","Muscat","Salalah","Mirbat","Sohar","Nizwa","Sur"],["Manama","Kuveyt","Dubai","Mekke","Doha","Maskat","Salâle","Mirbat","Sohar","Nizva","Sur"]);
   return [cities[i]+" · "+s.id,s.days,s.required,x.bestFixed,x.shift.hits,x.joint];
  }));
 grid("gulfBookRows",[t("Manama · setting · ±","Manama · ayar · ±")+minutes,...prayers],
  reportData.gulf100.history.map(r=>[r.month+" · "+(r.method==="gulf"?t("90 min","90 dk"):"17.5°"),...r.counts.map(c=>c[minutes]+"/31")]));
 const gccCities={WBTPP:"Manama",WWEKF:"Muharraq",HARGS:t("Dammam","Demmam"),PALSX:t("Riyadh","Riyad"),NPZJS:"Doha",Y6C79:"Dukhan","3K9CM":t("Muscat","Maskat"),"3QP2L":"Salalah","6LMKN":t("Abu Dhabi","Abu Dabi"),QLB6B:"Dubai",BEZZB:t("Kuwait City","Kuveyt"),Z68QA:"Jahra"};
 grid("gulf133Rows",[t("Bahrain 2024","Bahreyn 2024")+" · ±"+minutes,...prayers],
  reportData.gulf133.rows.filter(r=>r.dated).map((r,i)=>[[t("Gulf · city","Körfez · şehir"),t("Gulf · two points","Körfez · iki nokta"),t("18°/18° · city","18°/18° · şehir"),t("18°/18° · two points","18°/18° · iki nokta")][i],...r.events.map(e=>e.hits[minutes]+"/"+r.indices.length)]));
 grid("gulf117Rows",[t("City · year · ±","Şehir · yıl · ±")+minutes,...prayers],
  reportData.gulf117.rows.map(r=>['<a href="'+r.url.replaceAll("&","&amp;")+'">'+gccCities[r.id]+" · "+r.year+"</a>",...r.hits.map(c=>c[minutes]+"/"+r.days)]));
 grid("gulf100Rows",[t("City · setting · ±","Şehir · ayar · ±")+minutes,...prayers],
  reportData.gulf100.compared.map(r=>[gulfCities[r.id]+" · "+gulfRules[r.variant],...r.counts.map(c=>c[minutes]+"/"+r.days)]));
 six("gulfControl",Object.entries(gulfCountries).map(([code,label])=>{
  const sites=gulfControl.sites.filter(r=>r.countryCode===code);
  return [label,sites.reduce((v,r)=>v+r.days,0),prayers.map((_,i)=>sites.reduce((v,r)=>v+r.counts[i][3],0))];
 }));
 const {localCatalog,yearChecks,moroccoSeasons}=reportData;
 const {fixedTwo,fixedThree,upward}=localCatalog.dohaModels;
 const kota=localCatalog.kelantan.limited;
 const pointLabel=t("Point","Nokta"),catalogLabel=t("Catalog ID","Katalog kimliği");
 const additionalDoha=reportData.qatar48.all,earlierDoha=reportData.qatar49,firstDoha=reportData.qatar50;
 six("dohaCatalog",[[pointLabel,upward.days,within(upward.base)],["+2 min",fixedTwo.days,within(fixedTwo.trial)],
  ["+3 min",fixedThree.days,within(fixedThree.trial)],[catalogLabel,upward.days,within(upward.trial)],
  [t("New dates · ID","Yeni tarihler · kimlik"),additionalDoha.days,within(additionalDoha.catalog)],
  [t("Earlier dates · ID","Önceki tarihler · kimlik"),earlierDoha.days,within(earlierDoha.catalog)],
  ["2025-01-01 – 2025-04-28 · ID",firstDoha.days,within(firstDoha.catalog)],
  [t("Combined · ID","Toplam · kimlik"),firstDoha.combinedDays,within(firstDoha.combined)]]);
 grid("kelantan84Rows",t(["Zone","Dates available","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha","Full-year Fajr · state rule"],["Bölge","Desteklenen günler","Sabah","Güneş","Öğle","İkindi","Akşam","Yatsı","Yılın tamamı · eyalet kuralıyla sabah"]),
  reportData.kelantan84.map(r=>[r.zone,r.available+"/366",...r.events.map(e=>e[minutes]+"/"+r.available),r.allYearFajr[minutes]+"/366"]));
 for(const key of ["kelantan83","kelantan87"])grid(key+"Rows",t(["Zone · year","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"],["Bölge · yıl","İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı"]),
  reportData[key].map(r=>[r.zone+" · "+r.year,...r.events.map(e=>e.counts[minutes]+"/365")]));
 const clocks82=t(["Fajr","Sunrise","Dhuhr","Asr · one shadow","Asr · two shadows","Maghrib","Isha"],["İmsak","Güneş","Öğle","İkindi · tek gölge","İkindi · çift gölge","Akşam","Yatsı"]);
 grid("london143Rows",t(["Event","MWL ±"+minutes,"M25 ±"+minutes,"M25 exact","Largest M25 gap (min)"],["Vakit","MWL ±"+minutes,"M25 ±"+minutes,"M25 birebir","En büyük M25 farkı (dk)"]),
   reportData.london143.events.map((r,i)=>[clocks82[i],r.base[minutes]+"/365",r.trial[minutes]+"/365",r.trial[0]+"/365",r.max]));
 grid("london82Rows",t(["Event","MWL ±"+minutes,"M25 ±"+minutes,"M25 exact","Largest M25 gap (min)"],["Vakit","MWL ±"+minutes,"M25 ±"+minutes,"M25 birebir","En büyük M25 farkı (dk)"]),
   reportData.london82.events.map((r,i)=>[clocks82[i],r.base[minutes]+"/366",r.trial[minutes]+"/366",r.trial[0]+"/366",r.max]));
 grid("atlas81Rows",t(["Period","Days × cities","Elevation exact","Calibrated exact","Elevation ±"+minutes,"Calibrated ±"+minutes,"Larger errors"],["Dönem","Gün × şehir","Rakım birebir","Ayarlanmış birebir","Rakım ±"+minutes,"Ayarlanmış ±"+minutes,"Büyüyen fark"]),
  [["8 Oct – 31 Dec 2026","8 Eki – 31 Ara 2026","autumn"],["1–9 Jan 2027","1–9 Oca 2027","january"]].map(([en,tr,key])=>{
   const g=reportData.atlas81[key];
   return [t(en,tr),g.days,g.elevation[0],g.guarded[0],g.elevation[minutes],g.guarded[minutes],g.worse];
  }));
 const labels80=marlLabels();
 grid("marl80Rows",t(["Point","Jan–Mar exact · daytime","Year exact · daytime","May–Aug dawn & night ±"+minutes,"Year dawn & night ±"+minutes,"Exact losses · all six"],["Nokta","Ocak–Mart gündüz birebir","Yıllık gündüz birebir","Mayıs–Ağustos imsak ve yatsı ±"+minutes,"Yıllık imsak ve yatsı ±"+minutes,"Altı vakitte birebir kayıp"]),
  reportData.marl80.rows.map(r=>[labels80[r.id],r.q1+"/360",r.daytime+"/1460",r.summer[minutes]+"/246",r.annual[minutes]+"/730",r.lost]));
 grid("doha79Rows",t(["Hijri year","Dates","Catalog exact","Trial exact","Catalog ±"+minutes,"Trial ±"+minutes,"Mean seconds after transit"],["Hicri yıl","Tarihler","Katalog birebir","Deneme birebir","Katalog ±"+minutes,"Deneme ±"+minutes,"Geçişten sonra ortalama saniye"]),
  reportData.doha79.groups.map(g=>{
   const e=g.events[2];
   return [g.year,g.start+" – "+g.end,e.base[0]+"/"+g.n,e.trial[0]+"/"+g.n,e.base[minutes]+"/"+g.n,e.trial[minutes]+"/"+g.n,g.solarDelta[1]];
  }));
 grid("dohaRamadanTable",t(["Ramadan","Days","Catalog exact","+3 min exact","Lost exact"],["Ramazan","Gün","Katalog birebir","+3 dk birebir","Bozulan birebir"]),
  firstDoha.ramadan.map(r=>[r.start.slice(0,4),r.days,r.catalogExact,r.fixedExact,r.fixedLosses]));
 const ruHoldout=reportData.russia48.scores["2023"];
 six("moscowSpring",[[origin,ruHoldout.days,ruHoldout.baseWithin3],["2025",ruHoldout.days,ruHoldout.v25Within3],["2026",ruHoldout.days,ruHoldout.v26Within3]]);
 six("kotaCatalog",[[pointLabel,kota.days,within(kota.base)],[catalogLabel,kota.days,within(kota.trial)]]);
 grid("atlasSeasonsTable",t(["Months","Default ±3","Trial ±3","Lost exact"],["Aylar","Varsayılan ±3","Deneme ±3","Bozulan birebir"]),
  Object.values(moroccoSeasons.seasonal).map((r,i)=>[t(["Dec–Feb","Mar–May","Jun–Aug","Sep–Nov"],["Ara–Şub","Mar–May","Haz–Ağu","Eyl–Kas"])[i],
   r.base[3]+"/"+r.n,r.trial[3]+"/"+r.n,r.lost[0]]));
 for(const [id,prefix] of [["ammanYears","amman"],["moscowYears","moscow"],["londonYears","london"]]){
  const records=yearChecks.rows.filter(r=>r.id.startsWith(prefix));
  grid(id+"Table",[t("Year","Yıl"),...prayers,t("Exact matches lost","Bozulan birebir")],
   records.map(r=>[r.start.slice(0,4),...r.scores.map(s=>s.after+"/"+r.days),r.scores.reduce((n,s)=>n+s.exactLost,0)]));
 }
 const gps109=reportData.kelantan109.rows.filter(r=>r.year===2026);
 grid("kelantan109Rows",[t("2026 · event","2026 · vakit"),t("Point","Nokta")+" ±"+minutes,t("Local GPS","Yerel GPS")+" ±"+minutes],
  prayers.slice(0,6).map((label,i)=>[label,...["point","local"].map(k=>gps109.reduce((n,r)=>n+r.events[i][k][minutes],0)+"/4380")]));
 grid("kelantan102Rows",[t("Zone · year","Bölge · yıl")+" · "+minuteLabel(minutes),t("Point","Nokta"),t("Point · 17°","Nokta · 17°"),t("Confirmed","Onaylı"),t("Other station · days","Diğer istasyon · gün")],
  reportData.kelantan102.rows.map(r=>{
   const other=reportData.kelantanSwap.rows.find(s=>s.zone===r.zone&&s.year===r.year);
   return [r.zone+" · "+r.year,...["point","region","confirmed"].map(m=>r.pass[m][minutes]+"/"+r.sites),other.swapped[minutes]+"/"+r.days];
  }));
 grid("kelantan98Rows",[t("Sample · district","Örneklem · ilçe"),t("Previous","Önceki"),t("Current","Güncel"),t("New sites · point · ±","Yeni noktalar · doğrudan · ±")+minutes,t("New sites · confirmed · ±","Yeni noktalar · onaylı · ±")+minutes],
  reportData.kelantan98.groups.flatMap(g=>g.areas.map(r=>[(g.sample==="initial"?t("Initial","İlk"):t("Held out","Ayrı"))+" · "+r.district,r.before+"/"+r.total,r.after+"/"+r.total,r.point[minutes]+"/"+(365*r.added.length),r.station[minutes]+"/"+(365*r.added.length)])));
 grid("kelantan97Rows",[t("District","İlçe"),t("Suggested","Öneri"),t("No suggestion","Öneri yok"),t("Sites at 99% · point · ±","%99’a ulaşan noktalar · doğrudan · ±")+minutes,t("Sites at 99% · confirmed · ±","%99’a ulaşan noktalar · onaylı · ±")+minutes],
  reportData.kelantan97.groups.map(r=>[r.district+" · "+r.zone,r.total-r.skipped.length,r.skipped.length,r.before[minutes].passing+"/"+r.total,r.after[minutes].passing+"/"+r.total]));
 grid("kelantan91Rows",[t("Year · Isha","Yıl · Yatsı")+" ±"+minutes,t("Zones","Bölge"),t("Point","Nokta"),t("Suggestion confirmed","Öneri onaylanırsa")],
  reportData.kelantan91.rows.map(r=>[r.year,r.year===2026?12:2,r.base[minutes]+"/"+r.days,r.selected[minutes]+"/"+r.days]));
 grid("moscow137Rows",[t("Moscow","Moskova")+" · ±"+minutes,...prayers],
  reportData.moscow137.flatMap(r=>[[t("Point","Nokta"),r.base,r.days],["retain-close",r.safe,r.days]].map(([label,hits,n])=>['<a href="'+r.url+'">'+(r.year===2027?'2027-01':r.year)+'</a> · '+label,...hits.map(h=>h[minutes]+"/"+n)])));
 grid("moscow136Rows",[t("Moscow","Moskova")+" · ±"+minutes,...prayers],
  reportData.moscow136.flatMap(r=>[[t("Point","Nokta"),r.total.base,r.total.days],[t("First trial","İlk deneme"),r.total.first,r.total.days],["retain-close",r.total.safe,r.total.days],[t("Added dates","Ek tarihler"),r.extra.safe,r.extra.days]].map(([label,hits,n])=>['<a href="'+r.url+'">'+r.year+'</a> · '+label,...hits.map(h=>h[minutes]+"/"+n)])));
 const ru135=reportData.moscow135;
 grid("moscow135Rows",["2022 · ±"+minutes,...prayers],[
  ...[[t("Point","Nokta"),365,ru135.total.base],["retain-close",365,ru135.total.safe],[t("Added dates","Ek tarihler"),119,ru135.extra.safe]].map(([label,n,hits])=>[label,...hits.map(h=>h[minutes]+"/"+n)]),
  ...ru135.months.map((r,i)=>['<a href="'+ru135.url+'#page='+(i+2)+'">2022-'+String(i+1).padStart(2,"0")+'</a>',...r.safe.map(h=>h[minutes]+"/"+r.days)])]);
 const ru134=reportData.moscow134Year;
 grid("moscow134Rows",[t("Moscow","Moskova")+" · ±"+minutes,...prayers],
  [["2023 · 22–30 IV",9,ru134.extra.safe],["2023",365,ru134.total.safe],...reportData.moscow134.map(r=>[r.year,r.days,r.modes.local.hits])].map(([year,n,hits])=>[year,...hits.map(h=>h[minutes]+"/"+n)]));
 grid("moscow134Rules",[t("Geometry / night share","Geometri / gece payı")+" · ±"+minutes,...prayers],
  reportData.moscow134.flatMap(r=>["early_linear","early_steps","late_linear","late_steps"].map((k,i)=>[r.year+" · "+["2025/25","2025/26","2026/25","2026/26"][i],...r.modes[k].hits.map(h=>h[minutes]+"/"+r.days)])));
 const moscowYear=reportData.moscowYear;
 grid("moscowYearRows",["2024 · ±"+minutes,...prayers],[
  ...["base","raw","safe"].map((k,i)=>[[origin,t("Trial","Deneme"),"retain-close"][i],...moscowYear.total[k].map(a=>a[minutes]+"/366")]),
  ...moscowYear.months.map(r=>['<a href="'+r.url+'">2024-'+String(r.month).padStart(2,"0")+'</a>',...r.safe.map(a=>a[minutes]+"/"+r.days)])]);
 grid("moscow127Rows",[t("New dates · ±","Yeni tarihler · ±")+minutes,...prayers],
  reportData.moscow127.rows.flatMap(r=>["point","raw","safe"].map((k,i)=>[
   '<a href="'+r.url+'">'+r.start+'</a> · '+[origin,t("Trial","Deneme"),"retain-close"][i],...r.events.map(e=>e[k][minutes]+"/"+r.days)])));
 grid("moscow116Rows",[t("Spring · ±","İlkbahar · ±")+minutes,...prayers],
  reportData.moscow116.rows.flatMap(r=>["point","raw","safe"].map((k,i)=>[
   '<a href="'+r.url+'">'+r.start.slice(0,4)+'</a> · '+[origin,t("Trial","Deneme"),"retain-close"][i],...r.events.map(e=>e[k][minutes]+"/"+r.days)])));
 grid("moscow110Rows",[t("May · ±","Mayıs · ±")+minutes,...prayers],
  reportData.moscow110.rows.flatMap(r=>["point","first","safe"].map((k,i)=>[
   '<a href="'+r.url+'">'+r.year+'</a> · '+[origin,t("First trial","İlk deneme"),"retain-close"][i],...r.events.map(e=>e[k][minutes]+"/31")])));
 grid("moscow101Rows",[t("Month · ±","Ay · ±")+minutes+" "+t("min","dk"),...prayers],
  reportData.moscow101.months.flatMap(r=>[origin,"18°","16°"].map((label,i)=>[
   r.first.slice(0,7)+" · "+label,...r.scores.map((s,k)=>((i===1&&!k?r.control:s)[i?"selected":"base"][minutes])+"/"+r.days)])));
 grid("moscowSummerTable",[t("June–July","Haziran–temmuz")+" · ±"+minutes+" "+t("min","dk"),...prayers],
  [reportData.moscow90.summer,...reportData.moscow61.summers].flatMap(r=>["base","selected"].map(model=>[
   r.year+" · "+(model==="base"?origin:"retain-close"),...r.scores.map(s=>s[model][minutes]+"/"+r.days)])));
 const {makkahYear,portugalYears,karachiPosters,adrarYear,gulfYears}=reportData;
 const pair=(d)=>[[origin,d.days,within(d.default)],["PyEphem",d.days,within(d.ephem)]];
 const {umm55,egypt55,dubai55,kuwait55,moh55}=reportData;
 const healthNames=t(["Riyadh","Makkah","Madinah","Jeddah","Hail","Tabuk"],["Riyad","Mekke","Medine","Cidde","Hail","Tebük"]);
 grid("saudi1444Table",[t("City · interval","Şehir · aralık"),...prayers],
  [...moh55.cities.map((r,i)=>[healthNames[i]+" · 90",r,r.regular]),[t("All · 120","Tümü · 120"),moh55.total,moh55.total.extended]]
  .map(([label,r,a])=>[label,...a.map(v=>v?v[minutes]+"/"+r.days:"—")]));
 const saudiNames=t(["Makkah","Madinah","Riyadh","Dammam"],["Mekke","Medine","Riyad","Dammam"]);
 const scores55=a=>a.map(c=>c[minutes]);
 six("saudi1448",[
  ...Object.values(umm55.cities).map((c,i)=>[saudiNames[i],c.days,scores55(c.printed)]),
  ...[["regular",t("All · 90 minutes","Tümü · 90 dakika")],["evening",t("All · projected evenings","Tümü · öngörülen geceler")],["printed",t("All · printed dates","Tümü · basılı tarihler")],["ephem",t("PyEphem · printed dates","PyEphem · basılı tarihler")]]
   .map(([k,label])=>[label,umm55.total.days,scores55(umm55.total[k])])]);
 six("egyptOutside",egypt55.rows.map(r=>[(r.id==="M4ZER"?t("Alexandria","İskenderiye"):t("Aswan","Asvan"))+" · "+r.start.slice(0,7),r.days,scores55(r.hits)]));
 six("dubaiIndex",[...Object.entries(dubai55.byMonth),[t("All dates","Tüm tarihler"),dubai55]].map(([label,v])=>[label,v.days,scores55(v.score)]));
 const kw55=kuwait55.unverifiedYear;
 six("kuwaitWinter",[...kuwait55.dated,kuwait55.indexOnly].map(r=>[r.date,1,r.delta.map(d=>+(Math.abs(d)<=minutes))])
  .concat([[t("Undated · December","Yıl belirsiz · Aralık"),kw55.days,scores55(kw55.counts)]]));
 six("makkahYear",[[origin,355,within(makkahYear.default)],["ramadanNight",355,within(makkahYear.ramadan)],["PyEphem · 120/90",355,within(makkahYear.ephem)]]);
 six("portugalYears",[[2027,portugalYears.rows],[2026,portugalYears.control]].flatMap(([year,group])=>
  Object.values(group).map(r=>[r.name+" · "+year,r.days,within(r.hits)])));
 grid("karachiPostersTable",[t("Year","Yıl"),t("Exact","Birebir"),"−1 min","±1 min","PyEphem ±1 min"],
  karachiPosters.map(r=>[r.start.slice(0,4),r.exact,r.earlyOne,(r.exact+r.earlyOne)+"/"+r.days,r.solarWithin+"/"+r.days]));
 six("adrarYear",[...pair(adrarYear.total),[t("No margin","Paysız"),adrarYear.total.days,within(adrarYear.total.plain)]]);
 six("kuwaitRamadan",pair(gulfYears.kuwait));
 six("dubaiSeasons",pair(gulfYears.dubai));
 six("ammanMay",[[origin,31,within(jordan.all.base)],[t("Local trial","Yerel deneme"),31,within(jordan.all.tested)],[t("Combined trial","Birleşik deneme"),jordan.combined.days,within(jordan.combined.trial)]]);
 for(const [id,d] of Object.entries({mwl,gulf}))
  six(id+"Software",[["AlAdhan · 2028",d.all.days,within(d.all.base)]]);
 for(const id of ["africaHistory","austinTransfer","labuanCheck","moonTransfer","moroccoStations"])byId(id+"Limit").textContent=minuteLabel(minutes);
}
function marlLabels(){return {geoHamm:"Hamm · GeoNames",catalog:"Marl-Hamm · U3YA6",district:t("District","Mahalle"),station:t("Rail stop","Tren durağı"),fatih:"Fatih",youth:t("Youth centre","Gençlik merkezi"),halternHamm:"Hamm · OSM",hammBossendorf:"Hamm-Bossendorf",bossendorf:"Bossendorf",marl:"Marl · XZZG5",hammCity:"Hamm · AKV3C"};}
function kingstonClocks(){
 const labels=[t("Moving Sun","Hareketli Güneş"),t("Evening reflection","Akşamı yansıtma"),t("00 UTC next day","Ertesi gün 00 UTC"),t("At Isha","Yatsı anı"),t("Local midnight","Yerel gece yarısı")];
 const table=(title,headers,rows)=>'<div class="scroll" tabindex="0" role="region" aria-label="'+title+'"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const limits=reportData.limits;
 const cities={king:"Kingston",ocean:"Ocean County",icna:"Oakbrook Terrace",london:"London ON",austin:"Austin",cleveland:"Cleveland"};
 const prior=reportData.isnaPrior;
 byId("isnaPriorRows").innerHTML=table("ISNA · ±1 min",[
  t("Centre and year","Merkez ve yıl"),t("Days","Gün"),t("Default","Varsayılan"),t("Five days","Beş gün"),
  t("55 s limit","55 sn sınırı"),t("Centre held out","Merkez hariç"),t("Earlier years","Önceki yıllar"),
  t("Five days · >60 s from Sun","Beş gün · geçişten >60 sn")],
  Object.entries(prior.groups).sort().map(([id,g])=>[cities[id.slice(0,-4)]+" · "+id.slice(-4),g.base.days,
   ...["base","five","local","siteTest","forward"].map(k=>g[k].within),g.five.outside60]));
 byId("isnaLimitTable").innerHTML=table("ISNA · ±1 min",[
  t("Sample","Örnek"),t("Days","Gün"),t("Default","Varsayılan"),t("Reflection","Yansıtma"),t("Prior week","Önceki hafta"),t("Upper bound","Üst sınır"),t("Impossible days","Bağdaşmayan gün")],
  Object.entries(limits.groups).map(([id,g])=>[cities[id.slice(0,-4)]+" · "+id.slice(-4),g.days,
    ...["base","bounded","selected"].map(k=>g.models[k].hits[1]),g.possible,g.tooLate+g.tooEarly]));
 const seconds=new Intl.NumberFormat(tr?"tr-TR":"en-GB",{minimumFractionDigits:1,maximumFractionDigits:1});
 byId("isnaThresholds").innerHTML=table("ISNA · 15°",[
  t("Sample","Örnek"),t("Days","Gün"),...["90","95","99","100"].map(n=>tr?"%"+n+" (sn)":n+"% (s)"),
  t("Days beyond 60 s at 99%","%99 için 60 sn aşan gün")],
  Object.entries(limits.groups).map(([id,g])=>[cities[id.slice(0,-4)]+" · "+id.slice(-4),g.days,
   ...g.thresholds.map(r=>seconds.format(r.minRadiusMs/1000)),g.thresholds[2].forcedBeyond60]));
 const paired=reportData.sameDayIsna;
 byId("sameDayIsnaRows").innerHTML=table("ISNA · 2026 · ±1 min",[
  t("Month","Ay"),"Kingston","Ocean County","Cleveland","Newark",
  t("Kingston vs 15° (s)","Kingston ve 15° farkı (sn)"),t("Kingston with monthly shift","Aylık ayarla Kingston")],
  paired.months.map((m,i)=>[String(i+1).padStart(2,"0"),...m.counts.map(c=>c.within+"/"+m.days),
   m.counts[0].meanSeconds,m.best.within+"/"+m.days]));
 byId("clevelandSources").innerHTML=limits.sources.map(s=>'<a href="'+s.url+'">'+String(s.month).padStart(2,"0")+'/2026</a>').join(" · ");
 byId("clevelandYear").innerHTML=comparison([[t("Mosque","Cami"),limits.events],["MLNE6",limits.catalog]].map(([place,values])=>({
  label:"Cleveland 2026",place,type:"contrast",events:values.map(c=>[365,c[0],c[minutes]])
 })),t("Site","Merkez"),t("Point","Nokta"),"transfer");
 const pxNames={360302:"Anyuan",360313:"Xiangdong",360321:"Lianhua",360322:"Shangli",360323:"Luxi"};
 byId("pingxiangMapRows").innerHTML=table("Pingxiang · 2027 · ±1 min",
  t(["District","Grid points","All six ≥99%","Best weakest event","Centre · weakest event","Most exact / 2,190"],
    ["İlçe","Taranan nokta","Altı vakitte ≥%99","En zayıf vakitte en iyi sonuç","Merkezde en zayıf vakit","En çok birebir / 2.190"]),
  reportData.pingxiangMap.districts.map(r=>[pxNames[r.adcode]+" · "+r.name,r.samples,r.passes,r.bestMinimum+"/365",
   Math.min(...r.center.within)+"/365",r.bestExact]));
 const cn=reportData.chinaTransit;
 byId("chinaNoon").innerHTML=table("DE421 · PyEphem",
  t(["Point","Median offset (s)","Within 30 s","Within 40 s","Within 90 s"],["Nokta","Ortanca fark (sn)","30 sn içinde","40 sn içinde","90 sn içinde"]),
  [["Jiangxi · SXHWY",cn.sites.SXHWY],["Guangxi · 7G83P",cn.sites["7G83P"]],["113°35′ E",cn.west[1].year],["Anyuan − 0.01°",cn.anyuan.year]].flatMap(([name,row])=>
   ["jpl","py"].map(k=>[name+" · "+(k==="jpl"?"DE421":"PyEphem"),row[k].seconds[1].toLocaleString(tr?"tr":"en"),...row[k].within.map(n=>n+" / 365")])));
 byId("raubRows").innerHTML=table("SGR01 · Raub",
  t(["Probe","Exact in 2022","±1 in 2022","Misses at ±1 in six other years"],["Deneme","2022 birebir","2022 ±1","Diğer altı yılda ±1 dışı"]),
  reportData.raub.controls.map(r=>[r.name,r.exact+" / 365",r.within+" / 365",r.otherYearsMissed+" / 2192"]));
 byId("sgrDuration").innerHTML=table("SGR01",t(["Year","Days","Outside rounding range","Still outside with 10 s allowance"],["Yıl","Gün","Yuvarlama dışında","10 sn ek payla hâlâ dışarıda"]),
  reportData.sgrDuration.map(r=>[r.year,r.days,r.default.inconsistent,r.default.robust]));
 byId("sgrPaired").innerHTML=table("SGR01 − WLY01",[
  t("Year","Yıl"),t("Days","Gün"),t("SGR01 later","SGR01 daha geç"),t("SGR01 ≥2 min earlier","SGR01 en az 2 dk erken"),t("Incompatible pairs","Bağdaşmayan çift"),t("Other five identical","Diğer beşi aynı")],
  reportData.sgrPaired.years.map(r=>[r.year,r.days,r.later,r.earlierByTwo,r.impossible[0],r.sameOtherFive]));
 byId("sgrBounds").innerHTML=table("SGR01 · ±1 min",[
  t("Year","Yıl"),t("Days","Gün"),t("Three points","Üç nokta"),t("759 vertices","759 köşe"),t("West −2 min","Batı −2 dk")],
  reportData.sgrSensitivity.years.map(r=>[r.year,r.n,...["standard","edge","west"].map(k=>r[k][1])]));
 byId("nightRemainder").innerHTML=table("Asia · >1 min",[t("Site","Konum"),t("Fajr","İmsak"),t("Isha","Yatsı")],
  reportData.noons.residuals.map(r=>[r.city+" · "+r.id,r.outside[0],r.outside[5]]));
 byId("noonControls").innerHTML=comparison(["AS","world"].flatMap(k=>["year","monthly","rolling"].map(mode=>{
  const r=reportData.noons[mode][k];
  return {label:k==="AS"?t("Asia","Asya"):t("World","Dünya"),type:"contrast",
   place:({year:t("Year start","Yıl başı"),monthly:t("Month start","Ay başı"),rolling:t("Rolling","Kayan pencere")})[mode],
   events:r.base.map((a,i)=>{
    const count=m=>a[m]+r.gain[i][m]-r.loss[i][m];
    return [r.days,count(0),count(minutes)];
   })};
 })),t("Area","Bölge"),t("Three noons","Üç öğle"),"transfer");
 const extraRows=reportData.profileControls;
 byId("kedahFive").innerHTML=comparison(extraRows.kedah.map(r=>({
  label:r.zone,place:r.year,type:"contrast",events:r.events.map(c=>c?[r.days,c[0],c[minutes]]:[0,0,0])
 })),t("Zone","Bölge"),t("Year","Yıl"),"transfer");
 byId("ammanSource").innerHTML=table("Amman 2026",[
   t("Date","Tarih"),t("Ministry page","Bakanlık sayfası"),t("Trial minus university, min","Deneme eksi üniversite, dk")],
   extraRows.amman.map(r=>[r.date,r.page,r.delta===null?"—":"+"+r.delta]));
 const moonCities={"5ZFPR":t("London","Londra"),"25W9J":"Cape Town","XPNZV":"Tokyo","7Z46E":"Berlin"};
 byId("moonModeRows").innerHTML=comparison(extraRows.moon.flatMap(r=>[0,r.m+1].map(i=>({
  label:'<a href="'+r.url.replaceAll("&","&amp;")+'">'+moonCities[r.id]+" · "+r.year+" · "+r.m+'</a>',
  place:i?"method-"+r.m:t("Default","Varsayılan"),type:"contrast",
  events:r.rows[i].map(c=>[365,c[0],c[minutes]])
 }))),t("City · year · option","Şehir · yıl · seçenek"),t("Profile","Profil"),"transfer");
 const checks=reportData.controls;
 byId("kedahGuard").innerHTML=table("Kedah",[
  t("Zone · year","Bölge · yıl"),t("Sample","Örneklem"),t("Daily","Günlük"),t("Monthly","Aylık"),t("With fallback","Günlük dönüşle"),t("Lost vs daily","Günlükten kayıp")],
  checks.kedah.map(r=>[r.zone+" · "+r.year,r.phase==="report"?t("Development","Geliştirme"):r.phase==="holdout"?t("New year","Yeni yıl"):t("Boundary test","Sınır deneyi"),
   ...[r.daily,r.monthly,r.trial].map(v=>fmt(v[minutes])+" / "+fmt(r.days)),fmt(r.loss[minutes])]));
 const columns=reportData.kingColumns;
 const extra=reportData.additional;
 const observed=(title,rows)=>comparison(rows.map(([label,place,days,events])=>({
  label,place,type:"contrast",events:events.map(c=>[days,c[0],c[minutes]])
 })),t("Sample","Örneklem"),t("Date","Tarih"),title);
 byId("icgaExtra").innerHTML=observed("Austin 2026",extra.austin.map(r=>["Austin",r.start+" – "+r.end,r.days,r.events]));
 byId("oakTimes").innerHTML=observed("Oakbrook",[["ICNA Chicago","04–05/2026",extra.oak.days,extra.oak.events]]);
 byId("jakartaTimes").innerHTML=observed("Jakarta",[["Kota Jakarta","12/2026",extra.dec.sources.length,extra.dec.events]]);
 byId("jakartaLinks").innerHTML=extra.dec.sources.map(r=>r.date+" · "+r.urls.map((url,i)=>'<a href="'+url+'">SIMAS '+(i+1)+'</a>').join(" · ")).join("<br>");
 const zoneLink=r=>'<a href="'+urlFor("calculator.html")+'&amp;jakimZone='+r.zone+'&amp;date=2025-03-15">'+r.zone+'</a>';
 byId("kulimTable").innerHTML=comparison(reportData.kulim.flatMap(r=>
  ["city","trial"].map(k=>({
   label:r.digest&&k==="trial"?'<a href="'+urlFor("calculator.html")+'&amp;jakim'+r.year+'=365FH">Kulim · '+r.year+'</a>':'Kulim · '+r.year+(r.digest?'':t(' · control only',' · yalnız kontrol')),
   place:k==="city"?t("City point","Şehir noktası"):"KDH05",
   type:"contrast",events:r[k].map(c=>[r.days,c[0],c[minutes]])
  }))),t("City and year","Şehir ve yıl"),t("Rule","Kural"),"Kulim");
 byId("sungaiTable").innerHTML=comparison(reportData.kedahCity.flatMap(r=>
  ["city","trial"].map(k=>({
   label:'<a href="'+urlFor("calculator.html")+'&amp;jakim'+r.year+'='+r.id+'">Sungai Petani · '+r.year+'</a>',
   place:k==="city"?t("City point","Şehir noktası"):"KDH02",
   type:"contrast",events:r[k].map(c=>[r.days,c[0],c[minutes]])
  }))),t("City and year","Şehir ve yıl"),t("Rule","Kural"),"Sungai Petani");
 const versions=reportData.prayVersions;
 byId("versionsTable").innerHTML=table("PrayTimes",[t("Fajr sample","Sabah örneklemi"),"AzanAir","PrayTimes","v3 ↑",t("Lost with ↑","↑ ile kayıp")],
  [["king2026","Kingston 2026"],["king",t("Kingston · all years","Kingston · tüm yıllar")],["other",t("Other cities","Diğer şehirler")]].map(([key,label])=>{
   const r=versions[key];
   return [label,...[r.baseline,r.v3,r.v3up].map(m=>fmt(m.hits[minutes])+" / "+fmt(r.days)),fmt(r.v3up.loss[minutes])];
  }));
 byId("kedahAnnual").innerHTML=comparison(reportData.kedahMonthly.flatMap(r=>
  ["daily","asrOnly"].map(k=>({
   label:'<a href="'+urlFor("calculator.html")+'&amp;jakimZone=KDH02&amp;date='+r.year+'-03-15">KDH02 · '+r.year+'</a>',
   place:k==="daily"?t("Daily points","Günlük noktalar"):t("Monthly Asr","Aylık ikindi"),
   type:"contrast",events:r.stats[k].map(({hit})=>[r.days,hit[0],hit[minutes]])
  }))),t("Zone and year","Bölge ve yıl"),t("Rule","Kural"),"KDH02");
 const tracy=reportData.tracy;
 byId("tracyTable").innerHTML=comparison(["raw","local"].map(k=>({
  label:"Tracy 2026",place:k==="raw"?t("ISNA point","ISNA nokta hesabı"):t("Maghrib +3 min","Akşam +3 dk"),
  type:"contrast",events:tracy[k].map(c=>[tracy.days,c[0],c[minutes]])
 })),t("Calendar","Takvim"),t("Rule","Kural"),"Tracy 2026");
 byId("earlierCatalog").innerHTML=comparison(reportData.catalogHistory.flatMap(r=>
  ["city","trial"].map(key=>({
   label:'<a href="'+urlFor("calculator.html")+'&amp;jakim'+r.year+'='+r.id+'">'+r.name+" "+r.year+'</a>',
   place:key==="city"?t("City","Şehir"):'<a href="'+r.url+'">'+r.zone+(r.zone==="KTN01"?" · e-Solat":" · PDF")+'</a>',
   type:"contrast",events:r[key].map(c=>[r.days,c[0],c[minutes]])
  }))),t("City and year","Şehir ve yıl"),t("Calculation and source","Hesap ve kaynak"),"JAKIM 2020–24");
 byId("federalCatalog").innerHTML=comparison(reportData.federal.flatMap(r=>
  ["city","trial",...(r.national?["national"]:[])].map(key=>({
   label:'<a href="'+urlFor("calculator.html")+'&amp;jakim'+r.year+'='+r.id+'">'+(r.zone==="WLY01"?"Kuala Lumpur":"Labuan")+" "+r.year+'</a>',
   place:key==="city"?t("City · PDF","Şehir · PDF"):key==="national"?r.zone+" · e-Solat":'<a href="'+r.url+'">'+r.zone+' · PDF</a>',
   type:"contrast",events:r[key].map(c=>[r.days,c[0],c[minutes]])
  }))),t("City and year","Şehir ve yıl"),t("Calculation and source","Hesap ve kaynak"),"JAKIM 2020–24");
 byId("catalog25").innerHTML=comparison(reportData.catalog25.locations.flatMap(r=>
  ["city","trial"].map((key,i)=>({
   label:'<a href="'+urlFor("calculator.html")+'&amp;jakim2025='+r.id+'">'+r.name+'</a>',
   place:i?r.zone:t("City point","Şehir noktası"),type:"contrast",
   events:r[key].map(c=>[365,c[0],c[minutes]])
  }))),t("Catalog city","Katalog şehri"),t("Calculation","Hesap"),"JAKIM 2025");
 byId("annual25").innerHTML=observed("JAKIM 2025",reportData.annual25.map(r=>[zoneLink(r),"2025",365,r.area]));
 byId("extra25").innerHTML=observed("JAKIM · 2025",reportData.extra25.map(r=>[zoneLink(r),"2025",365,r.area]));
 byId("historyTimes").innerHTML=observed("JAKIM",extra.years.map(r=>[r.zone+(r.probe?t(" · test only"," · yalnız deneme"):""),r.year,r.days,r.events]));
 const aus=reportData.austin;
 const march=reportData.austinMarch;
 const pair=r=>r.map(v=>v>0?"+"+v:String(v)).join(" / ");
 byId("austinMarch").innerHTML=table("Austin · March 2025",
  [t("March","Mart"),"DE421","NAMCC","ICBC",t("Best possible maximum error","En küçük olası en büyük hata")],
  march.days.map(r=>[r.date.slice(8),pair([r.diff[0],r.diff[5]]),...r.nearby.map(pair),r.floor+" "+t("min","dk")]));

 byId("austinWindow").textContent=minuteLabel(minutes);
 byId("austinTable").innerHTML=comparison(Object.entries(aus.groups).flatMap(([code,g])=>
  ["paper","city","solar","limited"].map((key,i)=>({
   label:code==="printed"?t("Coordinates printed","Koordinat yazılı"):t("Coordinates missing","Koordinat eksik"),
   place:[t("ISNA · PDF point","ISNA · PDF noktası"),"ISNA · 4JBSD",t("DE421 · PDF point","DE421 · PDF noktası"),t("Print trial · Fajr only","Baskı deneyi · yalnız sabah")][i],
   type:"contrast",events:(key==="limited"?[g.bounded.counts,...g.paper.slice(1)]:g[key]).map(c=>[g.days,c[0],c[minutes]])
  }))),t("Source","Kaynak"),t("Calculation","Hesap"),"austin");
 const marlNames=marlLabels();
 const sumCounts=a=>a.reduce((n,x)=>n+x,0);
 byId("marlRows").innerHTML=table("Marl-Hamm · 2027 · ±1",t(["Point","First missing dawn","Exact","Exact losses","Fajr ±1","Isha ±1","All ±1"],
  ["Nokta","İlk eksik imsak","Birebir","Birebir kayıp","İmsak ±1","Yatsı ±1","Tümü ±1"]),
  Object.entries(reportData.marl).map(([id,r])=>{
   const [exact,within]=r.byTolerance;
   return [marlNames[id],r.first,sumCounts(exact.counts),sumCounts(exact.loss),within.counts[0]+" / 365",within.counts[5]+" / 365",sumCounts(within.counts)+" / 2190"];
  }));
 const dateLine=reportData.dateLine;
 byId("dateLineRows").innerHTML=table("Oceania · 2027",t(["Event","Exact before","Exact now","New exact","Lost exact","Within ±1"],["Vakit","Önce birebir","Şimdi birebir","Kazanılan","Kaybedilen","±1 içinde"]),
  dateLine.oceania.map((r,i)=>[eventLabels()[i],...[r.before[0],r.after[0],r.gain[0],r.loss[0],r.after[1]].map(fmt)]));
 byId("sgrOnlyRows").innerHTML=table("SGR01 · ±1",t(["Year","Three points","Sunrise only","Exact lost","Later than both models","Capped at earliest sunrise"],["Yıl","Üç nokta","Yalnız doğuş","Birebir kayıp","İki modelden de geç","En erken doğuşla sınırlı"]),
  reportData.selangorRiseOnly.map(r=>[r.year,r.base[1][1]+" / "+r.n,r.trial[1]+" / "+r.n,r.exactLost,r.later,r.bounded[1]+" / "+r.n]));
 byId("sgrRamadanRows").innerHTML=table("SGR01 · 29 "+t("days","gün"),
  t(["Points","2017 event","Exact","±1 min","PyEphem ±1 min","2018 Imsak ±1 min"],
    ["Nokta","2017 vakti","Birebir","±1 dk","PyEphem ±1 dk","2018 imsak ±1 dk"]),
  reportData.sgrRamadan.results.flatMap(r=>r.scores.map((v,i)=>[r.points,
   [t("Imsak","İmsak")+" 20°",t("Imsak","İmsak")+" 18°",t("Iftar","İftar")][i],
   v.engine[0],v.engine[1]+"/29",v.independent[1]+"/29",i===0?r.control[1]+"/29":"—"])));
 const digits=reportData.sgrDigits;
 byId("sgrDigitRows").innerHTML=table("SGR01 · 2022",t(["Sunrise trial","Exact","±1 min","±2 min","±3 min"],["Doğuş denemesi","Birebir","±1 dk","±2 dk","±3 dk"]),
  [[t("Original three points","Mevcut üç nokta"),digits.six[1].base],
   [t("Changed digit · three points","Tek rakam değişikliği · üç nokta"),digits.first.hits],
   [t("DE421 · three with change","DE421 · değişiklikle üç nokta"),digits.de421Three],
   [t("Changed eastern point alone","Yalnız değiştirilen doğu noktası"),digits.solo],
   [t("DE421 · changed eastern point","DE421 · değiştirilen doğu noktası"),digits.de421]]
   .map(([name,hits])=>[name,...hits.map(n=>n+" / 365")]));
 const identityChecks=reportData.clockIdentity;
 const transitionNames={king:"Kingston",cleveland:"Cleveland",newark:"Newark",yellow:"Yellowknife"};
 byId("clockTransitionRows").innerHTML=table("DE421",t(["Location","Transition","Fajr change (min)","Sunrise change (min)"],["Konum","Geçiş","İmsak değişimi (dk)","Doğuş değişimi (dk)"]),
  identityChecks.changes.map(r=>[transitionNames[r.site],r.date,...r.diff.map(n=>n.toLocaleString(tr?"tr-TR":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:"always"}))]));
 byId("sgrWestRows").innerHTML=table("SGR01 · 2022 · ±1",t(["Event","Three points","Western point"],["Vakit","Üç nokta","Batı noktası"]),
  eventLabels().map((name,i)=>[name,...[3,1].map(n=>identityChecks.selangor.trials[n][i][1]+" / 365")]));
 const dateProbe=reportData.isnaDate;
 const rise=dateProbe.groups.year.sunrise;
 byId("dateProbeRows").innerHTML=table("Newark · 2026 · ±1",t(["Site","Days","Default","Same day, floor","Previous day in DST, floor","Losses"],["Konum","Gün","Varsayılan","Aynı gün, aşağı","Yaz saatinde önceki gün, aşağı","Kayıplar"]),
  [["Newark",365,rise.base.hits[1],rise.same.hits[1],rise.probe.hits[1],rise.probe.loss[1]],
   ...Object.entries(dateProbe.transfer).map(([id,r])=>[({king:"Kingston",icna:"ICNA Chicago",cleveland:"Cleveland"})[id],r.days,r.base,r.floor,r.probe,r.loss])]);
 const canadaSources={
  ICYK2024:"2024/03/ICYKRamadan-Calendar-WEB.pdf",ICYK2025:"2025/02/ICYKPrayer-Calendar_WEB.pdf",
  ICC2024:"2024/03/ICCPrayer-Calendar-WEB.pdf",ICC2025:"2025/02/ICCPrayer-Calendar_WEB.pdf",
  ICC2026:"2026/01/Ramadan-Calendar-2026-1.pdf",Jami2024:"2024/03/JAMIPrayer-Calendar-WEB.pdf",Jami2025:"2025/02/JamiPrayer-Calendar_WEB.pdf"
 };
 const choices={isna:"ISNA 15°","general-standard":t("General · standard Asr","Genel · standart ikindi"),"method-0":t("General · Hanafi Asr","Genel · Hanefî ikindi")};
 byId("canadaRows").innerHTML=comparison(Object.entries(canadaSources).flatMap(([name,pdf])=>Object.entries(choices).map(([key,place])=>({
  label:'<a href="https://www.isnacanada.com/wp-content/uploads/'+pdf+'">'+name.slice(0,-4)+' · '+name.slice(-4)+'</a>',
  place,type:"contrast",events:reportData.canada[name][key].map(c=>[c.n,c.hits[0],c.hits[minutes]])
 }))),t("Ramadan calendar","Ramazan takvimi"),t("Calculation","Hesap"),"Canada");
 byId("federalEarlyRows").innerHTML=comparison(reportData.federalEarly.flatMap(r=>["events","ephem"].map(key=>({
  label:'<a href="'+r.url+'">'+r.year+' · PDF</a>',
  place:key==="events"?'<a href="'+urlFor("calculator.html")+'&amp;jakimZone=WLY01&amp;date='+r.year+'-06-01">WLY01 · '+r.count+'</a>':"PyEphem",
  type:"contrast",events:r[key].map(c=>[r.days,c[0],c[minutes]])
 }))),t("Year","Yıl"),t("Model · points","Model · nokta"),"WLY01");
 byId("my18Rows").innerHTML=comparison(reportData.malaysia18.map(r=>({
  label:r.selected?'<a href="'+urlFor("calculator.html")+'&amp;jakimZone='+r.zone+'&amp;date=2018-06-01">'+r.zone+'</a>':r.zone,
  place:r.count+(r.selected?t(" · selected"," · seçilen"):""),type:"contrast",events:r.trial.map(c=>[365,c[0],c[minutes]])
 })),t("Zone","Bölge"),t("Points","Nokta sayısı"),"Malaysia 2018");
 byId("my19Rows").innerHTML=comparison(reportData.malaysia19.flatMap(r=>["base","trial"].map(key=>({
  label:key==="base"?r.zone:'<a href="'+urlFor("calculator.html")+'&amp;jakimZone='+r.zone+'&amp;date=2019-11-28">'+r.zone+' · 28/11</a>',
  place:key==="base"?t("18° all year","Yıl boyu 18°"):"20° → 18°",type:"contrast",events:r[key].map(c=>[365,c[0],c[minutes]])
 }))),t("Zone","Bölge"),t("Fajr","Sabah"),"Malaysia 2019");
 byId("myNoonRows").innerHTML=table("WLY01",t(["Year","Days","60 s","64 s","Exact lost","63 s","Exact lost","DE421 · 64 s","PyEphem · 64 s"],["Yıl","Gün","60 sn","64 sn","Birebir kayıp","63 sn","Birebir kayıp","DE421 · 64 sn","PyEphem · 64 sn"]),
  reportData.malaysiaNoon.map(r=>['<a href="'+r.url+'">'+r.year+'</a>',r.days,r.original.exact,r.sixtyFour.exact,r.sixtyFour.loss,r.guard.exact,r.guard.loss,r.jpl?.exact??"—",r.ephem?.exact??"—"]));
 byId("klRiseRows").innerHTML=table("WLY01 / SGR01 · ±1",t(["Year","Zone","Days","Trial vs e-Solat","DE421 vs e-Solat","PyEphem vs e-Solat","Trial vs federal PDF"],
    ["Yıl","Bölge","Gün","Deneme ve e-Solat","DE421 ve e-Solat","PyEphem ve e-Solat","Deneme ve federal PDF"]),
    reportData.klRise.years.map(r=>[r.year,r.zone+(r.supported?"":" *"),r.days,r.modelApi[1],r.jplApi[1],r.pyApi[1],
      r.url?'<a href="'+r.url+'">'+r.modelPrint[1]+'</a>':"—"]));
 const nw=reportData.newark;
 byId("newarkRows").innerHTML=table("Newark · 2026",[t("Event","Vakit"),t("Calculation","Hesap"),t("Exact","Birebir"),minuteLabel(minutes),t("Loss vs default","Varsayılana göre kayıp")],
  Object.entries(nw.events).flatMap(([key,r])=>Object.entries(r.methods).map(([m,v])=>[
   eventLabels()[key==="fajr"?0:1],({base:"ISNA",jpl:"JPL DE421",py:"PyEphem",floor:t("Round down","Aşağı yuvarlama"),ceil:t("Round up","Yukarı yuvarlama"),mirror:t("Evening reflection","Akşamı yansıtma"),austin:"Austin · 55 s"})[m],
   v.hits[0],fmt(v.hits[minutes])+" / "+nw.days+" ("+rate(v.hits[minutes],nw.days)+")",v.loss[minutes]])));
 byId("newarkLinks").innerHTML=nw.sources.map(({link},i)=>'<a href="'+link+'">'+(2*i+1)+"–"+(2*i+2)+'/2026</a>').join(" · ");
 const priorAustin=reportData.austin24;
 byId("austin24Table").innerHTML=comparison(Object.entries(priorAustin.groups).flatMap(([code,g])=>
  [false,true].map(trial=>({
   label:code==="printed"?t("Coordinates printed","Koordinat yazılı"):t("Coordinates missing","Koordinat eksik"),
   place:trial?t("Print trial · Fajr only","Baskı deneyi · yalnız sabah"):"ISNA",
   type:"contrast",events:g.paper.map((r,i)=>{
    const c=trial&&i===0?g.bounded.counts:r;
    return [g.days,c[0],c[minutes]];
   })
  }))),t("Source","Kaynak"),t("Calculation","Hesap"),"austin");
 byId("austin24Sources").innerHTML="ICGA · 2024 · "+priorAustin.sources.map(s=>'<a href="'+s.url+'">'+String(s.month).padStart(2,"0")+'</a>').join(" · ");
 byId("austinSources").innerHTML="ICGA · 2025 · "+aus.sources.map(s=>'<a href="'+s.url+'">'+String(s.month).padStart(2,"0")+'</a>').join(" · ");
 const {result:mn,transfer}=reportData.minneapolis;
 const samples=[
  ["publishedCentre",t("AzanAir · centre","AzanAir · merkez"),t("62 adhan dates","62 ezan günü")],
  ["publishedCatalog","AzanAir · SFHX4",t("62 adhan dates","62 ezan günü")],
  ["publishedFallback",t("Centre calculator","Merkezin hesabı"),t("62 adhan dates","62 ezan günü")],
  ["januaryShift",t("December offsets","Aralık farkları"),"01/2027"],
  ["futureCentre",t("AzanAir · centre","AzanAir · merkez"),t("334 calculated days","334 hesap günü")],
  ["kingston","AzanAir · Kingston","ISK 2026"],
  ["kingstonFallback",t("Centre calculator · Kingston","Merkezin hesabı · Kingston"),"ISK 2026"]
 ];
 byId("minneapolisWindow").textContent=minuteLabel(minutes);
 byId("minneapolisTable").innerHTML=comparison(samples.map(([key,label,place])=>({label,place,type:"contrast",
   events:mn[key].events.map(c=>[c[0],c[1],c[minutes+1]])})),t("Calculation","Hesap"),t("Compared with","Karşılaştırılan"),"minneapolis");
 const label={january:"Minneapolis · 01/2027",kingston:"Kingston · 2026",ocean:"Ocean County · 2025–27",london:"London, ON · 12/2026"};
 byId("minneapolisTransfer").innerHTML=table("ISNA · Fajr",t(["Sample","Default","+3 min","Lost"],["Örneklem","Varsayılan","+3 dk","Kayıp"]),
  Object.entries(transfer).map(([id,r])=>[label[id],fmt(r.base[minutes])+" / "+fmt(r.n),fmt(r.shift[minutes])+" / "+fmt(r.n),fmt(r.loss[minutes])]));
 const names={subset:t("Kingston · 749 again","Kingston · aynı 749 gün"),NJ:"Ocean County · 2025–27",London:"London, ON · 12/2026"};
 byId("kingFree").innerHTML=table("ISNA · Fajr",[t("Sample","Örneklem"),t("Default","Varsayılan"),t("Same date","Aynı gün"),t("Lost","Kayıp"),t("Previous day in summer time","Yaz saatinde önceki gün"),t("Lost","Kayıp"),t("Delay only","Yalnız geciktirme"),t("Lost","Kayıp")],
  Object.entries(columns.free.rows).map(([id,r])=>[names[id]||"Kingston · "+id,r.raw.within+"/"+r.days,r.same.within+"/"+r.days,r.same.loss,r.summer.within+"/"+r.days,r.summer.loss,r.later.within+"/"+r.days,r.later.loss]));
 const horizonNames={london:"London, ON · 2026",icna:"ICNA",austin:"Austin · 2025",austin24:"Austin · 2024"};
 byId("kingHorizonWindow").textContent=minuteLabel(minutes);
 byId("kingHorizonTable").innerHTML=table("ISNA · Fajr",
  t(["Sample","Default","Same sheet","Lost","Exact losses","60 s limit"],["Örneklem","Varsayılan","Aynı takvim","Kayıp","Birebir kayıp","60 sn sınırı"]),
  Object.entries(columns.horizon).map(([id,r])=>[horizonNames[id]||"Kingston · "+id,r.raw.hits[minutes]+"/"+r.days,r.printed.hits[minutes]+"/"+r.days,r.printed.loss[minutes],r.printed.loss[0],r.bounded.hits[minutes]+"/"+r.days]));
 const {trials,control}=columns.rolling;
 byId("kingRollingWindow").textContent=minuteLabel(minutes);
 byId("kingRolling").innerHTML=table("ISNA · Fajr",[t("Sample","Örneklem"),t("Default","Varsayılan"),t("Forecast","Tahmin"),t("Lost","Kayıp"),t("Exact losses","Birebir kayıp"),t("60 s limit","60 sn sınırı")],
  [...Object.entries(trials[0].years).map(([y,r])=>["Kingston · "+y,r]),["London, ON · 12/2026",control]].map(([name,r])=>[name,r.raw.counts[minutes]+"/"+r.days,r.trial.counts[minutes]+"/"+r.days,r.trial.loss[minutes],r.trial.loss[0],r.s60?r.s60.counts[minutes]+"/"+r.days:"—"]));
 const labelsDelay=[t("Fajr","Sabah"),t("Sunrise","Güneş"),t("Dhuhr","Öğle"),t("Asr","İkindi"),t("Maghrib","Akşam"),t("Isha","Yatsı")];
 byId("kingDelay").innerHTML=table("Kingston · 2026",[t("Event","Vakit"),t("±1 min","±1 dk"),t("Exact","Birebir"),t("Lost","Kayıp"),t("Exact losses","Birebir kayıp")],
  columns.delay.events.map((r,i)=>[labelsDelay[i],r.within+"/365",r.exact,r.loss,r.exactLoss]));
 const intervalName=t("Elapsed time from Maghrib to Isha","Akşamdan yatsıya geçen süre");
 byId("ktnReplay").innerHTML=table("Kelantan · 2022–27",
  t(["Zone","Year","City 18°","City 17°","Gained","Lost","Zone 17°"],["Bölge","Yıl","Şehir 18°","Şehir 17°","Kazanım","Kayıp","Bölge 17°"]),
  reportData.jakimReplay.filter(r=>r.zone.startsWith("KTN")).map(r=>{
   const hits=key=>r[key][5][minutes]+"/"+r.days;
   return [r.zone,r.year,hits("city"),hits("regional"),r.gain[minutes],r.lost[minutes],hits("area")];
  }));
 byId("ktnReplayLimit").textContent=minuteLabel(minutes);
 byId("kelantanLimit").textContent=minuteLabel(minutes);
 byId("ktnYearLimit").textContent=minuteLabel(minutes);
 byId("ktnYears").innerHTML=table("Kelantan · 2020–27",[t("Zone","Bölge"),t("Year","Yıl"),...eventLabels(),t("Isha 18°","Yatsı 18°")],
  reportData.kelantanYears.map(({zone,year,days,events,other})=>[zone,year,...[...events,other].map(a=>a[minutes]+"/"+days)]));
 byId("ktnTransition").innerHTML=table("Kelantan · 2020",[t("Zone","Bölge"),t("From","Başlangıç"),"19°","18°"],
  reportData.kelantanYears.flatMap(({zone,periods})=>periods.map(({start,days,old,current})=>[zone,start,old[minutes]+"/"+days,current[minutes]+"/"+days])));
 byId("kelantanIntervals").innerHTML=table(intervalName,[t("Zone","Bölge"),t("Point","Nokta"),t("17° interval","17° süre"),t("18° interval","18° süre"),t("17° Isha","17° yatsı"),t("18° Isha","18° yatsı")],
   reportData.kelantanIntervals.map(r=>{
     const evening=r.scores.filter(s=>s.period==="evening");
     return [r.zone,r.point==="city"?t("City","Şehir"):t("Zone","Bölge"),...["interval","within"].flatMap(key=>evening.map(s=>s[key][minutes]+"/365"))];
   }));
 byId("kelantanTable").innerHTML=table("Kelantan · 2026",[t("Zone","Bölge"),t("Point","Nokta"),t("Isha","Yatsı"),t("Exact","Birebir"),"±1","±2","±3",t("Lost at ±1","±1 kayıp")],
  reportData.kelantan.map(r=>[r.zone,r.point==="city"?t("City","Şehir"):t("Zone","Bölge"),r.angle+"°",...r.counts.map(n=>n+"/365"),r.loss[1]]));
 const pointNames={ISK:t("Centre building","Merkez binası"),C3AEE:t("Catalog","Katalog")+" · C3AEE",OSM:t("OSM city reference","OSM şehir noktası")};
 byId("kingPoints").innerHTML=table("Kingston · 2026",[t("Point","Nokta"),t("Fajr ±1","Sabah ±1"),"±2","±3",t("Gained at ±1","±1 kazanç"),t("Lost at ±1","±1 kayıp"),t("Isha ±1","Yatsı ±1")],
  columns.points.map(({id,url,events})=>[url?'<a href="'+url+'">'+pointNames[id]+'</a>':pointNames[id],...events[0].within.slice(1).map(w=>w+"/365"),events[0].gain,events[0].loss,events[5].within[1]+"/365"]));
 const fraction=e=>e[2]+"/"+e[0];
 byId("kingColumns").innerHTML=table("Kingston · ISK",[t("Year","Yıl"),t("Default","Varsayılan"),t("Earlier print trial","İlk baskı denemesi"),t("Midnight test","Gece yarısı denemesi"),t("Lost","Kayıp"),t("Beyond 60 s","60 sn aşan")],
  columns.annual.map(r=>[r.year,...[r.raw,r.previous,r.candidate].map(fraction),r.loss,r.over]));
 byId("kingWeeks").innerHTML=table("Kingston · ISK 32",[t("Month","Ay"),t("Default","Varsayılan"),t("Same date","Aynı gün"),t("Combined error","Toplam fark"),t("Both agree","İkisi uyumlu"),t("With clock change","Saat geçişiyle"),t("Exact losses","Birebir kayıp"),t("Beyond 60 s","60 sn aşan")],
  columns.weeks.map(r=>[r.id,...[r.raw,r.same,r.pred,r.both,r.transition].map(fraction),r.transitionExactLoss,r.over]));
 const paperNames={"01":t("January","Ocak"),"02":t("February","Şubat"),"05":t("May","Mayıs"),ramadan:t("Ramadan","Ramazan")};
 byId("kingSheets").innerHTML=comparison(columns.sheets.map(r=>({...r,label:paperNames[r.id],place:r.id==="ramadan"?t("1 Apr–2 May","1 Nis–2 May"):t("Monthly","Aylık")})),t("2022 sheet","2022 çizelgesi"),t("Dates","Tarihler"),"ISK · 2022");
 byId("kingDual").innerHTML=table("Kingston · 15°",[t("Year","Yıl"),t("Trial","Deneme"),t("Dual guard","Çift denetim"),t("Maximum possible","Olası en yüksek"),t("Exact losses","Birebir kayıp")],
  reportData.kingstonPrecision.map(r=>[r.year,r.prior[1]+"/"+r.observed,r.current[1]+"/"+r.observed,r.ceiling+"/"+r.observed,r.exactLost]));
 byId("kingEpoch").innerHTML=table("Kingston · 2026",[t("Model","Model"),t("Fajr","Sabah"),t("Sunrise","Güneş"),t("Dhuhr","Öğle"),t("Maghrib","Akşam"),t("Isha","Yatsı"),t("Fajr beyond 60 s","60 sn aşan sabah")],
  reportData.kingstonEpochs.map((r,i)=>[labels[i],...r.events.map(e=>e[2]+"/"+e[0]),r.over]));
}
function africaStudy(){
 const {checks,prior}=reportData.africaPoints;
 const cityRows=(label,models,solar,names)=>Object.entries(names).map(([k,place])=>({
  label,place,type:"contrast",events:(k==="solar"?solar:models[k].counts).map(c=>[models.catalog.days,c[0],c[minutes]])
 }));
 const abuja={catalog:t("Catalog","Katalog"),geonames:"GeoNames",territory:t("Getty · territory","Getty · bölge"),un:"UNGEGN",solar:"UNGEGN · PyEphem"};
 byId("africaLimit").textContent=minuteLabel(minutes);
 byId("africaRows").innerHTML=comparison([
  ...cityRows("Abuja · 2027",checks.M3M6P,reportData.africaSolar.M3M6P2027.un,abuja),
  ...cityRows("Abuja · 12/2026",prior,reportData.africaSolar.M3M6P2026.un,abuja),
  ...cityRows("Hargeisa · 2027",checks.TMBJ3,reportData.africaSolar.TMBJ32027.clock,
    {catalog:t("Catalog","Katalog"),getty:"Getty",clock:"337° · −4 min",page:"342° · 0 min",solar:"PyEphem · −4 min"})
 ],t("Location","Konum"),t("Reference","Referans"),"africaPoints");
}
function malaysiaCatalogStudy(){
 const annual=reportData.jakim27.map(r=>({
   label:r.zone+(r.stateZone?t(" · State zone "," · Eyalet bölgesi ")+r.stateZone:"")+(r.reuse?" · "+r.area.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join(" "):""),
   place:r.ids.length?r.ids.map(id=>'<a href="'+urlFor("calculator.html")+'&amp;jakim2027='+id+'">'+id+'</a>').join(" · "):"—",
   type:"contrast",events:r.trial.map(c=>[365,c[0],c[minutes]])
 }));
 byId("jakimAnnual").innerHTML=comparison(annual,t("Area","Bölge"),t("Calculator","Hesaplayıcı"),"jakimAnnual");
 const reuse=reportData.jakim27.filter(r=>r.reuse).map(r=>({
  label:r.area.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join(" "),place:r.old+" → "+r.zone,
  type:"contrast",events:r.reuse.map(c=>[365,c[0],c[minutes]])
 }));
 byId("selangorReuse").innerHTML=comparison(reuse,t("District","İlçe"),t("2026 → 2027","2026 → 2027"),"selangorReuse");
 const headers=t(["Year","West","West − 1 min","Two points","JPL · east","PyEphem · east"],["Yıl","Batı","Batı − 1 dk","İki nokta","JPL · doğu","PyEphem · doğu"]);
 byId("perlisTable").innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
  reportData.perlis.results.map(r=>'<tr><th scope="row">'+r.year+'</th>'+["single","fixed","pair","jpl","pyephem"].map(k=>'<td>'+r[k][minutes]+' / 365</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 byId("jakimAnnualLimit").textContent=minuteLabel(minutes);
 const names={"5U7J7":"Kuala Lumpur","SLKGC":"Labuan","D2ZTF":"Klang"};
 const pairs=reportData.my27.flatMap(r=>[r.baseline,r.trial].map((counts,i)=>({
    label:'<a href="'+r.source+'">'+names[r.id]+'</a>',
    place:i?'<a href="'+urlFor("calculator.html")+'&amp;jakim2027='+r.id+'">'+r.area+'</a>':t("City point","Şehir noktası"),
    type:"contrast",events:counts.map(c=>[365,c[0],c[minutes]])
 })));
 byId("my27Limit").textContent=minuteLabel(minutes);
 byId("my27Table").innerHTML=comparison(pairs,t("Calendar","Takvim"),t("Calculation","Hesap"),"my27Table");
 const rows=reportData.kedahAsr;
 byId("myAsr").innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+
  [t("Zone · year","Bölge · yıl"),t("Sample","Örneklem"),t("Daily Asr","Günlük ikindi"),t("Monthly Asr","Aylık ikindi"),t("Gained","Kazanım"),t("Lost","Kayıp"),t("Lost exact","Birebir kaybı")].map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody>'+
  rows.map(r=>'<tr><th scope="row">'+r.zone+" · "+r.year+'</th><td>'+(r.control?t("New zone","Yeni bölge"):t("Initial","İlk örneklem"))+'</td>'+eventCell(r.baseline,false)+eventCell(r.trial,false)+'<td>'+r.gained+'</td><td>'+r.lost+'</td><td>'+r.exactLost+'</td></tr>').join("")+'</tbody></table></div>';
 const area=t("Zone","Bölge"),place=t("Catalog city","Katalog şehri");
 byId("myCatalog").innerHTML=comparison(reportData.malaysiaCatalog.map(r=>({
  ...r,label:'<a href="https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page='+r.page+'">'+r.zone+'</a>',
  place:r.group.length?r.group.map(g=>r.trial?'<a href="'+urlFor("calculator.html")+'&amp;jakim2026='+g.id+'">'+g.name+'</a>':g.name).join(", "):t("Zone only","Yalnız bölge")
 })),area,place,"JAKIM 2026");
 byId("myKedah").innerHTML=comparison(reportData.kedah.flatMap(r=>[
  {label:r.id,place:t("Reference points","Referans noktaları"),events:r.baseline},
  {label:r.id,place:t("Monthly offsets","Aylık farklar"),events:r.trial}
 ]),area,t("Calculation","Hesap"),"Kedah");
}
function firstNoon(){
 const {summary,checks,sites}=reportData.firstNoon;
 const rows=Object.entries(summary).flatMap(([region,d])=>
  ["raw","fixed","trial"].map((key,i)=>({
   label:regionLabels()[region],type:"contrast",
   place:t(["Civil time","January offset","Seasonal test"],["Yerel saat","Ocak farkı","Mevsim denemesi"])[i],
   events:d[key][minutes].map((w,j)=>[d.days,d[key][0][j],w])
  })));
 const indexed=reportData.indexedClocks.sites;
 const crossRows=indexed.flatMap(site=>site.groups.flatMap(group=>["old","current"].map((key,i)=>{
   const data=group[key];
   const season=group.season===null?"":group.season?t(" · Sydney DST"," · Sidney yaz saati"):t(" · Sydney standard"," · Sidney standart saat");
   return {type:"contrast",label:'<a href="'+site.links[0]+'">'+site.city+'</a>',place:(2026+i)+season,
     events:data.within[minutes-1].map(n=>[data.days,null,n])};
 })));
 byId("indexedTable").innerHTML=comparison(crossRows,t("Place","Konum"),t("Sample","Örneklem"),"indexedComparison");
 const conflicts=indexed.filter(site=>site.crosscheck.revision);
 const differences=conflicts.flatMap(site=>["original","observed"].map((key,i)=>{
   const data=site.crosscheck.revision[key];
   return {type:"contrast",label:'<a href="'+site.links[0]+'">'+site.city+'</a>',
     place:i?t("Indexed 2027","2027 dizini"):t("Archived 2027","2027 arşivi"),
     events:data.within[minutes-1].map(n=>[data.days,null,n])};
 }));
 byId("clockDifferences").innerHTML=comparison(differences,t("Place","Konum"),t("Reference","Referans"),"indexedComparison");
 const observed=indexed.reduce((n,r)=>n+r.crosscheck.observed,0);
 const identical=indexed.reduce((n,r)=>n+r.crosscheck.identical,0);
 const locations=indexed.filter(r=>r.groups.length).length;
 const count=indexed.flatMap(r=>r.groups).reduce((n,g)=>n+g.old.days,0);
 byId("indexedScope").textContent=t("Paired city-days at "+locations+" of 17 sites · "+count+". Identical six-event rows in the separate 2027 index and archive check · "+identical+" / "+observed+".",
   "17 konumun "+locations+" tanesinde "+count+" şehir-günü eşleştirildi. Ayrıca 2027 dizin ve arşiv kontrolünde altı vakti de birebir aynı olan satırlar · "+identical+" / "+observed+".");
 byId("noonWindow").textContent=minuteLabel(minutes);
 byId("noonForecast").innerHTML=comparison(rows,t("Region","Bölge"),t("Clock","Saat"),"noonForecast");
 const labels=t(["Region","Dates per event","January + season","January fixed","July fixed","Time intervals","Shared shift possible"],
   ["Bölge","Vakit başına gün","Ocak + mevsim","Sabit ocak","Sabit temmuz","Vakit aralıkları","Ortak kayma mümkün"]);
 const table=(head,body)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+body.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const sgRows=reportData.singaporeWindow;
 byId("sgDateRows").innerHTML=table(t(["Sample","Jan–Feb choice","Mar–Dec days","Previous day","Same day","Next day"],
  ["Örnek","Ocak–Şubat seçimi","Mart–Aralık günleri","Önceki gün","Aynı gün","Sonraki gün"]),
  sgRows.map(r=>[r.zone+" · "+r.year,t(["Previous","Same","Next"],["Önceki","Aynı","Sonraki"])[r.choice+1],306,
   ...[-1,0,1].map(n=>r.trials.find(d=>d.shift===n).rest)]));
 byId("sgShadowRows").innerHTML=table(t(["Year","Airless","Standard air","30 °C","Shifted Asr >60 s from Sun","Exact losses · six events"],
  ["Yıl","Kırılmasız","Standart hava","30 °C","Geçişten >60 sn uzak ikindi","Birebir kayıp · altı vakit"]),
  sgRows.filter(r=>r.zone==="SG").map(r=>{
   const selected=r.trials.find(d=>d.shift===r.choice);
   return [r.year,...r.models.map(m=>m.within+" / "+r.days),selected.over60,selected.lostExact.reduce((a,b)=>a+b,0)];
  }));
 const conflictNames={"7JHLD":"Aihui",DTT5D:"Öskemen",F9F74:"Arsk",TAGT7:"Nizhnekamsk"};
 byId("conflictWindows").innerHTML=table(t(["Location","Year","Days","Crossings","Pre-midnight","Moving first","Direct trial","Max shift (min)"],
  ["Konum","Yıl","Gün","Geçiş","Gece yarısı","Hareket öncelikli","Doğrudan deneme","En büyük fark (dk)"]),
  reportData.conflictWindows.map(r=>[conflictNames[r.id],r.year,r.days,r.direct,r.pre,r.joint,r.candidate,r.peakGap]));
 const weight=reportData.tangentWeight;
 const named={"5QKY5":"Höshööt",Z9DYF:"Namir"};
 byId("tangentRows").innerHTML=table(t(["Site","Weight","Fajr ±1","Isha ±1","Exact gains","Exact losses"],["Konum","Ağırlık","İmsak ±1","Yatsı ±1","Birebir kazanım","Birebir kayıp"]),
  weight.results.flatMap(r=>r.candidates.map(c=>[named[r.id],c.weight===2/3?"2/3":c.weight.toLocaleString(tr?"tr":"en",{maximumFractionDigits:4}),
   c.fajr.within+" / 365",c.isha.within+" / 365",c.fajr.exactGain+c.isha.exactGain,c.fajr.exactLoss+c.isha.exactLoss])));
 byId("tangentTransfer").innerHTML=table(t(["Fit on","Test on","Fajr ±1","Isha ±1"],["Seçim yeri","Test yeri","İmsak ±1","Yatsı ±1"]),
  weight.holdout.map(r=>[named[r.fit],named[r.test],...r.events.map(e=>(e.min===e.max?e.min:e.min+"–"+e.max)+" / 365")]));
 const twilight=reportData.twilightInspection;
 byId("twilightSummary").innerHTML=table(t(["Region","Event","Days","Solar vs PyEphem · ±1","No crossing","Calendar gains · ±1","Calendar losses · ±1"],
   ["Bölge","Vakit","Gün","Geçiş ve PyEphem · ±1","Geçiş yok","Takvim kazanımı · ±1","Takvim kaybı · ±1"]),
   Object.entries(twilight.groups).flatMap(([code,stats])=>stats.map((r,i)=>[regionLabels()[code],eventLabels()[i?5:0],r.days,r.within+" / "+r.crossing,r.absent,r.swapGain,r.swapLoss])));
 byId("twilightCases").innerHTML=table(t(["Archive ID","Date","Event","Angle","Estimate − calendar (min)","Sun − calendar (min)"],
   ["Arşiv kimliği","Tarih","Vakit","Açı","Tahmin − takvim (dk)","Güneş − takvim (dk)"]),
   twilight.residuals.map(r=>[r.id,r.date,eventLabels()[r.key==="isha"?5:0],"−"+r.angle+"°",r.before,r.after??"—"]));
 byId("askeranRows").innerHTML=comparison(Object.entries(reportData.askeran.groups).flatMap(([code,g])=>
   ["original","direct"].map((k,i)=>({label:regionLabels()[code],type:"contrast",place:i?"Xankəndi":"Əsgəran",
   events:g[k].map(a=>[g.days,a[0],a[minutes]])}))),t("Region","Bölge"),t("Point for 11620","11620 noktası"),"askeranRows");
 const distanceSites=reportData.distanceConsensus.sites;
 const countChange=(r,k,n)=>r.consensus[k].reduce((v,e)=>v+e[n],0);
 byId("distanceConsensusRows").innerHTML=table(t(["ID","Exact gains","Exact losses","±1 gains","±1 losses","2025–36 check"],
  ["Kimlik","Birebir kazanım","Birebir kayıp","±1 kazanım","±1 kayıp","2025–36 kontrolü"]),
  distanceSites.filter(r=>r.eligible).map(r=>[r.id,countChange(r,"gain",0),countChange(r,"loss",0),
   countChange(r,"gain",1),countChange(r,"loss",1),r.stable?t("Passed","Geçti"):
   r.unstableYears.length?t("Dawn changes","İmsak geçişi değişti")+" · "+r.unstableYears.join(", "):
   t("Over 1 min","1 dk aşıldı")+" · "+r.yearsOverOne.join(", ")]));
 const geoTrial=reportData.januaryGeometry;
 const geoCases=["noon1","meridian1","noon12","meridian12"];
 const geoNames=t(["January · model","January · PyEphem","December · model","December · PyEphem"],
  ["Ocak · model","Ocak · PyEphem","Aralık · model","Aralık · PyEphem"]);
 byId("geometryRows").innerHTML=table([t("Sample","Örnek"),t("Sites","Konum"),...eventLabels()],
  ["AS","OC"].flatMap(code=>geoCases.map((k,i)=>{
   const g=geoTrial[k].groups[code];
   return [regionLabels()[code]+" · "+geoNames[i],g.available+"/"+g.total,...g.events.map(e=>e.after+"/"+e.n)];
  })));
 byId("geometryRisk").innerHTML=table(t(["Asia","Changed sites","Gains ±1","Losses ±1","Exact gains","Exact losses"],
  ["Asya","Değişen konum","Kazanım ±1","Kayıp ±1","Birebir kazanım","Birebir kayıp"]),
  geoCases.map((k,i)=>{
   const g=geoTrial[k].groups.AS;
   return [geoNames[i],g.changed,...["gain","loss","exactGain","exactLoss"].map(f=>g.events.reduce((sum,e)=>sum+e[f],0))];
  }));
 const geoSeconds=r=>r.map(([a,b])=>a+"–"+b).join(", ");
 byId("geometryWindow").innerHTML=table(t(["Location","≥99% · s","100% · s","Original exact","Min. exact losses at 100%"],
  ["Konum","≥%99 · sn","%100 · sn","Başta birebir","%100 için en az birebir kayıp"]),
  reportData.longitudeWindow.map(r=>[r.city.split(" · ")[0],geoSeconds(r.protected),geoSeconds(r.perfect),r.initialExact,r.minPerfectLost]));
 const autumn=reportData.autumnDawn;
 const partial=reportData.polarCells;
 const showHits=r=>r[0]?r[2]+"/"+r[0]:"—";
 byId("polarCellRows").innerHTML=table([t("Location","Konum"),t("Sample","Örnek"),...eventLabels()],
  partial.sites.flatMap(s=>["extra","all"].map(k=>[s.city.split(" · ")[0],k==="extra"?t("Recovered","Kurtarılan"):t("All readable","Okunabilen tümü"),...s.direct[k].map(showHits)])));
 byId("autumnRows").innerHTML=table([t("Sample","Örnek"),t("Complete sites","Tam konum"),"moving-sun-first","autumn-dawn",t("Fajr gains","İmsak kazanımı"),t("Fajr losses","İmsak kaybı")],
  Object.entries(autumn.groups).map(([code,g])=>[regionLabels()[code],g.full,g.passes[0],g.passes[1],g.gain[0][1],g.loss[0][1]]));
 byId("autumnSites").innerHTML=table([t("Location","Konum"),t("Changed","Değişen"),"moving-sun-first","autumn-dawn",t("Exact gains","Birebir kazanım"),t("Exact losses","Birebir kayıp")],
  autumn.changed.map(r=>[r.city,r.changes,r.base[0][1]+"/365",r.trial[0][1]+"/365",r.gain[0][0],r.loss[0][0]]));
 byId("autumnEvents").innerHTML=table([t("Event","Vakit"),t("Observed","Ölçülen"),"moving-sun-first","autumn-dawn"],
  eventLabels().map((name,i)=>{const g=autumn.groups.world;return [name,g.n[i],...[g.base,g.trial].map(a=>a[i][1]+" · "+rate(a[i][1],g.n[i]))]}));
 const coverage=reportData.transitionCoverage;
 byId("districtPairRows").innerHTML=table(t(["Event","Clocks differing","11620 exact","33439 exact","11620 ±1","33439 ±1"],
  ["Vakit","Farklı saat","11620 birebir","33439 birebir","11620 ±1","33439 ±1"]),
  eventLabels().map((name,i)=>[name,districtPair.changed[i],...[0,1].flatMap(n=>[districtPair.before,districtPair.after].map(r=>r.original[i][n]+"/365"))]));
 byId("fullYearRows").innerHTML=table([t("Region","Bölge"),t("Full / total","Tam / toplam"),t("Default · all six","Varsayılan · altısı"),t("Trial · all six","Deneme · altısı"),...eventLabels()],
  Object.entries(coverage.groups).map(([code,g])=>[regionLabels()[code],g.full+" / "+g.locations,g.original.all[minutes],g.direct.all[minutes],...g.direct.pass.map(c=>c[minutes])]));
 const pending=coverage.sites.filter(r=>r.days<365||r.direct.some(c=>c[minutes]<362));
 byId("fullYearGaps").innerHTML=table([t("Location","Konum"),t("Days","Gün"),...eventLabels()],
  pending.map(r=>[r.city.replaceAll("&","&amp;").replaceAll("<","&lt;")+" · "+r.id,r.days,...r.direct.map(c=>r.days-c[minutes])]));
 const {trials:weekTrials,sources:weekSources}=reportData.twilightWeek;
 const week=weekTrials[1];
 const weekNames={"9QUML":"Klyuchi","5QKY5":"Höshööt","2BJ64":"Bugt","7JHLD":"Aihui",Z9DYF:"Namir"};
 const weekSamples=[...["world","AS","EU","NA"].map(code=>[regionLabels()[code],week.groups[code]]),
  ...Object.entries(weekNames).map(([id,name])=>['<a href="'+weekSources[id].url+'">'+name+'</a>',week.selected[id]])];
 byId("weekLimit").textContent=minuteLabel(minutes);
 byId("weekScores").innerHTML=table(t(["Sample","Days","Fajr · default","Fajr · trial","Isha · default","Isha · trial"],
  ["Örneklem","Gün","İmsak · varsayılan","İmsak · deneme","Yatsı · varsayılan","Yatsı · deneme"]),
  weekSamples.map(([name,r])=>[name,fmt(r.days),...r.clocks.flatMap(c=>["base","trial"].map(k=>
   rate(c[k][minutes],r.days)+"<small>"+fmt(c[k][minutes])+" / "+fmt(r.days)+"</small>"))]));
 byId("weekVariants").innerHTML=table(t(["Week","Sites","Changed","Days","Fajr + / −","Isha + / −"],
  ["Hafta","Konum","Değişen","Gün","İmsak + / −","Yatsı + / −"]),weekTrials.map(r=>{
   const g=r.groups.world;
   return [r.bounded?String(1+r.skip/7):t("1 · intervals only","1 · yalnız süre"),g.sites,g.changed,fmt(g.days),
    ...g.clocks.map(c=>fmt(c.gain[minutes])+" / "+fmt(c.loss[minutes]))];
  }));
 const clockLinks={
  GE:'<a href="https://www.kdmid.ru/docs/abkhazia/information-about-the-country/">UTC+3</a> · <a href="https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf">UTC+4</a>',
  AU:'<a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a>',
  CA:'<a href="https://www.gov.mb.ca/timechange/index.html">Manitoba</a>',
  CU:'<a href="https://www.timeanddate.com/news/time/cuba-keeps-dst-until-nov-2027.html">Cuba</a>',
  MN:'<a href="https://www.timeanddate.com/worldclock/%401515436">Ölgii</a> · <a href="https://time.is/Ulaangom">Ulaangom</a>'
 };
 byId("verifiedSites").innerHTML=table(t(["Calendar","Local zone","Dates","Reference adjustment"],["Takvim","Yerel saat dilimi","Tarihler","Referans düzeltmesi"]),
 reportData.verifiedClocks.sites.flatMap(r=>r.periods.map(p=>['<a href="'+r.url+'">'+r.city+" · "+r.id+"</a>",r.zone+" · "+clockLinks[r.country],p.start+" – "+p.end,(p.shift<0?"+60":"−60")+t(" min"," dk")])));
 byId("clockImpactWindow").textContent=minuteLabel(minutes);
 byId("clockImpact").innerHTML=table([t("Region","Bölge"),t("Event","Vakit"),t("Days","Gün"),t("Raw","Ham"),t("Local time","Yerel saat"),t("Additional matches","Ek eşleşme")],
  ["world","AS","OC","NA"].flatMap(code=>{
   const {raw,verified}=reportData.verifiedClocks.summary[code];
   return verified.flatMap((row,i)=>{
    if(selected>=0&&i!==selected)return [];
    const before=raw[i][minutes+1],after=row[minutes+1];
    return [[regionLabels()[code],eventLabels()[i],fmt(row[0]),rate(before,row[0]),rate(after,row[0]),fmt(after-before)]];
   });
  }));
 byId("altaiWindow").textContent=minuteLabel(minutes);
 byId("altaiTable").innerHTML=table([t("Sample","Örneklem"),t("Event","Vakit"),t("Days","Gün"),t("Reviewed","Mevcut"),t("If printed in UTC+7","Takvim UTC+7 ise")],
  ["AP9XQ","MN","AS","world"].flatMap(code=>{
   const alt=reportData.altai;
   const {verified,interpreted}=code==="AP9XQ"?{verified:alt.raw,interpreted:alt.alternate}:alt.scenarios[code];
   const name=code==="AP9XQ"?t("Altai","Altay"):code==="MN"?t("Mongolia","Moğolistan"):regionLabels()[code];
   return verified.flatMap((row,i)=>selected>=0&&i!==selected?[]:[[name,eventLabels()[i],fmt(row[0]),rate(row[minutes+1],row[0]),rate(interpreted[i][minutes+1],row[0])]]);
  }));
 africaStudy();
 const motion=reportData.moving;
 byId("motionRows").innerHTML=comparison(["AS","OC","world"].flatMap(key=>{
  const r=motion.groups[key];
  return [r.original,r.direct,reportData.jointTransition.groups[key].direct].map((row,i)=>({
   label:regionLabels()[key],place:[t("Default","Varsayılan"),t("Moving Sun","Hareketli Güneş"),t("Moving Sun first","Önce hareketli Güneş")][i],
   type:"contrast",events:row.map(c=>[r.days,c[0],c[minutes]])
  }));
 }),t("Region","Bölge"),t("2027 calculation","2027 hesabı"),"springWeek");
 byId("motionLinks").innerHTML=motion.sites.map(r=>'<a href="'+urlFor("calculator.html")+'&amp;moving='+r.id+'">'+({"2BJ64":"Bugt","9QUML":"Klyuchi","5QKY5":"Höshööt","Z9DYF":"Namir"})[r.id]+'</a>').join(" · ");
 const noHistory=reportData.controls.asia;
 byId("ratioRows").innerHTML=comparison([noHistory.base,noHistory.trial].map((row,i)=>({
  label:regionLabels().AS,place:i?t("Reference night trial","Referans gecesi deneyi"):t("Default","Varsayılan"),
  type:"contrast",events:row.map(c=>[noHistory.days,c[0],c[minutes]])
 })),t("Region","Bölge"),t("2027 calculation","2027 hesabı"),"springWeek");
 const replay=reportData.springWeek.groups;
 byId("springLimit").textContent=minuteLabel(minutes);
 byId("springRows").innerHTML=comparison(["AS","OC","world","EU","NA","SA","AF"].flatMap(k=>{
  const g=replay[k];
  const combined=reportData.combinedForecast.groups[k];
  return ["base","spring","trial","independent",...(combined?["combined"]:[])].map((stage,i)=>({
   label:regionLabels()[k],place:t(["Default","Spring only","All phases","All phases · independent onset","Also pre-midnight"],["Varsayılan","Yalnız ilkbahar","Tüm dönemler","Tüm dönemler · ayrı başlangıç","Gece yarısı öncesi dahil"])[i],
   type:"contrast",events:(stage==="combined"?combined.combined:stage==="independent"?reportData.springIndependent.groups[k].trial:g[stage]).map(c=>[g.days,c[0],c[minutes]])
  }));
 }),t("Region","Bölge"),t("2027 calculation","2027 hesabı"),"springWeek");
 const {annual:jan,weekly:rolling}=reportData.printedWeek;
 byId("printedLimit").textContent=minuteLabel(minutes);
 const printedPair=(label,r)=>["base","trial"].map((k,i)=>({label,place:i?t("Print estimate","Takvim tahmini"):t("Unadjusted","Tahmin öncesi"),type:"contrast",events:r[k].map(c=>[r.days,c[0],c[minutes]])}));
 byId("printedWeekTable").innerHTML=comparison([
  ...printedPair("Hargeisa",jan.changed.TMBJ3),...printedPair("Pingxiang",jan.changed.SXHWY),
  ...printedPair(t("World · January input","Dünya · ocak verisi"),jan.groups.world),
  ...printedPair(t("World · rolling weeks","Dünya · haftalık"),rolling.groups.world),
  ...reportData.printedSolar.flatMap(r=>printedPair("PyEphem · "+(r.id==="TMBJ3"?"Hargeisa":"Pingxiang"),r))
 ],t("Sample","Örneklem"),t("Calculation","Hesap"),"printedWeek");
 const relayRows=reportData.ditibRelay.flatMap(r=>{
  const label='<a href="'+r.url+'">'+({"QSL95":"Frankfurt-Höchst","UNQDL":"Herten","5XNFW":"Torcy","372QN":"Weil am Rhein"})[r.id]+'</a>';
  const make=(place,days,counts)=>({label,place,type:"contrast",events:counts.map(c=>[days,c[0],c[minutes]])});
  const all=make(t("All available dates","Mevcut tüm günler"),r.days,r.events);
  const annual=r.id==="5XNFW"?[make(t("Local clock","Yerel saat"),r.days,r.verified),make(t("Raw · full year","Ham · tam yıl"),r.days,r.events)]:[all];
  return r.summer?[...annual,make(t("Return · default","Geçiş · varsayılan"),r.summer.days,r.summer.returnBase),
   make(t("Return · trial","Geçiş · deneme"),r.summer.days,r.summer.returnTrial)]:[all];
 });
 byId("ditibRelayLimit").textContent=minuteLabel(minutes);
 byId("ditibRelayTable").innerHTML=comparison(relayRows,t("Calendar","Takvim"),t("Sample","Örneklem"),"ditibRelay");
 byId("returnWeekLimit").textContent=minuteLabel(minutes);
 byId("returnWeekScores").innerHTML=table(t(["Week","Sites","Days","Fajr + / −","Isha + / −"],
  ["Hafta","Konum","Gün","İmsak + / −","Yatsı + / −"]),reportData.returnGlobal.map(({skip,eligible:g})=>
   [1+skip/7,g.sites,fmt(g.days),...g.events.map(c=>fmt(c.gain[minutes])+" / "+fmt(c.loss[minutes]))]));
 byId("combinedNoon").innerHTML=comparison(Object.entries(reportData.combinedNoon.groups).flatMap(([code,g])=>
  (g.trained?["base","clock","combined","ramp"]:["base","clock"]).map((k,i)=>({
   label:regionLabels()[code],type:"contrast",
   place:t(["Local time","Printed hour","+ summer week","+ autumn return"],["Yerel saat","Basılı saat","+ yaz haftası","+ sonbahar geçişi"])[i],
   events:g[k].map(c=>[g.days,c[0],c[minutes]])
  }))),t("Region","Bölge"),t("Experiment","Deneme"),"combinedNoon");
 const study=reportData.annualClocks;
 const jumps=reportData.clockJumps;
 byId("jumpCounts").innerHTML=table(t(["Region","Adjacent dates","Expected changes","Extra · archive","Extra · 19 exports"],["Bölge","Ardışık gün çifti","Beklenen geçiş","Ek geçiş · arşiv","Ek geçiş · 19 dosya"]),
  ["world","AS","OC","NA"].map(code=>{
   const {archive,current}=jumps.samples[code];
   return [regionLabels()[code],fmt(current.pairs),current.changes,archive.unexpected,current.unexpected];
  }));
 const jumpRow=(label,place,data)=>({label,place,type:"contrast",events:data.map(a=>[a[0],a[1],a[minutes+1]])});
 byId("jumpTimes").innerHTML=comparison([
  ...jumps.followup.flatMap(r=>["archive","annual"].map(k=>jumpRow('<a href="'+r.url+'">'+r.name+'</a>',k==="archive"?t("Archive","Arşiv"):t("Annual","Yıllık"),r[k]))),
  jumpRow(t("World","Dünya"),t("17 exports","17 dosya"),study.summary.world.current),
  jumpRow(t("World","Dünya"),t("19 exports","19 dosya"),jumps.world)
 ],t("Location","Konum"),t("Source","Kaynak"),"Diyanet");
 byId("jumpLimit").textContent=minuteLabel(minutes);
 const focus=[[t("World","Dünya"),study.summary.world],[t("Asia","Asya"),study.summary.AS],
  [t("Oceania","Okyanusya"),study.summary.OC],["Mandorah",study.sites.find(r=>r.id==="ET9YU")],
  ["Namir",study.sites.find(r=>r.id==="Z9DYF")]];
 byId("intervalStudy").innerHTML=table([t("Interval","Süre"),...focus.map(([name])=>name)],
  t(["Fajr – sunrise","Sunrise – Dhuhr","Dhuhr – Asr","Asr – Maghrib","Maghrib – Isha","Sunrise – Maghrib"],
    ["İmsak – Güneş","Güneş – Öğle","Öğle – İkindi","İkindi – Akşam","Akşam – Yatsı","Güneş – Akşam"])
   .map((label,i)=>[label,...focus.map(([,r])=>{
    const row=r.intervals[i],hits=row[minutes+1];
    return rate(hits,row[0])+"<small>"+fmt(hits)+" / "+fmt(row[0])+"</small>";
   })]));
 byId("intervalLimit").textContent=minuteLabel(minutes);
 const pointNames={catalog:"GeoNames",yandex:"Yandex",dms:"1KZ",...Object.fromEntries(["sphere","WGS84"].flatMap(model=>
  ["south","north"].map(side=>[model+"-"+side,(model==="sphere"?t("Sphere","Küre"):model)+" · "+(side==="north"?t("north","kuzey"):t("south","güney"))])))};
 byId("klyLimit").textContent=minuteLabel(minutes);
 byId("klyMap").innerHTML=table(t(["Point","Distance (m)","Model date","Fajr","Isha","Exact matches lost"],["Nokta","Uzaklık (m)","Model tarihi","İmsak","Yatsı","Kaybedilen birebir eşleşme"]),
  reportData.klyuchi.map(({key,distance,last,metrics})=>[pointNames[key],fmt(Math.round(distance*1000)),last,
   ...[0,5].map(i=>metrics[i].pass[minutes]+" / 365"),fmt(metrics.reduce((n,r)=>n+r.loss[0],0))]));
 byId("klyFraction").innerHTML=table(t(["Reference","Sample","Fajr + / −","Isha + / −"],["Referans","Örneklem","İmsak + / −","Yatsı + / −"]),
  reportData.fractions.flatMap(r=>["local","AS","world"].map(scope=>[
   r.mode==="earlier"?t("Previous day","Önceki gün"):r.mode==="jpl"?"JPL DE421":"PyEphem",
   scope==="local"?"Klyuchi":scope==="AS"?t("Asia","Asya"):t("World","Dünya"),
   ...r[scope].map(v=>fmt(v.gain[minutes])+" / "+fmt(v.loss[minutes]))])));
 const spring=reportData.spring;
 byId("firstMissingYears").innerHTML=table(t(["Year","Checked","Solar crossings","Detected","Withheld crossings","All uncertain"],
  ["Yıl","İncelenen","Astronomik geçiş","Bulunan","Saati verilmeyen geçiş","Tüm belirsizler"]),
  Object.entries(spring.stats).map(([year,r])=>[year,r.checked,r.direct,r.crossing,r.withheld,r.uncertain]));
 byId("firstMissingWindow").textContent=minuteLabel(minutes);
 const springNames={"5QKY5":"Höshööt",Z9DYF:"Namir",K8HMW:"Hyvinkää","46KBG":"Ak Aral"};
 const samples=spring.sites.filter(r=>springNames[r.id]).map(r=>[springNames[r.id],r.events]);
 const broad=spring.trials.find(r=>r.band===null&&!r.onlyDawn);
 samples.push([t("All 12 sites","12 konumun tümü"),broad.events]);
 byId("firstMissingTable").innerHTML=table(["2027",eventLabels()[0],eventLabels()[5],t("Fajr to sunrise","İmsak – Güneş"),t("Maghrib to Isha","Akşam – Yatsı")],
  samples.map(([label,metrics])=>[label,...metrics.map(r=>"+"+fmt(r.gain[minutes])+" / −"+fmt(r.loss[minutes]))]));
 const {grids,rows:precision}=reportData.precision;
 const scope=byId("precisionScope").value;
 const gridLabels={3600:"1″",600:"0.1′",100:"0.01°",60:"1′"};
 byId("precisionLimit").textContent=minuteLabel(minutes);
 byId("precisionTable").innerHTML=table([t("Step","Adım"),...eventLabels(),t("Fajr to sunrise","İmsak – Güneş"),t("Maghrib to Isha","Akşam – Yatsı")],
  grids.map(unit=>[gridLabels[unit],...precision[scope][unit].map(r=>
   "+"+fmt(r.gain[minutes])+" / −"+fmt(r.loss[minutes]))]));
 byId("precisionScope").onchange=firstNoon;
 byId("southernTable").innerHTML=table(t(["City · calculator","Missing days in 2027","Missing days in four years","Isha ±3 min · solar"],["Şehir · hesaplayıcı","2027 eksik gün","Dört yılda eksik gün","Yatsı ±3 dk · astronomi"]),
  reportData.south.cities.map(r=>['<a href="'+urlFor("calculator.html")+'&amp;south='+r.id+'">'+r.name+'</a>',r.missing[2027],Object.values(r.missing).reduce((a,b)=>a+b),r.jplWithin3[1]+" / "+r.jplAvailable[1]]));
 byId("returnLimit").textContent=minuteLabel(minutes);
 byId("returnTable").innerHTML=table(t(["Year","Changed","No crossing","Default","Trial","Solar check"],["Yıl","Değişen","Geçiş yok","Varsayılan","Deneme","Astronomi kontrolü"]),
   [2025,2026,2027,2028].map(year=>{
     const items=reportData.returningDawn.filter(r=>r.year===year);
     const sum=f=>items.reduce((n,r)=>n+f(r),0);
     const n=sum(r=>r.direct),days=sum(r=>r.days);
     return [year,days,days-n,...["base","trial"].map(key=>sum(r=>r[key][minutes-1])+" / "+n),
       reportData.dawnInspection.byYear[year].matched[minutes-1]+" / "+n];
   }));
 byId("noonMonths").innerHTML=table(labels,Object.entries(checks).map(([region,c])=>{
  const ratio=(n,total)=>rate(n,total)+'<small>'+fmt(n)+' / '+fmt(total)+'</small>';
  return [regionLabels()[region],fmt(c.days),...["january","permanent","july"].map(k=>ratio(Math.min(...c[k][minutes]),c.days)),
   ratio(c.pairs[minutes],15*c.days),ratio(c.spread[minutes],c.days)];
 }));
 const names={"2BJ64":"Bugt","9QUML":"Klyuchi","5QKY5":"Höshööt","7JHLD":"Aihui","Z9DYF":"Namir"};
 const remaining=sites.filter(r=>r.remaining[3].some(Boolean));
 byId("noonRemainder").innerHTML=table([t("Location","Konum"),eventLabels()[0],eventLabels()[5]],
   remaining.map(r=>[names[r.id]+'<small>'+r.id+'</small>',r.remaining[3][0],r.remaining[3][5]]));
}
function dohaStudy(){
 const rows=reportData.dohaWindows.flatMap(({days,start,end,points},period)=>
  ["raw","evening","doha"].map((key,i)=>({
   label:t(["Development","Spring control","Winter control","Dhul Hijja","Muharram","Safar · holdout"],["Geliştirme","İlkbahar kontrolü","Kış kontrolü","Zilhicce","Muharrem","Safer · ayrı kontrol"])[period]+
    "<small>"+(days===90?t("Three months","Üç ay"):start+" – "+end)+"</small>",
   place:t(["Default","Evening only","Full Doha"],["Varsayılan","Yalnız akşam","Tüm Doha profili"])[i],
   type:"contrast",events:points[0][key].map(r=>[days,r[0],r[minutes]])
  })));
 const periods=reportData.dohaWindows;
 const total=periods.reduce((n,d)=>n+d.days,0);
 const points=periods[0].points.flatMap(({id},j)=>["raw","doha","rounded"].map(key=>({
  label:[id,"Mapcarta","LatLong"][j],
  place:key==="raw"?t("Default","Varsayılan"):key==="doha"?t("Full Doha","Tüm Doha profili"):t("Round up + 2","Yukarı yuvarla + 2"),
  type:"contrast",events:periods[0].points[j][key].map((_,k)=>[total,...[0,minutes].map(n=>
   periods.reduce((v,d)=>v+d.points[j][key][k][n],0))])
 })));
 byId("dohaPoints").innerHTML=comparison(points,t("Point","Nokta"),t("Profile","Profil"),"dohaPoints");
 byId("dohaWindow").textContent=minuteLabel(minutes);
 byId("dohaPreview").innerHTML=comparison(rows,t("Period","Dönem"),t("Profile","Profil"),"dohaPreview");
}
function horizonStudies(){
 const {days,events,models}=reportData.ammanWindows;
 const scores=(rows,n)=>rows.map(({counts})=>[n,counts[0],counts[minutes]]);
 byId("ammanLimit").textContent=minuteLabel(minutes);
 byId("ammanPreview").innerHTML=comparison([{label:"Amman / Zarqa",place:"2025–26",type:"contrast",events:scores(events,days)}],
   t("Trial","Deneme"),t("Years","Yıllar"),"ammanPreview");
 const {combined,additional}=reportData.ammanMonth;
 byId("ammanMonth").innerHTML=comparison([combined,additional].flatMap(g=>["base","trial"].map((k,i)=>({
  label:g===combined?t("All dates","Tüm tarihler"):t("New February dates","Şubatta eklenenler"),
  place:i?t("Two points","İki nokta"):t("City","Merkez"),type:"contrast",events:g[k].map(c=>[g.days,c[0],c[minutes]])
 }))),t("Sample","Örneklem"),t("Calculation","Hesap"),"ammanPreview");
 byId("ammanModels").textContent=["catalog","marka","dip","airport","trial"].map((key,i)=>
   t(["City","Marka","Marka (752 m)","Airport (779 m)","Local trial"],
     ["Merkez","Marka","Marka (752 m)","Havalimanı (779 m)","Yerel deneme"])[i]+" "+models[key].counts[minutes]+"/"+days).join(" · ");
 const {controls,secondary,peers}=reportData.ammanWindows;
 const pair=(a,b,n)=>[a,b].map(v=>v.counts[minutes]+"/"+n).join(" → ");
 const lines=controls.map(({id,height,dip,prior,transfer},i)=>{
  const raw=peers.find(v=>v.id===id).raw;
  const name=i?t("Aqaba","Akabe"):t("Irbid","İrbid");
  return "<tr><th>"+name+"</th><td>"+pair(raw,dip,29)+" ("+height+" m)</td><td>"+dip.loss[minutes]+"</td><td>"+pair(prior,transfer,8)+"</td><td>"+transfer.loss[minutes]+"</td></tr>";
 });
 byId("jordanPeers").innerHTML='<div class="scroll"><table><thead><tr>'+[minuteLabel(minutes),t("April · height","Nisan · yükseklik"),t("Lost","Kayıp"),t("January and July · −3 min","Ocak ve temmuz · −3 dk"),t("Lost","Kayıp")].map(v=>"<th>"+v+"</th>").join("")+"</tr></thead><tbody>"+lines.join("")+"</tbody></table></div>";
 byId("aqabaJuly").textContent=pair(secondary.raw,secondary.trial,secondary.days);
 const rows=reportData.moroccoSelective.flatMap(({start,days,profiles})=>profiles.map(({events},i)=>({
   label:start,place:t(["Default","Both horizons","Selective"],["Varsayılan","İki ufuk","Seçici"])[i],
   type:"contrast",events:scores(events,days)
 })));
 byId("moroccoLimit").textContent=minuteLabel(minutes);
 byId("moroccoGuardLimit").textContent=minuteLabel(minutes);
 byId("moroccoGuard").innerHTML=comparison(reportData.moroccoGuard.flatMap(({days,baseline,events},i)=>
  [baseline,events].map((metrics,j)=>({label:t(["40 study locations","4 new locations"],["40 çalışma konumu","4 yeni konum"])[i],
   place:j?t("Local trial","Yerel deneme"):t("Default","Varsayılan"),type:"contrast",events:scores(metrics,days)}))),
  t("Sample","Örneklem"),t("Profile","Profil"),"moroccoGuard");
 const ma=reportData.moroccoCatalog;
 const maSum=k=>ma[0][k].map((_,i)=>({counts:[0,1,2,3].map(n=>ma.reduce((a,r)=>a+r[k][i].counts[n],0))}));
 const maTotal={id:"MA",name:t("All 15 cities","15 şehir"),days:ma.reduce((a,r)=>a+r.days,0),baseline:maSum("baseline"),events:maSum("events")};
 byId("maCatalogLimit").textContent=minuteLabel(minutes);
 byId("maCatalog").innerHTML=comparison([maTotal,...reportData.moroccoCatalog].flatMap(({id,name,days,baseline,events})=>
  [baseline,events].map((metrics,i)=>({label:'<bdi>'+name+'</bdi> · '+id,place:i?t("Catalog trial","Katalog denemesi"):t("Default","Varsayılan"),type:"contrast",events:scores(metrics,days)}))),
  t("City","Şehir"),t("Profile","Profil"),"moroccoGuard");
 byId("moroccoPreview").innerHTML=comparison(rows,t("Fit starts","İlk gün"),t("Profile","Profil"),"moroccoPreview");
}
function moonWorldStudy(){
 const cities={"25W9J":"Cape Town","XPNZV":t("Tokyo","Tokyo"),"7YLHL":"Toronto","JK84T":"Lima","7Z46E":"Berlin","6Y6XR":"Auckland"};
 const asrRows=[2027,2025,2026,2028].flatMap(year=>{
  const sample=reportData.moonAsr.filter(r=>r.year===year);
  return [["local"],["estimated"],["local","estimated"]].map(keys=>{
   const rows=sample.flatMap(r=>keys.map(k=>r[k]));
   const sum=f=>rows.reduce((s,r)=>s+f(r),0);
   const name=keys.length===2?t("All","Tümü"):keys[0]==="local"?t("Local shadow","Yerel gölge"):t("Estimated","Takdir");
   const value=k=>fmt(sum(r=>r[k][minutes]))+" / "+fmt(sum(r=>r.days));
   return "<tr><th scope='row'>"+year+" · "+sample.length+"</th><td>"+name+"</td><td>"+value("baseline")+"</td><td>"+value("trial")+"</td><td>"+fmt(sum(r=>r.changed))+"</td><td>"+fmt(sum(r=>r.loss[0]))+"</td></tr>";
  });
 });
 byId("moonAsrLimit").textContent=minuteLabel(minutes);
 byId("moonAsrTable").innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+[t("Year · sites","Yıl · konum"),t("Asr source","İkindi kaynağı"),"method-2",t("Trial","Deneme"),t("Changed","Değişen"),t("Exact losses","Birebir kayıp")].map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+asrRows.join("")+'</tbody></table></div>';
 const clockScores=hist=>hist.map(h=>[365,h[0]??0,Object.entries(h).reduce((a,[d,n])=>a+(Math.abs(d)<=minutes?n:0),0)]);
 const local=reportData.moonClocks.auckland.verified;
 const rows=reportData.moonWorld.flatMap(({id,method,baseline,profile})=>
   [baseline,profile].map((counts,i)=>({
     label:cities[id]+" · "+method,
     place:i?"method-"+method:t("Default","Varsayılan"),
     type:"contrast",events:id==="6Y6XR"&&method===2?clockScores(i?local.profile:local.baseline):counts.map(c=>[365,c[0],c[minutes]])
   })));
 const clockRows=Object.entries(reportData.moonClocks).flatMap(([city,r])=>
  ["baseline","profile"].flatMap(k=>["raw","verified"].map(mode=>({
   label:(city==="sydney"?t("Sydney","Sidney"):"Auckland")+" · "+r.year+" · "+(k==="baseline"?t("Default","Varsayılan"):"method-2"),
   place:mode==="raw"?t("Raw","Ham"):t("Local","Yerel"),type:"contrast",events:clockScores(r[mode][k])
  }))));
 byId("moonClockTable").innerHTML=comparison(clockRows,t("Sample","Örneklem"),t("Reference","Referans"),"moonWorldTable");
 const titles={tonga:"Nuku‘alofa",apia:"Apia",waitangi:"Waitangi",wellington:"Wellington"};
 const modes={raw:t("Printed","Basılı"),local:t("Local time","Yerel saat"),physical:"DE421"};
 byId("moonDateRows").innerHTML=comparison(reportData.moonDateLine.flatMap(r=>
  Object.entries(modes).filter(([mode])=>mode!=="raw"||r.year===2026).map(([mode,place])=>({
   label:titles[r.file]+" · "+r.year,place,type:"contrast",events:r[mode].map(c=>[365,c[0],c[minutes]])
  }))),t("City · year","Şehir · yıl"),t("Reference","Referans"),"moonWorldTable");
 byId("moonDateLinks").innerHTML=reportData.moonDateLine.map(r=>'<a href="'+r.url+'">'+titles[r.file]+'</a>').join(" · ");
 const {sites,steps}=reportData.moonBoundary;
 const names={"2HJSG":"Newcastle upon Tyne","B9XR4":"Derry","6HGZV":"Hamilton","4Z6EW":"Edinburgh"};
 const pairs=sites.filter(r=>!r.synthetic).sort((a,b)=>a.year-b.year).flatMap(r=>
  [r.baseline,r.profile].map((counts,i)=>({
    label:names[r.id]+" · "+r.year,place:i?"method-2":t("Default","Varsayılan"),
    type:"contrast",events:counts.map(c=>[r.days,c[0],c[minutes]])
  })));
 byId("moonCityCheck").innerHTML=comparison(pairs,t("City · year","Şehir · yıl"),t("Profile","Profil"),"moonWorldTable");
 byId("moonStepLimit").textContent=minuteLabel(minutes);
 byId("moonStep").innerHTML='<div class="scroll"><table><thead><tr>'+[t("Year","Yıl"),t("Latitude","Enlem"),...eventLabels()].map(label=>"<th>"+label+"</th>").join("")+"</tr></thead><tbody>"+
  steps.slice().sort((a,b)=>a.year-b.year).map(step=>"<tr><th>"+step.year+"</th><td>"+(step.from==="at55"?"55° → 55.01°":"54.989692° → 55°")+"</td>"+step.events.map(e=>"<td>"+e.outside[minutes-1]+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
 byId("moonWorldLimit").textContent=minuteLabel(minutes);
 byId("moonWorldTable").innerHTML=comparison(rows,t("City · option","Şehir · seçenek"),t("Profile","Profil"),"moonWorldTable");
}
function tables(){
 moonWorldStudy();
 horizonStudies();
 dohaStudy();
 firstNoon();
 malaysiaCatalogStudy();
 calendarChecks();
 kingstonClocks();
 const tn=reportData.tunis;
 byId("tnSites").innerHTML=comparison([[tn.official,"INM"],[tn.catalog,t("Catalog","Katalog")]].flatMap(([d,label])=>[
   {label,events:d.base,place:t("No margins","Paysız")},
   {label,events:d.current,place:t("Local default","Yerel varsayılan")}
 ]),t("Coordinates","Koordinatlar"),t("Calculation","Hesap"),t("Tunisia","Tunus"));
 regionalStudy();
 const index=tr?1:0;
 const method=t("Method","Yöntem"),sample=t("Sample","Örneklem");
 stageSummary();
 byId("regionWindow").textContent=minuteLabel(minutes);
 const detail=profiles.find(d=>d.id===active);
 if(detail){methodBreakdown(detail);differenceNote(detail);}
 const visible=profiles.map(d=>scored(d,reportData.tolerance.methods[d.id])).filter(matches);
 limits(detail?[detail]:visible,index);
 if(minutes!==1)byId("boundPanel").hidden=true;
 byId("methodCount").textContent=visible.length+" / "+profiles.length;
 byId("methodTable").innerHTML=comparison(visible.map(d=>({...d,
  label:'<a href="#method-'+d.id+'">'+d.names[index]+' →</a><small>'+kinds()[d.type]+'</small>',
  place:d.locations[index]+'<small>'+fmt(d.days)+t(" location-days"," konum-gün")+' · '+d.start.slice(0,4)+(d.start.slice(0,4)===d.end.slice(0,4)?"":"–"+d.end.slice(0,4))+'</small>'})),method,sample,"overview");
 const refreshed=clockVersion!=="archive";
 byId("clockVersion").value=clockVersion;
 byId("hourScope").textContent=clockVersion==="verified"?t("Reviewed clocks · 365 days remain in Altai.","Saat kontrolünden sonra Altay’da 365 gün kaldı."):refreshed?t("Updated sample · 4,504 city-days at 14 sites.","Güncellenmiş örneklem · 14 konumda 4.504 şehir-günü."):t("Original archive · 5,601 city-days at 19 sites.","İlk arşiv · 19 konumda 5.601 şehir-günü.");
 byId("annualTable").innerHTML=comparison(reportData.annualClocks.sites.map(r=>({
  label:'<a href="'+r.url+'">'+r.name+'</a><small>'+r.num+'</small>',
  place:fmt(((r.revisions[60]||0)+(r.revisions[-60]||0))/6),
  events:(clockVersion==="verified"?reviewedById.get(r.id)?.verified??r.current:r[clockVersion]).map(row=>[row[0],row[1],row[minutes+1]])
 })),t("Diyanet district","Diyanet konumu"),t("Days revised","Değişen gün"),"Diyanet");
 byId("regionTable").innerHTML=comparison(areas.map(d=>scored(d,versionRows(d.code,["TR","US"].includes(d.code)?"country":"regions"))).filter(matches).map(d=>({...d,label:regionLabels()[d.code],place:locations(d)})),
 t("Region","Bölge"),t("Sample / catalog","Örnek / katalog"),"Diyanet");
 const titles={doha:t("Doha · development","Doha · geliştirme"),dohaControl:t("Doha · separate month","Doha · ayrı ay"),iftar:t("Singapore · fasting dates","Singapur · oruç günleri dahil"),iftarControl:t("Singapore · 2024 control","Singapur · 2024 kontrolü"),singapore:t("Singapore · round up","Singapur · yukarı yuvarla"),jakim:t("JAKIM · 12 zones","JAKIM · 12 bölge"),
 london:t("London","Londra"),sydney:t("Sydney","Sidney"),polar:t("21 polar sites","21 kutup konumu")};
 byId("previewTable").innerHTML=comparison(previews.filter(d=>previewOwner(d.id)===active).filter(matches).map(d=>({...d,
   label:'<a href="'+methodLink(d.id.startsWith("doha")?"qatar":d.id.startsWith("iftar")?"singapore":["london","sydney","polar"].includes(d.id)?"moonsighting":d.id)+'">'+titles[d.id]+'</a>',
   place:(["london","sydney","polar"].includes(d.id)?"Moonsighting 2 · ":"")+fmt(d.days)+t(" location-days"," konum-gün")})),t("Trial","Deneme"),sample,"Profiles");
 const zoneScores=key=>zoneRows.map(d=>{
  const sample=reportData.jakimReplay.find(r=>r.year===2026&&r.zone===d.id);
  return scored(d,sample[key].map(c=>[sample.days,...c]));
 }).filter(d=>!byId("zoneBelow").checked||d.events.some(e=>!qualifies(e)));
 byId("zoneLimit").textContent=minuteLabel(minutes);
 byId("zoneCities").innerHTML=comparison(zoneScores("city")
   .map(d=>({...d,label:d.id,place:d.city})),t("Zone","Bölge"),t("City point","Şehir noktası"),"JAKIM · "+t("City","Şehir"));
 byId("zoneTable").innerHTML=comparison(zoneScores("area").map(d=>({...d,label:d.id,place:d.id.startsWith("KTN")?"Kelantan 17°":"18°"})),t("Zone","Bölge"),t("Isha","Yatsı"),"JAKIM");
 countryTable();
 placeTable();
}
function asrEpochPanel(){
 const {rows,totals,days}=reportData.asrEpochs;
 const title=t("Asr in 2027 · Why two calculators differ","2027 ikindisi · İki hesap neden farklı?");
 const headers=t(["Method","AzanAir vs Sun","AzanAir vs API","Noon vs API","Date replay vs API","Date replay vs Sun"],
 ["Yöntem","AzanAir ve Güneş","AzanAir ve API","Öğle ve API","Tarih denemesi ve API","Tarih denemesi ve Güneş"]);
 const row=(name,r,n)=>'<tr><th scope="row">'+name+'</th>'+["physical","point","noon","dated","datedPhysical"].map(k=>'<td>'+fmt(r[k].within)+' / '+fmt(n)+'</td>').join("")+'</tr>';
 return '<details id="asrEpochStudy"><summary>'+title+'</summary><p>'+
 t("We tested one point per method for 365 days. Every count uses ±1 minute. The API is AlAdhan. The solar check uses PyEphem at local solar transit and the afternoon shadow crossing, with the rounding and margins of the calculation being checked. Diyanet marks all 365 estimates as experimental. Moonsighting is outside this sample. These software tests do not count toward calendar scores.",
 "Her yöntemde bir noktayı 365 gün boyunca ±1 dakika ile sınadık. API, AlAdhan’ı gösterir. Güneş kontrolünde PyEphem ile yerel güneş öğlesini ve ikindi gölge eşiğini hesapladık. Her hesap için kendi yuvarlama ve ihtiyat kuralını kullandık. Diyanet profilindeki 365 sonuç deneysel tahmindir. Moonsighting bu örneklemde yok. Yazılım karşılaştırmaları takvim puanına katılmıyor.")+
 '</p><p>'+t("We changed only the instant used to calculate the noon shadow in two replays. The first uses local solar noon. Applying the published PHP date conversion to the archived 09:01:01 timestamp samples the next day instead. This second replay matches the API exactly 6,362 times but misses the solar check by over a minute 1,418 times. The archive cannot establish which code or input time ran on the server.",
 "İki denemede yalnız öğle gölgesinin hesaplandığı anı değiştirdik. İlkinde yerel güneş öğlesini kullandık. İkincisinde yayımlanan PHP tarih dönüşümünü arşivdeki 09.01.01 saatine uygulayınca gölge ertesi günün güneş konumuna göre hesaplandı. Bu deneme API ile 6.362 kez birebir eşleşti, ancak 1.418 kez Güneş kontrolünden bir dakikadan fazla saptı. Arşiv sunucunun hangi kod ve giriş saatini kullandığını göstermiyor.")+
 '</p><div class="scroll" tabindex="0" role="region" aria-label="'+title+'"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
 rows.map(r=>row('<a href="#method-'+r.method+'">'+profiles.find(p=>p.id===r.method).names[tr?1:0]+'</a>',r,days)).join("")+
 '</tbody><tfoot>'+row(t("Total","Toplam"),totals,days*rows.length)+'</tfoot></table></div><p>'+
 '<a href="https://1x.ax/islamic-network/libraries/prayer-times">Islamic Network · 8e1bff8</a> · <a href="https://aa.usno.navy.mil/faq/sun_approx">USNO</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/asr-epochs.json">JSON</a></p></details>';
}
function researchPage(){
 const placeOpen=byId("allPlaces")?.open??(location.hash==="#locations");
 const open=byId("allCountries")?.open,zoneOpen=byId("allZones")?.open;
 main.innerHTML=heading(t("Research · Calendar comparisons","Araştırma · Takvim karşılaştırmaları"),
  t("Prayer times across 22 methods","22 yöntemde namaz vakitleri"),
  t("Compare each event with the reference calendar. The milestones are 90%, 95% and 99%. A wider time window changes the score, not the calculation.",
  "Her vakti referans takvimle karşılaştırıyoruz. Ara hedefler %90 ve %95, son hedef %99. Toleransı genişletmek yalnızca uyum oranını değiştirir."))+
  '<div class="research-switch"><a id="overviewLink" data-detail href="#overview">← '+t("All methods","Tüm yöntemler")+'</a><label>'+t("Method","Yöntem")+' <select id="methodPicker"><option value="">'+t("All 22 methods","22 yöntemin tamamı")+'</option>'+
  profiles.map(d=>'<option value="'+d.id+'">'+d.names[tr?1:0]+'</option>').join("")+'</select></label>'+
  '<label>'+t("Tolerance","Tolerans")+' <select id="tolerance">'+[1,2,3].map(n=>'<option value="'+n+'" '+(n===minutes?"selected":"")+'>'+minuteLabel(n)+'</option>').join("")+'</select></label>'+
  '<a href="calendar/review/tolerance.csv" download>'+t("Original archive · all tolerances · CSV","İlk arşiv · tüm toleranslar · CSV")+'</a></div>'+
  '<div data-overview class="research-metrics" id="milestones"></div><p data-overview class="metric-note"><span id="targetSummary"></span> '+
  '<a href="calendar/review/goal-matrix.csv" download>'+t("All 132 pairs · ±3 min · CSV","132 çiftin tamamı · ±3 dk · CSV")+'</a></p>'+
  '<details data-overview class="panel" id="routes67"><summary>'+t("Does using the catalog ID change the result?","Katalog kimliği sonucu değiştiriyor mu?")+'</summary><p>'+
  t("Across 27,812 location-days, 103 of 128 samples already had a matching ID, point and time zone. Applying local rules there puts Qatar Maghrib and Isha, Moonsighting Dhuhr and Maghrib and Morocco sunrise above 99% within three minutes. For the local GPS column we kept the 103 IDs and supplied country codes and the local profile for the other 25 sites. Without moving any point this resolves 88 Isha differences in KTN01 and 115 in KTN02 at ±3 minutes. Of those 203, 189 now match exactly and 14 differ by one minute. Four Gafsa times now match exactly at the INM coordinates, bringing the local total to 116/132. The first row covers all 22 methods. Below it are only events whose predictions changed.",
  "27.812 konum-günde 128 örneklemin 103’ünde kimlik, nokta ve saat dilimi katalogla eşleşti. Bu noktalarda yerel kurallarla Katar’da akşam ve yatsı, Moonsighting’de öğle ve akşam, Fas’ta güneş üç dakika içinde %99’u geçti. Diğer 25 noktada ülke kodu ve yerel GPS profiliyle Kelantan’da 203 yatsı ±3 dakikaya girdi. Kafsa’da dört vakit daha birebir eşleşti. Toplam 116/132 oldu. İlk satır 22 yöntemi kapsıyor. Altında yalnızca saati değişen vakitler var.")+
  (tr?" Yerel GPS sütununda 103 kimliği koruduk. Diğer 25 noktaya ülke kodu ekleyip yerel profili seçtik. Koordinatlar değişmeden ±3 dakika dışında kalan KTN01’deki 88 ve KTN02’deki 115 yatsının 189’u birebir eşleşti, 14’ü bir dakika farklı.":"")+
  '</p><div id="routeRows"></div><p>' +t("The last two columns move Gafsa and KTN01 to catalog points 26TG9 and PLL9H. Moving KTN01 alone loses 191 matches within one minute. This mapped run adds three passes in Tunisia. The separate INM trial also reaches them at the original point. Six incompatible pairs and three missing pairs never count as passes.",
  "Son iki sütunda Kafsa ve KTN01 için 26TG9 ve PLL9H noktalarını denedik. Yalnızca KTN01 noktasını taşımak 191 vakti bir dakika sınırının dışına çıkarıyor. Bu eşleştirmede Tunus’ta üç ek başarı var. Ayrı INM denemesi de özgün noktada aynı eşiğe ulaşıyor. Uyumsuz altı çift ve verisi eksik üç çift başarı sayılmadı.")+
  '</p><a href="calendar/review/routes67.csv">CSV</a> · <a href="calendar/review/routes67.json">JSON</a></details>'+
  '<details data-overview class="panel" id="marl148"><summary>'+t("When does Marl-Hamm diverge from Diyanet?","Marl-Hamm’da Diyanet ile fark ne zaman oluşuyor?")+'</summary><p>'+
  t("At ±3 minutes, Fajr was 4–6 minutes late every day from 22 April to 24 August 2027. On 105 of those 125 days Isha was 4–5 minutes early. A single time zone adjustment cannot explain opposite shifts. All 83,220 times at the other 38 German sites were within three minutes.",
    "±3 dakikada, 22 Nisan–24 Ağustos 2027 arasında her gün imsak 4–6 dakika geç çıktı. Bu 125 günün 105’inde yatsı 4–5 dakika erkendi. Tek bir saat dilimi değişikliği zıt yönlü farkları açıklamıyor. Almanya’daki diğer 38 konumun 83.220 vakti de üç dakika içinde kaldı.")+
  '</p><p>'+t("Outside the selected tolerance, the first three counts are days in Marl-Hamm. The last two count individual times.","Seçilen toleransın dışında kalanları gösteriyoruz. İlk üç sayı Marl-Hamm’daki günleri, son iki sayı vakitleri sayıyor.")+
  '</p><div id="marl148Rows"></div><a href="https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times">Diyanet 10200</a> · <a href="#marl80">U3YA6</a> · <a href="calendar/review/marl148.json">JSON</a></details>'+
  '<details data-overview class="panel" id="routes147"><summary>'+t("Does every measured site reach 99%?","Ölçülen her konum %99’a ulaşıyor mu?")+'</summary><p>'+
  t("Each cell counts sites meeting the target out of sites measured for that event. A dash means no comparable reference. We kept the same local ID or GPS inputs. Small samples and full years each count as one site.",
    "Her hücrede hedefe ulaşan konum sayısı ve o vakitte ölçülen konum sayısı var. Çizgi, karşılaştırılabilir kaynak olmadığını gösteriyor. Aynı yerel kimlik veya GPS girdilerini kullandık. Kısa örneklem de tam yıl da bir konum sayılıyor.")+
  '</p><div id="routes147Totals"></div><p>'+
  t("At ±3 minutes, 116 pairs pass when days are pooled and 114 pass at every measured site. The difference is Marl-Hamm Fajr and Isha. This Diyanet sample covers 10 sites in Türkiye and 39 in Germany.",
    "±3 dakikada günler birleştirilince 116 çift, ölçülen her konum ayrı değerlendirildiğinde 114 çift hedefi geçiyor. Fark Marl-Hamm imsak ve yatsıdan geliyor. Bu Diyanet örneği Türkiye’de 10, Almanya’da 39 konumu kapsıyor.")+
  ' <a href="#marl80">Marl-Hamm · U3YA6</a></p><div id="routes147Rows"></div><a href="calendar/review/routes147.csv">CSV</a> · <a href="calendar/review/routes147.json">JSON</a></details>'+
  openPairs()+sampleScope()+
  '<section data-detail class="panel" id="samplePanel"><div class="heading"><h2>'+t("Calendar comparison","Takvim karşılaştırması")+'</h2><a id="reportSource">'+t("Method and sources →","Yöntem ve kaynaklar →")+'</a></div><p id="sampleInfo"></p><div id="outline"></div><div id="methodBreakdown"></div><p id="nextHint"></p><details id="targetAudit" hidden><summary></summary><div id="targetAuditBody"></div></details>'+
  '<div id="differenceNote"><h3 id="differenceTitle"></h3><p id="differenceText"></p><p id="differenceCaution">'+t("A difference alone cannot tell us why a time was chosen. We only attribute it to local congregation needs when the publisher documents that decision. Check the linked calendar for prayer starts and the mosque for congregation times.","Farkın nedeni yalnızca saatlere bakarak belirlenemez. Cemaatin ihtiyacını ancak takvimi yayımlayan kurum bunu açıkça belirtiyorsa gerekçe olarak gösteriyoruz. Vakit başlangıcı için bağlantıdaki takvimi, cemaatle kılınacak saat için caminin duyurusunu kontrol edin.")+'</p><p id="missingClocks"></p><div id="differenceRows"></div><p id="differenceKey">'+
  t("The comparison above keeps a fixed ±1 minute window. Negative values mean AzanAir is earlier. Dates mark the first and last occurrence, with possible gaps.",
    "Bu fark tablosunun sınırı her zaman ±1 dakikadır. Eksi değer AzanAir’in daha erken olduğunu gösterir. İlk ve son tarih arasındaki her gün fark olmayabilir.")+
  '</p><details id="worldClockNote"><summary>'+t("Worldwide · effect of clock corrections at ±1 minute","Dünya geneli · saat düzeltmelerinin ±1 dakikadaki etkisi")+'</summary><p>'+
  t("This separate comparison covers 750 sites. We updated 17 source calendars and converted verified clock differences on 4,253 days at 13 sites. The final column also uses district 33439 for Əsgəran. We kept every observation. The Türkiye and Germany sample above needed no clock conversion.",
    "Bu ayrı karşılaştırma 750 konumu kapsıyor. 17 kaynak takvimi yeniledik ve 13 konumda 4.253 gün için doğrulanmış saat farklarını yerel saate çevirdik. Son sütunda ayrıca Əsgəran için 33439 kullanıldı. Tüm ölçümler korundu. Yukarıdaki Türkiye ve Almanya örnekleminde saat dönüşümü gerekmedi.")+
  '</p><div id="worldClockRows"></div><p><a href="calendar/review/annual-clock-refresh.json">'+t("Revisions","Takvim güncellemeleri")+'</a> · <a href="calendar/review/verified-clocks.json">'+t("Verified conversions","Doğrulanan dönüşümler")+'</a></p></details>'+
  '<p id="differenceSources"></p><p class="metric-note">'+t("If you are unsure, check the current timetable published by your local authority.","Emin değilseniz yerel yetkili kurumun güncel takvimini kontrol edin.")+'</p></div></section>'+
  '<div data-overview>'+
  '<div class="report-controls"><label>'+t("Show","Göster")+' <select id="clockFilter">'+[t("All six clocks","Altı vakit"),...eventLabels()].map((v,i)=>'<option value="'+(i-1)+'" '+(selected===i-1?"selected":"")+'>'+v+'</option>').join("")+'</select></label>'+
  '<label><input id="belowTarget" type="checkbox" '+(below?"checked":"")+'> '+t("Only rows below 99%","Yalnız %99 altında kalan satırlar")+'</label>'+
  '<div class="report-key"><span class="hit">'+t("≥ 99%","≥ %99")+'</span><span class="shortfall">'+t("Below 99%","%99 altı")+'</span><span>— '+t("No data","Veri yok")+'</span></div></div>'+
  '<section id="methods" class="panel"><div class="heading"><h2>'+t("Compare methods","Yöntemleri karşılaştır")+'</h2><b id="methodCount"></b></div><p>'+
  t("Results use the default profile at the named points. The total weights each clock equally. A missing clock cannot pass. Sample periods and sources vary. Bahrain uses different rules and is shown in grey for context.",
  "Belirtilen noktalarda varsayılan profili ölçtük. Toplamda her ölçüm eşit ağırlıkta. Eksik vakti başarılı saymadık. Dönemler ve kaynaklar farklı. Başka kuralları izleyen Bahreyn’i bilgi için gri gösterdik.")+
  '</p><details><summary>'+t("How we handle time zones","Saat dilimi farklarını nasıl değerlendiriyoruz?")+'</summary><p>'+
  t("Only independently verified display differences are converted to local time. We retain all dates and score the remaining error. See the 13 Diyanet locations and raw scores below. For the other 21 methods, no shared offset appeared on 9,899 days tested in 15-minute steps. Another 28 days had fewer than three readings. We made no conversions there.",
  "Yalnız bağımsız kaynaklarla doğruladığımız saat farklarında referansı yerel saate çeviriyoruz. Tüm günleri koruyor ve kalan farkları puanlıyoruz. Diyanet bölümünde 13 konumu ve ham sonuçları görebilirsiniz. Diğer 21 yöntemde 9.899 konum-gününü 15 dakikanın katları için taradık. Aynı yönde üç vakitte ortak kayma bulamadık. 28 günde üçten az vakit vardı. Bu yöntemlerde dönüşüm yapmadık.")+
  ' <a href="calendar/review/other-clocks.json">JSON</a></p></details>'+
  '<div id="methodTable"></div><p><a href="'+urlFor("accuracy.html")+'#calendars">'+t("Exact matches and deviations by method →","Yöntemlere göre birebir eşleşmeler ve sapmalar →")+'</a></p>'+
  '<details id="boundPanel"><summary>'+t("Where the same rules cannot reach 99%","Aynı kurallarla %99’a ulaşılamayan vakitler")+' · <span id="boundsCount"></span></summary><p>'+
  t("At the same point with the same angles, margins and rounding, we checked each clock with PyEphem. Verified means the model and this independent calculation agree within a minute. If the rounded independent result and the printed time differ by more than two minutes, no time can be within a minute of both. The upper bound assumes every other observation matches, even those we could not verify. A different local convention can change the bound.",
  "Aynı konum, açı, ihtiyat payı ve yuvarlama kurallarıyla PyEphem üzerinden kontrol yaptık. Doğrulanan sütunu model ile bağımsız hesap arasında en fazla bir dakika olan ölçümleri gösterir. Yuvarlanmış bağımsız sonuç ile basılı vakit iki dakikadan fazla ayrıldığında ikisine birden bir dakika yakın olmak imkânsızdır. Üst sınır, doğrulayamadıklarımız dahil diğer tüm vakitlerin eşleştiğini varsayar. Farklı bir yerel kural bu sınırı değiştirebilir.")+
  ' <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/bounds.csv">CSV</a></p><div id="limitTable"></div></details>'+asrEpochPanel()+'</section></div><p data-detail class="metric-note">'+t("Location tables follow your tolerance. Trials use ±1 minute unless otherwise indicated.","Konum tablosu seçilen toleransı izler. Denemelerde aksi belirtilmedikçe tolerans ±1 dakikadır.")+'</p>'+
  '<section data-detail class="panel" id="locations"><details id="allPlaces" '+(placeOpen?"open":"")+'><summary>'+t("Explore by location","Konuma göre incele")+' · <span id="placeCount"></span> · <span id="placeWindow"></span></summary>'+
  '<div class="report-controls">'+
  '<input type="search" id="placeSearch" aria-label="'+t("Location","Konum")+'" placeholder="'+t("Place or country code","Konum veya ülke kodu")+'"></div>'+
  '<p id="hourNote">'+t("The one-hour marker counts days when all six differences were 59–61 minutes in the same direction. This pattern alone cannot identify the cause.",
  "Bir saat işareti, altı vaktin de aynı yönde 59–61 dakika saptığı günleri sayar. Bu bulgu tek başına nedeni göstermez.")+' <span id="hourScope"></span></p><div id="placeTable"></div></details></section>'+
  '<section id="regions" class="panel"><h2>Diyanet · 2027 · <span id="regionWindow"></span></h2><p>'+
  t("The automatic profile above covers Türkiye and Germany. The wider study compares 750 locations across 204 countries and territories. Türkiye is included in Asia and Russia in Europe. The Americas include North and South America. The world total counts every observation once.",
  "Yukarıdaki otomatik seçim Türkiye ve Almanya’yı kapsıyor. Geniş çalışmada 204 ülke ve bölgede 750 konumu karşılaştırdık. Türkiye Asya’ya, Rusya Avrupa’ya dahil. Amerika, Kuzey ve Güney Amerika’yı birlikte gösteriyor. Dünya toplamında her ölçüm bir kez sayıldı.")+
  '</p><div class="report-controls"><label>'+t("Calendar source","Takvim kaynağı")+' <select id="clockVersion"><option value="verified">'+t("Reviewed local clocks","Doğrulanmış yerel saatler")+'</option><option value="current">'+t("Raw · 17 refreshed","Ham · 17 dosya yenilendi")+'</option><option value="archive">'+t("Original archive","İlk arşiv")+'</option></select></label>'+
  '<a href="calendar/review/annual-clock-refresh.csv" download>'+t("Both versions · CSV","İki sürüm · CSV")+'</a></div>'+
  '<p>'+t("We checked 17 annual Diyanet exports on 28 December 2026. Five differed from the archive. Both raw views keep the historical district link for Əsgəran. The selector updates region, country and location results without changing a single calculated time.",
  "28 Aralık 2026’da Diyanet’in 17 yıllık takvim dosyasını kontrol ettik. Beşi ilk arşivden farklıydı. İki ham görünümde de Əsgəran için eski ilçe bağlantısını koruduk. Seçim bölge, ülke ve konum sonuçlarını günceller. Hesaplanan saatler aynıdır.")+'</p>'+
  '<p>'+t("The default view converts only the reference clocks on 4,253 location-days across 13 locations. We retain all 273,587 location-days and score every remaining difference. Select raw to see the printed times without conversion.",
  "Varsayılan görünümde 13 konumda 4.253 gün için yalnız referans saatini yerel saate çevirdik. 273.587 konum-gününün tamamı hesapta. Dönüşümden sonra kalan her farkı sayıyoruz. Basılı saatleri doğrudan karşılaştırmak için ham görünümü seçin.")+'</p>'+
  '<details id="verifiedStudy"><summary>'+t("Clock decisions and sources","Saat kararları ve kaynaklar")+'</summary><p>'+
  t("For each listed period the reference noon differs from independent solar transit plus five minutes by one hour within one minute. We checked both horizon events and IANA offsets. The sign below is the change applied to the reference. In Gagra and Gali the printed schedule fits Georgia’s UTC+4. Local clocks use UTC+3. Comparing the same instants gave 4,070 exact matches and all 4,380 within one minute. This does not establish an error by the publisher. Altai remains unresolved.",
  "Listelenen dönemlerde referans öğlesi, bağımsız güneş öğlesine beş dakika eklendiğinde 59–61 dakika farklıydı. Güneş doğuşu, akşam ve IANA saatlerini de kontrol ettik. İşaret referansa uygulanan değişimi gösteriyor. Gagra ve Gali’de basılı takvim Gürcistan’ın UTC+4 saatine uyuyor. Yerel kullanım UTC+3. Aynı anları karşılaştırdığımızda 4.380 vaktin 4.070’i birebir, tamamı bir dakika içinde kaldı. Bu sonuç yayıncının hata yaptığını göstermiyor. Altay için belirsizlik sürüyor.")+
  ' <a href="https://data.iana.org/time-zones/tzdb/zone1970.tab">IANA</a> · <a href="https://www.iana.org/time-zones/releases/2026f">2026f</a> · <a href="https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf">Georgia</a> · <a href="https://time.is/Gagra">Gagra</a> · <a href="https://time.is/Gali">Gali</a> · <a href="https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html">Altai</a></p><h4>'+t("Effect of the reference clock","Referans saatinin etkisi")+' · <span id="clockImpactWindow"></span></h4><div id="clockImpact"></div><div id="verifiedSites"></div><p><a href="calendar/review/verified-clocks.csv">CSV</a> · <a href="calendar/review/verified-clocks.json">JSON</a></p></details>'+
  '<details id="altaiStudy"><summary>'+t("Altai · printed time and civil time","Altay · takvim saati ve yerel saat")+' · <span id="altaiWindow"></span></summary><p>'+
  t("The 2026 airfield supplement lists UTC+7. All 1,460 UTC readings for civil twilight, sunrise and sunset agreed with PyEphem within a minute at the airport. This tests the solar calculation, but cannot resolve civil time in the city. The winter flight schedule uses Ulaanbaatar time. In the December 2026 passenger schedules, Altai shows the same clocks while Khovd shows one hour earlier.",
  "2026 havacılık ekinde UTC+7 yazıyor. Havalimanında doğuş, batış ve iki sivil alacakaranlık için 1.460 UTC kaydının tamamı PyEphem ile bir dakika içinde uyuştu. Bu kontrol şehirde hangi saatin kullanıldığını belirlemiyor. Kış uçuş tarifesi Ulan Batur saatini kullanıyor. Aralık 2026 yolcu tarifelerinde Altay aynı saati, Hovd ise bir saat öncesini gösteriyor.")+
  ' <a href="https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html">ZMAT §3.2</a> · <a href="https://ais.mn/files/aip/eAIP/valid/html/eAIP/ZM-GEN-2.1-mn-MN.html">GEN 2.1 §2</a> · <a href="https://ais.mn/files/aip/eAIP/valid/graphics/ID_3764747.gif">'+t("Aviation map","Havacılık haritası")+'</a> · <a href="https://atfm.ncac.mn/wp-content/uploads/2026/12/2026-2027-W-%D3%A9%D3%A9%D1%80%D1%87%D0%BB%D3%A9%D0%BB%D1%82_5-%D0%BE%D1%80%D0%BE%D0%BD-%D0%BD%D1%83%D1%82%D0%B0%D0%B3.pdf#page=1">ATFM</a> · <a href="https://flyteam.jp/en/airline_route/ubn_lti/flight_schedule">OM41</a> · <a href="https://flyteam.jp/en/airline_route/lti_ubn/flight_schedule">OM42</a> · <a href="https://flyteam.jp/en/airline_route/ubn_hvd/flight_schedule">OM31</a> · <a href="https://flyteam.jp/en/airline_route/hvd_ubn/flight_schedule">OM32</a></p><p>'+
  t("The regional government portal lists UTC+7, but also repeats it in an unrelated field. We checked 31 Mongolian calendars using longitude, published noon and the midpoint of sunrise and sunset. For Altai, only UTC+7 agreed with both measures on all 365 days. This identifies the likely clock of the table. The legal time in 2027 remains uncertain.",
    "Hükümetin bölgesel portalında UTC+7 yazıyor, ancak aynı değer ilgisiz bir alanda da tekrarlanıyor. Moğolistan’daki 31 takvimi boylam, basılı öğle ve doğuş ile batışın orta noktası üzerinden kontrol ettik. Altay’da 365 gün boyunca iki ölçüyle de yalnızca UTC+7 uyuştu. Bu sonuç takvimdeki saati açıklıyor. 2027 için yasal saat hâlâ belirsiz.")+
  ' <a href="https://huduu.mn/gobi-altai">Huduu</a> · <a href="https://aa.usno.navy.mil/faq/eqtime">USNO</a> · <a href="calendar/review/mongolia-offsets.json">JSON</a></p><p>'+
  t("A location check independent of the time zone compares June and December day lengths. The difference is 423.81 minutes in the calendar, 423.90 at the provincial capital and 396.90 at the southern district seat. Allowing two minutes after accounting for the 14-minute total margin gives 365/365 days at the capital and 39/365 in the south. This supports the city identity. Civil time remains a separate question.",
  "Saat diliminden bağımsız konum kontrolünde haziran ve aralık gün uzunlukları arasındaki fark takvimde 423,81 dakika, il merkezinde 423,90 ve güneydeki ilçe merkezinde 396,90 dakika. Toplam 14 dakikalık payı hesaba katınca ±2 dakikada il merkezi 365/365, güneydeki ilçe 39/365 gün eşleşiyor. Bu sonuç şehir eşleşmesini destekliyor. Yerel saat sorusu ayrı kalıyor.")+
  ' <a href="https://legalinfo.mn/mn/detail?lawId=17140840711681">Legalinfo · 19</a> · <a href="https://govi-altai.gazar.gov.mn/?p=2490">Govi-Altai</a> · <a href="calendar/review/altai-seat.json">JSON</a></p><p>'+
  t("Only the last column assumes the 2027 Altai timetable prints UTC+7. All 2,190 calculated instants remain identical in UTC. We still count all 365 days in the reviewed score using UTC+8. The scenario is separate from the calendar selector and does not change the catalog.",
  "Yalnız son sütun 2027 Altay takviminin UTC+7 kullandığını varsayıyor. Hesaplanan 2.190 anın tamamı UTC olarak aynı. Mevcut puanda UTC+8 ile 365 günün tümünü sayıyoruz. Bu deneme takvim seçicisinden bağımsızdır ve kataloğu değiştirmez.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15521/prayer-time-for-altay-govi-altay">Diyanet 15521</a> · <a href="https://data.iana.org/time-zones/tzdb/asia">IANA</a> · <a href="calendar/review/altai-utc.json">UTC JSON</a> · <a href="calendar/review/altai-reference.json">2027 JSON</a></p><div id="altaiTable"></div></details>'+
  '<p>'+t("The reviewed view and the full-year comparison use Əsgəran’s own calendar (33439). Older experiments retain their stated archive.",
   "İncelenmiş görünüm ve tam yıl karşılaştırması Əsgəran’ın kendi takvimini (33439) kullanıyor. Önceki deneyler kendi arşivlerini koruyor.")+'</p>'+
  '<details id="districtPairStudy"><summary>'+t("Əsgəran and Xankəndi · two annual calendars","Əsgəran ve Xankəndi · iki ayrı yıllık takvim")+'</summary><p>'+
  t("The 2027 export for Xankəndi (11620) reproduces all 2,190 archived readings. The separate Əsgəran export (33439) differs on 843 readings. Both columns use the same calculation at the saved Əsgəran point (64C6Y). Only the reference calendar changes.",
   "Xankəndi (11620) için indirilen 2027 dosyası arşivdeki 2.190 vaktin tamamını doğruladı. Əsgəran (33439) dosyasında 843 vakit farklı. İki sütunda da kayıtlı Əsgəran noktasında (64C6Y) aynı hesap kullanıldı. Yalnızca karşılaştırılan takvim değişti.")+
  '</p><div id="districtPairRows"></div><p><a href="https://namazvakitleri.diyanet.gov.tr/tr-TR/33439/askeran-icin-namaz-vakti">Əsgəran · 33439</a> · <a href="https://namazvakitleri.diyanet.gov.tr/tr-TR/11620/xankandi-icin-namaz-vakti">Xankəndi · 11620</a> · <a href="calendar/review/district-coverage.json">JSON</a></p></details>'+
  '<details id="geometryStudy"><summary>'+t("Asia and Oceania · can noon explain the twilight differences?","Asya ve Okyanusya · öğle saati alacakaranlık farklarını açıklıyor mu?")+'</summary><p>'+
  t("2027 diagnostic only. We used 31 published Dhuhr times in January or December to estimate a constant time shift at fixed latitude. We removed those 31 readings from the Dhuhr score. All 365 dates remain for each other event. Altai’s nearly one-hour discrepancy exceeds the two-minute limit. It remains unresolved and receives no credit.",
   "2027 için tanı deneyi. Enlemi sabit tutup ocak veya aralık ayındaki 31 öğle vaktinden sabit bir zaman farkı tahmin ettik. Öğle hesabında bu 31 günü çıkardık. Diğer her vakitte 365 günü koruduk. Altay’daki yaklaşık bir saatlik fark iki dakikalık sınırı aşıyor. Bu konum hâlâ açık ve başarılı sayılmadı.")+
  '</p><h4>'+t("Within one minute · eligible observations","±1 dakika · deneye uygun gözlemler")+'</h4><div id="geometryRows"></div><p>'+
  t("The model holds solar coordinates fixed for the day. PyEphem independently finds meridian transit. Both use the same calendars and five-minute noon margin. We ignore mean shifts up to 15 seconds. Neither calculation identifies the authority’s coordinates.",
   "Model Güneş koordinatlarını gün boyunca sabit tutuyor. PyEphem meridyen geçişini bağımsız hesaplıyor. İkisi de aynı takvimleri ve beş dakikalık öğle payını kullanıyor. Ortalama fark 15 saniyeyi aşmazsa değişiklik yapmıyoruz. Bu hesaplar kurumun koordinatlarını belirlemiyor.")+
  '</p><div id="geometryRisk"></div><p>'+
  t("In Karazhar the PyEphem estimate drops from 15.7 seconds in January to 14.0 in December. Four Isha misses return. Namir still misses Fajr by two minutes on 30 May and 8 June. Fitting latitude as well from January sunrise and sunset lost 504 previously matching readings in Asia. We retained the original locations, calculator and scores.",
   "Karazhar’da PyEphem tahmini ocakta 15,7 saniye, aralıkta 14,0 saniye. Bu yüzden dört yatsı yeniden sınır dışında. Namir’de 30 Mayıs ve 8 Haziran imsaklarında iki dakika fark sürüyor. Ocak doğuş ve akşam vakitlerinden enlemi de tahmin etmek Asya’da 504 doğru eşleşmeyi bozdu. Konumları, hesaplayıcıyı ve ana puanları koruduk.")+
  '</p><h4>'+t("How much can rounding hide?","Yuvarlama ne kadar farkı gizleyebilir?")+'</h4><p>'+
  t("For four affected sites we scanned −120 to +120 seconds in one-second steps. Each positive second moves the test longitude west by 1/240°. Ranges retain every previous ±1 minute match and require 362 or 365 matches per event over the full year. A range ending at 120 reaches the scan limit. These retrospective fits do not establish the correct location.",
   "Dört konumda −120 ile +120 saniye arasını birer saniye adımlarla taradık. Her pozitif saniye, deneme boylamını 1/240° batıya taşır. Aralıklarda önceki tüm ±1 dakika eşleşmeleri korunuyor. Her vakit için yıl boyunca en az 362 veya 365 eşleşme gerekiyor. 120 ile biten aralık tarama sınırına ulaştı. Bu geriye dönük uyum doğru konumu belirlemiyor.")+
  '</p><div id="geometryWindow"></div><p><a href="https://namazvakitleri.diyanet.gov.tr/en-US/15488/prayer-time-for-namir">Namir</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12533/prayer-time-for-pingxiang-jiangxi">Pingxiang</a> · <a href="calendar/review/longitude-window.json">JSON</a>'+
  '</p><p><a href="https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF#page=2">NOAA</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz">Karazhar</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan">Amangeldy</a> · <a href="calendar/review/january-geometry.json">JSON</a></p></details>'+
  '<details id="polarCellStudy"><summary>'+t("Nuuk and Inuvik · 815 additional readings","Nuuk ve Inuvik · 815 ek vakit")+'</summary><p>'+
  t("The 2027 web tables, PDF and Excel show 1.00: without minutes for Maghrib in Nuuk from 31 May to 26 July and Inuvik from 1 May to 14 August. We checked the other five columns against both exports. They are copies of one timetable. We neither guessed the missing minutes nor counted either place as a complete year.",
    "2027 web tablosu, PDF ve Excel’de Nuuk’ta 31 Mayıs–26 Temmuz, Inuvik’te 1 Mayıs–14 Ağustos arasında akşam vakti 1.00: olarak görünüyor. Dakikalar eksik. Diğer beş sütunu aynı takvimin iki çıktısında doğruladık. Eksik dakikaları tahmin etmedik. İki konumu da tam yıl saymadık.")+
  '</p><p>'+t("The default and moving-sun-first give the same counts here at ±1 minute. For Isha we compare the clock printed on the row. The calculated event falls on the following civil day for all 163 recovered rows.",
   "Burada varsayılan ve moving-sun-first için ±1 dakika sayıları aynı. Yatsı için satırda yazan saati karşılaştırdık. Kurtarılan 163 satırın tamamında hesaplanan yatsı ertesi takvim gününde.")+
  '</p><div id="polarCellRows"></div><p><a href="https://namazvakitleri.diyanet.gov.tr/en-US/13452/prayer-time-for-nuuk">Nuuk</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/33338/prayer-time-for-inuvik">Inuvik</a> · <a href="calendar/review/polar-cells.json">JSON</a></p></details>'+
  '<details id="autumnStudy"><summary>'+t("Autumn dawn · avoiding a backward jump","Sonbahar imsak geçişi · geriye sıçramayı önleme")+'</summary><p>'+
  t("The optional autumn-dawn trial extends moving-sun-first. At northern polar sites, if dawn two days after the 20-day cap is still earlier than the capped estimate, we spread the same 20 minutes over the full transition. We retain the cap where the winter sunrise limit applies at the return. This is an experimental rule developed with the 2027 calendars.",
   "Seçimlik autumn-dawn deneyi moving-sun-first üzerine kurulu. Kuzey kutup bölgelerinde 20 günlük sınırdan iki gün sonra astronomik imsak hâlâ sınırdaki tahminden erkense aynı 20 dakikayı geçişin tamamına yayıyoruz. Dönüşte kış doğuş sınırı devredeyse 20 günlük sınırı koruyoruz. Bu deneysel kuralı 2027 takvimleriyle geliştirdik.")+
  '</p><p>'+t("The world table includes the 815 additional readings. Counts and percentages are fixed at ±1 minute. Among 385 changed dawns, 178 gained agreement and none lost it. Exact matches gained 305 and lost 22.",
   "Dünya tablosuna 815 ek vakit dahil. Sayılar ve oranlar ±1 dakikada sabit. Değişen 385 imsaktan 178’i toleransa girdi, hiçbiri dışarı çıkmadı. 305 yeni birebir eşleşme kazanıldı, 22 birebir eşleşme kaybedildi.")+
  '</p><div id="autumnEvents"></div><p>'+t("The next table counts complete sites passing all six events. The last two columns count individual dawns, including Inuvik’s 18 gains.",
   "Sonraki tabloda altı vakitte de hedefi geçen tam yıllık konumları sayıyoruz. Son iki sütun Inuvik’teki 18 kazanım dahil tek tek imsakları sayıyor.")+
  '</p><div id="autumnRows"></div><h4>'+t("Changed locations · Fajr","Değişen konumlar · İmsak")+'</h4><div id="autumnSites"></div><p>'+
  t("At 29 catalog sites north of 65° in 2025–36, the largest day-to-day UTC change touching a modified dawn fell from 21 to 4 minutes. This checks continuity only. Only 2027 has calendar evidence here.",
   "2025–36 döneminde 65° kuzeyin üzerindeki 29 katalog noktasında değişen imsakları içeren ardışık günlerde en büyük UTC farkı 21 dakikadan 4’e indi. Bu yalnız süreklilik kontrolü. Buradaki takvim verisi yalnızca 2027’ye ait.")+
  ' <a href="calendar/review/autumn-dawn.json">2027 JSON</a> · <a href="calendar/review/autumn-years.json">2025–36 JSON</a></p></details>'+
  '<details id="return63"><summary>'+t("Autumn Fajr · keeping close estimates","Sonbahar imsağı · yakın tahminleri koruma")+'</summary><p>'+
  t("For the 2027 calendars we kept moving-sun-first when the rounded estimates differed by at most one minute. Otherwise we used autumn-dawn. Of 273,750 dawns, 181 changed. All 22 exact matches lost in the earlier trial were retained. Compared with autumn-dawn this costs 145 exact and 15 one-minute matches.",
    "2027 takvimlerinde yuvarlanmış tahminler arasındaki fark en fazla bir dakikaysa moving-sun-first korundu. Daha büyük farkta autumn-dawn kullanıldı. 273.750 imsağın 181’i değişti. İlk denemede kaybedilen 22 birebir eşleşme korundu. Buna karşılık autumn-dawn’a göre 145 daha az birebir, 15 daha az ±1 dakika eşleşmesi var.")+
  '</p><div id="return63Rows"></div><p>'+t("Both trials recover 43 matches at ±3 minutes. Inuvik, Pajala and Novy Urengoy reach 365/365 for Fajr. Across 29 northern sites in 2025–36 the largest UTC step around the transition was five minutes. These other years test continuity only. The rule was chosen after reviewing 2027 and remains optional.",
  "İki deneme de ±3 dakikada 43 eşleşme kazandırdı. Inuvik, Pajala ve Novy Urengoy imsakları 365/365 oldu. 2025–36 döneminde kuzeydeki 29 konumda geçiş çevresindeki en büyük günlük UTC farkı beş dakika oldu. Diğer yıllarda yalnızca sürekliliği sınadık. Kuralı 2027 sonuçlarını gördükten sonra seçtiğimiz için isteğe bağlı tuttuk.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;autumn=ETBMX">Inuvik · 2027-10-04</a> · <a href="calendar/review/return63.json">JSON</a></p></details>'+
  '<div id="regionTable"></div><details id="fullYearStudy"><summary>'+t("How many locations meet 99% for every event?","Kaç konum her vakitte %99’a ulaşıyor?")+'</summary><p>'+
  t("This table always uses reviewed districts. Each location must have 365 days and match at least 362 times per event. Counts use reviewed local clocks and the selected tolerance. The last six columns count locations passing each event with moving-sun-first. Nuuk and Inuvik have incomplete Maghrib columns. Their available dates still count in the regional totals above.",
  "Bu tablo her zaman incelenmiş ilçe eşleşmelerini kullanıyor. Her konumda 365 gün ve her vakitte en az 362 eşleşme arıyoruz. Bu tablo incelenmiş yerel saatleri ve seçilen toleransı kullanır. Son altı sütun moving-sun-first ile ilgili vakitte hedefi geçen konum sayısını gösterir. Nuuk ve Inuvik’te akşam sütunu eksik. Mevcut günleri yukarıdaki bölge toplamlarına dahil ettik.")+
  '</p><div id="fullYearRows"></div><h4>'+t("Trial misses by location","Denemede konum başına sapma sayısı")+'</h4><p>'+
  t("Only incomplete locations or those below target are listed. Each event column counts days outside tolerance. At ±1 minute, Altai and Pingxiang account for 4,120 of 4,131 misses in Asia. Both remain in the score.",
  "Yalnızca yılı eksik veya hedefin altında kalan konumları gösteriyoruz. Vakit sütunları toleransın dışındaki günleri sayar. Asya’da ±1 dakika dışındaki 4.131 vaktin 4.120’si Altay ve Pingxiang’da. Her ikisi de puana dahil.")+
  ' <a href="calendar/review/district-coverage.json">JSON</a></p><div id="fullYearGaps"></div></details><details id="annualStudy"><summary>'+t("Which calendars changed?","Hangi takvimler değişti?")+'</summary><p>'+
  t("All six events moved one hour later on 365 days in Jargalant and one hour earlier on 183 days each in Welshpool, Croydon, Alice Well and Santa Teresa. Mandorah (listed as Mondorah) still differs by an hour on 183 days. The links open the source pages. The table follows the selected version.",
  "Jargalant’ta 365 gün boyunca altı vakit bir saat ileri alındı. Welshpool, Croydon, Alice Well ve Santa Teresa’da 183’er gün boyunca altı vakit bir saat erkene alındı. Diyanet’in Mondorah adıyla listelediği Mandorah’ta 183 günlük bir saat farkı sürüyor. Bağlantılar kaynak sayfaları açar. Tablo seçilen sürümü gösterir.")+
  ' <a href="calendar/review/annual-clock-refresh.json">JSON</a></p><div id="annualTable"></div></details>'+
  '<details id="jumpStudy"><summary>'+t("Do the calendars change clocks on the same dates?","Takvimlerde saatler aynı gün mü değişiyor?")+'</summary><p>'+
  t("Across 750 locations we compared each change in printed Dhuhr between consecutive dates with the change in local UTC offset. All 693 expected changes matched within one minute. We skipped two gaps. A constant hour discrepancy cancels in this test, including the eleven Asian cases.",
  "750 konumda ardışık günlerin öğle vakti farkını yerel UTC farkındaki değişimle karşılaştırdık. Beklenen 693 geçişin tamamı bir dakika içinde eşleşti. İki veri boşluğunu atladık. Asya’daki 11 konumda olduğu gibi sabit saat farkları bu testte görünmez.")+
  '</p><div id="jumpCounts"></div><p>'+
  t("Five additional jumps remain in the annual tables. Mandorah changes on 4 April and 3 October, Winnipeg on 14 March and 7 November, and Havana on 14 March. The library matched IANA 2026f at local noon on all 85,977 distinct zone and date pairs.",
  "Yıllık takvimlerde beş ek geçiş var. Mandorah’ta 4 Nisan ve 3 Ekim, Winnipeg’de 14 Mart ve 7 Kasım, Havana’da 14 Mart. Kütüphane 85.977 farklı saat dilimi ve tarih çiftinin tamamında yerel öğle saatinde IANA 2026f ile eşleşti.")+
  ' <a href="https://www.iana.org/time-zones/releases/2026f">IANA</a> · <a href="https://www.gov.mb.ca/timechange/index.html">Manitoba</a> · <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a></p><h4>'+
  t("Two additional annual exports · ","İki ek yıllık dosya · ")+'<span id="jumpLimit"></span></h4><p>'+
  t("This separate comparison keeps both source versions. Havana is unchanged. Every Winnipeg time is one hour later in the annual export, including the summer dates that previously matched. The comparison below always shows both versions regardless of the calendar selector above.",
  "Bu ayrı karşılaştırmada iki kaynak sürümünü de koruduk. Havana değişmedi. Winnipeg yıllık dosyasında daha önce eşleşen yaz günleri dahil tüm vakitler bir saat ileride. Yukarıdaki takvim seçimi ne olursa olsun burada iki sürüm de gösterilir.")+
  ' <a href="calendar/review/clock-jumps.json">JSON</a></p><div id="jumpTimes"></div></details>'+
  '<details id="precisionDetails"><summary>'+t("Could rounded coordinates explain the difference?","Koordinat yuvarlaması farkı açıklayabilir mi?")+'</summary><p>'+
  t("For each step we rounded latitude and longitude to the nearest multiple, leaving the local clock unchanged. Each cell shows gains / losses relative to the original coordinates. The last two columns measure durations. We used the refreshed sample throughout this test.",
  "Enlem ve boylamı her adımın en yakın katına yuvarladık. Saat dilimini koruduk. Hücreler ilk koordinatlara göre kazanılan / kaybedilen eşleşmeleri gösterir. Son iki sütun süreleri ölçer. Bu deneyde yalnız yenilenen örneklemi kullandık.")+
  '</p><label>'+t("Sample","Örneklem")+' <select id="precisionScope">'+Object.entries({world:t("World","Dünya"),AS:t("Asia","Asya"),OC:t("Oceania","Okyanusya"),"9QUML":"Klyuchi",Z9DYF:"Namir","2BJ64":"Bugt","7JHLD":"Aihui","5QKY5":"Höshööt",ET9YU:"Mandorah"}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")+'</select></label> <span id="precisionLimit"></span><div id="precisionTable"></div><p>'+
  t("One degree contains 60 arcminutes (′) or 3,600 arcseconds (″). The steps are experimental. We have no evidence of a universal Diyanet rounding rule.",
  "Bir derece 60 yay dakikası (′) veya 3.600 yay saniyesidir (″). Bu adımlar deney amaçlıdır. Diyanet’in her yerde aynı yuvarlamayı kullandığını doğrulayamadık.")+
  ' <a href="calendar/review/coordinate-precision.csv">CSV</a></p><p>'+
  t("Rounding to 1′ brought both Namir intervals within three minutes all year. All six clocks still missed. The model moved its last dawn from 8 to 9 June. JPL and PyEphem found 9 June at both points. Worldwide, 67 clocks entered and 699 left the three-minute window.",
  "Namir’de 1′ yuvarlamayla iki süre de yıl boyunca üç dakika içine girdi. Altı vakit de her gün sınır dışında kaldı. Modelde son imsak 8 Haziran’dan 9 Haziran’a kaydı. JPL ve PyEphem iki noktada da 9 Haziran’ı buldu. Dünya genelinde 67 vakit üç dakika içine girdi, 699 vakit dışına çıktı.")+
  ' <a href="calendar/review/precision-edges.json">JPL · PyEphem</a></p></details>'+
  '<details id="africaStudy"><summary>'+t("Africa · Abuja and Hargeisa","Afrika · Abuja ve Hargeisa")+' · <span id="africaLimit"></span></summary><p>'+
  t("Only two of 59 African locations had differences over one minute in 2027. In Abuja the UN point is 34.6 km from the catalog point. It gives 2,128 exact matches in 2027 and 175 in December 2026. All six events agree within one minute at both the UN point and the Getty territorial point. This cannot identify the publisher’s coordinates.",
  "Afrika’daki 59 konumdan yalnızca ikisinde 2027’de bir dakikayı aşan farklar vardı. Abuja’da BM noktası katalogdan 34,6 km uzakta. Bu noktada 2027’de 2.128, Aralık 2026’da 175 birebir eşleşme var. Hem BM hem Getty bölge noktasında altı vaktin tamamı ±1 dakika içinde. Bu sonuç yayıncının kullandığı koordinatı belirlemeye yetmiyor.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15600/prayer-time-for-abuja">Diyanet · Abuja</a> · <a href="https://ungegn.un.org/dashboard/cities/details?id=244">UNGEGN</a> · <a href="https://www.getty.edu/vow/TGNFullDisplay?english=Y&amp;find=&amp;nation=&amp;place=&amp;subjectid=1001862">Getty · FCT</a> · <a href="https://www.geonames.org/2352778/abuja.html">GeoNames</a></p>'+
  '<div id="africaRows"></div><p>'+
  t("For Hargeisa the city service reports a geographic bearing of 337° and a distance of 1,434 km to the Kaaba. Across two Earth models and several rounding assumptions, the implied longitude corresponds to a clock 3.61–5.00 minutes earlier. The midpoint rounds to −4 minutes. The archived page gives 342° without specifying the same field. Using that angle with the same distance gives no shift. We kept both cities in the main score at their original coordinates and local time.",
  "Hargeisa için şehir servisi coğrafi kıble açısını 337°, Kâbe uzaklığını 1.434 km veriyor. İki Dünya modeli ve farklı yuvarlama varsayımlarıyla tahmin edilen boylam, saatin 3,61–5,00 dakika erken olmasına karşılık geliyor. Aralığın ortası −4 dakikaya yuvarlanıyor. Arşivdeki sayfada 342° yazıyor, ancak aynı alan olduğu belirtilmiyor. Aynı uzaklıkla bu açıyı kullanınca kayma çıkmıyor. Ana puanda her iki şehrin özgün koordinatlarını ve yerel saatlerini koruduk.")+
  ' <a href="https://awqatsalah.diyanet.gov.tr/files/56d83ac4-f7f5-4f6e-9b9e-b1ffeebf1b6a.pdf#page=10">Diyanet · 6.3.6</a> · <a href="https://www.getty.edu/vow/TGNFullDisplay?english=Y&amp;find=&amp;nation=&amp;place=nation&amp;subjectid=1092713">Getty · Hargeisa</a> · <a href="calendar/review/africa-points.json">JSON</a> · <a href="calendar/review/africa-solar.json">PyEphem</a></p></details>'+
  '<details id="africaHistory"><summary>'+t("Abuja and Suleja · a shared name","Abuja ve Suleja · ortak bir ad")+' · <span id="africaHistoryLimit"></span></summary><p>'+
  t("The former town of Abuja is now called Suleja. Two points in Suleja, over 30 km from the capital’s catalog point, match all six columns within one minute in both samples. A match cannot identify which point the publisher used.",
  "Eski Abuja kasabasının bugünkü adı Suleja. Başkentin katalog noktasından 30 km’yi aşkın uzaklıktaki iki Suleja noktası iki örneklemde de altı vakte bir dakika içinde uyuyor. Bu uyum yayıncının hangi noktayı kullandığını göstermiyor.")+
  '</p><div id="africaHistoryTable"></div><p>'+
  t("In Hargeisa, moving one degree east gave the same 2,190 minutes as subtracting four minutes at the catalog point. The new point is 107 km from the airport, which civil aviation places 6 km from town. Neither location changed.",
  "Hargeisa’da bir derece doğuya gitmek, katalog noktasındaki vakitlerden dört dakika çıkarmakla 2.190 vaktin tamamında aynı sonucu verdi. Deneme noktası, sivil havacılık kurumunun şehirden 6 km uzakta gösterdiği havalimanına 107 km mesafede. İki konumu da koruduk.")+
  ' <a href="https://fcda.gov.ng/the-history-of-abuja/">FCDA</a> · <a href="https://www.getty.edu/vow/TGNFullDisplay?english=N&amp;find=indus&amp;nation=&amp;place=river&amp;subjectid=1091831">Getty</a> · <a href="https://www.mindat.org/feature-2322794.html">GeoNames</a> · <a href="https://aip.scaa.gov.so/eaip/2026-07-09-AIRAC-AMDT-01-2026/eAIP/HC-AD-2.HCMH-en-GB.html">SCAA §2.2</a> · <a href="calendar/review/africa45.json">JSON</a></p></details>'+
  '<p>'+t("For Hargeisa, all 98 test points consistent with 337° and 1,434 km fell outside the district in the OCHA boundaries. The same distance at 342° placed 77 in Hargeisa. This difference does not identify the calendar point. A second settlement of the same name matched none of 365 Dhuhr times within three minutes.",
  "Hargeysa için 337° ve 1.434 km ile uyumlu 98 deneme noktasının tamamı OCHA sınırlarına göre ilçe dışında. Aynı uzaklıkta 342° ile 77 nokta Hargeysa’da. Bu fark takvimin konumunu belirlemeye yetmiyor. Aynı adlı diğer yerleşimde 365 öğlenin hiçbiri üç dakika içinde kalmadı.")+
  ' <a href="https://data.humdata.org/dataset/cod-ab-som">OCHA Somalia · COD-AB</a> · <a href="https://authorities.loc.gov/authority/no97064862?searchFields=lccn">Library of Congress</a> · <a href="calendar/review/africa48.json">JSON</a></p>'+
  '<details id="movingStudy"><summary>'+t("A reference night from the moving Sun","Güneş’in hareketiyle referans gecesi seçimi")+'</summary><p>'+
  t("This separate trial uses the date and location without earlier clocks or Qibla data. In 750 locations it changed 465 dawns and 435 night times at four sites, with no losses at any tested tolerance. The 2025–36 screen tested schedule order and solar geometry. Only 2027 has calendar evidence. The rule was developed on that year.",
    "Bu ayrı deneyde tarih ve konum yeterli. Önceki vakitler veya kıble verisi gerekmiyor. 750 konumda yalnız dört yerde 465 imsak ve 435 yatsı değişti. Denenen eşiklerde kayıp olmadı. 2025–36 taraması vakit sırasını ve Güneş geometrisini sınadı. Takvim karşılaştırması yalnızca kuralı geliştirdiğimiz 2027 yılına ait.")+
  '</p><p>'+t("The moving-sun-first option uses the pre-midnight rule only when the reference ratio stays unchanged. In Aihui it brought 38 more dawns within one minute in 2027. Across 750 sites it gained 499 dawn and 427 night matches over the default, with no losses. In Aihui the 14 July 2027 estimate moves 133 minutes earlier to 23:43 on 13 July. No physical crossing occurs that night. The following estimate is 23:58 on 14 July, three minutes after the crossing. The comparison measures printed clocks. The 12-year check tests order only. We have no calendar comparison for the eight site-years where both rules would apply.",
    "moving-sun-first seçeneği gece yarısı kuralını yalnız referans oranı değişmediğinde kullanır. 2027’de Aihui’de 38 imsak daha bir dakika içine girdi. 750 konumda varsayılana göre 499 imsak ve 427 yatsı kazanıldı, kayıp olmadı. Aihui’de 14 Temmuz 2027 tahmini 133 dakika erkene, 13 Temmuz 23.43’e taşındı. O gece gerçek geçiş yok. Sonraki imsak tahmini 14 Temmuz 23.58, geçişten üç dakika sonra. Karşılaştırma basılı saatleri ölçüyor. 12 yıllık kontrol vakit sırasını sınadı. İki kuralın aynı anda devreye gireceği sekiz konum-yıl için takvim karşılaştırması yok.")+
  ' <a href="calendar/review/combined-current.json">2027 · JSON</a> · <a href="calendar/review/combined-screen.json">2025–36 · JSON</a></p><p id="motionLinks"></p><div id="motionRows"></div><p><a href="calendar/review/moving-current.json">2027 · JSON</a> · <a href="calendar/review/moving-screen.json">2025–36 · JSON</a> · <a href="calendar/review/moving-crossings.json">DE421 / PyEphem</a></p></details>'+
  '<details id="civilDates"><summary>'+t("When Fajr moves to the previous evening","İmsak önceki akşama geçtiğinde")+'</summary><p>'+
  t("Across 3,060 northern sites in 2025–36, moving-sun-first shifted 82 dawns at 18 sites to the previous local date. The shortest interval after Isha was 152 minutes. The first two counts include all changes to Fajr or Isha. The final columns cover only changes of date.",
  "2025–36 döneminde 3.060 kuzey konumunu taradık. moving-sun-first seçeneği 18 konumda 82 imsak vaktini önceki yerel güne taşıdı. Yatsıdan sonraki en kısa aralık 152 dakikaydı. İlk iki sayı imsak veya yatsıdaki tüm değişiklikleri, son sütunlar yalnızca tarih değişikliklerini kapsıyor.")+
  '</p><div id="civilDatesTable"></div><p>'+
  t("DE421 and PyEphem found no rising −18° crossing on 31 nights. On the other 51, the calendar estimate was 106–536 seconds later than the crossing. The separate solar result from inspectDiyanetDawn was within 45 seconds of both models on all 51. The library left one of the 31 nights uncertain. Keep dayOffset when scheduling. Only two of the 82 dates are in our Diyanet sample.",
  "DE421 ve PyEphem 31 gecede yükselen Güneş için −18° geçişi bulmadı. Diğer 51 gecede takvim tahmini geçişten 106–536 saniye sonraydı. inspectDiyanetDawn işlevinin ayrı verdiği astronomik sonuç 51 gecenin tamamında iki modele de 45 saniyeden yakındı. Kütüphane 31 gecenin birini belirsiz bıraktı. Bildirim planlarken dayOffset değerini koruyun. Bu 82 tarihin yalnızca ikisi Diyanet örneklemimizde var.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/transition-dates.json">JSON</a></p></details>'+
  '<details id="conflictStudy"><summary>'+t("When both dawn rules apply · eight cases","İki imsak kuralı aynı yıla denk geldiğinde · sekiz örnek")+'</summary><p>'+
  t("For each year we took the days changed by the pre-midnight rule. DE421 and PyEphem found a rising −18° crossing on 279 of 289 mornings. Ten mornings without a crossing are excluded from the solar counts. We have no Diyanet calendar for these windows.",
  "Her yıl için gece yarısı kuralının değiştirdiği günleri aldık. DE421 ve PyEphem, 289 sabahın 279’unda yükselen Güneş’in −18° geçişini buldu. Geçiş olmayan 10 sabah astronomik eşleşme sayılarına girmiyor. Bu dönemlere ait Diyanet takvimi elimizde yok.")+
  '</p><p>'+t("The three rule columns count times within 60 seconds of both solar calculations, including the date. Moving first gives priority to the spring reference night. The direct trial uses the calculated crossing when available. It moves 11 dawns to the previous civil evening. The final column compares the direct trial with moving-sun-first.",
  "Üç kural sütunu, tarihi de dikkate alarak her iki Güneş hesabına 60 saniye içinde kalan vakitleri sayıyor. Hareket öncelikli seçenek ilkbahardaki referans gecesini koruyor. Doğrudan deneme varsa hesaplanan geçişi kullanıyor. 11 imsak önceki akşama denk geliyor. Son sütun bu deneme ile moving-sun-first arasındaki en büyük farkı gösteriyor.")+
  '</p><div id="conflictWindows"></div><p>'+t("Aihui in 2027 is a separate calendar check. Only the pre-midnight rule applies. Using direct crossings on 37 mornings reduced annual agreement with the printed clocks from 365 to 358 within one minute, with 34 exact matches lost. We kept the existing calculation.",
  "Aihui 2027 ayrı bir takvim kontrolü. Burada yalnız gece yarısı kuralı devreye giriyor. 37 sabah doğrudan geçişi kullanınca basılı takvime bir dakika içinde uyan imsak sayısı 365’ten 358’e düştü. 34 birebir eşleşme kayboldu. Mevcut hesabı koruduk.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12422/aihui-heihe-prayer-times">Diyanet · Aihui</a> · <a href="calendar/review/combined-conflicts.json">JSON</a> · <a href="calendar/review/combined-control.json">2027 JSON</a></p></details>'+
  '<details id="tangentStudy"><summary>'+t("Mongolia · Can two dawn misses be fixed together?","Moğolistan · İki imsak farkı birlikte düzeltilebilir mi?")+'</summary><p>'+
  t("The moving Sun trial places the reference dawn two thirds of the way from model solar midnight to the rising −18° crossing. Namir is two minutes early on 30 May and 8 June 2027. We tested 1,001 equally spaced weights. Only 20 (0.593 to 0.612) match both towns within one minute throughout the year. Each loses at least 24 exact matches. All tables here use ±1 minute.",
  "Hareketli Güneş denemesi referans imsak için modeldeki güneş gece yarısından yükselen −18° geçişine kadar geçen sürenin üçte ikisini kullanır. Namir’de 30 Mayıs ve 8 Haziran 2027’de iki dakika erken sonuç aldık. Eşit aralıklı 1.001 ağırlıktan yalnız 20’si (0,593–0,612) iki yerin de yıl boyunca bir dakika içinde kalmasını sağladı. Her biri en az 24 birebir eşleşmeyi kaybettirdi. Bu bölümde sınır ±1 dakika.")+
  '</p><div id="tangentRows"></div><p>'+t("We selected all weights with the most exact dawn and night matches in one town, then tested them in the other. The ranges cover ties. A weight of 0.6 would also change 1,264 dawns and 1,017 nights in 44 location-years with no calendar check in 2025–36. We retained the existing trial.",
  "Bir şehirde imsak ve yatsı toplamında en çok birebir eşleşme sağlayan ağırlıkları diğerinde sınadık. Aralıklar eşit puanlı seçenekleri gösteriyor. 0,6 ağırlığı ayrıca 2025–36 döneminde takvimle doğrulanmamış 44 konum-yılda 1.264 imsak ve 1.017 yatsıyı değiştiriyor. Mevcut denemeyi koruduk.")+
  '</p><div id="tangentTransfer"></div><p><a href="calendar/review/tangent-weight.json">JSON</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15488/prayer-time-for-namir">Namir</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15485/prayer-time-for-hoshoot-olgiy">Höshööt</a></p></details>'+
  '<details id="twilightArchive"><summary>'+t("2027 · Solar crossings and the 22 remaining differences","2027 · Güneş geçişleri ve kalan 22 fark")+'</summary><p>'+
  t("At 272 sites we tested the rising Sun at −18° and the descending Sun at −16° or −17° against PyEphem. Gains and losses show what happens if a crossing replaces the moving-sun-first estimate wherever one exists. This table always uses ±1 minute. The calculator shows both clocks separately.",
    "272 konumda Güneş’in yükselirken −18°, alçalırken −16° veya −17° geçişini PyEphem ile sınadık. Kazanım ve kayıp, geçiş bulunan günlerde moving-sun-first tahmini yerine bu saati kullansaydık takvim uyumunun nasıl değişeceğini gösterir. Bu tabloda sınır her zaman ±1 dakikadır. Hesaplayıcı iki saati ayrı gösterir.")+
  '</p><div id="twilightSummary"></div><p>'+
  t("The 22 rows below are all Asian dawn and night misses beyond one minute outside Altay and Pingxiang. Both cities remain in the totals. A negative value means earlier. The solar minute agreed with JPL DE421 in all 22 cases.",
    "Aşağıda Asya’da Altay ve Pingxiang dışında bir dakikayı aşan 22 imsak ve yatsı farkının tamamı yer alıyor. İki şehir de toplamlara dahil. Eksi değer daha erken demektir. 22 geçişin tamamında astronomik dakika JPL DE421 ile eşleşti.")+
  '</p><div id="twilightCases"></div><h4>Kazakhstan · 2027</h4><p>'+t("For BUN4C and SHJ5L, archived menu entries and district numbers agree with the villages. The annual file lacks the original URLs. All nine misses were two minutes early. Three alternatives within 190 m recovered at most one result. Moving to the larger cities lost 3,616 matches within one minute.",
   "BUN4C ve SHJ5L için arşiv menüsü ve ilçe numaraları köylerle uyumlu. Yıllık dosyada ilk adresler yok. Dokuz farkın tamamı iki dakika erken. 190 metre içindeki üç alternatif nokta en fazla bir vakti düzeltti. Yakındaki büyük şehirlere geçince ±1 dakika içinde 3.616 eşleşme kaybedildi.")+
  ' <a href="https://mapcarta.com/N10842133900">Mapcarta</a> · <a href="https://1kz.pro/kazakhstan/naselennye-punkty/oblast-zhetisu/koksuskiy-rayon/zylikhi-tamshybay-koksuskiy-rayon">1KZ · 14949</a> · <a href="https://1kz.pro/kazakhstan/naselennye-punkty/pavlodarskaya-oblast/ekibastuz-gorodskaya-administratsiya/karazhar-ekibastuz-gorodskaya-administratsiya">1KZ · 14935</a> · <a href="calendar/review/steppe-points.json">JSON</a></p><p><a href="calendar/review/twilight-inspection.json">PyEphem</a> · <a href="calendar/review/twilight-jpl.json">JPL DE421</a></p><h4>Əsgəran / Xankəndi</h4><p>'+
  t("The original archive linked Əsgəran (64C6Y) to Xankəndi timetable 11620. We checked all 365 dates against the archived source. Both Xankəndi points match all 2,190 events within one minute. The separate comparison below uses GeoNames. It recovers 11 dawns, gains 805 exact matches and loses four exact matches by one minute. The catalog and original tables are unchanged.",
    "İlk arşivde Əsgəran (64C6Y) ile Xankəndi takvimi 11620 eşleştirilmiş. Arşiv kaynağıyla 365 günü doğruladık. İki Xankəndi noktasında da 2.190 vaktin tamamı ±1 dakika içinde. Aşağıdaki ayrı karşılaştırmada GeoNames noktasını kullandık. 11 imsak toleransa girdi, 805 yeni birebir eşleşme kazanıldı ve dört eski birebir eşleşmede bir dakika fark oluştu. Katalog ve ilk tablolar değişmedi.")+
  '</p><div id="askeranRows"></div><p><a href="https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times">Diyanet 11620</a> · <a href="https://www.geonames.org/146970">GeoNames</a> · <a href="https://yandex.az/maps/geo/772094975/">Yandex</a> · <a href="calendar/review/askeran-comparison.json">JSON</a></p></details>'+
  '<p>'+t("For Diyanet 11620 the historical district seat Xankəndi (39°49′ N, 46°45′ E) and four corners of its minute precision box each match all 2,190 times within ±1 minute. The Əsgəran fortress and office miss 9 and 13 dawns. The district seat changed in 1978. The calendar point remains unconfirmed, so the catalog stays unchanged.","Diyanet 11620 için eski ilçe merkezi Xankəndi (39°49′ K, 46°45′ D) ve koordinatın dakika hassasiyetindeki dört köşe noktası ayrı ayrı 2.190 vaktin tamamında ±1 dakika içinde. Əsgəran kalesinde 9, yerel idare noktasında 13 sabah sınır dışında. İlçe merkezi 1978’de değişti. Takvimin esas aldığı nokta doğrulanamadığı için kataloğu koruduk.")+
  ' <a href="https://files.preslib.az/projects/azerbaijan/gl2.pdf#page=132">1978</a> · <a href="https://files.preslib.az/projects/shusha/az/a9.pdf#page=21">1991</a> · <a href="https://www.gov.pl/attachment/5f97a9da-6250-4675-8496-11d40ca234e7#page=1">Xankəndi</a> · <a href="calendar/review/askeran-seat.json">JSON</a></p>'+
  '<details id="distanceStudy"><summary>'+t("Can a published distance locate the calendar point?","Yayımlanan uzaklık takvim noktasını belirler mi?")+'</summary><p>'+
  t("Moving the point using the reported distance to the Kaaba lost 458 prior matches within ±1 minute at five Asian sites. With additional bearing and seasonal checks, all nine misses in Amangeldy and Karazhar disappeared with no loss in that group. The same rule lost 12 matches in eight other locations. No distance was available for Altai or Pingxiang. We kept the catalog unchanged.",
  "Beş Asya konumunda noktayı Kâbe uzaklığına göre taşımak ±1 dakika içinde 458 eski eşleşmeyi bozdu. Yön ve mevsim kontrolleri eklenince Amangeldy ve Karazhar’daki dokuz farkın tamamı giderildi, bu grupta kayıp olmadı. Aynı kural diğer sekiz konumda 12 eşleşmeyi bozdu. Altay ve Pingxiang için uzaklık verisi yoktu. Kataloğu koruduk.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/">Diyanet</a> · <a href="calendar/review/transfer-controls.json">JSON</a></p></details>'+
  '<details id="distanceConsensusStudy"><summary>'+t("Do three distance estimates agree on the same minute?","Üç uzaklık hesabı aynı dakikayı veriyor mu?")+'</summary><p>'+
  t("For 13 sites with archived distance and direction data, we tried three ways to estimate the timetable point. At five sites the direction and seasonal checks passed. We changed an event only when all three estimates agreed on its UTC minute. Eight sites kept their original times.",
    "Arşivde uzaklık ve yön bilgisi bulunan 13 konum için takvim noktasını üç yolla tahmin ettik. Beş konum yön ve mevsim kontrollerini geçti. Yalnızca üç tahmin aynı UTC dakikasını verdiğinde vakti değiştirdik. Sekiz konumun tüm vakitleri aynı kaldı.")+
  '</p><div id="distanceConsensusRows"></div><p>'+t("Against 2027 calendars this recovers 35 readings within one minute without losing any at that tolerance. It loses 231 exact matches. The table uses a fixed one-minute tolerance and the moving-sun-first baseline.",
   "2027 takvimlerinde 35 vakit daha bir dakika içine girdi. Bu toleransta kayıp yok, ancak 231 birebir eşleşme kayboldu. Tabloda tolerans ±1 dakikada sabit. Karşılaştırma moving-sun-first hesabına göre yapıldı.")+
  '</p><p>'+t("Only Amangeldy (BUN4C) passed the longer simulation. Each candidate must preserve the dates without a model dawn and stay within one minute of the original calculation throughout 2025–36. This is a stability check. We have no additional calendar years for these sites. Results are excluded from the main score.",
    "Uzun dönem denemesini yalnızca Amangeldi (BUN4C) geçti. Her adayın 2025–36 boyunca modelde imsak geçişi olmayan tarihleri korumasını ve ilk hesaptan en fazla bir dakika uzaklaşmasını istedik. Bu bir kararlılık kontrolü. Bu konumlar için ek yıllık takvim doğrulaması yok. Sonuçları ana puana katmadık.")+
  '</p><p><a href="https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan">Amangeldy</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz">Karazhar</a> · <a href="calendar/review/distance-consensus.json">JSON</a></p></details>'+
  '<details id="nightGaps"><summary>'+t("Asia · where the moving-Sun trial misses by more than one minute","Asya · hareketli Güneş denemesinde bir dakikayı aşan farklar")+'</summary><p>'+
  t("Seven of 244 sites account for all 740 dawn and 691 Isha misses. Altay shows a one-hour pattern across all six clocks. Its civil offset remains disputed. In Pingxiang all six times are one or two minutes early. We retained both sites.",
    "244 konumun yedisinde toplam 740 imsak ve 691 yatsı bir dakikayı aştı. Altay’da altı vakitte de bir saatlik fark var. Yerel saat konusunda kaynaklar çelişiyor. Pingxiang’da altı vakit bir veya iki dakika erken. İki yeri de ölçümde tuttuk.")+
  '</p><div id="nightRemainder"></div><p>'+
  t("A separate print forecast takes the median difference from three earlier Dhuhr times. It applies a 2–5 minute shift only if all three differences lie within one minute of that median. Using the first three readings in 2027 recovered 4,087 matches within one minute worldwide without losses. Updating daily lost two in Abuja. The forecast needs earlier timetables and has only one year of evidence.",
    "Ayrı baskı tahmininde üç önceki öğle farkının ortancasını aldık. Farkların üçü de ortancaya bir dakika içindeyse ve ortancanın büyüklüğü 2–5 dakika ise o kadar kaydırdık. 2027 başındaki üç öğleyle dünya genelinde 4.087 vakit bir dakika sınırına girdi, kayıp olmadı. Her gün yenilendiğinde Abuja’da iki vakit sınırdan çıktı. Tahmin önceki takvimlere dayanıyor ve yalnız bir yılda sınandı.")+
  ' <a href="calendar/review/three-noons.json">JSON</a></p><div id="noonControls"></div></details>'+
  '<details id="asiaWithoutHistory"><summary>'+t("Asia without earlier timetable entries","Asya’da önceki takvim günleri olmadan")+'</summary><p>'+
  t("We changed the reference night fraction at three sites. Two use a near-tangent solar crossing and Klyuchi also requires a published distance to the Kaaba. The selection used the 2027 differences. Only three of 50 candidate site-years have calendars. Replacing the distance check with a 30 arcsecond threshold lost 1,727 one-minute matches outside Asia. These trials do not change the default.",
    "Üç konumda referans gecesi oranını değiştirdik. İki noktada teğete yakın Güneş geçişini, Klyuchi’de ise yayımlanan Kâbe uzaklığını kullandık. Seçimi 2027 farklarına bakarak yaptık. 50 aday konum-yılın yalnız üçünde takvim var. Mesafe kontrolünün yerine 30 yay saniyesi eşiği koymak Asya dışında 1.727 eşleşmeyi bir dakika sınırının dışına çıkardı. Varsayılan hesap değişmedi.")+
  ' <a href="calendar/review/seasonal-controls.json">JSON</a></p><div id="ratioRows"></div></details>'+
  '<details id="springStudy"><summary>'+t("Full-year forecast with earlier observations","Önceki gözlemlerle tam yıl tahmini")+' · <span id="springLimit"></span></summary><p>'+
  t("All 750 locations and 273,587 observed days count, including the input weeks. We used the preceding seven dates for the spring transition and the first seven days without modelled dawn for later estimates. Without enough earlier data the default stands. All rows use the same verified local clock conversions. Altai and Pingxiang retain their differences.",
  "Girdi haftaları dahil 750 konumda gözlenen 273.587 günün tümünü saydık. İlkbahar geçişi için önceki yedi günü, sonraki tahminler için modelde imsak geçişi bulunmayan ilk yedi günü kullandık. Yeterli geçmiş veri yoksa varsayılanı koruduk. Tüm satırlarda aynı doğrulanmış yerel saat dönüşümleri geçerli. Altay ve Pingxiang farkları puanda kaldı.")+
  '</p><div id="springRows"></div><p>'+
  t("A −18° crossing still existed on 288 of the 355 spring dates with a change. The trial predicts a published schedule. At ten sites the combined trial gained 1,194 Fajr and 1,141 Isha matches within one minute worldwide. It lost no earlier matches at any displayed tolerance. Africa still falls below 99%. The trial requires a local calendar and uses the same year in which the rules were developed. This is separate from the default score.",
  "İlkbahar denemesinin değiştirdiği 355 günün 288’inde Güneş hâlâ −18° seviyesinden geçiyordu. Deneme takvim saatini tahmin eder. Üç dönemi birlikte değerlendirdiğimizde on konumda 1.194 imsak ve 1.141 yatsı daha ±1 dakikaya girdi. Gösterilen toleransların hiçbirinde önceki eşleşmelerden kayıp olmadı. Afrika hâlâ %99 altında. Deneme için yerel takvim gerekiyor. Kuralları geliştirdiğimiz yılı tekrar kullandık. Sonucu varsayılan puandan ayrı tuttuk.")+
  '</p><p>'+t("The independent onset row lets each twilight respond separately to two consecutive days of consistent signals when the paired rule is inactive. It adds 64 Fajr and 18 Isha matches within one minute worldwide without losing an earlier match. The same 2027 dates informed the rule. This is a forecast of the published timetable.",
    "Ayrı başlangıç satırında ortak kural devreye girmediğinde iki gün üst üste tutarlı fark görülen imsak veya yatsıyı ayrı tahmin ettik. Dünya genelinde 64 imsak ve 18 yatsı daha bir dakika içine girdi. Önceki eşleşmeler korundu. Kuralı aynı 2027 tarihleriyle geliştirdik. Deneme yayımlanan takvimi tahmin ediyor.")+
  '</p><p>'+t("Adding the pre-midnight option recovered 38 additional dawns in Aihui. Across 273,587 days we found no overlap between the two adjustments and no lost matches. The forecast needs prior calendar data. It is not the default score.",
  "Gece yarısı öncesi seçeneğiyle Aihui’de 38 imsak daha bir dakika içine girdi. 273.587 günde iki düzeltme çakışmadı, önceki eşleşmeler korundu. Tahmin için önceki takvim günleri gerekiyor. Bu sonuç varsayılan puana dahil değil.")+
  '</p><p>'+t("At ±3 minutes, 2,190 of the 2,193 remaining Asian differences are in Altai, Mongolia. We kept the 59–61 minute gaps because clock sources conflict. Using fixed twilight angles for the other three cases gained three matches and lost 20 across 45 observations. Oceania had no misses.",
  "±3 dakika sınırını aşan 2.193 Asya farkının 2.190’ı Moğolistan’ın Altay şehrinde. Saat kaynakları çeliştiği için 59–61 dakikalık farkları koruduk. Diğer üç fark için sabit açıları denediğimiz 45 vakitte üç eşleşme kazanıp 20 eşleşme kaybettik. Okyanusya’da sınırı aşan vakit kalmadı.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12422/aihui-heihe-prayer-times">Aihui</a> · <a href="calendar/review/combined-forecast.json">JSON</a></p><p><a href="calendar/review/spring-independent.json">Independent onset · JSON</a> · <code>calculateDiyanetSpringTrial</code> · <a href="calendar/review/spring-week.json">JSON</a> · <a href="calendar/review/last-dawn-jpl.json">JPL / PyEphem</a></p></details>'+
  '<details id="weekStudy"><summary>'+t("Can seven days predict the next twilight times?","Yedi günden sonraki imsak ve yatsı tahmin edilebilir mi?")+'</summary><h4>2027 · <span id="weekLimit"></span></h4><p>'+
  t("Four new annual Diyanet files for Aihui, Bugt, Klyuchi and Höshööt matched the archive on all 8,760 readings. Namir was checked earlier. We used the first seven days without a modelled 18° dawn to estimate changes to both twilight intervals. Only later days in the same period are scored. We excluded 163 missing location-days. Oceania has no eligible location in this northern test.",
  "Aihui, Bugt, Klyuchi ve Höshööt için Diyanet’ten aldığımız dört yeni yıllık dosyadaki 8.760 vakit arşivle aynı. Namir’i daha önce kontrol ettik. Modelde 18° imsak geçişi bulunmayan ilk yedi günle iki alacakaranlık süresindeki farkı tahmin ettik. Yalnız aynı dönemdeki sonraki günleri puanladık. Verisi eksik 163 konum-günü dışarıda kaldı. Okyanusya’da bu kuzey denemesine uygun konum yok.")+
  '</p><div id="weekScores"></div><p>'+
  t("Using durations alone lost seven one-minute Isha matches in Ramenskoye. We then limited the adjustment to the smaller shift supported by both durations and printed clocks. Namir retains its hour difference. The rows below overlap. Later starts leave fewer test dates. This retrospective comparison requires local calendar input and does not change the default or the annual score.",
  "Yalnız süreleri kullanınca Ramenskoye’de yedi yatsı ±1 dakika dışına çıktı. Ardından düzeltmeyi süre ve basılı saat farkının ikisinin de desteklediği miktarla sınırladık. Namir’deki bir saatlik fark sürüyor. Aşağıdaki haftaların sınama günleri örtüşüyor. Geç başladıkça daha az gün kalıyor. Geçmiş takvim verisi gerektiren bu deneme varsayılanı ve yıllık puanı değiştirmiyor.")+
  '</p><div id="weekVariants"></div><p><code>calculateDiyanetWeekTrial</code> · <a href="calendar/review/twilight-week.json">JSON</a></p></details>'+
  '<details id="printedWeekStudy"><summary>'+t("Can a week predict a small timetable difference?","Bir haftadan takvimdeki küçük farklar tahmin edilebilir mi?")+' · <span id="printedLimit"></span></summary><p>'+
  t("We compared sunrise, noon and sunset on 1–7 January 2027 at 750 sites. Only Hargeisa (−4 min) and Pingxiang (+2 min) had the same median for all three events between 2 and 5 minutes in magnitude, with all 21 differences within one minute of it. All 4,296 later readings there fell within one minute after applying those estimates. A weekly repeat found the pattern in 52 and 49 weeks respectively.",
  "750 konumda 1–7 Ocak 2027 için güneş, öğle ve akşamı karşılaştırdık. Yalnız Hargeisa (−4 dk) ve Pingxiang’da (+2 dk) üç vaktin ortanca farkı aynıydı, büyüklüğü 2–5 dakikaydı ve 21 farkın tümü bu değerden en fazla bir dakika sapıyordu. Tahminle bu iki şehirde sonraki 4.296 vakit ±1 dakika içinde kaldı. Haftalık tekrarda aynı örüntüyü sırasıyla 52 ve 49 haftada gördük.")+
  '</p><div id="printedWeekTable"></div><p>'+
  t("These overlapping samples use the reviewed clocks. The weekly test requires a complete prior week and covers 22 fewer days. PyEphem reused the estimated shifts. Its first-week evening median in Hargeisa was −5 minutes. Geographic sources do not justify moving either point. These small differences stay in the annual score and do not change calculated times.",
  "Örtüşen örneklemler doğrulanmış yerel saatleri kullanır. Haftalık test önceki haftanın verisini eksiksiz gerektirdiği için 22 konum-günü daha az içerir. PyEphem kontrolünde aynı tahminleri kullandık. Hargeisa’da bu modelin ilk haftadaki akşam ortancası −5 dakikaydı. Coğrafi kaynaklar iki noktayı da taşımayı desteklemiyor. Küçük farklar yıllık puanda kalır ve tahmin hesaplanan vakitleri değiştirmez.")+
  ' <a href="https://geographic.org/geographic_names/name.php?c=somalia&amp;fid=5774&amp;uni=-4566761">Hargeisa</a> · <a href="https://mapcarta.com/Hargeisa">Mapcarta</a> · <a href="https://www.weather.com.cn/cityintro/101240901.shtml">Pingxiang</a> · <a href="https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md">Mihrab</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12533/prayer-time-for-pingxiang-jiangxi">Diyanet · Pingxiang</a> · <a href="calendar/review/printed-week.json">JSON</a> · <a href="calendar/review/printed-week-solar.json">PyEphem</a></p></details>'+
  '<details id="returnWeekStudy"><summary>'+t("After dawn returns · 2027","İmsak geçişi geri döndüğünde · 2027")+' · <span id="returnWeekLimit"></span></summary><p>'+
  t("We used seven summer observations to adjust the last estimated day, then recalculated the transition until the solar clock was 20 minutes away. Each row uses a different starting week. We scored the days after the missing period through December at northern sites below 60°. The four samples overlap.",
  "Yazın yedi gözlemle son takdir gününü düzelttik. Güneş hesabıyla fark 20 dakikaya ulaşana kadar geçişi yeniden hesapladık. Satırlar farklı başlangıç haftalarını gösteriyor. 60° kuzeyin güneyindeki kuzey yarımküre konumlarında takdir dönemi bittikten yıl sonuna kadar ölçüm yaptık. Dört örneklem örtüşüyor.")+
  '</p><div id="returnWeekScores"></div><p><code>calculateDiyanetReturnTrial</code> · <a href="calendar/review/return-global.json">JSON</a></p><h4>'+
  t("Can we reconstruct the printed timetable?","Basılı takvimi ne kadar yakından tahmin edebiliyoruz?")+'</h4><p>'+
  t("Using the 17 refreshed exports, we set aside 1 January everywhere and seven summer dates at 40 Asian sites. We inferred the display offset from January noon and tested Sydney summer dates in Australia. Only the Asian study also uses summer and autumn estimates. The printed hour can disagree with local law. These results do not count toward local accuracy.",
  "17 dosyası yenilenen arşivde her yerde 1 Ocak’ı, Asya’da 40 konumda ayrıca yedi yaz gününü ayırdık. Ocak öğlesinden basılı saat farkını çıkardık. Avustralya’da Sidney yaz saati tarihlerini denedik. Yaz ve sonbahar tahminlerini yalnız Asya’da kullanabildik. Basılı saat yasal yerel saatten farklı olabiliyor. Bu sonuçları yerel doğruluk puanına katmıyoruz.")+
  ' <a href="calendar/review/combined-noon.json">JSON</a></p><div id="combinedNoon"></div></details>'+
  '<details id="ditibRelayStudy"><summary>'+t("Local calendars in Germany and France · 2026","Almanya ve Fransa’da yerel takvimler · 2026")+' · <span id="ditibRelayLimit"></span></summary><p>'+
  t("Weil am Rhein attributes its 104 available days to Diyanet. Three DİTİB mosques use MAWAQIT to publish their calendars. Their calculation settings are unconfirmed. We used the catalog city points, including central Frankfurt for Höchst. The linked PDFs can change year.",
    "Weil am Rhein, verisi bulunan 104 gün için kaynak olarak Diyanet’i gösteriyor. Diğer üç DİTİB camisinin MAWAQIT takvimlerinde hesaplama ayarlarını doğrulayamadık. Höchst için Frankfurt merkezi dahil katalog şehir noktalarını kullandık. Bağlantılardaki PDF’lerin yılı değişebilir.")+
  '</p><div id="ditibRelayTable"></div><p>'+
  t("Only Torcy triggered the adjustment. Using 13–19 June, the offline trial moved the 30 June anchor three minutes earlier at dawn and two later at night. From July through December all 184 days matched within one minute at every event. This separate replay does not extend the 2027 API.",
    "Yalnız Torcy’de düzeltme devreye girdi. 13–19 Haziran verisiyle 30 Haziran referansında imsak üç dakika erkene, yatsı iki dakika ileriye kaydı. Temmuzdan yıl sonuna kadar 184 günün tamamında her vakit bir dakika içinde kaldı. Bu ayrı deneme 2027 işlevinin kapsamını genişletmiyor.")+
  '</p><p>'+t("Torcy’s 186 March times were 59–60 minutes early. The local row adds one hour to those printed times. Independent solar transit plus five minutes confirmed the noon gap throughout March. Herten lists Fajr exactly 30 minutes before sunrise every day. We kept both patterns in the annual rows and excluded all four calendars from the primary score.",
    "Torcy’de marttaki 186 vakit 59–60 dakika erkendi. Yerel saat satırında yalnız bu basılı saatlere bir saat ekledik. Bağımsız güneş öğlesine beş dakika eklediğimizde de ay boyunca öğle farkını doğruladık. Herten’de sabah her gün güneşten tam 30 dakika önce yazılı. Her iki örüntüyü yıllık satırlarda koruduk. Dört takvimi de ana puandan ayrı tuttuk.")+
  ' <a href="https://www.service-public.gouv.fr/particuliers/actualites/A18820?lang=fr">Service Public</a> · <a href="calendar/review/ditib-relay.json">JSON</a></p></details>'+
  '<details id="intervalDetails"><summary>'+t("Do the intervals agree when the clocks differ?","Saatler farklıyken vakitler arasındaki süreler uyuşuyor mu?")+'</summary><p>'+
  t("A common shift cancels when we subtract the start time from the end time. Both archives give the same durations. These scores do not count towards the 99% clock target.",
  "Başlangıç saatini bitiş saatinden çıkarınca ortak saat farkı ortadan kalkar. İki arşivde de süreler aynı. Bu oranları %99 saat uyumu hedefine dahil etmiyoruz.")+
  ' <a href="calendar/review/annual-intervals.csv">CSV · 750</a></p><h4 id="intervalLimit"></h4><div id="intervalStudy"></div><p>'+
  t("Mandorah’s printed noon is about one hour ahead of the local solar calculation including the five-minute allowance on 1 January–3 April and 3 October–31 December. All six intervals agree within a minute all year.",
  "Mandorah’da 1 Ocak–3 Nisan ve 3 Ekim–31 Aralık arasında basılı öğle vakti, beş dakika pay eklenen yerel güneş hesabından yaklaşık bir saat ileride. Altı süre de bütün yıl bir dakika içinde.")+
  ' <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">Northern Territory</a></p><p>'+
  t("Namir’s noon differs by about an hour all year. At ±1 minute the morning interval misses from 26 April to 17 August and the evening interval from 1 May to 14 August. A common shift cannot fix these durations.",
  "Namir’de öğle farkı yıl boyunca yaklaşık bir saat. İmsak ile güneş arasındaki süre 26 Nisan–17 Ağustos, akşam ile yatsı arasındaki süre 1 Mayıs–14 Ağustos arasında ±1 dakika dışında. Ortak bir saat değişikliği bu süreleri düzeltemez.")+
  ' <a href="https://data.iana.org/time-zones/tzdb/zone1970.tab">IANA · Asia/Hovd</a></p></details><p>'+t("Sample / catalog counts locations. Nuuk has 308 days and Inuvik 259. The other 748 locations have 365. A calendar match does not establish accuracy at unsampled locations.",
  "Örnek / katalog sütunu konum sayılarını gösterir. Nuuk’ta 308, Inuvik’te 259, kalan 748 konumda 365 gün var. Oranlar ölçülmeyen konumlara genellenemez.")+'</p>'+
  '<details id="allCountries" '+(open?"open":"")+'><summary>'+t("All countries and territories","Tüm ülkeler ve bölgeler")+' · <span id="countryCount"></span></summary><div class="report-controls">'+
  '<input type="search" id="countrySearch" aria-label="'+t("Country","Ülke")+'" placeholder="'+t("Country or code","Ülke veya kod")+'"><select id="continentFilter" aria-label="'+t("Continent","Kıta")+'">'+["all","AF","AS","EU","NA","SA","OC"].map(r=>'<option value="'+r+'" '+(r===area?"selected":"")+'>'+(regionLabels()[r]||t("All continents","Tüm kıtalar"))+'</option>').join("")+
  '</select></div><div id="countryTable"></div></details><p><a href="'+methodLink("diyanet")+'">'+t("Diyanet sources and regional rules →","Diyanet kaynakları ve bölgesel kurallar →")+'</a></p></section>'+
  '<section class="panel" id="validation"><h2>'+t("Regional checks","Bölgesel kontroller")+'</h2><p>'+
  t("Each trial is paired with its baseline. Neutral cells describe experiments only. They do not change the main scores or the app.",
  "Her denemeyi başlangıç sonucuyla birlikte gösteriyoruz. Nötr renkli deney sonuçları ana puanları ve uygulamadaki vakitleri değiştirmiyor.")+
  '</p>'+
  '<h3 id="clockStudy">Diyanet · 2027 · '+t("Original archive studies","İlk arşiv incelemeleri")+'</h3>'+
  '<details id="worldPairs"><summary>'+t("Diyanet · which city and prayer pairs fall below 99%?","Diyanet · hangi şehir ve vakit çiftleri %99 altında?")+'</summary><p>'+
  t("For each of 750 places we checked each of the six prayers separately. A complete year needs 362 matches in 365 days. Lower failure counts are better. The second comparison adjusts only verified civil clock differences. The last two trials use the same corrections with different dawn transitions. The retain-close trial keeps moving-sun-first within one minute of autumn-dawn. The two incomplete Maghrib series in Nuuk and Inuvik count separately.",
    "750 konumda altı vakti ayrı ayrı sınadık. Tam bir yılda 365 günün en az 362’si eşleşmeli. Hedef altında kalan çift sayısının düşük olması daha iyi. İkinci karşılaştırmada yalnız doğrulanan yerel saat farklarını düzelttik. Son iki denemede aynı düzeltmelerle farklı imsak geçişlerini sınadık. Son deneme, autumn-dawn ile fark en fazla bir dakikaysa moving-sun-first sonucunu korur. Nuuk ve Inuvik’te eksik olan iki akşam serisini ayrıca gösterdik.")+
  '</p><div id="worldPairsTable"></div><h4>'+t("Below target in any comparison or incomplete","En az bir karşılaştırmada hedef altında veya eksik")+'</h4><div id="worldMissesTable"></div><p>'+[1,2,3].map(n=>'<a href="calendar/review/world62'+(n===1?"":"-"+n)+'.json">±'+n+' JSON</a>').join(" · ")+'</p></details>'+
  '<details id="regionChecks63"><summary>'+t("Could a different location or clock explain the gaps?","Farkı başka bir konum veya yerel saat açıklayabilir mi?")+'</summary>'+
  '<h4>Ufa · Ramenskoye</h4><p>'+t("For estimated twilight only, taking earlier dawn and later night across two points per city recovered 327 times at ±3 minutes. All 4,380 times then matched within three minutes. The second points were chosen after inspecting the data. In six other cities we tested 24 displacements per city. Six of 144 comparisons lost matches at ±3 minutes, all in Saint Petersburg. We kept the original points.",
  "Yalnız takdir döneminde şehir başına iki noktadan erken imsağı ve geç yatsıyı seçince 327 vakit ±3 dakika içine girdi. Böylece 4.380 vaktin tamamı bu aralıkta kaldı. İkinci noktaları sonuçları gördükten sonra seçtik. Altı başka şehirde şehir başına 24 konum değişikliği denedik. 144 karşılaştırmanın altısında ±3 dakikada eşleşme kaybettik. Altısı da Sankt-Peterburg’da. İlk noktaları koruduk.")+
  ' <a href="https://www.gorodufa.ru/contacts/">Уфа</a> · <a href="https://prav.io/refs/addresses/categories/adm/bashkortostan/ufa/administraciya-ufa-prospekt-oktyabrya-120">Prav.io</a> · <a href="https://mosregdata.ru/card/settlement/one/28">Раменское</a> · <a href="calendar/review/ufa63.json">JSON</a> · <a href="calendar/review/russia64.json">144 '+t("comparisons","karşılaştırma")+'</a></p>'+
  '<h4>Hargeysa</h4><p>'+t("The OCHA city record is 163 m from the catalog point. Of 431 settlements in the district, 97 met 99% for every event at ±3 minutes. The nearest was 31.84 km away. We retained the city location.",
  "OCHA şehir kaydı katalogdan 163 m uzakta. İlçedeki 431 yerleşimden 97’si her vakitte ±3 dakikada %99’a ulaştı. Bunların en yakını 31,84 km uzaktaydı. Şehrin konumunu koruduk.")+
  ' <a href="https://data.humdata.org/dataset/cod-st-som">OCHA</a> · <a href="https://www.mdpi.com/2071-1050/15/10/8192">GIS</a> · <a href="calendar/review/hargeisa63.json">JSON</a></p>'+
  '<h4>Govi-Altai</h4><p>'+t("All 2,190 differences were 59–61 minutes. IANA and a 2017 election report support UTC+8. The aviation table lists UTC+7 for ZMAT. Until the civil time is confirmed we keep the differences in the scores.",
  "2.190 farkın tamamı 59–61 dakika. IANA ve 2017 seçim haberi UTC+8’i destekliyor. Havacılık tablosunda ZMAT için UTC+7 yazıyor. Sivil saat kesinleşene kadar farklar puanlara dahil.")+
  ' <a href="https://www.iana.org/time-zones/releases">IANA</a> · <a href="https://mongolia.gogo.mn/r/806d6">GoGo</a> · <a href="https://ais.mn/files/aip/eAIP/2024-12-31/html/eSUP/ZM-eSUP-24-02-mn-MN.html">ZMAT</a> · <a href="calendar/review/altai63.json">JSON</a></p></details>'+
  '<details id="marlStudy"><summary>'+t("Hamm (Marl) · one name, two possible areas","Hamm (Marl) · tek ad, iki olası bölge")+'</summary><p>'+
  t("The archive identifies district 10200 as Hamm (Marl). Parts of the former municipality went to Marl and Haltern. The first date without a modelled dawn is 23 May in Marl-Hamm and 22 May at three points in Haltern. That one-day change affects the seasonal estimates for both dawn and night.",
   "Arşivde 10200 numaralı konum Hamm (Marl) olarak geçiyor. Eski Hamm belediyesinin toprakları Marl ve Haltern arasında paylaştırıldı. Modelde imsak geçişinin bulunmadığı ilk tarih Marl-Hamm’da 23 Mayıs, Haltern’deki üç noktada 22 Mayıs. Bir günlük fark hem imsak hem yatsı takdirini etkiliyor.")+
  '</p><div id="marlRows"></div><p>'+t("All three Haltern points recover 246 matches within one minute, but each changes previously exact results. The authority’s reference point is unknown. We kept U3YA6 and all 246 misses in the main table.",
   "Haltern’deki üç nokta da 246 vakti bir dakika içine getiriyor. Her birinde önceki birebir sonuçların bir kısmı değişiyor. Kurumun referans noktası bilinmiyor. Ana tabloda U3YA6 konumunu ve 246 farkı koruduk.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times">Diyanet 10200</a> · <a href="https://recht.nrw.de/system/files/BH/4050-562.htm">NRW §§ 9–11</a> · <a href="https://www.haltern-am-see.de/bso?id=12224&amp;seite=angebot">Haltern am See</a> · <a href="https://marl.de/fileadmin/user_upload/240705-EHZK-Gesamtfassung.pdf#page=82">Marl</a> · <a href="calendar/review/marl-hamm.json">JSON</a></p></details>'+
  '<details id="marl80"><summary>'+t("Marl-Hamm · can daytime clocks identify the point?","Marl-Hamm · gündüz vakitleri noktayı belirleyebilir mi?")+'</summary><p>'+
  t("We ranked 11 points using only sunrise, Dhuhr, Asr and Maghrib in January–March 2027. Hamm-Bossendorf led with 356 of 360 exact matches. All four leading points near Haltern also matched all 246 May–August Fajr and Isha times within one minute.",
    "11 noktayı yalnızca Ocak–Mart 2027 dönemindeki güneş, öğle, ikindi ve akşam vakitlerine göre sıraladık. Hamm-Bossendorf 360 vaktin 356’sında birebir eşleşerek ilk sıraya çıktı. Haltern çevresindeki ilk dört noktanın hepsi mayıs–ağustos dönemindeki 246 imsak ve yatsıyı bir dakika içinde karşıladı.")+
  '</p><div id="marl80Rows"></div><p>'+t("The catalog missed 246 times by more than one minute and 230 by more than three minutes over the year. Each of the four alternatives lost at least one exact match. The published Qibla angle and time cannot distinguish Marl from Hamm. We kept U3YA6 unchanged.",
    "Katalog noktasında yıl boyunca 246 vakit bir dakikayı, 230 vakit üç dakikayı aştı. Dört alternatifin her biri en az bir birebir eşleşmeyi kaybetti. Yayımlanan kıble açısı ve saati Marl ile Hamm’ı ayırt etmeye yetmiyor. U3YA6’yı koruduk.")+
  '</p><p>'+t("Compare 22 May in the calculator","22 Mayıs’ı hesaplayıcıda karşılaştırın")+' · <a href="'+urlFor("calculator.html")+'&amp;marlPoint=catalog&amp;date=2027-05-22">U3YA6</a> · <a href="'+urlFor("calculator.html")+'&amp;marlPoint=geoHamm&amp;date=2027-05-22">Hamm (GeoNames)</a></p>'+
  '<p><a href="https://mapcarta.com/18168156">Hamm (OSM)</a> · <a href="https://www.geonames.org/2911239/hamm.html">GeoNames</a> · <a href="calendar/review/marl80.json">JSON</a></p></details>'+
  '<details id="marlBoundary"><summary>'+t("Marl-Hamm · why one day changes summer estimates","Marl-Hamm · bir gün yaz takdirini nasıl değiştiriyor?")+'</summary><p>'+
  t("On 22 May 2027 the Sun reached 18.026° below the horizon at Marl-Hamm and 17.986° at Hamm in Haltern, 5.21 km away. That changes which night supplies the summer ratio. The dates differed in three of eleven years checked with JPL DE421. Only 2027 has a timetable in this study.",
    "22 Mayıs 2027’de Güneş ufkun altına Marl-Hamm’da 18,026°, 5,21 km uzaktaki Haltern’e bağlı Hamm’da 17,986° indi. Böylece yaz oranına esas alınan gece değişti. JPL DE421 ile incelediğimiz 11 yılın üçünde geçiş günü farklıydı. Burada yalnız 2027 için takvim karşılaştırması var.")+
  '</p><p>'+t("Using Hamm for Fajr and Isha alone recovered all 246 one-minute misses. Applying the same displacement to 38 other German cities, even keeping close times, lost 2,001 three-minute matches. Neither the catalog point nor the default changed.",
    "Yalnız imsak ve yatsı için Hamm noktasını denediğimizde bir dakika dışındaki 246 vakti geri kazandık. Aynı kaymayı diğer 38 Alman şehrinde deneyince yakın saatleri korusak bile üç dakika içindeki 2.001 eşleşme kayboldu. Katalog noktası ve varsayılan hesap korunuyor.")+
  ' <a href="https://www.geonames.org/2911239/hamm.html">GeoNames</a> · <a href="https://www.ditib.de/default.php/contact/default.php?13=&amp;abc=M&amp;filter=alphabet&amp;id=13&amp;lang=de">DİTİB</a> · <a href="calendar/review/marl-solar62.json">JPL</a> · <a href="calendar/review/marl62.json">JSON</a></p></details>'+
  '<details id="pointBiasStudy"><summary>'+t("Asia and Oceania · within one minute, but consistently early or late","Asya ve Okyanusya · bir dakika içinde kalan yönlü farklar")+'</summary><p>'+
  t("We checked all 272 sites. Using council buildings as proxies gained 431 exact matches in Clarence with no loss. The same choice lost 74 exact matches in Knox and 87 in Salisbury. A different point in Yangibozor lost 160 matches within one minute. No points changed.",
   "272 konumu taradık. Belediye binasını referans almak Clarence’ta kayıpsız 431 birebir eşleşme kazandırdı. Aynı seçim Knox’ta 74, Salisbury’de 87 birebir eşleşmeyi kaybettirdi. Yangibozor’da alternatif nokta 160 vakti bir dakika sınırının dışına çıkardı. Noktaları değiştirmedik.")+
  ' <a href="https://www.ccc.tas.gov.au/your-council/governance/customer-service-charter/">Clarence</a> · <a href="https://mapcarta.com/W24411987">Knox</a> · <a href="https://mapcarta.com/W1015354137">Salisbury</a> · <a href="https://www.wikidata.org/wiki/Q4537930">Yangibozor</a> · <a href="calendar/review/asia-point-bias.json">JSON</a></p></details>'+
  '<h4 id="noonTest">'+t("Can one noon predict the archive clock?","Bir öğle vakti arşiv saatini açıklayabilir mi?")+' · <span id="noonWindow"></span></h4><p>'+
  t("At each location we compared 1 January 2027 Dhuhr with an independent solar transit plus five minutes. We tested the inferred hour difference on the remaining 364 days. For five Australian sites the seasonal test uses the Sydney summer dates. This reconstructs the printed clock only. The local schedule stays unchanged.",
  "Her konumda 1 Ocak 2027 öğlesini bağımsız hesaplanan güneş öğlesine beş dakika ekleyerek kontrol ettik. Çıkan saat farkını kalan 364 günde sınadık. Avustralya’daki beş noktada mevsim denemesi Sidney’in yaz saati tarihlerini kullanıyor. Bu yalnızca basılı saati tahmin ediyor. Yerel vakitler değişmedi.")+
  ' <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a> · <a href="calendar/review/first-noon.json">JSON</a></p><div id="noonForecast"></div>'+
  '<details id="indexedStudy"><summary>'+t("Did the clock differ in 2026?","2026’da saat farkı var mıydı?")+'</summary><p id="indexedScope"></p><p>'+
  t("For each complete 2026 row indexed from a Diyanet page, we checked the same month and day in our 2027 archive. Each year uses its own solar calculation and the same catalog point. The 2027 Sydney daylight saving dates only group the Australian pairs. Local clocks are unchanged. Repeated rows count once. These partial observations cannot establish annual accuracy or why a clock changed.",
  "Diyanet sayfalarından arama dizinine giren her tam 2026 satırını, 2027 arşivindeki aynı ay ve günle eşleştirdik. Her yılı kendi Güneş konumuyla, aynı katalog noktasında hesapladık. Sidney’in 2027 yaz saati tarihleri yalnızca Avustralya örneklerini grupluyor. Yerel saati değiştirmedik. Tekrarlanan satırları bir kez saydık. Bu kısmi veriler yıllık uyumu veya saatin neden değiştiğini göstermiyor.")+
  ' <a href="calendar/review/indexed-clocks.json">JSON</a></p><div id="indexedTable"></div><h4>'+t("Same dates, different 2027 clocks","Aynı tarihlerde iki farklı 2027 saati")+'</h4><p>'+
  t("For Jargalant (15507), all 594 indexed times are exactly one hour later than the archived times. Both rows use the same local calculation for the same 99 dates. The index cannot establish when or why the source changed. The annual exports above now verify the difference across all 365 days.",
  "Jargalant (15507) için dizindeki 594 vakit arşivden tam bir saat ileride. İki satırda aynı 99 tarih ve aynı yerel hesap kullanıldı. Dizinden farkın ne zaman ve neden oluştuğunu belirleyemiyoruz. Yukarıdaki yıllık dosyalar farkı 365 günün tamamında doğruluyor.")+
  '</p><div id="clockDifferences"></div></details>'+
  '<details id="noonSensitivity"><summary>'+t("January vs July and the remaining differences","Ocak ve temmuz karşılaştırması ve kalan farklar")+'</summary><p>'+
  t("We excluded both 1 January and 1 July. For each clock rule we show the lowest of the six rates on the same 363 days. We also compared all 15 intervals between pairs of events. A common shift is possible when the largest and smallest signed errors differ by no more than twice the tolerance. That test does not determine the correct local time.",
  "1 Ocak ve 1 Temmuz’u dışarıda bıraktık. Her saat kuralı için aynı 363 günde altı vaktin en düşük oranını gösteriyoruz. Ayrıca vakit çiftleri arasındaki 15 süreyi karşılaştırdık. İşaretli farkların en büyüğüyle en küçüğü arasındaki mesafe toleransın iki katını aşmıyorsa tek bir kaydırma altı vakti de toleransa sokabilir. Bu test doğru yerel saati belirlemez.")+
  '</p><div id="noonMonths"></div><h4>'+t("Seasonal test · misses beyond ±3 min on 2 Jan–31 Dec","Mevsim denemesi · 2 Ocak–31 Aralık’ta ±3 dk dışı")+'</h4><div id="noonRemainder"></div></details>'+
  '<details><summary>'+t("Earlier one-minute checks","Önceki bir dakikalık kontroller")+'</summary><p>'+
  t("We used only noon on 1 January to identify a possible one-hour clock difference at 10 sites in Mongolia, two in Georgia and five in Australia. The shorter rows test 2 January to 31 December independently of that selection. All 272 sites remain in the comparison. Australian differences follow the southern daylight saving season even where local clocks stay fixed.",
  "Yalnız 1 Ocak öğle vaktinden hareketle Moğolistan’da 10, Gürcistan’da iki ve Avustralya’da beş konumda olası bir saat farkı belirledik. Daha kısa satırlarda 2 Ocak–31 Aralık dönemini ayrıca sınadık. 272 konumun tamamı karşılaştırmada kaldı. Avustralya’da yerel saat sabitken bile fark güneydeki yaz saati dönemini izliyor.")+
  '</p><div id="clocks"></div></details><h3>'+t("Can the other five times explain the gap?","Farkı diğer beş vakit açıklıyor mu?")+'</h3><p>'+
  t("For each prayer we hide its printed time. If at least three other events differ by 59–61 minutes in the same direction, we test a one-hour shift for that prayer. No country, time zone or seasonal dates enter this test. It needs the same day’s published calendar, so it cannot forecast local times.",
    "Her vakti sırayla sakladık. Diğer beş vaktin en az üçünde aynı yönde 59–61 dakika fark varsa saklı vakit için bir saatlik kaymayı sınadık. Bu test ülke, saat dilimi veya yaz saati tarihlerini kullanmıyor. Aynı günün basılı takvimine ihtiyaç duyduğu için gelecekteki vakitleri hesaplayamaz.")+
  '</p><div id="peerClocks"></div><p>'+
  t("The diagnostic flags 19 of 750 sites. In Oceania all six events agree after this check. In Asia 836 dawns still differ. Requiring all five votes instead of three removes 114 gains for each daytime event and eight for Isha in Namir, Mongolia. On 503 Asian days no single offset can bring all six times within one minute.",
    "Test 750 konumun 19’unda kayma gösterdi. Okyanusya’da bu kontrol sonrası altı vakit de uyuyor. Asya’da 836 sabah farkı kaldı. Üç yerine beş vaktin de aynı yönde olmasını istediğimizde Moğolistan’ın Namir yerleşiminde dört gündüz vaktinin her birinde 114, yatsıda sekiz kazanım kayboluyor. Asya’da 503 konum-günde tek bir saat düzeltmesiyle altı vakti birden bir dakika içine getirmek mümkün değil.")+
  ' <a href="calendar/review/clock-consensus.json">JSON</a></p><p>'+
  t("We used PyEphem to calculate local solar transit plus five minutes on 273,587 dates, independently of our engine. Printed noon differs by 59–61 minutes on 4,380 Asian and 915 Oceanian location-days. Even if every other date matched, keeping local noon within a minute of this rule caps raw agreement at 95.08% and 91.05%. Positive means later in the archive.",
  "PyEphem ile 273.587 konum-günde Güneş’in yerel meridyen geçişine beş dakika ekledik. Bu bağımsız hesapla basılı öğle arasında Asya’da 4.380, Okyanusya’da 915 konum-günde 59–61 dakika fark var. Yerel öğleyi bu kuralın bir dakika içinde tutarsak diğer tüm günler eşleşse bile ham uyum en çok %95,08 ve %91,05 olur. Artı işareti arşiv saatinin daha geç olduğunu gösterir.")+
  ' <a href="calendar/review/noon-control.json">JSON</a></p>'+noonControl()+clockCeilings()+'<p>'+
  t("The archive comparison still falls below target. An hour shift is unsafe for local schedules. Even after alignment, 836 Asian dawns differ, including 323 in Pingxiang, Jiangxi.",
  "Ham arşiv karşılaştırması hâlâ hedefin altında. Yerel vakitleri bir saat kaydırmak güvenli değil. Saat farkı ayrıldıktan sonra bile Asya’da 836 sabah vakti farklı. Bunların 323’ü Jiangxi’deki Pingxiang’da.")+
  ' <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a> · <a href="https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/">IANA</a> · <a href="https://time.is/Gagra">Gagra</a> · <a href="https://time.is/Gali">Gali</a></p>'+
  '<h4 id="altayIdentity">'+t("Which Altay is in the archive?","Arşivde hangi Altay var?")+'</h4><p>'+
  t("The menu separates Govi Altay (15521, AP9XQ) from Bayan Ölgii (15512, 3A9RX). We checked 60 catalog locations and a third namesake in Khovd at two offsets. Only AP9XQ at UTC+7 reproduced all 2,190 readings within one minute. Neither namesake matched any reading at either offset. This identifies the archive entry without resolving the civil time dispute. Search by province or ID.",
  "Menüde Govi Altay (15521, AP9XQ) ile Bayan Ölgii (15512, 3A9RX) ayrı. İki saat farkıyla 60 katalog konumunu ve Hovd’daki bir başka Altay’ı sınadık. 2.190 vaktin tamamını bir dakika içinde yalnızca UTC+7 ile AP9XQ karşıladı. Diğer iki adaşta iki saat farkında da eşleşme olmadı. Bu sonuç arşiv kaydını belirliyor. Resmî yerel saat hâlâ belirsiz. Aramada il adını veya kimliği kullanın.")+
  ' <a href="https://altai.bo.gov.mn/zdtg-taniltsuulga/">Bayan Ölgii</a> · <a href="https://govi-altai.gazar.gov.mn/?p=2490">Govi Altay</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15521/altay-govi-altay-prayer-times">Diyanet 15521</a> · <a href="calendar/review/clock-identities.json">JSON</a></p>'+
  '<h4>'+t("Which clock fits western Mongolia?","Batı Moğolistan’da hangi saat geçerli?")+'</h4><p>'+
  t("The 2026 aviation tables use UTC+7 for airports in Govi-Altai and Zavkhan. We tried this clock on the 2027 archive while keeping coordinates fixed. Altai gained 365 matches per event. Both entries for Uliastai lost 365 per event. Counting each city once gives a tie. Airport tables do not establish local civil time. We kept UTC+8 in both cities.",
  "2026 havacılık tabloları Govi-Altay ve Zavhan’daki havaalanları için UTC+7 kullanıyor. 2027 arşivinde koordinatları sabit tutarak bu saati denedik. Altay’da her vakit için 365 eşleşme kazandık. Uliastay’ın iki kaydında da her vakit için 365 eşleşme kaybettik. Her şehri bir kez sayınca kazanç ve kayıp eşit. Havaalanı tabloları şehirde kullanılan saati kesinleştirmiyor. İki şehirde de UTC+8’i koruduk.")+
  ' <a href="https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html">AIP SUP 02/25</a> · <a href="https://github.com/eggert/tz/blob/main/asia#L2770-L2799">tzdb</a> · <a href="calendar/review/mongolia.json">JSON</a></p>'+
  '<h4>'+t("Can a wrong point still match the timetable?","Yanlış konumla takvim tutabilir mi?")+'</h4><p>'+
  t("Yes. At Burnside, Australia, an external point about 684 km away and a different clock together matched all 2,190 times. Using the point alone lost all 2,190. A good match cannot establish a location.",
  "Evet. Avustralya’daki Burnside için dış modelin yaklaşık 684 km uzaktaki noktası başka bir saat dilimiyle birlikte 2.190 vaktin tamamını tutturdu. Yalnız noktayı değiştirmek ise 2.190 eşleşmenin tamamını kaybettirdi. Takvim uyumu konumu doğrulamıyor.")+
  '</p><p>'+t("We compared Mihrab’s model with our original calculation on the same 709 of 750 sites. The external model uses timetable data, so this is a diagnostic. We found no external point for 39 sites and could not uniquely match two more. The main report keeps all 750.",
  "Mihrab modeliyle kendi hesabımızı 750 konumun aynı 709’unda karşılaştırdık. Dış model takvim verisi kullandığı için bu bir tanı çalışması. 39 konumun dış modelde noktası yok, iki konumun eşleşmesi belirsiz. Ana rapor 750 konumu koruyor.")+
  '</p><div id="pointChecks"></div><p>'+
  t("The last row in each region keeps our point and compensates for the longitude difference at four minutes per degree, rounded to the closest quarter hour. It recovered 5,490 clocks in Oceania but lost 4,260 worldwide. Local schedules do not use these shifts.",
  "Her bölgenin son satırında konumumuzu koruyup boylam farkını derece başına dört dakikayla hesapladık ve en yakın çeyrek saate yuvarladık. Bu deneme Okyanusya’da 5.490 vakti geri kazandırdı ancak dünya genelinde 4.260 uyumlu sonucu bozdu. Yerel hesaplarda bu kaydırmayı uygulamıyoruz.")+
  ' <a href="https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md">Mihrab</a> · <a href="https://www.macdonnell.nt.gov.au/our-communities/santa-teresa.aspx">Santa Teresa</a> · <a href="calendar/review/table-points.json">JSON</a></p>'+
  '<p>'+t("In 13 Asian locations east of 120° E all 28,470 times already matched within one minute. Sampling each event separately lost one Isha match in Pyongyang. We kept the existing rule.","120° doğu boylamının doğusundaki 13 Asya konumunda 28.470 vaktin tamamı bir dakika içindeydi. Güneş konumunu her vakit için ayrı örneklemek Pyongyang’da bir yatsı eşleşmesini kaybettirdi. Mevcut kuralı koruduk.")+'</p>'+
  '<details id="dateLineStudy"><summary>'+t("Tonga and Samoa · which day supplies the solar position?","Tonga ve Samoa · Güneş konumu hangi günden alınmalı?")+'</summary><p>'+
  t("Solar noon in Nuku‘alofa and Apia is close to midnight UTC. The world profile still counts minutes from the preceding UTC date, but now samples the Sun at 00:00 UTC on the requested date. It previously sampled nearly a day before transit. Among 8,490 catalog entries only these two changed in 2027.",
  "Nuku‘alofa ve Apia’da Güneş öğlesi UTC ile gece yarısına yakın. Dünya profilinde dakikaları önceki UTC gününden saymaya devam ediyoruz. Artık Güneş konumunu istenen tarihte UTC 00.00’da alıyoruz. Önceki hesap öğleden yaklaşık bir gün önceki konumu kullanıyordu. 2027’de 8.490 katalog kaydından yalnızca bu ikisi değişti.")+
  '</p><p>'+t("After the separate clock review, all 61,320 readings across 28 Oceanian sites stay within one minute in 2027. Exact matches rise from 56,229 to 57,695. Each row covers 10,220 days. The table uses a fixed one-minute window.",
  "Ayrı saat kontrolünden sonra 2027’de Okyanusya’daki 28 konumun 61.320 vaktinin tamamı bir dakika içinde kalıyor. Birebir eşleşmeler 56.229’dan 57.695’e çıktı. Tabloda her satır 10.220 günü kapsıyor. Sınır sabit bir dakika.")+
  '</p><div id="dateLineRows"></div><p>'+t("We also compared 6,577 valid local days in nine selected years against PyEphem and JPL DE421 with the same margins. Both gave the same result within one minute. Of 39,462 events, 38 more sunsets and 86 more night prayers in Tonga reached ±1 minute with no losses at this threshold. Samoa skipped 30 December 2011. Only 2027 has a Diyanet comparison here.",
  "Seçilen dokuz yılda 6.577 geçerli yerel günü aynı paylarla PyEphem ve JPL DE421 ile ayrıca karşılaştırdık. İki model de bir dakikalık sınırda aynı sayıları verdi. 39.462 vakitte Tonga’da 38 akşam ve 86 yatsı daha ±1 dakikaya girdi. Bu eşikte kayıp yok. Samoa’da 30 Aralık 2011 yaşanmadı. Buradaki Diyanet karşılaştırması yalnızca 2027’yi kapsıyor.")+
  ' <a href="https://mcil.gov.ws/wp-content/uploads/2023/10/International-Date-Line-Act-2011.pdf#page=2">Samoa</a> · <a href="https://ago.gov.to/cms/images/LEGISLATION/PRINCIPAL/1903/1903-0006/InterpretationAct_3.pdf#page=14">Tonga</a> · <a href="https://rhodesmill.org/pyephem/">PyEphem</a> · <a href="calendar/review/date-line.json">JSON</a> · <a href="calendar/review/date-line-sky.json">DE421</a></p></details>'+
  '<details id="archiveHorizon"><summary>'+t("Pingxiang · a separate check using astronomical sunrise and sunset","Pingxiang · astronomik doğuş ve batış ile ayrı kontrol")+'</summary><p>'+
  t("Across 102 archived locations, only Jiangxi met the screen for a 90–300 second shift with sunrise and sunset offsets agreeing within 60 seconds. On 24 December 2026 the separately listed astronomical events were 113 and 129 seconds later than PyEphem. In Guangxi the gaps were 11 and 3 seconds. Applying the rounded two-minute midpoint difference to Jiangxi raises the 2027 replay from 260 to 2,190 matches within one minute. Both years come from the same publisher and we already knew the discrepancy. We did not change local times, coordinates or scores.",
  "102 arşiv konumunda yalnız Jiangxi’de ortalama fark 90–300 saniye arasında kaldı ve doğuş ile batış farkları birbirine 60 saniyeden yakındı. 24 Aralık 2026’da ayrıca listelenen astronomik doğuş ve batış PyEphem hesabından 113 ve 129 saniye sonraydı. Guangxi’de farklar 11 ve 3 saniyeydi. Jiangxi’de ortalama farkı iki dakikaya yuvarlayıp uygulayınca 2027 denemesinde ±1 dakika eşleşmesi 260’tan 2.190’a çıktı. İki yılın kaynağı aynı ve farkı önceden biliyorduk. Yerel saatler, koordinatlar ve puanlar değişmedi.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times">12533</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12532/pingxiang-gzar-prayer-times">12532</a> · <a href="https://gml.noaa.gov/grad/solcalc/calcdetails.html">NOAA</a> · <a href="calendar/review/archive-horizon.json">JSON</a></p></details>'+
  '<p>'+t("The separately labelled astronomical fields reproduce ordinary sunrise and Maghrib with seven-minute margins at 100 of 102 sites. Reykjavík and Trondheim also require the five-hour minimum day. Reversing the margins on the ordinary times produces the same screening decision at all 102 sites. These fields cannot independently confirm the longitude.",
  "Ayrı listelenen astronomik saatlere yedişer dakika pay uygulayınca 102 konumun 100’ünde doğuş ve akşam saatleri birebir elde ediliyor. Reykjavík ve Trondheim’da ayrıca beş saatlik asgari gündüz kuralı gerekiyor. Normal saatlerden payları geri alınca 102 konumda da aynı tarama sonucu çıktı. Bu alanlar boylamı bağımsız olarak doğrulamıyor.")+
  ' <a href="calendar/review/calendar-crosschecks.json">JSON</a></p>'+
  '<h4>Pingxiang · 萍乡 · SXHWY</h4><p>'+
  t("The fitted longitude of 113.38° E is west of the municipality’s reported range, 113°35′–114°17′ E. Both the fit and a test at the westernmost longitude matched all 2,190 times within a minute. Only 435 were exact at that longitude, compared with 2,186 at the fit. Neither establishes the city centre. We kept the Jiangxi point and ID.",
  "Takvimden çıkarılan 113,38° doğu boylamı, belediye için verilen 113°35′–114°17′ doğu aralığının batısında. Hem bu noktada hem batı sınırının boylamında 2.190 vaktin tamamı bir dakika içindeydi. Sınır boylamında 435, takvimden çıkarılan noktada 2.186 birebir eşleşme var. İki sonuç da şehir merkezini belirlemiyor. Jiangxi noktasını ve kimliğini koruduk.")+
  ' <a href="https://www.weather.com.cn/cityintro/101240901.shtml">中国天气网</a> · <a href="https://szjyzx.nchu.edu.cn/sqjy/sqzl/gk/content_127351">南昌航空大学</a> · <a href="https://www.geonames.org/1798654/">GeoNames</a> · <a href="calendar/review/pingxiang.json">JSON</a></p><div id="pingxiang"></div>'+
  '<details id="pingxiangMapStudy"><summary>'+t("Pingxiang · which districts can match all six events?","Pingxiang · altı vakit hangi ilçelerde uyuşuyor?")+'</summary><p>'+
  t("The catalog point falls in Anyuan on this map. The earlier western test paired the city latitude with the western limit of the whole municipality. That combination lies outside the mapped polygons, as does the longitude fitted to the calendar.",
    "Bu haritada katalog noktası Anyuan’da. Önceki batı sınırı denemesinde şehir merkezinin enlemini belediyenin batı uç boylamıyla birleştirdik. Hem bu nokta hem de takvime göre seçilen nokta haritadaki ilçe sınırlarının dışında kalıyor.")+
  '</p><p>'+t("We sampled a 0.005° grid. At each point we counted days within one minute for each event and took the lowest count. The fourth column shows the best of those minima. A point needs 362 of 365 days for every event. The exact column is a separate maximum.",
   "0,005° aralıklı her noktada vakit başına ±1 dakika içinde kalan günleri sayıp en düşük sayıyı aldık. Dördüncü sütun bu sayıların en yükseğini gösteriyor. Her vakitte 365 günün en az 362’si tutmalı. Birebir eşleşme sütunu ayrı bir en yüksek değer gösteriyor.")+
  '</p><div id="pingxiangMapRows"></div><p>'+t("Only 24 of 13,962 sampled points passed, all in Xiangdong. The closest was about 22 km from the catalog point. Map precision and coordinate conventions can affect samples near the boundary. None of the five district centres passed.",
   "Taranan 13.962 noktadan yalnızca 24’ü geçti. Hepsi Xiangdong’da, en yakını katalog noktasından yaklaşık 22 km uzakta. Haritanın hassasiyeti ve koordinat sistemi sınırdaki örnekleri etkileyebilir. Beş ilçe merkezinden hiçbiri geçmedi.")+
  '</p><p>'+t("Even 0.01° west of Anyuan’s mapped extent, Dhuhr matched on 179 days. Moving east makes this model’s already early noon earlier. We kept the original point and score.",
   "Anyuan’ın haritadaki batı sınırından 0,01° daha batıda bile öğle vakti 179 gün tuttu. Bu modelde doğuya gidildikçe zaten erken olan öğle vakti daha da erken oluyor. İlk noktayı ve puanı koruduk.")+
  '</p><p><a href="https://geo.datav.aliyun.com/areas_v3/bound/360300_full.json">DataV · 360300</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12533/prayer-time-for-pingxiang-jiangxi">Diyanet · 12533</a> · <a href="calendar/review/pingxiang-map.json">JSON</a></p></details>'+
  '<details id="chinaNoonStudy"><summary>'+t("Two cities named Pingxiang · independent solar noon","Pingxiang adlı iki şehir · bağımsız güneş öğlesi")+'</summary><p>'+
  t("For each printed Dhuhr we subtracted the unrounded solar transit plus five minutes. At the other 27 Chinese sites all 9,855 differences stayed within 90 seconds. At the Jiangxi point only 29 did. The two astronomy calculations agreed within 0.15 seconds. These seconds measure a different quantity from the rounded calendar score.",
  "Basılı öğle vaktinden yuvarlanmamış güneş geçişi ile beş dakikalık payın toplamını çıkardık. Çin’deki diğer 27 konumun 9.855 ölçümü de 90 saniye içinde kaldı. Jiangxi noktasında yalnızca 29 gün bu aralıktaydı. İki astronomi hesabı arasındaki fark 0,15 saniyeden azdı. Saniye cinsinden bu kontrol yuvarlanmış takvim puanından ayrı.")+
  '</p><div id="chinaNoon"></div><p>'+t("Even at the western limit, 242 days exceeded 40 seconds with DE421. That window allows half a minute for rounding and ten seconds for model differences. On 24–31 December 2026 all eight Jiangxi differences exceeded 90 seconds and all eight Guangxi differences stayed within 30 seconds. We retained both catalog points.",
  "Batı sınırında bile DE421 ile 242 gün 40 saniyeyi aştı. Bu sınır yuvarlama için yarım dakika, model farkı için on saniye tanıyor. 24–31 Aralık 2026’da Jiangxi’de sekiz fark da 90 saniyeyi aştı. Guangxi’de sekizi de 30 saniye içindeydi. İki katalog noktasını koruduk.")+
  '</p><p>'+t("Both Pingxiang archive URLs match the province and all 4,380 times in their respective annual files. A 2007 botanical study lists 113.83° E in Jiangxi. Reversing the last two digits to 113.38° at the catalog latitude reproduces 2,176 of 2,190 clocks exactly. We already knew the fitted value. There is no evidence the publisher copied or transposed those digits. All 1,930 misses remain.",
  "İki Pingxiang arşiv adresi doğru bölgeyi gösteriyor. Toplam 4.380 saat yıllık dosyalarla aynı. 2007 tarihli botanik çalışmasında Jiangxi için 113,83° doğu yazıyor. Katalog enleminde son iki rakamı değiştirip 113,38° kullanınca 2.190 saatin 2.176’sı birebir eşleşiyor. Bu boylamı daha önce takvimden çıkarmıştık. Kurumun bu kaynaktan aktarma yaptığı veya rakamların yer değiştirdiği kanıtlanmadı. 1.930 farkı koruduk.")+
  ' <a href="https://ir.xtbg.ac.cn/bitstream/353005/741/1/The%20relationship%20between%20geography%20and%20climate%20in%20the%20generic-level%20patterns%20of%20Chinese%20seed%20plants.pdf#page=25">2007 · 25</a> · <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12532/pingxiang-gzar-prayer-times">Guangxi</a> · <a href="calendar/review/pingxiang-archive.json">JSON</a> ·'+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times">Jiangxi</a> · <a href="calendar/review/china-transit.json">JSON</a></p>'+
  '<p>'+t("Two published positions for weather station 57786 lie within one kilometre of the catalog point. They matched 197 and 288 of 2,190 times within a minute. A hypothetical longitude of 113.38° is almost 47 km away. The apparent match does not establish a transcription error.",
    "57786 numaralı meteoroloji istasyonu için yayımlanan iki konum da katalog noktasına bir kilometreden yakın. Bir dakika içinde kalan vakit sayıları 2.190 üzerinden 197 ve 288. Varsayımsal 113,38° boylamındaki nokta yaklaşık 47 km uzakta. Takvim uyumu bir yazım hatasını kanıtlamıyor.")+
  ' <a href="https://image.data.cma.cn/static/doc/A/A.0012.0001/SURF_CHN_MUL_HOR_STATION.pdf#page=17">CMA</a> · <a href="https://qxb-img-osscache.qixin.com/qianlima/萍乡宝海锌营养科技有限公司硫酸锌搬迁升级改造项目环境影响评价文件全本公示-01（报批稿20220505）萍乡宝海锌营养科技有限公司硫酸锌搬迁升级改造项目环境影响报告书.pdf#page=154">2022 · 5.2-1</a> · <a href="calendar/review/pingxiang-station.json">JSON</a></p></details>'+
  '<p>'+t("Aihui, China · The trial places the first returning dawn before midnight using a fixed solar declination. Ending the transition immediately recovered 38 dawns in 2027, from 327/365 to 365/365. A 39th improved from one minute to exact. No other clock changed in the 750-place replay. Only one archived site tested this branch. A separate 2025–28 simulation across 3,060 locations changed 836 dawns. All followed the previous Isha by at least 153 minutes.",
  "Aihui, Çin · Deneme, Güneş’in dik açıklığını gün boyunca sabit kabul ederek ilk dönüşü gece yarısından önceye yerleştiriyor. Geçişi doğrudan bitirmek 2027’de 38 sabahı geri kazandırdı. Uyum 327/365’ten 365/365’e çıktı. Bir sabah daha bir dakika farktan birebir eşleşmeye geçti. 750 konumun kalan vakitleri aynı kaldı. Arşivde bu koşulu yalnız bir konum sağladı. 2025–28 için 3.060 konumluk ayrı simülasyonda 836 sabah değişti. Hepsi önceki yatsıdan en az 153 dakika sonraydı.")+
  ' <a href="https://mihrabhq.github.io/mihrab-methods/diyanet/">Mihrab Methods</a> · <a href="calendar/review/transition.json">JSON</a></p>'+
  '<h4>'+t("Does the Sun reach −18°? ","Güneş −18° seviyesine ulaşıyor mu? ")+'<span id="returnLimit"></span></h4><p>'+
  t("For the morning of 14 July 2027 in Aihui the trial gives 23:43 on 13 July. PyEphem and JPL DE421 put the Sun only 17.967° below the horizon at its lowest. The first rising crossing is at 23:55 on 14 July, for the next morning. A calendar match can still be an estimate.",
  "Aihui’de 14 Temmuz 2027 sabahı için deneme 13 Temmuz 23.43 veriyor. PyEphem ve JPL DE421 hesaplarına göre Güneş o gece ufkun en fazla 17,967° altına iniyor. İlk yükselen geçiş 14 Temmuz 23.55’te, ertesi sabaha ait. Takvimle eşleşen bir vakit yine de takdir olabilir.")+
  '</p><p>'+t("Of 836 changed times, 36 lack a crossing. They include the last estimated night in all 26 site-years and the following night in ten. Only the other 800 can be compared with the unrounded crossing. This table measures solar timing, separately from the published calendar.",
  "Değişen 836 vaktin 36’sında geçiş yok. Bunlar 26 konum-yılın her birindeki son takdir gecesini ve onunda bir sonraki geceyi kapsıyor. Yalnızca kalan 800 vakti yuvarlanmamış geçişle karşılaştırabiliyoruz. Bu tabloda takvim uyumundan ayrı olarak Güneş’in konumuna göre zaman farkını ölçüyoruz.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="calendar/review/returning-dawn.json">PyEphem</a> · <a href="calendar/review/returning-dawn-jpl.json">DE421</a></p><div id="returnTable"></div><p>'+
  t("Near tangency the 2025–36 inspection uses interpolated solar declination from DE421. All 800 crossings in the changed sample matched the full DE421 calculation within 60 seconds. At the same 13 sites in 2025–28 all 14,315 crossings matched. In a separate four-date check covering 8,490 locations, all 31,170 PyEphem crossings matched within 60 seconds. One case remained uncertain without a reference crossing.",
   "Teğete yakın geçişlerde 2025–36 kontrolü DE421’den ara değerle Güneş deklinasyonu alıyor. Değişen örnekteki 800 geçişin tamamı tam DE421 hesabına 60 saniye içinde uydu. Aynı 13 konumdaki 2025–28 döneminde 14.315 geçişin tamamı tuttu. Dört tarihte 8.490 konumu kapsayan ayrı kontrolde 31.170 PyEphem geçişinin tamamı 60 saniye içinde eşleşti. Referansta geçiş olmayan bir durumda sonuç belirsiz kaldı.")+
  ' <a href="calendar/review/dawn-catalog.json">PyEphem · JSON</a>'+
  '</p><p>'+t("For Aihui in 2027 the solar check returned 320 times. Substituting these times would lose 43 matches against the printed timetable at ±1 minute and 35 at ±3. The calculator shows both readings separately.",
  "Aihui’de 2027 için astronomi kontrolü 320 saat verdi. Bunları basılı takvim tahmini yerine kullanırsak ±1 dakikada 43 ve ±3 dakikada 35 eşleşme kayboluyor. Hesaplayıcı iki sonucu ayrı gösteriyor.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;dawn=7JHLD">'+t("Open Aihui · 14 July","Aihui · 14 Temmuz’u aç")+'</a> · <a href="calendar/review/dawn-inspection.json">JSON</a></p>'+
  '<h4>'+t("Southern summer · 2025–28","Güney yazı · 2025–28")+'</h4><p>'+
  t("The seasonal model returned no schedule on 840 of 4,383 city-days. The trial keeps local daytime events and estimates missing twilight. These cities have no matching calendar in our archive. This separate solar check uses a fixed ±3 minutes and contributes nothing to the official score.",
    "Mevsimsel hesap 4.383 şehir-günün 840’ında takvim üretemedi. Deneme gündüz vakitlerini yerel tutuyor ve eksik alacakaranlık vakitlerini takdir ediyor. Arşivimizde bu şehirlerin takvimi yok. Bu ayrı astronomi kontrolü sabit ±3 dakika kullanıyor ve resmî uyum puanına katılmıyor.")+
  '</p><div id="southernTable"></div><p>'+t("PyEphem and JPL DE421 agree on 107 evening crossings. With refined declination all 107 match within one rounded minute. The shortest interval between Isha and the next Fajr was 64 minutes. Choosing the nearest latitude separately for each event in 0.1° steps left just six minutes.",
    "PyEphem ve JPL DE421 aynı 107 yatsı geçişini buldu. Hassas deklinasyonla 107 geçişin tamamı yuvarlanmış saate bir dakika içinde uydu. Yatsı ile sonraki imsak arasındaki en kısa süre 64 dakikaydı. Her vakit için ayrı ayrı 0,1° adımlarla en yakın enlemi seçince bu süre altı dakikaya indi.")+
  ' <a href="calendar/review/southern-twilight.json">JSON</a></p>'+
  '<p>'+t("For 2025–36 we kept all 10,631 complete schedules. Of the 2,518 missing schedules, six had a newly resolved crossing. The trial also moved 52 estimates on nearby dates. The largest day-to-day Isha change rose from 22 to 26 minutes and the minimum overnight gap fell from 59 to 58 minutes.",
    "2025–36 taramasında 10.631 tam takvim korundu. 2.518 eksik takvimin altısında yeni geçiş bulundu. Yakın tarihlerdeki 52 takdir vakti de değişti. Günler arasındaki en büyük yatsı farkı 22’den 26 dakikaya çıktı. Yatsı ile sonraki imsak arasındaki en kısa süre 59’dan 58 dakikaya indi.")+
  ' <a href="calendar/review/southern-extended.json">2025–36 · JSON</a></p>'+
  '<p>'+t("Of 9,600 synthetic PyEphem cases near the twilight limit, 2,400 remained uncertain. The trial identified 3,600 absent events and timed all 3,600 other crossings within 60 seconds. These are astronomical checks only.",
    "Alacakaranlık sınırındaki 9.600 yapay PyEphem örneğinin 2.400’ü belirsiz kaldı. Deneme 3.600 geçişin oluşmadığını belirledi ve diğer 3.600 geçişin tamamını 60 saniye içinde hesapladı. Bu kontrol yalnızca astronomiyi ölçüyor.")+
  ' <a href="calendar/review/tangent-grid.json">PyEphem · JSON</a></p>'+
  '<p>'+t("We replayed five solar models on 273,587 location-days. Comparing summer Isha with the night fraction broke 95 matches in Cuneo. A more detailed obliquity formula gained 16 and lost eight in Mongolia. None improved agreement in Oceania. The defaults remain unchanged.",
  "273.587 konum-günde beş güneş modeli denedik. Yazın yatsıyı geceden ayrılan payla karşılaştırmak Cuneo’da 95 eşleşmeyi bozdu. Eksen eğikliğini daha ayrıntılı hesaplamak Moğolistan’da 16 vakti düzeltip sekizini bozdu. Okyanusya’da hiçbiri tolerans içindeki vakit sayısını artırmadı. Varsayılanları koruduk.")+
  ' <a href="https://mihrabhq.github.io/mihrab-methods/methods.html#diyanet">Mihrab Methods</a> · <a href="calendar/review/solar-variants.json">JSON</a></p>'+
  lastDawnTrials()+
  '<details id="firstMissing"><summary>'+t("Does dawn still occur on the first day the model misses it?","Modelin imsak bulamadığı ilk gün geçiş hâlâ oluyor mu?")+'</summary><p>'+
  t("For each year we checked the first missing spring dawn at 223 sites. JPL and PyEphem found 88 crossings on 892 dates and none the following day. The library’s solar check returned 32 times. It withheld 56 other crossings near the one-arcminute uncertainty limit.",
    "Her yıl 223 konumda ilkbaharda modelin imsak bulamadığı ilk günü inceledik. JPL ve PyEphem 892 tarihte 88 geçiş buldu. Ertesi günlerde hiç geçiş yoktu. Kütüphanenin astronomi kontrolü 32 saat verdi. Bir yay dakikalık belirsizlik aralığındaki 56 geçiş için saat vermedi.")+
  '</p><div id="firstMissingYears"></div><p>'+
  t("Only 2027 was compared with calendars. We used the detected crossing as the last dawn and kept local clocks unchanged. Cells show gains / losses under the selected tolerance. The last two columns measure durations only.",
  "Yalnız 2027’yi takvimlerle karşılaştırdık. Bulunan geçişi son imsak olarak kullandık ve saat dilimini koruduk. Hücreler seçilen toleransta kazanılan / kaybedilen eşleşmeleri gösterir. Son iki sütun yalnız süreleri ölçer.")+
  ' <span id="firstMissingWindow"></span></p><div id="firstMissingTable"></div><p>'+
  t("The change helped Höshööt but hurt Hyvinkää. In Namir it improved durations without resolving the hour difference. Klyuchi had no crossing on 24 May 2027. We retained the calendar model.",
  "Değişiklik Höshööt’te uyumu artırdı, Hyvinkää’da düşürdü. Namir’de süreleri iyileştirdi ancak bir saat farkı sürdü. Klyuchi’de 24 Mayıs 2027’de geçiş yoktu. Takvim modelini koruduk.")+
  ' <a href="calendar/review/first-missing.json">2027 · JSON</a> · <a href="calendar/review/first-missing-solar.json">JPL · PyEphem</a></p></details>'+
  '<details id="klyStudy"><summary>'+t("Klyuchi · which dawn sets the summer rule?","Klyuchi · yaz hesabında hangi imsak esas alınıyor?")+'</summary><p>'+
  t("The three mapped points agree on the date. Four hypothetical points match the published Qibla bearing and distance under two Earth models. Within each model the same rounded values allow both dates. Distances are from the catalog point. Exact losses cover all six events.",
  "Üç harita noktası tarihte uzlaşıyor. İki Dünya modeliyle üretilen dört varsayımsal nokta, yayımlanan kıble açısı ve mesafesiyle uyumlu. Her modelde aynı yuvarlanmış değerler iki tarihe de izin veriyor. Uzaklıklar katalog noktasından ölçüldü. Birebir eşleşme kayıpları altı vakti kapsıyor.")+
  ' <a href="https://www.geonames.org/1522573/klyuchi.html">GeoNames</a> · <a href="https://yandex.kz/maps/ru/geo/klyuchi_auyly/53167660/">Yandex</a> · <a href="https://1kz.pro/kazakhstan/naselennye-punkty/akmolinskaya-oblast/shortandinskiy-rayon/klyuchi-shortandinskiy-rayon">1KZ</a></p>'+
  '<h4 id="klyLimit"></h4><div id="klyMap"></div><p>'+
  t("JPL and PyEphem found a crossing on 23 May 2027 at all seven points and none on 24 May. We kept the original coordinates and transition dates for a second test. Where the model and astronomy agreed on the last dawn date, we changed only its time in the night fraction or used the preceding day’s fraction. The table shows gains / losses for Klyuchi, Asia and the world.",
  "JPL ve PyEphem yedi noktada da 23 Mayıs 2027’de geçiş buldu, 24 Mayıs’ta bulmadı. İkinci testte asıl koordinatlar ve geçiş tarihleri korundu. Son imsak tarihi astronomi hesabıyla eşleşen yerlerde yalnız gece oranındaki imsak saatini değiştirdik veya önceki günün oranını kullandık. Tablo Klyuchi, Asya ve dünya için kazanılan / kaybedilen eşleşmeleri gösterir.")+
  '</p><div id="klyFraction"></div><p>'+
  t("The model and the solar calculation agreed on the date at 190 locations. We left the other 560 locations unchanged. The earlier reference fits Klyuchi but causes widespread losses. Neither coordinates nor the default rule changed.",
  "190 konumda model ve astronomi hesabı aynı referans tarihini verdi. Diğer 560 konum değişmedi. Önceki günün oranı Klyuchi’ye uydu ancak birçok yerde kayba yol açtı. Koordinatları ve varsayılan hesabı koruduk.")+
  ' <a href="calendar/review/klyuchi.json">Klyuchi</a> · <a href="calendar/review/klyuchi-solar.json">JPL · PyEphem</a> · <a href="calendar/review/dawn-fraction.json">JSON</a></p></details>'+
  '<h3 id="karachiStudy">'+t("Karachi · solar transit","Karaçi · Güneş’in meridyen geçişi")+'</h3><p>'+
  t("Banuri Town prints Zawal. All 365 values mapped to 2026 were within a minute of both our noon calculation and an independent PyEphem transit. There were 300 exact matches with our calculation and 305 with PyEphem. The institution separately recommends waiting five minutes as a precaution. The table has no separate Dhuhr column, so we keep Dhuhr unscored.",
  "Banuri Town takvimindeki 365 zeval değerini 2026’ya eşledik. Hepsi hem öğle hesabımıza hem PyEphem ile bağımsız hesaplanan meridyen geçişine bir dakika içindeydi. Hesabımızla 300, PyEphem ile 305 değer birebir eşleşti. Kurum ayrıca ihtiyaten beş dakika beklemeyi tavsiye ediyor. Takvimde ayrı bir öğle sütunu bulunmadığı için bu kontrolü öğle puanına katmadık.")+
  ' <a href="https://cdn.banuri.edu.pk/banuri-panel/cdn/pdf/2020/04/20200427120241_2430.pdf#page=3">PDF</a> · <a href="https://www.banuri.edu.pk/readquestion/144112201338/12-08-2020">Banuri Town</a> · <a href="https://www.banuri.edu.pk/readquestion/144211201276/05-07-2021">2021-07-05</a> · <a href="https://www.banuri.edu.pk/readquestion/144407101726/13-02-2023">2023-02-13</a> · <a href="https://www.banuri.edu.pk/readquestion/144504102060/06-11-2023">2023-11-06</a> · <a href="calendar/review/karachi-transit.json">JSON</a></p>'+
  '<p>'+t("Two indexed publisher pages explicitly list Hanafi beginning times under the Karachi method. Dhuhr matched exactly on 57 distinct dates. The December 2026 and 27 December–26 January samples overlap by five days. We assumed the catalog point for UrduPoint. These pages change and cannot supply the missing institutional column.",
   "Karaçi yöntemiyle Hanefi başlangıç vakitlerini veren iki yayıncının dizin kopyalarında 57 ayrı tarihte öğle birebir tuttu. Aralık 2026 ve 27 Aralık–26 Ocak örneklerinde beş tarih ortak. UrduPoint için katalog noktasını varsaydık. Değişen bu sayfaları kurumun eksik sütununa eklemedik.")+
  ' <a href="https://hamariweb.com/islam/karachi_prayer-timing1.aspx">Hamariweb</a> · <a href="https://www.urdupoint.com/islam/Karachi-prayer-timings.html">UrduPoint</a></p><div id="karachiControl"></div>'+
  '<p id="karachi65">'+t("In all twelve monthly tables the note under Zawal describes when Dhuhr begins. The two following columns give the two Asr times. A separate rolling Hanafi table from Al-Jamia Rabania Ghousia showed Dhuhr one minute later than our calculation on all seven days from 31 December 2026 to 6 January 2027. These dates overlap earlier checks. The software behind this calendar is unconfirmed.",
   "On iki aylık tabloda zevalin altındaki açıklama öğlenin başlangıcını tarif ediyor. Sonraki iki sütun iki ayrı ikindi saati. Al-Jamia Rabania Ghousia’nın haftalık Hanefî çizelgesinde 31 Aralık 2026–6 Ocak 2027 arasındaki yedi günün tamamında öğle hesabımızdan bir dakika geç. Tarihler önceki incelemelerle örtüşüyor. Yayıncının kullandığı yazılımı doğrulayamadık.")+
   ' <a href="https://jrg.org.pk/ur/prayer">ظہر</a> · <a href="https://jrg.org.pk/prayer">Zuhr</a></p>'+
  '<h3 id="tehranYear">'+t("University of Tehran · solar Hijri year 1405","Tahran Üniversitesi · Hicrî Şemsî 1405")+'</h3><p>'+
  t("From 21 March 2026 to 20 March 2027 the four shared columns matched within a minute at both points. The university uses 35.70° N, 51.42° E. Its sunset and religious midnight columns do not supply Asr or Isha. Each row tests the same dates.",
    "21 Mart 2026–20 Mart 2027 arasında ortak dört sütunda iki nokta da bir dakika içinde kaldı. Üniversite 35,70° K, 51,42° D kullanıyor. Gün batımı ve şerî gece yarısı sütunlarını ikindi ve yatsı yerine saymadık. İki satır aynı günleri sınar.")+
  '</p><p id="tehran65">'+t("Across 72 monthly headings and 2,190 daily rows from Tehran, Mashhad and Isfahan in solar Hijri years 1404 and 1405, the university lists Fajr, sunrise, Dhuhr, sunset, Maghrib and religious midnight. There is no separate start for Asr or Isha. Both remain unscored.",
   "Tahran, Meşhed ve İsfahan’da 1404 ve 1405 yıllarına ait 72 aylık başlık ve 2.190 günlük satırda üniversite imsak, güneş, öğle, gün batımı, akşam ve şerî gece yarısını yayımlıyor. İkindi ve yatsı için ayrı başlangıç saati yok. İki vakti de puanlamadık.")+
   ' <a href="https://calendar.ut.ac.ir/documents/2139738/46899016/Tehran1404.pdf/7e6f68c1-40fb-00a1-e45c-52a6a06b7b55?t=1738732909038">Tehran 1404</a> · <a href="https://calendar.ut.ac.ir/documents/2139738/7098005/Tehran1405.pdf/326ce4fc-cf06-a78d-9d40-e45af83612a4?t=1771052762738">Tehran 1405</a> · <a href="https://calendar.ut.ac.ir/documents/2139738/46899016/Mashhad1404.pdf/793eb773-d94f-a43b-ccf0-cb29bb824f5f?t=1738732901341">Mashhad 1404</a> · <a href="https://calendar.ut.ac.ir/documents/2139738/7098005/Mashhad1405.pdf/0a7ea80c-ad03-5496-a983-3d55bd66b911?t=1771052758861">Mashhad 1405</a> · <a href="https://calendar.ut.ac.ir/documents/2139738/46899016/Isfahan1404.pdf/714c8350-2c78-43ba-48c3-b51227703f99?t=1738732898013">Isfahan 1404</a> · <a href="https://calendar.ut.ac.ir/documents/2139738/7098005/Isfahan1405.pdf/58eb35a1-928a-d23c-fb32-d9dc544dca8c?t=1771052768157">Isfahan 1405</a></p><div id="tehranControl"></div>'+
  '<h3 id="kingLocation">'+t("Kingston · does location explain the gap?","Kingston · fark koordinatlardan mı kaynaklanıyor?")+'</h3><p>'+t("Of 192 Fajr trials, 36 matched every Kingston morning in 2026 within one minute. Each lost at least 16 earlier Kingston matches and 53 elsewhere. We found no evidence that congregation needs caused the gap.","192 sabah denemesinden 36’sı Kingston’da 2026’nın her gününe bir dakika içinde uydu. Her biri Kingston’ın önceki yıllarında en az 16, diğer şehirlerde en az 53 eşleşmeyi kaybetti. Farkın cemaatin ihtiyaçlarından kaynaklandığına dair kanıt bulamadık.")+'</p><p>'+
  t("For all 365 days of 2026 we kept ISNA, the date and Toronto time fixed. Changing only the coordinates shifted each of the six events by at most one minute. At the centre, 125 dawns were two minutes early and 13 were three minutes early. The centre’s address does not establish which coordinates the publisher used.",
  "2026’nın 365 gününde ISNA yöntemini, tarihi ve Toronto saat dilimini sabit tuttuk. Yalnızca koordinatları değiştirdiğimizde altı vaktin her biri en fazla bir dakika oynadı. Merkez binasında 125 sabah takvimden iki dakika, 13 sabah üç dakika erken çıktı. Kurumun adresi takvim için hangi noktayı kullandığını göstermiyor.")+
  ' <a href="calendar/review/kingston-location.json">JSON</a></p><div id="kingPoints"></div><p>'+
  t("The centre’s Mawaqit point lies 6.65 m from the building point. Across 973 dates in 2022 and 2024–26, all 5,100 observed event predictions stayed on the same minute. Fajr in 2026 still matched on 227 of 365 days at ±1 minute. The board does not identify the PDF calculation settings.",
  "Merkezin Mawaqit noktası bina noktasından 6,65 m uzakta. 2022 ve 2024–26 dönemindeki 973 günde karşılaştırabildiğimiz 5.100 tahminin hiçbiri dakika değiştirmedi. 2026 sabahında ±1 dakikada yine 365 günün 227’si eşleşti. Ekran, PDF’nin hesap ayarlarını göstermiyor.")+
  ' <a href="https://mawaqit.net/en/m/islamic-centre-of-kingston-kingston-k7l-4v4-canada">Mawaqit</a> · <a href="calendar/review/kingston-board.json">JSON</a></p>'+
  '<h3 id="austinStudy">ISNA · Austin · 2025 · <span id="austinWindow"></span></h3><p>'+
  t("ICGA hosts IslamicFinder calendars using ISNA angles of 15° at dawn and night. Five sheets print 30.1678, −97.8225. At that point 145 of 148 dawns agree within one minute, compared with 121 at the catalog point. Both reach 148 within two minutes.",
    "ICGA’nın paylaştığı IslamicFinder takvimleri sabah ve yatsıda ISNA’nın 15° açısını kullanıyor. Beş ayda 30,1678 ve −97,8225 koordinatları yazılı. Bu noktada 148 sabahın 145’i, katalog noktasında 121’i bir dakika içinde. İki dakikada iki nokta da 148’e ulaşıyor.")+
  '</p><div id="austinTable"></div><p>'+
  t("For the other 217 days the PDF point is an assumption. On March 6, 8, 12, 14, 16 and 17 some printed times differ by over three minutes. We retained them and kept this study separate from Kingston. The Kingston trial recovers three dawns in the five confirmed months at ±1 minute but loses two exact matches.",
    "Kalan 217 gün için PDF noktasını varsaydık. 6, 8, 12, 14, 16 ve 17 Mart’ta bazı basılı saatler üç dakikadan fazla sapıyor. Bu günleri koruduk ve Austin’i Kingston puanından ayrı tuttuk. Kingston deneyi koordinatı yazılı beş ayda ±1 dakikada üç sabahı daha yakalıyor, iki birebir eşleşmeyi kaybediyor.")+
  '</p><p>'+t("The Austin print trial rounds the reflected time to the nearest minute and caps the delay at 55 seconds after the 15° crossing. On the 148 days with coordinates, exact dawns rose from 65 to 82. All 148 were within one minute, including 2, 5 and 13 September. No exact match was lost. The other five columns repeat the PDF point calculation. This retrospective comparison does not change ISNA.",
   "Austin baskı deneyi, akşamdan yansıtılan saati en yakın dakikaya yuvarlıyor ve 15° sabah geçişinden en fazla 55 saniye sonrasına izin veriyor. Koordinatı yazılı 148 günde birebir eşleşen sabah sayısı 65’ten 82’ye çıktı. 2, 5 ve 13 Eylül dahil 148 sabahın tamamı bir dakika içinde kaldı. Birebir eşleşme kaybı yok. Diğer beş sütun PDF noktasındaki hesabı tekrarlıyor. Bu geçmiş takvim deneyi ISNA’yı değiştirmiyor.")+
  '</p><p id="austinSources"></p><p><a href="calendar/review/austin-isna.json">JSON</a></p>'+
  '<details id="dateProbeStudy"><summary>'+t("Newark · why a perfect sunrise match can mislead","Newark · doğuşta %100 uyum neden yanıltabilir?")+'</summary><p>'+
  t("We checked the column headers in 18 PDFs against 2,920 readings. Kingston excludes the ICK congregation columns. Newark includes only Fajr Begins and Sunrise. Adhan and Iqama are excluded. The comparison below uses sunrise only and a fixed one-minute tolerance.",
    "18 PDF’de sütun başlıklarına göre seçtiğimiz 2.920 saati arşivle doğruladık. Kingston’da ICK cemaat sütunlarını dışarıda bıraktık. Newark’ta yalnız Fajr Begins ve Sunrise sütunlarını aldık. Adhan ve Iqama saatleri puana girmiyor. Bu tabloda yalnız güneş doğuşu ve sabit ±1 dakika sınırı kullanılıyor.")+
  ' <a href="calendar/review/isna-columns.json">'+t("Column checks","Sütun denetimi")+'</a></p><div id="dateProbeRows"></div><p>'+
  t("The last experiment uses the preceding solar date during daylight saving time and keeps the requested date’s UTC offset. It rounds sunrise down. In Newark this matches every printed sunrise within a minute, but 146 results lie over 60 seconds from both solar calculations for the requested date. It loses 159 matches at three other centres. The source does not confirm this practice. We keep the original dates.",
   "Son deneyde yaz saati döneminde önceki günün güneş doğuşunu, istenen günün UTC farkıyla hesaplayıp aşağı yuvarladık. Newark’ta bütün basılı doğuşlar bir dakika içine girdi. Ancak 146 sonuç istenen gündeki iki astronomik hesaptan da 60 saniyeden fazla uzaklaştı. Diğer üç merkezde 159 eşleşme kaybedildi. Kaynak böyle bir uygulamayı doğrulamıyor. Tarihleri değiştirmedik.")+
  ' <a href="https://aa.usno.navy.mil/faq/RST_defs">USNO</a> · <a href="https://myisd.org/monthly-prayer-timings/index.html">Newark</a> · <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="https://icnachicago.org/wp-content/uploads/2026/03/APRIL-TIME-TABLE-2026.pdf">ICNA</a> · <a href="https://firstclevelandmasjid.org/prayer-times">Cleveland</a> · <a href="calendar/review/isna-date-control.json">JSON</a></p></details>'+
  '<details id="transitionStudy"><summary>'+t("Do clock changes explain dawn differences?","Saat değişimleri imsak farklarını açıklıyor mu?")+'</summary><p>'+
  t("Across 2,151 location-days we found 11 changes with eight consecutive days on each side. Each number is the change in the mean difference between the DE421 crossing and the printed time, after minus before. Positive means the calculation moved later relative to the calendar. We used −15° for Fajr and −50′ for sunrise. Kingston and Yellowknife moved in opposite directions on March 9, 2025.",
  "2.151 konum-günde iki yanında sekizer kesintisiz gün bulunan 11 saat geçişi bulduk. DE421 geçişinden basılı saati çıkardık. Tabloda sonraki sekiz günün ortalamasından önceki sekiz günün ortalamasını çıkarıyoruz. Artı değer hesabın takvime göre daha geçe kaydığını gösterir. İmsakta −15°, doğuşta −50′ kullandık. 9 Mart 2025’te Kingston ve Yellowknife ters yönlere kaydı.")+
  '</p><div id="clockTransitionRows"></div><p>'+t("Using the previous solar day during daylight saving time in Kingston in 2025 raised sunrise matches from 129 to 177 of 177 within one minute but reduced dawn matches from 162 to 120. We kept the requested date.",
  "Kingston’da 2025 yaz saatinde önceki güneş gününü kullanmak 177 günde ±1 dakikaya giren doğuşları 129’dan 177’ye çıkardı, imsakları 162’den 120’ye düşürdü. İstenen tarihi koruduk.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="#canadaStudy">Yellowknife</a> · <a href="https://myisd.org/monthly-prayer-timings/index.html">Newark</a> · <a href="calendar/review/clock-identities.json">JSON</a></p></details>'+
  '<details id="tracyStudy"><summary>Tracy · California · 2026</summary><p>'+
  t("The center prints its coordinates, 15° for both twilight events, Hanafi Asr and a three-minute delay after sunset. All 30 Fajr starts agreed within one minute, including 28 exact matches. The JPL DE421 check gives the same rounded dawn as AzanAir on all 30 days. The local Maghrib rule applies only to this comparison. Iqama and the earlier eating cutoff are excluded.",
    "Merkez koordinatlarını, sabah ve yatsı için 15° açıyı, Hanefi ikindisini ve güneş battıktan sonra üç dakikalık beklemeyi belirtiyor. 30 sabahın 28’i birebir, tamamı bir dakika içinde. JPL DE421 kontrolü 30 günün tamamında AzanAir ile aynı dakikayı verdi. Akşama üç dakika ekleme kuralı yalnızca bu karşılaştırmada geçerli. Kamet ve yemeği bırakma saatleri kapsam dışında.")+
  ' <a href="https://www.tracyislamiccenter.org/ramadan2026.pdf">Tracy Islamic Center · PDF</a> · <a href="calendar/review/tracy.json">JSON</a></p><div id="tracyTable"></div></details>'+
  '<details id="versionsStudy"><summary>ISNA · PrayTimes 1.2.1 / 2.5 / 3.2</summary><p>'+
  t("All three versions gave the same dawn minute on 3,217 mornings. The arrow shows rounding up in version 3 and the loss column counts previous AzanAir matches outside the selected tolerance. The 2026 row is included in the Kingston total. We could not verify which program the center uses.",
    "Üç sürüm 3.217 sabahın tamamında aynı dakikayı verdi. Ok, üçüncü sürümde yukarı yuvarlamayı gösteriyor. Kayıp sütunu, bu işlemle seçili toleransın dışına çıkan eski AzanAir eşleşmelerini sayıyor. Kingston toplamına 2026 dahil. Merkezin hangi yazılımı kullandığını doğrulayamadık.")+
  ' <a href="https://praytimes.org/code/v1/js/PrayTime.js">1.2.1</a> · <a href="https://praytimes.org/code/v2/js/PrayTimes.js">2.5</a> · <a href="https://praytimes.org/code/praytime/src/praytime.js">3.2</a> · <a href="calendar/review/praytimes-versions.json">JSON</a></p><div id="versionsTable"></div></details>'+
  '<details id="kingstonRamadan"><summary>'+t("Kingston · 18° Imsak and 15° Fajr at the spring clock change","Kingston · yaz saatine geçişte 18° imsak ve 15° sabah")+'</summary><p>'+
  t("All 59 Fajr entries on two Ramadan sheets repeat the monthly calendar, so we count them once. The separate 18° Imsak column gives another check. On 9 March 2025 both clocks repeated the previous UTC minute, while DE421 predicts advances of 110 and 108 seconds. Using the previous solar date after the change matches 21/21 for both columns within ±1 minute. In 2026 both printed clocks advance two minutes at the change. The same test matches 0/12 in each column. The date shift does not transfer.",
  "İki Ramazan çizelgesindeki 59 sabahın tamamı aylık takvimle aynı. Bunları bir kez saydık. Ayrı 18° imsak sütununu da kontrol ettik. 9 Mart 2025’te iki saat de UTC olarak önceki günü tekrarladı. DE421’e göre 110 ve 108 saniye erkene gelmeliydiler. Geçişten sonra önceki güne göre hesaplayınca her iki sütunda 21/21 gün ±1 dakika içinde kaldı. 2026 geçişinde iki sütun da iki dakika erkene geldi. Aynı deneme iki sütunda da 0/12 verdi. Gün kaymasını genellemedik.")+
  ' <a href="https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-Ramadhan-1446-AH-2025.pdf">ISK 2025</a> · <a href="https://kingstonmuslims.ca/wp-content/uploads/2026/02/ISK-Prayer-Timings-Ramadhan-1447-AH-2026.pdf">ISK 2026</a> · <a href="calendar/review/kingston-ramadan.json">JSON</a></p></details>'+
  '<details id="kingstonEditions"><summary>'+t("Kingston · did the printed dawn change?","Kingston · baskılar arasında sabah değişti mi?")+'</summary><p>'+
  t("We checked 26 saved states of the twelve 2026 PDFs. All seven visible clock edits affected the Asr at ICK congregation column. None affected Fajr. The PDFs created in August 2025 account for 94 of the 138 dawn differences, those created in January 2026 for 44. Sharing the calendar through Mawaqit does not identify its calculation settings.",
  "2026 yılına ait 12 PDF’nin dosyalarda saklanan 26 sürümünü inceledik. Değişen yedi saat hücresinin tamamı ICK ikindi ikameti sütunundaydı. Sabah başlangıcı değişmedi. 138 sabah farkının 94’ü Ağustos 2025’te, 44’ü Ocak 2026’da oluşturulan dosyalarda. Mawaqit üzerinden paylaşılması hesap ayarlarını göstermiyor.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="https://ummahx.org/snl/snl-nin08j">ISK · 30/10</a> · <a href="https://help.mawaqit.net/en/articles/9047426-why-are-prayer-times-different-from-one-mosque-to-another">Mawaqit</a> · <a href="calendar/review/kingston-editions.json">JSON</a></p></details>'+
  '<details id="itlStudy"><summary>'+t("Kingston · fixed declination and rounding","Kingston · sabit deklinasyon ve yuvarlama")+'</summary><p>'+
  t("Using DE421 to test the geometry of the Arabeyes ITL North America method reduced Kingston dawn agreement from 761/973 to 718/973 at ±1 minute. Rounding up above one second gave 721. In 2026 that variant recovered 31 dawns and lost 31, while Isha fell from 363 to 222 of 365. The external dawn check fell from 2,234 to 2,202 of 2,244. This isolates two rules. We have no evidence that Kingston uses ITL.",
  "Arabeyes ITL Kuzey Amerika yönteminin geometrisini DE421 ile sınadık. Kingston’da ±1 dakika içindeki sabah sayısı 973’te 761’den 718’e indi. Bir saniyenin üzerinde yukarı yuvarlayınca 721 oldu. 2026’da bu seçenek 31 sabah kazandırıp 31 kaybettirdi. Yatsı 365’te 363’ten 222’ye düştü. Diğer 2.244 sabahta eşleşme 2.234’ten 2.202’ye indi. Yalnızca iki kuralı sınadık. Kingston’un ITL kullandığına dair kanıtımız yok.")+
  ' <a href="https://github.com/arabeyes-org/ITL/blob/07de1851722d0818d1f981df234e1b585eb60e05/prayertime/prayer.c#L109-L159">ITL</a> · <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="calendar/review/transfer-controls.json">JSON</a></p></details>'+
  '<details id="kingstonBox"><summary>'+t("Kingston 2026 · Can a different location explain Fajr?","Kingston 2026 · Sabah farkını konum açıklayabilir mi?")+'</summary><p>'+
  t("In a search across 43–45.5° N and 78–75° W, a single fixed point gives an optimistic numerical limit of 313/365 dawns (85.75%) within ±1 printed minute. We allowed 90 seconds before rounding for a direct −15° crossing of the apparent solar centre without refraction. This only tests the location hypothesis for that rule. The reason for the remaining differences is unconfirmed. We excluded congregation times.",
  "43–45,5° K ve 78–75° B aralığında tek sabit nokta için ±1 dakika uyumun iyimser sayısal üst sınırı 365 sabahın 313’ü (%85,75). Görünür Güneş merkezinin atmosferik kırılma olmadan −15° geçişine yuvarlama öncesinde 90 saniye pay verdik. Bu sonuç yalnızca bu kuraldaki konum varsayımını sınar. Kalan farkların nedeni doğrulanmadı. Cemaat saatleri karşılaştırmaya girmedi.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL DE421</a> · <a href="calendar/review/kingston-box.json">JSON</a></p></details>'+
  '<details id="kingstonEquations"><summary>'+t("Kingston · simpler solar equations","Kingston · basitleştirilmiş Güneş denklemleri")+'</summary><p>'+
  t("For 2026 dawn, the current calculation matched 227 of 365 starts within a minute. Substituting the NOAA noon approximation gave 96 and the FAO approximation gave 188. On 2,244 days elsewhere the counts were 2,234, 1,507 and 1,231. Even a table assigning the best possible UTC minute per month and day across years can match at most 922 of 973 Kingston mornings.",
    "2026’da mevcut hesap 365 sabahın 227’sinde bir dakika içinde kaldı. NOAA öğle yaklaşımında 96, FAO yaklaşımında 188 eşleşme çıktı. Başka yerlerdeki 2.244 günde sayılar sırasıyla 2.234, 1.507 ve 1.231 oldu. Her ay ve gün için bütün yıllarda aynı UTC dakikasını kullanan bir tablo en iyi durumda bile Kingston’da 973 sabahın 922’sini karşılayabilir.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">NOAA</a> · <a href="https://www.fao.org/4/x0490e/x0490e07.htm">FAO</a> · <a href="calendar/review/solar-controls.json">JSON</a></p></details>'+
  '<details id="kingstonProgram"><summary>'+t("Kingston · does an older gazetteer explain the gap?","Kingston · eski konum listesi farkı açıklıyor mu?")+'</summary><p>'+
  t("Across 973 dawns AzanAir matches 761 within a minute. A reconstruction of Minaret 4 with its own Kingston point matches 726 and loses 51 previous matches. We could not verify which program generated the current sheets.",
    "973 sabahın 761’i AzanAir ile bir dakika içinde. Minaret 4 hesabını kendi Kingston noktasında sınadığımızda 726 sabah sınır içinde kaldı ve eski eşleşmelerden 51’i kaybedildi. Güncel çizelgeleri hangi programın ürettiği doğrulanamadı.")+
  ' <a href="https://github.com/KamalAbdali/minaret/tree/b6508942c1ae3bf3579f1f942768001cf623a849">Minaret 4</a> · <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a></p></details>'+
  '<details id="newarkStudy"><summary>ISNA · Newark, Delaware · 2026</summary><p>'+
  t("The Islamic Society of Delaware lists IslamicFinder, ISNA and 39.6155°, −75.7044°. We used Fajr Begins and Sunrise. The four later adhan times reflect local scheduling. We exclude them from this comparison. Each row covers 365 days. Losses count dates that passed with ISNA but missed with the alternative.",
  "Islamic Society of Delaware, IslamicFinder üzerinden ISNA yöntemini ve 39,6155°, −75,7044° noktasını belirtiyor. Fajr Begins ve Sunrise sütunlarını aldık. Diğer dört ezan saati yerel programa göre belirlendiği için karşılaştırmaya katmadık. Her satır 365 günü kapsıyor. Kayıp sütunu ISNA ile sınır içinde kalıp alternatifle dışına çıkan günleri gösteriyor.")+
  '</p><div id="newarkRows"></div><p>'+t("On 24 November the −15° crossing was 05:38:29.91 with DE421 and 05:38:30.03 with PyEphem. The two round differently. The Austin trial gains this dawn but loses 11 exact matches. At sunrise both solvers use a fixed −50′ centre altitude. Both reproduce the same 48 misses beyond one minute as the library.",
  "24 Kasım’da −15° geçişi DE421 ile 05.38.29,91 ve PyEphem ile 05.38.30,03 çıktı. İkisi farklı dakikalara yuvarlanıyor. Austin denemesi bu sabahı kazanırken 11 birebir eşleşmeyi kaybediyor. Doğuşta iki hesap da Güneş merkezi için sabit −50′ yüksekliğini kullanıyor. İkisi de kütüphanedeki aynı 48 günde bir dakikayı aşıyor.")+
  '</p><p><a href="https://myisd.org/monthly-prayer-timings/index.html">Islamic Society of Delaware</a> · <a href="calendar/review/newark-isna.json">JSON</a> · <span id="newarkLinks"></span></p></details>'+
  '<details id="austin24Study"><summary>'+t("Austin 2024 · testing the same rule on another year","Austin 2024 · aynı kuralın başka bir yılda sınanması")+'</summary><p>'+
  t("The 2025 print estimate uses the same day’s evening crossing and a 55-second limit. We applied it unchanged to 2024. The five months with printed coordinates improved from 143 to 149 of 149 dawns within one minute. Exact matches rose from 64 to 83 with no losses. The furthest estimate was 54.43 seconds from the independent 15° crossing.",
  "2025 baskı tahmininde aynı günün akşam geçişini ve 55 saniyelik sınırı kullandık. Kuralı değiştirmeden 2024’te sınadık. Koordinatları yazılı beş ayda ±1 dakikada eşleşen sabah sayısı 143’ten 149 günün tamamına çıktı. Birebir eşleşmeler 64’ten 83’e yükseldi, kayıp olmadı. Bağımsız 15° geçişine en uzak tahmin 54,43 saniye fark verdi.")+
  '</p><p>'+t("The other seven months omit the coordinates. Assuming the same point improved agreement from 206 to 217 of 217. These dates stay separate. The experiment estimates a printed minute and leaves ISNA and fasting times unchanged.",
  "Diğer yedi ayda koordinat görünmüyor. Aynı noktayı varsaydığımızda uyum 206’dan 217 günün tamamına çıktı. Bu günleri ayrı tutuyoruz. Deneme basılı dakikayı tahmin ediyor. ISNA hesabı ve imsak vakti değişmedi.")+
  '</p><p>'+t("The two editions for February through July agree on all 1,092 times. We count each date once. All 89 dawns with printed coordinates fall within one minute. The three gains on 17, 26 and 31 July use assumed coordinates.",
   "Şubat–temmuz döneminin iki baskısında 1.092 saat aynı. Her tarihi bir kez saydık. Koordinatı basılı 89 sabahın tamamı bir dakika içinde. 17, 26 ve 31 Temmuz’daki üç kazanım varsayılan koordinata dayanıyor.")+
  ' <a href="https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Jul-24.pdf">ICGA</a> · <a href="https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Jul-24-1.pdf">ICGA (2)</a></p><div id="austin24Table"></div><p id="austin24Sources"></p><p><a href="calendar/review/austin-isna24.json">JSON</a></p></details>'+
  '<details id="austinMarchStudy"><summary>'+t("March 2025 · Can one clock shift explain the six dates?","Mart 2025 · Altı gündeki farklar saat diliminden mi?")+'</summary><p>'+
  t("Each cell shows Fajr / Isha in minutes relative to ICGA. Positive means later. The last column uses all six events. Even the best common shift chosen separately for each date leaves at least one error of 28–61 minutes against DE421 at the assumed point.",
    "Her hücrede ICGA’ya göre sabah / yatsı farkı dakika olarak gösteriliyor. Artı değer daha geç demek. Son sütunda altı vakti kullandık. Her gün için ayrı bir saat kaydırması seçsek bile varsayılan noktada DE421’e göre en az bir vakitte 28–61 dakika fark kalıyor.")+
  '</p><div id="austinMarch"></div><p>'+
  t("Both nearby calendars agree with the rounded 15° crossings within a minute at dawn and night on all available dates (31 and 29 days). Their locations differ and their calculation settings are unconfirmed. We keep all ICGA readings in the comparison. The clock advanced on 9 March.",
    "Yakındaki iki takvimde de mevcut tüm tarihlerde (31 ve 29 gün) sabah ve yatsı, dakikaya yuvarlanan 15° geçişleriyle bir dakika içinde uyuşuyor. Noktalar farklı ve hesap ayarları doğrulanmadı. ICGA’nın tüm kayıtlarını karşılaştırmada tuttuk. Saatler 9 Mart’ta ileri alındı.")+
  '</p><p><a href="'+reportData.austin.sources[2].url+'">ICGA</a> · <a href="'+reportData.austinMarch.sources.nam+'">NAMCC ('+t("indexed copy","dizin kopyası")+')</a> · <a href="'+reportData.austinMarch.sources.icb+'">ICBC</a> · <a href="https://www.timeanddate.com/time/change/usa/austin?year=2025">Austin DST</a> · <a href="calendar/review/austin-march.json">JSON</a></p></details>'+
  '<h4>Austin · ICGA 2026</h4><p>'+
  t("At the point printed in 2025, 103 of 204 times match exactly and all agree within a minute. Neither 2026 source specifies the coordinates or angles. These 34 days do not cover the September discrepancies.",
    "2025’te basılı noktada 204 vaktin 103’ü birebir, tamamı bir dakika içinde. 2026 kaynakları koordinat veya açı vermiyor. Bu 34 gün eylül farklarını kapsamıyor.")+
  ' <a href="https://austinmosque.org/wp-content/uploads/2026/02/ramadan-calendar.jpg">ICGA · 02–03/2026</a> · <a href="https://austinmosque.org/">ICGA · 12/2026</a></p><div id="icgaExtra"></div>'+
  '<h4>ICNA Chicago · Oakbrook Terrace</h4><p>'+
  t("The April and May 2026 sheets state ISNA 15°/15° with Hanafi Asr. Using either address estimate gives 122 exact times out of 366. All six events agree within one minute on every date. Count the two points once. The publisher does not specify its coordinates.",
    "Nisan ve Mayıs 2026 takvimlerinde ISNA 15°/15° ve Hanefî ikindi belirtiliyor. İki adres noktasında da 366 vaktin 122’si birebir. Her gün altı vakit de bir dakika içinde. İki noktayı tek örneklem saydık. Kurum hesap koordinatını belirtmiyor.")+
  ' <a href="https://icnachicago.org/wp-content/uploads/2026/03/APRIL-TIME-TABLE-2026.pdf">04/2026</a> · <a href="https://icnachicago.org/wp-content/uploads/2026/05/MAY-TIME-TABLE-2026.pdf">05/2026</a> · <a href="https://noormap.com/m/icna-center-mosque-oakbrook-terrace-il">NoorMap</a> · <a href="https://mosqueopedia.com/mosque/icna-center-mosque-oakbrook-terrace">Mosqueopedia</a></p><div id="oakTimes"></div>'+
  '<h3 id="minneapolisStudy">ISNA · Minneapolis · <span id="minneapolisWindow"></span></h3><p>'+
  t("Dar Omar Al-Farooq displays its own adhan schedule when available. Its calculator uses 15° otherwise. We compared the 62 published dates in December 2026 and January 2027 separately from 334 calculated dates in February–December 2027. Calculated days do not count as mosque observations.",
    "Dar Omar Al-Farooq varsa kendi ezan çizelgesini gösteriyor. Diğer günlerde 15° hesabını kullanıyor. Aralık 2026 ve Ocak 2027’deki 62 yayımlanmış günü, Şubat–Aralık 2027’deki 334 hesap gününden ayrı inceledik. Hesap günlerini caminin yayımladığı vakitlere eklemedik.")+
  ' <a href="https://daromaralfarooq.org/prayer-times/">Dar Omar Al-Farooq</a> · <a href="https://daromaralfarooq.org/prayer-data.json">Masjidal</a> · <a href="https://daromaralfarooq.org/assets/prayer-times.js?v=my6bipqe">15°</a></p>'+
  '<div id="minneapolisTable"></div><p>'+
  t("At the centre both calculators gave Fajr exactly three minutes before every published adhan. Our Fajr stayed within 31 seconds of the JPL 15° crossing. In Kingston both implementations matched the printed Fajr within one minute on 227 of 365 days.",
    "Merkezin koordinatlarında iki hesap da 62 günün tamamında ezandan tam üç dakika önce imsak verdi. Hesabımız JPL’nin 15° geçişine 31 saniyeden yakındı. Kingston’da her iki hesap da 365 günün 227’sinde basılı imsaka bir dakika içinde uydu.")+
  '</p><details id="minneapolisDetail"><summary>'+t("Does the three-minute difference travel?","Üç dakikalık fark başka şehirlerde de geçerli mi?")+'</summary><p>'+
  t("The median December differences were +3 minutes at Fajr and +1 at Maghrib, zero elsewhere. Applying them to January matched all 186 clocks within a minute, but every adjusted Fajr was over 60 seconds from the crossing. Masjidal allows local adjustments. We cannot confirm this centre’s settings. The table tests +3 at Fajr alone. Defaults are unchanged.",
    "Aralık ayındaki ortanca fark imsakta +3, akşamda +1 dakika, diğer vakitlerde sıfırdı. Ocak ayında bu farklarla 186 vaktin tamamı bir dakika içine girdi. Ancak düzeltilen her imsak astronomik geçişten 60 saniyeden fazla uzaktı. Masjidal yerel ayarlara izin veriyor. Merkezin ayarlarını doğrulayamadık. Tabloda yalnız imsaka üç dakika ekledik. Varsayılanlar değişmedi.")+
  ' <a href="https://help.masjidal.com/knowledge-base/salah/">Masjidal</a> · <a href="calendar/review/minneapolis.json">JSON</a></p><div id="minneapolisTransfer"></div></details>'+
  '<h3 id="dawnLimits">'+t("ISNA · what can a 15° dawn match?","ISNA · 15° hesabıyla hangi sabahlar eşleşebilir?")+'</h3><p>'+
  t("First Cleveland Masjid lists the ISNA angles, location and start times. At its stated point all 2,190 events in 2026 were within one minute. Five dawns differed by one minute. In each case PyEphem placed the crossing within 1.01 seconds of the rounding threshold. The online table is calculated and may share software with other sources.",
    "First Cleveland Masjid, ISNA açılarını, konumu ve başlangıç vakitlerini belirtiyor. Merkezin noktasında 2026 yılındaki 2.190 vaktin tamamı bir dakika içindeydi. Beş sabah bir dakika farklıydı. Her birinde PyEphem geçişi yuvarlama eşiğine en fazla 1,01 saniye uzaklıkta buldu. Çevrim içi tablo hesaplanıyor ve başka kaynaklarla aynı yazılımı kullanıyor olabilir.")+
  ' <a href="https://firstclevelandmasjid.org/prayer-times">First Cleveland Masjid</a></p><div id="clevelandYear"></div><p>'+t("Moving to the city point puts 11 Asr times outside one minute. Both rows compare the same calendar.","Şehir noktasına geçince 11 ikindi bir dakikayı aşıyor. İki satır aynı takvimi karşılaştırıyor.")+'</p><p id="clevelandSources"></p><p>'+
  t("The upper bound counts days when some whole minute falls within 60 seconds of both independent 15° crossings and within one minute of print. It is not a prediction. At the Kingston point 62 printed dawns in 2026 were too late to satisfy both conditions. No rounding choice can close those gaps.",
   "Üst sınır, hem iki bağımsız 15° geçişine 60 saniye hem basılı vakte bir dakika içinde kalan en az bir tam dakika bulunan günleri sayıyor. Kingston noktasında 2026’nın 62 sabahında basılı saat iki koşulu birlikte sağlamak için fazla geçti. Bu farklar yuvarlamayla kapanamaz.")+
  '</p><details><summary>'+t("Fajr by centre and year · fixed ±1 minute","Merkez ve yıl bazında sabah · sabit ±1 dakika")+'</summary><p>'+
  t("Reflection uses evening twilight within the physical limits. The weekly test uses it only when the previous seven consecutive dawns at the same UTC offset all matched that way and the default missed at least one. It gained 38 matches with no losses, all in Kingston. The sample includes partial years. These are retrospective tests.",
    "Yansıtmada akşam alacakaranlığından hesaplanan sabahı fiziksel sınırda tuttuk. Haftalık denemede, aynı saat farkındaki önceki yedi ardışık sabahın tümü böyle tutmuşsa ve varsayılan en az birini kaçırmışsa yansıtmayı kullandık. Tamamı Kingston’da 38 eşleşme kazandık, kayıp olmadı. Bazı yıllarda yalnız belirli aylar var. Bu denemeler geçmişe dönük.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL DE421</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/isna-limits.json">JSON</a></p><div id="isnaLimitTable"></div></details>'+
  '<details id="sameDayIsnaStudy"><summary>'+t("Could one Fajr adjustment work across four centres?","Tek bir sabah ayarı dört merkezde işe yarar mı?")+'</summary><p>'+
  t("In 2026 Kingston matched on 227 of 365 mornings. All 138 misses fell between June and December. The calendar was two minutes later on 125 days and three minutes later on 13. The other centres missed once in total.",
    "Kingston’da 2026’da 365 sabahın 227’si uydu. Tolerans dışındaki 138 günün tamamı haziran ile aralık arasındaydı. Takvim 125 gün iki dakika, 13 gün üç dakika daha geçti. Diğer üç merkezde toplam bir gün sınırı aştı.")+
  '</p><p>'+t("Cells count matches within one minute. Seconds show the monthly mean of printed Fajr minus the unrounded JPL DE421 crossing at −15°. Positive means later. The last column fits one shared delay per month before rounding, preserving every existing match within one minute.",
    "Hücrelerde ±1 dakika içindeki günler yer alıyor. Saniye sütunu, basılı sabah vaktinden JPL DE421 ile hesaplanan yuvarlanmamış −15° geçişi çıkarıldığında bulunan aylık ortalamayı gösteriyor. Pozitif değer takvimin daha geç olduğunu gösterir. Son sütunda her ay için dört merkeze yuvarlamadan önce aynı ayarı uyguladık ve ±1 dakika içindeki tüm sonuçları koruduk.")+
  '</p><div id="sameDayIsnaRows"></div><p>'+
  t("Searching ±180 seconds in one-second steps gave Kingston 264/365 with one annual adjustment and 357/365 with monthly adjustments. The target is 362. We used the same calendars to choose and score adjustments, so these results cannot predict another year.",
    "±180 saniyeyi birer saniye adımla taradık. Kingston’da yıl boyunca tek ayarla 264/365, aylık ayarlarla 357/365 elde ettik. Hedef 362 gün. Ayarları aynı takvimlerle seçip ölçtüğümüz için bu sonuçlar gelecek yılın başarısını göstermez.")+
  '</p><p>'+t("Even allowing a different shared shift each day, 17 dates have no common solution after rounding to minutes. Before rounding that count falls to three in AzanAir, DE421 and PyEphem. This test cannot identify the cause of the local differences.",
    "Her gün ayrı bir ortak ayara izin versek bile dakikaya yuvarladıktan sonra 17 tarihte dört merkez aynı anda toleransa giremiyor. Yuvarlamadan önce bu sayı AzanAir, DE421 ve PyEphem hesaplarının her birinde üçe iniyor. Bu test yerel farkın nedenini belirleyemez.")+
  '</p><p><a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="https://icocnj.org/prayer-times/calendar">Ocean County</a> · <a href="https://firstclevelandmasjid.org/prayer-times">Cleveland</a> · <a href="https://myisd.org/monthly-prayer-timings/index.html">Newark</a> · <a href="calendar/review/isna-same-day.json">JSON</a></p></details>'+
  '<details id="isnaThresholdStudy"><summary>'+t("How far from 15° would a 99% match take us?","%99 uyum için 15° geçişinden ne kadar uzaklaşmak gerekir?")+'</summary><p>'+
  t("For each printed Fajr we checked three whole minutes, one minute earlier, the printed time and one minute later. For each option we used the larger distance to the two independent 15° crossings. The table shows the smallest time allowance needed to reach each target if we could always pick the best option. Partial years cover only the dates observed.",
  "Basılı sabah vaktini, bir dakika öncesini ve bir dakika sonrasını sınadık. Her seçenek için iki bağımsız 15° hesabından daha uzakta olanına mesafeyi aldık. Tablo, her gün en iyi seçeneği önceden bilsek hedefe ulaşmak için gereken en küçük toleransı gösteriyor. Eksik yıllarda yalnız gözlenen günler var.")+
  '</p><div id="isnaThresholds"></div><p>'+t("Kingston in 2026 needs 362 matches in 365 mornings. At least 59 would exceed 60 seconds from one or both crossings and at least one would need about 101.6 seconds. These are lower bounds. ISNA times remain unchanged.",
  "Kingston’da 2026 için 365 sabahın 362’si tutmalı. En az 59 sabah bir veya iki geçişten 60 saniyeden fazla uzaklaşmak gerekiyor. En az bir sabah için yaklaşık 101,6 saniye gerekiyor. Bunlar alt sınırlar. ISNA vakitlerini değiştirmedik.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL DE421</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/isna-limits.json">JSON</a></p></details>'+
  '<details id="priorFajr"><summary>'+t("Can five previous dawns predict the printed minute?","Önceki beş sabah basılı vakti öngörebilir mi?")+'</summary><p>'+
  t("We used five consecutive differences between print and the calculated dawn. All five must point in the same direction, none may exceed three minutes and at least one must exceed one minute. We used the median, capped at two minutes. Missing dates reset the history. The calculation uses no clock from the forecast day.",
    "Basılı saat ile hesap arasındaki önceki beş günün farkını aldık. Beşi de aynı yönde, en çok üç dakika olmalı ve en az biri bir dakikayı aşmalı. Ortancayı en çok iki dakika uyguladık. Eksik gün olunca baştan başladık. Tahmin gününün basılı saatini kullanmadık.")+
  '</p><p>'+t("In Kingston in 2026 this matched 363 of 365 mornings within one minute, but 154 estimates were over 60 seconds from the 15° crossing. Selecting the window using other centres gave 360 matches. Limiting the five-day estimate to 55 seconds from the calculated crossing gave 285. The default matched 227. These forecasts do not set prayer times.",
    "Kingston’da 2026’da 365 sabahın 363’ü bir dakika içinde kaldı. Ancak 154 tahmin 15° geçişinden 60 saniyeden fazla uzaktı. Gün sayısını diğer merkezlerden seçince 360 eşleşme kaldı. Beş günlük tahmini hesaplanan geçişten 55 saniyeyle sınırlayınca 285 eşleşme elde ettik. Varsayılan 227 idi. Bu tahminler namaz vakitlerini değiştirmiyor.")+
  '</p><p>'+t("The centre and earlier-year tests choose the window on separate data, then use earlier clocks from the local calendar. The last column counts five-day forecasts beyond 60 seconds from either independent solar calculation. Partial years remain separate.",
    "Merkez hariç ve önceki yıllar sütunlarında gün sayısını ayrı verilerden seçtik, sonra yerel takvimin önceki saatlerini kullandık. Son sütun iki bağımsız astronomi hesabından en az birine 60 saniyeden uzak beş günlük tahminleri sayıyor. Eksik yıllar ayrı gösterildi.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/">FCNA</a> · <a href="calendar/review/isna-prior.json">JSON</a></p><div id="isnaPriorRows"></div></details>'+
  '<h3 id="usStudy">ISNA · New Jersey</h3><p>'+
  t("The Islamic Center of Ocean County publishes five adhan times each day. We checked them at the mosque coordinates, excluding congregation times. The dash for sunrise means the calendar omits it. This local calculation is not an independent observation of twilight.",
  "Ocean County İslam Merkezi her gün beş ezan vakti yayımlıyor. Cami koordinatlarında ezan saatlerini karşılaştırdık, cemaat saatlerini almadık. Takvimde doğuş yer almadığı için hücresi boş. Bu yerel hesap alacakaranlık gözlemi değildir.")+
  '</p><div id="isnaUS"></div><p>'+
  t("The table keeps the US and Canadian results separate. The Asr trial fixes solar declination at 00:00 UTC for the entire day. The default uses solar noon for the reference shadow and recomputes the Sun for the afternoon crossing.",
  "ABD ve Kanada sonuçlarını ayrı gösteriyoruz. İkindi denemesinde güneşin 00.00 UTC’deki dik açıklığını gün boyunca sabit tuttuk. Varsayılan hesap öğle gölgesini güneş öğlesinde belirliyor ve ikindi geçişi için güneş konumunu yeniden hesaplıyor.")+
  '</p><p>'+t("The symmetry experiment lost 24 previously matching dawns here. Keeping declination fixed brought Asr to 365/365 but lost 93 Asr matches in Kingston. We kept both defaults.",
  "Simetri bu konumda 24 uyumlu sabahı kaybettirdi. Dik açıklığı sabit tutmak ikindide 365/365 sağladı ancak Kingston’da 93 uyumlu ikindiyi bozdu. İki varsayılan hesabı da koruduk.")+
  ' <a href="https://icocnj.org/prayer-times/calendar?month=12&amp;year=2026">Ocean County</a> · <a href="https://mosqueopedia.com/mosque/islamic-center-of-ocean-county-toms-river">Toms River</a> · <a href="calendar/review/isna-us.json">JSON</a></p>'+
  '<h4>'+t("Toms River · Asr across three years","Toms River · üç yıllık ikindi kontrolü")+'</h4><p>'+
  t("The mosque generates these schedules on request. Default dawn matched all 1,095 days. For Asr we let the fixed calculation choose a minute only if it stayed close to the moving solar solution. A 45-second limit worked in 2026 but fell short in 2027. We then selected 55 seconds and checked 2025 separately.",
    "Cami bu takvimleri istek üzerine hesaplıyor. Varsayılan imsak 1.095 günün tamamında uydu. İkindide sabit dik açıklık hesabının önerdiği dakikayı yalnızca Güneş’in hareketini izleyen hesaba yakınsa kullandık. 45 saniye sınırı 2026’da tuttu, 2027’de hedefin altında kaldı. Sonra 55 saniyeyi seçip 2025’i ayrıca kontrol ettik.")+
  '</p><div id="oceanTrial"></div><p>'+
  t("The 55-second trial recovered 80 Asr times. Three exact matches moved one minute. On 30 and 31 January 2027 it was two minutes later than the table but six seconds from the independent shadow calculation. All 1,095 estimates were within 56 seconds of that calculation. The trial lost 46 matches in Kingston and is limited to this mosque.",
    "55 saniyelik deneme 80 ikindi vaktini geri kazandırdı. Üç tam eşleşme bir dakika ayrıldı. 30 ve 31 Ocak 2027’de sonuç takvimden iki dakika geç, bağımsız gölge hesabından altı saniye uzaktı. 1.095 sonucun tamamında bağımsız hesapla fark en fazla 56 saniyeydi. Kingston’da 46 eşleşme kaybettiren deneme yalnız bu camiyle sınırlı.")+
  ' <a href="https://icocnj.org/prayer-times/calendar?month=1&amp;year=2025">2025</a> · <a href="https://icocnj.org/prayer-times/calendar?month=1&amp;year=2027">2027</a> · <a href="calendar/review/isna-crossings.json">JSON</a></p>'+
  '<h3>ISNA · London, Ontario</h3><p>'+
  t("The centre names ISNA without stating an angle. For December 2026 all six clocks were within a minute at the mosque and the catalog point. At the latter, 15° matched all 31 printed dawns exactly and 13° matched none within tolerance. These are two checks of one month, not independent samples.",
  "Merkez ISNA adını veriyor, açıyı belirtmiyor. Aralık 2026’da cami ve katalog noktalarında altı vaktin tamamı bir dakika içindeydi. Katalog noktasında 15° ile 31 imsak birebir tuttu. 13° ile hiçbiri tolerans içinde kalmadı. İki konum aynı aylık takvimle karşılaştırıldı.")+
  ' <a href="https://islamiccentre.ca/prayer-times/">ICSWO</a> · <a href="https://mapcarta.com/W129445111">Mapcarta</a> · <a href="calendar/review/ontario.json">JSON</a></p><div id="ontarioTable"></div>'+
  '<h3 id="dawnStudy">'+t("Dawn and evening symmetry","Sabah ve akşam simetrisi")+'</h3><p>'+
  t("We reflected evening twilight around solar noon and rounded up. This approximates a table, not the physical morning crossing. It differs from calculated dawn by over a minute on 66 days in Kingston (15°) and 47 in Lisbon (18°).",
  "Akşam alacakaranlığını güneş öğlesine göre sabaha yansıtıp dakikayı yukarı yuvarladık. Bu yaklaşım bir takvimi yaklaşık olarak verir. Gerçek sabah geçişiyle aynı değildir. Hesaplanan sabahtan Kingston’da (15°) 66, Lizbon’da (18°) 47 gün bir dakikadan fazla ayrıldı.")+
  '</p><div id="morning"></div><p>'+
  t("In 2026, printed dawn plus Isha was within a minute of twice the printed noon every day. The 2024 symmetry trial matched all 184 dawns in A (March, April, October) and B (January, July, November). Restricting the estimate to 60 seconds around the actual morning crossing matched 174/184 in 2024, 237/304 in 2025 and 301/365 in 2026.",
  "2026’da basılı imsak ve yatsı saatlerinin toplamı her gün öğle saatinin iki katından en fazla bir dakika ayrıldı. 2024 simetri denemesinde A (mart, nisan, ekim) ve B (ocak, temmuz, kasım) gruplarında 184 imsak da tuttu. Tahmini sabah geçişinden en fazla 60 saniye uzaklıkta tuttuğumuzda 2024’te 174/184, 2025’te 237/304, 2026’da 301/365 eşleşme elde ettik.")+
  '</p><p>'+t("Kingston 2025 A includes January, March, November and December. Symmetry lost 17 previously matching dawns. All 21 misses occurred on 9–31 March. On 8 and 9 March, all six printed clocks repeat after removing the daylight saving change. We retained both dates and kept astronomical dawn.",
  "Kingston 2025 A grubu ocak, mart, kasım ve aralık aylarını kapsıyor. Simetri daha önce uyumlu 17 sabahı kaybettirdi. 21 sapmanın tamamı 9–31 Mart’ta. Yaz saati farkı çıkarıldığında 8 ve 9 Mart’ta basılı altı vakit de aynı. İki tarihi de koruduk ve astronomik sabah hesabını değiştirmedik.")+
  '</p><p>'+t("Group B covers May, June, July and October. Symmetry lost 26 previous matches. Rounding the astronomical crossing up instead matched 244 of 246 days in A+B but lost two earlier matches. In 2026 it matched 289 of 365 days and lost 12. None of these trials replaces the ISNA default.",
  "B grubu mayıs, haziran, temmuz ve ekim aylarını kapsıyor. Simetri 26 eski eşleşmeyi kaybettirdi. Astronomik geçişi yukarı yuvarlamak A+B grubunda 246 günün 244’ünü tutturdu ancak iki eski eşleşmeyi bozdu. 2026’da 365 günün 289’u tuttu ve 12 eski eşleşme kayboldu. ISNA varsayılanını koruduk.")+
  '</p><p>'+t("Group C adds February and April 2025. Using the previous solar day during daylight saving time only, with the original civil date and offset, reproduces 304/304 published dawns that year. August and September are missing. The same test fails in 2024 and 2026. A possible row duplication cannot justify shifting actual schedules.",
  "C grubu Şubat ve Nisan 2025’i ekliyor. Yalnız yaz saati süresince önceki günün güneş hesabını denedik. Yerel tarih ve saat dilimini koruyunca o yıl 304/304 imsak takvimle uyuştu. Ağustos ve eylül eksik. Aynı deneme 2024 ve 2026’da başarısız oldu. Olası satır tekrarı nedeniyle uygulamadaki vakitleri kaydırmıyoruz.")+
  '</p><p id="springCheck">'+t("Only in 2025 did both sunrise and Maghrib repeat across the March clock change after subtracting one hour. Using the summer lag only when both repeated matched 853/853 published dawns across the three samples, including 573 exact minutes. Ten exact matches moved one minute. This retrospective test uses the printed calendar. It cannot predict an unseen year.",
  "Martta saatler ileri alındığında bir saati çıkarınca hem güneş hem akşam yalnız 2025’te tekrar etti. Yazın bir gün geriden hesaplamayı yalnız bu iki saat tekrarlanınca uyguladık. Üç örneklemde 853 sabahın tamamı bir dakika içinde, 573’ü tam dakikasında eşleşti. Önceden tam tutan 10 sonuç bir dakika ayrıldı. Deneme basılı takvimi kullandığı için yeni bir yılı öngörmüyor.")+
  '</p><p>'+t("Against an independent 15° morning crossing, 10 estimates were over a minute early and 269 over a minute late. In 2026, 62 dates admit no whole minute within 60 seconds of both the crossing and the printed time. The default still uses morning twilight.",
  "Bağımsız 15° sabah geçişine göre 10 tahmin bir dakikadan fazla erken, 269 tahmin bir dakikadan fazla geç çıktı. 2026’da 62 gün hem geçişe hem basılı saate en fazla 60 saniye uzaklıkta bir tam dakika yok. Varsayılan hesap sabah geçişini kullanıyor.")+
  ' <a href="https://kingstonmuslims.ca/wp-content/uploads/2024/01/ISK-Prayer-Timings-April-2024.pdf">ISK 04/2024</a> · <a href="https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-April-2025.pdf">ISK 04/2025</a> · <a href="https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/">FCNA</a> · <a href="https://kingstonmuslims.ca/prayer-timings/">Kingston</a> · <a href="https://praytimes.org/docs/calculation">PrayTimes</a></p>'+
  '<h4 id="kingstonStudy">'+t("Kingston · preserving existing matches","Kingston · mevcut eşleşmeleri koruma")+'</h4><p>'+
  t("The optional calculateKingstonTimetableTrial uses the repeated-row observation only in summer time in 2025. We round the reflection to the nearest minute. Moving Fajr earlier requires a two-minute gap. Moving it later requires one. The result stays within 60 seconds of that morning’s 15° crossing. Imsak follows Fajr. Other clocks stay unchanged.",
    "Seçimlik calculateKingstonTimetableTrial tekrarlanan satır bulgusunu yalnız 2025’te yaz saati süresince kullanıyor. Yansıma tahminini en yakın dakikaya yuvarlıyoruz. Sabahı erkene almak için en az iki, ileri almak için bir dakika fark arıyoruz. Sonuç o sabahki 15° geçişine en fazla 60 saniye uzaklıkta kalıyor. İmsak öncesi uyarı aynı miktarda kayıyor. Diğer vakitler değişmiyor.")+
  '</p><div id="kingGuard"></div><p>'+
  t("On 853 observed days the match count rose from 641 to 779. No exact or within-minute matches were lost. PyEphem checked all 1,096 days of 2024–26, with a maximum distance of 59.641 seconds. The 243 days without a calendar count only in that solar check. This retrospective trial remains below 99%.",
  "Takvimi bulunan 853 günde uyum 641’den 779’a çıktı. Birebir veya bir dakika içindeki hiçbir eşleşme kaybolmadı. 2024–26 döneminin 1.096 gününde PyEphem ile ölçülen en büyük fark 59,641 saniye. Takvimi bulunmayan 243 gün yalnız Güneş kontrolüne dahil. Bu geriye dönük deneme %99’un altında.")+'</p>'+
  '<p>'+t("For 2026, even choosing the best minute for each printed dawn caps agreement at 303/365 under the 60-second limit. Reaching 99% would require allowing at least 101.5 seconds from the crossing. In a separate February 2022 check, all 168 times already matched and the trial changed none.",
    "2026’da her basılı imsak için en uygun dakikayı seçsek bile 60 saniye sınırında en fazla 303/365 eşleşme mümkün. %99 için geçişten en az 101,5 saniye uzaklaşmaya izin vermek gerekir. Ayrı incelediğimiz Şubat 2022’de 168 vaktin tamamı zaten uyumluydu. Deneme hiçbirini değiştirmedi.")+
    ' <a href="https://kingstonmuslims.ca/wp-content/uploads/2021/12/ISK-Prayer-Timings-February-2022.pdf">ISK 02/2022</a> · <a href="calendar/review/kingston-winter.json">JSON</a></p>'+
  '<p>'+t("Skyfield with JPL DE421 independently checked all 1,096 trial dawns. The largest distance was 59.613 seconds. On 18 and 29 September 2026 both external calculations allow the next minute, but the library’s crossing puts it just outside 60 seconds. The original trial keeps those minutes.",
  "Skyfield ve JPL DE421 ile 1.096 sabahı bağımsız olarak kontrol ettik. En büyük fark 59,613 saniyeydi. 18 ve 29 Eylül 2026’da iki dış hesap da bir sonraki dakikaya izin veriyor. Kütüphanenin geçiş hesabında ise bu dakika 60 saniye sınırını aşıyor. İlk denemede bu dakikalar korunuyor.")+
  ' <a href="https://rhodesmill.org/skyfield/positions.html">Skyfield</a> · <a href="calendar/review/kingston-check.json">JSON</a></p>'+
  '<h4>'+t("Which minutes do both models allow?","İki model hangi dakikalara izin veriyor?")+'</h4><p>'+
  t('The optional guard in calculateKingstonTimetableTrial uses only minutes within 60 seconds of both independent 15° crossings. The table shows Fajr within one minute of the printed time and the highest possible count under that condition.',
  'calculateKingstonTimetableTrial içindeki seçimlik denetim, iki bağımsız 15° geçişine de en çok 60 saniye uzaklıktaki dakikaları kullanıyor. Tablo, basılı sabah vaktine bir dakika içinde uyan günleri ve bu koşulda erişilebilecek en yüksek sayıyı gösteriyor.')+
  ' <code>guard: "dual"</code></p><div id="kingDual"></div><p>'+
  t("The change recovered two mornings, bringing the count to 781/853. August 3, 2024 also moved one minute later. It has no calendar observation and adds no match. The maximum separation was 59.991 seconds over 1,096 days. The default ISNA schedule stays unchanged.",
  "İki sabah daha eşleşti ve toplam 781/853 oldu. 3 Ağustos 2024 de bir dakika ileri gitti. Takvim kaydı bulunmadığından o gün puana katılmadı. 1.096 günde en büyük uzaklık 59,991 saniyeydi. Varsayılan ISNA hesabı değişmedi.")+
  ' <a href="calendar/review/kingston-precision.json">JSON</a></p>'+
  '<h4>'+t("Can a matching dawn identify the formula?","Sabah uyumu formülü belirler mi?")+'</h4><p>'+
  t("Kingston’s older page names PrayTimer 2.0. Its current page confirms 15° but gives no software version. In this separate 2026 test we rounded five solar events upward. The final three models freeze the Sun’s coordinates at the indicated time. The last column counts dawns more than 60 seconds from DE421. Four models match every printed dawn, but their sunrise results differ.",
  "Kingston’ın eski sayfası PrayTimer 2.0 adını veriyor. Güncel sayfa 15° ölçütünü doğruluyor, yazılım sürümünü belirtmiyor. Ayrı 2026 testinde beş vakti yukarı yuvarladık. Son üç model Güneş’in koordinatlarını belirtilen anda sabit tutuyor. Son sütun DE421’e uzaklığı 60 saniyeyi aşan sabahları sayıyor. Dört model tüm sabahlarda uyumlu, güneş doğuşu sonuçları farklı.")+
  ' <a href="https://kingstonmuslims.ca/prayertimes/prayer.htm">ISK · '+t("archive","arşiv")+'</a> · <a href="calendar/review/kingston-epochs.json">JSON</a></p><div id="kingEpoch"></div>'+
  '<h3>'+t("Kingston · estimating the printed Fajr column","Kingston · basılı sabah sütununu tahmin etme")+'</h3><p>'+
  t("A separate estimate allows up to two minutes of delay from the default, using the reflected evening angle rounded to the nearest minute. Across the 853 observed mornings in 2024–26 it preserved every exact match and reached 850 within one minute. On 2 and 26 July and 3 August 2026 the estimate was two minutes early.",
    "Ayrı bir denemede akşam açısını öğleye göre yansıtıp en yakın dakikaya yuvarladık. Varsayılana göre en çok iki dakika gecikmeye izin verdik. 2024–26 döneminde ölçülen 853 sabahın 850’si bir dakika içinde kaldı. Bütün tam eşleşmeler korundu. 2 ve 26 Temmuz ile 3 Ağustos 2026’da tahmin iki dakika erken çıktı.")+
  '</p><div id="printKing"></div><p>'+
  t("On 114 of the 853 mornings this estimate was more than 60 seconds after the 15° crossing. The largest delay across 1,096 days was 103.849 seconds. The February and May 2022 controls needed no additional delay. This study predicts printed minutes only. We excluded it from ISNA scores and scheduling.",
    "853 sabahın 114’ünde tahmin 15° geçişinden 60 saniyeden fazla sonraydı. 1.096 günde en büyük gecikme 103,849 saniyeydi. Şubat ve Mayıs 2022 kontrollerinde ek gecikme gerekmedi. Bu deneme yalnızca basılı dakikayı tahmin ediyor. ISNA puanına ve vakit hesabına dahil etmedik.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="calendar/review/kingston-print.json">JSON</a></p>'+
  '<h3 id="kingPaper">'+t("Kingston · when calendars disagree","Kingston · takvimler çeliştiğinde")+'</h3><p>'+
  t("The 12 Kingston PDFs for 2026 contain 26 saved versions. Across 334 days with multiple versions, none of the six times changed. These include 114 of the 138 dawn differences over one minute. Printing software alone does not identify the calculator.",
    "Kingston’ın 2026 yılına ait 12 PDF dosyasında 26 kayıtlı sürüm var. Birden fazla sürümü olan 334 günde altı vakit değişmedi. Bu günler, bir dakikayı aşan 138 sabah farkının 114’ünü içeriyor. Baskı yazılımından hesaplayıcıyı belirleyemedik.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK 2026</a></p><p>'+
  t("Choosing a separate solar calculation time for each column matched all 2,190 Kingston events within one minute when each month was tested in turn on the other eleven. But 157 dawns were over 60 seconds from the 15° crossing. The same settings lost 64 one-minute dawn matches in 2025 and 21 in 2022. We kept standard ISNA.",
    "Her sütuna ayrı Güneş hesap anı seçip her ayı diğer 11 ayla tahmin ettiğimizde 2.190 vaktin tamamı bir dakika içinde kaldı. Ancak 157 sabah 15° geçişine 60 saniyeden uzaktı. Aynı ayarlar 2025’te 64, 2022’de 21 sabah eşleşmesini kaybettirdi. Standart ISNA’yı koruduk.")+
  ' <a href="https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf">ISK 03/2025</a></p><p>'+
  t("We reran the fixed six epochs using the library’s solar coordinates. Kingston 2026 still matched within one minute throughout, with 1,715 exact readings. Here 158 dawns exceeded 60 seconds from the JPL crossing. On the other 9,825 readings the model gained 95 matches and lost 630. Rounding Fajr up alone lost 75. Other years and cities cover different months and columns.",
    "Aynı altı hesap anını kütüphanenin Güneş koordinatlarıyla yeniden sınadık. Kingston 2026’da tüm vakitler bir dakika içinde kaldı, 1.715’i birebir tuttu. Bu hesapta 158 sabah JPL geçişinden 60 saniyeden fazla ayrıldı. Diğer 9.825 vakitte 95 eşleşme kazandık, 630 kaybettik. Yalnız sabahı yukarı yuvarlama 75 eşleşmeyi bozdu. Diğer yıl ve şehirlerde mevcut aylar ve sütunlar farklı.")+
  ' <a href="calendar/review/transfer.json">JSON</a></p><details><summary>'+t("Compare by year and city","Yıl ve şehir bazında karşılaştır")+'</summary><div id="isnaControl"></div><p>'+
  t("In Kingston itself the fixed trial lost 106 matches in 2025 and gained 24. A separate 2026 check at the Cleveland mosque lost 32 Fajr and 8 Asr matches at ±1 minute. All 40 still fall within ±2 minutes.",
    "Sabit deneme Kingston’ın kendi 2025 örnekleminde 106 eşleşme kaybetti ve 24 kazandı. Cleveland camisindeki ayrı 2026 kontrolünde ±1 dakikada 32 sabah ve 8 ikindi eşleşmesi kayboldu. Bu 40 vaktin hepsi ±2 dakikada eşleşiyor.")+
  ' <a href="https://firstclevelandmasjid.org/prayer-times">First Cleveland Masjid</a></p><div id="clevelandControl"></div><p>'+
  t("In 2027 all 2,190 Cleveland adhan times matched ordinary ISNA within one minute. The Kingston adjustment moved 44 mornings outside one minute. All were still within three. We found no 2027 Kingston calendar and left the default unchanged.",
    "Cleveland’da 2027’nin 2.190 ezan vakti de standart ISNA hesabına bir dakika içinde uydu. Kingston uyarlaması 44 sabahı bir dakika dışına çıkardı. Hepsi üç dakika içinde kaldı. Kingston için 2027 takvimi bulamadık. Varsayılanı koruduk.")+
  '</p><div id="isna76Rows"></div><p>'+reportData.isna76.sources.map(s=>'<a href="'+s.url+'">'+s.url.slice(-7)+'</a>').join(" · ")+'</p></details><p>'+
  t("For 1 and 2 May 2022, the Ramadan sheet gives Fajr two minutes later than the May sheet. All six times on 2 May in the Ramadan sheet match 1 May in the monthly sheet. We show both, using the monthly sheet only once in the annual totals. January Dhuhr was two minutes early on the 29th and 30th.",
    "1 ve 2 Mayıs 2022’de Ramazan çizelgesindeki sabah vakti mayıs takviminden iki dakika geç. Ramazan çizelgesinin 2 Mayıs satırı, aylık takvimin 1 Mayıs satırıyla altı vakitte de aynı. İkisini de gösterdik. Yıllık hesapta bu günleri yalnız aylık takvimden aldık. 29 ve 30 Ocak’ta öğleyi iki dakika erken hesapladık.")+
  ' <a href="https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-January-2022.pdf">'+t("January","Ocak")+'</a> · <a href="https://kingstonmuslims.ca/wp-content/uploads/2022/03/ISK-Ramadan-1443-Calendar-2022.pdf">'+t("Ramadan","Ramazan")+'</a> · <a href="https://kingstonmuslims.ca/wp-content/uploads/2022/ISK-Prayer-Timings-May-2022.pdf">'+t("May","Mayıs")+'</a></p><div id="kingSheets"></div><p>'+
  t("Checking the reflected estimate against the Sun’s declination at the following local midnight recovered the last three 2026 matches. It reached 853/853 in 2024–26, but still lost eight April 2022 matches. In 2024–26, 167 estimates were over a minute from the independent dawn.",
    "Yansıtma tahminini izleyen yerel gece yarısındaki Güneş dik açıklığıyla karşılaştırmak 2026’daki son üç farkı kapattı. 2024–26’da 853/853 elde ettik. Nisan 2022’de ise sekiz doğru eşleşme hâlâ kayboluyordu. 2024–26’da 167 tahmin bağımsız imsak hesabından bir dakikadan fazla saptı.")+
  '</p><div id="kingColumns"></div><h4>'+t("Can sunrise and Maghrib predict the printed date?","Doğuş ve akşam saatleri takvimde kullanılan günü gösterebilir mi?")+'</h4><p>'+
  t("We used the first seven days of each month to compare sunrise and Maghrib for the stated and preceding dates. We chose the previous day only when it improved both columns. A repeated pair after the March 2025 clock change switched the rule that day. We reflected the selected evening across transit and rounded up.",
    "Her ayın ilk yedi gününde doğuş ve akşamı hem o gün hem önceki gün için sınadık. Önceki güne yalnız iki sütunda da toplam hata azaldığında geçtik. Mart 2025’te saat değişince iki vaktin de tekrarlanması seçimi o gün değiştirdi. Seçilen akşamın alacakaranlık vaktini güneş öğlesine göre yansıtıp yukarı yuvarladık.")+
  '</p><p>'+t("Across 32 months the remaining 749 dawns all matched within one minute, including 509 exact matches. The default matched 587. Eleven exact matches shifted by a minute. We refined the rule on these calendars and used two printed times from the transition day. On 241 mornings the result differed from the 15° crossing by over 60 seconds. This is a retrospective calendar test only. ISNA results and prayer times are unchanged.",
    "32 ayın kalan 749 sabahı bir dakika içinde kaldı. 509’u birebir eşleşti. Varsayılan hesapta 587 sabah tolerans içindeydi. Önceden birebir tutan 11 sonuç bir dakika kaydı. Kuralı bu takvimlerle geliştirdik ve geçiş gününden iki basılı vakit kullandık. 241 sabahta 15° geçişine göre fark 60 saniyeyi aştı. Bu geriye dönük deneme ISNA puanını ve namaz vakitlerini değiştirmiyor.")+
  ' <a href="calendar/review/kingston-columns.json">JSON</a></p><details id="kingMonths"><summary>'+t("Compare all 32 months","32 ayı karşılaştır")+'</summary><div id="kingWeeks"></div></details>'+
  '<h4>'+t("Can we predict Fajr without the calendar?","Takvime bakmadan sabahı tahmin edebilir miyiz?")+'</h4><p>'+
  t("On 27 July 2026 the Sun reached 15° below the horizon at about 04:07:53 local time. The default gave 04:08 and the calendar and reflection gave 04:10. Of 241 estimates over 60 seconds from the crossing, 185 could move back inside that limit while staying within a minute of print. On 56 dates no whole minute satisfies both. The 60-second limit is our diagnostic choice.",
  "27 Temmuz 2026’da Güneş yerel saatle yaklaşık 04.07.53’te ufkun 15° altından geçti. Varsayılan sonuç 04.08, takvim ve yansıtma sonucu 04.10’du. Geçişten 60 saniyeden fazla uzaklaşan 241 tahminin 185’i takvimle bir dakika içinde kalırken bu sınırın içine çekilebildi. 56 tarihte iki koşulu karşılayan tam dakika yoktu. 60 saniye sınırını bu inceleme için biz seçtik.")+
  '</p><p>'+t("We removed all calendar inputs and rounded the reflected time up. In 2025 using the preceding date during daylight saving time worked best. In 2024 and 2026 the same date worked better. The calendars still name ISNA 15°. We found no confirmation of a formula change. Losses count previously matching dates that moved outside one minute. The 749 dates are a subset.",
  "Takvimden saat almadan yansıtılan vakti yukarı yuvarladık. 2025’te yaz saatinde önceki günü kullanmak, 2024 ve 2026’da aynı günü kullanmak daha iyi sonuç verdi. Takvimlerde yine ISNA 15° yazıyor. Formülün değiştiğini doğrulayamadık. Kayıp, önceden bir dakika içinde kalan ve denemede sınırı aşan gün sayısıdır. 749 gün yıllık satırların alt kümesidir.")+
  ' <a href="calendar/review/kingston-free.json">JSON</a></p><div id="kingFree"></div>'+
  '<details id="austinTransfer"><summary>'+t("Can six centres use the Austin rule?","Altı merkez Austin kuralını kullanabilir mi?")+' · <span id="austinTransferLimit"></span></summary><p>'+
  t("Using only the date and point, reflect the evening 15° crossing around transit. If it rounds later than ordinary Fajr, delay Fajr by one minute only when the result stays within 55 seconds of the calculated morning crossing. The last column tests 60 seconds.",
  "Yalnız tarih ve konumla akşam 15° geçişini güneş öğlesine göre sabaha yansıttık. Yuvarlanan sonuç normal imsaktan sonraysa ve bir dakika eklemek hesaplanan sabah geçişinden 55 saniyeden fazla uzaklaştırmıyorsa imsakı bir dakika geciktirdik. Son sütunda 60 saniye sınırını denedik.")+
  '</p><div id="austinTransferTable"></div><p>'+
  t("At 55 seconds, 108 more mornings matched within one minute. Ocean County lost 176 exact matches and Cleveland lost 64. No common limit in this rule improved the one-minute result without first losing an exact match. The default stays unchanged.",
  "55 saniye sınırıyla 108 sabah daha bir dakika içine girdi. Ocean County’de 176, Cleveland’da 64 birebir eşleşme kayboldu. Bu kuralda tüm merkezlere aynı sınırı uygulayınca birebir eşleşme kaybetmeden bir dakika içindeki sonuç sayısı artmadı. Varsayılanı koruduk.")+
  ' <a href="https://austinmosque.org/wp-content/uploads/2024/01/Monthly-prayer-times-Sep-24.pdf">Austin 2024</a> · <a href="https://austinmosque.org/wp-content/uploads/2025/01/Sep-2025.pdf">2025</a> · <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="calendar/review/isna45.json">JSON</a></p></details>'+
  '<details id="kingHorizon"><summary>'+t("Can one printed day explain Fajr?","Tek günlük takvim imsak farkını açıklıyor mu?")+' · <span id="kingHorizonWindow"></span></summary><p>'+
  t("We used only that day’s printed sunrise and Maghrib to choose which solar date fit better, the stated date or one day earlier. We reflected the evening 15° crossing around solar noon and rounded up. This requires a published timetable.",
  "Yalnız o gün basılı olan güneş doğuşu ve akşam vaktine bakarak takvim tarihiyle bir önceki tarihten hangisinin daha iyi uyduğunu seçtik. Akşam 15° geçişini güneş öğlesine göre sabaha yansıtıp yukarı yuvarladık. Bu işlem için yayımlanmış bir takvim gerekiyor.")+
  '</p><div id="kingHorizonTable"></div><p>'+
  t("Within one minute, Kingston gained 170 matches and lost 23 across 973 mornings. The 60-second limit around the calculated morning crossing left 847 matches. All 297 Austin mornings with printed coordinates matched within one minute, but four exact matches moved. These dates overlap earlier studies and do not change the ISNA scores.",
  "Kingston’da 973 sabahın 170’i bir dakika sınırına girdi, 23’ü sınırın dışına çıktı. Hesaplanan sabah geçişine 60 saniye sınırı koyunca 847 eşleşme kaldı. Austin’de koordinatları basılı 297 sabahın tamamı bir dakika içinde kaldı ama dört birebir eşleşme kayboldu. Bu tarihler önceki incelemelerle örtüşüyor ve ISNA puanını değiştirmiyor.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="#austinStudy">Austin</a> · <a href="calendar/review/kingston-horizon.json">JSON</a></p></details>'+
  '<h4>'+t("Forecast using earlier dates only","Yalnız önceki günlerle tahmin")+' · <span id="kingRollingWindow"></span></h4><p>'+
  t("The 973 mornings include the earlier 749 and the first week of each month. If both sunrise and sunset over the last seven available consecutive days fit the previous solar date better in UTC, we use that date for the reflection. A repeated pair at the spring clock change carries forward from the following day until daylight saving ends.",
  "973 sabah, önceki 749 gözlemi ve her ayın ilk haftasını kapsıyor. Geriye doğru en fazla yedi ardışık günde hem doğuş hem batış UTC olarak önceki güne daha yakınsa yansıtmayı o tarihle yapıyoruz. Yaz saatine geçişte iki saat de UTC olarak tekrarlanırsa ertesi günden yaz saati sonuna kadar önceki günü kullanıyoruz.")+
  '</p><p>'+t("The forecast matched 972 of 973 within one minute. It was two minutes early on 9 March 2025. Without carrying the spring signal forward, 921 matched. Limiting the forecast to 60 seconds from the calculated morning 15° crossing gave 898. The trial displaced 14 exact matches in Kingston and eight in London. It does not change ISNA scores.",
  "Tahmin 973 sabahın 972’sinde bir dakika içinde kaldı. 9 Mart 2025’te iki dakika erkendi. Geçiş bilgisini sonraki günlere taşımayınca 921, tahmini sabah 15° geçişine en fazla 60 saniye uzaklıkta tutunca 898 eşleşme kaldı. Kingston’da 14, London’da sekiz birebir eşleşme kayboldu. Deneme ISNA puanını değiştirmiyor.")+
  ' <a href="https://kingstonmuslims.ca/prayer-timings/">ISK</a> · <a href="https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf">ISK 03/2025</a> · <a href="https://islamiccentre.ca/prayer-times/">London, ON</a> · <a href="calendar/review/kingston-rolling.json">JSON</a></p><div id="kingRolling"></div>'+
  '<h4>'+t("Kingston · 2026 print estimate","Kingston · 2026 basılı takvim tahmini")+'</h4><p>'+
  t("Use the later of standard Fajr and the same evening reflected across solar noon and rounded up. Limit the delay to two minutes. This preserved all 110 exact mornings and added 95. The other five rows use the ordinary calculation. PyEphem reproduced 360 estimates exactly and matched the calendar within one minute on all 365 days.",
  "Aynı akşamın 15° geçişini güneş öğlesine göre yansıtıp yukarı yuvarladık. Varsayılan sabahtan geçse en fazla iki dakika gecikmeye izin verdik. 110 birebir eşleşme korundu ve 95 yeni eşleşme eklendi. Diğer beş satır varsayılan hesabı gösteriyor. PyEphem ile 360 tahmin birebir aynı çıktı ve 365 günün tamamı takvime bir dakika içinde uydu.")+
  '</p><div id="kingDelay"></div><p><code>estimateKingstonPrintedFajr</code> '+
  t("compares clocks only. On 128 dates the estimate differed by more than 60 seconds from the JPL reference crossing. We developed it on these calendars. It does not change prayer times or the general ISNA score.",
  "yalnızca saatleri karşılaştırır. 128 günde tahmin ile JPL verisinden hesaplanan geçiş arasındaki fark 60 saniyeyi aştı. Denemeyi bu takvimlerle geliştirdik. Namaz vakitlerini ve genel ISNA puanını değiştirmiyor.")+
  ' <a href="calendar/review/kingston-delay.json">JSON</a></p>'+
  '<p>'+t("The North American council recommends 15° in the US and 13° in Canada. Kingston explicitly prints 15°. At ISNA Canada’s Mississauga mosque, the 15° calculation was 12–15 minutes later than all 30 Ramadan dawns in 2026. The calendar does not state the angle. We kept it out of the 15° score.",
  "Kuzey Amerika Fıkıh Konseyi ABD için 15°, Kanada için 13° öneriyor. Kingston takviminde açıkça 15° yazıyor. ISNA Canada’nın Mississauga camisinde 15° hesabı 2026 Ramazan takvimindeki 30 sabahın tamamından 12–15 dakika geç. Takvimde açı belirtilmediği için bu örneği 15° puanına katmadık.")+
  ' <a href="https://www.isnacanada.com/wp-content/uploads/2026/01/Ramadan-Calendar-2026-1.pdf">ISNA Canada</a> · <a href="https://mapcarta.com/W32999667">Mississauga</a> · <a href="calendar/review/icc.json">JSON</a></p>'+
  '<details id="canadaStudy"><summary>'+t("ISNA Canada · Yellowknife, Mississauga and Toronto, 2024–26","ISNA Kanada · Yellowknife, Mississauga ve Toronto, 2024–26")+'</summary><p>'+
  t("At the Islamic Centre of Canada in Mississauga, the Moonsighting General twilight calculation matches all 89 Ramadan dawns within ±1 minute. With Dhuhr +5 minutes and Maghrib +3, all six events match in 2025 and 2026 using standard Asr. The 2024 column matches Hanafi Asr instead. These are retrospective comparisons. The calendars do not confirm a software setting.",
  "Mississauga’daki Islamic Centre of Canada için Moonsighting genel şafak hesabı Ramazan’daki 89 sabahın tamamında ±1 dakika içinde. Öğleye beş, akşama üç dakika eklenen hesap, standart ikindiyle 2025 ve 2026’da altı vaktin tamamında bu sınırı sağlıyor. 2024’te ikindi sütunu Hanefî hesabıyla uyuşuyor. Bu geriye dönük karşılaştırma kurumun yazılım ayarlarını doğrulamıyor.")+
  '</p><p>'+t("At Jami Mosque in Toronto, the same standard profile matches only one sunrise in 2025 and no dawns in 2024 within a minute. We keep all seven samples separate from the ISNA and Moonsighting scores. The date links open the original sources. We used the prayer starts, excluding iqama.",
  "Toronto Jami Camisi’nde aynı standart seçenek 2025’te yalnızca bir doğuşta bir dakika içinde kaldı. 2024’te hiçbir sabah bu sınıra girmedi. Yedi örneklemi ISNA ve Moonsighting puanlarından ayrı tutuyoruz. Tarih bağlantıları özgün kaynakları açar. İkametleri dışarıda bırakarak başlangıç saatlerini kullandık.")+
  '</p><p>'+t("For Toronto in 2025, the JPL DE421 sunrise check gives 1/29 within ±1 minute at the mosque, catalog and city points. Adding two minutes would reduce Mississauga from 29/29 to 1/29. The cause remains unconfirmed.",
  "Toronto’da 2025 doğuşları için JPL DE421 kontrolü cami, katalog ve şehir noktalarında ±1 dakikada 1/29 verdi. İki dakika eklemek Mississauga’yı 29/29’dan 1/29’a düşürür. Neden doğrulanamadı.")+
  ' <a href="https://geonames.nrcan.gc.ca/search-place-names/unique?id=FEUZB">Toronto</a></p><p>'+
  t("At the Canadian government reference point for Yellowknife (ICYK), General with standard Asr misses all 59 dawns by 23–64 minutes, always late. ISNA 15° matches 8/59 within one minute. In 2025 all eight matches precede the March 9 clock change. The change in the pattern does not establish a time zone error. The city point may differ from the calendar reference.",
  "Yellowknife (ICYK) için Kanada’nın şehir noktasında standart ikindili Genel profil 59 sabahın tamamında 23–64 dakika geç kaldı. ISNA 15° ile 59 sabahın sekizi ±1 dakika içinde. Sekizi de 2025’te 9 Mart saat değişiminden önce. Bu örüntü saat dilimi hatasını kanıtlamıyor. Şehir noktası takvimin referansından farklı olabilir.")+
  ' <a href="https://geonames.nrcan.gc.ca/search-place-names/unique?id=LBAMG">Yellowknife</a> · <a href="calendar/review/yellowknife.json">ICYK JSON</a>'+
  '</p><p>'+t("In Yellowknife, both −15° crossings still occur on April 6–9, 2024. Two different night-length rules fit all eight printed times within one minute. Neither was confirmed by the calendar, and the 2025 sample never reaches the same threshold.",
  "Yellowknife’ta 6–9 Nisan 2024’te Güneş sabah ve akşam −15°’yi geçiyor. Gece uzunluğuna dayanan iki farklı kural sekiz vakti de bir dakika içinde veriyor. Takvim hangi kuralın kullanıldığını belirtmiyor. 2025 örnekleminde aynı eşiğe hiç ulaşılmıyor.")+
  '</p><div id="canadaRows"></div><p><code>moonsightingProfile: "general-standard"</code> · <a href="https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts">Adhan</a> · <a href="https://www.moonsighting.com/faq_pt.html">Moonsighting FAQ</a> · <a href="calendar/review/canada-calendar.json">JSON</a></p></details>'+
  dawnAngles()+
  '<h3 id="lisbonStudy">'+t("Lisbon · dawn within one minute of the solar crossing","Lizbon · Güneş geçişine bir dakika yakın imsak")+'</h3><p>'+
  t("The Lisbon trial limits the rounded reflection to within 60 seconds of the morning 18° crossing. It recovered 43 dawns in 2026 and 50 in 2027 with no losses outside tolerance. Ten exact matches became one minute apart. The printed dawn was two minutes later on 18 August 2026 and 19 August 2027. Independent PyEphem checks stayed within 60 seconds on all 730 dates. Only dawn and its associated imsak change.",
  "Lizbon denemesinde yansıtılan saati, sabahki 18° geçişine en fazla 60 saniye uzaklıkta tuttuk. 2026’da 43, 2027’de 50 sabah düzeldi. Tolerans dışına çıkan yeni vakit olmadı. On birebir eşleşme bir dakika ayrıldı. Basılı vakit 18 Ağustos 2026 ve 19 Ağustos 2027’de iki dakika daha geçti. Bağımsız PyEphem kontrolünde 730 günün tamamı 60 saniye içinde kaldı. Yalnız sabah ve ona bağlı imsak değişir.")+
  ' <a href="https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2026.pdf">CIL 2026</a> · <a href="https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2027.pdf">CIL 2027</a> · <a href="calendar/review/lisbon-geometry.json">PyEphem</a> · <a href="calendar/review/lisbon.json">JSON</a></p><div id="lisbonTable"></div>'+
  '<p>'+t("In a separate February 2025 check, both calculations already matched all 168 prayer beginnings within one minute. Exact Fajr matches rose from 20 to 23. This month cannot validate the August discrepancy.",
   "Ayrı Şubat 2025 kontrolünde iki hesap da 168 başlangıç vaktinin tamamını bir dakika içinde verdi. Birebir sabah sayısı 20’den 23’e çıktı. Bu ay ağustostaki farkı sınamıyor.")+
  ' <a href="https://f6dd4b75-923b-46a3-95da-9bf7e9b0295b.filesusr.com/ugd/99b369_f3a829dd673541d8b8e281283d3f79c0.pdf">Mesquita Central de Lisboa · PDF</a></p><div id="lisbonControl"></div>'+
  '<h3 id="jakartaExtra">Kemenag · SIMAS</h3><p>'+
  t("Eight December 2026 city dates from indexed ministry pages confirm 48 archived times. We excluded district calendars. Combined with Ramadan this checks 38 of 365 days. The table shows the eight dates against AzanAir. The linked pages change over time.",
   "Bakanlığın dizine alınmış şehir sayfalarında Aralık 2026’dan sekiz tarihte 48 arşiv vakti doğrulandı. İlçeler hariç. Ramazan dahil 365 günün 38’ini kontrol ettik. Tabloda sekiz günü AzanAir ile karşılaştırdık. Bağlantılardaki tarihler zamanla değişiyor.")+
  '</p><div id="jakartaTimes"></div><details><summary>SIMAS · 2026</summary><p id="jakartaLinks"></p></details>'+
  '<h3 id="kelantanStudy">'+t("Kelantan · Isha by angle and point","Kelantan · açı ve noktaya göre yatsı")+'</h3><p>'+
  t("All 203 Isha differences beyond three minutes in the 12-zone 2026 sample were in KTN01 and KTN02. The federal mufti describes 17° for Kelantan. At the same city points this recovered all 203 but lost 13 one-minute matches in KTN02. Using the candidate zone points and 17° together retained every one-minute match. The city baseline stays separate.",
  "2026’da 12 bölgenin yatsı karşılaştırmasında üç dakikayı aşan 203 farkın hepsi KTN01 ve KTN02’deydi. Federal Müftülük Kelantan için 17° belirtiyor. Aynı şehir noktalarında 17° ile 203 fark kapandı ancak KTN02’de 13 vakit ±1 dakikanın dışına çıktı. Aday bölge noktaları ve 17° birlikte kullanıldığında ±1 dakika içinde kalan hiçbir vakit kaybedilmedi. Şehir hesabını ayrı gösteriyoruz.")+
  ' <a href="https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia">Bayan al-Falak 8</a> · <a href="calendar/review/kelantan-window.json">JSON</a></p><div id="kelantanTable"></div>'+
  '<details id="ktnPaired"><summary>'+t("Isha at fixed city points · 2022–27","Sabit şehir noktalarında yatsı · 2022–27")+' · <span id="ktnReplayLimit"></span></summary><p>'+
  t("Changing only the angle from 18° to 17° recovered 1,251 nights at three minutes. At one minute, all 67 previous matches in KTN02 fell outside the window. Gains and losses compare the two city columns on the same dates. The last column also changes the point. These dates overlap the annual controls.",
    "Yalnızca açıyı 18° yerine 17° aldığımızda üç dakikada 1.251 gece daha eşleşti. Bir dakikada ise KTN02’de önceden eşleşen 67 gecenin tamamı sınır dışına çıktı. Kazanım ve kayıp iki şehir sütununu aynı tarihlerde karşılaştırır. Son sütunda nokta da değişir. Tarihler yıllık kontrollerle örtüşüyor.")+
  ' <a href="calendar/review/jakim-region-replay.json">JSON</a></p><div id="ktnReplay"></div></details>'+
  '<h4>'+t("Kelantan · annual controls · ","Kelantan · yıllık kontroller · ")+'<span id="ktnYearLimit"></span></h4><p>'+
  t("At the same zone points in 2022–27, 17° matched all 4,382 Isha times within one minute. At 18°, only 82 were within three minutes. Each event exceeded 99% at one minute in every zone and year from 2022 onward. The historical zone option covers 2022–26. The 2027 trial is separate.",
    "2022–27’de aynı bölge noktalarında 17° ile 4.382 yatsının tamamı bir dakika içindeydi. 18° ile yalnız 82’si üç dakika içinde kaldı. 2022’den itibaren her bölgede, her yıl ve her vakitte ±1 dakika uyumu %99’u geçti. Geçmiş bölge seçeneği 2022–26’yı kapsıyor. 2027 ayrı bir deneme.")+
  ' <a href="calendar/review/kelantan-years.json">JSON</a></p><details id="ktnDetail"><summary>'+t("Six events by year and the 2020 Fajr change","Yıllara göre altı vakit ve 2020 sabah değişikliği")+'</summary><p>'+
  t("The six columns use 18° Fajr and 17° Isha. The last column changes only Isha. The 2020–21 rows test the later rule retrospectively. All differences remain in the counts, including 22 readings about twelve hours apart in 2021.",
    "Altı vakit sütununda sabah 18°, yatsı 17° kullanıldı. Son sütunda yalnız yatsı değişti. 2020–21 satırları sonraki kuralın geriye dönük denemesidir. 2021’de yaklaşık 12 saat ayrılan 22 kayıt dahil tüm farklar sayıldı.")+
  '</p><div id="ktnYears"></div><p>'+
  t("The state mufti announced the change from 19° to 18° for 24 April 2020. PyEphem agrees with that date in KTN01. In KTN02 the archive follows 18° from 1 April. No separate decision for those 23 days has been verified.",
    "Eyalet müftüsü 19°’den 18°’ye geçiş için 24 Nisan 2020’yi duyurdu. PyEphem karşılaştırmasında KTN01 bu tarihle örtüşüyor. KTN02 arşivi 1 Nisan’dan itibaren 18° ile uyumlu. Aradaki 23 gün için ayrı bir karar doğrulanamadı.")+
  ' <a href="https://www.malaysiakini.com/news/521867">Malaysiakini</a> · <a href="https://www.astroawani.com/berita-malaysia/waktu-subuh-di-kelantan-dilewatkan-4-minit-mufti-239399">Astro Awani</a></p><div id="ktnTransition"></div></details>'+
  '<h4>'+t("Maghrib to Isha · ","Akşamdan yatsıya · ")+'<span id="kelantanLimit"></span></h4><p>'+
  t("A common clock shift cancels when we subtract Maghrib from Isha. At both the city and zone coordinates, an independent PyEphem calculation matched the interval within one minute on all 730 Kelantan nights at 17° and all 2,190 other nights at 18°. The opposite choice matched none within one minute. For Isha itself, the point still matters. We tested the eight single-point zones from the same 2026 archive.",
  "Yatsıdan akşamı çıkardığımızda iki vakitteki ortak saat kayması gideriliyor. Bağımsız PyEphem hesabıyla hem şehir hem bölge noktasında Kelantan’daki 730 gecenin tamamında 17°, diğer 2.190 gecenin tamamında 18° ile süre farkı bir dakika içindeydi. Açıları ters seçince bu sınırda eşleşme olmadı. Yatsı saatinin kendisi için nokta hâlâ önemli. Aynı 2026 arşivindeki tek referans noktalı sekiz bölgeyi sınadık.")+
  '</p><p>'+t("For dawn at the zone points, 18° matched 2,920/2,920 within one minute. The older 19° and 20° criteria matched none. These results test published clocks, not direct observations of twilight.",
  "Bölge noktalarında 18° sabah hesabı bir dakika içinde 2.920/2.920 eşleşti. Eski 19° ve 20° ölçütleriyle bu sınırda eşleşme yoktu. Karşılaştırma yayımlanmış saatlere dayanıyor. Gökyüzü gözlemi yapmadık.")+
  ' <a href="calendar/review/kelantan-intervals.json">JSON</a></p><div id="kelantanIntervals"></div>'+
  '<h3 id="myStudy">'+t("Malaysia · 29 zones in 2026","Malezya · 2026’da 29 bölge")+'</h3><p>'+
  t("Across 29 e-Solat calendars, 63,459 of 63,510 clocks were within a minute. All 27 zones in the original trial reached 365/365 per event. We retained the two Kedah controls with 51 differences. 45 of the 51 misses were Asr. Using the yearbook alone misses 11 dawns and two afternoons each in WLY01 and SGR01. Both retain the Tanjung Rhu proxy. Choose a zone code for its survey reference or a linked city to open the calculator.",
  "29 e-Solat takviminde 63.510 vaktin 63.459’u bir dakika içinde kaldı. İlk denemedeki 27 bölgenin her vaktinde 365/365 uyum var. 51 farkın bulunduğu iki Kedah bölgesini de tabloda tuttuk. 51 farkın 45’i ikindide. Yalnız yıllıktaki noktaları kullanınca WLY01 ve SGR01’in her birinde 11 imsak ve iki ikindi toleransı aşıyor. İkisinde de Tanjung Rhu için seçtiğimiz yaklaşık noktayı koruduk. Bölge kodu yıllıktaki referans sayfasını, şehir bağlantısı hesaplayıcıyı açar.")+
  '</p><p>'+t("In the original 29-location sample the optional zone calculation gained 17,451 matches without losing a one-minute match. Of the original exact results, 1,028 moved by a minute. Locations sharing a calendar count once in the zone table. The other twelve-zone study overlaps this one. The main method score still uses point calculations.",
  "İlk 29 konumluk örneklemde seçimlik bölge hesabı 17.451 eşleşme kazandırdı. Tolerans kaybı yok, önceki birebir sonuçların 1.028’i bir dakika değişti. Ortak takvimler bölge tablosuna bir kez girdi. On iki bölgeli diğer çalışma bu örneklemle örtüşüyor. Ana yöntemin puanı hâlâ nokta hesabını kullanıyor.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a> · <a href="calendar/review/malaysia-catalog.json">JSON</a></p><details id="myDetail"><summary>'+t("Show all 29 zones","29 bölgeyi göster")+'</summary><div id="myCatalog"></div></details>'+
  '<details id="kulimStudy"><summary>Kulim · KDH05 · 2021–27</summary><p>'+
  t("In 2023–26 the optional zone estimate matches 8,751 of 8,766 times within ±1 minute, up from 7,529 at the city point. No previous ±1 match was lost, though 365 exact matches moved one minute. PyEphem reproduces all 1,461 Fajr and Asr matches each. The rule failed in other years. Fajr missed 27 days in 2021 and 28 in 2022. In 2027 Asr missed 30 days and Maghrib and Isha missed 14 each. We have no confirmation of the underlying calendar rule.",
  "2023–26 döneminde şehir noktasında 8.766 vaktin 7.529’u, isteğe bağlı bölge hesabında 8.751’i ±1 dakika içinde. Bu aralıkta kayıp yok, ancak tam eşleşen 365 vakit bir dakika kaydı. PyEphem ile 1.461 günün tümünde sabah ve ikindi aynı toleransı sağladı. Diğer yıllarda kural başarısız oldu. 2021’de 27, 2022’de 28 sabah, 2027’de 30 ikindi, 14 akşam ve 14 yatsı sınırı aştı. Kurumun uyguladığı kural doğrulanmadı.")+
  ' <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf#page=1">Kedah KDH05</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="calendar/review/kulim.json">JSON</a> · <a href="calendar/review/kulim-solar.json">PyEphem</a></p><div id="kulimTable"></div></details>'+
  '<details id="sungaiStudy"><summary>Sungai Petani · KDH02 · 2023–26</summary><p>'+
  t("The 30th catalog option uses the Kuala Muda zone. Across four years, 7,380 city times and 8,763 zone times matched within one minute out of 8,766. The zone gained 1,385 matches and lost two. These are the same calendars as the monthly Asr study below.",
    "30. katalog seçeneği Kuala Muda bölgesini kullanıyor. Dört yılda 8.766 vaktin şehir hesabında 7.380’i, bölge hesabında 8.763’ü bir dakika içinde kaldı. Bölge hesabı 1.385 yeni eşleşme kazandı, ikisini kaybetti. Aşağıdaki aylık ikindi çalışması da aynı takvimleri kullanıyor.")+
  '</p><p>'+t("On 27 August 2025 both calculations gave Isha two minutes early. On 30 November and 5 December the point was one minute late and the zone two minutes late. JPL DE421 reproduced all three zone gaps. The point calculation remains available.",
    "27 Ağustos 2025’te iki hesap da yatsıyı iki dakika erken verdi. 30 Kasım ve 5 Aralık’ta şehir bir, bölge iki dakika geç kaldı. JPL DE421 üç bölge farkını da doğruladı. Şehir hesabı kullanılmaya devam edilebilir.")+
  ' <a href="https://pbt.kedah.gov.my/index.php/latar-belakang-mpsp/">Sungai Petani</a> · <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf#page=1">KDH02</a> · <a href="calendar/review/kedah-city.json">JSON</a> · <a href="calendar/review/kedah-isha.json">DE421</a></p><div id="sungaiTable"></div></details>'+
  '<details id="kedahHistory"><summary>KDH02 · 2023–26 · '+t("Historical zone","Tarihsel bölge")+'</summary><p>'+
  t("For Asr only, take the largest calculated difference from KDH01 during the part of each Hijri month in the calendar year. Round that difference to the nearest minute and add it to the calculated KDH01 time. The input dates come from Malaysian calendars. No printed prayer times enter the estimate.",
    "Yalnız ikindi için her hicrî ayın takvim yılı içinde kalan bölümünde KDH01’e göre hesaplanan en büyük farkı alıyoruz. Farkı en yakın dakikaya yuvarlayıp hesaplanan KDH01 ikindisine ekliyoruz. Malezya takvimlerinden yalnızca ay sınırlarını kullanıyoruz.")+
  '</p><p>'+t("All 1,461 afternoons matched within a minute, gaining 107 with no losses at this threshold. Fifty exact matches moved one minute. We obtained 2023 after fixing the rule. Isha still differs by two minutes on 27 August, 30 November and 5 December 2025. We exclude 2027 because the rule lost 37 afternoon matches.",
    "1.461 ikindinin tamamı bir dakika içinde kaldı. Bu sınırda 107 kazanım oldu, kayıp olmadı. Birebir tutan 50 ikindi bir dakika değişti. 2023 takvimini kuralı belirledikten sonra aldık. 27 Ağustos, 30 Kasım ve 5 Aralık 2025’te yatsı hâlâ iki dakika farklı. 2027’de 37 ikindi eşleşmesi kaybolduğu için o yılı desteklemiyoruz.")+
  '</p><p>'+t("An independent PyEphem calculation using the same month boundaries and points also matched all 1,461 afternoons within a minute. It missed 20 in 2027.",
   "Aynı ay sınırları ve noktalarla yapılan bağımsız PyEphem hesabı da 1.461 ikindinin tamamında bir dakika içinde kaldı. 2027’de 20 ikindide sınırı aştı.")+
  ' <a href="calendar/review/kedah-shadow.json">PyEphem</a> ·'+
  ' <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf">KDH02 · 2024</a> · <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="calendar/review/kedah-monthly.json">JSON</a></p><div id="kedahAnnual"></div></details>'+
  '<h4>'+t("Kedah · testing monthly offsets","Kedah · aylık farkların sınanması")+'</h4><p>'+
  t("For each Hijri month, we used its first available day to measure differences from KDH01. We then added those differences to calculated KDH01 times for the remaining days. All 8,460 clocks were within one minute in 2024 and 2026. This requires calendar input. We excluded the 13 calibration dates per zone and year from both columns. This gained 155 matches within a minute without losing any, while 415 exact matches shifted by one minute. The model stays out of the library.",
  "Her hicrî ayın ilk mevcut gününde KDH01 ile farkı ölçtük. Kalan günlerde hesaplanan KDH01 saatlerine bu farkları ekledik. 2024 ve 2026’da 8.460 vakit bir dakika içinde kaldı. Bu hesap takvim verisi gerektiriyor. Her yıl ve bölge için kullanılan 13 günü iki karşılaştırmadan da çıkardık. 155 vakit toleransa girdi, hiçbiri çıkmadı. 415 birebir eşleşme bir dakika kaydı. Model kütüphaneye eklenmedi.")+
  ' <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-01-WAKTU-SOLAT.pdf">KDH01</a> · <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf">KDH02</a> · <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf">KDH05</a> · <a href="calendar/review/kedah.json">JSON</a></p><div id="myKedah"></div>'+
  '<h4>'+t("Kedah · predicting Asr without printed clocks","Kedah · yayımlanmış saatleri kullanmadan ikindi tahmini")+'</h4><p>'+
  t("For each Hijri month within a calendar year, we rounded the largest unrounded Asr difference from KDH01 to the nearest minute. We added that shift to each calculated KDH01 time. The calendar supplies month boundaries only. PyEphem and the library agreed on every shift. The same rule matched all 1,095 dates within one minute in three new zones. In KDH05 on 11 and 18 April 2024 it changed a one-minute delay to two minutes. This remains a research result.",
  "Yıl içindeki her hicrî ay için KDH01’e göre ham ikindi farklarının en büyüğünü en yakın dakikaya yuvarladık. Bu farkı hesaplanan günlük KDH01 vaktine ekledik. Takvimden yalnız ay sınırlarını aldık. PyEphem ve kütüphane aynı aylık farkları verdi. Üç yeni bölgede 1.095 günün tamamı bir dakika içinde kaldı. KDH05’te 11 ve 18 Nisan 2024’te bir dakikalık gecikme iki dakikaya çıktı. Bu yüzden kuralı araştırma aşamasında tuttuk.")+
  ' <a href="calendar/review/kedah-asr.json">JSON</a></p><div id="myAsr"></div>'+
  '<h4>'+t("Kedah · Asr near the rounding boundary","Kedah · yuvarlama sınırında ikindi")+'</h4><p>'+
  t("When the monthly difference is within one second of a half minute, we tried the daily calculation instead. We chose the boundary after reviewing 2024 and 2026. The first 2025 follow-up never reached it. Further checks deliberately target months near that boundary. Only Hijri dates enter from the calendars. In 2027 the fallback lost 37 daily matches within one minute in KDH02 and KDH05. Splitting months at equinoxes gained 35 matches and lost 41 across the 13 zone-years. This rule remains experimental.",
    "Aylık fark yarım dakika sınırına en fazla bir saniye yaklaştığında günlük hesabı denedik. Eşiği 2024 ve 2026’yı inceledikten sonra seçtik. İlk 2025 kontrolünde eşik hiç tetiklenmedi. Sonraki kontrolleri özellikle bu sınıra yaklaşan aylardan seçtik. Hesaba takvimlerden yalnız hicrî tarihler giriyor. 2027’de KDH02 ve KDH05’te günlük hesabın bir dakika içinde kalan 37 eşleşmesi kayboldu. Ayları ekinoksta bölmek 13 bölge-yılda 35 eşleşme kazandırdı ve 41 eşleşme kaybettirdi. Kural deneysel kaldı.")+
  ' <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="calendar/review/seasonal-controls.json">JSON</a></p><div id="kedahGuard"></div>'+
  '<details id="labuanCheck"><summary>'+t("Labuan 2018 · August columns","Labuan 2018 · ağustos sütunları")+' · <span id="labuanCheckLimit"></span></summary><p>'+
  t("We tested the later WLY02 two-point rule with a 20° dawn. On all 31 August dates, Maghrib repeats Isha. Moving six printed values one column right explains the discrepancy. The first row keeps the original labels. The last row is a diagnostic only. The optional WLY02 calculation covers the other 334 days.",
  "WLY02 için sonraki yıllarda kullanılan iki noktalı hesabı 20° imsak açısıyla denedik. Ağustosun 31 gününde de akşam sütununda yatsı saati tekrarlanıyor. Altı değeri bir sütun sağa kaydırmak farkı açıklıyor. İlk satır özgün sütunları koruyor. Son satır yalnızca olası dizgi hatasını sınamak için. İsteğe bağlı WLY02 hesabı diğer 334 günü kapsıyor.")+
  '</p><div id="labuanCheckTable"></div><p><a href="'+reportData.labuan2018.url+'">Mufti Wilayah Persekutuan · 9</a> · <a href="calendar/review/malaysia45.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;jakimZone=WLY02&amp;date=2018-12-31">31/12/2018</a></p></details>'+
  '<h3 id="malaysiaStudy">'+t("Malaysia · changing zone boundaries","Malezya · değişen bölge sınırları")+'</h3>'+
  '<details id="kedahOther"><summary>'+t("Kedah · the other five events","Kedah · diğer beş vakit")+'</summary><p>'+
  t("Of 14,610 times outside the separate Asr study, 59 missed by more than one minute. PyEphem reproduced 57 misses, including all six in KDH05 in 2026. Rounding the difference from KDH01 by direction fixed those six while losing 38 other matches in the same year and zone.",
  "Ayrı ikindi çalışması dışındaki 14.610 vaktin 59’unda fark bir dakikayı aştı. PyEphem 57 farkı doğruladı. 2026 KDH05 bölgesindeki altı fark buna dahil. KDH01’e göre farkı vakte göre aşağı veya yukarı yuvarlamak altısını düzeltti ancak aynı yıl ve bölgede 38 eşleşmeyi bozdu.")+
  ' <a href="https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=176">JUPEM</a> · <a href="calendar/review/profile-controls.json">JSON</a></p><div id="kedahFive"></div></details>'+
  '<h4>JAKIM · 2025</h4><p>'+
  t("Using the same 12 zone codes as in 2026, the city calculation matched 20,757 of 26,280 times within one minute. Explicit zones matched 26,278. PyEphem found the same two exceptions. In Perlis the export lists Fajr at 18:23 on 1 March, after sunrise. On 21 March sunrise is three minutes earlier than calculated. We retained both differences. Overlapping checks below count the same dates.",
    "2026’daki 12 bölgeyi 2025’te de sınadık. 26.280 vaktin şehir hesabıyla 20.757’si, bölge açıkça seçildiğinde 26.278’i bir dakika içinde kaldı. PyEphem de aynı iki farkı buldu. Perlis’te 1 Mart sabahı kaynakta doğuştan sonra 18.23 görünüyor. 21 Mart doğuşu hesaptan üç dakika erken. İki farkı da koruduk. Aşağıdaki kontrollerde bazı günler tekrar yer alıyor.")+
  ' <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2025.pdf">Labuan</a> · <a href="calendar/review/malaysia-annual25.json">JSON</a></p><div id="annual25"></div>'+
  '<h4>'+t("15 more zones in 2025","2025’te 15 ek bölge")+'</h4><p>'+
  t("Choose a code to calculate times for that zone. Thirteen e-Solat exports and two Selangor calendars give 32,847 matches within a minute out of 32,850. In SGR03, Asr on 16 September was two minutes later in print. The two tables together cover 27 distinct zones.",
    "Bölge hesabını açmak için bir kod seçin. 13 e-Solat takviminde ve Selangor’un iki cetvelinde 32.850 vaktin 32.849’u bir dakika içinde. 16 Eylül’de SGR03 ikindisi basılı cetvelde iki dakika daha geç. İki tablo birlikte 27 farklı bölgeyi kapsıyor.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon2-tahun2025.pdf">SGR02</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf">SGR03</a> · <a href="calendar/review/malaysia-extra25.json">JSON</a></p><div id="extra25"></div>'+
  '<details id="federalEarlyStudy"><summary>'+t("2014–17 · Kuala Lumpur and Putrajaya","2014–17 · Kuala Lumpur ve Putrajaya")+'</summary><p>'+
  t("The historical WLY01 trial uses Gedangsa in 2014–15 and adds Keramat Wangsa in 2016–18. We checked the 2015 choice against 2014. Both models use 20° for Fajr. A separate DE421 check matches every printed Fajr within one minute. Agreement cannot identify the original settings.",
    "WLY01 tarihsel denemesi 2014–15’te Gedangsa’yı kullanıyor. 2016–18’de Keramat Wangsa da ekleniyor. 2015’te seçtiğimiz noktayı 2014’te ayrıca sınadık. Her iki modelde sabah açısı 20°. Bağımsız DE421 kontrolünde her sabah vakti ±1 dakika içinde. Bu uyum kurumun ayarlarını kanıtlamıyor.")+
  '</p><div id="federalEarlyRows"></div><p>'+
  t("Three readings in the 2015 PDF text are one hour earlier than both estimates. These are sunrise on 11 and 13 October and Maghrib on 21 December. We kept all three as misses. On 27 November 2014 the reminder precedes Subuh by nine minutes. Only Subuh enters the Fajr score. The two rows for each year use the same calendar.",
    "2015 PDF metninde 11 ve 13 Ekim doğuşları ile 21 Aralık akşamı her iki tahminden bir saat erken. Üçünü de uyumsuz saydık. 27 Kasım 2014’te uyarı ile sabah arasında dokuz dakika var. Sabah puanında yalnız Subuh sütununu kullandık. Her yılın iki satırı aynı takvime dayanıyor.")+
  '</p><p><a href="calendar/review/federal-early.json">JSON</a></p></details>'+
  '<details id="my18Study"><summary>'+t("2018 · Which reference points reproduce the calendar?","2018 · Hangi noktalar takvimle uyuşuyor?")+'</summary><p>'+
  t("At 20° dawn, two points for WLY01 and three for SGR01 match every event within one minute on all 365 days. Adding the southern point in WLY01 loses 12 matches. Removing it in SGR01 loses 18. PyEphem confirms all six events and DE421 confirms dawn. The point selection is retrospective. The archive does not establish the original software settings. SGR01 still lacks a full 2017 control.",
  "Sabah açısı 20° iken WLY01’de iki, SGR01’de üç nokta 365 gün boyunca her vakitte ±1 dakikayı sağlıyor. Güney noktasını WLY01’e eklemek 12, SGR01’den çıkarmak 18 eşleşme kaybettiriyor. PyEphem altı vakti, DE421 sabahı doğruluyor. Noktaları geçmiş takvimle karşılaştırarak seçtik. Kurumun yazılım ayarlarını doğrulayamadık. SGR01 için 2017 tam yıl kontrolü hâlâ eksik.")+
  '</p><div id="my18Rows"></div><p><a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="https://ppkt.eng.usm.my/iSolat/makluman_terkini/index.html">USM iSolat</a> · <a href="calendar/review/malaysia-2018.json">JSON</a></p></details>'+
  '<details id="my19Study"><summary>'+t("2019 · When did Fajr change from 20° to 18°?","2019 · Sabah açısı 20°’den 18°’ye ne zaman geçti?")+'</summary><p>'+
  t("For Kuala Lumpur and Putrajaya the e-Solat series changes on 30 November. Selangor approved the change on 28 November for use from 29 November. On 28 November e-Solat already prints 05:51. The historical estimate follows the notice and returns 05:43. This eight-minute difference stays in the score. Links open that date.",
  "Kuala Lumpur ve Putrajaya için e-Solat dizisi 30 Kasım’da değişiyor. Selangor’da 28 Kasım’da onaylanan karar 29 Kasım’da yürürlüğe girdi. e-Solat 28 Kasım’da 05:51 gösteriyor. Tarihsel hesap duyuruya göre 05:43 veriyor. Sekiz dakikalık farkı puanlamaya dahil ettik. Bağlantılar o günü açıyor.")+
  '</p><div id="my19Rows"></div><p>'+t("At ±1 minute the independent DE421 dawn calculation also matches 365/365 in WLY01 and 364/365 in SGR01. Adding eight minutes to the old calculation after each change gives the same counts, but exact matches change from 322 to 341 and from 340 to 315 respectively. The historical option uses the angles.",
  "Bağımsız DE421 sabah hesabı da ±1 dakikada WLY01’de 365/365, SGR01’de 364/365 eşleşiyor. Geçişten sonra eski hesaba sekiz dakika eklemek aynı oranları veriyor, ancak birebir eşleşmeler sırasıyla 322’den 341’e ve 340’tan 315’e değişiyor. Tarihsel seçenekte açıları kullanıyoruz.")+
  ' <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9">Mufti Selangor</a> · <a href="https://mais.gov.my/wp-content/uploads/2021/02/LAPORAN-TAHUNAN-MAIS-2019.pdf#page=125">MAIS</a> · <a href="https://ppkt.eng.usm.my/iSolat/makluman_terkini/index.html">USM</a> · <a href="https://www.1media.my/2019/11/subuh-di-wilayah-persekutuan-turut.html">Wilayah Persekutuan</a> · <a href="calendar/review/malaysia-2019.json">JSON</a></p></details>'+
  '<details id="labuan19Study"><summary>'+t("Labuan · two conflicting calendar entries in 2019","Labuan · 2019 takviminde iki uyuşmazlık")+'</summary><p>'+
  t("The federal announcement covers Labuan as well as Kuala Lumpur and Putrajaya from 30 November. In Labuan 2,188 of 2,190 estimates match e-Solat within a minute. DE421 and PyEphem independently reproduce the two differences. Both match all 365 dawns within one minute.",
  "30 Kasım’dan itibaren geçerli federal duyuru Kuala Lumpur ve Putrajaya ile birlikte Labuan’ı da kapsıyor. Labuan’da 2.190 vaktin 2.188’i e-Solat ile ±1 dakika içinde. DE421 ve PyEphem iki farkı da bağımsız olarak doğruluyor. Her ikisi de sabahın 365 gününde bir dakika içinde.")+
  ' <a href="https://www.muftiwp.gov.my/ms/arkib/akhbar">Mufti WP · 29/11/2019</a> · <a href="https://www.yadim.com.my/v2/masuk-waktu-subuh-di-kl-labuan-dan-putrajaya-lewat-8-minit-bermula-esok/">YADIM</a></p><p>'+
  '<a href="'+urlFor("calculator.html")+'&amp;jakimZone=WLY02&amp;date=2019-01-06">06/01/2019</a> · '+t("Sunrise at 06:29 agrees with the federal table. e-Solat gives 06:57.","Doğuş 06.29 ile federal tabloya uyuyor. e-Solat 06.57 gösteriyor.")+
  ' <a href="https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=2">PDF · 2</a></p><p>'+
  '<a href="'+urlFor("calculator.html")+'&amp;jakimZone=WLY02&amp;date=2019-06-27">27/06/2019</a> · '+t("Maghrib at 18:36 is two hours later than both archived sources. We retain both discrepancies.","Akşam hesabı 18.36 ile iki arşiv kaydından da iki saat sonra. Her iki farkı sayımda tuttuk.")+
  ' <a href="https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=7">PDF · 7</a> · <a href="calendar/review/labuan-2019.json">JSON</a></p></details>'+
  '<details id="myNoonStudy"><summary>'+t("Dhuhr · 60 or 64 seconds after transit?","Öğle · meridyen geçişinden 60 mı, 64 saniye mi sonra?")+'</summary><p>'+
  t("Selangor describes 64 seconds for the mean solar radius to clear the meridian. This is a geometric explanation, with no confirmation of the software settings. We count exact WLY01 minutes once per date. Both options stay within ±1 minute. In the separate 2019 check, 64 seconds gains 24 exact matches and loses five. Even keeping the previous minute near the boundary (63 seconds) loses two. We kept the original calculation.",
  "Selangor Müftülüğü, ortalama Güneş yarıçapının meridyeni geçişini 64 saniye olarak açıklıyor. Bu geometrik açıklama yazılımın ayarlarını doğrulamıyor. WLY01’de her tarihi bir kez saydık. İki hesap da ±1 dakikada kaldı. Ayrı 2019 kontrolünde 64 saniye 24 yeni birebir eşleşme sağladı, beşini kaybettirdi. Sınırda önceki dakikayı koruyan 63 saniye denemesi de iki kayıp verdi. Mevcut hesabı koruduk.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2025/08/Buletin-At-Taqwa-35.2024-FULL3.pdf#page=21">At-Taqwa · 21</a> · <a href="https://www.jupem.gov.my/storage/upload/almanak/alamanak2023-1732247110.pdf#page=181">JUPEM</a> · <a href="calendar/review/malaysia-noon.json">JSON</a></p><div id="myNoonRows"></div></details>'+
  '<details id="klRiseStudy"><summary>'+t("2020–26 · seven years of sunrise in WLY01 and SGR01","2020–26 · WLY01 ve SGR01 için yedi yıllık doğuş kontrolü")+'</summary><p>'+
  t("Counts within one minute at the same three trial points per zone. The earliest crossing at −50′ is rounded down. Links open the federal tables for Kuala Lumpur and Putrajaya. * The 2022 SGR01 replay is diagnostic only and remains unavailable in the historical zone option.",
    "Her bölge için aynı üç deneme noktasında ±1 dakikaya giren doğuş sayıları. −50′ düzeyindeki en erken geçiş aşağı yuvarlanıyor. Bağlantılar Kuala Lumpur ve Putrajaya federal takvimlerini açıyor. * SGR01 için 2022 satırı yalnızca inceleme amaçlı. Geçmiş yıl seçeneğinde bu yıl desteklenmiyor.")+
  '</p><div id="klRiseRows"></div><p>'+t("On 11 February and 20 March 2021 the e-Solat sunrise was 10 and 6 minutes earlier than the federal PDF. Both independent solvers reproduce the federal minute after rounding down. The two sources remain separate. In SGR01, both solvers miss 108 sunrises in 2022 and the trial misses 106.",
    "11 Şubat ve 20 Mart 2021’de e-Solat doğuşu federal PDF’den 10 ve 6 dakika erken. İki bağımsız hesap da aşağı yuvarlandığında federal dakikayı veriyor. İki kaynağı ayrı tuttuk. SGR01’de 2022 yılında iki bağımsız hesap da 108, deneme ise 106 doğuşta sınırı aşıyor.")+
  ' <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="calendar/review/kl-rise.json">JSON</a></p></details>'+
  '<details id="federalStudy"><summary>'+t("2020–24 · Kuala Lumpur and Labuan","2020–24 · Kuala Lumpur ve Labuan")+'</summary><p>'+
  t("At ±1 minute the optional zone calculation matched 21,923 of 21,924 published times. It gained 3,781 matches in Kuala Lumpur and lost none in either city. Of the previously exact results, 823 moved one minute. In Labuan on 28 December 2020 the PDF gives 16:44 for Asr. Both calculations and PyEphem give 15:44. We kept the miss.",
  "İsteğe bağlı bölge hesabı ±1 dakikada basılı 21.924 vaktin 21.923’ünü karşıladı. Kuala Lumpur’da 3.781 ek eşleşme sağladı. İki şehirde de bu eşikte kayıp olmadı. Birebir tutan 823 vakit bir dakika değişti. Labuan’da 28 Aralık 2020 ikindisi PDF’de 16.44, iki hesapta ve PyEphem’de 15.44. Farkı puanda tuttuk.")+
  '</p><p>'+t("Kuala Lumpur’s e-Solat archive differs from the PDF on four dates in 2021. Sunrise is ten minutes earlier on 11 February and six minutes earlier on 20 March. Maghrib is one minute earlier on 23 and 24 January. We report the two sources separately. Select a city and year to try the zone calculation.",
  "Kuala Lumpur için 2021 e-Solat arşivi dört tarihte PDF’den ayrılıyor. Doğuş 11 Şubat’ta on, 20 Mart’ta altı dakika erken. Akşam 23 ve 24 Ocak’ta bir dakika erken. Kaynakları ayrı gösteriyoruz. Bölge hesabını denemek için şehir ve yılı seçin.")+
  ' <a href="https://www.e-solat.gov.my/">e-Solat</a> · <a href="calendar/review/malaysia-federal.json">JSON</a></p><div id="federalCatalog"></div></details>'+
  '<p>'+t("In Selangor the five 2027 dawn gaps disappear at about 18.00452°. Testing that angle on 2023–26 lost 36 exact matches and gained 24. We kept the published 18°.",
  "Selangor’da yaklaşık 18,00452° ile 2027’deki beş sabah farkı bir dakika içine giriyor. Aynı açıyı 2023–26’da deneyince 36 birebir eşleşme kayboldu, 24 yeni eşleşme geldi. Yayımlanan 18° değerini koruduk.")+
  ' <a href="https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/">Mufti Selangor</a> · <a href="calendar/review/solar-controls.json">JSON</a></p>'+
  '<details id="earlierStudy"><summary>2022–24 · Kota Bharu · Klang</summary><p>'+
  t("The optional catalog calculation gained 2,139 one-minute matches in Kota Bharu from 2022 and 208 in Klang from 2023. It retained every previous one-minute match. Of the exact matches, 74 moved one minute. Six exceptions remain in Kota Bharu in 2022. Four differ by twelve hours and two Fajr times equal the published imsak reminder.",
    "İsteğe bağlı katalog hesabıyla Kota Bharu’da 2022’den itibaren 2.139, Klang’da 2023’ten itibaren 208 vakit daha bir dakika içine girdi. Bu sınırda kayıp olmadı. Birebir eşleşen 74 vakit bir dakika değişti. Kota Bharu’da 2022’de altı fark kaldı. Dördü on iki saatlik fark. İki sabah vakti ise takvimdeki imsak uyarısıyla aynı.")+
  ' <a href="https://www.kelantanlibrary.gov.my/v4/images/download/aktiviti/20240311/imsakiyah.pdf#page=1">Kelantan · Zon 1</a> · <a href="calendar/review/malaysia-catalog-history.json">JSON</a></p><div id="earlierCatalog"></div></details>'+
  '<details id="catalog25Study"><summary>'+t("2025 · Initial 29 catalog locations in 24 zones","2025 · 24 bölgede ilk 29 katalog konumu")+'</summary><p>'+
  t("Select a city to try its zone. Using the zone gained 17,424 one-minute matches without losing any, but moved 888 exact readings by one minute. One Perlis sunrise changed from two to three minutes late. Shared calendars repeat here. No location or automatic settings changed.",
    "Bölgesini denemek için şehri seçin. Bölge hesabıyla 17.424 vakit daha bir dakika içine girdi, bu sınırda kayıp olmadı. 888 birebir eşleşme bir dakika değişti. Perlis’te bir doğuşun gecikmesi iki dakikadan üçe çıktı. Ortak takvimler burada tekrarlanıyor. Konumlar ve otomatik ayarlar değişmedi.")+
  '</p><p>'+t("WLY01, SGR01 and SGR03 each agree with the corresponding PDF on all 2,190 readings. These are duplicate publications. SGR01 has no reviewed catalog entry and remains available by explicit zone.",
    "WLY01, SGR01 ve SGR03 için 2.190’ar vakit aynı bölgenin PDF belgesiyle birebir uyuşuyor. Bunlar aynı takvimlerin kopyaları. SGR01 için doğrulanmış katalog kaydı yok. Bölge koduyla seçilebilir.")+
  ' <a href="https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf">WLY01</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf">SGR01</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf">SGR03</a> · <a href="calendar/review/malaysia-catalog25.json">JSON</a></p><div id="catalog25"></div></details>'+
  '<p>'+t("Adding Keramat Wangsa to Gedangsa brings WLY01 sunrise from 175 to 365 one-minute matches in 2018. WLY02 in 2019 had no change at one minute. These results do not resolve SGR01.","Gedangsa’ya Keramat Wangsa eklenince 2018’de WLY01 doğuşlarında ±1 dakika uyumu 175’ten 365 güne yükseldi. 2019’da WLY02 için ±1 dakika sayısı değişmedi. SGR01 farkı bu denemeyle çözülemedi.")+' <a href="https://www.jupem.gov.my/storage/upload/almanak/almanak2021-1732504965.pdf#page=178">JUPEM</a> · <a href="https://ijie.um.edu.my/index.php/RIS/article/download/27353/12400/61519#page=13">UM</a></p>'+
  '<details id="sgrRamadanStudy"><summary>'+t("Selangor · do the 2018 points also fit 2017?","Selangor · 2018 noktaları 2017’ye de uyuyor mu?")+'</summary><p>'+
  t("The 2017 Zone 1 fasting schedule gives Imsak and Iftar from 27 May to 24 June. We subtract ten minutes from calculated Fajr to compare Imsak and compare Maghrib with Iftar. The 2018 control uses the same civil dates in e-Solat, irrespective of Ramadan.",
    "2017 tarihli 1. bölge çizelgesinde 27 Mayıs–24 Haziran için imsak ve iftar var. Malezya’daki imsakla karşılaştırmak için hesaplanan sabah vaktinden on dakika çıkardık. İftarı akşam vaktiyle karşılaştırdık. 2018 kontrolünde Ramazan’dan bağımsız olarak e-Solat’taki aynı miladi tarihleri kullandık.")+
  '</p><div id="sgrRamadanRows"></div><p>'+t("At 20°, adding the southern point to Gedangsa and Broga loses three matches in 2017 but gains eight in 2018. This does not identify the official points or establish annual coverage. Neither fasting column counts as a direct Fajr observation.",
    "20° hesabında Gedangsa ve Broga’ya güney noktasını eklemek 2017’de üç imsak eşleşmesini kaybettirirken 2018’de sekiz eşleşme kazandırıyor. Bu sonuç resmî noktaları veya yıllık kapsamı doğrulamıyor. Oruç çizelgesini doğrudan sabah vakti ölçümlerine katmadık.")+
  '</p><p><a href="https://www.islam.gov.my/images/documents/Waktu_Imsak_dan_Berbuka_Puasa_1438H-Selangor.pdf">JAKIM 2017</a> · <a href="https://muftiwp.gov.my/ms/artikel/irsyad-hukum/edisi-ramadhan/1054-irsyad-al-fatwa-khas-ramadhan-76-adakah-bermulanya-puasa-setelah-masuk-waktu-imsak">Mufti WP · 10 min</a> · <a href="https://www.e-solat.gov.my/">e-Solat 2018</a> · <a href="calendar/review/selangor-ramadan.json">JSON</a></p></details>'+
  '<details id="sgrLimits"><summary>'+t("SGR01 · can coordinates explain the 2022 sunrise gap?","SGR01 · 2022 doğuş farkı koordinatlarla açıklanabilir mi?")+'</summary><p>'+
  t("Taking two minutes off the western sunrise fixed 106 misses in 2022 but lost 261 in the other six years. Among 762 candidate points, 4,598 pairs reached 99% within one minute in every year using the earlier sunrise. Even the pair with the fewest exact losses moved 816 previously exact readings. This search cannot identify official points. We left 2022 unsupported.",
    "Batı noktasının doğuşundan iki dakika çıkarmak 2022’de 106 farkı kapattı, diğer altı yılda 261 eşleşmeyi bozdu. 762 aday arasında 4.598 nokta çifti, iki doğuştan erken olanı alarak her yıl bir dakika içinde %99’a ulaştı. En az kayıp veren çift bile 816 birebir eşleşmeyi bozdu. Bu tarama resmî noktaları belirleyemiyor. 2022 desteği eklemedik.")+
  ' <a href="https://www.muftiselangor.gov.my/soalan-lazim/">Mufti Selangor</a> · <a href="https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90">Jurnal Falak</a> · <a href="https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf">2022</a> · <a href="calendar/review/selangor-sensitivity.json">JSON</a></p><p>'+t("Days within one minute · fixed threshold","Bir dakika içindeki günler · sabit eşik")+'</p><div id="sgrBounds"></div>'+
  '<h5>'+t("Could a single digit explain the 2022 pattern?","2022’deki farkları tek rakam açıklayabilir mi?")+'</h5><p>'+
  t("We changed one digit at a time in the two published coordinates, keeping the southern point fixed. Of 164 valid substitutions only one matched at least 99% of sunrises within one minute. Changing Broga’s latitude from 2°56′24″ to 3°56′24″ moved 251 sunrises and lost two exact matches. The other five events stayed unchanged. The runner-up matched 320 days.",
  "Yayımlanmış iki koordinatta her seferinde bir rakam değiştirdik. Güney noktasını sabit tuttuk. Geçerli 164 değişiklikten yalnızca biri doğuşta ±1 dakika içinde %99’a ulaştı. Broga enlemini 2°56′24″ yerine 3°56′24″ alınca 251 doğuş değişti, iki birebir eşleşme kayboldu. Diğer beş vakit aynı kaldı. İkinci sıradaki deneme 320 güne uydu.")+
  '</p><div id="sgrDigitRows"></div><p>'+t("The 2022 almanac gives 2°56′24″. The trial point is outside Selangor. The clock pattern cannot establish a transcription error. The last two rows use only that point for sunrise. Neither trial changes our coordinates or enables 2022.",
  "2022 almanağında 2°56′24″ yazıyor. Deneme noktası Selangor dışında kalıyor. Saatlerin benzerliği bir aktarım hatası olduğunu kanıtlamıyor. Son iki satırda doğuş için yalnızca bu noktayı kullandık. Koordinatları koruduk ve 2022’yi desteğe eklemedik.")+
  ' <a href="https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=179">JUPEM 2022</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=16">Mufti Selangor</a> · <a href="https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson">'+t("Map","Harita")+'</a> · <a href="calendar/review/selangor-digits.json">JSON</a></p>'+
  '<h5>'+t("Can one western point explain all six events?","Tek batı noktası altı vakti açıklıyor mu?")+'</h5><p>'+
  t("The western point with a two-minute deduction at sunrise loses 11 dawns and two Asr readings in 2022. Counts below use a fixed ±1 minute. Seven other zones reproduced the full row on only two of the 106 disputed dates. Two SelangorKini issues confirm all 84 prayer and sunrise times across 14 days, including nine disputed sunrises. These are additional copies of the schedule, not additional days.",
  "2022’de batı noktasını alıp doğuştan iki dakika çıkarınca 11 imsak ve iki ikindi sınır dışında kalıyor. Aşağıdaki sayılarda sınır ±1 dakika. Diğer yedi bölge 106 tartışmalı günün yalnızca ikisinde altı vaktin tamamıyla eşleşti. İki SelangorKini sayısında 14 günün 84 vakti e-Solat ile birebir aynı. Dokuz tartışmalı doğuş da bunlara dahil. Bu günleri ikinci kez saymadık.")+
  '</p><div id="sgrWestRows"></div><p><a href="https://selangorkini.my/wp-content/uploads/2022/01/SelangorKini-6-12-Januari-2022-NEW.pdf#page=4">SelangorKini · 01/2022</a> · <a href="https://selangorkini.my/wp-content/uploads/2022/06/Selangorkini-9-15-Jun-2022.pdf#page=4">06/2022</a> · <a href="https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90">Jurnal Falak</a> · <a href="calendar/review/clock-identities.json">JSON</a></p>'+
  '<h5>'+t("What if only sunrise changes?","Yalnızca doğuş değişirse ne olur?")+'</h5><p>'+
  t("Keeping the other five events and using the western sunrise minus two minutes gives 365/365 within one minute for each event in 2022. Three exact sunrises become one minute off. The same rule loses 345 matches in eight other years. The 2022 JUPEM almanac lists Gedangsa and Broga, without confirming this rule.",
  "Diğer beş vakti koruyup yalnız doğuş için batı noktasından iki dakika çıkarınca 2022’de altı vaktin her biri 365/365 gün ±1 dakikada kalıyor. Üç birebir doğuş bir dakika sapıyor. Diğer sekiz yılda aynı kural 345 eşleşme kaybettiriyor. JUPEM 2022 almanağı Gedangsa ve Broga’yı listeliyor. Bu kuralı doğrulamıyor.")+
  '</p><div id="sgrOnlyRows"></div><p>'+t("The trial is later than the earliest modeled sunrise at our three points on 141 days in 2022. On 46 days even one minute before print is too late under both DE421 and PyEphem. If we never exceed that first sunrise, at most 319/365 can match. This limit assumes a flat horizon at −50′ and excludes local terrain. We did not enable the trial.",
  "2022’de deneme 141 gün üç noktadaki en erken doğuştan geç. 46 günde hem DE421 hem PyEphem’e göre takvimden bir dakika öncesi bile geç kalıyor. En erken doğuşu aşmazsak en fazla 319/365 gün eşleşebilir. Bu sınır düz ufukta −50′ varsayımına dayanıyor, arazi etkisini içermiyor. Denemeyi etkinleştirmedik.")+
  ' <a href="https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=178">JUPEM 2022</a> · <a href="calendar/review/selangor-rise-only.json">JSON</a></p>'+
  '<h5>'+t("Sunrise order across two zones","İki bölgede doğuş sırası")+'</h5><p>'+
  t("In 2022 the three-point model puts sunrise in SGR01 about 11–51 seconds before WLY01. Even if both clocks shift by the same amount each day, rounding down can only give the same minute or one minute earlier. The calendars break this rule on 135 days. This tests exact relative order, separate from the 106 individual misses beyond one minute. The other five times agree on 364 days.",
    "2022’de üç nokta hesabında SGR01 doğuşu WLY01’den yaklaşık 11–51 saniye önce. Her gün iki saate aynı düzeltmeyi uygulasak bile aşağı yuvarlayınca aynı dakika veya bir dakika öncesi çıkar. Takvimlerde 135 gün bu kurala uymuyor. Bu sayı iki bölgenin dakika farkını ölçüyor. Tek başına SGR01’de bir dakikayı aşan 106 sapmadan ayrı. Diğer beş vakit 364 gün aynı.")+
  ' <a href="calendar/review/selangor-paired.json">PyEphem · JSON</a></p><div id="sgrPaired"></div><h4>'+t("Sunrise to sunset in SGR01 alone","Yalnız SGR01 için gündüz süresi")+'</h4><p>'+
  t("A common clock shift cancels when subtracting sunrise from Maghrib. Rounding sunrise down and sunset up adds less than two minutes to the calculated duration. Even allowing ten more seconds either way, 182 days in 2022 and two in the other six years fall outside this range. The 2022 reference point remains uncertain.",
  "Akşamdan doğuşu çıkarınca ortak saat kayması etkisiz kalır. Doğuşu aşağı, akşamı yukarı yuvarlamak hesaplanan süreyi iki dakikadan az uzatır. İki yönde onar saniye ek payla bile 2022’de 182, diğer altı yılda toplam iki gün bu aralığın dışında. 2022’de kullanılan doğuş noktası belirsiz.")+
  ' <a href="https://muftiwp.gov.my/ms/artikel/bayan-al-falak/5088-bayan-al-falak-siri-ke-5-isu-ketepatan-waktu-solat-dalam-takwim-waktu-solat-pejabat-mufti">90°50′</a> · <a href="https://www.muftiselangor.gov.my/soalan-lazim/">Selangor</a> · <a href="calendar/review/selangor-duration.json">JSON</a></p><div id="sgrDuration"></div><h4>'+t("Did the sunrise come from Raub?","Doğuş saati Raub’dan mı geldi?")+'</h4><p>'+
  t("Of 117 distinct almanac points only PHG04 matched all 365 SGR01 sunrises within one minute in 2022. The two printed calendars agreed exactly on only 88 sunrises. The five gazetteer places nearest the test point one degree north were all in Raub, Pahang. None is documented as the Selangor reference. These are comparison points only.",
  "Almanaktaki 117 ayrı noktadan yalnız PHG04, 2022’de SGR01’in 365 doğuşuyla ±1 dakikada eşleşti. Basılı iki takvimin yalnız 88 doğuşu birebir aynıydı. Bir derece kuzeydeki deneme noktasına en yakın beş yer adı da Pahang’ın Raub ilçesinde. Hiçbirini Selangor’un kullandığını gösteren belge bulamadık. Noktaları yalnız karşılaştırma için kullandık.")+
  ' <a href="https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=190">JUPEM</a> · <a href="https://mygeoname.mygeoportal.gov.my/exportpdf00.jsp?kodnegeri=06">Pahang</a> · <a href="calendar/review/selangor-raub.json">JSON</a></p><div id="raubRows"></div></details>'+
  '<p>'+t("For SGR01 in 2022 we also tested 41,975 date shifts across 105 other calendar series. None reproduced the year exactly. Using the following day’s model sunrise raised one-minute agreement from 259 to 282 days but lost 10 previous matches. We retained the civil dates.",
    "SGR01 için 2022 doğuşlarını 105 başka takvim dizisiyle 41.975 tarih kaydırmasında karşılaştırdık. Hiçbiri yılı birebir vermedi. Ertesi günün hesaplanan doğuşunu kullanmak bir dakika içindeki günleri 259’dan 282’ye çıkardı ancak 10 eski eşleşme kayboldu. Tarihleri koruduk.")+'</p>'+
  '<h4>SGR01 · 2022</h4><p>'+t("MAIS identifies Gedangsa as the general zone reference in 2019. The 2021 western-point explanation concerns breaking the fast. Neither establishes the 2022 sunrise point. The mosque PDF carries October 2021 metadata and agrees with e-Solat on all 365 sunrises. The 106 two-minute discrepancies remain.",
  "MAIS 2019’da genel bölge referansı olarak Gedangsa’yı veriyor. 2021’deki batı noktası açıklaması iftarla ilgili. İki kaynak da 2022 doğuş noktasını doğrulamıyor. Cami PDF’sinin metaverisi Ekim 2021’i gösteriyor ve 365 doğuş e-Solat ile aynı. İki dakikalık 106 fark sürüyor.")+
  ' <a href="https://mais.gov.my/wp-content/uploads/2020/06/Artikel-Khas-Bil.7.2019-Mendasari-Ilmu-Falak.pdf#page=1">MAIS</a> · <a href="https://emusykil.muftiselangor.gov.my/index.php/site/jawapan?id=2950">Selangor</a> · <a href="https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf">PDF</a></p>'+
  '<h4>Selangor · 2027</h4><p>'+t("The state PDFs and e-Solat agree on 19,710 clocks across nine districts. At the western test points the five missed dawns cross −18° between 60.77 and 61.86 seconds after the printed time. Rounding up gives a two-minute gap. Using eastern points fixes five but loses 98 matches. The official coordinates remain unconfirmed.",
    "Dokuz ilçede eyalet PDF’leriyle e-Solat’ın 19.710 saati aynı. Beş sabah farkında batıdaki deneme noktalarında −18° geçişi basılı saatten 60,77–61,86 saniye sonra. Yukarı yuvarlama farkı iki dakikaya çıkarıyor. Doğu noktaları beşini düzeltirken 98 eşleşme kaybettiriyor. Resmî koordinatlar henüz doğrulanmadı.")+
  ' <a href="https://www.muftiselangor.gov.my/takwim-solat/">Selangor</a> · <a href="https://www.e-solat.gov.my/">e-Solat</a></p>'+
  '<h4>JAKIM · SGR01 / WLY01 · 2020–25</h4><p>'+
  t("The SGR01 three-point trial matched all 4,386 events within a minute in 2020–21. In 2022, 106 sunrises missed by two minutes. The mosque copy agrees with e-Solat, so the historical option skips 2022. On 11 February and 20 March 2021 the WLY01 sunrise calculation agrees with the federal PDF. The API is 10 and 6 minutes earlier. Both discrepancies remain in this table.",
   "SGR01 üç nokta denemesi 2020–21’de 4.386 vaktin tamamını bir dakika içinde karşıladı. 2022’de 106 doğuş iki dakika farklıydı. Cami nüshası e-Solat ile aynı. Bu nedenle geçmiş bölge seçeneği 2022’yi atlıyor. WLY01’de 11 Şubat ve 20 Mart 2021 doğuş hesabı Federal Müftülük belgesiyle birebir aynı. API sırasıyla 10 ve 6 dakika erken. İki fark da tabloda kaldı.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="https://blog.utem.edu.my/library/wp-content/uploads/sites/136/2020/04/JADUAL_WIBP_2020_1441_Selangor.pdf">UTeM 2020</a> · <a href="https://www.mpsepang.gov.my/en/jadual-waktu-solat-negeri-selangor-zon-1-tahun-2021/">Sepang 2021</a> · <a href="https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf">SGR01 2022</a> · <a href="https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf">WLY01 2021</a> · <a href="calendar/review/additional-calendars.json">JSON</a></p><div id="historyTimes"></div>'+
  '<p>'+t("For 2022, rounding sunrise down at the western reference and subtracting two minutes gives 365/365 within one minute at either published point. The other five years lose 203 matches at the FAQ point or 219 at the almanac point. The paper discusses this option. Adoption in 2022 remains unverified.",
  "2022’de batı referansında doğuşu aşağı yuvarlayıp iki dakika çıkarınca iki kaynak noktasında da 365/365 sonuç bir dakika içinde kaldı. Diğer beş yılda SSS noktasıyla 203, almanak noktasıyla 219 eşleşme kayboldu. Makale bu seçeneği tartışıyor. 2022’de kullanıldığı doğrulanamadı.")+
  ' <a href="https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90">Jurnal Falak 2015 · 79</a> · <a href="https://www.muftiselangor.gov.my/soalan-lazim/">Selangor FAQ</a> · <a href="https://www.jupem.gov.my/storage/upload/pdf/alamanak2025.pdf#page=181">JUPEM</a></p>'+
  '<h4>'+t("JAKIM · 33 annual calendars in 2027 · ","JAKIM · 2027 yılı için 33 takvim · ")+'<span id="jakimAnnualLimit"></span></h4><p>'+
  t("The area calculations matched 72,265 of 72,270 times within one minute and all within two. Both Kelantan areas use 17° for Isha. These are area estimates, separate from the 2026 city table. The links open verified catalog entries.",
    "Bölge hesabında 72.270 vaktin 72.265’i bir dakika, tamamı iki dakika içinde. İki Kelantan bölgesinde yatsı 17° ile hesaplandı. Bu sonuçlar 2026 şehir tablosundan ayrı tutuldu. Bağlantılar doğrulanan katalog kayıtlarını açar.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a> · <a href="calendar/review/jakim-2027.json">JSON · 12</a> · <a href="calendar/review/selangor-codes.json">Selangor · 9</a> · <a href="calendar/review/jakim-extension.json">JSON · +13</a></p>'+
  '<p>'+t("Sarawak changed from nine state zones to twelve on 1 January 2027. SWK codes refer to the e-Solat exports. For Miri, 741 of 2,190 times in a secondary copy of the state schedule were one minute later. For Sibu, Lubok Antu and Kuching every time agreed. This separate check does not add observations to the score.",
    "Sarawak 1 Ocak 2027’de 9 eyalet bölgesinden 12’ye geçti. SWK kodları e-Solat takvimlerini gösterir. Miri için eyalet takviminin ikincil kopyasında 2.190 vaktin 741’i bir dakika daha geç. Sibu, Lubok Antu ve Kuching’de tüm saatler aynı. Bu kontrolü puana ikinci kez katmadık.")+
  ' <a href="https://ukas.sarawak.gov.my/web/subpage/news_view/55803">UKAS</a> · <a href="https://www.bernama.com/bm/news.php?id=2649621">Bernama</a> · <a href="https://muftinegeri.sarawak.gov.my/web/subpage/webpage_view/206">Mufti Sarawak</a> · <a href="https://www.24local.com.my/ms/waktu-solat-sarawak-2027/">24local</a> · <a href="calendar/review/sarawak-2027.json">JSON</a></p><div id="jakimAnnual"></div>'+
  '<details id="petalingPair"><summary>'+t("WLY01 and Petaling · shared clocks in 2027","WLY01 ve Petaling · 2027’de ortak saatler")+'</summary><p>'+
  t("The federal and district PDFs give the same Fajr, Dhuhr, Asr, Maghrib and Isha on 365 days. Sunrise agrees exactly on 264 days. Adding the western Petaling point increases exact Dhuhr matches from 81 to 350. DE421 also shows a gain, from 84 to 353. But exact Fajr matches fall from 248 to 17. We retained the original points. Agreement alone does not establish a shared calculation point.",
  "Federal ve ilçe PDF’lerinde 365 gün boyunca sabah, öğle, ikindi, akşam ve yatsı aynı. Doğuş 264 günde birebir eşleşiyor. Petaling’in batı noktası eklenince öğlede tam eşleşme 81’den 350’ye, DE421 ile 84’ten 353’e çıktı. Ancak sabahta 248’den 17’ye düştü. Mevcut noktaları koruduk. Ortak saatler tek başına aynı hesap noktasının kullanıldığını kanıtlamıyor.")+
  ' <a href="https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_WP_KL-PUTRAJAYA_2027.pdf">WLY01</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/PETALING.pdf">Petaling</a> · <a href="calendar/review/calendar-crosschecks.json">JSON</a></p></details>'+
  '<details id="selangorChange"><summary>'+t("Selangor · what if a saved code is reused?","Selangor · kayıtlı kod tekrar kullanılırsa ne olur?")+'</summary><p>'+
  t("On 1 January 2027 three zones became nine districts. We compared each e-Solat export with all nine state PDFs. Each had exactly one complete match. SGR01 appears in both datasets and counts once. Klang now matches SGR08. Its old SGR03 returns Petaling.",
   "1 Ocak 2027’de üç bölgenin yerini dokuz ilçe aldı. Her e-Solat dosyasını dokuz eyalet PDF’siyle karşılaştırdık. Her dosya tek bir ilçeyle tamamen eşleşti. İki veri kümesindeki SGR01’i bir kez saydık. Klang artık SGR08 ile eşleşiyor. Eski SGR03 kodu Petaling’i veriyor.")+
  ' <a href="https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/">Mufti Selangor</a></p><p>'+
  t("The table compares the 2027 export under the old code with the correct 2027 district PDF. Reusing the code puts 4,489 clocks outside one minute and 81 outside three. These are lookup errors, separate from the calculation above.",
   "Tablo eski kodla alınan 2027 takvimini doğru ilçenin 2027 PDF’siyle karşılaştırıyor. Eski kodu kullanınca 4.489 vakit bir dakika, 81 vakit üç dakika dışına çıkıyor. Bunlar yukarıdaki hesaptan ayrı birer takvim seçimi hatası.")+
  '</p><div id="selangorReuse"></div></details><p>'+
  t("SGR01 matched all 2,190 entries in the Hulu Selangor district calendar. Select the district explicitly. On 3 March the estimate was two minutes late at dawn. JPL DE421 and PyEphem place the crossing 61.12 and 61.24 seconds after print at the western point. Rounding up gives the next whole minute.",
    "SGR01, Hulu Selangor ilçe takvimindeki 2.190 vaktin tamamıyla aynı. İlçeyi açıkça seçin. 3 Mart sabahı tahmin iki dakika geç kaldı. Batı noktasındaki geçişi JPL DE421 basılı saatten 61,12 saniye, PyEphem 61,24 saniye sonra buldu. Yukarı yuvarlama bir sonraki tam dakikayı veriyor.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/HULU-SELANGOR.pdf">Hulu Selangor</a></p>'+
  '<details id="perlisStudy"><summary>'+t("Perlis · why the year matters","Perlis · yıl seçimi neden önemli?")+'</summary><p>'+
  t("For 2027 we kept the western almanac point and added the easternmost vertex of the district map. The earlier sunrise recovered four misses without losing a one-minute match. Exact matches rose from 15 to 330, with six former exact times moving one minute. A fixed one-minute subtraction also met the tolerance and gave 346 exact matches. Neither rule has been confirmed by the authority.",
  "2027 için almanaktaki batı noktasını koruyup ilçe haritasının en doğu noktasını ekledik. İki doğuştan erken olanı seçince dört fark kapandı. Bir dakika içindeki hiçbir eşleşme kaybolmadı. Birebir eşleşme 15’ten 330’a çıktı, altı eski tam eşleşme bir dakika kaydı. Sabit bir dakika çıkarmak da sınırı sağladı ve 346 tam eşleşme verdi. Kurumun hangi kuralı kullandığını doğrulayamadık.")+
  '</p><div id="perlisTable"></div><p>'+t("The two-point rule would lose 30 matches in 2026. Only the 2027 trial uses it. The library reminder is ten minutes before Fajr. The Perlis imsak column is zero or one minute earlier in 2027 and is excluded from all six-event scores.",
  "İki noktalı hesap 2026’da 30 eşleşme kaybettiriyor. Yalnızca 2027 denemesinde kullanılıyor. Kütüphanedeki hatırlatma sabahtan on dakika önce. Perlis’in 2027 imsak sütunu sabahla aynı dakikada veya bir dakika önce. Altı vakit puanında imsak yok.")+
  ' <a href="https://github.com/atifmustaffa/malaysia-geojson">GeoJSON</a> · <a href="calendar/review/perlis.json">JSON</a></p></details>'+
  '<h4>'+t("Three catalog points in 2027 · ","2027’de üç katalog noktası · ")+'<span id="my27Limit"></span></h4><p>'+
  t("The city names open the published calendars. Area links open the calculator. Both approaches match every reading within three minutes. At one minute the area trial gains 96 matches and loses two Klang dawns on 20 October and 18 November. It also moves 542 previously exact readings. These three calendars overlap the studies below. Klang now uses a district rather than the old SGR03 zone.",
  "Şehir adları yayımlanan takvimleri, bölge bağlantıları hesaplayıcıyı açar. İki hesapta da tüm vakitler üç dakika içinde. Bir dakika sınırında bölge denemesi 96 eşleşme kazandı. Klang’da 20 Ekim ve 18 Kasım sabahı sınır dışına çıktı. Önceden birebir eşleşen 542 vakit değişti. Üç takvim aşağıdaki çalışmalarla örtüşüyor. Klang için eski SGR03 bölgesinden ilçe takvimine geçildi.")+
  ' <a href="calendar/review/malaysia-catalog-2027.json">JSON</a></p><div id="my27Table"></div>'+
  '<h4>'+t("Earlier zones","Önceki bölgeler")+'</h4><p>'+
  t("Adding Tanjung Rhu to the earlier two points recovered 50 missed clocks in 2025–26. All 8,760 clocks now fall within a minute, though 106 exact matches became one-minute differences. Select the historical reconstruction explicitly with calculateJakimHistoricalZone.",
  "Önceki iki noktaya Tanjung Rhu’yu eklemek 2025–26 döneminde 50 sapmayı giderdi. 8.760 vaktin tamamı bir dakika içinde kaldı. Birebir eşleşen 106 vakitte fark bir dakikaya çıktı. Geçmiş takvimi incelemek için calculateJakimHistoricalZone işlevini ayrıca seçebilirsiniz.")+
  '</p><p>'+t("The five zones below cover 28 annual calendars. Of 61,362 published times, 61,360 matched within one minute and 54,118 matched exactly. All 168 combinations of zone, year and event exceeded 99%. Each PDF counts once. The summit rule and the nine 2027 district trials are separate.",
  "Aşağıdaki beş bölge için 28 yıllık takvimi inceledik. 61.362 vaktin 61.360’ı bir dakika içinde, 54.118’i birebir eşleşti. Bölge, yıl ve vakte göre ayrı ayrı ölçtüğümüz 168 sonucun her biri %99’u geçti. Her PDF’yi bir kez saydık. Zirve kuralını ve 2027’deki dokuz ilçe denemesini ayrı tuttuk.")+
  '</p><div id="malaysiaSummary"></div><details id="yearsDetail"><summary>'+t("WLY01, WLY02, SGR01 · 20 calendars","WLY01, WLY02, SGR01 · 20 takvim")+'</summary><p>'+
  t("All six events exceeded 99% in each zone and year. WLY01 and WLY02 cover 2020–27. SGR01 covers 2023–26, before the district changes. Each link opens the authority’s original PDF. Some years also appear below and in the 2026 archive comparison. We count each calendar once here.",
  "Her bölge ve yıl için altı vakit ayrı ayrı %99’u geçti. WLY01 ve WLY02 için 2020–27, SGR01 için ilçe değişikliğinden önceki 2023–26 dönemini inceledik. Her bağlantı kurumun PDF belgesini açıyor. Bazı yıllar aşağıda ve 2026 arşivinde de var. Burada her takvimi bir kez saydık.")+
  '</p><p>'+t("Zone calculations matched 43,829 of 43,830 published times within a minute. Compared with city points, 6,849 more matched and none fell outside the limit. Of the original exact matches, 1,404 moved one minute. PyEphem independently agreed within one minute at the same candidate points for all 43,830 times.",
  "Bölge hesabında 43.830 vaktin 43.829’u bir dakika içinde kaldı. Şehir noktalarına göre 6.849 vakit daha uydu ve hiçbiri sınır dışına çıkmadı. Önceden birebir eşleşen 1.404 vakit bir dakika farklı çıktı. Aynı aday noktalarda PyEphem ile yapılan bağımsız hesap 43.830 vaktin tamamında bir dakika içinde kaldı.")+
  '</p><div id="malaysiaYears"></div><p>'+t("Labuan’s 28 December 2020 Asr is printed as 16:44. The preceding and following days show 15:44 and 15:45. Both calculations give 15:44 on the 28th. We retained the discrepancy. We excluded the invalid 29 February in the 2021 PDF.",
  "Labuan’da 28 Aralık 2020 ikindisi 16.44 basılmış. Önceki ve sonraki günler 15.44 ve 15.45. İki hesap da 28 Aralık için 15.44 veriyor. Bu farkı sonuçta tuttuk. 2021 belgesindeki geçersiz 29 Şubat satırını saymadık.")+
  ' <a href="calendar/review/malaysia-years.json">JSON</a></p></details>'+
  '<details id="pointDetail"><summary>'+t("WLY01 and SGR01 · testing each point","WLY01 ve SGR01 · her noktanın etkisi")+'</summary><p>'+
  t("All 26,298 readings match within one minute with the full sets. We removed one point at a time and also tried the other zone’s eastern point before 2027. Removing Tanjung Rhu costs 121 dawns and six Asr times in the two zones. The 2027 federal calendar uses a different set of four points.",
  "Tam nokta kümelerinde 26.298 vaktin tamamı bir dakika içinde kaldı. Noktaları tek tek çıkardık. 2027 öncesinde diğer bölgenin doğu noktasını da denedik. Tanjung Rhu çıkarılınca iki bölgede 121 sabah ve altı ikindi tolerans dışına çıktı. 2027 federal takvimi ayrı bir dört nokta kümesi kullanıyor.")+
  '</p><div id="pointRemoval"></div><p>'+
  t("Replacing the SGR01 eastern point with the WLY01 point moved 729 sunrises. All stayed within a minute, but 668 exact matches were lost and only 61 gained. The reverse swap missed 45 sunrises. Keep the two zones separate.",
  "SGR01’de WLY01’in doğu noktasını kullanınca 729 güneş doğuşu değişti. Hepsi bir dakika içinde kaldı. Ancak 668 tam eşleşme kayboldu ve yalnız 61 tam eşleşme kazanıldı. Ters yönde 45 doğuş tolerans dışına çıktı. İki bölgeyi ayrı tuttuk.")+
  ' <a href="calendar/review/malaysia-points.json">JSON</a></p></details><div id="zoneStudy"></div><h4>SGR02 · SGR03</h4><p>'+
  t("For the other two historical Selangor zones, we kept the western point in the state FAQ and added each district’s easternmost map vertex. Over 2023–26 the zone trial matched 17,531 of 17,532 times. This recovered 2,229 sunrises without losing any exact minutes. All six events in each year and zone exceeded 99% within one minute.",
    "Selangor’un diğer iki eski bölgesinde müftülüğün belirttiği batı noktasını koruyup her ilçenin haritadaki en doğu noktasını ekledik. 2023–26 döneminde 17.532 vaktin 17.531’i uydu. Önceden tam tutan hiçbir dakikayı kaybetmeden 2.229 güneş doğuşu farkını giderdik. İki bölgede de her yıl altı vaktin her biri bir dakika içinde %99’u geçti.")+
  '</p><div id="westStudy"></div><p>'+
  t("The only miss was Asr in SGR03 on 16 September 2025. We obtained 16:11 against 16:13. Replacing the official western points with map vertices recovered that clock but moved 760 exact matches by one minute. PyEphem agreed with the zone calculation within one minute for all 17,532 events.",
    "Tek sapma SGR03’te 16 Eylül 2025 ikindisiydi. Takvimde 16.13, hesapta 16.11 çıktı. Resmî batı noktalarını harita uçlarıyla değiştirmek bu farkı toleransa getirdi ancak 760 tam eşleşmeyi birer dakika kaydırdı. PyEphem ile bölge hesabı 17.532 vaktin tamamında bir dakika içinde uyuştu.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17">FAQ</a> · <a href="calendar/review/selangor-history.json">JSON</a></p>'+
  '<h4>Bukit Jugra · 2026</h4><p>'+t("Each monthly page instructs visitors at the summit to take sunrise one minute earlier and Maghrib one minute later. Applying this instruction recovered 79 evenings. The reference comes from the same zone table with the printed adjustments. We count it separately.",
  "Takvimin her ayında zirvede güneş doğuşunun bir dakika erken, akşamın bir dakika geç alınması isteniyor. Bu kural 79 akşam vaktini düzeltti. Karşılaştırmada aynı bölge takvimine basılı düzeltmeleri uyguladık. Bu sonuçları ayrı tutuyoruz.")+
  '</p><div id="jugraStudy"></div><p>'+
  t('The <a href="https://www.muftiselangor.gov.my/takwim-solat/">annual district PDFs</a> cover all of 2027, including July. January in Petaling also matched the monthly page. We counted it once. Two east–west vertices per district from the <a href="https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson">map</a> yielded 19,705/19,710 clocks within a minute. Every district exceeded 99% at each event.',
  'Selangor’un <a href="https://www.muftiselangor.gov.my/takwim-solat/">yıllık ilçe PDF’leri</a> temmuz dahil 2027’nin tamamını kapsıyor. Petaling’de ocak ayı aylık sayfayla da uyuştu. Bu ayı bir kez saydık. Her ilçenin <a href="https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson">haritasından</a> seçilen doğu ve batı uçlarıyla 19.710 vaktin 19.705’i bir dakika içinde kaldı. Her ilçe her vakitte %99’u geçti.')+
  '</p><div id="districtTable"></div><p>'+
  t("Of 3,285 dawns, 211 matched exactly and 3,069 were one minute late. Five dawns were two minutes late, including 3 March in Hulu Selangor, 20 October and 18 November in Klang, and 30 January and 17 December in Kuala Langat. PyEphem also has five misses after dropping fractional seconds, but one date changes in Klang. The points are estimates. In the five former SGR01 districts, reusing the old zone missed 1,840 clocks. The new trial recovered all of those but lost the 3 March match.",
  "3.285 imsak vaktinden 211’i birebir eşleşti, 3.069’u bir dakika geç çıktı. Beş imsak iki dakika geç çıktı. Hulu Selangor’da 3 Mart, Klang’da 20 Ekim ve 18 Kasım, Kuala Langat’ta 30 Ocak ve 17 Aralık. PyEphem’de de saniyenin kesri atıldığında beş sapma var. Klang’da bir tarih değişiyor. Noktalar tahminî. Eski SGR01 kapsamındaki beş ilçede önceki bölge hesabı 1.840 vakti kaçırıyordu. Deneme bunları düzeltirken 3 Mart eşleşmesini kaybetti.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17">Mufti Selangor</a> · <a href="calendar/review/selangor-year.json">JSON</a></p>'+malaysiaRounding()+selangorMinute()+
  '<details id="myEdgeStudy"><summary>'+t("Do more boundary points help?","Daha fazla sınır noktası işe yarıyor mu?")+' · <span id="myEdgeLimit"></span></summary><p>'+
  t("For 2027, we tried every distinct map vertex in each area. We took the earliest sunrise and latest start of each prayer. WLY01 still matched every event within one minute. Across nine Selangor districts, dawn misses rose from five to fourteen. All nine additional misses were in Klang. These map vertices are not confirmed calculation points. The existing trial is unchanged.",
  "2027 için her bölgenin haritasındaki tüm farklı sınır noktalarını denedik. Güneş doğuşunun en erken, beş namazın en geç vaktini aldık. WLY01’de her vakit bir dakika içinde kaldı. Selangor’un dokuz ilçesinde bir dakikayı aşan sabah farkı 5’ten 14’e çıktı. Dokuz ek farkın tamamı Klang’daydı. Bu noktaların kurum tarafından kullanıldığı doğrulanmadı. Mevcut denemeyi koruduk.")+
  ' <a href="https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson">GeoJSON</a> · <a href="calendar/review/selangor-boundaries.json">JSON</a></p><div id="myEdgeTable"></div>'+
  '<h4>'+t("14 dawns outside one minute","Bir dakikayı aşan 14 sabah")+'</h4><p>'+
  t("Seconds from the printed time to the 18° crossing at the western vertex and at the latest vertex found by PyEphem. We checked both points with JPL DE421. The last column counts map vertices over 60 seconds late in PyEphem. This comparison does not establish an error in the published calendar.",
  "Basılı vakitten 18° geçişine kadar geçen süre saniye cinsindendir. Batı ucunu ve PyEphem’in en geç geçişi bulduğu noktayı JPL DE421 ile de kontrol ettik. Son sütun PyEphem’de 60 saniyeyi aşan sınır noktalarını sayıyor. Bu ölçüm, yayımlanan takvimde hata olduğunu kanıtlamıyor.")+
  ' <a href="https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/">Selangor · 18°</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="calendar/review/selangor-crossings.json">JSON</a></p><div id="myEdgeDays"></div></details><p>'+
  t("Selangor changed its zones in 2027. We tested Kuala Lumpur and Putrajaya separately using each territory’s easternmost and westernmost map vertices. These are candidate points only. Select a zone and year above for its published calendar.",
  "Selangor 2027’de bölgelerini değiştirdi. Kuala Lumpur ve Putrajaya için iki idari alanın en doğu ve en batı harita noktalarını ayrı bir deneyde kullandık. Kurumun bu noktaları kullandığı doğrulanmadı. Yukarıdaki bölge ve yıl bağlantıları resmî takvimleri açar.")+
  ' <a href="https://ijie.um.edu.my/index.php/RIS/article/download/27353/12400/61519#page=13">Universiti Malaya</a> · <a href="https://mygeoname.mygeoportal.gov.my/pdf/10.pdf#page=72">MyGeoName</a> · <a href="https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/">Selangor</a> · <a href="https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.state.min.geojson">GeoJSON</a></p></section>'+
  '<section class="panel" data-owner="umm-al-qura"><details id="saudi1444"><summary>'+t("Saudi Arabia · Ramadan 1444 AH · six cities","Suudi Arabistan · 1444 Ramazan · altı şehir")+'</summary><p>'+
  t("The Ministry of Health lists five prayers and no sunrise. Its 29 dates from 23 March to 20 April 2023 show Isha 90 minutes after Maghrib in all six cities. With that interval, all 870 readings agree within one minute. The 120-minute interval reproduces none of the 174 Isha readings.",
    "Sağlık Bakanlığı beş vakit yayımladı, doğuş sütunu yok. 23 Mart–20 Nisan 2023 arasındaki 29 günde altı şehirde de yatsı akşamdan 90 dakika sonra. Bu aralıkla 870 vaktin tamamı bir dakika içinde kaldı. 120 dakika seçildiğinde 174 yatsının hiçbiri eşleşmedi.")+
  '</p><div id="saudi1444Table"></div><p>'+
  t("The two Saudi studies differ in publisher and year. These figures cannot date a change in national policy. Check the local prayer authority before choosing the Isha interval.",
    "İki Suudi takviminin hem yayıncısı hem yılı farklı. Bu karşılaştırmadan ulusal bir kural değişikliğinin tarihini çıkaramayız. Yatsı aralığını seçerken yerel yetkili kurumun duyurusunu kontrol edin.")+
  '</p><p><a href="https://www.moh.gov.sa/Documents/small.pdf">MOH · 1444 PDF</a> · <a href="https://www.moj.gov.sa/English/MediaCenter/news/Pages/SupremeCourtNewsDetails.aspx?itemId=22">'+t("Ramadan start","Ramazan başlangıcı")+'</a> · <a href="calendar/review/moh55.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="umm-al-qura"><details id="saudi1448"><summary>'+t("Saudi Arabia · four cities in 1448 AH","Suudi Arabistan · 1448’de dört şehir")+'</summary><p>'+
  t("The King Fahd Complex printed 355 days for each city, including the Makkah year below. Isha follows Maghrib by 120 minutes on the 29 printed Ramadan dates and 90 minutes otherwise. Following those dates, all 8,520 clocks agree within two minutes. Each city row uses the printed dates.",
    "Kral Fahd Kompleksi her şehir için 355 gün yayımladı. Aşağıdaki Mekke yılı bu sayıya dahil. Yatsı, basılı 29 Ramazan tarihinde akşamdan 120 dakika, diğer günlerde 90 dakika sonra. Basılı tarihleri kullanınca 8.520 vaktin tamamı iki dakika içinde kalıyor. Şehir satırlarında basılı tarihler kullanıldı.")+
  '</p><div id="saudi1448Table"></div><p>'+
  t("Our evening projection uses 7 February through 7 March 2027. The printed rows use 8 February through 8 March. This puts eight Isha readings outside three minutes across four cities. Check local announcements before choosing the evening interval. PyEphem uses the same interval for Isha.",
    "Gece öngörümüz 7 Şubat–7 Mart 2027, basılı satırlar 8 Şubat–8 Mart aralığını kullanıyor. İki sınır gününde dört şehirde toplam sekiz yatsı üç dakikanın dışında kalıyor. Gece aralığını seçerken yerel duyuruları kontrol edin. PyEphem karşılaştırmasında da yatsı için basılı aralığı kullandık.")+
  '</p><p>'+Object.entries(reportData.umm55.cities).map(([name,c])=>'<a href="'+c.source+'">'+name[0].toUpperCase()+name.slice(1)+' PDF</a>').join(" · ")+' · <a href="https://www.spa.gov.sa/1919850">SPA</a> · <a href="calendar/review/umm55.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="egypt"><details id="egyptOutside"><summary>'+t("Egypt · Alexandria and Aswan in 2027","Mısır · 2027’de İskenderiye ve Asvan")+'</summary><p>'+
  t("The Egyptian General Survey Authority published these January and June tables. Across 122 additional location-days, 679 of 732 times agree exactly and all agree within one minute. Cairo was already tested on the same dates.",
    "Mısır Harita Kurumunun ocak ve haziran tabloları 122 ek konum-gün sağladı. 732 vaktin 679’u birebir, tamamı bir dakika içinde. Aynı tarihlerde Kahire’yi daha önce sınamıştık.")+
  '</p><div id="egyptOutsideTable"></div><p><a href="https://www.esa.gov.eg/monthlymwaket.aspx">ESA</a> · <a href="calendar/review/egypt55.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="dubai"><details id="dubaiIndex"><summary>'+t("Dubai · 56 dates outside Ramadan","Dubai · Ramazan dışında 56 tarih")+'</summary><p>'+
  t("Only the indexed text of the 1445 calendar was available. Five gaps exceed three minutes. The 30 January sunrise gap is 61 minutes. We retained each discrepancy and kept these readings separate until the pages can be checked.",
    "1445 takviminin yalnız dizine alınmış metnine erişebildik. Beş fark üç dakikayı aşıyor. 30 Ocak’taki doğuş farkı 61 dakika. Sayfaları doğrulayana kadar bütün farkları koruduk ve bu kayıtları ayrı tuttuk.")+
  '</p><div id="dubaiIndexTable"></div><p><a href="https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf">IACAD</a> · <a href="calendar/review/dubai55.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="kuwait"><details id="kuwaitWinter"><summary>'+t("Kuwait City · winter checks","Kuveyt şehri · kış kontrolleri")+'</summary><p>'+
  t("The first two rows are dated institutional publications. Nine of twelve times agree exactly and all are within one minute. February is an index reading. The December image lacks a year and overlaps the dated readings when evaluated for 2026. We did not combine these sources.",
    "İlk iki satır tarihli kurum yayınları. On iki vaktin dokuzu birebir, tamamı bir dakika içinde. Şubat satırı arama dizininden. Yılı belirtilmeyen aralık görseli 2026 ile sınandığında tarihli iki kayıtla örtüşüyor. Bu kaynakları birleştirmedik.")+
  '</p><div id="kuwaitWinterTable"></div><p><a href="https://alojeiri.com/ar/ojeiri-calendar">Al-Ojeiri</a> · <a href="https://met.gov.kw/Forecasts/kuwait.php?lang=arb">Kuwait Met</a> · <a href="https://awgatalsalat.com/calendar/12.jpg">'+t("December","Aralık")+'</a> · <a href="calendar/review/kuwait55.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="umm-al-qura"><details id="makkahYear"><summary>'+t("Makkah · 1448 AH","Mekke · 1448")+' · ±1 min</summary><p>'+
  t("The King Fahd Complex calendar overlaps two earlier dates. The printed Ramadan rows use 120 minutes after Maghrib on 8 February–8 March 2027. Set ramadanNight only with local confirmation. Rounding differently displaced 111 exact matches.","Kral Fahd Kompleksi takviminin iki günü önceki örneklemle örtüşüyor. Basılı Ramazan satırlarında 8 Şubat–8 Mart 2027 arasında yatsı akşamdan 120 dakika sonra. ramadanNight için yerel duyuruyu kontrol edin. Farklı yuvarlama 111 birebir eşleşmeyi bozdu.")+'</p><div id="makkahYearTable"></div><p><a href="https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9">1448</a> · <a href="calendar/review/umm45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="portugal"><details id="portugalYears"><summary>'+t("Portugal · 2026–27","Portekiz · 2026–27")+' · ±1 min</summary><p>'+
  t("Four cities with the original rules. A 55-second Fajr trial increased matches from 2,535 to 2,845 out of 2,920, but lost 48 exact matches.","Dört şehirde mevcut kuralları sınadık. 55 saniyelik imsak denemesi 2.920 günde eşleşmeyi 2.535’ten 2.845’e çıkardı ancak 48 birebir eşleşmeyi bozdu.")+'</p><div id="portugalYearsTable"></div><p><a href="https://www.hsalah.info/">Horários</a> · <a href="calendar/review/west45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachiPosters"><summary>'+t("Karachi · Isha","Karaçi · Yatsı")+' · ±1 min</summary><p>'+
  t("Only Isha was compared with the two Darul Uloom posters. Neither provides a Dhuhr start for this test.","Darul Uloom’un iki afişinden yalnızca yatsıyı karşılaştırdık. Bu test için öğle başlangıcı yok.")+'</p><div id="karachiPostersTable"></div><p><a href="https://darululoomkarachi.edu.pk/wp-content/uploads/Ramadan_Calender%281446-2025%29.pdf">2025</a> · <a href="https://darululoomkarachi.edu.pk/wp-content/uploads/2026/02/Ramzan-CALENDER-2026-scaled.jpg">2026</a> · <a href="calendar/review/shadow45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="algeria"><details id="adrarYear"><summary>'+t("Adrar · 1447 AH","Adrar · 1447")+' · ±1 min</summary><p>'+
  t("166 indexed dates across 12 ministry tables. The three-minute Maghrib margin matches all 166. The Qibla column is excluded.","Bakanlığın 12 tablosundan arama dizininde okunabilen 166 tarih. Üç dakikalık akşam payı 166 günün tamamında uyumlu. Kıble sütununu kullanmadık.")+'</p><div id="adrarYearTable"></div><p><a href="https://marw.gov.dz/media/calendrier/1447/Adrar.pdf#page=8">أدرار</a> · <a href="calendar/review/adrar-check.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="kuwait"><details id="kuwaitRamadan"><summary>'+t("Kuwait City · 2020","Kuveyt · 2020")+' · ±1 min</summary><p>'+
  t("The National Guard Ramadan table covers 30 days. Both calculations place Isha two minutes later on 30 April.","Ulusal Muhafızların Ramazan tablosu 30 günü kapsıyor. İki hesap da 30 Nisan’da yatsıyı iki dakika geç veriyor.")+'</p><div id="kuwaitRamadanTable"></div><p><a href="https://www.kng.gov.kw/uploads_info/magpdf/2212_40.pdf#page=26">الكويت</a> · <a href="calendar/review/gulf-years.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="dubai"><details id="dubaiSeasons"><summary>'+t("Dubai · 2023–24","Dubai · 2023–24")+' · ±1 min</summary><p>'+
  t("Indexed IACAD city rows only. Both calculations differ at Asr by +9 minutes on 23 September and −12 and −2 on 2 and 14 January. All three remain in the counts pending visual verification.","IACAD takviminin arama dizinindeki şehir satırları. İki hesapta da ikindi farkı 23 Eylül’de +9, 2 ve 14 Ocak’ta −12 ve −2 dakika. Sayfaları görsel olarak doğrulayana kadar üç fark da sayımda.")+'</p><div id="dubaiSeasonsTable"></div><p><a href="https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=171">دبي</a> · <a href="calendar/review/gulf-years.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="qatar"><details id="doha79"><summary>'+t("Doha · Dhuhr across three editions","Doha · üç baskıda öğle vakti")+'</summary><p>'+
  t("From 26 June 2025, the first day of Muharram 1447, all 532 printed Dhuhr times are one or two minutes later than the catalog. Adding one minute from that date raises one-minute matches from 642 to 708 and exact matches from 150 to 616. The other five events stay unchanged.",
    "1 Muharrem 1447’ye denk gelen 26 Haziran 2025’ten itibaren basılı 532 öğle saatinin tamamı katalogdan bir veya iki dakika geç. O tarihten itibaren bir dakika ekleyince 708 günde bir dakika içindeki eşleşmeler 642’den 708’e, birebir eşleşmeler 150’den 616’ya çıktı. Diğer beş vakit değişmedi.")+
  '</p><div id="doha79Rows"></div><p>'+t("The last column compares the printed time to unrounded solar transit at NPZJS using JPL DE421. We inferred the margin from these calendars. The publisher’s rationale remains unknown. The comparison ends on 9 December 2026 and uses standard Asr.",
    "Son sütun basılı saati NPZJS noktasında JPL DE421 ile hesaplanan yuvarlanmamış meridyen geçişiyle karşılaştırıyor. Payı bu takvimlerden çıkardık. Kurumun gerekçesini doğrulayamadık. Karşılaştırma 9 Aralık 2026’da bitiyor ve standart ikindiyi kullanıyor.")+
  '</p><p>'+t("Gulf Times printed Dhuhr one minute earlier than the calendar on both comparison days. The unmodified catalog matched the newspaper exactly. We kept this trial optional.",
  "Gulf Times kontrol edilen iki günde de öğleyi takvimden bir dakika erken yayımladı. Mevcut katalog gazeteyle birebir eşleşti. Denemeyi isteğe bağlı tuttuk.")+
  ' <a href="https://www.gulf-times.com/pdf/2026/02/25/main-20260225-1.pdf?ts=003352#page=1">2026-02-25</a> · <a href="https://www.gulf-times.com/pdf/2026/03/17/main-20260317-1.pdf?ts=005032#page=1">2026-03-17</a>'+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;dohaTrial=1&amp;date=2025-06-26">'+t("Try Doha","Doha’yı dene")+'</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20Dhul%20Hijja%201446%20H.pdf#page=59">QCH 1446</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=5">QCH 1447</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20moharram%201448_organized.pdf">QCH 1448</a> · <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a></p></details></section>'+
  '<section class="panel" data-owner="qatar"><details id="dohaCatalog"><summary>'+t("Doha · NPZJS","Doha · NPZJS")+' · ±1 min</summary><p>'+
  t("On 25 February and 17 March 2026 both Maghrib and Isha were four minutes early in the point calculation and one minute early with the catalog rule. The newspaper confirms both published pairs. Isha follows Maghrib by 90 minutes, so the four misses come from two sunsets.",
    "25 Şubat ve 17 Mart 2026’da hem akşam hem yatsı nokta hesabında dört, katalog kuralıyla bir dakika erken. Gazete yayımlanan iki çifti de doğruluyor. Yatsı akşamdan 90 dakika sonra olduğu için dört fark iki gün batımından kaynaklanıyor.")+
  ' <a href="https://www.qatarch.com/public/uploads/orginal/emsakia/emsakya.pdf">QCH</a> · Gulf Times <a href="https://www.gulf-times.com/pdf/2026/02/25/main-20260225-1.pdf?ts=003352#page=1">25.02</a> · <a href="https://www.gulf-times.com/pdf/2026/03/17/main-20260317-1.pdf?ts=005032#page=1">17.03</a></p><p>'+
  t("The catalog rounds sunset up to the next whole minute when necessary, then adds two minutes. Isha follows 90 minutes later. The first four rows cover 384 dates. Eleven additional monthly sheets give 708 consecutive days from 1 January 2025 through 9 December 2026. The last 22 days of 2026 remain unverified.","Katalog hesabında gün batımı gerektiğinde üst dakikaya yuvarlanıyor ve iki dakika ekleniyor. Yatsı 90 dakika sonra. İlk dört satır 384 günü kapsıyor. On bir ek aylık çizelgeyle 1 Ocak 2025 ile 9 Aralık 2026 arasında 708 kesintisiz gün var. 2026’nın son 22 günü doğrudan doğrulanmadı.")+'</p><div id="dohaCatalogTable"></div><h4>'+t("Ramadan · Maghrib and Isha","Ramazan · akşam ve yatsı")+'</h4><p>'+
  t("Counts apply separately to each evening event. A fixed three minutes gave more exact matches but displaced two in 2025. Both rules stayed within one minute throughout the two Ramadan samples.",
    "Sayılar akşam ve yatsı için ayrı ayrı geçerli. Sabit üç dakika daha fazla birebir eşleşme sağladı ancak 2025’te iki eski eşleşmeyi bozdu. İki kural da her iki Ramazan örnekleminde bir dakika içinde kaldı.")+'</p><div id="dohaRamadanTable"></div><p>'+
  t("On 2–31 December 2024 the catalog rule tested separately matched each evening event within one minute on 30 of 30 days. This check does not fill the 22 missing dates in December 2026. Coverage for 2025–26 remains 708 of 730 days.",
    "Katalog kuralını 2–31 Aralık 2024 için ayrıca sınadık. Akşam ve yatsı 30 günün tamamında bir dakika içinde kaldı. Aralık 2026’daki 22 gün eksik olduğu için 2025–26 kapsamı 730 günün 708’inde kaldı.")+
  ' <a href="https://www.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%20wall%201446%20H.pdf#page=3">QCH 1446</a> · <a href="calendar/review/doha61.json">JSON</a></p>'+
  '<p id="doha65">'+t("We also checked the indexed text of the 30 July–27 August 2022 summer calendar. The page images were unavailable. For both Maghrib and Isha the standard result was within three minutes on all 29 days. Rounding up and adding two minutes gave 22 exact matches per event, versus five for a fixed three minutes. Both reached 29/29 within one minute. This retrospective test does not change the 2022 catalog calculation.",
  "30 Temmuz–27 Ağustos 2022 yaz takviminin dizine alınmış metnini de kontrol ettik. Sayfa görsellerine erişemedik. Standart hesapta akşam ve yatsı 29 günün tamamında üç dakika içindeydi. Yukarı yuvarlayıp iki dakika eklemek her vakitte 22, sabit üç dakika eklemek beş birebir eşleşme verdi. Her ikisi de ±1 dakikada 29/29 oldu. Bu geriye dönük inceleme 2022 katalog hesabını değiştirmiyor.")+
  ' <a href="https://www.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20Moharram%20Wall%201444.pdf#page=5">QCH 1444</a> · <a href="calendar/review/doha65.json">JSON</a></p><p><a href="https://www.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=3">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/local47.json">JSON</a> · <a href="calendar/review/qatar48.json">148 d · JSON</a> · <a href="calendar/review/qatar49.json">58 d · JSON</a> · <a href="calendar/review/qatar50.json">118 d · JSON</a> · '+[...reportData.qatar50.months,...reportData.qatar49.months].map(r=>'<a href="'+r.source+'">1446/'+r.month+'</a>').join(" · ")+' · '+reportData.qatar48.months.map(r=>'<a href="'+r.source+'">1447/'+r.month+'</a>').join(" · ")+'</p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="atlanta67"><summary>'+t("Atlanta · why five minutes matter","Atlanta · beş dakika neden önemli?")+'</summary><p>'+
  t("Al-Farooq specifies five minutes after sunset in four Ramadan calendars. This takes Maghrib from 9/120 to 120/120 within three minutes. The lone Fajr miss is four minutes on 30 March 2025. The mosque announced Eid for that date. We retain the printed row. The 2026 sheet does not establish the method and adding five minutes loses all 30 evenings.",
    "Al-Farooq dört Ramazan takviminde akşamı gün batımından beş dakika sonra veriyor. Bu kuralla üç dakikada uyum 9/120’den 120/120’ye çıkıyor. Tek imsak farkı 30 Mart 2025’te dört dakika. Cami o günü bayram ilan etti. Basılı satırı koruduk. 2026 çizelgesinin yöntemi belirsiz ve aynı ekleme 30 akşamın tamamını bozuyor.")+
  '</p><div id="atlanta67Table"></div><p><a href="https://alfarooqmasjid.org/site/assets/files/5739/ramadhan_2021_alfq_asr_630.pdf">2021</a> · <a href="https://alfarooqmasjid.org/site/assets/files/6109/ramadhan_2023_alfq_ver_1_xlsx_-_ramadhan_1.pdf">2023</a> · <a href="https://alfarooqmasjid.org/site/assets/files/6888/ramadhan_2024_masj_alfq.pdf">2024</a> · <a href="https://alfarooqmasjid.org/site/assets/files/7272/ramadhan_2025_alfarooq_10_1_250227_211534.pdf">2025</a> · <a href="https://alfarooqmasjid.org/site/assets/files/7718/ramadhan_2026_alfarooq_1.pdf">2026</a> · <a href="https://alfarooqmasjid.org/blog/posts/eid-ul-fitr-announcement-1/">'+t("Eid announcement","Bayram ilanı")+'</a> · <a href="calendar/review/mwl67.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulf70"><summary>'+t("Dammam and Doha · testing 19.5°","Dammam ve Doha · 19,5° kontrolü")+'</summary><p>'+
  t("Casio allows 19.5° and 90 minutes as a custom setting. Neither of the two published calendars supports this combination. Gulf Fajr was four to seven minutes early on all 355 Dammam days and 29 Doha days. Isha matched within three minutes on 326 and 29 days respectively. These controls do not enter the score.",
    "Casio, 19,5° ve 90 dakikayı özel ayar olarak sunuyor. İki takvim de bu birleşimi desteklemiyor. Körfez hesabında imsak Dammam’da 355, Doha’da 29 günün tamamında 4–7 dakika erken. Yatsı sırasıyla 326 ve 29 günde üç dakika içinde. Bu kontrolleri puana katmadık.")+
  '</p><p><a href="https://www.casio.com/content/dam/casio/global/support/manuals/watches/pdf/34/3448/qw3448_EN.pdf#page=5">Casio</a> · <a href="https://qurancomplex.gov.sa/files/prayer-calendar-1448-dammam.pdf">Dammam</a> · <a href="https://www.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20Moharram%20Wall%201444.pdf#page=5">Doha</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulf67"><summary>'+t("Bahrain before 1443","1443 öncesi Bahreyn")+'</summary><p>'+
  t("The old calendar put Isha 90 minutes after Maghrib. Gulf matches all 45 evenings within one minute, but its 19.5° Fajr is six to nine minutes early every day. Testing 18° recovers all 45 dawns within one minute. This does not establish the official angle. These historical controls are excluded from the Gulf score.",
    "Eski takvim yatsıyı akşamdan 90 dakika sonra veriyordu. Körfez hesabı 45 yatsının tamamını bir dakika içinde veriyor ancak 19,5° ile imsak her gün 6–9 dakika erken. 18° denemesi 45 imsakta da bir dakika içinde. Bu sonuç resmî açıyı kanıtlamıyor. Bu tarihsel örnekler Körfez puanına katılmadı.")+
  '</p><div id="gulf67Table"></div><p><a href="https://scia.gov.bh/MediaCenter/pressRelease/31July2021.aspx">المجلس الأعلى للشؤون الإسلامية</a> · <a href="https://www.islam.gov.bh/files/emsakia2020e.pdf#page=3">2020</a> · <a href="https://www.islam.gov.bh/wp-content/uploads/2020/09/1442pdf.pdf#page=62">2021</a> · <a href="calendar/review/gulf67.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="amman129"><summary>'+t("Amman · university timetable, 19 February to 20 March 2026","Amman · üniversite takvimi, 19 Şubat–20 Mart 2026")+'</summary><p>'+
  t("Two readings agreed on all 180 times. Forty were already checked. City sunrise is four to five minutes late against this poster. The sunrise-only trial is one to two minutes early and keeps all 150 other times within one minute. The two-point trial increases 65 absolute differences outside sunrise. We keep this university comparison separate from the ministry and Iftaa.",
    "İki okumada 180 vakit aynı çıktı. Bunların 40’ı daha önce incelenmişti. Afişe göre şehir hesabında doğuş dört ila beş dakika geç, yalnız doğuş denemesinde bir ila iki dakika erken. Bu denemede diğer 150 vakit bir dakika içinde kalıyor. İki noktalı denemede doğuş dışında 65 mutlak fark büyüyor. Üniversiteyi bakanlık ve İftâ puanlarından ayrı tuttuk.")+
  '</p><div id="amman129Rows"></div><p><a href="https://www.aau.edu.jo/ar/node/9791">'+t("University poster","Üniversite afişi")+'</a> · <a href="calendar/review/amman129.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="amman124"><summary>'+t("Amman · 14 months of sunrise times","Amman · 14 aylık doğuş takvimi")+'</summary><p>'+
  t("The optional sunrise-only trial now covers 2025–27. In the independent publisher Mawaqeetna’s calendar, 426 of 426 sunrises from November 2026 through December 2027 matched within one minute. The trial subtracts six minutes from sunrise at Marka. PyEphem checks the unadjusted crossing only. The ministry has not confirmed the margin.",
    "İsteğe bağlı doğuş denemesi artık 2025–27 dönemini kapsıyor. Mawaqeetna’nın Kasım 2026–Aralık 2027 takviminde 426 doğuşun tamamı bir dakika içinde eşleşti. Deneme Marka’daki doğuştan altı dakika çıkarıyor. PyEphem kontrolü yalnızca fiziksel doğuşu sınar. Bakanlık bu payı doğrulamadı.")+
  '</p><div id="amman124Rows"></div><p>'+t("The ministry website index also lists 9–18 December 2026 without a visible city selection. Neither series changes the ministry score below.",
    "Bakanlığın sayfa dizininde 9–18 Aralık 2026 günleri de var ancak seçilen şehir görünmüyor. İki dizi de aşağıdaki Bakanlık puanını değiştirmiyor.")+
  '</p><a href="'+urlFor("calculator.html")+'&amp;ammanTrial=sunrise-only&amp;date=2027-01-01">'+t("Try 2027","2027’yi dene")+'</a> · <a href="https://awqaf.gov.jo/ar/Pages/PrayerTime">'+t("Ministry","Bakanlık")+'</a> · <a href="calendar/review/amman124.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="amman142"><summary>'+t("Amman · do the 21 discrepancies also appear between nearby dates?","Amman · 21 fark yakın tarihlerle karşılaştırınca da görülüyor mu?")+'</summary><p>'+
  t("For each of 1,544 ministry index entries we withheld that date and estimated the local trend from the same event within 14 days on either side. The estimate uses the median pairwise slope and median intercept. Neither the library nor the newspaper supplies any input. The table shows minutes relative to this trend. Negative means earlier. Only later dates were available for 1 January 2026.",
    "Bakanlık dizinindeki 1.544 kaydın her biri için o tarihi dışarıda bıraktık. Önceki ve sonraki 14 günde aynı vaktin tarih çiftlerinden günlük değişimin medyanını, ardından bu eğimle hedef güne taşınan saatlerin medyanını aldık. Hesaba kütüphane ve gazete verileri girmedi. Tabloda bu tahmine göre dakika farkı var. Eksi değer daha erken demek. 1 Ocak 2026 için yalnız sonraki günler vardı.")+
  '</p><div id="amman142Rows"></div><p>'+
  t("The same 21 entries differ by over three minutes in all four windows. We require at least seven nearby dates. Some windows also flag additional times. This checks consistency within the index and cannot establish what was printed. No times or scores were changed.",
    "Dört aralıkta da aynı 21 kayıt üç dakikayı aşıyor. En az yedi yakın tarih aradık. Bazı aralıklarda ek vakitler de işaretlendi. Bu kontrol dizinin kendi içindeki tutarlılığını ölçüyor. Baskıdaki saati kanıtlamıyor. Vakitleri ve puanları koruduk.")+
  '</p><div id="amman142Windows"></div><a href="calendar/review/amman142.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="amman75"><summary>'+t("Amman · 274 sunrise dates and 21 disputed times","Amman · 274 doğuş ve tartışmalı 21 vakit")+'</summary><p>'+
  t("The ministry index covers 254 complete days and 20 extra sunrises. Seven uncertain dates remain separate. The March extension adds 81 times after excluding nine repeats. On 19 March 2026 the two-point trial moves a matching Maghrib one minute later. The two-point trial matches 267 of 274 sunrises within three minutes. The expanded Iftaa panels share 24 sunrise dates with the ministry. We score each publisher separately. These checks use standard Asr.",
    "Bakanlık dizininde 254 tam gün ve 20 ek doğuş var. Yedi belirsiz tarihi ayrı tuttuk. Mart çalışmasında dokuz tekrarı çıkarınca 81 yeni vakit kaldı. İki noktalı deneme 19 Mart 2026’da birebir eşleşen akşamı bir dakika ileri alıyor. İki noktalı denemede 274 doğuşun 267’si üç dakika içinde. Genişletilen İftâ örnekleminde bakanlıkla 24 doğuş tarihi ortak. Kaynakları ayrı puanladık. Bu kontrollerde standart ikindiyi kullandık.")+
  '</p><div id="amman75Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;ammanTrial=1&amp;date=2026-01-03">'+t("Try Amman","Amman’ı dene")+'</a> · <a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3">Awqaf 2025</a> · <a href="calendar/review/amman113.json">2025 JSON</a> · <a href="calendar/review/amman141.json">2026 JSON</a> · <a href="https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf">Awqaf 2026</a></p><p>Iftaa · '+
  Object.entries(reportData.amman92.urls).sort().map(([date,url])=>'<a href="'+url.replaceAll("&","&amp;")+'">'+date+'</a>').join(" · ")+'</p><p>'+
  t("We added 22 full days and filled six gaps on four previously recorded days. Daily Iftaa pages can change. All 282 readings on 47 dates are within one minute of the two-point trial, but it moves three exact Isha matches. Sunrise-only keeps the other five city times. Switching from the trial to city sunrise on 1 January 2027 would create a seven-minute jump.",
    "22 tam gün ekledik ve dört eski günün eksik altı vaktini tamamladık. İftâ’nın günlük sayfaları değişebilir. İki noktalı deneme 47 tarihteki 282 vaktin tamamına bir dakika içinde uydu ancak yatsıda üç birebir eşleşmeyi değiştirdi. Yalnız doğuş seçeneği diğer beş şehir vaktini korur. 1 Ocak 2027’de denemeden şehir doğuşuna geçmek yedi dakikalık sıçrama yaratır.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;ammanTrial=sunrise-only&amp;date=2026-09-10">'+t("Try sunrise only","Yalnız doğuşu dene")+'</a> · <a href="calendar/review/amman92.json">JSON</a></p><p>'+
  t("On all ten dates where the trial misses ministry Maghrib by over three minutes, the ministry index is 9–10 minutes earlier than Al-Ghad. All 60 printed times are within one minute of the trial. The strips name no city. We retain all ten misses and leave Jordan defaults unchanged.",
    "Denemenin bakanlık akşam vaktinden üç dakikayı aştığı on günün tümünde bakanlık dizini Al-Ghad’dan 9–10 dakika erken. Gazetedeki 60 vaktin tamamı denemeye bir dakika içinde uyuyor. Şeritlerde şehir adı yok. On farkı da puanda tuttuk ve Ürdün varsayılanını koruduk.")+
  '</p><p>'+t("We checked 21 disputed events on 20 dates against the paper. Nineteen are within one minute and 20 within three. On 12 January 2025 the newspaper shows Asr at 15:33 and the ministry index at 15:24. Both ministry Asr discrepancies remain in the score. On 3 March 2025 the entire strip matches the ministry’s 6 March entry. These selected cases cannot establish an annual rate.",
  "20 tarihteki 21 sapmayı gazeteden kontrol ettik. Denemede 19 vakit bir, 20 vakit üç dakika içinde. 12 Ocak 2025 ikindisi gazetede 15.33, bakanlık dizininde 15.24. İki ikindi farkını da puanda tuttuk. 3 Mart 2025 şeridinin tamamı bakanlığın 6 Mart kaydıyla aynı. Bu seçilmiş günlerden yıllık oran çıkarılamaz.")+
  ' <a href="https://janadn.com/en/adhan/amman/calendar/2025">Janadn 2025</a> · <a href="https://janadn.com/adhan/amman/calendar/2026">2026</a></p><div id="paper75Rows"></div></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="sunrise67"><summary>'+t("Amman · seven disputed sunrises","Amman · yedi tartışmalı doğuş")+'</summary><p>'+
  t("The Marka trial matches 242 of 249 indexed ministry sunrises within one minute in 2025–26. All seven misses remain. Al-Ghad agrees with the trial on six of those dates and three controls. Its 3 March strip matches all six ministry times for 6 March 2025. The strips do not identify a city. We keep the sources separate.",
    "Marka denemesi 2025–26 bakanlık dizinindeki 249 doğuşun 242’sini bir dakika içinde veriyor. Yedi sapmayı koruduk. Al-Ghad bu yedi günün altısında ve üç kontrol gününde denemeyi destekliyor. 3 Mart şeridinin altı vakti 6 Mart 2025 bakanlık kaydıyla birebir aynı. Şeritlerde şehir bilgisi yok. Kaynakları ayrı tuttuk.")+
  '</p><p>'+t("The table uses dates with all six events. The full two-point trial moves 10 Maghrib times further from the ministry. The default stays unchanged.",
  "Tabloda altı vaktin de bulunduğu günler var. İki noktalı deneme 10 akşam vaktini bakanlık saatinden uzaklaştırıyor. Varsayılanı koruduk.")+
  '</p><div id="sunrise67Table"></div><p>Al-Ghad · '+reportData.sunrise67.paperDates.map(d=>'<a href="https://legacy.alghad.com/static/newspaper/'+d.slice(0,4)+'/'+d.slice(0,7)+'/'+d+'.pdf#page=1">'+d+'</a>').join(" · ")+' · <a href="calendar/review/sunrise67.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kelantan87"><summary>'+t("Kelantan · all six events in 2021","Kelantan · 2021’de altı vakit")+'</summary><p>'+
  t("The two 2021 e-Solat calendars repeat all 4,380 archived times. We kept 22 out-of-order times and one Fajr identical to the fasting reminder. At three minutes, KTN01 sunrise (361/365) and KTN02 Dhuhr (360/365) remain below 99%.",
    "İki bölgenin 2021 e-Solat takvimleri arşivdeki 4.380 saati doğruladı. Sırası bozuk 22 vakti ve imsak hatırlatmasıyla aynı olan bir sabah vaktini sayımda tuttuk. Üç dakikada KTN01 güneş (361/365) ve KTN02 öğle (360/365) %99’un altında.")+
  '</p><div id="kelantan87Rows"></div><p>'+t("The station estimates agreed with a separate DE421 calculation within one minute throughout. The table scores the original clocks. Choose a full historical zone explicitly. The archived Jeli annual sheet says KTN03, while the current e-Solat query uses KTN02. Confirm the district.",
    "İstasyon tahminleri bağımsız DE421 hesabına yıl boyunca bir dakika içinde uydu. Tabloda özgün takvim saatleri kullanıldı. Tam tarihsel bölgeyi ayrıca seçin. Jeli yıllığında KTN03 yazarken güncel e-Solat sorgusunda KTN02 kullanılıyor. İlçeyi doğrulayın.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;jakimZone=KTN01&amp;date=2021-10-10">KTN01 · 10.10.2021</a> · <a href="'+urlFor("calculator.html")+'&amp;jakimZone=KTN02&amp;date=2021-03-18">KTN02 · 18.03.2021</a> · <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a> · <a href="https://drive.google.com/file/d/1kSeTxPQ5c1AnijTSHiztHhLO3_VPo9BP/view?usp=sharing">KTN01 PDF</a> · <a href="https://drive.google.com/file/d/1MQP_5HBGr39o1aSCHrEhk5Ue4SDDi_nX/view?usp=sharing">Jeli PDF</a> · <a href="calendar/review/kelantan87.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kelantan84"><summary>'+t("Kelantan · when did Fajr change in 2020?","Kelantan · 2020’de sabah vakti ne zaman değişti?")+'</summary><p>'+
  t("The state announced a change from 19° to 18° on 24 April. Both revised Ramadan sheets move the fasting reminder four minutes later on all 30 dates and leave sunset unchanged. The Jeli archive follows 18° from 1 April. We could not verify an earlier local ruling.",
    "Eyalet 24 Nisan’da 19°’den 18°’ye geçileceğini duyurdu. Güncellenen iki Ramazan çizelgesinde de imsak hatırlatması 30 gün boyunca dört dakika ileri alındı, iftar değişmedi. Jeli arşivindeki saatler 1 Nisan’dan itibaren 18°’ye uyuyor. Daha erken bir yerel karar doğrulayamadık.")+
  '</p><div id="kelantan84Rows"></div><p>'+t("Only the explicit historical zone option changes. The six event columns cover supported dates. The last column also tests the 23 disputed dates in KTN02 against the state rule. They are unavailable in the calculator.",
    "Yalnızca açıkça seçilen tarihsel bölge hesabı değişti. Altı vakit sütunu desteklenen günleri kapsıyor. Son sütunda KTN02’de tartışmalı 23 tarihi de eyalet kuralıyla sınadık. Bu tarihler hesaplayıcıda kullanılamıyor.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;jakimZone=KTN02&amp;date=2020-04-24">KTN02 · 24.04.2020</a> · <a href="https://www.islam.gov.my/images/documents/JADUAL_WIBP_2020_1441_Kelantan.pdf">JAKIM 1441</a> · <a href="https://www.islam.gov.my/images/documents/JADUAL-WIBP-2020-1441-Kelantan--4-minit.pdf">JAKIM 21.04.2020</a> · <a href="https://www.malaysiakini.com/news/521867">'+t("State announcement","Eyalet duyurusu")+'</a> · <a href="calendar/review/kelantan84.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kelantan83"><summary>'+t("Kelantan · before the 2020 Fajr change","Kelantan · 2020 sabah değişikliğinden önce")+'</summary><p>'+
  t("At the two Kelantan stations, using today’s 18° rule would place every 2018–19 Fajr four or five minutes late. The historical zone option uses 19° for Fajr and 17° for Isha. All six columns are within one minute of e-Solat. These are station results, separate from city scores.",
    "İki Kelantan istasyonunda bugünkü 18° kuralı 2018–19 dönemindeki bütün sabah vakitlerini dört veya beş dakika geç veriyor. Tarihsel bölge seçeneği sabah 19°, yatsı 17° kullanıyor. Altı sütunun tamamı e-Solat ile bir dakika içinde. İstasyon sonuçlarını şehir puanlarından ayrı tuttuk.")+
  '</p><div id="kelantan83Rows"></div><p>'+t("The 2017 requests returned no records. Full schedules still exclude 1–23 April 2020 in KTN02. The ten-minute reminder is separate from Fajr.",
    "2017 sorgularında kayıt dönmedi. KTN02’de 1–23 Nisan 2020 tam bölge hesabının dışında. On dakikalık hatırlatma sabah vaktinden ayrı.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;jakimZone=KTN01&amp;date=2018-01-01">KTN01 · 2018</a> · <a href="'+urlFor("calculator.html")+'&amp;jakimZone=KTN02&amp;date=2019-12-01">KTN02 · 2019</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="https://www.malaysiakini.com/news/521867">'+t("2020 announcement","2020 duyurusu")+'</a> · <a href="calendar/review/kelantan83.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kotaCatalog"><summary>'+t("Kota Bharu · PLL9H","Kota Bharu · PLL9H")+' · ±1 min</summary><p>'+
  t("Only Isha follows KTN01 at this exact catalog point. All 2,191 dates in 2022–27 were checked. Switching all events displaced an exact Fajr match.","Bu katalog noktasında yalnızca yatsı KTN01 bölgesine göre hesaplanıyor. 2022–27 dönemindeki 2.191 günün tamamı sınandı. Tüm vakitleri değiştirmek bir birebir imsak eşleşmesini bozdu.")+'</p><div id="kotaCatalogTable"></div><p><a href="https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=KTN01&amp;lang=BM">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/local47.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kelantan66"><summary>'+t("Earlier Isha dates · 2018–21","Önceki yıllarda yatsı · 2018–21")+'</summary><p>'+
  t("For Kota Bharu the local Isha rule now spans 2018–27. Of 3,652 days, 3,651 match within one minute. On 18 April 2021 the archive lists Isha before Maghrib. We kept that 719-minute difference. Jeli requires explicit KTN02. In 2021 KTN02 reached 362/365 at ±3 but lost a one-minute match on 18 March. We kept that year outside the option. Full zone dates and explicit city settings are unchanged.",
    "Kota Bharu’da yerel yatsı kuralı artık 2018–27 dönemini kapsıyor. 3.652 günün 3.651’i bir dakika içinde. 18 Nisan 2021’de arşivde yatsı akşamdan önce. 719 dakikalık farkı sayımda tuttuk. Jeli’de KTN02 açıkça seçilmeli. 2021’de KTN02 ±3 dakikada 362/365’e ulaştı ancak 18 Mart’ta bir dakikalık eşleşmeyi kaybetti. Bu yılı seçeneğin dışında tuttuk. Tam bölge tarihleri ve açık şehir tercihleri değişmedi.")+
  '</p><div id="kelantan66Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;catalogId=PLL9H&amp;date=2018-01-01">Kota Bharu · 2018</a> · <a href="'+urlFor("calculator.html")+'&amp;kelantanIsha=KTN02&amp;date=2020-02-29">Jeli · 2020</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="https://pintu.instun.gov.my/storage/assets/file/attachment/kfd27gUjUJmLgsxJY1XYCbdfU1f8i7vV.pdf#page=8">JUPEM</a> · <a href="calendar/review/kelantan66.json">2018–21 JSON</a> · <a href="calendar/review/jakim66.json">2020–21 JSON</a> · <a href="calendar/review/route66.json">31 × 2018–27</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="atlas81"><summary>'+t("Morocco · testing the October sunrise rule in January","Fas · ekim doğuş kuralının ocak sınaması")+'</summary><p>'+
  t("For each of 15 cities we estimated the eastern horizon from 1–7 October 2026. Those dates are excluded. We kept the elevation result when it was within 60 seconds of the unrounded estimate and changed only sunrise otherwise.",
    "15 şehrin her biri için 1–7 Ekim 2026 takviminden doğu ufkunu tahmin ettik. Bu günleri puana katmadık. Rakım hesabı yuvarlanmamış tahmine en fazla 60 saniye uzaktaysa koruduk. Diğer durumlarda yalnızca doğuşu değiştirdik.")+
  '</p><div id="atlas81Rows"></div><p>'+t("All 1,410 sunrises were already within three minutes. The trial brought 472 more within one minute. January covers nine days. The trial is optional and does not change automatic selection or the main score.",
    "1.410 doğuşun tamamı zaten üç dakika içindeydi. Denemede 472 doğuş daha bir dakika içine girdi. Ocak verisi dokuz günle sınırlı. Bu isteğe bağlı seçenek otomatik seçimi ve ana puanı değiştirmiyor.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;moroccoElevation=SLED5&amp;calibrated=1&amp;date=2027-01-01">'+t("Try Tétouan","Tetuan’da dene")+'</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-10.js">Habous 10/2026</a> · <a href="https://www.habous.gov.ma/data/horaires-2027-01.js">01/2027</a> · <a href="calendar/review/atlas81.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="beni79"><summary>'+t("Beni Mellal · September control","Beni Mellal · eylül kontrolü")+'</summary><p>'+
  t("From 13 to 30 September 2026 the 540 m estimate brings all 18 sunrises within two minutes. The point calculation was four or five minutes late. The October overlap matches all 72 ministry clocks in GMT. September is a secondary source and does not extend automatic coverage.",
    "13–30 Eylül 2026’da 540 m rakım denemesi 18 doğuşun tamamını iki dakika içine getirdi. Nokta hesabı dört veya beş dakika geçti. Ekimdeki ortak 72 vakit GMT ölçeğinde bakanlıkla birebir aynı. Eylül kaynağı ikincil olduğu için otomatik kapsamı genişletmedik.")+
  '</p><p><a href="https://www.maroc24.com/مواقيت-الصلاة-بني-ملال/">Maroc24</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-10.js">Habous</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="dip66"><summary>'+t("Sunrise · angle or margin?","Doğuş · açı mı, pay mı?")+'</summary><p>'+t("Across 15 cities in October–December 2026, six accounted for all 274 sunrise misses beyond three minutes. The local elevation trial brings all 274 within range. In September, all 36 checks in Tetouan and Marrakesh already passed at three minutes.","Ekim–Aralık 2026’da 15 şehirde üç dakikayı aşan 274 doğuşun tamamı altı şehirdeydi. Yerel rakım denemesi 274’ünü de sınır içine aldı. Eylülde Tetuan ve Marakeş’te 36 doğuşun tamamı zaten üç dakika içindeydi.")+' <a href="https://www.habous.gov.ma/data/horaires-2026-10.js">10</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-11.js">11</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-12.js">12</a></p><p>'+
  t("We tested the prayer.ma angle and two-minute advance separately and together in our solar engine. The comparison uses the same 15 catalog cities and 25 additional points in October–December and 1–9 January. Against the geometric catalog rule, changing both inputs increased one-minute matches from 3,004 to 3,797 but moved 490 exact matches. We retained the catalog rule. The 25 additional points are research controls.",
  "prayer.ma sitesinin açısını ve iki dakikalık erken doğuş payını ayrı ayrı ve birlikte kendi hesabımızda sınadık. Ekim–aralık ile 1–9 Ocak’ta aynı 15 katalog şehri ve 25 ek nokta kullanıldı. Geometrik katalog kuralına göre iki değişiklik birlikte ±1 dakika eşleşmesini 3.004’ten 3.797’ye çıkardı ancak 490 birebir eşleşmeyi bozdu. Katalog kuralını koruduk. Ek 25 nokta yalnız araştırmada kullanıldı.")+
  '</p><div id="dip66Rows"></div><p><a href="https://prayer.ma/en/methode">prayer.ma</a> · <a href="https://aty.sdsu.edu/explain/atmos_refr/dip.html">SDSU</a> · <a href="calendar/review/dip66.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="khouribga66"><summary>Khouribga · 2026-09-13 – 2026-09-30</summary><p>'+
  t("The indexed ministry table kept GMT+1 after the 20 September return to GMT. Its 72 October clocks match the ministry export for just one of 190 cities after conversion. We kept these checks apart from the 18 September dates. At 804 m the sunrise trial reached 18/18 within one minute, including 13 exact, up from 7/18 within three minutes at the standard setting. The original civil-clock comparison and the eleven affected days are recorded separately. The catalog range stays unchanged.",
  "Bakanlığın dizine alınmış tablosu 20 Eylül’de GMT’ye dönüldükten sonra da GMT+1 kullandı. Dönüşümden sonra ekimdeki 72 saat, Bakanlığın 190 şehri içinde yalnız Khouribga ile eşleşti. Ekim kontrolünü eylüldeki 18 günden ayırdık. Standart hesapta 7/18 doğuş üç dakika içindeydi. 804 m rakım denemesinde 18/18 doğuş bir dakika içinde kaldı ve 13’ü birebir eşleşti. Ham saatlerle yapılan karşılaştırmayı ve etkilenen 11 günü ayrıca kaydettik. Katalog tarih aralığını koruduk.")+
  ' <a href="https://habous.gov.ma/prieres/horaire_hijri_2.php?ville=79">Habous</a> · <a href="https://bdj.mmsp.gov.ma/Front/ar/PrintDocument.aspx?id_doc=10664">2.26.530</a> · <a href="calendar/review/morocco66.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="atlasSeasons"><summary>'+t("Sunrise · four seasons","Doğuş · dört mevsim")+' · ±3 min</summary><p>'+
  t("The secondary archive gives no year. These 14 cities use 2020 solar positions and fixed UTC+1. Using 2020 civil time instead gives 4,536/5,124. The 15-city dated comparison covers October–December 2026 and 1–9 January 2027.","İkincil arşivde yıl belirtilmiyor. 14 şehirde 2020 güneş konumlarını ve sabit UTC+1 kullandık. 2020 yerel saatiyle 5.124 sonucun 4.536’sı uyuyor. 15 şehirlik tarihli karşılaştırma Ekim–Aralık 2026 ile 1–9 Ocak 2027’yi kapsıyor.")+'</p><div id="atlasSeasonsTable"></div><p><a href="https://github.com/kafiln/habous-scraper/tree/f3db4f09144aea378369030983d7caed997877a0">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/morocco47.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="ammanYears"><summary>'+t("Amman · local trial","Amman · yerel deneme")+' · ±3 min</summary><p>'+
  t("Eight indexed 2025 dates and 34 dates in 2026. A 50-minute discrepancy on 3 March 2025 still needs visual verification.","2025’te arama dizininden sekiz, 2026’da 34 gün. 3 Mart 2025’teki 50 dakikalık fark için sayfa görüntüsünü doğrulamak gerekiyor.")+'</p><div id="ammanYearsTable"></div><p><a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/years47.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow137"><summary>'+t("Moscow · January 2020 through January 2027","Moskova · Ocak 2020 – Ocak 2027")+'</summary><p>'+
  t("Across 2,588 days the optional trial reduced 8,008 absolute errors and increased none. All 15,528 times are within three minutes. These figures include dates used to develop the trial and do not represent all of Russia.",
    "2.588 günde isteğe bağlı deneme 8.008 mutlak farkı küçülttü, hiçbirini büyütmedi. 15.528 vaktin tamamı üç dakika içinde. Denemenin geliştirilmesinde kullanılan günler de bu sayılara dahil. Sonuçlar Rusya geneline taşınamaz.")+
  '</p><div id="moscow137Rows"></div><p>'+t("The trial ends on 31 January 2027. Switching to the ordinary point calculation the next day would move Fajr 14 minutes later. No February reference is included.",
    "Deneme 31 Ocak 2027’de bitiyor. Ertesi gün nokta hesabına dönülürse imsak 14 dakika ileri kayar. Şubat için bu çalışmada referans yok.")+
  '</p><a href="calendar/review/moscow137.json">JSON</a><p><a href="https://www.dummo.ru/files/praytime2019.pdf">'+t("Independent 2019 check","Bağımsız 2019 kontrolü")+'</a> · '+
  t("Predictions were saved before reading the calendar. All 2,190 times were within two minutes, but Fajr on 25 April went from one minute early to two minutes late. The trial still starts in 2020.",
    "Tahminler takvim okunmadan kaydedildi. 2.190 vaktin tamamı iki dakika içinde kaldı. Ancak 25 Nisan’da imsak bir dakika erkenden iki dakika geçe kaydı. Deneme hâlâ 2020’de başlıyor.")+
  ' <a href="calendar/review/moscow138.json">2019 JSON</a></p><p><a href="https://www.dummo.ru/files/praytime2018.pdf#page=5">'+t("April 2018","Nisan 2018")+'</a> · '+
  t("The April trial failed to transfer. Only 244 of 365 Fajr and 250 of 365 Isha times in 2018 were within three minutes. A later May 14 switch improved one-minute Fajr matches from 190 to 210 of 212 spring dates in 2019–22 but increased 19 errors in 2018.",
    "Nisan denemesi 2018’e uymadı. 365 günün 244’ünde imsak ve 250’sinde yatsı üç dakika içinde kaldı. Sonradan denenen 14 Mayıs geçişi 2019–22 ilkbaharındaki 212 günde bir dakika içindeki imsak sayısını 190’dan 210’a çıkardı. 2018’de ise 19 farkı büyüttü.")+
  ' <a href="calendar/review/moscow139.json">2018–22 JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow136"><summary>'+t("Moscow · all of 2020 and 2021","Moskova · 2020 ve 2021 yıllarının tamamı")+'</summary><p>'+
  t("The 2021 table showed that extending the spring slopes through July fails. We used the summer two-hour intervals and separate returns to ordinary twilight. We saved that revision before reading the 2020 daily rows. Both annual tables agree with all 360 previously recorded Ramadan times. Added dates are included in each annual total.",
    "2021 tablosunda ilkbahardaki günlük değişimi temmuza kadar uzatmak başarısız oldu. Yazın iki saatlik aralıkları kullandık. Normal alacakaranlık hesabına sabah ve akşam ayrı tarihlerde döndük. Bu değişikliği 2020 günlük satırlarını okumadan kaydettik. İki yıllık tablo önceki 360 Ramazan vaktiyle aynı. Ek tarihler yıl toplamına dahil.")+
  '</p><div id="moscow136Rows"></div><p>'+t("All 4,386 retain-close results are within two minutes. These historical rules apply only to the optional Moscow trial.",
    "Yakın saatleri koruyan denemede 4.386 vaktin tamamı iki dakika içinde. Bu tarihsel kurallar yalnız isteğe bağlı Moskova denemesinde kullanılıyor.")+
  '</p><a href="calendar/review/moscow136.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow135"><summary>'+t("Moscow · all of 2022 and 119 added dates","Moskova · 2022 yılının tamamı ve eklenen 119 gün")+'</summary><p>'+
  t("The regional timetable lists 16° Fajr and 15° Isha outside 27 April–17 August. We extended the spring rule without changing the formula. January–March and 3–31 May add 714 clocks. Of these, 693 match within one minute and all within two. Monthly rows use retain-close. The annual counts include these dates.",
    "Bölge takvimi 27 Nisan–17 Ağustos dışında imsak için 16°, yatsı için 15° veriyor. İlkbahar kuralının kapsamını formülü değiştirmeden genişlettik. Ocak–mart ve 3–31 Mayıs dönemlerindeki 714 vaktin 693’ü bir dakika, tamamı iki dakika içinde. Aylık satırlarda retain-close kullanıldı. Ek günler yıl toplamına dahil.")+
  '</p><div id="moscow135Rows"></div><p>'+t("Two readers confirmed the poster’s Asr times on 28 April and 2 May. We corrected the earlier transcription. Including the June–December posters, all 1,476 overlapping times agree with the annual table.",
    "İki okuyucu afişte 28 Nisan ve 2 Mayıs ikindilerini doğruladı. İlk aktarımdaki iki hatayı düzelttik. Haziran–aralık afişleri dahil ortak 1.476 vakit yıllık tabloyla aynı.")+
  '</p><a href="'+reportData.moscow135.url+'">2022</a> · <a href="https://t.me/DUM_RF/128">DUM RF</a> · <a href="calendar/review/moscow135.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow134"><summary>'+t("Moscow · four complete years and the April gap","Moskova · dört tam yıl ve nisan boşluğu")+'</summary><p>'+
  t("The 2023 regional timetable confirms 30 overlapping Ramadan dates. Its nine newly covered dates are part of the annual row. On 27 April Isha is three minutes early. With retain-close no error increased against the point calculation across 2023–26. These historical comparisons include dates used to develop the formulas.",
    "2023 bölge takvimi daha önce incelenen 30 Ramazan tarihini doğruluyor. Yeni dokuz gün yıllık satıra dahil. 27 Nisan yatsısı üç dakika erken. 2023–26 döneminde retain-close seçeneğinde nokta hesabına göre hiçbir fark artmadı. Tarihsel karşılaştırmaya formüllerin geliştirilmesinde kullanılan günler dahil.")+
  '</p><div id="moscow134Rows"></div><p>'+t("What transfers between years? The first year selects the solar declination rule, the second the summer night share. Applying both 2025 rules to 2026 leaves six Isha times outside three minutes. The first table uses each year’s own rules.",
    "İlk yıl Güneş deklinasyonu hesabını, ikinci yıl yaz gecesi payını seçiyor. 2025’in iki kuralı da 2026’ya uygulandığında altı yatsı üç dakikayı aşıyor. İlk tabloda her yılın kendi kuralları kullanıldı.")+
  '</p><div id="moscow134Rules"></div><p><a href="'+reportData.moscow134Year.url+'#page=5">2023</a> · <a href="#moscowYear">2024</a> · <a href="https://www.dummo.ru/files/praytime2025.pdf">2025</a> · <a href="https://new.dumrf.ru/vremia-molitv">2026</a> · <a href="calendar/review/moscow134-year.json">2023 JSON</a> · <a href="calendar/review/moscow134.json">2024–26 JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscowYear"><summary>'+t("Moscow · all 366 days of 2024","Moskova · 2024 yılının 366 günü")+'</summary><p>'+
  t("The first three rows compare the same 12 DUM RF posters. Monthly links show the source for each retain-close row. All 2,196 trial times were within two minutes. Several months informed model development, so this retrospective result cannot establish future accuracy or replace the 2021 benchmark.",
    "İlk üç satır aynı 12 DUM RF afişini karşılaştırıyor. Aylık retain-close satırlarında kaynak bağlantısı var. Denemede 2.196 vakit iki dakika içinde kaldı. Bazı aylar modeli geliştirirken kullanıldı. Bu tarihsel sonuç gelecek yılların doğruluğunu kanıtlamıyor ve 2021 puanının yerine geçmiyor.")+
  '</p><div id="moscowYearRows"></div><a href="calendar/review/moscow127-year.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow127"><summary>'+t("Moscow · February and March 2023–24","Moskova · Şubat ve Mart 2023–24")+'</summary><p>'+
  t("We saved the spring predictions before reading four DUM RF posters. All 714 times agreed across two readings. The Ramadan calendars already included 30 days. The table counts only 89 new days, including 1–22 March 2023 and 1–10 March 2024.",
    "Dört DUM RF afişini okumadan önce ilkbahar tahminlerini kaydettik. İki okumada 714 vakit aynı çıktı. Ramazan takvimlerinde zaten 30 gün vardı. Tablo yalnız 89 yeni günü sayıyor. Mart ayında 2023 için 1–22, 2024 için 1–10 Mart dahil.")+
  '</p><div id="moscow127Rows"></div><p>'+
  t("With retain-close, all 89 Fajr times matched within one minute and all 534 times within two. The model was unchanged. The regional timetable later filled the April gap. Coverage now runs from January 2020 through January 2027.",
    "retain-close seçeneğinde 89 imsak bir dakika, 534 vaktin tamamı iki dakika içinde kaldı. Formül değişmedi. Bölge takvimiyle nisan boşluğu da kapandı. Ocak 2020’den Ocak 2027 sonuna kadar kesintisiz kapsam var.")+
  '</p><a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2024-02-29">'+t("Try leap day","29 Şubat’ı dene")+'</a> · <a href="calendar/review/moscow127.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow116"><summary>'+t("Moscow · spring 2022–24","Moskova · 2022–24 ilkbaharları")+'</summary><p>'+
  t("The historical option now covers 1 April–2 May 2022, 23 March–21 April 2023 and 11 March–30 April 2024. The 2022 reconstruction combines earlier twilight rules with later sunrise, noon and sunset margins. These same posters helped develop the model. We counted ten overlapping April dates once.",
    "Tarihsel seçenek artık 1 Nisan–2 Mayıs 2022, 23 Mart–21 Nisan 2023 ve 11 Mart–30 Nisan 2024 günlerini kapsıyor. 2022 için eski alacakaranlık kurallarını sonraki doğuş, öğle ve batış paylarıyla birleştirdik. Modeli geliştirirken bu afişleri kullandık. Nisanda örtüşen on tarihi bir kez saydık.")+
  '</p><div id="moscow116Rows"></div><p>'+t("With retain-close, 633 of 678 times match within a minute and all within two. No absolute error increased. The 2021 sample and the Russia default are unchanged.",
    "Yakın saatleri koruyan seçenekte 678 vaktin 633’ü bir dakika, tamamı iki dakika içinde. Hiçbir mutlak hata artmadı. 2021 örneği ve Rusya varsayılanı değişmedi.")+
  ' <a href="https://t.me/DUM_RF/2625">04/2024</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2022-04-27">'+t("Calculate","Hesapla")+'</a> · <a href="calendar/review/moscow116.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow110"><summary>'+t("Moscow · May 2023 and 2024","Moskova · Mayıs 2023 ve 2024")+'</summary><p>'+
  t("Two readings agreed on all 186 times for May 2023. We also replayed the corrected 2024 poster. Starting the Isha transition on day 116 of the year missed 20 evenings by more than three minutes. Using day 118 instead kept all 62 evenings within two minutes.",
    "Mayıs 2023 için iki okuma 186 vaktin tamamında uyuştu. 2024 afişini de düzeltilen aktarım üzerinden tekrar sınadık. Yatsı geçişi yılın 116. gününde başlatıldığında 20 akşam üç dakikayı aştı. 118. günde başlatınca 62 yatsının tamamı iki dakika içinde kaldı.")+
  '</p><div id="moscow110Rows"></div><p>'+t("The optional model is a retrospective fit to Moscow. It preserves point times within one minute of the estimate. No official algorithm or change for other Russian cities follows from these two months.",
    "Bu isteğe bağlı modeli Moskova’nın geçmiş takvimlerinden çıkardık. Nokta hesabı tahmine en fazla bir dakika uzaksa korunur. İki ay kurumun algoritmasını doğrulamaz. Diğer Rusya şehirlerinin hesabı değişmedi.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2023-05-01">'+t("Calculate","Hesapla")+'</a> · <a href="calendar/review/moscow110.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscowSpring"><summary>'+t("Moscow · March–April 2023 · ±3 min","Moskova · Mart–Nisan 2023 · ±3 dk")+'</summary><p>'+
  t("The 2025 and 2026 rules were tested unchanged against 30 days from the Cathedral Mosque. Both missed Fajr in late April. DUM RF describes a gradual transition without specifying the daily rate.",
  "2025 ve 2026 kurallarını değiştirmeden Merkez Camisi’nin 30 günüyle karşılaştırdık. İki kural da nisanın ikinci yarısında bazı imsakları kaçırdı. DUM RF kademeli geçişi açıklıyor ancak günlük değişim miktarını vermiyor.")+
  '</p><p>'+t("In May and June 2023 the combined spring and summer trial raised three-minute matches from 7 to 61 of 61. We chose the combination after viewing those dates. The daily one-minute progression began on 16 April in 2024 and 23 April in 2025. Using either April model in the other year matched only 17 of 30 mornings. We have no confirmed change date.",
    "Mayıs ve Haziran 2023’te ilkbahar ve yaz kurallarını birlikte deneyince üç dakika içindeki eşleşme 7’den 61/61’e çıktı. Birleşimi bu tarihleri gördükten sonra seçtik. Günlük birer dakikalık değişim 2024’te 16 Nisan’da, 2025’te 23 Nisan’da başladı. Her iki nisan modeli de diğer yılda 30 sabahın yalnız 17’sinde eşleşti. Kararın yürürlük tarihini doğrulayamadık.")+
  ' <a href="https://t.me/DUM_RF/1304">DUM RF · 05/2023</a> · <a href="https://t.me/DUM_RF/1401">06/2023</a> · <a href="https://t.me/DUM_RF/3906">04/2025</a> · <a href="calendar/review/moscow58.json">JSON</a></p><div id="moscowSpringTable"></div><p><a href="https://www.mihrab.ru/news/374-raspisanie-molitv">Москва · 2023</a> · <a href="https://new.dumrf.ru/articles/sufatwa/ramadan-o-perexode-na-uslovnoe-vremia-v-raspisaniiax-namazov-dlia-tex-rai774onov-gde-ne-nastupaet-noc-v-letnii774-period">ДУМ РФ</a> · <a href="calendar/review/russia48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscowYears"><summary>'+t("Moscow · year-specific trials","Moskova · yıla özgü denemeler")+' · ±3 min</summary><p>'+
  t("Ramadan only in 2020 and 2021, then two full years. Rules were developed with these dates. The 2021 rule missed all 60 dawns tested in spring 2025 and 2026.","2020 ve 2021’de yalnız Ramazan, 2025 ve 2026’da tam yıl. Kurallar bu tarihlerle geliştirildi. 2021 kuralı sonraki iki yılın ilkbahar örneklerindeki 60 imsakta da eşleşmedi.")+'</p><div id="moscowYearsTable"></div><h4>'+t("Preserving close times","Yakın saatleri koruma")+'</h4><p>'+
  t("The option retain-close keeps the Russia time when the two predictions differ by at most one minute. Across the same 790 dates, 3,186 of 4,740 absolute errors decreased and none increased. All 4,740 were within three minutes and 4,717 within one. This includes 30 of 30 Fajr times within one minute in Ramadan 2021. The original trial displaced 129 exact matches across the four periods. The new option kept them all.",
    "0.7.0 sürümündeki retain-close seçeneği iki tahminin farkı en fazla bir dakikaysa Rusya saatini koruyor. Aynı 790 günde 4.740 mutlak farkın 3.186’sı azaldı, hiçbiri artmadı. 4.740 vaktin tamamı üç dakika, 4.717’si bir dakika içinde kaldı. 2021 Ramazan’ındaki 30 imsağın tamamı bir dakika içindeydi. İlk denemenin dört dönemde değiştirdiği 129 birebir eşleşme korundu.")+
  '</p><h4>'+t("Moscow summers in 2022–24","Moskova’da 2022–24 yazları")+'</h4><p>'+
  t("This comparison covers June and July. The 115-minute intervals and late July dawn transition were checked against July 2023 after choosing the rule. Other months include previously studied dates. In 2023–24 the option kept all exact matches and put 700 of 732 times within one minute. Applying this rule to July 2025 and 2026 made 17 times worse.",
    "Bu karşılaştırma haziran ve temmuz aylarını kapsıyor. 115 dakikalık aralıkları ve temmuz sonundaki imsak geçişini kuralı belirledikten sonra Temmuz 2023 çizelgesiyle sınadık. Diğer aylarda daha önce incelenen tarihler var. 2023–24 döneminde seçenek tüm birebir eşleşmeleri korudu ve 732 vaktin 700’ünü bir dakika içinde verdi. Aynı kural Temmuz 2025 ve 2026’da 17 vakti kötüleştirdi.")+
  '</p><p>'+t("We applied the same rule to June and July 2022 without tuning it. Matches within three minutes rose from 73 to 366 out of 366. All 29 exact point matches survived and 351 times were within one minute. This trial requires an explicit selection. Switching back to standard Fajr after Ramadan 2021 would move it five minutes earlier overnight.",
    "Aynı kuralı değiştirmeden Haziran ve Temmuz 2022’ye uyguladık. Üç dakika içindeki eşleşme 366 vakitte 73’ten 366’ya çıktı. 29 birebir eşleşme korundu ve 351 vakit bir dakika içinde kaldı. Deneme yalnızca kullanıcı seçerse çalışıyor. 2021 Ramazanı biter bitmez standart hesaba dönülseydi imsak bir günde beş dakika erkene gelecekti.")+
  ' DUM RF · <a href="https://t.me/DUM_RF/313">06/2022</a> · <a href="https://t.me/DUM_RF/375">07/2022</a> · <a href="calendar/review/moscow90.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2022-07-31">'+t("Try 31 July 2022","31 Temmuz 2022’yi dene")+'</a>'+
  '</p><div id="moscowSummerTable"></div><h4>'+t("Moscow · August–December 2022","Moskova · Ağustos–Aralık 2022")+'</h4><p>'+
  t("The 2023–24 rule put September dawn 15–20 minutes early. We used August and September to choose a 16° crossing after the July transition. We froze predictions before reading the October–December posters. All 552 validation times were within three minutes. Sunrise on 27 and 31 December was two minutes late. All other times were within a minute.",
    "2023–24 kuralı eylülde imsağı 15–20 dakika erken verdi. Ağustos ve eylül sonuçlarıyla temmuz geçişi sonrası için 16° seçtik. Ekim–aralık afişlerini okumadan önce tahminleri kaydettik. Doğrulamadaki 552 vakit de üç dakika içinde kaldı. 27 ve 31 Aralık’ta güneş doğuşu iki dakika geç çıktı. Diğer vakitler bir dakika içinde kaldı.")+
  '</p><p>'+t("Both trials retain point times within one minute. Only Fajr differs between the models. The posters show a 14-minute jump at New Year. The angles are inferred for Moscow and do not change the Russia preset.",
    "İki deneme de bir dakika içindeki nokta saatlerini koruyor. Modeller arasında yalnız imsak değişiyor. Afişlerde yılbaşında imsak 14 dakika erkene geliyor. Açılar Moskova için çıkarım. Rusya yöntemi değişmedi.")+
  '</p><div id="moscow101Rows"></div><p>DUM RF · <a href="https://t.me/DUM_RF/424">08/2022</a> · <a href="https://t.me/DUM_RF/479">09/2022</a> · <a href="https://t.me/DUM_RF/583">10/2022</a> · <a href="https://t.me/DUM_RF/627">11/2022</a> · <a href="https://t.me/DUM_RF/759">12/2022</a> · <a href="https://t.me/DUM_RF/880">01/2023</a> · <a href="calendar/review/moscow101.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2022-12-31">'+t("Try 31 December 2022","31 Aralık 2022’yi dene")+'</a></p><p>'+
  t("Solving for the moving Sun at sunrise and sunset with JPL DE421 raised one-minute matches from 700 to 723 but lost 47 exact matches. We kept the original model.",
    "JPL DE421 ile doğuş ve batış anındaki Güneş konumunu kullanmak bir dakika içindeki eşleşmeleri 700’den 723’e çıkardı ancak 47 birebir eşleşmeyi bozdu. İlk modeli koruduk.")+
  ' <a href="calendar/review/moscow-motion61.json">'+t("32 differences","32 fark")+'</a></p><p>DUM RF · <a href="https://t.me/DUM_RF/1401">06/2023</a> · <a href="https://t.me/DUM_RF/1514">07/2023</a> · <a href="https://t.me/DUM_RF/2918">06/2024</a> · <a href="https://t.me/DUM_RF/3030">07/2024</a> · <a href="calendar/review/moscow61.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2023-07-28">'+t("Try 28 July 2023","28 Temmuz 2023’ü dene")+'</a></p><p>'+
  ' <a href="https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf">2021</a> · <a href="https://t.me/DUM_RF/128">2022</a> · <a href="https://www.dummo.ru/files/praytime2025.pdf">2025</a> · <a href="https://new.dumrf.ru/vremia-molitv">2026</a> · <a href="calendar/review/moscow59.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2021-05-01">'+t("Try 1 May 2021","1 Mayıs 2021’i dene")+'</a></p><p><a href="https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/years47.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="londonYears"><summary>'+t("London · M25 trial","Londra · M25 denemesi")+' · ±3 min</summary><p>'+
  t("The London trial matches the unified timetable. The separate Southall August 2027 page has 12 invalid congregation times. The trial matched none of its 31 Fajr starts within three minutes.","Londra denemesi ortak takvimle uyumlu. Southall’ın ayrı Ağustos 2027 sayfasında 12 geçersiz cemaat saati var. Deneme 31 imsak başlangıcının hiçbirinde üç dakika içinde kalmadı.")+'</p><div id="londonYearsTable"></div><p><a href="https://londonsalahtimes.com/downloads/">'+t("Source","Kaynak")+'</a> · <a href="calendar/review/years47.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="france"><details id="franceMosques"><summary>'+t("Two mosques that specify 12°","12° kullandığını açıklayan iki cami")+'</summary><p>'+
  t("Saint-Geniès lists Isha 80 minutes after Maghrib. Cachan lists 19:15 in winter and a 90-minute interval in June. Applying its winter time in June would put Isha before Maghrib every day. These local fits cannot establish a national rule.",
    "Saint-Geniès’de yatsı akşamdan 80 dakika sonra. Cachan’da kışın 19.15’te, haziranda ise akşamdan 90 dakika sonra. Kış saatini hazirana taşımak her gün yatsıyı akşamdan önceye getiriyor. Bu yerel tercihler ülke genelinde kural kabul edilemez.")+
  '</p><div id="franceMosquesTable"></div><p><a href="'+reportData.france48.source.saint.notice+'">Saint-Geniès</a> · <a href="'+reportData.france48.source.cachan.notice+'">Cachan</a> · <a href="calendar/review/france48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="kemenag"><details id="indonesiaCities"><summary>'+t("Ramadan in two other cities · ±1 min","İki farklı şehirde Ramazan · ±1 dk")+'</summary><p>'+
  t("All 714 times were within one minute at the catalog coordinates. We used indexed copies of the provincial ministry PDFs for Semarang and a Bawaslu PDF crediting Kemenag for Bandar Lampung. These dates cover Ramadan only.",
    "Katalog koordinatlarında 714 vaktin tamamı bir dakika içinde kaldı. Semarang için bakanlığın il birimine ait PDF’lerin indekslenen kopyalarını, Bandar Lampung için Kemenag’ı kaynak gösteren Bawaslu PDF’sini kullandık. Tarihler yalnızca Ramazan aylarını kapsıyor.")+
  '</p><div id="indonesiaCitiesTable"></div><p>'+reportData.indonesia48.rows.map(r=>'<a href="'+r.url+'">'+r.city.split(" ·")[0]+' '+r.start.slice(0,4)+'</a>').join(" · ")+' · <a href="calendar/review/indonesia48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="munich62"><summary>'+t("Munich · Al-Ummah calendar, 25 months","Münih · Al-Ummah takvimi, 25 ay")+'</summary><p>'+
  t("The mosque specifies MWL 18°/17°. At Munich point 3MXLP the timetable matches Hanafi Asr, a one-seventh night limit and margins of three minutes at noon and two at sunset. We inferred these choices from the times. The mosque has not confirmed them.",
    "Cami MWL 18°/17° açılarını açıklıyor. Münih 3MXLP noktasında takvim Hanefî ikindi, gecenin yedide biri sınırı, öğlede üç ve akşamda iki dakika payla uyuşuyor. Bu seçimleri saatlerden çıkardık. Cami bunları teyit etmedi.")+
  '</p><div id="munich62Table"></div><p>'+t("We fixed the trial before checking the 2028 projection. All 2,196 times that year matched within one minute. One formerly exact Isha moved a minute earlier on 17 September. This is a separate local check and leaves the Southall sample unchanged.",
    "2028 projeksiyonunu sınamadan önce deneme kurallarını sabitledik. O yıl 2.196 vaktin tamamı bir dakika içindeydi. 17 Eylül’de önceden birebir eşleşen yatsı bir dakika erkene kaydı. Bu yerel karşılaştırmayı Southall örnekleminden ayrı tuttuk.")+
  ' <a href="https://moschee-al-ummah.de/gebetszeiten">Al-Ummah</a> · <a href="calendar/review/mwl62.json">JSON</a> · <a href="'+urlFor("calculator.html")+'&amp;munichTrial=1&amp;madhab=hanafi&amp;date=2028-06-21">'+t("Try Hanafi Asr","Hanefî ikindiyi dene")+'</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="londonOffice"><summary>'+t("London · two full calendars in 2026","Londra · 2026’da iki tam yıllık takvim")+'</summary><p>'+
  t("The London trial clears 99% at ±3 minutes for each prayer at the MWL office. It falls short in Southall. The office and East London Mosque agree exactly on 2,179 of 2,190 clocks. Since the trial used the mosque calendar, we cannot count the office as an independent validation.",
    "Londra denemesi MWL ofisinde her vakitte ±3 dakikada %99’u geçiyor. Southall’da hedefin altında kalıyor. Ofis ile East London Mosque’un 2.190 saatinden 2.179’u birebir aynı. Denemeyi geliştirirken cami takvimini kullandığımız için ofisi bağımsız doğrulama saymadık.")+
  '</p><p>'+t("All six Southall times match East London Mosque on 350 days. On ten other days they match an earlier date. Five May rows repeat all eleven time fields. Repetition alone does not establish an error. All 365 days count. Switching to central London reduces Asr matches within three minutes from 358 to 357.",
    "Southall’da 350 günün altı vakti East London Mosque ile aynı. On gün daha önceki bir tarihle eşleşiyor. Mayısta beş satırın 11 saat alanı aynı. Tekrar tek başına hata kanıtı olmadığı için 365 günü de saydık. Londra merkezine geçince üç dakika içinde kalan ikindi sayısı 358’den 357’ye düşüyor.")+
  ' <a href="calendar/review/london60.json">'+t("Repeated dates","Tekrarlanan tarihler")+'</a> · <a href="calendar/review/asr60.json">'+t("Asr geometry","İkindi geometrisi")+'</a> · <a href="'+urlFor("calculator.html")+'&amp;londonTrial=1&amp;date=2026-12-01">'+t("Try the M25 timetable","M25 takvimini dene")+'</a>'+
  '</p><div id="londonOfficeTable"></div><p><a href="https://www.mwllo.org.uk/prayer-times-2/">MWL London</a> · <a href="https://www.darussalamcentre.org/prayer-times">Southall</a> · <a href="https://www.eastlondonmosque.org.uk/prayer-times">East London Mosque</a> · <a href="https://londonsalahtimes.com/technical/">LUPT</a> · <a href="calendar/review/london51.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="mwlHistory"><summary>'+t("MWL · eight European calendars from 2010","MWL · 2010’dan sekiz Avrupa takvimi")+'</summary><p>'+
  t("We compared printed clock times across 123 cities. The historical trial uses 18° for both twilights and moves five minutes a day towards a share of the night when twilight becomes irregular. We froze it before testing Belgium and France. Isha falls below 99% at ±3 minutes in the first five samples. In Denmark, Ireland and the Netherlands all six events reach 99% per country, but the trial loses two Isha matches in Aalborg and one Fajr match each in Dublin and Zaanstad. Losses count previous matches outside the selected tolerance after the change.",
    "123 şehirde basılı saatleri karşılaştırdık. Tarihsel deneme iki alacakaranlıkta da 18° kullanıyor. Geçiş düzensizleşince gecenin bir oranıyla belirlenen saate doğru günde beş dakika ilerliyor. Belçika ve Fransa’yı sınamadan önce modeli sabitledik. İlk beş örneklemde yatsı ±3 dakikada %99’un altında. Danimarka, İrlanda ve Hollanda’da altı vakit de ülke başına %99’a ulaştı. Ancak deneme Aalborg’da iki yatsı, Dublin ve Zaanstad’da birer imsak eşleşmesini kaybetti. Kayıplar, denemeyle seçili toleransın dışına çıkan eski eşleşmeleri gösterir.")+
  '</p><div id="mwlHistoryTable"></div><p>'+
  t("The three additional volumes cover 35 matched cities and 12,775 dates across them. We could not match 14 other cities to a unique catalog entry. A one-kilometre change moved 76 of the 101 missed twilight times by over three minutes in at least one direction. We kept the original points.",
    "Üç ek ciltte eşleşen 35 şehirde 12.775 konum-günü var. Diğer 14 şehir için tek bir katalog kaydı belirleyemedik. Bir kilometrelik kaydırmada uyuşmayan 101 alacakaranlık vaktinin 76’sı en az bir yönde üç dakikadan fazla değişti. Özgün noktaları koruduk.")+
  ' <a href="calendar/review/mwl114.json">DK / IE / NL JSON</a> · <a href="https://www.opentopodata.org/datasets/srtm/">SRTM</a></p><p>'+
  t("Blank cells are excluded per prayer. FI includes Mariehamn. Six French cities south of 45°N were outside the trial. A clock match after midnight does not establish the correct notification date. These older schedules cannot establish current MWL policy. In the first five samples, moving each test point about 1 km in four directions changed 753 of 1,112 missed twilight readings by over three minutes in at least one direction. This does not identify the original coordinates.",
    "Boş hücreleri her vakitte ayrı tuttuk. FI grubuna Mariehamn dahil. 45° kuzey enleminin güneyindeki altı Fransız şehri denemenin dışında kaldı. Gece yarısından sonraki saat uyumu bildirim tarihini doğrulamaz. Bu eski çizelgelerden MWL’nin bugünkü kuralını çıkaramayız. İlk beş örneklemde her noktayı dört yönde yaklaşık 1 km kaydırınca uyumsuz 1.112 imsak ve yatsının 753’ünde en az bir yönde üç dakikadan büyük değişim gördük. Bu bulgu takvimde kullanılan koordinatları belirlemiyor.")+
  '</p><h3>'+t("When does the five-minute transition begin?","Beş dakikalık geçiş ne zaman başlıyor?")+'</h3><p>'+
  t("For the same 123 cities we tested the ten-minute threshold using two calculations of the −18° crossings. Gains and losses compare each row with the historical model that rounds each clock first. The last column compares against standard MWL. Missing cells stay outside the counts.",
    "Aynı 123 şehirde −18° geçişlerini iki ayrı hesapla bulup on dakika eşiğini sınadık. Kazanç ve kayıp sütunlarında her satırı önce saatleri yuvarlayan tarihsel modelle karşılaştırdık. Son sütunun referansı standart MWL hesabı. Boş hücreleri saymadık.")+
  '</p><div id="mwl115Rows"></div><p>'+
  t("Rounding the daily difference fixed two Isha times in Aalborg and one Fajr in Zaanstad at ±3 minutes. Dublin still missed by 15 minutes. Across all eight volumes this change gained 293 matches but lost 549. We kept both the original reconstruction and standard MWL unchanged.",
    "Günlük farkı yuvarlayınca ±3 dakikada Aalborg’da iki yatsı ve Zaanstad’da bir imsak düzeldi. Dublin’de 15 dakika fark kaldı. Sekiz ciltte 293 eşleşme kazanılırken 549 eşleşme kaybedildi. Tarihsel modeli ve standart MWL hesabını koruduk.")+
  ' <a href="calendar/review/mwl115.json">JSON</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a></p><p><a href="https://astronomycenter.net/latitude.html?l=ar">IAC</a> · <a href="https://ar.themwl.org/index.php/node/48">MWL</a> · '+
  ["UK","Germany","Finland","Belgium","France","Denmark","Ireland","Netherlands"].map((file,i)=>'<a href="https://astronomycenter.net/'+file+'.pdf">'+["GB","DE","FI","BE","FR","DK","IE","NL"][i]+' PDF</a>').join(" · ")+'</p><p>'+
  ["mwl","belgium","france"].map((file,i)=>'<a href="calendar/review/'+file+'51.json">'+["GB / DE / FI","BE","FR"][i]+' JSON</a>').join(" · ")+' · <a href="calendar/review/mwl52.json">1 km JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow2024"><summary>'+t("Moscow · 113 days in 2024 · ±3 min","Moskova · 2024’te 113 gün · ±3 dk")+'</summary><p>'+
  t("We tested two later rules on March through May and July, counting overlapping dates once. Both preserve Asr within three minutes but lose 21 previous Fajr matches.",
    "İki sonraki yılın kurallarını mart, nisan, mayıs ve temmuzda sınadık. Çakışan tarihleri bir kez saydık. İki kural da ikindiyi üç dakika içinde tutarken önceki 21 imsak eşleşmesini kaybediyor.")+
  '</p><div id="moscow2024Table"></div><p>'+[2535,2625,2800,3030].map((id,i)=>'<a href="https://t.me/DUM_RF/'+id+'">DUM RF · '+["03","04","05","07"][i]+'</a>').join(" · ")+' · <a href="calendar/review/russia51.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="london143"><summary>'+t("London · a full year in 2023","Londra · 2023 yılının tamamı")+'</summary><p>'+
  t("The 2026 twilight model was unchanged. All 2,555 entries in the archived East London Mosque calendar were within two minutes. Seven Fajr and seven Isha estimates were two minutes early. We checked 64 overlapping fasting times on the mosque’s own page. This is a local M25 trial, separate from Southall.",
    "2026 alacakaranlık modelini değiştirmedik. East London Mosque takviminin arşiv kopyasındaki 2.555 vaktin tamamı iki dakika içinde. Yedi imsak ve yedi yatsı tahmini iki dakika erken. Caminin kendi sayfasında aynı günlere ait 64 imsak ve iftar saatini doğruladık. Bu yerel M25 denemesi Southall puanından ayrı.")+
  '</p><div id="london143Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;londonTrial=1&amp;date=2023-03-26">'+t("Try the clock change","Saat geçişini dene")+'</a> · <a href="https://oin.storage.googleapis.com/upload/www.orphansinneed.org.uk/other/elm_prayer_timetable_2023.pdf">ELM 2023 PDF</a> · <a href="https://www.eastlondonmosque.org.uk/news/ramadan-timetable-2023">ELM Ramadan</a> · <a href="calendar/review/london143.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="london82"><summary>'+t("London · a leap year before calibration","Londra · modelin kurulduğu yıldan önceki artık yıl")+'</summary><p>'+
  t("We tested the 2026 seasonal intervals on all 366 dates in a mirrored copy of East London Mosque’s 2024 calendar. Both calculations use Charing Cross. We compared the two Asr columns separately and excluded congregation times.",
    "2026 mevsimsel sürelerini East London Mosque’un başka bir sitede arşivlenen 2024 takvimindeki 366 günde sınadık. İki hesapta da Charing Cross noktasını kullandık. İki ikindi sütununu ayrı değerlendirdik ve cemaat saatlerini dışarıda bıraktık.")+
  '</p><div id="london82Rows"></div><p>'+t("Five of 2,562 entries differed by two minutes. All seven columns were within one minute on leap day and both clock changes. The mosque’s Ramadan page confirmed 64 overlapping fasting times. This local trial does not change the generic MWL score.",
    "2.562 değerin beşi iki dakika farklıydı. 29 Şubat ve iki saat değişimi gününde yedi sütunun tamamı bir dakika içindeydi. Caminin Ramazan sayfasıyla örtüşen 64 sahur bitişi ve iftar saati aynıydı. Yerel deneme genel MWL puanını değiştirmiyor.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;londonTrial=1&amp;date=2024-02-29">'+t("Try leap day","29 Şubat’ı dene")+'</a> · <a href="https://storage.googleapis.com/wp-static/wp-orphansinneed/2024/09/cc89bb3e-elmprayertimetable2024.pdf">ELM 2024 PDF</a> · <a href="https://www.eastlondonmosque.org.uk/News/ramadan-timetable-2024">ELM Ramadan</a> · <a href="calendar/review/london82.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="london2025"><summary>'+t("London · testing the local rule on 2025","Londra · yerel kuralın 2025 sınaması")+'</summary><p>'+
  t("We applied the 2026 rule without fitting it to 2025. All 365 days matched within two minutes, including both Asr choices. Four dawns and five night prayers were two minutes early. We extended the optional M25 trial to 2025. This does not change the general MWL calculation.",
    "2026 kuralını 2025’e uyarlama yapmadan uyguladık. Her iki ikindi seçeneği dahil 365 günün tamamı iki dakika içinde kaldı. Dört imsak ve beş yatsı iki dakika erkendi. İsteğe bağlı M25 denemesine 2025’i ekledik. Genel MWL hesabı değişmedi.")+
  '</p><div id="london2025Table"></div><p>'+
  t("The London office repeats 31 dates with one Asr column. It adds no new dates. Somers Town credits the London Unified Prayer Timetable.",
    "Londra ofisi aynı 31 günü tek ikindi sütunuyla yayımlıyor. Bu günleri ikinci kez saymadık. Somers Town, kaynak olarak Londra ortak takvimini gösteriyor.")+
  '</p><p><a href="https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf">Somers Town</a> · <a href="https://www.mwllo.org.uk/wp-content/uploads/Ramadan-2025-Updated-1.pdf">MWL London</a> · <a href="calendar/review/london54.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow2022"><summary>'+t("Moscow · 1 April to 2 May 2022 · ±3 min","Moskova · 1 Nisan–2 Mayıs 2022 · ±3 dk")+'</summary><p>'+
  t("The 2020–21 rule explains all 32 dawns but misses every sunrise, Dhuhr and Maghrib. The 2025 and 2026 rules show the reverse pattern. Starting the transition on day 107, as tested on 2023 and 2024, matched just nine dawns. The 2022 annual review covers the additional dates.",
    "2020–21 kuralı 32 imsağın tamamını karşılıyor ama hiçbir doğuş, öğle ve akşamı tutturamıyor. 2025 ve 2026 kurallarında durum tersine dönüyor. Geçişi 2023 ve 2024’te sınadığımız gibi yılın 107. gününde başlatınca yalnız dokuz imsak eşleşti. Ek tarihler 2022 yıllık incelemesinde yer alıyor.")+
  '</p><div id="moscow2022Table"></div><p><a href="https://t.me/DUM_RF/128">DUM RF</a> · <a href="calendar/review/moscow54.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="ammanEditions"><summary>'+t("Amman · 1982 ministry calendar and March 2025","Amman · Bakanlığın 1982 takvimi ve Mart 2025")+'</summary><p>'+
  t("The 1982 book gives one reference point (32° N, 36° E). We checked the 1st and 15th of each month at UTC+2. The first two rows use the Jordan preset at the city and printed points. The solar model uses 18° for both twilights and no extra minutes at sunset. The recent local trial misses every historical sunrise and sunset at ±3 minutes.",
    "1982 kitabı tek nokta veriyor (32° K, 36° D). Her ayın 1 ve 15’ini UTC+2 ile kontrol ettik. İlk iki satırda Ürdün yöntemiyle şehir ve kitap noktalarını karşılaştırdık. Güneş modelinde iki alacakaranlık 18°, batışta ek süre yok. Güncel yerel deneme geçmişteki doğuş ve batışların tamamında ±3 dakikanın dışında kalıyor.")+
  '</p><p>'+t("The local sunrise trial agrees within three minutes with 31 of 31 indexed ministry rows in January 2025 and 27 of 30 in January 2026. Three repeated entries remain in the score. We could not verify the date of a fourth row. In a separate astronomical check the preset matches 30 of 30 sunrises within one minute and the trial matches none.",
    "Yerel doğuş denemesi bakanlık takviminin dizininde Ocak 2025’te 31 günün 31’inde, Ocak 2026’da 30 günün 27’sinde üç dakika içinde. Üç tekrar puanda kaldı. Başka bir satırın tarihi doğrulanamadı. Ayrı astronomik kontrolde bir dakika içinde varsayılan 30 doğuşun tamamını, deneme hiçbirini karşılamadı.")+
  ' <a href="https://www.timeanddate.com/sun/jordan/amman?month=1&amp;year=2026">Timeanddate</a> · <a href="calendar/review/jordan60.json">JSON</a>'+
  '</p><p>'+t("During Ramadan 2026 the university printed sunrise one or two minutes later than the ministry on all 27 shared dates. Using geometric horizon dip at 752 m recovers all 27 within one minute for the university but only five for the ministry.",
    "2026 Ramazan’ında üniversite ortak 27 günün tamamında doğuşu bakanlıktan bir veya iki dakika geç veriyor. 752 metrede geometrik ufuk alçalmasıyla üniversite için 27, bakanlık için yalnız beş gün bir dakika içinde kaldı.")+
  ' <a href="https://www.aau.edu.jo/sites/default/files/inline-images/ramadan%202026%20%D8%A7%D9%85%D8%B3%D8%A7%D9%83%D9%8A%D8%A9%20A4.png">AAU</a> · <a href="https://www.alathanalshareef.com/home/">الأذان الشريف</a> · <a href="calendar/review/amman62.json">JSON</a>'+
  '</p><div id="ammanEditionsTable"></div><p>'+
  t("The local trial matches all 180 times on Husna Radio within one minute. On 3 March 2025 the radio lists sunrise at 06:55, the indexed ministry text at 06:05. We could not verify the printed ministry page. The radio does not replace the ministry in the main score.",
    "Yerel deneme Husna Radyosu’nun 180 vaktinin tamamını bir dakika içinde karşılıyor. 3 Mart 2025 doğuşu radyoda 06.55, Bakanlığın dizin metninde 06.05. Bakanlığın basılı sayfasını doğrulayamadık. Ana puanda Bakanlık kaydını koruduk.")+
  '</p><p><a href="https://astronomycenter.net/pdf/jordan.pdf#page=52">1982 PDF</a> · <a href="'+reportData.amman53.source+'">Husna</a> · <a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=144">2025 PDF</a> · <a href="calendar/review/jordan53.json">1982 JSON</a> · <a href="calendar/review/amman53.json">2025 JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscowMay"><summary>'+t("Moscow · May 2024 and 2025 · exact matches","Moskova · Mayıs 2024 ve 2025 · birebir uyum")+'</summary><p>'+
  t("The Chekhov HTML table matches the 2024 poster. The 2025 poster matches the regional calendar. These rows compare publications only. We corrected the 24 May 2024 Dhuhr transcription from 12:32 to 12:33 after reading the poster again.",
    "Çehov’daki HTML tablosu 2024 afişiyle, 2025 afişi bölge takvimiyle aynı. Bu satırlar yalnız yayınları karşılaştırıyor. Afişi tekrar okuyup 24 Mayıs 2024 öğle kaydını 12.32’den 12.33’e düzelttik.")+
  '</p><div id="moscowMayTable"></div><p><a href="https://imanchehov.ru/maj/">Чехов</a> · <a href="https://t.me/DUM_RF/2800">2024</a> · <a href="https://t.me/DUM_RF/4046">2025</a> · <a href="https://www.dummo.ru/files/praytime2025.pdf#page=5">DUM MO</a> · <a href="calendar/review/moscow53.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="ammanIftaa"><summary>'+t("Amman · 13–16 May 2026","Amman · 13–16 Mayıs 2026")+'</summary><p>'+
  t("The two indexed publications agree exactly on 20 of 24 readings. The trial is within one minute of Iftaa on all 24. We kept the four disputed ministry readings until we can verify the printed pages. These dates were already counted.",
    "İki kurumun dizine alınmış kayıtlarında 24 vaktin 20’si aynı. Deneme 24 vakitte de İftâ’ya bir dakika içinde uyuyor. Basılı sayfaları doğrulayana kadar Bakanlığın farklı dört kaydını koruduk. Bu günler örneklemde zaten vardı.")+
  '</p><div id="ammanIftaaTable"></div><p><a href="https://www.aliftaa.jo/">Iftaa</a> · <a href="https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf">Awqaf 2026</a> · <a href="calendar/review/jordan51.json">JSON</a> · <a href="calendar/review/jordan52.json">2025–26 JSON</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="minhajLondon"><summary>'+t("Southall · MWL and the local mosque","Southall · MWL ve yerel cami")+'</summary><p>'+
  t("On 30 December 2026 we used the same coordinates for both calculations. A negative difference means the first clock was earlier. Seven points were within one minute of Minhaj for every event. In Makkah, Isha was 16 minutes earlier. One day cannot validate an annual rule.",
    "30 Aralık 2026’da aynı koordinatlarla hesapladık. Eksi değer ilk saatin daha erken olduğunu gösterir. Yedi noktada her vakit Minhaj’a bir dakika içinde uydu. Mekke’de yatsı 16 dakika erken çıktı. Tek gün yıllık bir kuralı doğrulamaya yetmez.")+
  '</p><div id="minhajLondonTable"></div><h4>'+t("Southall twilight intervals","Southall’da alacakaranlık süreleri")+'</h4><p>'+
  t("All 62 December intervals match the 2025 Somers Town London timetable. Combining these intervals with independent Charing Cross crossings and London margins reproduced 155 of 155 times within a minute in December 2026. The check excludes Asr and reuses the same 31 dates. The mosque’s policy remains unconfirmed.",
    "Aralık ayındaki 62 aralığın tamamı Somers Town’ın 2025 Londra takvimiyle aynı. Bu süreler, Charing Cross için bağımsız Güneş hesabı ve Londra paylarıyla Aralık 2026’da 155 vaktin tamamı bir dakika içinde kaldı. Bu kontrol ikindiyi kapsamıyor ve aynı 31 günü kullanıyor. Caminin hangi kuralı uyguladığı henüz doğrulanmadı.")+
  ' <a href="https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf">Somers Town</a> · <a href="https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained">East London Mosque</a> · <a href="calendar/review/southall59.json">JSON</a></p><p><a href="https://www.themwl.org/ar/jdwl-awqat-alslat">MWL</a> · <a href="https://portal.themwl.org/ar/applications">Minhaj</a> · <a href="https://ar.themwl.org/index.php/node/48">MWL 2012</a> · <a href="https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=7">مكة</a> · <a href="calendar/review/minhaj48.json">Minhaj JSON</a> · <a href="calendar/review/mwl48.json">JSON</a></p>'+
  '<h4>'+t("Does MWL agree outside Southall?","MWL başka yerlerde nasıl sonuç veriyor?")+'</h4><p>'+
  t("Minhaj on 30 December 2026 and 1 January 2027 matched MWL within one minute at seven points, including Southall. In Makkah MWL gave Isha 16 and 15 minutes earlier. Umm al-Qura matched all six events exactly on both dates. Two winter dates cannot establish annual agreement or the portal’s settings.",
    "30 Aralık 2026 ve 1 Ocak 2027’de Southall dahil yedi noktada MWL ile Minhaj arasındaki fark en fazla bir dakikaydı. Mekke’de MWL yatsıyı sırasıyla 16 ve 15 dakika erken verdi. Ümmü’l-Kurâ iki günde de altı vakti tam karşıladı. İki kış günü yıllık uyumu veya portalın ayarlarını kanıtlamaz.")+
  '</p><div id="mwl95Rows"></div><p>'+
  t("Vista, California · 18 February to 19 March 2026. A mosque calendar labelled MWL matched standard Asr and the other five events within one minute throughout, including the clock change. The calculation point is an address estimate. These separate checks do not replace the Southall score.",
    "Vista, Kaliforniya · 18 Şubat–19 Mart 2026. MWL yazan cami takviminde standart ikindi ve diğer beş vakit, saat değişimi dahil her gün bir dakika içinde kaldı. Hesap noktası cami adresinden alınan yaklaşık konumdur. Bu ayrı kontroller Southall puanını değiştirmiyor.")+
  ' <a href="https://www.masjidalittehad.com/uploads/1/4/2/8/142882997/2026ramadancalendarfinal.pdf#page=1">Al-Ittehad PDF</a> · <a href="https://www.masjidalittehad.com/contact-us.html">'+t("Address","Adres")+'</a> · <a href="https://pray.zone/vista/mosques/masjid-al-ittehad">'+t("Coordinates","Koordinatlar")+'</a> · <a href="calendar/review/mwl95.json">JSON</a></p>'+
  '<h4>'+t("Conejo Valley · Why does Asr differ?","Conejo Valley · İkindi neden farklı?")+'</h4><p>'+
  t("The 11 March–9 April 2024 calendar specifies MWL angles of 18° and 17°. We used prayer starts and sunrise, excluding the earlier pre-dawn cutoff and congregation times. The three rows compare the same 30 days.",
    "11 Mart–9 Nisan 2024 takvimi MWL açılarını 18° ve 17° olarak belirtiyor. Namaz başlangıçlarını ve güneş doğuşunu aldık. Beş dakika önceki sahur sınırını ve cemaat saatlerini dışarıda bıraktık. Üç satır aynı 30 günü karşılaştırıyor.")+
  '</p><div id="mwl96Rows"></div><p>'+
  t("Standard Asr was 52–60 minutes early both at the estimated mosque location and at the Thousand Oaks catalog point. With the Hanafi shadow factor the gap at the mosque was at most one minute, while in Vista it exceeded three minutes every day. The calendar does not specify the shadow factor. We keep the user’s selection.",
    "Standart ikindi hem tahmini cami konumunda hem Thousand Oaks katalog noktasında 52–60 dakika erken çıktı. Hanefi gölge katsayısıyla camide fark en fazla bir dakikaydı. Vista’da aynı seçenek her gün üç dakikayı aştı. Takvim gölge katsayısını açıklamıyor. Kullanıcının seçimini koruyoruz.")+
  ' <a href="https://img1.wsimg.com/blobby/go/7944d3a7-e2c4-4cea-89b6-6f8c14ed9116/downloads/ICCV%20Ramadan%20Calender%202024%20-%201445%20AH.pdf?ver=1725223278079#page=1">ICCV PDF</a> · <a href="https://iccv.org/customcontact">'+t("Address","Adres")+'</a> · <a href="https://mapcarta.com/W1328293431">'+t("Coordinates","Koordinatlar")+'</a> · <a href="calendar/review/mwl96.json">JSON</a></p>'+
  '<h4>'+t("Madrid Islamic Center · separate local calendar · ±3 min","Madrid İslam Merkezi · ayrı yerel takvim · ±3 dk")+'</h4><div id="madridMonthsTable"></div><p>'+reportData.mwl48.madrid.map(r=>'<a href="'+r.source+'">2026-'+String(r.month).padStart(2,"0")+'</a>').join(" · ")+'</p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="gafsa122"><summary>'+t("Gafsa · local GPS in Oued Ailou","Kafsa · Oued Ailou’da yerel GPS")+'</summary><p>'+
  t("For 2025–27 version 0.7.0 can apply the 314 m horizon estimate at the supplied point with the local profile. INM has not confirmed the formula. The 855 cell centres repeat the same 32 dates to test sensitivity. They add no independent calendar days.",
    "0.7.0 sürümünde 2025–27 için yerel profil, verilen noktada 314 m ufuk tahminini kullanabilir. INM formülü doğrulamadı. 855 hücre merkezinde aynı 32 günü tekrar sınadık. Bu kontrol bağımsız takvim günü sayısını artırmıyor.")+
  '</p><div id="gafsa122Rows"></div><p><a href="https://data.humdata.org/dataset/cod-ab-tun">INS / OCHA</a> · <a href="https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154">SAT</a> · <a href="https://www.meteo.tn/ar/heures-prieres">INM</a> · <a href="calendar/review/gafsa122.json">JSON</a> · <a href="calendar/review/gafsa122-sweep.json">SRTM</a></p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="gafsa103"><summary>'+t("Gafsa · does elevation explain five Ramadan timetables?","Kafsa · rakım beş Ramazan takvimini açıklıyor mu?")+'</summary><p>'+
  t("The 314 m model matched all 90 iftar times from 2022–24 exactly at the INM point. At catalog point 26TG9, 89 were exact and one was a minute away. Both points use the same tables. The last two years repeat the earlier check.",
    "314 m modeli 2022–24 dönemindeki 90 iftarın hepsini INM noktasında birebir verdi. Katalog noktası 26TG9’da 89’u birebir, biri bir dakika farklıydı. İki noktada aynı çizelgeleri kullandık. Son iki yıl önceki kontrolü tekrarlıyor.")+
  '</p><div id="gafsa103Rows"></div><p>'+
  t("We checked the indexed text of each sheet against the printed dates. The reminder is compared with calculated Fajr minus ten minutes. The sheets cannot verify Fajr or Isha directly. DE421 gave results within one minute at both points. This historical comparison does not extend the catalog rule to 2022–24.",
    "Çizelgelerin dizin metnindeki tarihleri kontrol ettik. Hatırlatmayı hesaplanan sabahtan on dakika çıkararak karşılaştırdık. Çizelgeler sabahı veya yatsıyı doğrudan doğrulamıyor. DE421 sonuçları iki noktada da bir dakika içinde kaldı. Katalog kuralını 2022–24 dönemine genişletmedik.")+
  ' <a href="https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154">SAT</a> · <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="calendar/review/gafsa103.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="inm89"><summary>'+t("Ramadan · six INM sheets and two catalog points","Ramazan · altı INM çizelgesi ve iki katalog noktası")+'</summary><p>'+
  t("The station trial matches all 180 printed iftar times within a minute. Five dates also appear in previous checks. The fasting reminder is separate from Fajr. We could not verify the reminder hour in the extracted Bizerte 2026 table.",
    "İstasyon denemesi basılı 180 iftarın tümüne bir dakika içinde uydu. Beş tarih önceki kontrollerde de var. İmsak hatırlatması sabah vaktinden ayrı. Bizerte 2026 tablosundan okunan hatırlatmanın saat hanesini doğrulayamadık.")+
  '</p><div id="inm89Rows"></div><p>'+t("At the two catalog points below, the local rule adjusts Maghrib alone in 2025–26. This comparison combines the daily and Ramadan schedules, counting each date once per city. The assumed heights of 68 m and 3 m are model inputs. INM has not confirmed the formula.",
    "Aşağıdaki iki katalog noktasında yerel kural 2025–26 döneminde yalnız akşamı değiştirir. Günlük çizelge ve Ramazan takviminde ortak olan tarihler her şehirde bir kez sayıldı. 68 m ve 3 m model girdileridir. INM formülü doğrulamadı.")+
  '</p><div id="inm89Catalog"></div><p><a href="'+urlFor("calculator.html")+'&amp;catalogId=6B3BY&amp;date=2026-03-20">'+t("Kairouan","Kayrevan")+'</a> · <a href="'+urlFor("calculator.html")+'&amp;catalogId=JL2RS&amp;date=2026-03-20">Bizerte</a> · <a href="https://www.meteo.tn/ar/heures-prieres">INM</a> · <a href="calendar/review/inm89.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="tn69"><summary>'+t("Eight locations at the original INM coordinates","Sekiz konumda özgün INM koordinatları")+'</summary><p>'+t("At four Gafsa points PyEphem reproduced the same four misses without horizon dip. At 314 m all 128 checks were within one minute. Terrain height alone does not establish the visible horizon.","Kafsa’da dört noktada PyEphem ufuk çökmesi olmadan aynı dört farkı verdi. 314 m ile 128 kontrolün tamamı bir dakika içindeydi. Arazi yüksekliği tek başına görünen ufku belirlemiyor.")+' <a href="https://www.meteo.tn/ar/heures-prieres">INM</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a></p><p>'+
  t("The Gafsa point is about 515 m from 26TG9. With the 314 m horizon trial at the INM point, all six events reach the three-minute target. Adding Bizerte and Kairouan brings all 268 observations within one minute. The sample includes 40 complete days and 28 extra evenings. These trials used the same calendars during development.",
  "Kafsa noktası 26TG9’dan yaklaşık 515 m uzakta. INM noktasında 314 m ile ufuk denemesi yapıldığında altı vakit de üç dakika hedefine ulaşıyor. Bizerte ve Kayrevan eklenince 268 gözlemin tamamı bir dakika içinde. Örneklem 40 tam gün ve 28 ek akşam içeriyor. Denemeler geliştirilirken aynı takvimler kullanıldı.")+
  '</p><div id="tn69Rows"></div><p>'+[["gafsa",t("Gafsa","Kafsa")],["bizerte","Bizerte"],["kairouan",t("Kairouan","Kayrevan")]].map(([site,name])=>'<a href="'+urlFor("calculator.html")+'&amp;inmSite='+site+'&amp;date=2026-03-20">'+name+'</a>').join(" · ")+' · <a href="calendar/review/points69.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="jakim74"><summary>'+t("Kelantan · checking the 2021 source","Kelantan · 2021 kaynağının kontrolü")+'</summary><p>'+
  t("On 18 April 2021 KTN01 lists Maghrib at 19:20 and Isha at 08:27. All 1,206 clocks across 201 rechecked days in KTN01 and KTN02 agree with the archive. A separate solar check places the 17° evening crossing near 20:26. We kept the printed Isha and did not add twelve hours without confirmation.",
    "18 Nisan 2021’de KTN01 akşamı 19.20, yatsıyı 08.27 gösteriyor. KTN01 ve KTN02’de yeniden kontrol edilen 201 günün 1.206 saati arşivle aynı. Bağımsız güneş hesabı akşam 17° geçişini 20.26 civarında veriyor. Kurumdan teyit almadığımız için 12 saat eklemedik. Basılı yatsı korundu.")+
  '</p><a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="kelantan109"><summary>'+t("Malaysia · local profile for GPS coordinates","Malezya · GPS koordinatları için yerel profil")+'</summary><p>'+
  t("The catalog calculator can select the Isha station in mapped interiors of Kota Bharu and Jeli. Explicitly request the local profile for a Malaysian point with Asia/Kuala_Lumpur in 2022–27. No station is inferred outside these cells. A manual selection takes precedence.",
    "0.7.0 sürümündeki katalog hesaplayıcısı Kota Bharu ve Jeli’nin haritalarla doğrulanan iç kesimlerinde yatsı istasyonunu seçebilir. 2022–27 için Malezya koordinatı, Asia/Kuala_Lumpur ve açıkça seçilen yerel profil gerekir. Bu hücreler dışında otomatik istasyon seçilmez. Manuel seçim önceliklidir.")+
  '</p><div id="kelantan109Rows"></div><p>'+t("The same 12 points and 365 dates were used twice. Only Isha changed. The 203 misses within this sample were resolved without altering the point benchmark. In the two districts, all 4,382 station readings across six years were within one minute.",
    "Aynı 12 nokta ve 365 tarih iki kez hesaplandı. Yalnız yatsı değişti. Bu örneklemde üç dakikayı aşan 203 fark giderildi. Standart nokta ölçümü ayrı tutuldu. İki bölgede altı yıllık 4.382 istasyon vakti bir dakika içinde kaldı.")+
  '</p><pre><code>const calculate = createCatalogCalculator([]);\nconst events = calculate(\n  { latitude: 5.7025, longitude: 101.8432,\n    countryCode: "MY", timezone: "Asia/Kuala_Lumpur" },\n  { date: "2026-06-15", method: "jakim", catalogProfile: "local" }\n);</code></pre><p>'+
  t("The 20,330 cell centres were checked on four dates. Eastern edges were also sampled on days with a one-minute station difference. GPS uncertainty can cross a boundary. Check the local zone if in doubt.",
    "20.330 hücre merkezini dört tarihte sınadık. İstasyonun bir dakika saptığı günlerde doğu kenarlarında da ölçüm yaptık. GPS hatası konumu sınırın ötesine taşıyabilir. Emin değilseniz yerel bölgeyi doğrulayın.")+
  ' <a href="https://ciri.islam.gov.my/view/get_content.php?id=10773&amp;ty=1">Kelantan</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="calendar/review/kelantan109.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="jakim73"><summary>'+t("Kelantan · 203 late Isha times","Kelantan · 203 geç yatsı")+'</summary><p>'+
  t("In 2026 all 203 misses beyond three minutes were late. KTN01 accounted for 88 at four minutes, KTN02 for 71 at four and 44 at five. With the verified station codes, 189 became exact and 14 were one minute away. Across all twelve zones this yielded 4,380/4,380 within three minutes. The original city score stays at 4,177/4,380. We never infer these zones from proximity.",
    "2026’da üç dakikayı aşan 203 yatsının tamamı takvimden geç çıktı. KTN01’de 88 vakit dört dakika, KTN02’de 71 vakit dört ve 44 vakit beş dakika geç çıktı. Doğrulanan istasyon kodlarıyla 189’u birebir eşleşti, 14’ü bir dakika farklı kaldı. On iki bölgede üç dakikalık uyum 4.380/4.380 oldu. İlk şehir sonucu 4.177/4.380 olarak korunuyor. Bölgeyi yakınlığa göre seçmiyoruz.")+
  '</p><h4>'+t("Can a location suggest the zone?","Konumdan bölge önerilebilir mi?")+'</h4><p>'+
  t("The calculator suggests an Isha zone only in parts of Kota Bharu and Jeli where two district maps agree. Check the code with JAKIM before selecting it. These are the same two city points each year. Only 2026 includes ten other zones, where no suggestion was made. This check reuses the calendars above.",
    "Hesaplayıcı yalnız Kota Bharu ve Jeli’de iki ilçe haritasının uyuştuğu iç kesimlerde yatsı bölgesi öneriyor. Kodu seçmeden önce JAKIM’den doğrulayın. Her yıl aynı iki şehir noktası sınandı. Yalnız 2026’da öneri verilmeyen on bölge daha var. Bu kontrol önceki takvimleri tekrar kullanıyor.")+
  '</p><div id="kelantan91Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;kelantanIsha=KTN01&amp;suggest=1&amp;date=2026-06-15">Kota Bharu</a> · <a href="'+urlFor("calculator.html")+'&amp;kelantanIsha=KTN02&amp;suggest=1&amp;date=2026-06-15">Jeli</a> · <a href="calendar/review/kelantan91.json">JSON</a></p>'+
  '<p><a href="https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/Data_Sempadan_Daerah/FeatureServer/0">PLANMalaysia</a> · <a href="https://github.com/atifmustaffa/malaysia-geojson">Malaysia GeoJSON</a> · <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a></p>'+
  '<h4>'+t("Does the suggestion work away from the original two points?","İlk iki noktanın dışında öneri çalışıyor mu?")+'</h4><p>'+
  t("With the original grid we tested 2026 Isha at 167 additional gazetteer locations in the two districts. All 155 suggested codes agreed with the listed district. At 12 sites with no suggestion the point calculation stayed in the comparison. None of the 42 locations outside these districts received a suggestion.",
    "İlk sürümde iki ilçede yer adları dizininden 167 ek noktada 2026 yatsısını sınadık. Önerilen 155 kodun tamamı dizindeki ilçeyle uyumluydu. Öneri almayan 12 noktayı doğrudan hesapla karşılaştırmaya dahil ettik. Diğer ilçelerdeki 42 noktanın hiçbirine öneri çıkmadı.")+
  '</p><div id="kelantan97Rows"></div><p>'+
  t("Each site needs 362 of 365 days to reach 99%. The same two calendars are reused across sites. The index excerpts cover only part of the state and do not increase the number of independent calendars.",
    "Her noktanın %99’a ulaşması için 365 günün en az 362’si gerekli. Noktalarda aynı iki bölge takvimini kullandık. Dizin alıntıları eyaletin bir bölümünü kapsıyor. Bağımsız takvim sayısı değişmedi.")+
  ' <a href="https://mygeoname.mygeoportal.gov.my/pdf/03.pdf#page=16">MyGeoName</a> · <a href="https://masjid.islam.gov.my/index.php/maklumatDetailMS/1/0310019">Masjid Sultan Muhammad I</a> · <a href="calendar/review/kelantan97.json">JSON</a></p>'+
  '<h4>'+t("Smaller cells with the same boundary margin","Aynı sınır payıyla daha küçük hücreler")+'</h4><p>'+
  t("The new grid halves cell width to 0.0025° while retaining a 0.001° margin on each side. Of 295 additional records from the same directory, 120 were in scope. Suggestions rose from 103 to 111. None appeared at the other 175 points.",
    "Yeni hücre genişliği 0,0025°. Her kenarda 0,001° payı koruduk. Aynı dizinden alınan 295 yeni kaydın 120’si bu iki ilçedeydi. Öneri sayısı 103’ten 111’e çıktı. Diğer 175 noktada öneri çıkmadı.")+
  '</p><div id="kelantan98Rows"></div><p>'+
  t("The first two counts are locations. The last two columns compare 2026 Isha only at locations newly covered in each row. Repeated zone calendars do not add independent days. Confirm your zone before using it.",
    "İlk iki sayı konum adedini gösterir. Son iki sütun, her satırda yalnızca yeni kapsanan noktalarda 2026 yatsılarını karşılaştırır. Aynı takvimler bağımsız gün sayısını artırmaz. Bölgenizi kullanmadan önce doğrulayın.")+
  ' <a href="https://mygeoname.mygeoportal.gov.my/pdf/03.pdf#page=119">MyGeoName</a> · <a href="calendar/review/kelantan98.json">JSON</a></p>'+
  '<h4>'+t("Does changing the angle suffice?","Yalnız açıyı değiştirmek yeterli mi?")+'</h4><p>'+
  t("At all 272 locations, 17° at the local point put every Isha within three minutes in 2022–27. The confirmed station brought every one within one minute. These locations share just 4,382 published zone dates. We excluded 15 points without a suggestion and 217 outside the two districts.",
    "2022–27’de 272 konumun tamamında konumdaki 17° geçişi her yatsıyı üç dakika içine getirdi. Doğrulanan istasyonda tamamı bir dakika içindeydi. Konumlar aynı 4.382 bölge ve tarih kaydını paylaşıyor. Öneri almayan 15 noktayı ve iki ilçe dışındaki 217 noktayı bu tabloya katmadık.")+
  '</p><p>'+t("The first three result columns count sites meeting 99% at the selected tolerance. The last counts matching days if the other district’s station is selected.","İlk üç sonuç sütunu seçilen toleransta %99’a ulaşan noktaları sayar. Son sütun diğer ilçenin istasyonu seçildiğinde eşleşen günleri gösterir.")+
  '</p><div id="kelantan102Rows"></div><p>'+
  t("Swapping the stations put 572 Isha times outside three minutes. The calculator flags a conflicting map suggestion and keeps your choice. Verify the district with JAKIM.",
    "İstasyonları ters seçince 572 yatsı üç dakikayı aştı. Hesaplayıcı harita önerisiyle çelişkiyi bildirir ve seçiminizi korur. İlçeyi JAKIM’den doğrulayın.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="calendar/review/kelantan102.json">'+t("Sites","Konumlar")+'</a> · <a href="calendar/review/kelantan-swap102.json">'+t("Station swap","İstasyon değişimi")+'</a> · <a href="calendar/review/kelantan-solar102.json">DE421 / PyEphem</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="my69"><summary>'+t("Twelve points · which events should use a zone?","On iki nokta · bölge hesabı hangi vakitlerde kullanılmalı?")+'</summary><p>'+
  t("Using the confirmed Kelantan zones for Isha alone puts all six events within three minutes in both years with no loss of exact matches. Full zone schedules bring all 52,560 times within one minute but move 1,293 exact matches by a minute. These are separate options. The 2027 Petaling calendar uses SGR03. Reusing SGR01 would select Hulu Selangor.",
  "Yalnız yatsıda doğrulanmış Kelantan bölgeleri kullanıldığında iki yılda da altı vaktin tamamı üç dakika içinde kaldı. Birebir kayıp olmadı. Tam bölge hesabında 52.560 vaktin tamamı bir dakika içinde ancak 1.293 birebir eşleşme bir dakika kayıyor. İki seçenek ayrı tutuluyor. Petaling 2027’de SGR03 kodunu kullanıyor. SGR01 bu yıl Hulu Selangor’u seçer.")+
  '</p><div id="my69Rows"></div><p><a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/PETALING.pdf">Petaling</a> · <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/HULU-SELANGOR.pdf">Hulu Selangor</a> · <a href="calendar/review/points69.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="gafsaCatalog"><summary>'+t("Gafsa · 32 dates in 2025–27","Kafsa · 2025–27 döneminde 32 gün")+'</summary><p>'+
  t("At catalog ID 26TG9 we applied the horizon dip for 314 m to Fajr, sunrise, Maghrib and Isha. The 16 checks in 2027 include the fifteenth of every month. The elevation comes from the SAT yearbook. The rule is an estimate, and the sample does not cover every date.",
    "26TG9 kimliğinde 314 m yüksekliğe karşılık gelen ufuk alçalmasını imsak, güneş, akşam ve yatsıya uyguladık. 2027’deki 16 kontrol her ayın 15’ini de içeriyor. Yükseklik SAT yıllığından geliyor. Kural tahmine dayanıyor ve örneklem tüm günleri kapsamıyor.")+
  '</p><div id="gafsaCatalogTable"></div><p><a href="https://www.meteo.tn/horaire_gouvernorat/2027-01-15/365/638">INM</a> · <a href="https://www.meteo.tn/lever_coucher_gouvernorat/2027-01-15/365/638">INM ☀</a> · <a href="https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf">SAT</a> · <a href="calendar/review/gafsa48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jakim"><details id="jeliZone"><summary>'+t("Jeli · choosing the KTN02 reference","Jeli · KTN02 referans noktası")+'</summary><p>'+
  t("The state mufti lists Pos Dakoh for zone two. Its Ramadan sheet confirms the reference point and Maghrib. Isha comes from JAKIM for 2022–27. No catalog ID belongs to this zone. The 2,191 days reuse the annual study.",
    "Eyalet müftülüğü ikinci bölge için Pos Dakoh’u gösteriyor. Ramazan çizelgesi referans noktasını ve akşamı doğruluyor. Yatsı için 2022–27 JAKIM saatlerini kullandık. Katalogda bu bölgede bir kimlik yok. 2.191 gün yıllık çalışmayla aynı.")+
  '</p><h4>'+t("Jeli and Kota Bharu · choosing a timetable","Jeli ve Kota Bharu · takvim seçimi")+'</h4><p>'+
  t("The Kelantan ruling assigns Jeli to zone two and specifically excludes Jeli as its reference station. Pos Dakoh is the reference. On 58 Ramadan dates across the two zones, the published reminder was always ten minutes before Fajr. This check uses existing dates.",
    "Kelantan kararı Jeli’yi ikinci bölgeye bağlıyor ve Jeli’nin referans istasyonu olarak kullanılmasını açıkça dışlıyor. Referans Pos Dakoh. İki bölgedeki 58 Ramazan kaydında hatırlatma saati her zaman sabah vaktinden on dakika önceydi. Bunlar önceki örneklemdeki tarihler.")+
  ' <a href="https://ciri.islam.gov.my/view/get_content.php?id=10773&amp;ty=1">JAKIM · 2002</a> · <a href="https://pintu.instun.gov.my/storage/assets/file/attachment/kfd27gUjUJmLgsxJY1XYCbdfU1f8i7vV.pdf#page=8">JUPEM · 17°</a> · <a href="calendar/review/kelantan58.json">JSON</a></p><p>'+
  t("The full zone gives all six times. In version 0.7.0 you can also keep your city settings and use the zone for Isha alone. In this second comparison 4,024 of 4,382 Isha times in 2022–27 matched exactly and all were within one minute. At the original city coordinates, 3,131 were within three minutes. The calculator requires a zone choice. It does not infer a zone from GPS.",
    "Tam bölge hesabı altı vakti verir. 0.7.0 sürümünde şehir ayarlarınızı koruyup yalnız yatsı için bölgeyi seçebilirsiniz. Bu ikinci karşılaştırmada 2022–27’de 4.382 yatsının 4.024’ü birebir, tamamı bir dakika içinde eşleşti. İlk şehir koordinatlarında üç dakika içindeki sayı 3.131’di. Hesaplayıcı bölge seçmenizi ister. GPS’ten bölge çıkarmaz.")+
  ' <a href="calendar/review/isha58.json">JSON</a></p>'+
  ["KTN01","KTN02"].map(zone=>'<p>'+zone+' · '+(zone==="KTN01"?"Kota Bharu":"Jeli")+' · <a href="'+urlFor("calculator.html")+'&amp;jakimZone='+zone+'&amp;date=2027-03-15">'+t("Full zone","Tam bölge")+'</a> · <a href="'+urlFor("calculator.html")+'&amp;kelantanIsha='+zone+'&amp;date=2027-03-15">'+t("Zone Isha only","Yalnız bölge yatsısı")+'</a></p>').join("")+
  '<p>'+t("Of 8,490 catalog points only Kota Bharu (PLL9H) falls in Kelantan. For its 2,191 Isha times in 2022–27, KTN01 matched all within one minute. Assigning KTN02 instead would leave only 1,037 within one minute. No catalog ID currently represents Jeli.",
  "8.490 katalog noktasından yalnız Kota Bharu (PLL9H) Kelantan sınırları içinde. 2022–27 dönemindeki 2.191 yatsının tamamı KTN01 ile bir dakika içinde. KTN02 kullanılırsa bu sayı 1.037’ye düşüyor. Katalogda Jeli’yi temsil eden bir kimlik yok.")+
  ' PLANMalaysia · <a href="https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/SEMPADAN_MY/FeatureServer/0">'+t("State","Eyalet")+'</a> · <a href="https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/Data_Sempadan_Daerah/FeatureServer/0">'+t("District","İlçe")+'</a> · <a href="calendar/review/kelantan61.json">JSON</a></p>'+
  '<div id="jeliZoneTable"></div><p><a href="'+reportData.kelantan48.pdf.url+'#page=2">Kelantan</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="calendar/review/kelantan48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="jordan"><details id="ammanCombined"><summary>'+t("Amman and Zarqa · 177 dates · ±3 min","Amman ve Zerka · 177 tarih · ±3 dk")+'</summary><p>'+
  t("The 43 new days are included in the total. On 3 March 2025 seven of eight areas show sunrise about 50 minutes early relative to the surrounding dates. We kept the discrepancies because the indexed text could not be checked against the printed page. Two ambiguous rows are listed separately.",
    "43 yeni gün toplamın içinde. 3 Mart 2025’te sekiz bölgenin yedisinde güneş doğuşu komşu günlere göre yaklaşık 50 dakika erken. Dizin metnini basılı sayfayla doğrulayamadığımız için sapmaları koruduk. İki belirsiz satırı ayrı gösterdik.")+
  '</p><div id="ammanCombinedTable"></div><p><a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=144">2025</a> · <a href="https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=157">2026</a> · <a href="calendar/review/jordan48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="morocco"><details id="habousJanuary"><summary>'+t("15 Moroccan cities · 1–9 January 2027 · ±3 min","Fas’ta 15 şehir · 1–9 Ocak 2027 · ±3 dk")+'</summary><p>'+
  t("The ministry file contains nine days in GMT. The elevation-sunrise option raised sunrise matches within one minute from 30 to 85 of 135. The other events are unchanged. This check covers part of winter only.",
    "Bakanlık dosyası GMT ile dokuz gün içeriyor. elevation-sunrise seçeneğiyle 135 doğuştan bir dakika içinde kalanların sayısı 30’dan 85’e çıktı. Diğer vakitler değişmedi. Bu kontrol yalnızca kışın bir bölümünü kapsıyor.")+
  '</p><p>'+t("Version 0.7.0 uses this rule for sunrise at 15 matching catalog IDs from 1 October 2026 to 9 January 2027. Across 1,515 comparisons, 872 absolute errors decreased and 643 stayed the same. No error increased. GPS and manual horizon settings retain their original behavior.",
  "0.7.0 sürümünde 1 Ekim 2026–9 Ocak 2027 arasında eşleşen 15 katalog kimliği için doğuşta bu kural kullanılıyor. 1.515 karşılaştırmanın 872’sinde mutlak fark azaldı, 643’ünde aynı kaldı. Artan fark yok. GPS ve elle girilen ufuk ayarları korunuyor.")+
  ' <a href="calendar/review/terrain57.json">JSON</a></p><div id="habousJanuaryTable"></div><p><a href="https://www.habous.gov.ma/data/horaires-2027-01.js">وزارة الأوقاف</a> · <a href="calendar/review/morocco48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="moonsighting"><details id="moonRounding"><summary>'+t("Isha before and after rounding · 2026–30","Yuvarlamadan önce ve sonra yatsı · 2026–30")+'</summary><p>'+
  t("The committee’s option 2 matched all six events within one minute over 5,112 city-days. The last two trials kept the original Isha if the difference was at most one minute. Before rounding, that rule lost an exact match in Newcastle on 16 May 2030. Neither trial changes the defaults.",
   "Komitenin 2 numaralı seçeneği 5.112 konum-günde altı vaktin tamamını bir dakika içinde verdi. Son iki deneme, fark en fazla bir dakika olduğunda önceki yatsıyı korudu. Yuvarlama öncesi farkı kullanan kural 16 Mayıs 2030’da Newcastle’da bir birebir eşleşmeyi bozdu. Varsayılanlar değişmedi.")+
  '</p><p>'+t("With nine more calendars, option 2 matches each event within one minute on all 8,398 days across 19 locations. Keeping the default Isha when rounded times differ by at most one minute recovers 54 exact matches but loses 444 and takes 23 outside one minute.",
    "Dokuz ek takvimle 19 konumda 8.398 günün her vaktinde 2. seçenek en fazla bir dakika farklı. Yuvarlanmış saatler en fazla bir dakika farklıyken varsayılan yatsıyı korumak 54 birebir eşleşmeyi geri getiriyor. Ancak 444 birebir eşleşmeyi kaybettiriyor ve 23 vakti bir dakika sınırının dışına çıkarıyor.")+
  ' <a href="calendar/review/moon60.json">'+t("23 city-years","23 şehir-yılı")+'</a>'+
  '</p><div id="moonRoundingTable"></div><p><a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/moon48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachi70"><summary>'+t("Binoria · noon margin","Binoria · öğle payı")+'</summary><p>'+
  t("Banuri describes Dhuhr as starting when the shadow begins to lengthen again. Our 2026 Karachi times match that geometric estimate within one minute on 365 days. No separate printed start was available. This check stays outside the calendar score.",
    "Benûrî öğlenin başlangıcını gölgenin yeniden uzamaya başladığı an olarak açıklıyor. Karaçi 2026 hesabı bu geometrik tahmine 365 gün bir dakika içinde uydu. Ayrı bir basılı başlangıç saati bulamadığımız için bu kontrolü takvim puanına katmadık.")+
  ' <a href="https://www.banuri.edu.pk/readquestion/143909201663/02-08-2018">Benûrî §2</a> · <a href="https://www.dawateislami.net/women-magazine/ur/faizan-dawat-e-islami/namaz-ke-auqat">Dawat-e-Islami</a></p><p>'+
  t("Binoria distinguishes the start of Dhuhr from the congregation. Its software adds one minute to solar noon. Replaying that rule at the same point in 2026–28 puts our Dhuhr one minute earlier on all 1,096 days. This software check cannot fill the missing Dhuhr column of the separate Banuri calendar.",
    "Binoria öğle başlangıcını cemaat saatinden ayırıyor. Yazılımı güneşin meridyen geçişine bir dakika ekliyor. 2026–28 için aynı noktada bu kuralı yeniden hesapladığımızda öğle saatimiz 1.096 günün tamamında bir dakika erken. Bu yazılım kontrolü Benûrî’nin ayrı takvimindeki eksik öğle sütununu doldurmuyor.")+
  '</p><p><a href="https://binoria.com.pk/ur/">جامعہ بنوریہ</a> · <a href="https://binoria.com.pk/assets/js/islamic-prayers-v2-ur.js">'+t("Settings","Ayarlar")+'</a> · <a href="https://binoria.com.pk/assets/vendor/adhan-4.4.3.min.js">Adhan</a></p></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachi131"><summary>'+t("Pakistan · what happens on 29 February?","Pakistan · 29 Şubat’ta ne oluyor?")+'</summary><p>'+
  t("Across 2,190 consecutive pairs of printed dates, five repeat all seven fields. Every repeat is on leap day. Karachi differs in six fields. We compared the rounded trial for 29 February 2028 and the previous day with the printed leap-day Dhuhr in seconds. Only Faisalabad changes minute. We kept the original calculation.",
    "Basılı 2.190 ardışık tarih çiftinden beşinde yedi alanın tamamı tekrarlanıyor. Tekrarların tümü 29 Şubat’ta. Karaçi’de altı alan değişiyor. 29 Şubat 2028 ve önceki günün dakikaya yuvarlanan deneme sonuçlarından basılı 29 Şubat öğlesini çıkardık. Yalnız Faysalabad’da dakika değişiyor. Hesabı koruduk.")+
  '</p><div id="karachi131Rows"></div><p>'+t("Banuri Town distinguishes solar noon from the start of Dhuhr. Its five-minute precaution does not specify a rounding rule for the Zawal column. This separate source remains unscored for Dhuhr.",
    "Benûrî, güneş öğlesiyle öğle namazının başlangıcını ayırıyor. Beş dakikalık ihtiyat tavsiyesi zeval sütununun nasıl yuvarlanacağını açıklamıyor. Bu ayrı kaynakta öğle puanı hâlâ yok.")+
  '</p><a href="https://www.banuri.edu.pk/readquestion/144410100074/29-04-2023">Banuri Town · 144410100074</a> · <a href="calendar/review/karachi131.json">JSON</a></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachi146"><summary>'+t("Quetta · sunrise and Maghrib margins","Ketta · doğuş ve akşam payları")+'</summary><p>'+
  t("Moving sunrise two minutes earlier and Maghrib two minutes later fits Quetta. We chose this adjustment after seeing the differences. The printed three-minute note concerns elevated locations around Ziarat. Neither adjustment is applied in the library.",
    "Doğuşu iki dakika erkene ve akşamı iki dakika ileriye almak Ketta ile uyuşuyor. Bu payı sonuçları gördükten sonra seçtik. Basılı üç dakika notu Ziyaret ve çevresindeki yüksek yerlerle ilgili. Kütüphanede iki payı da uygulamadık.")+
  '</p><div id="karachi146Rows"></div><p>'+t("Each row covers the same 366 calendar dates for that site. The PyEphem columns use a fixed three-second threshold. We retained the two unusual Lahore entries and leap day.",
    "Her satır ilgili yerin 366 takvim gününü kapsıyor. PyEphem sütunlarında sabit üç saniye eşiği var. Lahor’daki iki sıra dışı değeri ve 29 Şubat’ı koruduk.")+
  ' <a href="calendar/review/karachi146.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachi126"><summary>'+t("Dawat-e-Islami · eight perpetual Dhuhr tables","Davet-i İslami · sekiz daimî öğle çizelgesi")+'</summary><p>'+
  t("The optional trial estimates Dhuhr only. We used 2028 to compare every printed row once. The publisher specifies each site, period and margin. Choosing the latest solar transit for that month and day across the period is our inference. The standard Karachi method remains unchanged.",
    "İsteğe bağlı deneme yalnızca öğleyi tahmin eder. 2028’i kullanarak her basılı satırı bir kez sınadık. Nokta, dönem ve pay yayınevinden geliyor. Dönem içinde aynı ay ve gün için en geç meridyen geçişini seçmek bizim varsayımımız. Standart Karaçi hesabı değişmedi.")+
  '</p><div id="karachi126Rows"></div><p>'+
  t("We saved predictions for six additional cities before reading their timetable cells. The first two scores use the library’s rounded minute against printed seconds. The last two use unrounded transit estimates. Leap day remains the only miss at those fixed thresholds.",
    "Altı ek şehirde takvim hücrelerini okumadan önce tahminleri kaydettik. İlk iki puan kütüphanenin yuvarlanmış dakikasını basılı saniyelerle karşılaştırıyor. Son ikisi yuvarlanmamış geçiş tahminlerini kullanıyor. Sabit saniye eşiklerinin dışında kalan tek tarih 29 Şubat.")+
  '</p><div id="karachi126Check"></div><p>'+t("For Hyderabad and Quetta all 732 rounded Dhuhr estimates were within 30 seconds. The upper-limb Asr test was within 15 seconds on all 732 dates. The Quetta sunrise and sunset predictions differed by about two minutes. Only Dhuhr is available in the trial.",
    "Haydarabad ve Ketta’da yuvarlanmış 732 öğle tahmini 30 saniye içindeydi. Güneş’in üst kenarıyla yapılan ikindi denemesi 732 tarihte de 15 saniye içinde kaldı. Ketta doğuş ve batış tahminleri yaklaşık iki dakika ayrıldı. Denemede yalnızca öğle sunuluyor.")+' <a href="calendar/review/karachi145.json">JSON</a></p><p><code>calculateDawatDhuhrTrial({site: "lahore", date: "2028-01-01"})</code></p><a href="https://departments.dawateislami.net/toqeet/pakistan.php">Dawat-e-Islami</a> · <a href="calendar/review/karachi126.json">JSON</a> · <a href="calendar/review/karachi145-sweep.json">'+t("Minute comparison","Dakika karşılaştırması")+'</a></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachi125"><summary>'+t("Karachi · how a perpetual timetable sets Dhuhr","Karaçi · daimî çizelgede öğle başlangıcı")+'</summary><p>'+
  t("Dawat-e-Islami prints Dhuhr separately. The table uses 2028 to test all 366 rows at UTC+5. The first column uses the coordinates on page 13. VSUY9 is the catalog point. Solar transit is an independent PyEphem calculation.",
    "Davet-i İslami öğleyi ayrı yayımlıyor. 366 satırın tamamını UTC+5 ile sınamak için 2028’i kullandık. İlk hesap 13. sayfadaki koordinatları kullanıyor. VSUY9 katalog noktası. Meridyen geçişini ayrıca PyEphem ile hesapladık.")+
  '</p><div id="karachi125Rows"></div><p>'+
  t("For each month and day we tested the latest transit in the printed 26-year period plus the stated local margin. The publisher specifies the period and margin. Choosing the latest transit is our hypothesis. The next table uses fixed thresholds in seconds.",
    "Her ay ve gün için belirtilen 26 yıl içindeki en geç geçişe basılı yerel payı ekledik. Dönemi ve payı kurum açıklıyor. En geç geçişi seçmek bizim varsayımımız. Aşağıdaki eşikler saniye cinsinden ve sabit.")+
  '</p><div id="karachiPairRows"></div><p>'+
  t("Both tables diverge on leap day. The 353 daylight-saving dates in 2008–09 are recorded separately. These comparisons leave Banuri Town’s missing Dhuhr column and the default calculation unchanged.",
    "İki çizelge de 29 Şubat’ta ayrışıyor. 2008–09 dönemindeki 353 yaz saati gününü ayrıca kaydettik. Benûrî’nin eksik öğle sütunu ve varsayılan hesap değişmedi.")+
  '</p><a href="calendar/review/karachi125.json">Karachi JSON</a> · <a href="calendar/review/karachi125-pair.json">'+t("Both tables","İki çizelge")+'</a></details></section>'+
  '<section class="panel" data-owner="karachi"><details id="karachiNoon"><summary>'+t("Pakistan · independent Dhuhr check","Pakistan · bağımsız öğle kontrolü")+'</summary><p>'+
  t("Islamic Academy lists Dhuhr separately in two perpetual timetables. We used 2026 for solar positions. Banuri Town lists Zawal instead, so its Dhuhr score stays empty. The two sources do not establish that they use the same rules. Banuri Town uses the English name University of Islamic Sciences. Darul Uloom in Korangi is a separate institution.",
   "Islamic Academy iki sürekli takvimde öğle başlangıcını ayrı belirtiyor. Güneş konumu için 2026’yı kullandık. Benûrî’nin çizelgesi zevali verdiği için öğle puanı boş kaldı. İki kurumun aynı kuralları kullandığı doğrulanamadı. Benûrî, İngilizce University of Islamic Sciences adını kullanıyor. Korangi’deki Darul Uloom ayrı bir kurum.")+
  '</p><h4>'+t("Dawat-e-Islami · five cities","Davet-i İslami · beş şehir")+'</h4><p>'+
  t("The table compares the calculated minute at zero seconds with each published second, using Hanafi Asr and Isha. All 186 December Dhuhr times are within 55 seconds. Adding one minute would push 26 outside one minute. These indexed calendars change online.",
    "Tablo hesaplanan dakikayı sıfır saniyede alıp yayımlanan saniyeyle karşılaştırıyor. İkindi ve yatsı için Hanefî sütunlarını kullandık. Aralık ayındaki 186 öğle vaktinin tamamı 55 saniye içinde. Bir dakika eklemek 26 vakti bir dakika dışına çıkarırdı. Dizindeki bu takvimler çevrimiçi değişiyor.")+
  '</p><div id="karachi93Rows"></div><p>'+
  t("Moving sunrise one minute earlier and Asr and Maghrib one minute later improves this sample but loses 3, 22 and 14 one-minute matches respectively in Banuri’s four-city sample. We kept the original rules. The two Karachi links were indexed in different years.",
    "Doğuşu bir dakika öne, ikindi ve akşamı bir dakika ileri alınca bu örneklemde uyum artıyor. Benûrî’nin dört şehirlik örnekleminde ise sırasıyla 3, 22 ve 14 vakit bir dakika dışına çıkıyor. Mevcut kuralları koruduk. İki Karaçi bağlantısının dizin kayıtları farklı yıllara ait.")+
  ' <a href="calendar/review/karachi93.json">JSON</a> · <a href="https://www.banuri.edu.pk/readquestion/144104200661/17-12-2019">Benûrî 2019</a> · <a href="https://www.banuri.edu.pk/readquestion/144207200347/18-02-2021">Benûrî 2021</a>'+
  '</p><p>'+t("In the indexed December 2027 timetable from Dawat-e-Islami, all 62 Dhuhr times for Karachi and Gujranwala were within 47 seconds. Rounding the printed seconds to the nearest minute gave 46 exact matches. The pages change over time. This separate publisher cannot supply the missing Banuri column.",
    "Davet-i İslami’nin dizindeki Aralık 2027 takviminde Karaçi ve Gujranwala’daki 62 öğle vaktinin tamamı 47 saniye içindeydi. Basılı saatleri en yakın dakikaya yuvarlayınca 46 birebir eşleşme çıktı. Sayfalar zamanla değişiyor. Ayrı bir kurumun bu verisi Benûrî’nin eksik sütununa eklenmedi.")+
  ' <a href="https://www.dawateislami.net/prayer-times/world/pakistan/karachi-prayer-times/">Karachi</a> · <a href="https://www.dawateislami.net/prayer-times/world/pakistan/gujranwala-prayer-times">Gujranwala</a> · <a href="calendar/review/karachi58.json">JSON</a></p><div id="karachiNoonTable"></div><p><a href="https://moonsighting.org.uk/Istiftaa-Fatwa/07-4304R1_Jamia_Binnori_Town_Fatwa_144306100082_English.pdf#page=1">Banuri Town</a> · <a href="https://darululoomkarachi.edu.pk/?page_id=4908">Darul Uloom</a> · <a href="https://islamicacademy.org/html/Times/Times_PK.htm">Islamic Academy</a> · <a href="https://www.banuri.edu.pk/namaz-times">بنوری ٹاؤن</a> · <a href="https://www.banuri.edu.pk/readquestion/143406200082/20-04-2013">2013</a> · <a href="https://www.banuri.edu.pk/readquestion/144112201338/12-08-2020">2020</a> · <a href="https://www.banuri.edu.pk/readquestion/144406101832/17-01-2023">2023</a> · <a href="calendar/review/karachi48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow77"><summary>'+t("Moscow · December and January","Moskova · aralık ve ocak")+'</summary><p>'+
  t("The local trial matches 546 of 558 times within one minute and all 558 within two. The 12 two-minute differences are all at Dhuhr. We kept point Isha and standard Asr for this comparison.",
  "Yerel deneme 558 vaktin 546’sında bir, tamamında iki dakika içinde. İki dakikalık 12 farkın tamamı öğlede. Bu kontrolde nokta yatsısı ve standart ikindiyi koruduk.")+
  '</p><div id="moscow77Rows"></div><p>'+t("Adding one minute to December Dhuhr resolves all 12 differences at the one-minute threshold but moves 75 exact matches across four years. We kept the five-minute margin after solar transit.",
  "Aralık öğlesine bir dakika eklemek 12 farkın tamamını bir dakika içine alıyor ancak dört yılda 75 birebir eşleşmeyi bozuyor. Meridyen geçişinden sonraki beş dakikalık payı koruduk.")+
  '</p><div id="noon77Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2024-12-01">'+t("Try Moscow","Moskova’yı dene")+'</a> · <a href="https://www.dummo.ru/files/praytime2025.pdf#page=12">2025</a> · <a href="https://new.dumrf.ru/vremia-molitv">2026</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow76"><summary>'+t("Moscow · October and November 2023–24","Moskova · Ekim ve Kasım 2023–24")+'</summary><p>'+
  t("Two independent readings agreed on all 732 entries. The September rule brought 488 more events within one minute and preserved every exact match. All six events now match on all 122 dates within one minute. Using a different 15° evening calculation would lose one exact Isha in October 2023. We kept the point Isha. These results apply to the Moscow trial only.",
  "İki bağımsız okumada 732 kaydın tamamı aynı çıktı. Eylül kuralıyla 488 vakit daha bir dakika içine girdi ve tüm birebir eşleşmeler korundu. 122 günün her birinde altı vaktin tamamı bir dakika içinde. Farklı bir 15° hesabı Ekim 2023’te bir birebir yatsı eşleşmesini bozduğu için nokta yatsısını koruduk. Bu sonuçlar yalnız Moskova denemesine ait.")+
  '</p><div id="moscow76Rows"></div><p><a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2024-11-30">'+t("Try Moscow","Moskova’yı dene")+'</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscow71"><summary>'+t("Moscow · January, August and September","Moskova · ocak, ağustos ve eylül")+'</summary><p>'+
  t("The 2026 winter rule matched all 372 times on the January 2024 and 2027 DUM RF posters within one minute. The January 2027 forecast was recorded before reading the poster. On 1 January the regional website differs from the poster by up to two minutes. We use the poster throughout. January does not establish a summer rule.",
    "2026 kış hesabı DUM RF’nin Ocak 2024 ve Ocak 2027 afişlerindeki 372 vaktin tamamını bir dakika içinde verdi. Ocak 2027 tahminini afişi okumadan kaydettik. 1 Ocak’ta bölge sitesinin afişten farkı iki dakikaya ulaşıyor. Tüm ay için afişi kullandık. Ocak sonucu yaz kuralını doğrulamıyor.")+
  '</p><p>'+t("In August the point Isha matched all 62 days within one minute. Extending the July interval matched just 24 within three. With retain-close all 372 August events were within two minutes. Only Asr on 31 August 2023 missed the one-minute window. Larger errors are counted against the original point at any tolerance.",
    "Ağustosta nokta yatsısı 62 günün tamamında bir dakika içinde kaldı. Temmuz aralığını uzatınca yalnız 24 gün üç dakika içinde kaldı. retain-close ile 372 ağustos vakti iki dakika içindeydi. Yalnızca 31 Ağustos 2023 ikindisi bir dakikayı aştı. Büyüyen farklar ilk nokta hesabına göre toleranstan bağımsız sayılır.")+
  '</p><p>'+t("The library and the independent JPL DE421 calculation both place that Asr two minutes before the poster. They round to the same minute on 122 of 124 days. On 19 August 2024 the reconstruction moves an exact Fajr from 02:48 to 02:49. The retain-close option keeps 02:48.",
    "Kütüphane ve bağımsız JPL DE421 hesabı bu ikindiyi afişten iki dakika erken veriyor. 124 günün 122’sinde iki hesap aynı dakikaya yuvarlanıyor. 19 Ağustos 2024’te yeniden hesaplama afişle birebir eşleşen 02.48 imsakını 02.49’a taşıyor. retain-close seçeneği 02.48’i koruyor.")+
  '</p><p>'+t("We recorded predictions using the August rule before checking the two September posters. In September 2023 and 2024 the point calculation matched 120 of 360 events within three minutes. The Moscow trial matched all 360 within one minute and increased no error. Two independent readings agreed on every entry.",
    "İki eylül afişini incelemeden önce ağustos kuralıyla tahminleri kaydettik. Eylül 2023 ve 2024’te nokta hesabında 360 vaktin 120’si üç dakika içindeydi. Moskova denemesinde 360 vaktin tamamı bir dakika içinde kaldı. Hiçbir fark büyümedi. Afişlerin iki bağımsız okuması her vakitte uyuştu.")+
  '</p><div id="moscow71Rows"></div><p>DUM RF · <a href="https://t.me/DUM_RF/2324">01/2024</a> · <a href="https://t.me/DUM_RF/6066">01/2027</a> · <a href="https://t.me/DUM_RF/1624">08/2023</a> · <a href="https://t.me/DUM_RF/3130">08/2024</a> · <a href="https://t.me/DUM_RF/1684">09/2023</a> · <a href="https://t.me/DUM_RF/3205">09/2024</a> · <a href="calendar/review/september72.json">09 JSON</a> · <a href="https://www.dummo.ru/">DUM MO</a> · <a href="calendar/review/winter71.json">01 JSON</a> · <a href="calendar/review/aug71.json">08 JSON</a> · <a href="calendar/review/shadow71.json">JPL DE421</a> · <a href="'+urlFor("calculator.html")+'&amp;moscowTrial=1&amp;date=2027-01-01">'+t("Try January 2027","Ocak 2027’yi dene")+'</a></p></details></section>'+
  '<section class="panel" data-owner="mwl"><details id="southall71"><summary>'+t("Southall · keeping the local Asr","Southall · yerel ikindiyi koruma")+'</summary><p>'+
  t("The March 2025 indexed timetable agrees with the MWL London office on 179 of 180 shared events. Both Southall PDF links later returned 404. The M25 trial moved five exact Asr matches in March and twenty in December 2026. Keeping the original Asr avoids those losses. Across all of 2026 it still loses an exact Fajr and Maghrib, and every event falls short of 99% at three minutes. All 63 misses fall on 13 dates. Both the MWL office and East London Mosque agree with the hybrid within a minute for all 63. We retained every Southall date, including December.",
    "Mart 2025 dizin kaydı MWL Londra ofisiyle 180 ortak vaktin 179’unda birebir eşleşiyor. Southall’ın iki PDF bağlantısı daha sonra 404 döndürdü. M25 denemesi martta beş, Aralık 2026’da yirmi birebir ikindi eşleşmesini değiştirdi. Yerel ikindiyi korumak bu kayıpları önlüyor. 2026’nın tamamında yine bir imsak ve bir akşam birebir eşleşmesi kayboluyor. Üç dakikada hiçbir vakit %99’a ulaşmıyor. 63 sapmanın tamamı 13 tarihte toplandı. Bu vakitlerde MWL ofisi ve East London Mosque, yerel ikindiyi koruyan hesapla bir dakika içinde uyuşuyor. Aralık dahil tüm Southall tarihlerini koruduk.")+
  '</p><p>'+t("On eight dates accounting for 43 misses, all six starts match a different London date. Five May dates account for the other 20 misses and share all eleven time fields. Nine congregational times precede their listed starts. A second reading of 152 days confirmed the archived values. The reason for the repeats is unknown.",
    "43 farkın görüldüğü sekiz tarihte altı başlangıç saati başka bir Londra gününe ait saatlerle aynı. Kalan 20 farkın görüldüğü beş mayıs gününde 11 saat alanı da tekrarlanıyor. Dokuz cemaat saati listelenen başlangıçtan önce. 152 günün ikinci okuması arşivi doğruladı. Tekrarların nedeni bilinmiyor.")+
  '</p><p>'+t("Can one clock meet both 2026 timetables? Each needs 362 of 365 days within three minutes. A gap over six minutes forces a miss in at least one. Southall and the MWL London office exceed that gap on 12 Fajr, 10 sunrise, 5 Dhuhr, 6 Asr, 12 Maghrib and 12 Isha dates. Only Dhuhr and Asr fit the combined allowance of six misses. Keeping the London trial’s office scores rules out 99% at Southall for all six. This bound applies only to identical times at both sites.",
    "Tek saat 2026’da iki takvime de uyabilir mi? Her biri için 365 günün 362’sinde en fazla üç dakika fark gerekiyor. Altı dakikayı aşan farkta en az bir takvim hedefi kaçırır. Southall ile MWL Londra ofisi arasında bu fark imsakta 12, güneşte 10, öğlede 5, ikindide 6, akşamda 12 ve yatsıda 12 gün görüldü. İki takvimin toplam altı günlük hata payına yalnız öğle ve ikindi sığıyor. Londra denemesinin ofisteki puanlarını korursak Southall’da hiçbir vakitte %99 mümkün değil. Bu sınır yalnız iki yerde de aynı saati veren hesap için geçerli.")+
  ' <a href="calendar/review/southall128.json">'+t("Limits by tolerance","Toleransa göre sınırlar")+'</a>'+
  '</p><div id="southall71Rows"></div><p><a href="https://darussalamcentre.com/wp-content/uploads/2025/02/Ramadan-Timetable-2025.pdf">Southall 2025</a> · <a href="https://www.mwllo.org.uk/wp-content/uploads/Ramadan-2025-Updated-1.pdf">MWL London</a> · <a href="https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf#page=3">Somers Town</a> · <a href="https://www.mwllo.org.uk/prayer-times-2/">MWL London 2026</a> · <a href="https://www.eastlondonmosque.org.uk/prayer-times">East London Mosque</a> · <a href="https://www.darussalamcentre.org/prayer-times?month=12&amp;year=2026">Southall 2026</a> · <a href="calendar/review/southall71.json">JSON</a> · <a href="calendar/review/southall72.json">'+t("Repeated rows","Tekrarlanan satırlar")+'</a> · '+[5,9,10,11].map(m=>'<a href="https://www.darussalamcentre.org/prayer-times?month='+m+'&amp;year=2026">'+m+'/2026</a>').join(" · ")+'</p></details></section>'+
  '<section class="panel" data-owner="tehran"><details id="iran132"><summary>'+t("Iran · checking Asr and Isha at all 42 catalog locations","İran · 42 katalog konumunda ikindi ve yatsı kontrolü")+'</summary><p>'+
  t("We checked two leap years against PyEphem. After solar noon the shadow grows by one or two object lengths. Isha uses a solar altitude of −14°. The UTC offsets agreed on all 30,744 location-days, including summer time in 2020. These are software settings. The university timetable gives no separate Asr or Isha starts, so both official scores stay empty.",
    "İki artık yılı PyEphem ile kontrol ettik. İkindi için öğle gölgesine bir veya iki cisim boyu ekledik. Yatsıda Güneş yüksekliği −14°. 2020 yaz saati dahil 30.744 konum-günde UTC farkları aynı çıktı. Bunlar yazılım ayarları. Üniversite çizelgesi ikindi ve yatsı başlangıçlarını ayrı vermediğinden iki resmî puan boş kalıyor.")+
  '</p><div id="iran132Rows"></div><p><a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="https://praytimes.org/docs/methods">PrayTimes</a> · <a href="calendar/review/iran132.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tehran"><details id="iran94"><summary>'+t("University of Tehran · three cities, two years","Tahran Üniversitesi · üç şehir, iki yıl")+'</summary><p>'+
  t("The university’s six PDFs cover 21 March 2025 through 20 March 2027. Each city has two rows per solar Hijri year. We used the coordinates in the PDF, then the catalog point. Both matched all 8,760 published times within one minute. Sunset and religious midnight do not supply Asr and Isha.",
    "Üniversitenin altı PDF’si 21 Mart 2025 ile 20 Mart 2027 arasını kapsıyor. Her şehir ve Hicrî Şemsî yıl için önce PDF’deki noktayı, ardından katalog noktasını kullandık. İki hesapta da 8.760 vaktin tamamı bir dakika içindeydi. Gün batımı ve şerî gece yarısı ikindi ve yatsı için veri sağlamıyor.")+
  '</p><div id="iran94Rows"></div><div id="iran94Exact"></div><p>'+
  t("University coordinates gained 219 exact matches and lost 22. We kept the catalog coordinates. On the 90 city-days shared with Persian Calendar, the two publishers differ by one minute in 24 of 360 readings. We counted no extra days for that overlap.",
    "Üniversite koordinatlarıyla 219 yeni birebir eşleşme kazanılırken 22 eşleşme kaybedildi. Katalog koordinatlarını koruduk. Persian Calendar ile ortak 90 konum-günde 360 saatin 24’ünde iki yayın arasında bir dakika fark var. Ortak tarihleri yeniden saymadık.")+
  '</p><p>'+t("A separate PyEphem calculation agreed within one minute on all 2,190 standard Asr times and 2,190 Isha times at 14°. That checks the geometry only.",
    "Ayrı bir PyEphem hesabıyla 2.190 standart ikindi ve 14° ile hesaplanan 2.190 yatsının tamamı bir dakika içinde kaldı. Bu yalnızca geometriyi doğruluyor.")+
  ' <a href="https://calendar.ut.ac.ir/اوقات-شرعي-مراکز-استانها">مرکز تقویم</a> · <a href="calendar/review/iran94.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tehran"><details id="iran70"><summary>'+t("Tehran · preferred times and start times","Tahran · fazilet vakti ve başlangıç")+'</summary><p>'+
  t("Sistani’s ruling 964 distinguishes preferred intervals from the general prayer times. We found no statement attributing the University of Tehran’s column choices to this ruling.",
    "Sistanî’nin 964. meselesi fazilet aralıklarını genel namaz vakitlerinden ayırıyor. Tahran Üniversitesinin sütun seçimini bu hükme bağlayan bir açıklama bulamadık.")+
  ' <a href="https://www.sistani.org/persian/book/26575/6322/">مسأله ۹۶۴</a></p><p>'+
  t("Afagh labels Asr and Isha as preferred times. For 22 December 2026 through 21 January 2027, standard Asr matched exactly on 28 of 31 days and 14° Isha on 31. Both matched within one minute throughout. The site cites the University of Tehran. These columns cannot verify official prayer starts.",
    "Âfâk’ta ikindi ve yatsı fazilet vakti olarak geçiyor. 22 Aralık 2026–21 Ocak 2027 döneminde standart ikindi 31 günün 28’inde, 14° yatsı 31’inde birebir tuttu. İki vakit her gün bir dakika içinde kaldı. Site Tahran Üniversitesine atıfta bulunuyor. Bu sütunlarla resmî başlangıç doğrulanamıyor.")+
  '</p><p><a href="https://tebmulti.ir/Paik/Afagh.aspx?day=1&amp;month=1&amp;year=2027">آفاق</a> · <a href="https://tebmulti.ir/Paik/Afagh30.aspx?P&amp;Lat=35.666&amp;Lon=51.383&amp;URL=Afagh30&amp;Year=2027&amp;Month=1&amp;Day=1&amp;TD=-1&amp;MethId=7&amp;TzId=0&amp;HiLatId=1&amp;TFId=0&amp;JurId=2&amp;GhariId=4">'+t("Monthly table","Aylık çizelge")+'</a> · <a href="https://farsi.nojumi.org/WebPages/prayertimes.aspx">نجومی</a></p></details></section>'+
  '<section class="panel" data-owner="tehran"><details id="iranControl"><summary>'+t("Tehran, Mashhad and Isfahan · 2028","Tahran, Meşhed ve İsfahan · 2028")+'</summary><p>'+
  t("Software and solar checks cannot supply missing institutional times. We checked one extra shadow length and a 14° solar depression. The authority scores for Asr and Isha remain empty.",
   "İkindi için bir gölge boyu, yatsı için 14° güneş açısını yazılımla ve bağımsız astronomik hesapla kontrol ettik. Kurumun bu iki vakti ayrı verdiği doğrulanamadığı için resmî puanları boş bıraktık.")+
  '</p><div id="iranControlTable"></div><h4>'+t("Tracing the 14° Isha attribution","14° yatsı açısının kaynağı")+'</h4><p>'+
  t("Thornhill cites AlAdhan’s Tehran option. New Westminster attributes the 14° rule in its calculation note to Leva in Qom. Neither is an independent timetable from the University of Tehran. A shared prayer interval does not establish a separate published start.",
    "Thornhill, AlAdhan’ın Tahran seçeneğini kaynak gösteriyor. New Westminster ise hesap açıklamasında 14° kuralını Kum’daki Leva’ya bağlıyor. İkisi de Tahran Üniversitesinden bağımsız bir takvim doğrulaması sağlamıyor. Ortak ibadet aralığı da ayrı bir başlangıç saati vermiyor.")+
  ' <a href="https://www.imammahdi.ca/prayer-methods.html">Thornhill</a> · <a href="https://www.rasoulallah.ca/prayer-times?lang=fa">New Westminster</a> · <a href="https://www.shia.ir/fa/index/book?bookID=159&amp;page=0">احکام نماز</a></p><p><a href="https://www.sistani.org/persian/book/26575/6324/">وقت نماز</a> · <a href="https://bayat.info/kb/نمازهای-واجب-یومیه-و-اوقات-آنها/">بیات زنجانی</a> · <a href="https://praytimes.org/docs/calculation">Pray Times</a> · <a href="calendar/review/iran48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulf133"><summary>'+t("Bahrain · Ramadan 2024, 20 dated rows","Bahreyn · 2024 Ramazanı, tarihi eşleşen 20 satır")+'</summary><p>'+
  t("The ministry booklet index pairs dates and times for 11–20 March and 31 March–9 April. We could not verify the PDF visually. The ten middle dates are unconfirmed and excluded. Isha follows Maghrib by 75–78 minutes. At Manama, Gulf predicts Fajr five to seven minutes early and Isha twelve to fifteen minutes late. The 18° comparison uses approximate points and does not establish a national Fajr rule.",
    "Bakanlık kitapçığının dizininde 11–20 Mart ve 31 Mart–9 Nisan tarihleri saatlerle eşleşiyor. PDF’yi görsel olarak doğrulayamadık. Aradaki on tarihi doğrulayamadığımız için tabloya almadık. Yatsı akşamdan 75–78 dakika sonra. Manama’da Körfez hesabı imsak için 5–7 dakika erken, yatsı için 12–15 dakika geç kalıyor. Yaklaşık noktalarla yapılan 18° denemesi ülkenin imsak kuralını kanıtlamıyor.")+
  '</p><div id="gulf133Rows"></div><p>'+[4,5,7,8,9].map(n=>'<a href="'+reportData.gulf133.url+'#page='+n+'">'+t("Page ","Sayfa ")+n+'</a>').join(" · ")+' · <a href="calendar/review/gulf133.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulf117"><summary>'+t("AlAdhan method 8 in 12 cities","12 şehirde AlAdhan yöntem 8")+'</summary><p>'+
  t("Each city link opens the calendar used for one full year. We fixed the predictions before requesting the calendars. The table compares two implementations of the same rule. It does not show which rule local authorities adopted.",
    "Şehir bağlantıları karşılaştırmada kullanılan birer yıllık takvimi açar. Takvimleri istemeden önce tahminleri kaydettik. Tablo aynı kuralı uygulayan iki yazılımı karşılaştırır. Yerel kurumların hangi kuralı benimsediğini göstermez.")+
  '</p><div id="gulf117Rows"></div><p>'+
  t("All six events agreed with AlAdhan within one minute on all 4,384 days. Asr was one minute earlier on 1,274 days and one minute later on 1,243. In a separate check, all 26,304 times agreed within one minute with PyEphem using the same angles, shadow rule and 90-minute interval. Neither check enters the regional score.",
    "4.384 günün tamamında altı vakit de AlAdhan ile bir dakika içinde uyuştu. İkindi 1.274 gün bir dakika erken, 1.243 gün bir dakika geç çıktı. Ayrı bir kontrolde aynı açıları, gölge kuralını ve 90 dakika aralığını PyEphem ile uyguladık. 26.304 vaktin tamamı bir dakika içinde kaldı. İki kontrolü de bölge puanına katmadık.")+
  ' <a href="https://aladhan.com/calculation-methods">AlAdhan</a> · <a href="https://1x.ax/islamic-network/libraries/prayer-times">Islamic Network · 5df2b60</a> · <a href="calendar/review/gulf117.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulf144"><summary>'+t("Could a different point or clock shift explain the gaps?","Farklar konumdan veya saat kaymasından kaynaklanabilir mi?")+'</summary><p>'+
  t("For each city we tested the catalog point and eight directions at 10, 25 and 50 km. Each result counts days for the least accurate of the six events. The fixed point stays the same all year. The shift ceiling allows a different shift each day, shared by all six events at the catalog point. The joint ceiling allows both choices.",
    "Her şehirde katalog noktasını ve sekiz yönde 10, 25 ve 50 km uzaktaki noktaları denedik. Her sonuç en az eşleşen vaktin gün sayısıdır. Sabit nokta tüm tarihlerde aynı kaldı. Kaydırma üst sınırında katalog noktasındaki altı vakte her gün farklı bir ortak süre eklenebiliyor. Son sütun iki seçime de izin veriyor.")+
  '</p><div id="gulf144Rows"></div><p>'+
  t("Even the upper bounds are below the 99% requirement at these 25 points. This test does not cover every possible coordinate. Oman has only four dates per city. The local calendars remain separate from the Gulf score.",
    "Bu 25 noktada üst sınırlar bile %99 için gereken gün sayısının altında. Deneme tüm olası koordinatları kapsamıyor. Umman’da şehir başına yalnız dört tarih var. Yerel takvimler Körfez puanından ayrı tutuldu.")+
  ' <a href="#gulfControl">'+t("Local calendars","Yerel takvimler")+'</a> · <a href="calendar/review/gulf144.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="gulf"><details id="gulfControl"><summary>'+t("Local calendars in six countries · ±3 min","Altı ülkede yerel takvimler · ±3 dk")+'</summary><p>'+
  t("These calendars follow different rules and do not enter the score. The 19.5° Fajr estimate was early on all 894 city-days. On 162 days the printed evening interval differed from 90 minutes by more than six minutes, so both clocks cannot be within three minutes.",
   "Kuralları farklı olan bu takvimleri puana katmadık. 19,5° imsak tahmini 894 konum-günün tamamında erken kaldı. 162 günde akşam ve yatsı arasındaki süre 90 dakikadan altı dakikayı aşan miktarda farklıydı. İki vaktin aynı anda üç dakika içinde kalması bu günlerde mümkün değil.")+
  '</p><div id="gulfControlTable"></div><h4>'+t("The Bahraini book cited for 19.5°","19,5° için kaynak gösterilen Bahreyn kitabı")+'</h4><p>'+
  t("Page 22 gives 19.5° for Fajr and 17.5° for Isha. At the printed Manama point, sunset to Isha ranged from 77 to 80 minutes in January 1990 and 83 to 88 in July. Both rows per month use the same dates and the same dawn angle. The book does not establish a common Gulf standard.",
    "Kitabın 22. sayfası imsak için 19,5°, yatsı için 17,5° veriyor. Kitaptaki Manama noktasında akşam ile yatsı arası Ocak 1990’da 77–80, temmuzda 83–88 dakika. Her ayın iki satırında tarihler ve imsak açısı aynı. Bu kitap ortak bir Körfez standardı ortaya koymuyor.")+
  '</p><div id="gulfBookRows"></div><p><a href="https://archive.org/download/book_tawqit/waq7.pdf#page=22">الحساب الفلكي · 22</a> · <a href="https://archive.org/download/book_tawqit/waq7.pdf#page=65">1990-01</a> · <a href="https://archive.org/download/book_tawqit/waq7.pdf#page=71">1990-07</a></p><h4>'+t("Which rule changes the result?","Hangi kural sonucu değiştiriyor?")+'</h4><p>'+
  t("For each city we compared settings on the same calendar days. In Bahrain, using Dilmunia for dawn and sunrise and Salman Town for later events still leaves Gulf Fajr 6–7 minutes early. The two map points approximate the places named by the committee. The 18° pair is a numerical test. Bahrain explicitly documents 18° for Isha.",
    "Her şehirde aynı takvim günleri için ayarları karşılaştırdık. Bahreyn’de imsak ve doğuş için Dilmunia, sonraki vakitler için Salman kullanıldığında Körfez imsağı hâlâ 6–7 dakika erken. İki harita noktası komitenin belirttiği yerleri yaklaşık temsil ediyor. İki vakitte de 18° kullanımı bir hesap denemesi. Bahreyn 18° açısını yatsı için açıkça belirtiyor.")+
  '</p><div id="gulf100Rows"></div><p>'+
  t("Makkah uses 120 minutes on the 29 printed Ramadan days and 90 otherwise. The Doha catalog rule changes sunset and Isha together. Dubai still has two Asr differences over three minutes. These comparisons do not count as Gulf matches. We have no tested replacement for Oman here.",
    "Mekke’de takvimdeki 29 Ramazan gününde 120, diğer günlerde 90 dakika kullanıldı. Doha katalog kuralı akşamla yatsıyı birlikte değiştiriyor. Dubai’de iki ikindi farkı üç dakikayı aşıyor. Bu karşılaştırmalar Körfez puanına girmiyor. Umman için burada sınanmış alternatif yok.")+
  ' <a href="https://scia.gov.bh/MediaCenter/pressRelease/4Aug2021.aspx">SCIA</a> · <a href="https://scia.gov.bh/MediaCenter/pressRelease/31July2021.aspx">1443</a> · <a href="https://www.data.gov.bh/explore/dataset/geographical-locations-of-landmarks/api/?flg=ar-001">Dilmunia</a> · <a href="https://mapcarta.com/N12999818580">Salman</a> · <a href="https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9">مكة</a> · <a href="calendar/review/gulf100.json">JSON</a></p><h4>'+t("Why 19.5° alone is insufficient","19,5° neden tek başına yeterli değil?")+'</h4><p>'+
  t("The 2017 Egyptian fatwa discusses a historical 90-minute practice and a separate source for 19.5° Fajr. In 122 Egyptian city-days each of the first five events matched within one minute, but none of the Isha times matched within three. These Egyptian dates do not enter the Gulf score.",
    "Mısır’ın 2017 tarihli fetvası geçmişteki 90 dakika uygulamasını ve imsak için 19,5° kullanan ayrı bir kaynağı anlatıyor. Mısır’daki 122 şehir-günde ilk beş vaktin her biri bir dakika içinde kaldı. Hiçbir yatsı üç dakika içine girmedi. Mısır tarihleri Körfez puanına katılmadı.")+
  ' <a href="https://www.dar-alifta.org/ar/Fatwa/Details/13816/فتوى-دار-الإفتاء-المصرية-في-توقيت-الفجر">دار الإفتاء</a> · <a href="https://astronomycenter.net/article/2001_salat.html?l=1">IAC</a> · <a href="calendar/review/gulf59.json">JSON</a></p><p><a href="https://aladhan.com/calculation-methods">AlAdhan</a> · <a href="https://www.mara.gov.om/arabic/calendar_page4.asp">عمان</a> · <a href="calendar/review/gulf48.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="egypt"><details id="cairoYear"><summary>'+t("Cairo · 2027","Kahire · 2027")+' · <span id="cairoYearLimit"></span></summary><p>'+
  t("For each month we selected Cairo in the Egyptian General Survey Authority timetable. All 2,190 events matched within one minute, including 1,754 exact matches. Independent PyEphem calculations also matched every event within one minute. This covers 182 days of daylight saving and 183 days of standard time in one city. The primary comparison still uses two bulletins for 19 cities.",
  "Mısır Harita Kurumunun takviminde her ay için Kahire’yi seçtik. 2.190 vaktin tamamı bir dakika içinde kaldı, 1.754’ü birebir eşleşti. Bağımsız PyEphem hesabı da her vakitte bir dakika içinde kaldı. Bu kontrol tek şehirde 182 yaz saati ve 183 standart saat gününü kapsıyor. Ana tabloda hâlâ 19 şehir için iki bülten kullanılıyor.")+
  '</p><div id="cairoYearTable"></div><p><a href="https://www.esa.gov.eg/monthlymwaket.aspx">الهيئة المصرية العامة للمساحة</a> · <a href="https://www.timeanddate.com/time/change/egypt/cairo?year=2027">Cairo · 2027</a> · <a href="calendar/review/season45.json">JSON</a></p></details></section>'+
  ["mwl","gulf"].map(id=>'<section class="panel" data-owner="'+id+'"><details id="'+id+'Software"><summary>'+
  (id==="mwl"?t("Athens · MWL","Atina · MWL"):t("Manama · Gulf","Manama · Körfez"))+' · AlAdhan 2028 · ±1 '+t("min","dk")+'</summary><p>'+
  t("This checks two software implementations at identical coordinates. Only Asr differs by more than a minute. We have no corresponding authority calendar for this comparison, so it does not enter the main score.",
  "Aynı koordinatlarda iki yazılımı karşılaştırdık. Bir dakikayı aşan farklar yalnızca ikindide. Bu karşılaştırmaya karşılık gelen kurum takvimimiz olmadığı için sonuçları ana puana katmadık.")+
  '</p><div id="'+id+'SoftwareTable"></div><p><a href="'+reportData.additionalSources[id].url.replaceAll("&","&amp;")+'">AlAdhan</a> · <a href="calendar/review/sources45.json">JSON</a></p></details></section>').join("")+
  '<section class="panel" data-owner="jordan"><details id="ammanMay"><summary>'+t("Amman · May 2026 · ±1 min","Amman · Mayıs 2026 · ±1 dk")+'</summary><p>'+
  t("May adds 30 dates after counting 12 May once. The indexed ministry text differs from the trial by 9–10 minutes at sunrise on 15–16 May and Maghrib on 14–15 May. We kept all four differences because the original page image could not be verified.",
  "12 Mayıs’ı bir kez sayınca 30 yeni tarih eklendi. Bakanlık takviminin dizine alınmış metni ile deneme arasında 15–16 Mayıs doğuşlarında ve 14–15 Mayıs akşamlarında 9–10 dakika fark var. Özgün sayfa görüntüsünü doğrulayamadığımız için dört farkı da koruduk.")+
  '</p><div id="ammanMayTable"></div><p><a href="'+reportData.additionalSources.jordan.url+'">وزارة الأوقاف</a> · <a href="calendar/review/sources45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="russia"><details id="moscowTransfer"><summary>'+t("Moscow · calendar year and rule year · ±1 min","Moskova · takvim yılı ve kural yılı · ±1 dk")+'</summary><p>'+
  t("We kept the solar positions for the year shown first and applied the rule from the second year. Switching rules lost 67 matches in 2025 and 61 in 2026.",
  "İlk yıldaki güneş konumlarını koruyup ikinci yılın kuralını uyguladık. Kurallar yer değiştirince 2025’te 67, 2026’da 61 eşleşme kayboldu.")+
  '</p><div id="moscowTransferTable"></div><p><a href="https://www.dummo.ru/files/praytime2025.pdf">2025</a> · <a href="#moscowLocalStudy">2026</a> · <a href="calendar/review/regions45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="qatar"><details id="qatarAutumn"><summary>'+t("Doha · 59 additional dates in 2026 · ±1 min","Doha · 2026’da 59 ek tarih · ±1 dk")+'</summary><p>'+
  t("After removing 30 repeated dates, both evening events matched on all 59 new dates. The evening-only rule preserved all existing exact matches. The full local rule moved one exact Fajr.",
  "Tekrarlanan 30 tarihi çıkardık. Kalan 59 yeni tarihin tamamında akşam ve yatsı eşleşti. Yalnız akşam ve yatsıyı değiştiren kural tüm birebir eşleşmeleri korudu. Tam yerel kural bir birebir imsak eşleşmesini değiştirdi.")+
  '</p><div id="qatarAutumnTable"></div><p><a href="https://mail.qatarch.com/public/uploads/orginal/documents/3%29%20Rabia%20I%201448.pdf">ربيع الأول</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/5%29%20Jumada%20I%201448.pdf">جمادى الأولى</a> · <a href="calendar/review/regions45.json">JSON</a></p></details></section>'+
  '<section class="panel" data-owner="tunisia"><details id="kairouanTransfer"><summary>'+t("Kairouan · four dates in 2024 · ±1 min","Kayrevan · 2024’ten dört tarih · ±1 dk")+'</summary><p>'+
  t("We applied the 68 m horizon correction to four events or only to Maghrib. One day per season cannot establish an annual result.",
  "68 m yükseklik için ufuk düzeltmesini dört vakte veya yalnızca akşama uyguladık. Her mevsimden tek günle yıllık sonuca varamayız.")+
  '</p><div id="kairouanTransferTable"></div><p><a href="https://www.meteo.tn/horaire_gouvernorat/2024-06-21/357/630">INM · أوقات الصلاة</a> · <a href="https://www.meteo.tn/lever_coucher_gouvernorat/2024-06-21/357/630">INM · الشروق والغروب</a> · <a href="calendar/review/regions45.json">JSON</a></p></details></section>'+
  '<section class="panel" id="londonStudy"><h2>MWL</h2><h3>'+t("Athens","Atina")+' · <span id="athensLimit"></span></h3><p>'+
  t("Islam for Greeks published IslamicFinder calendars using MWL 18°/17° and standard Asr. These are local comparisons, separate from the London score. All 6,576 times were within two minutes at both points. At the printed point, 148 Fajr times were two minutes early. PyEphem agreed with our calculation within one minute throughout.",
  "Islam for Greeks’in yayımladığı IslamicFinder takvimleri MWL 18°/17° ve standart ikindiyi kullanıyor. Bu yerel karşılaştırmayı Londra puanından ayrı tuttuk. İki noktada da 6.576 vaktin tamamı iki dakika içinde kaldı. Takvim koordinatlarında 148 sabah vaktini iki dakika erken hesapladık. PyEphem ile hesabımız arasındaki fark hiçbir vakitte bir dakikayı aşmadı.")+
  ' <a href="https://islamforgreeks.org/wp-content/uploads/2024/02/2024.pdf">2024</a> · <a href="https://islamforgreeks.org/wp-content/uploads/2025/02/proseuxes25.pdf">2025</a> · <a href="https://islamforgreeks.org/wp-content/uploads/2026/01/2026-proseuxes.pdf">2026</a> · <a href="calendar/review/mwl-athens.json">JSON</a></p>'+
  '<div id="athensTable"></div><h3>'+t("London","Londra")+'</h3><p>'+
  t("All 186 December 2026 times at the Muslim World League London office matched Southall exactly. We counted them once. At the office postcode only Asr matched the standard MWL calculation within a minute. The office page does not specify the formula.",
  "Dünya İslam Birliği Londra ofisinin Aralık 2026’da yayımladığı 186 vaktin tamamı Southall ile birebir aynı. Bu saatleri bir kez saydık. Ofis posta kodunda standart MWL hesabıyla yalnız ikindi bir dakika içinde tuttu. Ofis sayfası hesap formülünü belirtmiyor.")+
  ' <a href="https://www.mwllo.org.uk/prayer-times-2/">MWL London</a> · <a href="https://www.mwllo.org.uk/contact/">46 Goodge Street</a> · <a href="https://api.postcodes.io/postcodes/W1T4LU">W1T 4LU</a> · <a href="calendar/review/mwl-office.json">JSON</a></p><div id="mwlOffice"></div><p>'+
  t("Southall describes 18° and 17° angles. Yet its published times match London Central Mosque within a minute for all 180 clocks on 1–30 December 2026, including 176 exact matches. The final box on the London calendar says October 31. We excluded that box only from this cross-check. The original calculation still scores 31 out of 186. Agreement between the calendars does not verify how either was calculated.",
  "Southall 18° ve 17° açılarını belirtiyor. Yayımladığı saatler 1–30 Aralık 2026’da Londra Merkez Camii ile 180 vaktin tamamında bir dakika içinde, 176’sında birebir örtüştü. Londra takvimindeki son kutuda 31 Ekim yazıyor. Bu kutuyu yalnızca çapraz kontrolden çıkardık. Asıl hesaplamanın sonucu hâlâ 31/186. İki takvimin uyuşması nasıl hesaplandıklarını kanıtlamıyor.")+
  ' <a href="https://www.darussalamcentre.org/prayer-times">Southall</a> · <a href="https://www.iccuk.org/islamic-calendar/ICC_Calendar_2026.pdf?v=1788256257#page=14">London Central Mosque</a> · <a href="calendar/review/london.json">JSON</a></p>'+
  '<h3>'+t("London Unified Prayer Timetable · ","Londra ortak namaz takvimi · ")+'<span id="londonTolerance"></span></h3><p>'+
  t("East London Mosque (ELM) also matched all 186 December 2026 times. Its 2027 timetable matches the London Unified Prayer Timetable (LUPT), including both Asr options. We counted that year once. This overlap does not establish how the London office generated its table.",
  "East London Mosque (ELM) takvimi de Aralık 2026’daki 186 vakitle birebir eşleşti. ELM’nin 2027 takvimi iki ikindi seçeneği dahil Londra ortak takvimiyle (LUPT) aynı. Bu yılı bir kez saydık. Bu örtüşme Londra ofisinin tabloyu nasıl ürettiğini kanıtlamıyor.")+
  '</p><p>'+t("Both profiles use Charing Cross inside the M25. The local trial estimates Fajr and Isha from 2026 seasonal intervals. From 2027 it follows the published allowances of −3 minutes for sunrise, +5 for Dhuhr, +2 for Asr and +3 for Maghrib. The 2031–32 workbooks were checked after choosing the rule. These are projections from the same publisher. This trial stays separate from the MWL score.",
  "İki hesapta da M25 içindeki Charing Cross noktası kullanıldı. Yerel deneme sabah ve yatsıyı 2026’daki mevsimsel sürelerden tahmin ediyor. 2027’den itibaren yayımlanan paylar doğuşta −3, öğlede +5, ikindide +2 ve akşamda +3 dakika. Kuralı belirledikten sonra aynı yayıncının 2031–32 için hesapladığı takvimleri kontrol ettik. Deneme MWL puanına katılmadı.")+
  ' <a href="https://www.eastlondonmosque.org.uk/prayer-times">ELM</a> · <a href="https://londonsalahtimes.com/technical/">LUPT</a> · <a href="https://londonsalahtimes.com/downloads/">Excel</a> · <a href="calendar/review/london-unified.json">JSON</a></p>'+
  '<label>'+t("Asr","İkindi")+' <select id="londonAsr"><option value="standard">'+t("One shadow","Tek gölge")+'</option><option value="hanafi">'+t("Two shadows","Çift gölge")+'</option></select></label>'+
  '<div id="londonUnified"></div><p><a href="#london143">ELM · 2023</a> · <a href="#london82">ELM · 2024</a> · <a href="#london2025">Somers Town · 2025</a> · <code>calculateLondonTimetableTrial({date, madhab})</code></p></section>'+
  '<section class="panel" id="moscowLocalStudy"><h2>'+t("Moscow · local calendar trial","Moskova · yerel takvim denemesi")+' · <span id="moscowLimit"></span>'+'</h2><p>'+
  t("The 2026 trial matched all 2,190 published times within one minute, including 1,786 exact matches. We recovered 1,556 readings. No previous match fell outside one minute, though 57 exact matches moved one minute. January, February and September were checked after choosing the rule. These three months add 534 observations but do not test summer.",
   "2026 denemesinde yayımlanan 2.190 vaktin tamamı bir dakika içinde, 1.786’sı birebir eşleşti. 1.556 vakit daha uydu. Hiçbir eşleşme tolerans dışına çıkmadı, ancak 57 tam eşleşme bir dakika kaydı. Kuralı seçtikten sonra kontrol ettiğimiz ocak, şubat ve eylül 534 ölçüm ekledi. Bu üç ay yaz kuralını sınamıyor.")+
  '</p><div id="moscowLocal"></div><p>'+
  t("The Jan–Apr 2025 regional calendar added 720 times after model selection. All matched within one minute, 527 exactly. Sep–Dec 2025 and Jan, Feb, Sep 2026 are subsets. The 2026 Isha limit goes from 25% to 30% of the modelled night in twelve three-day steps and then back. Transferring this model to May–August 2025 matched only 87 of 123 Isha times. The 2025 trial uses a 30-day linear transition and earlier declination samples. The first five printed times repeat across years on all 365 dates, Isha on 313. Treat them as overlapping evidence.",
   "Modeli seçtikten sonra 2025 bölge takviminden eklediğimiz ocak–nisan döneminde 720 vaktin tamamı bir dakika içinde, 527’si birebir eşleşti. Eylül–Aralık 2025 ve Ocak, Şubat, Eylül 2026 satırları üstlerindeki döneme dahildir. 2026’da yatsı sınırı üçer günlük 12 adımda gecenin %25’inden %30’una çıkıp geri iniyor. Bu model Mayıs–Ağustos 2025’te 123 yatsının yalnız 87’sini tutturdu. 2025 denemesi 30 günlük doğrusal geçiş ve daha erken dik açıklık örnekleri kullanıyor. İki yılda ilk beş vakit 365 gün, yatsı 313 gün aynı basılmış. Bu veriler birbirinden bağımsız değil.")+
  '</p><p>'+t("These rules were inferred from historical tables. DUM RF has not confirmed them. JPL DE421 independently checked the solar inputs under these assumptions. The Moscow trial is optional and limited to the dates shown. The general Russia method is unchanged.",
   "Bu kuralları geçmiş takvimlerden çıkardık. DUM RF kuralları doğrulamadı. Bu varsayımlarla Güneş hesabını JPL DE421 ile ayrıca sınadık. Moskova denemesi seçimlik ve gösterilen dönemlerle sınırlı. Genel Rusya yöntemi değişmedi.")+
  ' <a href="calendar/review/moscow-timetable.json">JSON</a></p><div id="moscowSources"></div></section>'+
  '<section class="panel" id="moscowStudy"><h2>'+t("Moscow · spring timetables","Moskova · ilkbahar takvimleri")+'</h2><p>'+
  t("A reconstructed rule advances Fajr one minute daily from 24 April and delays Isha one minute daily from 26 April. It keeps at least two hours between Fajr and sunrise, and between Maghrib and Isha. Dhuhr and the initial Isha gain one minute. We derived this rule from 2020 and 2021 and then tested it unchanged in April 2026.",
  "Denemede 24 Nisan’dan itibaren sabah her gün bir dakika erkene, 26 Nisan’dan itibaren yatsı bir dakika ileriye alınıyor. Sabah ile doğuş ve akşam ile yatsı arasında en az iki saat tutuluyor. Öğle ve başlangıçtaki yatsıya bir dakika ekleniyor. Kuralı 2020 ve 2021 takvimlerinden çıkardık. Nisan 2026’da değiştirmeden sınadık.")+
  '</p><div id="moscowTable"></div><p>'+
  t("In 2020 and 2021 all 360 readings matched within a minute, with five exact matches moving one minute. In April 2026 both the default and the old trial matched only 58 of 180. The three calendars cannot justify a common rule.",
  "2020 ve 2021’de 360 vaktin tamamı bir dakika içindeydi. Birebir tutan beş vakit bir dakika ayrıldı. Nisan 2026’da varsayılan hesap ve eski deneme yalnızca 58/180 sonuç verdi. Üç takvim ortak bir kuralı desteklemiyor.")+
  ' <a href="https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020">2020</a> · <a href="https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf">2021</a> · <a href="calendar/review/moscow-spring.json">JSON</a></p></section>'+
  '<section class="panel" id="moscow2026"><h2>'+t("Moscow · fixed fraction test","Moskova · sabit pay denemesi")+'</h2><p>'+
  t("We checked 276 dates in nine DUM RF calendars. This earlier test excluded January, February and September. The new comparison covers all twelve months. April is the same sample as above. The first pair combines the monthly rows. Select a month to open its source.",
    "DUM RF’nin dokuz aylık takviminde 276 tarihi kontrol ettik. Bu ilk denemede ocak, şubat ve eylül yoktu. Yeni karşılaştırma on iki ayı da kapsıyor. Nisan yukarıdaki örneklemle aynı. İlk iki satır aylık sonuçların toplamını gösteriyor. Kaynağı açmak için ayı seçin.")+
  '</p><p>'+t("We tested 18° and 15° with a five-minute advance at sunrise and five-minute delays at noon and sunset. We sampled solar declination at the middle and end of the UTC day and capped each twilight at 30% of its modelled night. These choices are hypotheses. The authority publishes times without confirming these parameters.",
    "18° ve 15° ile doğuşu beş dakika erkene, öğle ve akşamı beş dakika ileri almayı sınadık. Güneşin dik açıklığı için UTC gününün ortasını ve sonunu kullandık. İki alacakaranlık süresini de hesaplanan gecenin %30’u ile sınırladık. Bunlar varsayım. Kurum takviminde hesap parametreleri açıklanmıyor.")+
  '</p><h3>'+t("Changing summer rules","Yaz kuralının yıllara göre değişimi")+'</h3><p>'+
  t("In 92 additional Fajr readings from 2023–24, a gradual return to 18° raised three-minute matches from 12 to 92. A safeguard chosen after review recovered one exact match. The same transition reached only 73/184 in summer 2025–26. All six times passed on 1 January 2027 with either recent local model. One winter date cannot validate summer.",
    "2023–24 döneminden 92 ek imsak için 18° hesabına kademeli dönüş üç dakika içindeki eşleşmeleri 12’den 92’ye çıkardı. İncelemeden sonra eklenen kontrol bir birebir eşleşmeyi geri kazandırdı. Aynı geçiş 2025–26 yazlarında yalnız 73/184 eşleşti. 1 Ocak 2027’de iki yakın dönem modeli de altı vakitte üç dakika içinde kaldı. Tek bir kış günü yaz kuralını doğrulamıyor.")+
  ' <a href="https://t.me/DUM_RF/1624">DUM RF · 08/2023</a> · <a href="https://t.me/DUM_RF/2918">06/2024</a> · <a href="https://t.me/DUM_RF/3130">08/2024</a> · <a href="https://t.me/DUM_RF/1684">09/2023</a> · <a href="https://t.me/DUM_RF/3205">09/2024</a> · <a href="calendar/review/september72.json">09 JSON</a> · <a href="https://www.dummo.ru/">01/2027</a> · <a href="calendar/review/moscow57.json">JSON</a></p>'+
  '<div id="moscowCurrentTable"></div><p>'+
  t("The first five events matched on all 276 days. Isha matched on 199 days and lost 14 earlier matches. A quarter-night limit matched 180. Even the best fixed fraction up to half a night permits at most 202 with this geometry. The 77 misses occurred in April, May, July and August. The largest was 25 minutes. We kept the defaults.",
    "İlk beş vakit 276 günün tamamında uydu. Yatsı 199 gün tuttu ve önceki 14 eşleşme kayboldu. Çeyrek gece sınırı 180 gün tuttu. Bu geometriyle yarım geceye kadar herhangi bir sabit payla en fazla 202 gün tutabilir. 77 fark nisan, mayıs, temmuz ve ağustosta görüldü. En büyük fark 25 dakika. Varsayılanları koruduk.")+
  ' <a href="https://new.dumrf.ru/vremia-molitv">ДУМ РФ</a> · <a href="https://www.kakras.ru/calendar/namaz/moskva.html">'+t("Independent reconstruction","Bağımsız hesap denemesi")+'</a> · <a href="calendar/review/moscow-current.json">JSON</a></p></section>'+
  '<section class="panel" id="ammanStudy"><h2>'+t("Jordan · Amman and Zarqa","Ürdün · Amman ve Zerka")+'</h2><p>'+
  t("The committee uses Marka for dawn and sunrise, Sweileh for later prayers. Using mapped locations, the smallest whole-minute adjustments bringing 2–4 January 2026 within tolerance were −6 for sunrise and +1 for Maghrib. These are experimental margins. The two control rows use 39 other dates, not complete years.",
  "Komisyon sabah ve doğuşta Marka’yı, sonraki vakitlerde Süveylah’ı esas alıyor. Haritadaki noktalarla 2–4 Ocak 2026’yı sınır içine alan en küçük tam dakika değişiklikleri doğuşta −6, akşamda +1 oldu. Bu paylar deneysel. İki kontrol satırı diğer 39 tarihi içeriyor. Tam yılları kapsamıyor.")+
  '</p><div id="ammanTable"></div><p>'+
  t("On 17 April 2026 the indexed ministry table reads 04:29 and the trial gives 04:40. We could not verify the scan visually and kept the difference in the score.",
  "17 Nisan 2026 için bakanlık takviminin dizine alınmış metninde 04.29 okunuyor. Deneme 04.40 veriyor. Özgün sayfayı görsel olarak doğrulayamadık ve farkı puanda tuttuk.")+
  ' <a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/%D8%AA%D9%82%D9%88%D9%8A%D9%85_2025_%D8%A7%D9%84%D9%86%D8%B3%D8%AE%D8%A9_%D8%A7%D9%84%D8%A7%D8%AE%D9%8A%D8%B1%D8%A9.pdf#page=3">2025</a> · <a href="https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=112">2026</a> · <a href="https://mapcarta.com/12842026">Marka</a> · <a href="https://mapcarta.com/38918612">Sweileh</a></p>'+
  '<h3>'+t("Extended sample · ","Genişletilmiş örneklem · ")+'<span id="ammanLimit"></span></h3><div id="ammanPreview"></div><p>'+
  t("The 70 dates include the three calibration days. April adds 28 unique dates. We counted 17 April once and omitted 26 April because its heading is unclear. The other unresolved difference is noon on 2 April (12:45 in the index, 12:40 in the trial). Amman and Zarqa share one timetable.",
  "70 tarihe üç ayar günü dahil. Nisan 28 yeni gün ekledi. 17 Nisan’ı bir kez saydık ve başlığı belirsiz 26 Nisan’ı dışarıda bıraktık. Diğer açık fark 2 Nisan öğlesinde. Dizinde 12.45, denemede 12.40 görünüyor. Amman ve Zerka aynı takvimi kullanıyor.")+
  '</p><h4>'+t("Sunrise by reference point","Referans noktasına göre doğuş")+'</h4><p id="ammanModels"></p><p>'+
  t("The height scenarios assume an unobstructed horizon. We have no confirmation that the committee uses this model. Subtracting six minutes at every city would lose five matching sunrises in Irbid and eight in Aqaba at ±3 minutes over 29 April dates.",
  "Yükseklik senaryolarında ufku açık varsaydık. Komisyonun bu modeli kullandığını doğrulayamadık. Her şehirde altı dakika çıkarmak, nisanda incelenen 29 günde ±3 dakika içinde kalan beş İrbid ve sekiz Akabe doğuşunu sınırın dışına taşıyor.")+
  ' <a href="https://carc.gov.jo/sites/default/files/inline-files/aerodrome-chart-icao111.pdf">CARC</a> · <a href="https://aty.sdsu.edu/explain/atmos_refr/dip.html">SDSU</a> · <a href="calendar/review/amman-window.json">JSON</a></p>'+
  '<h4>'+t("February 2026 · Amman and Zarqa","Şubat 2026 · Amman ve Zerka")+'</h4><div id="ammanMonth"></div><p>'+
  t("The full month adds 26 dates. We counted 8 and 10 February only once. The two-point trial matched all 96 sunrises within one minute, including 76 exactly. A separate PyEphem calculation using a solar altitude of −2° also matched all 96 within one minute but only 51 exactly. We could not verify that the committee uses this angle.",
  "Ayın tamamı 26 yeni tarih ekledi. 8 ve 10 Şubat’ı birer kez saydık. İki noktalı denemede 96 doğuşun tamamı bir dakika içinde, 76’sı birebir eşleşti. Güneş yüksekliğini −2° alarak PyEphem ile yaptığımız ayrı hesapta da 96 doğuş bir dakika içindeydi ancak 51’i birebir eşleşti. Komisyonun bu açıyı kullandığını doğrulayamadık.")+
  '</p><p>'+t("On 17, 20, 21, 24 and 26–28 February the indexed Maghrib is ten minutes earlier than the trial and four minutes before modelled sunset at Sweileh. We retained all seven differences. The airport table has an ambiguous clock convention and contributes no prayer times to the score.",
  "17, 20, 21, 24 ve 26–28 Şubat’ta dizindeki akşam saati denemeden on dakika, Süveylah için hesaplanan gün batımından dört dakika erken. Yedi farkı da koruduk. Havalimanı tablosunda saatlerin hangi zaman diliminde verildiği belirsiz olduğundan bu tabloyu puana katmadık.")+
  ' <a href="https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=37">Awqaf · 02/2026</a> · <a href="https://carc.gov.jo/sites/default/files/inline-files/GEN_2.7_Sunrise-Sunset_Tables.pdf#page=2">CARC · GEN 2.7</a> · <a href="calendar/review/amman-month.json">JSON</a></p>'+
  '<h3>'+t("A larger sample in Amman","Amman’da genişletilmiş örneklem")+'</h3><p>'+
  t("The sunrise trial matched all 17 additional March 2025 dates within one minute. It reached 197/201 within three minutes against the ministry index. Substituting four May dates from Iftaa gives 199/201. Only the larger sample pushed this alternative above 99%. The February 28 and March 3 discrepancies remain. We could not verify the printed pages.",
    "Doğuş denemesi Mart 2025’te eklenen 17 günün tamamında bir dakika içinde kaldı. Bakanlık dizininde üç dakika içinde 197/201 eşleşti. Mayıstaki dört gün için İftâ verisini kullanınca sonuç 199/201 oldu. Bu ikinci oran yalnız örneklem büyüdüğü için %99’u geçti. 28 Şubat ve 3 Mart farkları sürüyor. Basılı sayfaları doğrulayamadık.")+
  ' <a href="https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=138">الأوقاف</a> · <a href="https://husna.fm/محلي/إمساكية-رمضان-2025-الأردن">حسنى</a> · <a href="calendar/review/jordan57.json">JSON</a></p>'+
  '<details id="ammanEvidence"><summary>'+t("Seven February discrepancies","Şubat ayındaki yedi fark")+'</summary><p>'+
  t("Amman Arab University covers six dates. Its times are eight or nine minutes later than the ministry index. The ministry scan remains unverified. We kept the original entries and excluded the second source from the score.",
    "Amman Arap Üniversitesi altı tarihi kapsıyor. Saatleri bakanlık dizininden sekiz veya dokuz dakika geç. Bakanlığın taranmış sayfalarını doğrulayamadık. Mevcut kayıtları koruduk, ikinci kaynağı puana katmadık.")+
  ' <a href="https://www.aau.edu.jo/ar/node/9791">جامعة عمان العربية</a></p><div id="ammanSource"></div></details>'+
  '<h4>'+t("Sunrise in Irbid and Aqaba","İrbid ve Akabe’de doğuş")+'</h4><p>'+
  t("Each arrow compares the city calculation with a trial. Losses count earlier matches that moved outside the selected tolerance. April uses a clear horizon at the mapped elevation. In January and July we separately tested a three-minute advance, the only whole-minute shift matching every April sunrise in Aqaba within one minute.",
    "Oklar şehir hesabından denemeye geçişi gösteriyor. Kayıp, seçili sınırın dışına çıkan eski eşleşme sayısı. Nisanda haritadaki rakımla açık ufku denedik. Ocak ve temmuzda ise doğuşu üç dakika erkene aldık. Akabe’de nisan doğuşlarının hepsini ±1 dakikaya getiren tek tam dakika değişikliği buydu.")+
  ' <a href="https://mapcarta.com/Irbid">Irbid</a> · <a href="https://mapcarta.com/Aqaba">Aqaba</a></p><div id="jordanPeers"></div><p>'+
  t("Aqaba on 13 July 2026 reads 05:36 in the ministry index, 05:46 in Almosaly and 05:50 in the solar calendar. We kept the indexed reading pending a scan check. Separate Almosaly comparison for July with the three-minute advance",
    "13 Temmuz 2026’da Akabe için bakanlık dizininde 05.36, Almosaly’de 05.46, astronomik takvimde 05.50 yazıyor. Taramayı doğrulayamadığımız için dizindeki saati koruduk. Üç dakika erkene alınca ayrı Almosaly temmuz karşılaştırması")+
  ' <strong id="aqabaJuly"></strong>. <a href="https://almosaly.com/mawaquit/countries/jordan/aqaba/493/2026/7">Almosaly</a> · <a href="https://web-calendar.org/en/world/asia/jordan/aqaba?menu=sun&amp;month=7&amp;year=2026">Web Calendar</a></p></section>'+
  '<section class="panel" id="moroccoStudy"><h2>'+t("Morocco · east and west horizons","Fas · doğu ve batı ufukları")+'</h2><p>'+
  t("For each city we estimated separate horizon angles from the ministry’s sunrise and Maghrib clocks. In 15 cities October 2026 supplied the angles and November–December supplied the tests. In 25 other municipalities matched by Arabic name, we used 1–7 December and tested 8–31 December. Only the test days enter the table.",
  "Her şehirde bakanlığın doğuş ve akşam vakitlerinden doğu ve batı için ayrı ufuk açıları hesapladık. 15 şehirde 2026 ekim ayını açıları belirlemek, kasım ve aralık aylarını sınamak için kullandık. Arapça adıyla eşleşen 25 başka yerleşimde 1–7 Aralık verisiyle 8–31 Aralık’ı sınadık. Tablo yalnızca sınama günlerini içeriyor.")+
  '</p><div id="horizons"></div><p>'+
  t("In a separate replay of the same 40 places, we used only 1–7 October for calibration. All six events matched within one minute on each of the next 85 days. Sunrise gained 2,517 matches and Maghrib gained 961. No matches left tolerance. We lost 109 exact matches in this replay and 38 in the earlier tests. The samples overlap. The four other clocks are unchanged. The angles require local data. They are neither surveyed terrain nor a national rule. In the separate January 1–9, 2027 check, sunrise improved from 103 to 135 of 135 at ±3 minutes.",
  "Aynı 40 yerleşimde yalnızca 1–7 Ekim ile açıları belirleyip sonraki 85 günü yeniden sınadık. Her vakitte 3.400/3.400 eşleşme elde ettik. Güneş doğuşunda 2.517, akşamda 961 ek vakit toleransa girdi. Hiçbiri çıkmadı. Bu denemede 109, önceki iki denemede 38 birebir eşleşme bir dakika kaydı. Örneklemler örtüşüyor. Diğer dört vakit değişmedi. Bu açılar yerel veri gerektiriyor. Arazi ölçümü veya ulusal bir kural olarak kullanılamaz. 1–9 Ocak 2027 kontrolünde ±3 dakika içindeki doğuşlar 103/135’ten 135/135’e çıktı.")+
  ' <a href="https://www.habous.gov.ma/data/horaires-2026-12.js">Habous</a> · <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://mihrabhq.github.io/mihrab-methods/methods.html#morocco">Mihrab Methods</a> · <a href="calendar/review/morocco-horizons.json">JSON</a></p>'+
  '<h3>'+t("Sunrise in 25 additional towns","25 ek şehirde doğuş")+'</h3><p>'+
  t("For 1–9 January 2027, the same elevation rule raised three-minute matches from 136 to 225 of 225 and one-minute matches from 50 to 174. No exact matches were lost. These are additional GeoNames points. The nine dates do not establish year-round accuracy.",
    "1–9 Ocak 2027’de aynı rakım kuralıyla 225 doğuşta üç dakika içindeki eşleşme 136’dan 225’e, bir dakika içindeki eşleşme 50’den 174’e çıktı. Birebir kayıp yok. Bu ek noktalar GeoNames’ten alındı. Dokuz gün yılın tamamını doğrulamıyor.")+
  ' <a href="https://www.habous.gov.ma/data/horaires-2027-01.js">Habous</a> · <a href="https://download.geonames.org/export/dump/MA.zip">GeoNames</a> · <a href="https://www.opentopodata.org/datasets/srtm/">SRTM</a> · <a href="calendar/review/morocco57.json">JSON</a></p>'+
  '<details id="moroccoStations"><summary>'+t("21 weather stations · October–December 2026","21 meteoroloji istasyonu · Ekim–Aralık 2026")+' · <span id="moroccoStationsLimit"></span></summary><p>'+
  t("We matched 21 of 23 station names to ministry schedules, including Dakhla and Laâyoune. Elevation alone lost 182 sunrise and 709 Maghrib matches at one minute. Separate horizon angles fitted on 1–7 October matched all six events on the next 85 days at every station. This needs local calendars. Some cities overlap earlier tests.",
  "23 istasyonun 21’ini bakanlık takvimleriyle adlarına göre eşleştirdik. Dahla ve Layun da bu grupta. Yalnız yüksekliği hesaba katınca 182 doğuş ve 709 akşam vakti bir dakika sınırının dışına çıktı. 1–7 Ekim verisinden belirlenen ayrı ufuk açıları sonraki 85 günde her istasyonda altı vakte de uydu. Bu yöntem yerel takvim gerektiriyor. Bazı şehirler önceki testlerle ortak.")+
  '</p><div id="moroccoStationsTable"></div><p><a href="https://www.hcp.ma/file/235415/#page=32">HCP · 2-1</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-12.js">Habous</a> · <a href="calendar/review/ma45.json">JSON</a></p></details>'+
  '<h3>'+t("Selective calibration · ","Seçici ayar · ")+'<span id="moroccoLimit"></span></h3><p>'+
  t("For each direction we use the fitted angle only if all seven initial times miss by more than one minute on the same side. We score subsequent days through December in 40 places. The three periods overlap. With the October start, selective calibration preserves all exact matches and recovers 1,053 sunrises at ±3 minutes. It misses some smaller discrepancies. These trials require prior local data and do not enter the default score.",
  "Her yön için ilk yedi günün tamamında aynı yönde bir dakikayı aşan fark varsa o yönün açısını kullanıyoruz. 40 yerleşimde sonraki günleri aralık sonuna kadar ölçtük. Üç dönem örtüşüyor. Ekim başlangıcında seçici ayar tüm birebir eşleşmeleri korudu ve 1.053 doğuşu ±3 dakika içine aldı. Bazı küçük farklar kaldı. Önceden yerel veri gerektiren bu denemeler varsayılan puana dahil değil.")+
  ' <a href="calendar/review/morocco-selective.json">JSON</a> · <a href="calendar/review/morocco-rolling.json">'+t("85 overlapping starts, same season","Aynı mevsimde 85 örtüşen başlangıç")+'</a></p><div id="moroccoPreview"></div>'+
  '<h3>'+t("Keep close matches · ","Yakın eşleşmeleri koruma · ")+'<span id="moroccoGuardLimit"></span></h3><p>'+
  t("We used 1–7 October 2026 to estimate two local horizons. For each later date we kept the default sunrise or Maghrib if it was within 60 seconds of the corresponding unrounded estimate. The other four events stayed unchanged.",
    "1–7 Ekim 2026 verisiyle iki yerel ufku tahmin ettik. Sonraki her gün doğuş ve akşamı ayrı değerlendirdik. Varsayılan vakit yuvarlanmamış tahmine 60 saniye veya daha yakınsa koruduk. Diğer dört vakit değişmedi.")+
  '</p><div id="moroccoGuard"></div><p>'+
  t("We chose the rule on 40 locations and tested it separately in Tiflet, Martil, Azrou and Midelt. Through 31 December all 2,040 readings at these four sites were within a minute. No exact matches were lost in either sample. The 85 overlapping starts reuse dates. We have no other season to validate this result.",
    "Kuralı 40 konumda belirledik. Tiflet, Martil, Azrou ve Midelt’te ayrıca sınadık. Bu dört şehirde 31 Aralık’a kadar 2.040 vaktin tamamı bir dakika içindeydi. İki grupta da birebir eşleşme kaybı olmadı. 85 başlangıç aynı tarihleri tekrar kullanıyor. Başka mevsimde henüz doğrulamadık.")+
  '</p><p><code>calculateMoroccoTimetableTrial</code> · '+t("Requires seven earlier days of GMT clocks from the same place. Excluded from the default score.",
  "Aynı konumdan önceki yedi günün GMT vakitlerini gerektirir. Varsayılan puana dahil edilmedi.")+
  ' <a href="calendar/review/morocco-guard.json">40 · JSON</a> · <a href="calendar/review/morocco-extra.json">4 · JSON</a></p>'+
  '<h3>'+t("15 catalog cities · ","15 katalog şehri · ")+'<span id="maCatalogLimit"></span></h3><p>'+
  t("These 15 cities overlap the 40 above. Beni Mellal, Khouribga and Oujda account for 234 of the 274 default sunrise differences beyond three minutes. The ministry files have no separate Salé row.",
  "Bu 15 şehir yukarıdaki 40 konuma dahil. Varsayılan doğuş hesabında üç dakikayı aşan 274 farkın 234’ü Beni Mellal, Huribga ve Vücde’deydi. Bakanlık dosyalarında Salé için ayrı satır yok.")+
  '</p><p><code>calculateMoroccoCatalogTrial</code> · '+t("We kept the default on 1 October 2026, used angles estimated from that day for 2–7 October and from the first week for 8 October–31 December. Only the first day had errors over one minute. Across all dates, 1,369 of 1,380 sunrises and 1,378 sunsets matched within one minute. Every exact match survived. Some cities individually fall below 99%. This historical trial does not change the default score.",
  "1 Ekim 2026’da varsayılanı koruduk. 2–7 Ekim’de ilk günden, 8 Ekim–31 Aralık’ta ilk haftadan hesaplanan açıları kullandık. Bir dakikayı aşan farklar yalnız ilk gündeydi. Tüm tarihlerde 1.380 doğuşun 1.369’u ve 1.380 akşamın 1.378’i bir dakika içinde kaldı. Birebir eşleşmeler korundu. Bazı şehirler tek başına %99’un altında. Geçmiş dönem denemesi varsayılan puanı değiştirmiyor.")+
  ' <a href="https://www.habous.gov.ma/data/horaires-2026-10.js">Habous 10/2026</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-11.js">11/2026</a> · <a href="https://www.habous.gov.ma/data/horaires-2026-12.js">12/2026</a> · <a href="calendar/review/morocco-catalog.json">JSON</a></p><details id="maCities"><summary>'+t("Compare 15 cities","15 şehri karşılaştır")+'</summary><div id="maCatalog"></div></details></section>'+
  '<section class="panel" id="algeriaStudy"><h2>'+t("Algeria · Maghrib in 1448 AH","Cezayir · Hicrî 1448 akşam vakti")+'</h2><p>'+
  t("The Ministry calendars cover 16 June 2026 through 5 June 2027. All 710 Maghrib times were three or four minutes after rounded sunset. An Algerian study describes a three-minute allowance for elevation differences. Adding it recovered all 710 readings. The other five events stayed unchanged.",
   "Bakanlığın iki takvimi 16 Haziran 2026 ile 5 Haziran 2027 arasını kapsıyor. 710 akşamın tamamı yuvarlanmış gün batımından üç veya dört dakika sonraydı. Cezayir’de yayımlanan çalışma, yükseklik farkları için üç dakika pay verildiğini açıklıyor. Bu pay 710 akşam farkını giderdi. Diğer beş vakit değişmedi.")+
  '</p><div id="dzYear"></div><p>'+
  t("The 626 additional dates exclude the earlier 84 controls. They are a subset of the two cities. PyEphem independently checked all 4,260 results with the same margin. This default applies to the Algeria method in Africa/Algiers unless a different country is specified. We have no direct calendar test for every city.",
   "Ek 626 konum-gün, ilk 84 gözlem çıkarıldıktan sonra iki şehirden kalan alt kümedir. Aynı payla 4.260 sonucu PyEphem üzerinden bağımsız olarak kontrol ettik. Bu varsayılan, farklı ülke belirtilmedikçe Africa/Algiers saat diliminde Cezayir yöntemine uygulanıyor. Her şehir için doğrudan takvim kontrolümüz yok.")+
  ' <a href="https://asjp.cerist.dz/en/downArticle/728/17/2/220114#page=2">2019 · 62</a> · <a href="calendar/review/algeria-year.json">JSON</a></p></section>'+
  '<section id="experiments" class="panel"><h2>'+t("Alternative profiles","Alternatif profiller")+'</h2><p>'+
  t("Experimental results use ±1 minute.","Deneme sonuçlarında tolerans ±1 dakikadır.")+'</p><p id="trialIntro"></p><div id="previewTable"></div>'+
  '<h3 id="dohaStudy">Doha · NPZJS · <span id="dohaWindow"></span></h3><p>'+
  t("On 25 February and 17 March 2026 both Maghrib and Isha were four minutes early. The printed gap was 90 minutes throughout all 237 dates. The evening preview moves both times three minutes later and retains every other clock. All six events then matched within two minutes. The full Doha profile reached one minute but moved 20 exact dawns by a minute.",
    "25 Şubat ve 17 Mart 2026’da akşam ve yatsı dört dakika erkendi. Basılı saatlerin arası 237 günde de 90 dakikaydı. Akşam önizlemesi yalnız bu iki vakti üç dakika geciktirdi. Böylece altı vakit de iki dakika içinde kaldı. Tüm Doha profili bir dakikaya ulaştı ancak 20 birebir sabahı bir dakika kaydırdı.")+
  '</p><div id="dohaPreview"></div><p>'+
  t("At two alternative city points the four original misses disappeared at ±3 minutes. The evening preview then lost 12 and 10 one-minute matches per evening event across the controls. The publisher does not confirm the catalog point or a three-minute rule. Use the local preview only for comparison.",
    "İki alternatif şehir noktasında ilk dört sapma ±3 dakikada ortadan kalktı. Ancak akşam önizlemesi kontrol aylarında bu noktalarda akşam ve yatsının her birinde sırasıyla 12 ve 10 eski ±1 dakika eşleşmesini kaybetti. Kurum katalog noktasını veya üç dakika kuralını doğrulamıyor. Yerel önizlemeyi karşılaştırma için kullanın.")+
  '</p><h4>'+t("Sunset rounding at three Doha points","Doha’da üç noktada gün batımı yuvarlaması")+'</h4><p>'+
  t("With the default at NPZJS, Maghrib and Isha each matched 88/90 within three minutes in the original sample and 235/237 in the expanded sample. The same two dates still miss. For the trial, keep the full Doha morning and afternoon settings, round sunset up to the next whole minute, add two minutes and place Isha 90 minutes later. Each event matched within one minute at all three points on 237 dates, including the 30 Safar dates held back from rule selection. These are three replays of the same calendar. PyEphem sunset differed by less than 3.13 seconds. At NPZJS exact matches per evening event rose from 60 to 143, but 16 previously exact readings moved by one minute. This experiment is separate from the library options.",
  "NPZJS noktasında varsayılan hesabın ±3 dakika uyumu akşam ve yatsının her birinde ilk örneklemde 88/90, genişletilmiş örneklemde 235/237 oldu. Aynı iki tarih hâlâ sınırın dışında. Denemede tüm Doha profilinin ilk dört vaktini koruduk. Gün batımını tam dakikaya yukarı yuvarlayıp iki dakika ekledik. Yatsıyı 90 dakika sonraya koyduk. Kuralı seçtikten sonra sınadığımız 30 Safer günü dahil 237 tarihte, üç noktada da her vakit bir dakika içinde kaldı. Üç hesap aynı takvimi kullanıyor. PyEphem ile gün batımı farkı 3,13 saniyenin altında. NPZJS noktasında akşam ve yatsının her birinde birebir uyum 60’tan 143’e çıktı, ancak 16 eski tam eşleşme bir dakika kaydı. Bu deneme kütüphaneye eklenmedi.")+
  '</p><div id="dohaPoints"></div><p><a href="https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20DHUL%20HIJJA%20NEW%20BG%20AR%201447%20OK_compressed.pdf">Dhul Hijja 1447</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20moharram%201448_organized.pdf">Muharram 1448</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/2%29%20Safar%201448.pdf">Safar 1448</a> · '+
  ' <code>regionalProfile: "doha-evening"</code> · <a href="https://www.qatarch.com/public/uploads/orginal/emsakia/emsakya.pdf">QCH 1447</a> · <a href="https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf">QCH 1448</a> · <a href="https://mapcarta.com/Doha/Map">Mapcarta</a> · <a href="https://latlong.info/qatar/doha/doha">LatLong</a> · <a href="calendar/review/doha-windows.json">JSON</a></p>'+
  '<h3 id="singaporeStudy">'+t("Singapore · September 2025 Asr","Singapur · Eylül 2025 ikindileri")+'</h3><p>'+
  t("The fasting-date trial was two minutes early on 5, 16, 17 and 18 September 2025. In January and February of that year the previous day’s upward-rounded Asr matched 55 of 59 printed minutes exactly, compared with 38 on the same day. Only 2025 showed this pattern.",
   "Oruç günlerini hesaba katan denemede 5, 16, 17 ve 18 Eylül 2025 ikindileri iki dakika erken çıktı. O yıl ocak ve şubattaki 59 ikindinin 55’inde önceki günün yukarı yuvarlanan hesabı, 38’inde aynı günün hesabı birebir uydu. Önceki gün yalnız 2025’te daha iyi sonuç verdi.")+
  '</p><div id="sgLocal"></div><p>'+
  t("For 2025 only, we delayed Asr by one minute when the previous day’s nearest minute was later than today’s upward-rounded time. Of 24 changes, 20 became exact and four moved within a minute. The local trial matched 8,766 of 8,766 readings within one minute over four years. Against the default, 463 previously exact readings moved by a minute. The default is unchanged.",
   "Yalnız 2025’te, önceki gün en yakın dakikaya yuvarlanan ikindi bugünün yukarı yuvarlanmış saatinden geçse bir dakika ekledik. Değişen 24 ikindinin 20’si tam eşleşti, dördü bir dakika sınırına girdi. Yerel denemede dört yılın 8.766 vaktinin tamamı bir dakika içinde kaldı. Varsayılan hesaba göre 463 tam eşleşme bir dakika kaydı. Varsayılanı değiştirmedik.")+
  '</p><p>'+t("The same rule loses 22 matches in the other years. The largest delay from the independent JPL one-shadow calculation is 90.971 seconds. This is a retrospective calendar estimate. MUIS publishes the clocks and fasting dates. Its use of this rule is unconfirmed.",
   "Aynı kural diğer yıllarda 22 eşleşme kaybettiriyor. JPL ile bağımsız hesaplanan tek gölge vaktine göre en büyük gecikme 90,971 saniye. Bu deneme geçmiş takvimi tahmin ediyor. MUIS saatleri ve oruç tarihlerini yayımlıyor. Bu kuralı kullandığını doğrulayamadık.")+
  ' <a href="calendar/review/singapore-timetable.json">JSON</a></p><p>'+t("MUIS fasting dates","MUIS oruç tarihleri")+' · <span id="singaporeFasting"></span></p>'+
  '<details id="singaporeShadow"><summary>'+t("Same-day Asr · within one minute","Aynı günün verisiyle ikindi · ±1 dakika")+'</summary><p>'+
  t("We corrected both shadow measurements for parallax and atmospheric refraction. We chose the latest whole minute no more than 57 seconds after the crossing. We selected 57 seconds on this sample. Of 1,826 afternoons, 1,823 matched within one minute and 210 previously exact results moved. On 17 and 18 September 2025, no whole minute satisfied both the timetable tolerance and a 60-second limit from the independent refracted calculations.",
  "İki gölge ölçümüne de paralaks ve atmosferik kırılma düzeltmesi uyguladık. Geçişten en fazla 57 saniye sonraki son tam dakikayı aldık. 57 saniyeyi bu örneklemde seçtik. 1.826 ikindinin 1.823’ü bir dakika içinde kaldı, önceden birebir eşleşen 210 sonuç değişti. 17 ve 18 Eylül 2025’te hem takvime bir dakika içinde uyan hem de bağımsız kırılmalı hesaplara en fazla 60 saniye uzaklıkta olan bir tam dakika yoktu.")+
  '</p><div id="singaporeShadowTable"></div><p><a href="https://www.muis.gov.sg/resources/islamic-calendar/">MUIS</a> · <a href="https://gml.noaa.gov/grad/solcalc/calcdetails.html">NOAA</a> · <a href="calendar/review/sg45.json">JSON</a></p></details>'+
  '<p>'+t("Separate check for 2023 using the archived MUIS calendar and fasting dates from 23 March through 21 April. Without retuning, the trial gained 284 matches within one minute and lost none. It moved 108 exact readings by one minute. Extending the 2025 Asr delay would break 12 matches.",
   "Ayrı 2023 kontrolünde arşivdeki MUIS takvimini ve 23 Mart–21 Nisan oruç günlerini kullandık. Ayarları değiştirmeden bir dakika içinde 284 eşleşme kazandık, kayıp olmadı. Birebir tutan 108 vakit bir dakika kaydı. 2025 ikindi gecikmesi bu yıla taşınırsa 12 eşleşme bozuluyor.")+
  ' <a href="https://web.archive.org/web/20230811111847id_/https://www.muis.gov.sg/-/media/Files/Corporate-Site/Prayer-Timetable-2023.ashx">MUIS 2023</a> · <a href="https://www.muis.gov.sg/resources/media-releases/22-mar-23-ramadan-announcement_eng/">Ramadan</a> · <a href="https://www.muis.gov.sg/resources/media-releases/20-apr-23-syawal-announcement_eng/">Syawal</a></p><div id="singaporeControl"></div>'+
  '<details id="sgDateStudy"><summary>'+t("Singapore and Malaysia · does the calendar date explain Asr?","Singapur ve Malezya · ikindi farkını takvim tarihi açıklıyor mu?")+'</summary><p>'+
  t("For each year we chose the solar date with the most exact January and February Asr matches. The table counts exact matches on the remaining 306 days. We kept each printed date’s fasting rule and omitted the 2025 Singapore delay. These calendars had already been studied.",
  "Her yıl ocak ve şubat ikindilerinde en çok birebir eşleşen Güneş hesabı tarihini seçtik. Tabloda kalan 306 günün birebir eşleşmeleri var. Oruç kuralında basılı tarihi koruduk. Singapur’a özel 2025 ikindi gecikmesini uygulamadık. Bu takvimler daha önce incelendi.")+
  '</p><div id="sgDateRows"></div><p>'+t("In Singapore, using the adjacent day for all six events gave 9,241 exact matches out of 10,956. It lost 689 exact matches from the local trial. On 334 days Asr moved more than 60 seconds away from the requested day’s airless one-shadow time. In both Malaysian zones the same day won every year. We kept the requested date.",
  "Singapur’da komşu günün hesabı altı vakitte 10.956 saatin 9.241’ine birebir uydu. Yerel denemeye göre 689 birebir eşleşme kayboldu. 334 ikindi, istenen günün kırılmasız tek gölge vaktinden 60 saniyeden fazla uzaklaştı. Malezya’nın iki bölgesinde de her yıl aynı gün daha iyi sonuç verdi. İstenen tarihi koruduk.")+
  '</p><p>'+t("The first three columns after the year use the requested day. We rounded Asr upward after calculating the noon and afternoon shadows with the same atmospheric assumptions. The counts show matches within ±1 minute of print. DE421 and PyEphem gave identical annual totals. Both refraction models still missed 17 and 18 September 2025. The final two columns measure the separate date shift.",
  "Yıldan sonraki ilk üç sütunda istenen günü kullandık. Öğle ve ikindi gölgelerini aynı atmosfer varsayımıyla hesaplayıp ikindiyi yukarı yuvarladık. Sayılar basılı saate ±1 dakika içinde uyan ikindileri gösteriyor. DE421 ve PyEphem aynı yıllık toplamları verdi. İki kırılma modelinde de 17 ve 18 Eylül 2025 sınır dışında kaldı. Son iki sütun ayrı tarih kaydırma denemesini gösteriyor.")+
  '</p><div id="sgShadowRows"></div><p><a href="https://www.muis.gov.sg/resources/islamic-calendar/">MUIS</a> · <a href="https://www.e-solat.gov.my/">JAKIM</a> · <a href="https://rhodesmill.org/skyfield/positions.html#adjusting-altitude-for-atmospheric-refraction">Skyfield</a> · <a href="calendar/review/singapore-date-window.json">JSON</a></p></details>'+
  '<details id="sgNoonDetail"><summary>'+t("Dhuhr across Singapore · 2024–27","Singapur’da konuma göre öğle · 2024–27")+'</summary><p>'+
  t("We reused the same 1,461 MUIS noon readings at four points. Rounding local transit up and adding a minute lost three prior matches at Tuas Link. It missed 40 readings at Changi Airport. The calendar trial uses the catalog point QWGZH throughout.",
   "Aynı 1.461 MUIS öğle saatini dört noktada sınadık. Yerel meridyen geçişini yukarı yuvarlayıp bir dakika ekleyince Tuas Link’te üç eşleşme kayboldu. Changi Havalimanı’nda 40 saat tolerans dışında kaldı. Takvim denemesi her satırda katalogdaki QWGZH noktasını kullanıyor.")+
  '</p>'+singaporeNoon()+'<p>'+
  t("The last column compares the fixed reference with each local JPL transit. The smallest margin was 7.669 seconds. At Tuas Link 43 exact matches became one minute apart using the fixed reference. Four points cannot establish island-wide coverage.",
   "Son sütun sabit referansı her noktadaki JPL meridyen geçişiyle karşılaştırıyor. En küçük pay 7,669 saniye. Tuas Link’te sabit referans 43 tam eşleşmeyi bir dakika kaydırdı. Dört nokta adanın tamamını doğrulamıyor.")+
  ' <a href="calendar/review/singapore-noon.json">JSON</a></p></details><h3 id="tunisStudy">'+t("Tunisia · eight locations","Tunus · sekiz konum")+'</h3><p>'+
  t("In Tunis on the 19th of every month in 2026 the national institute’s Dhuhr followed solar transit by seven minutes and Maghrib followed sunset by two. With the Ramadan bulletin we obtained 40 evenings and 12 readings for each other event. We used Sobh for Fajr and counted overlapping evenings only once.",
  "Ulusal Meteoroloji Enstitüsünün başkentte 2026’da her ayın 19’unda yayımladığı öğle vakti meridyen geçişinden yedi dakika, akşam vakti gün batımından iki dakika sonra geldi. Ramazan bülteniyle birlikte akşam için 40, diğer vakitlerin her biri için 12 ölçüm elde ettik. Sabah için Sobh sütununu kullandık. Çakışan akşamları bir kez saydık.")+
  '</p><p>'+t("For Tunis alone the local default improved agreement from 48/100 to 100/100. The table includes four dates in each of seven other locations. Both coordinate sets use the same clocks. We count the INM points once in the main report.",
  "Yalnız başkentte yerel varsayılanla uyum 48/100’den 100/100’e çıktı. Tabloya yedi konumun her birinden dört tarih daha dahil. İki koordinat setinde de aynı vakitleri kullandık. Ana rapora yalnız enstitünün noktalarını bir kez kattık.")+'</p><div id="tnSites"></div><p>'+
  ' <a href="https://www.meteo.tn/ar/heures-prieres">INM · أوقات الصلاة</a> · <a href="https://www.meteo.tn/ar/lever-coucher-soleil">INM · شروق الشمس وغروبها</a> · <a href="calendar/review/tunis-inm.json">Tunis</a> · <a href="calendar/review/tunisia-sites.json">JSON</a></p>'+
  '<p>'+t("We gained 103 matches without losing any exact or one-minute matches. Of 18 remaining differences, one is Bizerte Fajr on June 21 and one is Kairouan Maghrib on March 20. The other 16 are in Gafsa. The printed Kairouan evening margin varied between three and four minutes.",
  "Birebir veya bir dakika içindeki hiçbir eşleşmeyi kaybetmeden 103 vakit kazandık. Kalan 18 farktan biri 21 Haziran Bizerte sabahı, biri 20 Mart Kayrevan akşamı. Diğer 16 fark Gafsa’da. Kayrevan’da basılı akşam payı üç ile dört dakika arasında değişti.")+
  '</p><h4 id="gafsaStudy">'+t("Gafsa · testing the horizon","Gafsa · ufuk denemesi")+'</h4><p>'+
  t("At 314 m a spherical Earth gives a horizon dip of 0.569°. Applying that dip to dawn, sunrise, sunset and dusk gave 24/24 across all six events in the first four days and 24/24 on four separate dates in January, April, July and October. At both the INM and catalog points, 42/48 matched exactly. Only the first four dates also appear in the main table, with default settings.",
  "314 metre rakımda küresel Dünya modeli ufuk için 0,569° alçalma veriyor. Bu açıyı tan, doğuş, batış ve alacakaranlık hesabına eklediğimizde altı vakitte ilk dört günde 24/24, ocak, nisan, temmuz ve ekimde seçtiğimiz dört ayrı günde de 24/24 elde ettik. Enstitü ve katalog noktalarında ayrı ayrı 42/48 birebir eşleşti. Ana tabloda yalnız ilk dört tarih varsayılan ayarla yer alıyor.")+
  '</p><p>'+t("PyEphem independently matched the four affected events exactly 32/32 in Gafsa. In Kairouan the same geometric model lost four twilight matches. A site’s elevation alone does not measure its visible horizon. The default retains its original horizon.",
  "PyEphem ile bağımsız hesap Gafsa’da etkilenen dört vakitte 32/32 birebir eşleşti. Aynı geometrik model Kayrevan’da dört tan ve alacakaranlık eşleşmesini kaybettirdi. Rakım tek başına görünen ufku belirlemiyor. Varsayılan ufuk hesabı değişmedi.")+
  ' <a href="https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154">SAT · 154</a> · <a href="calendar/review/gafsa.json">AzanAir</a> · <a href="calendar/review/tunisia-horizon.json">PyEphem</a> · <a href="calendar/review/gafsa-control.json">'+t("Separate dates","Ayrı tarihler")+'</a></p>'+
  '<h4>'+t("Three INM points","Üç enstitü noktası")+' · <span id="tnYearLimit"></span></h4><p>'+
  t("At Gafsa and Bizerte the trial applies the geometric dip to all four light transitions. Kairouan uses all four in 2025 and Maghrib alone in 2026. The SAT approximation lists an elevation term for sunrise and sunset. Our event selection is empirical. PyEphem uses the same assumptions and each date counts once.",
  "Gafsa ve Bizerte’de geometrik ufuk alçalmasını sabah, doğuş, akşam ve yatsıya uyguladık. Kayrevan’da 2025 için dört vakti, 2026 için yalnız akşamı değiştirdik. SAT yaklaşımında rakım terimi doğuş ve batış için veriliyor. Hangi vakitlere uygulayacağımızı örneklerden belirledik. PyEphem aynı varsayımları kullanıyor. Her tarihi bir kez saydık.")+
  '</p><div id="tnMixed"></div><p>'+
  t("In the original eight-site sample we used the trial on just 12 location-days. Agreement within a minute rose from 250 to 268 of 268 observed times. All 144 exact matches survived. The 28 additional Ramadan rows contain Maghrib only. These dates informed the model, so the main score remains unchanged.",
  "İlk sekiz konumluk örnekte denemeyi yalnız 12 konum-günde kullandık. Bir dakika içindeki uyum 250/268’den 268/268’e çıktı. Önceki 144 birebir eşleşme korundu. Ek 28 Ramazan gününde yalnız akşam vakti var. Modeli seçerken bu örnekleri kullandığımız için ana puanı değiştirmedik.")+
  ' <a href="calendar/review/tunisia-mixed.json">JSON</a></p><p>'+
  t("The 2026 Kairouan evening-only rule matched 21/24 when carried back to 2025. Using all four crossings for 2025 brought that to 24/24. On four further dates chosen after this change, 15 January and 15 July of both years, the year-specific trial matched 24/24 within one minute. No official rule change has been confirmed.",
  "Kayrevan’da yalnız akşamı değiştiren 2026 kuralı, 2025’e uygulandığında 21/24 tuttu. 2025’te dört vakti birlikte değiştirmek sonucu 24/24’e çıkardı. Bu ayrımdan sonra seçilen dört tarihte, her iki yılın 15 Ocak ve 15 Temmuz günlerinde, 24 vaktin tamamı bir dakika içinde kaldı. Kurumun kural değiştirdiğine dair doğrulama yok.")+
  '</p><div id="tnYears"></div><p><code>calculateTunisiaTimetableTrial({date, site})</code> · <a href="calendar/review/tunisia-years.json">JSON</a> · <a href="https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=37">SAT §5</a></p>'+
  '<h3 id="moonOptions">'+t("Moonsighting · match the provider option","Moonsighting · sağlayıcının seçeneğiyle eşleştirme")+'</h3><p>'+
  t("The London archive uses option 2. Matching it with method-2 improves one-minute agreement from 1,197 to 2,190 of 2,190. Across four cities, each option matched its corresponding profile within one minute throughout. The three options repeat the same 1,460 city-days. Ten previously exact readings moved by a minute. This comparison excludes polar sites.",
    "Londra arşivinde 2 numaralı seçenek kullanılmış. method-2 ile bir dakika içindeki eşleşme 1.197’den 2.190’ın tamamına çıktı. Dört şehirde her seçenek karşılık gelen profille bir dakika içinde tam uydu. Üç seçenek aynı 1.460 şehir-günü tekrar ediyor. Önceden birebir tutan on vakit bir dakika kaydı. Bu karşılaştırma kutup bölgelerini kapsamıyor.")+
  ' <a href="https://www.moonsighting.com/pray.php">Moonsighting</a> · <a href="https://www.moonsighting.com/praytable.php?year=2026&amp;tz=Europe/London&amp;lat=51.521648&amp;lon=-0.1067255&amp;method=2&amp;both=false&amp;time=0">London 2026 · Asr(S)</a> · <a href="calendar/review/profile-controls.json">JSON</a></p><div id="moonModeRows"></div>'+
  '<details id="winter74"><summary>'+t("Polar winter · when the printed order cannot fit","Kutup kışı · basılı sıranın korunamadığı günler")+'</summary><p>'+
  t("Of 192 Hanafi Asr misses beyond three minutes in the first three calendars, 166 had the Sun below the horizon at transit. On 20 the target was at most 16 arcminutes above the horizon. On six a full-disc crossing rounded to the printed Dhuhr minute or earlier. We kept every row. The three geometry columns classify misses at ±3 throughout.",
    "İlk üç takvimde üç dakikayı aşan 192 Hanefî ikindisinin 166’sında Güneş öğleyin ufkun altındaydı. 20’sinde hedef yükseklik en fazla 16 yay dakikasıydı. Altısında tam disk koşulunu sağlayan geçiş basılı öğle dakikasına veya daha erkene yuvarlandı. Bütün satırları koruduk. Üç geometri sütunu her zaman ±3 dışındaki farkları sınıflandırır.")+
  '</p><div id="winter74Rows"></div><p>'+t("Order conflicts count printed Hanafi Asr times at least five minutes after the same evening’s Isha. Moving both by three minutes still leaves no room for Maghrib between them. In Longyearbyen each year has at least 21 conflicts. At 99% each event can miss only three days per year.",
    "Sıra çelişkisi, basılı Hanefî ikindisinin aynı akşamın yatsısından en az beş dakika sonra olduğu günleri sayar. İki vakti de üçer dakika kaydırınca bile araya akşam vakti sığmıyor. Longyearbyen’de her yıl en az 21 çelişki var. %99 hedefi vakit başına yılda yalnızca üç gün kayba izin veriyor.")+
  '</p><p>'+t("Separately, red-hanafi-local-asr checks real local shadows from 55° N. It moved 287 times by one minute. Agreement within a minute rose from 1,786 to 1,949 of 2,557. No error grew. The three-minute total stayed at 1,958. Estimated polar times were unchanged.",
    "Ayrı bir deneme olan red-hanafi-local-asr, 55° kuzeyden itibaren gerçek yerel gölgeleri kontrol eder. 287 ikindi bir dakika değişti. 2.557 ikindide bir dakika içindeki eşleşmeler 1.786’dan 1.949’a çıktı. Hiçbir fark büyümedi. Üç dakika içinde kalanların sayısı 1.958 olarak korundu. Takdir edilen ikindiler değişmedi.")+
  '</p><p>'+t("Four additional annual tables gave 1,001 of 1,460 within one minute, up from 866. Across all 578 catalog sites from 55° N in 2025–28, only Longyearbyen and Sveagruva changed. Of 565 changes, 564 were within 60 seconds of the independent JPL calculation. In Sveagruva on 17 August 2027 the trial matched the printed 18:45, 60.03 seconds later than JPL. The guard checks the library’s moving Sun.",
    "Dört ek yıllık tabloda 1.460 ikindiden bir dakika içinde kalanların sayısı 866’dan 1.001’e çıktı. 2025–28 döneminde 55° kuzeyden itibaren 578 katalog konumundan yalnız Longyearbyen ve Sveagruva değişti. 565 değişikliğin 564’ü bağımsız JPL hesabına 60 saniye içinde uydu. 17 Ağustos 2027’de Sveagruva’da deneme, basılı 18.45 ile aynı ve JPL’den 60,03 saniye geçti. Sınır kontrolü kütüphanenin hareketli Güneş hesabını kullanır.")+
  ' <a href="calendar/review/holdout74.json">'+t("Additional calendars","Ek takvimler")+'</a> · <a href="calendar/review/polar74.json">'+t("Catalog replay","Katalog taraması")+'</a>'+
  '</p><p><a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="https://www.moonsighting.com/faq_pt.html">FAQ 1.2</a> · <a href="calendar/review/winter74.json">JSON</a></p></details>'+
  '<details id="moon112"><summary>'+t("General or red twilight in Accra, Quito and Manila","Akra, Quito ve Manila’da genel ve kızıl şafak")+'</summary><p>'+
  t("Across 1,096 dates, changing the committee setting from 0 to 2 moved Isha by more than three minutes every day. The other clocks, including both Asr columns, were identical. Predictions were saved before downloading the six calendars. Each row uses its stated twilight setting.",
    "Komite seçeneğini 0’dan 2’ye alınca 1.096 günün her birinde yatsı üç dakikadan fazla değişti. İki ikindi sütunu dahil diğer saatler aynı kaldı. Tahminleri altı takvimi indirmeden önce kaydettik. Her satır belirtilen şafak seçeneğiyle karşılaştırıldı.")+
  '</p><div id="moon112Rows"></div><p>'+t("The three catalog IDs retain General twilight. Only the noon and sunset margins change. A separate DE421 check covered 5,478 location-days in 2026–30. These observations do not replace the London comparison.",
    "Üç katalog kimliğinde genel şafak korundu. Yalnız öğle ve akşam payları değişti. Ayrı DE421 kontrolü 2026–30 döneminde 5.478 konum-gününü kapsadı. Londra karşılaştırması ayrı kaldı.")+
  ' <a href="calendar/review/moon112.json">JSON</a></p></details>'+
  '<details id="moon88"><summary>'+t("General twilight · verified catalog margins","Genel şafak · doğrulanmış katalog payları")+'</summary><p>'+
  t("For 25 exact catalog points in 2026–30, the local calculation adds five minutes to solar noon and three to sunset. It keeps General twilight and the selected Asr. Point calculations, named profiles and polar cities keep their existing rules.",
    "2026–30 döneminde doğrulanmış 25 katalog noktasında yerel hesap, güneş öğlesine beş ve batışa üç dakika ekliyor. Genel şafak ve seçilen ikindi korunuyor. Koordinat hesabı, adlandırılmış profiller ve kutup şehirleri aynı kalıyor.")+
  '</p><div id="moon88Rows"></div><p>'+t("We saved the predictions before obtaining these three option 0 calendars. Both Asr columns and all other times agreed within one minute over 1,096 days. The separate DE421 check covered 34,694 days for noon and sunset. It does not extend calendar coverage.",
    "Bu üç takvimi almadan önce öğle ve akşam tahminlerini kaydettik. Komitenin 0 seçeneğinde 1.096 gün boyunca iki ikindi sütunu ve diğer vakitler bir dakika içinde uyuştu. Öğle ve batış için ayrı DE421 kontrolü 34.694 gün kapsıyor. Bu günleri takvim örneklemine eklemedik.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;catalogId=5ZFPR&amp;date=2027-01-01">London · 2027</a> · <a href="'+urlFor("calculator.html")+'&amp;catalogId=D8F7Q&amp;date=2028-06-21">Helsinki · 2028</a> · <a href="https://www.moonsighting.com/faq_pt.html">FAQ</a> · <a href="calendar/review/catalog88.json">'+t("19 points","19 nokta")+'</a> · <a href="calendar/review/moon88.json">JSON</a></p>'+
  '<h4>'+t("Three additional cities · General twilight","Üç yeni şehir · Genel şafak")+'</h4><p>'+
  t("All seven columns were predicted before retrieving the calendars. Only noon and sunset margins change. In Sydney the printed table matches 363/365 days per column at ±1 minute. For comparison we added one hour to the reference on 4 April and subtracted one on 3 October. Local clocks changed the following mornings.",
    "Takvimleri almadan önce yedi sütunu da hesapladık. Yalnız öğle ve akşam payları değişiyor. Sidney’de basılı takvimle her sütunda 363/365 gün ±1 dakika içinde. Karşılaştırmada 4 Nisan’da kaynağa bir saat ekledik, 3 Ekim’de bir saat çıkardık. Yerel saatler ertesi sabah değişti.")+
  '</p><div id="moon99Rows"></div><p>'+
  t("The London red twilight comparison stays separate. The independent DE421 check covered 5,478 location days for noon and sunset in 2026–30. Those dates do not add calendar observations.",
    "Londra’daki kızıl şafak karşılaştırması ayrı kalıyor. 2026–30 döneminde 5.478 konum-gün için öğle ve batışı ayrıca DE421 ile sınadık. Bu tarihler takvim örneklemini büyütmüyor.")+
  ' '+reportData.moon99.map(r=>'<a href="'+urlFor("calculator.html")+'&amp;catalogId='+r.id+'&amp;date=2026-06-21">'+r.city.split(" · ")[0]+'</a>').join(" · ")+
  ' · <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a> · <a href="https://www.timeanddate.com/time/change/australia/sydney?year=2026">Sydney 2026</a> · <a href="calendar/review/moon99.json">JSON</a></p></details>'+
  '<details id="moon86"><summary>'+t("White twilight · both polar Asr columns","Beyaz şafak · iki kutup ikindisi sütunu")+'</summary><p>'+
  t("Changing from General to white twilight changed 1,073 Isha cells across 2,191 dates. Both Asr columns stayed identical on every date. We count the shared reference once. With the local shadow rule, 751 Asr estimates changed and none moved farther from the calendar.",
    "Genel şafaktan beyaz şafağa geçince 2.191 günün 1.073’ünde yatsı hücresi değişti. İki ikindi sütunu da her gün aynı kaldı. Ortak referansı bir kez sayıyoruz. Yerel gölge kuralıyla 751 ikindi takdiri değişti ve hiçbiri takvimden uzaklaşmadı.")+
  '</p><div id="moon86Rows"></div><p>'+t("Of 567 Asr differences over three minutes, 530 had no shadow crossing with the full solar disk above the geometric horizon. For the other 37, the rounded JPL DE421 crossing was at or before Dhuhr including its five-minute margin. We kept all 567 in the annual totals.",
    "Üç dakikayı aşan 567 ikindi farkının 530’unda Güneş diskinin tamamı geometrik ufkun üzerindeyken gölge geçişi yoktu. Diğer 37’sinde JPL DE421 ile hesaplanan ve dakikaya yuvarlanan gölge saati, beş dakika pay eklenmiş öğleye eşit veya daha erkendi. Tümünü yıllık sonuçlarda tuttuk.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;moonArctic=SYTL9&amp;twilight=white&amp;date=2026-06-21">Tromsø · 2026-06-21 · Asr(H)</a> · <a href="calendar/review/moon86.json">JSON</a></p></details>'+
  '<details id="moon121"><summary>'+t("Checking 36 nights before midnight sun","Gece yarısı güneşinden önceki 36 gecenin denetimi")+'</summary><p>'+
  t("Only calculateCheckedOvernightEvents checks the night ending on the date shown. With General twilight, 28 nights fit Isha and Fajr. On 27 the reminder moves to Fajr. The other eight nights were ten minutes or shorter in our calculation and cannot fit both five-minute margins in order. Four of those previously returned a schedule despite Fajr following local sunrise.",
    "Tablodaki tarihle biten geceyi calculateCheckedOvernightEvents ile denetledik. Genel şafakta 28 geceye yatsı ve sabah sığdı. 27 gecede hatırlatma sabahla birleşti. Hesabımızda en fazla on dakika süren sekiz geceye iki uçta beşer dakika ayırarak vakitleri sıralamak mümkün olmadı. Bunların dördünde önceki hesap sabahı doğuştan sonraya koyan bir çizelge veriyordu.")+
  '</p><div id="moon121Rows"></div><p>'+
  t("The dates are local. PyEphem uses the same solar altitude. A gap as short as one minute is an estimate. Consult the local authority. Across 70 calendars all 38 measurable changes to existing clocks reduced the difference, but only seven reached ±3 minutes. Seventeen previously unavailable days now returned schedules. Two other days no longer returned a full schedule, including two matching noon times still available from the daily API.",
    "Tarihler yereldir. PyEphem aynı Güneş yüksekliğini kullanır. Bir dakikaya kadar inen aralık takdirdir. Yerel kuruma danışın. 70 takvimde daha önce hesaplanabilen vakitlerdeki 38 ölçülebilir farkın tamamı azaldı. Yalnız yedisi ±3 dakika içine girdi. Önceden sonuç vermeyen 17 günde çizelge üretildi. İki başka günde tam çizelge artık verilmiyor. Eşleşen iki öğle vakti günlük hesapta korunuyor.")+
  ' <a href="calendar/review/moon121.json">'+t("Calendars","Takvimler")+'</a> · <a href="calendar/review/moon121-sweep.json">PyEphem</a></p></details>'+
  '<details id="moon120"><summary>'+t("Keeping sunrise local before midnight sun","Gece yarısı güneşinden önce yerel doğuş")+'</summary><p>'+
  t("A day can have sunrise without sunset. In 94 of 130 General transitions the local night left room for Isha, the reminder and Fajr before sunrise. The updated calculation keeps that sunrise and estimates Fajr from the preceding night. The remaining 36 require local guidance. The white option changed 95 mornings. These overlapping samples are separate.",
    "Bir günde güneş doğup batmayabilir. Genel şafaktaki 130 geçişin 94’ünde yatsı, hatırlatma ve sabah için doğuştan önce yeterli süre vardı. Hesap artık yerel doğuşu koruyor ve sabahı önceki geceden takdir ediyor. Kalan 36 geçiş için yerel kuruma danışın. Beyaz şafakta 95 sabah değişti. Bu örneklemler örtüştüğü için ayrı değerlendirildi.")+
  '</p><div id="moon120Rows"></div><p>'+t("Absolute differences in minutes before and after the change. Dashes mark missing times. Stars mark six calendars requested after forecasts were saved. All 74 comparable differences decreased. Of 37 mornings, 21 Fajr and 9 sunrise times are within three minutes. The largest remaining Fajr difference is 128 minutes. These polar checks are separate from London.",
    "Değişiklik öncesi ve sonrası mutlak farklar dakika cinsindendir. Çizgi eksik vakti, yıldız tahminlerden sonra alınan altı takvimi gösterir. Ölçülebilen 74 farkın hepsi azaldı. 37 sabahta 21 imsak ve 9 doğuş üç dakika içinde. Kalan en büyük imsak farkı 128 dakika. Kutup kontrolleri Londra’dan ayrı tutuldu.")+
  ' <a href="calendar/review/moon120.json">JSON</a> · <a href="calendar/review/moon120-sweep.json">PyEphem</a></p></details>'+
  '<details id="moon119"><summary>'+t("The last sunset before midnight sun","Gece yarısı güneşinden önceki son batış")+'</summary><p>'+
  t("A missing sunset tomorrow can move tomorrow’s schedule to another latitude even when sunrise still occurs locally. For General and white twilight we keep the local evening and move estimated Isha to five minutes after sunset only if the previous estimate crossed both local sunrise and the scheduled Fajr. The reminder must still follow Isha. The table shows absolute errors in minutes.",
    "Ertesi gün batış olmayınca doğuş görülse bile takvim başka bir enleme taşınabiliyor. Genel ve beyaz şafakta yerel akşamı koruyoruz. Yatsı hem yerel doğuşa hem de takdir edilen sabaha yetişiyor veya sonrasına kalıyorsa, hatırlatmadan önce kalması koşuluyla batıştan beş dakika sonrasını kullanıyoruz. Tablo dakika cinsinden mutlak farkları gösteriyor.")+
  '</p><div id="moon119Rows"></div><p>'+t("All nine Isha differences fell, five to within three minutes. Six starred calendars were requested after predictions were saved. In the 2025–29 scan, 738 nights still had Isha at or after the following Fajr in the General profile. Before the local sunrise update, estimated Fajr followed physical sunrise on 130 summer transitions. Check local guidance for these dates.",
    "Dokuz yatsı farkı da azaldı, beşi üç dakika içine girdi. Yıldızlı altı takvimi tahminleri kaydettikten sonra istedik. 2025–29 taramasında Genel seçenekte 738 gecede yatsı hâlâ ertesi sabaha denk geliyor veya sonrasına kalıyordu. Yerel doğuş güncellemesinden önce 130 yaz geçişinde takdir edilen sabah gerçek doğuştan sonraya kaldı. Bu tarihlerde yerel kuruma danışın.")+
  ' <a href="calendar/review/moon119.json">JSON</a> · <a href="calendar/review/moon119-sweep.json">PyEphem</a> · <a href="calendar/review/moon119-dawn.json">'+t("Sunrise","Doğuş")+'</a></p></details>'+
  '<details id="moon118"><summary>'+t("Very short nights with local sunrise and sunset","Yerel doğuş ve batış görülen çok kısa geceler")+'</summary><p>'+
  t("In Kemi on the night of 17–18 June 2027, seasonal Isha came after sunrise and Fajr before sunset. With a 24-minute night, the General and white profiles now place Isha at 01:16, the reminder at 01:20 and Fajr at 01:30. The five-minute minimum from each horizon is an AzanAir estimate. Check these times locally.",
    "Kemi’de 17–18 Haziran 2027 gecesi mevsimsel hesap yatsıyı doğuştan sonraya, sabahı batıştan önceye koyuyordu. 24 dakikalık bu gecede Genel ve beyaz şafak seçenekleri artık yatsıyı 01.16, hatırlatmayı 01.20 ve sabahı 01.30 olarak veriyor. Doğuş ve batıştan beş dakika ayırmak AzanAir’in takdiridir. Bu vakitleri yerel kurumdan doğrulayın.")+
  '</p><div id="moon118Rows"></div><p>'+t("Absolute differences in minutes for the standard Asr column. All 38 changed entries across 54 calendars now agree within three minutes. The four starred calendars were requested after predictions were saved. Their ten changed entries all passed. Some dates appear in both twilight options.",
    "Standart ikindi sütunu için farkların dakika cinsinden mutlak değerleri gösteriliyor. 54 takvimde değişen 38 kaydın tamamı üç dakika içine girdi. Yıldızlı dört takvimi tahminleri kaydettikten sonra istedik. Bu takvimlerde değişen on kayıt da geçti. Bazı tarihler iki şafak seçeneğinde de yer alır.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/moon118.json">JSON</a> · <a href="calendar/review/moon118-sweep.json">PyEphem</a></p></details>'+
  '<details id="moon108"><summary>'+t("Polar transitions · when only one twilight changes","Kutup geçişleri · yalnız bir şafak vaktinin değiştiği günler")+'</summary><p>'+
  t("At the edges of polar night, we check the morning and evening separately. With no sunrise or sunset and the Sun below the horizon at transit, a local 18° crossing can replace one estimate while the other stays in place. These are AzanAir safeguards for explicit General and white profiles.",
    "Kutup gecesinin başında ve sonunda sabahı ve yatsıyı ayrı kontrol ediyoruz. Doğuş ve batış yoksa ve Güneş üst geçişte ufkun altındaysa yerel 18° geçişiyle vakitlerden birini hesaplayıp diğerinin tahminini koruyabiliyoruz. Bu koşullar açıkça seçilen Genel ve beyaz şafak için AzanAir’e ait.")+
  '</p><p>'+t("Absolute differences in minutes for standard Asr. An asterisk marks four calendars retrieved after recording predictions. Dates repeat between twilight options. All 27 changed readings are within one minute.",
    "Tablo standart ikindide mutlak farkı dakika olarak gösterir. Yıldız, tahmin kaydından sonra alınan dört takvimi belirtir. Şafak seçenekleri arasında tarihler tekrarlanır. Değişen 27 kaydın tamamı bir dakika içinde.")+
  '</p><div id="moon108Rows"></div><p>'+t("Of 78 General Isha differences over three minutes in Longyearbyen 2027 and Sveagruva 2028, one now passes. On 19 nights printed Isha coincided with or followed the next Fajr. A seventh based on the printed daylight duration gained 50 matches but lost 99 on 254 comparable days. Swapping the years gained 50 and lost 99 again. We kept the existing rule.",
    "Longyearbyen 2027 ve Sveagruva 2028 Genel takvimlerinde üç dakikayı aşan 78 yatsı farkından biri düzeldi. 19 gecede takvimdeki yatsı ertesi sabaha eşit veya ondan geç. Basılı gündüz süresinden çıkarılan yedide bir hesabı 254 karşılaştırılabilir günde 50 eşleşme kazandırdı, 99 eşleşme kaybettirdi. Şehirlerin yıllarını değiştirince yine 50 kazanım ve 99 kayıp görüldü. Mevcut kuralı koruduk.")+
  ' <a href="calendar/review/moon108.json">'+t("All differences","Tüm farklar")+'</a> · <a href="calendar/review/moon108-sweep.json">PyEphem</a> · <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a></p></details>'+
  '<details id="moon107"><summary>'+t("Winter · keeping local sunrise and sunset when Asr needs an estimate","Kışın ikindi takdir edilirken yerel doğuş ve batışın korunması")+'</summary><p>'+
  t("A short winter day can have real sunrise and sunset but no usable afternoon shadow. In explicit General and white profiles, we now try the estimated Asr with local horizons. We require both crossings on three consecutive days, a solar declination below −18°, latitude above 60° N and default polar and high-latitude settings. The complete day must remain ordered.",
    "Kısa kış günlerinde Güneş doğup batsa da ikindi gölgesi kullanılamayabilir. Genel ve beyaz şafak açıkça seçildiğinde takdir edilen ikindiyi yerel doğuş ve batışla birlikte deniyoruz. Üç ardışık günde iki geçişin de bulunması, Güneş dik açıklığının −18° altında, enlemin 60° kuzeyin üzerinde olması ve varsayılan kutup ve yüksek enlem ayarları gerekiyor. Günün tamamında vakit sırası korunmalı.")+
  '</p><p>'+t("For standard Asr, Isha reached 5,456/5,507 within three minutes in the earlier 16 General calendars. In all 28 General calendars it reached 8,946/9,112. The larger sample remains below 99%. The table shows only calendars with changes, with annual counts before → after / available. An asterisk marks predictions recorded before retrieving four more calendars. Dates repeat between options.",
    "Standart ikindide önceki 16 Genel takvimde yatsının üç dakika uyumu 5.456/5.507 oldu. 28 Genel takvimin tümünde 8.946/9.112 ile %99’un altında kaldı. Tablo yalnız değişen takvimleri yıllık önce → sonra / mevcut biçiminde gösteriyor. Yıldız, dört ek takvim alınmadan önce kaydedilen tahminleri belirtir. Seçenekler arasında tarihler tekrarlanır.")+
  '</p><div id="moon107Rows"></div><p>'+t("Our winter limits are AzanAir safeguards. The committee describes a 0.1° sunset search. We kept the existing Asr estimate and did not extend that search to the whole day.",
    "Kış sınırlarını AzanAir belirledi. Komite batış için 0,1° adımlı bir arama tarif ediyor. Mevcut ikindi tahminini koruduk ve bu aramayı günün tamamına uygulamadık.")+
  ' <a href="https://www.moonsighting.com/faq_pt.html">Moonsighting §1.2</a> · <a href="calendar/review/moon107.json">JSON</a> · <a href="calendar/review/moon107-sweep.json">'+t("Checks","Kontroller")+'</a></p></details>'+
  '<details id="moon106"><summary>'+t("Isha after sunrise · six short nights","Doğuştan sonraya kalan yatsı · altı kısa gece")+'</summary><p>'+
  t("In Kemi on 16 June 2027 the unrounded seventh was just under five minutes. The seasonal fallback gave 02:25, after the next sunrise at 01:39. The committee lists 01:10. Using the rounded seventh puts Isha at 01:10, five minutes after sunset and two after Maghrib.",
    "Kemi’de 16 Haziran 2027 gecesinin yedide biri beş dakikanın hemen altındaydı. Mevsimsel hesap yatsıyı ertesi doğuştan (01.39) sonraya, 02.25’e taşıdı. Komitenin takviminde yatsı 01.10. Yuvarlanan süreyi kullanınca batıştan beş, akşamdan iki dakika sonra aynı sonucu alıyoruz.")+
  '</p><p>'+t("We apply this rounding only in explicit General and white profiles above 60° N with default settings when Isha reaches the next sunrise and the seventh rounds to five minutes. Verify such short intervals with your local authority.",
    "Bu yuvarlamayı 60° kuzeyin üzerinde, varsayılan ayarlarda yalnızca Genel ve beyaz şafak açıkça seçildiğinde, yatsı ertesi doğuşa ulaştığında ve yedide bir süre beş dakikaya yuvarlandığında uyguluyoruz. Çok kısa aralıkları yerel kurumdan doğrulayın.")+
  '</p><p>'+t("All 72 previously flagged General nights pass the overnight ordering check. Of 16 changed General readings, 15 are within three minutes. Evenskjer on 22 May 2026 is four minutes late. Annual agreement rose from 5,369 to 5,384 of 5,507. For white twilight it rose from 2,107 to 2,113 of 2,128 on the smaller sample.",
    "Genel seçenekte daha önce saptanan 72 gecenin tümü sıralama denetimini geçti. Değişen 16 yatsının 15’i üç dakika içinde. Evenskjer’de 22 Mayıs 2026 sonucu dört dakika geç. Yıllık uyum 5.507 vakitte 5.369’dan 5.384’e yükseldi. Daha küçük beyaz şafak örnekleminde 2.128 vakitte 2.107’den 2.113’e çıktı.")+
  '</p><div id="moon106Rows"></div><p>'+t("Six nights were checked with both twilight options and ten more with General. Each row links to one annual calendar. Errors are calculated minus printed minutes. Missing times are excluded. The two options repeat dates and are not pooled.",
    "Altı geceyi iki şafak seçeneğiyle, on ek geceyi Genel seçenekle kontrol ettik. Her satır yıllık takvime bağlanır. Fark hesaplanan saatten takvim saatini çıkararak bulunur. Eksik vakitleri saymadık. İki seçenek aynı tarihleri içerdiği için sonuçlarını toplamadık.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/moon106.json">JSON</a></p></details>'+
  '<details id="moon105"><summary>'+t("Short summer nights · which sunset belongs to Fajr?","Kısa yaz geceleri · sabah hesabında hangi batış kullanılmalı?")+'</summary><p>'+
  t("For explicit General and white profiles we now use the preceding sunset and current sunrise on nights that stay in civil twilight. We keep the seasonal limit, changes of at most one minute leave the previous result intact, and Fajr must precede sunrise by at least five minutes. These safeguards are AzanAir choices.",
    "Genel veya beyaz şafak açıkça seçildiğinde, gece boyunca Güneş ufkun 6° altına inmiyorsa önceki batış ile bugünkü doğuşu kullanıyoruz. Mevsimsel sınırı koruyoruz. Fark en fazla bir dakikaysa ya da doğuşa beş dakikadan az kalıyorsa önceki sonuç korunuyor. Bu koşullar AzanAir tercihidir.")+
  '</p><p>'+t("The table counts each city and date once with standard Asr. The last four cities tested predictions recorded before download. After checking those tables, we restored the five-minute minimum in three cases across the twelve cities. Missing dawns are separate. All available columns and both Asr choices are in the data.",
    "Tabloda standart ikindiyle her şehir ve tarihi bir kez saydık. Son dört şehrin tahminlerini takvimleri indirmeden kaydettik. Karşılaştırmadan sonra on iki şehirde toplam üç gün için beş dakika sınırını yeniden uyguladık. Eksik sabahlar ayrı gösteriliyor. Veri dosyasında iki ikindi seçimi de var.")+
  '</p><div id="moon105Rows"></div><p>'+t("The change put 60 additional dawns within three minutes. The annual total remains below 99%. On 72 dates with shifts over 15 minutes in a separate five-year scan, checked schedules resolved 66 earlier overnight conflicts. The Isha review covers the six remaining conflicts.",
    "Üç dakika içine giren sabah sayısı 60 arttı. Yıllık toplam hâlâ %99’un altında. Ayrı bir beş yıllık taramada 15 dakikadan fazla değişen 72 tarihin 66’sında gece çakışması çözüldü. Kalan altı tarih yatsı incelemesinde ele alındı.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/moon105.json">JSON</a> · <a href="calendar/review/moon105-first.json">'+t("First trial","İlk deneme")+'</a> · <a href="calendar/review/moon105-nights.json">'+t("72 nights","72 gece")+'</a></p></details>'+
  '<details id="moon104"><summary>'+t("Polar night · local twilight in eight cities","Kutup gecesi · sekiz şehirde yerel şafak")+'</summary><p>'+
  t("The Sun can cross 18° below the horizon without rising. In explicit General and white profiles, we use both local crossings when they enclose the estimated sunrise and Maghrib. This first study required polar night at both endpoints. The later transition study treats morning and evening separately.",
    "Güneş doğmadan da ufkun 18° altından geçebilir. Genel ve beyaz şafak açıkça seçildiğinde iki yerel geçiş tahmini doğuş ve akşamı çevreliyorsa bu geçişleri kullanıyoruz. Bu ilk inceleme günün her iki ucunda kutup gecesi koşulunu aradı. Sonraki geçiş incelemesinde sabah ve yatsı ayrı değerlendirildi.")+
  '</p><p>'+t("Across 375 distinct changed location-days, Fajr and Isha agreed within one minute for both twilight options. The table shows all available readings before and after the change. The same dates repeat across profiles. Of 2,923 days per profile, the committee omitted 576 Fajr and 574 Isha times. The annual results remain below 99%.",
    "Değişen 375 ayrı konum-gününde sabah ve yatsı iki şafak seçeneğinde de bir dakika içinde kaldı. Tablo, saati yayımlanan tüm günlerde değişiklik öncesi ve sonrasını gösteriyor. Aynı tarihler profillerde tekrarlanıyor. Profil başına 2.923 günde komite 576 sabah ve 574 yatsı saati vermedi. Yıllık sonuçlar hâlâ %99’un altında.")+
  '</p><div id="moon104Rows"></div><p>'+t("PyEphem independently confirmed both crossings within a minute on 2,896 changed dates at 29 northern sites in 2025–29. This checks solar geometry. The default profile and red twilight are unchanged.",
    "PyEphem, 2025–29 döneminde 29 kuzey konumunda değişen 2.896 konum-gününün iki geçişini bir dakika içinde doğruladı. Bu denetim güneş geometrisini sınar. Varsayılan profil ve kızıl şafak değişmedi.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;moonArctic=SYTL9&amp;date=2026-01-01">Tromsø · 2026-01-01</a> · <a href="calendar/review/moon104.json">JSON</a> · <a href="calendar/review/moon104-solar.json">PyEphem</a></p></details>'+
  '<details id="moon85"><summary>'+t("General twilight · local Asr during polar day","Genel şafak · kutup gündüzünde yerel ikindi")+'</summary><p>'+
  t("The committee prints two Asr columns for option 0. Across six annual calendars, agreement within three minutes rose from 1,611 to 1,911 of 2,191 standard readings and from 1,559 to 1,904 of 2,191 Hanafi readings. We counted all 164 readings at or before Dhuhr.",
    "Komite 0 numaralı seçenekte iki ikindi sütunu yayımlıyor. Altı yıllık çizelgede üç dakika içindeki uyum, 2.191 standart ikindide 1.611’den 1.911’e, 2.191 Hanefî ikindide 1.559’dan 1.904’e çıktı. Öğleyle aynı veya daha erken olan 164 ikindiyi de saydık.")+
  '</p><div id="moon85Rows"></div><p>'+t("With nearest-latitude estimates, the two named profiles keep differences of at most one minute unchanged. All 751 changes agreed with an independent JPL DE421 shadow calculation within a minute. The default profile is unchanged. Neither column reaches 99% for the full years.",
    "En yakın enlemle takdirde bu iki profil bir dakikayı aşmayan farklarda eski sonucu koruyor. Değişen 751 saatin tamamı JPL DE421 ile bağımsız gölge hesabına bir dakika içinde uydu. Varsayılan profil aynı kaldı. Yıl genelinde iki sütun da %99’un altında.")+
  '</p><p><a href="'+urlFor("calculator.html")+'&amp;moonArctic=SYTL9&amp;date=2026-06-21">Tromsø · 2026-06-21 · Asr(H)</a> · <a href="calendar/review/moon85.json">JSON</a></p></details>'+
  '<details id="moon73"><summary>'+t("Polar day · Hanafi Asr","Kutup gündüzünde Hanefî ikindi")+'</summary><p>'+
  t("When sunrise or sunset had to be estimated, red-hanafi sometimes used the standard shadow for a local Asr. In Tromsø on 21 June 2026 this gave 17:58. The two-shadow calculation gives 19:30, matching Asr(H). The standard time stays at 17:58.",
    "Doğuş veya batış takdir edildiğinde red-hanafi bazen yerel ikindiyi standart gölgeyle hesaplıyordu. Tromsø’da 21 Haziran 2026’da sonuç 17.58 idi. İki gölgeyle hesaplanan 19.30, Asr(H) sütunuyla aynı. Standart ikindi 17.58 olarak kaldı.")+
  '</p><div id="moon73Rows"></div><p>'+t("The three calendars contain 1,095 Asr readings. All 231 changes agreed with JPL DE421 within one minute and with Asr(H) within two. We kept 32 rows where the published Asr is at or before Dhuhr. The annual counts include polar nights and remain below 99%. In the 2025–28 catalog replay, 4,919 Asr results changed across 26 of 29 sites at or beyond 65° latitude. All other events stayed unchanged.",
    "Üç takvimde 1.095 ikindi var. Değişen 231 sonucun tamamı JPL DE421 ile bir dakika, Asr(H) ile iki dakika içinde uyuştu. Basılı ikindinin öğleye eşit veya daha erken olduğu 32 satırı koruduk. Kutup gecelerini de içeren yıllık sonuçlar %99’un altında. 2025–28 taramasında mutlak enlemi en az 65° olan 29 katalog konumunun 26’sında 4.919 ikindi değişti. Diğer vakitler korundu.")+
  '</p><p><a href="calendar/review/moon73.json">'+t("Calendar results","Takvim sonuçları")+'</a> · <a href="calendar/review/polar73.json">'+t("Catalog replay","Katalog taraması")+'</a></p></details>'+
  '<details id="moon70"><summary>'+t("White and red twilight with either Asr column","Beyaz ve kızıl şafakta iki ikindi seçimi")+'</summary><p>'+
  t("The committee prints two Asr columns on request. For option 1, white-standard reads Asr(S) and method-1 reads Asr(H). For option 2, method-2 reads Asr(S) and red-hanafi reads Asr(H). Each profile uses the same 2,192 city-days. The four counts overlap. All six events matched within one minute at each point.",
    "Komite istenirse iki ikindi sütununu birlikte yayımlıyor. 1. seçenekte white-standard için Asr(S), method-1 için Asr(H) kullanıldı. 2. seçenekte method-2 için Asr(S), red-hanafi için Asr(H) kullanıldı. Dört satır aynı 2.192 konum-günü kapsıyor. Her noktada altı vakit de bir dakika içinde kaldı.")+
  '</p><div id="moon70Totals"></div><p>'+t("The two printed Isha columns differ by more than three minutes on 2,088 days. We kept the next-day date on all 108 white twilight times after midnight. These samples do not test the polar fallback.",
    "İki basılı yatsı sütunu 2.088 günde üç dakikadan fazla ayrılıyor. Beyaz şafakta gece yarısını geçen 108 yatsıyı ertesi güne kaydettik. Bu örnekler kutup takdirini sınamıyor.")+
  '</p><div id="moon70Sources"></div><p>London · 2024-06-21 · '+reportData.moon70.modes.map(k=>'<a href="'+urlFor("calculator.html")+'&amp;moonLondon='+k+'&amp;date=2024-06-21">'+k+'</a>').join(" · ")+
  ' · <a href="https://www.moonsighting.com/pray.php">'+t("Committee form","Komite formu")+'</a> · <a href="calendar/review/moon70.json">JSON</a></p></details>'+
  '<details id="moon149"><summary>'+t("Isha · can the three twilight settings be interchanged?","Yatsı · üç şafak seçeneği birbirinin yerine kullanılabilir mi?")+'</summary><p>'+
  t("Rows show the calculation and columns link to the corresponding calendars. With standard Asr and two verified Auckland clock corrections, each setting matches its own calendar within one minute on all 2,190 city-days. These are the same six samples as the white twilight study.",
    "Satırlar hesabı gösteriyor. Sütunlardaki sayılar ilgili takvime bağlanıyor. Standart ikindi ve Auckland’daki iki doğrulanmış saat düzeltmesiyle her seçenek kendi takvimine 2.190 konum-gününün tamamında bir dakika içinde uyuyor. Beyaz şafak incelemesindeki aynı altı örneği kullandık.")+
  '</p><p>'+t("General meets the white calendar within three minutes every day in Nairobi and Jakarta but on only 157 days in Toronto. A match in one city cannot identify the intended setting.",
    "Genel hesap beyaz takvime Nairobi ve Jakarta’da her gün, Toronto’da yalnız 157 gün üç dakika içinde uyuyor. Bir şehirdeki uyum hangi seçeneğin amaçlandığını belirlemeye yetmiyor.")+
  '</p><div id="moon149Rows"></div><a href="calendar/review/moon149.json">JSON</a> · <a href="calendar/review/moonsighting-clocks.json">Auckland</a></details>'+
  '<details id="moon140"><summary>'+t("White twilight · six cities on six continents","Beyaz şafak · altı kıtadan altı şehir")+'</summary><p>'+
  t("Predictions for both Asr columns were saved before retrieving the white twilight tables. Each city has one year of provider projections. The last column compares the printed white and General Isha times on the same dates. The 679 differences count each date once per city. Auckland uses the previously verified clock corrections for 3 April and 25 September 2027. Each event matched within one minute on 363 of 365 days there before correction and 365 afterward.",
    "Beyaz şafak takvimleri alınmadan önce iki ikindi sütununun tahminleri kaydedildi. Her şehir için komitenin bir yıllık ileri tarihli takvimi kullanıldı. Son sütun aynı tarihte basılı beyaz ve genel şafak yatsılarını karşılaştırır. 679 fark hesaplanırken her tarih şehir başına bir kez sayıldı. Auckland’da 3 Nisan ve 25 Eylül 2027 için önceden doğrulanan saat düzeltmeleri kullanıldı. Orada her vakit için bir dakika içindeki gün sayısı 363’ten 365’e çıktı.")+
  '</p><div id="moon140Rows"></div><p><a href="calendar/review/moonsighting-clocks.json">Auckland</a> · <a href="calendar/review/moon140.json">JSON</a></p></details>'+
  '<details id="moon130"><summary>'+t("London · what changes with explicit red twilight?","Londra · kızıl şafak seçilirse ne değişir?")+'</summary><p>'+
  t("All 2,190 archived clocks match the committee’s option 2 timetable. Both rows use the same local inputs across 22 methods. Only London’s twilight setting changes. Red gains 265 exact Isha matches and loses four by one minute. The second row is a manual choice. The default score is unchanged.",
    "Arşivdeki 2.190 saat komitenin 2 numaralı takvimiyle aynı. İki satırda da 22 yöntemin yerel girdileri aynı. Yalnız Londra için şafak seçimi değişiyor. Kızıl şafak 265 yeni birebir yatsı eşleşmesi sağlıyor, dört birebir sonuç bir dakika kayıyor. İkinci satır manuel seçime ait. Varsayılan puan değişmedi.")+
  '</p><div id="moon130Rows"></div><p><a href="'+reportData.moon130.url+'">'+t("Committee timetable","Komite takvimi")+'</a> · <a href="calendar/review/moon130.json">JSON</a></p></details>'+
  '<details id="moon123"><summary>'+t("Isha · compare General and red twilight in 19 cities","Yatsı · 19 şehirde genel ve kızıl şafağı karşılaştır")+'</summary><p>'+
  t("London 2026 uses red twilight. General matches 109 of those 365 Isha times within three minutes. Each profile matches all 365 within one minute against its own timetable. The choice belongs to the user.",
    "Londra 2026 örneğinde kızıl şafak seçili. Genel şafakla 365 yatsının 109’u üç dakika içinde kalıyor. Her profil kendi takviminde 365 yatsının tamamıyla bir dakika içinde eşleşiyor. Seçim kullanıcıya ait.")+
  '</p><div id="moon123Totals"></div><p>'+
  t("Both rows use standard Asr. The 12 new General calendars are included in the total. We checked two Auckland clock changes separately. The JSON retains the printed results. Future years are projections. These cities do not establish polar accuracy.",
    "İki profilde de standart ikindi kullanıldı. 12 yeni genel şafak takvimi toplama dahil. Auckland’daki iki saat geçişini ayrıca doğruladık. Basılı sonuçlar JSON dosyasında duruyor. Gelecek yıllar tahmin. Bu şehirler kutup doğruluğunu göstermiyor.")+
  '</p><p>'+t("Select a score to open the committee table. The third score compares General predictions with red times. Calculator links show the largest published Isha gap in each year.",
    "Puana tıklayarak komite takvimini açabilirsiniz. Üçüncü puan genel hesabı kızıl takvimle karşılaştırıyor. Hesaplayıcı bağlantıları her yılda yayımlanan en büyük yatsı farkının gününü gösteriyor.")+
  '</p><div id="moon123Rows"></div><p><a href="https://www.moonsighting.com/how-we.html">Moonsighting Committee</a> · <a href="calendar/review/moon123.json">JSON</a> · <a href="calendar/review/moonsighting-clocks.json">Auckland</a></p></details>'+
  '<details id="moon65"><summary>'+t("General twilight · both Asr columns on one calendar","Genel şafak · tek takvimde iki ikindi sütunu")+'</summary><p>'+
  t("For option 0 we requested both Asr columns. The default and general-standard use Asr(S). Method-0 uses Asr(H). Only the latter two add five minutes at noon and three at sunset. Each row covers the same 4,016 days across ten cities. The first count uses printed clocks. The second adjusts only two verified civil dates in Auckland.",
    "0 numaralı seçenekte iki ikindi sütununu birlikte istedik. Varsayılan ve general-standard için Asr(S), method-0 için Asr(H) kullandık. Yalnız son iki profil öğleye beş, akşama üç dakika ekliyor. Her satır on şehirde aynı 4.016 günü kapsıyor. İlk sayım basılı saatleri kullanıyor. İkincisinde yalnız Auckland’daki iki doğrulanmış yerel saat farkı düzeltildi.")+
  '</p><div id="moon65Totals"></div><p>'+t("The city table uses general-standard and reviewed clocks. The last column compares the provider’s two Isha columns directly. At the same coordinates and standard Asr, only Isha changed between General and red twilight, by more than three minutes on 3,208 days. The original London benchmark still uses red twilight. Future years are published projections.",
    "Şehir tablosunda general-standard ve doğrulanmış saatler kullanıldı. Son sütun kurumun iki takvimindeki yatsıları doğrudan karşılaştırıyor. Aynı koordinatta ve standart ikindide genel şafak ile kızıl şafak arasında yalnız yatsı değişti. 3.208 günde fark üç dakikayı aştı. İlk Londra karşılaştırması kızıl şafakla kaldı. İleri yıllar yayımlanmış tahminlerdir.")+
  '</p><div id="moon65Rows"></div><p>London · 2026-06-21 · '+["general-standard","method-0","method-2"].map(k=>'<a href="'+urlFor("calculator.html")+'&amp;moonLondon='+k+'">'+k+'</a>').join(" · ")+
  ' · <a href="calendar/review/moon65.json">JSON</a></p></details>'+
  '<details id="moonTransfer"><summary>'+t("Three provider options · 2026–28","Sağlayıcının üç seçeneği · 2026–28")+' · <span id="moonTransferLimit"></span></summary><p>'+
  t("We added London and Kuala Lumpur in leap year 2028. Each option uses the same 2,192 city-days. Use Hanafi Asr for options 0 and 1 and standard Asr for option 2. Matching the provider option brought every event within one minute. Eleven previously exact Isha values moved one minute. Keeping the default whenever it was within a minute of the option created four new misses for option 1.",
  "Artık yıl olan 2028 için Londra ve Kuala Lumpur’u ekledik. Her seçenek aynı 2.192 konum-günü kullanıyor. 0 ve 1 için Hanefi, 2 için standart ikindi hesabını seçtik. Sağlayıcıyla aynı seçeneği kullandığımızda her vakit bir dakika içinde kaldı. Önceden birebir eşleşen 11 yatsı bir dakika değişti. Seçenekle fark bir dakikayı aşmadığında varsayılanı koruyunca 1 numaralı seçenekte dört yeni kayıp oluştu.")+
  '</p><div id="moonTransferTable"></div><p><a href="https://www.moonsighting.com/pray.php">Moonsighting Committee</a> · <a href="calendar/review/msc45.json">JSON</a></p></details>'+
  '<h3 id="polarStudy">Moonsighting · 2026–28</h3><h4>'+t("Six cities · 2027 · ","Altı şehir · 2027 · ")+'<span id="moonWorldLimit"></span></h4><p>'+
  t("Each pair uses the same city coordinates, time zone and Asr rule. The first row uses the library default for that Asr rule. The next matches the committee option. Options 0 and 1 use Hanafi Asr with General and white twilight respectively. Option 2 uses standard Asr and red twilight. All three add five minutes at noon and three at sunset.",
  "Her satır çiftinde aynı koordinatlar, saat dilimi ve ikindi kuralı kullanıldı. İlk satır o ikindi kuralıyla kütüphanenin varsayılanını, ikincisi komitenin seçeneğine uygun profili gösteriyor. 0 ve 1 Hanefî ikindiyle sırasıyla genel ve beyaz şafak, 2 standart ikindiyle kırmızı şafak kullanıyor. Üçünde de öğleye beş ve gün batımına üç dakika ekleniyor.")+
  '</p><p>'+t("The 12 annual comparisons overlap. In Berlin, 13 white-twilight Isha clocks fall after midnight and count on the next day. Six formerly exact readings across all comparisons shifted by one minute. No ±1 match was lost. Auckland’s six events differ by 59–60 minutes on 3 April and 25 September, one day before each local clock change. The table uses verified local time. Raw scores are available below. These trials do not change the London headline or establish polar accuracy.",
  "2027 için karşılaştırılan 12 takvimde tarihler örtüşüyor. Berlin’de beyaz şafakla 13 yatsı gece yarısını geçtiği için ertesi güne ait. Tüm karşılaştırmalarda birebir eşleşen altı vakit bir dakika kaydı. ±1 içinde kayıp yok. Auckland’da 3 Nisan ve 25 Eylül’de, saat değişimlerinden birer gün önce, altı vakitte 59–60 dakika fark var. Tablo doğrulanmış yerel saati kullanıyor. Ham puanlar aşağıda. Bu denemeler Londra ana puanını değiştirmiyor ve kutuplardaki doğruluğu göstermiyor.")+
  ' <a href="https://www.moonsighting.com/pray.php">Moonsighting</a> · <a href="https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/">Govt.nz</a> · <a href="calendar/review/moonsighting-world.json">JSON</a></p><div id="moonWorldTable"></div>'+
  '<details id="moonDateStudy"><summary>'+t("Moonsighting method-2 · which date applies in the Pacific?","Moonsighting method-2 · Pasifik’te hangi tarih geçerli?")+'</summary><p>'+
  t("The seasonal limits now follow the local calendar date even when the solar calculation starts on the preceding UTC date. The DE421 row checks the Sun independently with the same twilight limits and margins. It does not measure agreement with the published calendar.",
  "Güneş hesabı UTC’ye göre önceki günden başlasa da mevsimsel sınırlar artık yerel takvim tarihini izliyor. DE421 satırında aynı alacakaranlık sınırları ve paylarla Güneş konumunu bağımsız olarak kontrol ettik. Bu satır basılı takvimle uyumu ölçmüyor.")+'</p><div id="moonDateRows"></div><p>'+
  t("New Zealand switched clocks on 5 April and 27 September 2026. For the local rows we added an hour to the printed times on 4 April and subtracted one on 26 September. The other two cities needed no clock adjustment.",
  "Yeni Zelanda’da saatler 5 Nisan ve 27 Eylül 2026’da değişti. Yerel satırlarda 4 Nisan’da basılı saatlere bir saat ekledik, 26 Eylül’de bir saat çıkardık. Apia ve Nuku‘alofa’da saat düzeltmesi gerekmedi.")+'</p><p>'+
  t("Waitangi still has 385 differences over one minute. The civil date brought 50 times inside ±1 minute and moved 33 outside. Using tomorrow’s times would match all 2,190 printed times within one minute here but only 1,855 in Wellington. The cause remains unconfirmed. We kept the requested date.",
  "Waitangi’de hâlâ bir dakikayı aşan 385 fark var. Yerel tarih düzeltmesiyle 50 vakit ±1 dakika içine girdi, 33 vakit dışına çıktı. Ertesi günün hesabı burada basılı 2.190 vaktin tamamına bir dakika içinde uyuyor, Wellington’da ise yalnızca 1.855’ine uyuyor. Farkın nedeni henüz doğrulanmadı. İstenen tarihi koruduk.")+
  ' <span id="moonDateLinks"></span> · <a href="https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/governing-legislation/">Govt.nz</a> · <a href="https://static.charts.linz.govt.nz/tide-tables/maj-ports/pdf/Waitangi%20-%20Chatham%20Island%202026.pdf#page=3">LINZ</a> · <a href="calendar/review/moonsighting-date-line.json">JSON</a></p></details>'+
  '<details id="moonClockStudy"><summary>'+t("Raw and local clocks · Sydney and Auckland","Ham ve yerel saatler · Sidney ve Auckland")+'</summary><p>'+
  t("For Sydney in 2026 we added one hour to the printed clocks on 4 April and subtracted one on 3 October. For Auckland in 2027 the corresponding dates were 3 April and 25 September. The official changes were the following mornings. All 730 dates remain. After conversion, sunrise, noon and sunset with the committee margins agreed with independent solar calculations within 34 seconds. The provider’s internal cause is unknown.",
  "Sidney’de 2026’da 4 Nisan’da basılı saatlere bir saat ekledik, 3 Ekim’de bir saat çıkardık. Auckland’da 2027’de aynı işlemi 3 Nisan ve 25 Eylül’de yaptık. Resmî geçişler ertesi sabahlardaydı. 730 tarihin tamamı korundu. Dönüşümden sonra doğuş, öğle ve akşam bağımsız güneş hesabıyla komitenin payları uygulandığında en fazla 34 saniye farklıydı. Sağlayıcıdaki neden bilinmiyor.")+
  ' <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">NSW</a> · <a href="https://www.timeanddate.com/time/change/australia/sydney?year=2026">Sydney 2026</a> · <a href="https://www.timeanddate.com/time/change/new-zealand/auckland?year=2027">Auckland 2027</a> · <a href="https://www.moonsighting.com/faq_pt.html">FAQ</a> · <a href="calendar/review/moonsighting-clocks.json">JSON</a></p><div id="moonClockTable"></div></details>'+
  '<h4>'+t("The 55° N boundary · ","55° kuzey sınırı · ")+'<span id="moonStepLimit"></span></h4><p>'+
  t("On 21 June 2027, moving from Newcastle’s latitude to 55° N at the same longitude changed the committee’s Fajr from 02:24 to 03:30. Sunrise was 04:27 at both points. The committee describes a one-seventh night rule at these latitudes. Rounding a latitude before calculation can change the rule.",
  "21 Haziran 2027’de Newcastle’ın enleminden aynı boylamda 55° kuzeye geçince komitenin sabah vakti 02.24’ten 03.30’a kaydı. Güneş iki noktada da 04.27’de doğdu. Komite bu enlemlerde gecenin yedide biri kuralını açıklıyor. Hesaptan önce enlemi yuvarlamak uygulanacak kuralı değiştirebilir.")+
  '</p><p>'+t("Each cell counts days when the provider’s two clocks differed by more than the selected tolerance. Both 55° and 55.01° are test coordinates. Independent PyEphem sunrise and sunset differences stayed within five seconds for each step.",
  "Hücrelerde iki noktanın sağlayıcı takvimleri arasındaki farkın seçili toleransı aştığı gün sayısı var. 55° ve 55,01° deneme noktaları. Bağımsız PyEphem hesabında her adımda doğuş ve batış farkları beş saniye içinde kaldı.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/moonsighting-boundary-solar.json">PyEphem</a> · <a href="calendar/review/moonsighting-boundary.json">JSON</a></p><div id="moonStep"></div>'+
  '<details id="moonCityDetails"><summary>'+t("Check four UK cities","Birleşik Krallık’ta dört şehir")+'</summary><p>'+
  t("The four catalog points contributed 2,191 city-days, excluding test coordinates. With option 2, standard Asr, red twilight and the noon and sunset margins, all six events agreed within one minute. Thirty-two previously exact Isha matches moved by one minute. Newcastle contributes three years and the other cities one each.",
  "Deneme noktaları hariç dört katalog konumunda 2.191 şehir-günü karşılaştırıldı. Standart ikindi, kırmızı şafak, öğle ve akşam paylarını kullanan 2 numaralı seçenekle altı vaktin tamamı bir dakika içinde kaldı. Önceden birebir eşleşen 32 yatsı bir dakika kaydı. Newcastle üç yılı, diğer şehirler birer yılı kapsıyor.")+
  '</p><div id="moonCityCheck"></div></details>'+
  '<h4>'+t("Polar regions","Kutup bölgeleri")+'</h4><h5>'+t("Asr with a local shadow","Yerel gölgeyle ikindi")+' · <span id="moonAsrLimit"></span></h5><p>'+
  t("Holding the Sun’s declination at its noon value reproduced all 7,665 printed Asr times in 2027 within one minute. On 815 days the Sun’s centre was below the horizon at noon. The formula still gives a number there, but it cannot establish a local shadow. We left all 1,004 estimated Asr times unchanged.",
  "Güneş’in deklinasyonunu öğle değerinde sabit tutan formül 2027’de 7.665 basılı ikindi saatinin tamamına bir dakika içinde uydu. 815 günde Güneş’in merkezi öğleyin ufkun altındaydı. Formül o günlerde de sayı üretse bile yerel gölgeyi doğrulayamıyor. Takdir edilen 1.004 ikindiye dokunmadık.")+
  '</p><p><code>method-2-local-asr</code> · '+t("Where a local shadow exists, the trial takes the midpoint only when the two rounded models differ by exactly two minutes. In 2027 this recovered 23 matches. Separate 2025, 2026 and 2028 calendars from Longyearbyen and Sveagruva recovered 56 more. All changed times were within 51 seconds of a moving-Sun calculation in PyEphem. The totals still include every estimated Asr.",
  "Yerel gölge varsa ve yuvarlanmış iki hesap tam iki dakika farklıysa deneme ortadaki dakikayı alır. 2027’de 23 eşleşme kazanıldı. Longyearbyen ve Sveagruva’nın 2025, 2026 ve 2028 takvimlerinde 56 eşleşme daha kazanıldı. Değişen tüm vakitler PyEphem ile hesaplanan hareketli Güneş geçişine en fazla 51 saniye uzaktaydı. Toplamlara takdir edilen bütün ikindiler dahil.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="https://praytimes.org/docs/calculation">PrayTimes</a> · <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/moonsighting-asr.json">JSON</a></p><div id="moonAsrTable"></div><p>'+

  t("The 578 high-latitude locations had 177 nights when Isha was at or after the next Fajr under each Hanafi profile. Checking just these 177 conflicts produced an ordered schedule for 145 with the default, 144 with option 0 and 127 with option 1. The remaining cases failed. This checks sequence only.",
  "578 yüksek enlem konumunda her Hanefî profilde aynı 177 gecede yatsı ertesi sabaha denk geldi veya onu geçti. Yalnız bu çakışmalar için gece kontrolü varsayılanla 145, seçenek 0 ile 144 ve seçenek 1 ile 127 kez sıralı sonuç verdi. Kalanlar başarısız oldu. Burada yalnızca vakit sırasını sınadık.")+
  ' <a href="calendar/review/moonsighting-hanafi-check.json">JSON</a></p><p>'+
  t("At 55° N and above we tested one seventh of the night ending at sunrise. We rounded both local horizon crossings to minutes. This recovered 691 dawns without losing a match outside tolerance. Of the original exact matches, 234 became one minute apart. The largest change was 122 minutes near midnight sun. The provider does not specify these rounding choices.",
  "55° kuzey ve üstünde, doğuşla biten gecenin yedide birini denedik. Yerel gün batımını ve doğuşu tam dakikaya yuvarladık. Tolerans kaybı olmadan 691 sabah düzeldi. Önceden birebir eşleşen 234 vakit bir dakika ayrıldı. Gece yarısı güneşine geçişte en büyük değişim 122 dakika oldu. Sağlayıcı bu yuvarlama kararlarını belirtmiyor.")+
  ' <a href="https://www.moonsighting.com/how-we.html">Moonsighting</a> · <a href="calendar/review/previous-night.json">JSON</a></p><div id="moonNight"></div><p>'+
  t("On 209 days the printed Asr was at least two minutes before Dhuhr. Even allowing one minute on each side cannot put them in order. With 7,665 observations each, a 99% target allows 76 misses per clock, or 152 together. At least 57 more misses are unavoidable. At ±3 minutes, keeping the calculated method 2 Dhuhr fixed leaves 149 unavoidable Asr misses. The ceiling is 7,516/7,665 (98.06%) for this polar sample. Allowing both clocks to move removes this mathematical bound.",
  "209 günde basılı ikindi öğleden en az iki dakika önce. Her ikisine bir dakika tolerans tanısak bile doğru sırayı kuramıyoruz. Vakit başına 7.665 ölçümde %99 hedefi en fazla 76 sapmaya izin veriyor. İki vaktin toplam payı 152. En az 57 sapma daha kaçınılmaz. ±3 dakikada yöntem 2 ile hesaplanan öğleyi sabit tutarsak 149 ikindi kaçınılmaz olarak sınır dışında kalır. Bu kutup örnekleminde üst sınır 7.516/7.665 (%98,06). İki saatin de değişmesine izin verilirse bu matematiksel sınır kalkar.")+
  ' <a href="calendar/moonsighting-polar-annual.csv">CSV</a></p><p>'+
  t("Across 578 northern sites in 2025–28, joining daily schedules produced 696 Isha–Fajr overlaps with method 2 and 631 with the trial. For the original 696 dates, the checked overnight API resolved 574 and 628 respectively. The other 68 still return errors. This checks ordering only.",
  "2025–28 döneminde 578 kuzey konumunun günlük sonuçları birleştirildiğinde yöntem 2 ile 696, denemeyle 631 yatsı–sabah çakışması görüldü. Başlangıçtaki 696 gecede sıralama kontrolü sırasıyla 574 ve 628 geceyi çözdü. Kalan 68 gecede hâlâ hata dönüyor. Bu test yalnızca sıralamayı denetler.")+
  ' <a href="calendar/review/night-stress.json">JSON</a></p><h4>'+t("First sunset after midnight sun","Gece yarısı güneşinden sonraki ilk gün batımı")+'</h4><p>'+
  t("In 27 transitions across 2025–28, the checked previous-night trial matched 19 Fajr times within three minutes, up from zero with method 2. Both returned 25 ordered nights. Neither matched any of the 20 printed Isha times within three minutes. Seven were missing. Only eight printed sequences were complete and strictly ordered. This diagnostic is outside the overall score.",
  "2025–28 dönemindeki 27 geçişte gece denetimiyle sabah için ±3 dakika uyumu yöntem 2 ile sıfırken önceki gece denemesiyle 19’a çıktı. İkisi de 25 sıralı gece verdi. Basılı 20 yatsının hiçbiri iki hesapta da ±3 dakikaya girmedi. Yedi yatsı eksikti. Basılı dizilerin yalnızca sekizi eksiksiz ve sıralıydı. Bu inceleme genel puana dahil değil.")+
  ' <a href="calendar/review/moon-restored56.json">JSON</a> · <a href="https://www.moonsighting.com/praytable.php?year=2027&amp;tz=Europe/Oslo&amp;lat=69.683661&amp;lon=18.975338&amp;method=2&amp;both=false&amp;time=0">Tromsø</a></p><p>'+
  t("Applying one seventh to both clocks lost 23 of 91 usable nights in a separate check of 104 transitions at 29 sites. Isha could coincide with Maghrib, so we kept the evening rule.",
  "29 konumdaki 104 geçişi ayrıca sınadık. İki vakte de yedide bir uygulayınca kullanılabilir 91 gecenin 23’ü kayboldu. Yatsı akşamla çakışabildiği için akşamın ardından uygulanan yatsı kuralını koruduk.")+
  ' <a href="calendar/review/short-night56.json">JSON</a></p>'+
  '<details id="allZones" '+(zoneOpen?"open":"")+'><summary>'+t("Malaysia · 12 zones","Malezya · 12 bölge")+' · <span id="zoneLimit"></span></summary><p>'+
  t("We tested the earliest sunrise and latest prayer starts among candidate points. The 2026 trial includes Tanjung Rhu in WLY01 and SGR01. Only KTN01 and KTN02 use 17° Isha. These candidate points are not an official boundary list.",
  "Aday noktalar arasında en erken doğuş ve en geç namaz başlangıçlarını sınadık. 2026 denemesinde WLY01 ve SGR01 için Tanjung Rhu’yu ekledik. Yalnız KTN01 ve KTN02’de 17° yatsı kullandık. Aday noktalar resmî sınır listesi değildir.")+'</p><p>'+
  t("All 12 schedules in the Batoul Apps archive matched JAKIM’s 2026 e-Solat tables minute for minute. The same schedules informed the trial. Using calculateJakimHistoricalZone recovered 5,572 readings at ±1 minute compared with city defaults. All 26,280 were within one minute and 24,178 were exact. Of the previous exact matches, 590 moved one minute.",
    "Batoul Apps arşivindeki 12 takvim JAKIM’in 2026 e-Solat çizelgeleriyle dakika dakika aynı. Denemeyi geliştirirken de bu takvimleri kullandık. calculateJakimHistoricalZone ile şehir hesabına göre 5.572 vakit daha ±1 dakika içine girdi. 26.280 vaktin tamamı bir dakika içindeydi ve 24.178’i birebir eşleşti. Önceden birebir eşleşen 590 vakit bir dakika farklı çıktı.")+
  ' <a href="https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/published.csv">'+t("Archive","Arşiv")+' · <a href="calendar/review/jakim-direct.json">JAKIM 2026 · JSON</a> · <a href="https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/locations.csv">'+t("Points","Noktalar")+'</a></p>'+
  '<label><input id="zoneBelow" type="checkbox"> '+t("Only zones below 99% for any event","En az bir vakitte %99 altında kalan bölgeler")+'</label>'+
  '<h4>'+t("City defaults","Varsayılan şehir hesabı")+'</h4><div id="zoneCities"></div><h4>'+t("Zone trial","Bölge denemesi")+'</h4><div id="zoneTable"></div></details></section>'+
  '<p><a href="calendar/review/events.csv" download>'+t("Full study · ±1 min CSV","Tüm çalışma · ±1 dk CSV")+'</a></p><p>'+t("When in doubt, consult your local religious authority’s timetable.","Emin olmadığınızda yerel dinî kurumun resmî takvimini kontrol edin.")+'</p>';
 byId("clockFilter").onchange=e=>{selected=Number(e.target.value);tables()};
 byId("zoneBelow").onchange=()=>tables();
 byId("belowTarget").onchange=e=>{below=e.target.checked;tables()};
 byId("methodPicker").onchange=e=>{location.hash=e.target.value?"method-"+e.target.value:"overview"};
 byId("londonAsr").onchange=()=>tables();
 byId("clockVersion").onchange=e=>{clockVersion=e.target.value;tables()};
 byId("tolerance").onchange=e=>{minutes=Number(e.target.value);tables()};
 byId("continentFilter").value=area;
 byId("placeSearch").value=placeQuery;
 byId("placeSearch").oninput=e=>{placeQuery=e.target.value;placeTable()};

 byId("countrySearch").value=query;
 byId("countrySearch").oninput=e=>{query=e.target.value;countryTable()};
 byId("continentFilter").onchange=e=>{area=e.target.value;countryTable()};
 groupStudies();
 showReport();
}
mount(researchPage);
window.addEventListener("hashchange",showReport);
