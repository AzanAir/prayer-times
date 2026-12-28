// The same reviewed counts generate both the tables and the downloadable CSV.
const {methods:profiles,areas,countries,previews,zoneRows}=reportData;
let placeMethod="diyanet",placeQuery="",clockVersion="verified";
const reviewedById=new Map(reportData.verifiedClocks.sites.map(r=>[r.id,r]));
const refreshedCities=new Map(reportData.annualClocks.sites.filter(r=>r.revisions[60]||r.revisions[-60]).map(r=>[r.city,r]));
function placeVersion(d){
 const verified=clockVersion==="verified"&&reviewedById.get(d.clockId);
 if(verified)return {...d,hour:0,name:d.name+" · "+verified.id,events:verified.verified.map(r=>r.slice(0,3)),windows:verified.verified.map(r=>r.slice(3))};
 const row=clockVersion!=="archive"&&d.method==="diyanet"&&refreshedCities.get(d.name);
 return row?{...d,hour:row.hour,events:row.current.map(r=>r.slice(0,3)),windows:row.current.map(r=>r.slice(3))}:d;
}
const versionRows=(code,original)=>clockVersion==="verified"?
 reportData.verifiedClocks.summary[code]?.verified??reportData.annualClocks.summary[code]?.current??original:
 reportData.annualClocks.summary[code]?.[clockVersion]??original;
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
  const values=events.map(e=>eventCell(e,contrast,["Diyanet","overview","ditibRelay","combinedNoon","africaPoints","springWeek","printedWeek","noonForecast","indexedComparison","dohaPreview","dohaPoints","moonWorldTable","my27Table","jakimAnnual","JAKIM","JAKIM · "+t("City","Şehir"),"austin","minneapolis","Selangor","selangorReuse","mwlAthens","tunisiaYears","moscowLocal","londonUnified","ammanPreview","moroccoPreview","moroccoGuard",t("Places","Konumlar")].includes(context)?minutes:1)).join("");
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
 const visible=countries.map(d=>scored(d,versionRows(d.code,reportData.tolerance.country[d.code]))).filter(d=>(area==="all"||area===d.region)&&lower(name(d)+" "+d.code).includes(lower(query.trim())))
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
 const hanafi=byId("londonAsr").value==="hanafi";
 byId("londonTolerance").textContent=minuteLabel(minutes);
 byId("londonUnified").innerHTML=comparison(lupt.flatMap(r=>[r.baseline,r.trial].map((counts,i)=>({
  label:(r.id.startsWith("elm")?"ELM ":"LUPT ")+r.id.slice(-4),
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
function stageSummary(){
 const data=profiles.filter(d=>d.type!=="contrast").map(d=>reportData.tolerance.methods[d.id]);
 const rows=data.flat();
 byId("milestones").innerHTML=thresholds.map(goal=>{
  const pass=r=>r[0]&&100*r[minutes+1]>=goal*r[0];
  const count=rows.filter(pass).length;
  return '<div><span>'+percent(goal)+' · '+minuteLabel(minutes)+'</span><strong>'+count+' / '+rows.length+'</strong><span>'+
   t("All six events in ","Altı vakti de geçen ")+data.filter(events=>events.every(pass)).length+t(" methods"," yöntem")+'</span></div>';
 }).join("");
}
function methodBreakdown(d){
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
  ["validation",{clockStudy:"diyanet",karachiStudy:"karachi",kingLocation:"isna",austinStudy:"isna",minneapolisStudy:"isna",usStudy:"isna",dawnStudy:"isna",kingPaper:"isna",lisbonStudy:"portugal",kelantanStudy:"jakim",myStudy:"jakim",malaysiaStudy:"jakim"}],
  ["experiments",{dohaStudy:"qatar",singaporeStudy:"singapore",tunisStudy:"tunisia",polarStudy:"moonsighting",allZones:"jakim"}]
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
 const scoped=key.match(/^([a-z-]+)-(locations|experiments|validation)$/);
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
 const links=[byId("locations"),byId("regions"),byId("validation"),...main.querySelectorAll("section[data-owner]:not(#regions)"),byId("experiments")].filter(el=>!el.hidden);
 byId("outline").innerHTML=links.map(el=>'<a href="#'+(["locations","experiments","validation"].includes(el.id)?active+"-"+el.id:el.id)+'">'+(el.id==="locations"?t("Locations","Konumlar"):el.id==="regions"?t("Regions","Bölgeler"):el.querySelector("h2").textContent)+'</a>').join("");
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
function kingstonClocks(){
 const labels=[t("Moving Sun","Hareketli Güneş"),t("Evening reflection","Akşamı yansıtma"),t("00 UTC next day","Ertesi gün 00 UTC"),t("At Isha","Yatsı anı"),t("Local midnight","Yerel gece yarısı")];
 const table=(title,headers,rows)=>'<div class="scroll" tabindex="0" role="region" aria-label="'+title+'"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(([name,...cells])=>'<tr><th scope="row">'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const columns=reportData.kingColumns;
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
 const replay=reportData.springWeek.groups;
 byId("springLimit").textContent=minuteLabel(minutes);
 byId("springRows").innerHTML=comparison(["AS","OC","world","EU","NA","SA","AF"].flatMap(k=>{
  const g=replay[k];
  return ["base","spring","trial","independent"].map((stage,i)=>({
   label:regionLabels()[k],place:t(["Default","Spring only","All phases","All phases · independent onset"],["Varsayılan","Yalnız ilkbahar","Tüm dönemler","Tüm dönemler · ayrı başlangıç"])[i],
   type:"contrast",events:(stage==="independent"?reportData.springIndependent.groups[k].trial:g[stage]).map(c=>[g.days,c[0],c[minutes]])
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
 if(detail)methodBreakdown(detail);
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
 byId("regionTable").innerHTML=comparison(areas.map(d=>scored(d,versionRows(d.code,reportData.tolerance.regions[d.code]??reportData.tolerance.country[d.code]))).filter(matches).map(d=>({...d,label:regionLabels()[d.code],place:locations(d)})),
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
  '<div data-overview class="research-metrics" id="milestones"></div><p data-overview class="metric-note">'+t("Each count covers 21 methods × 6 events. Missing events cannot pass. One comparison uses different rules and is shown separately.",
  "Sayılar 21 yöntem × 6 vakti kapsıyor. Eksik vakitleri başarılı saymıyoruz. Kuralları farklı bir örneklemi ayrıca gösteriyoruz.")+'</p>'+
  '<section data-detail class="panel" id="samplePanel"><div class="heading"><h2>'+t("Calendar comparison","Takvim karşılaştırması")+'</h2><a id="reportSource">'+t("Method and sources →","Yöntem ve kaynaklar →")+'</a></div><p id="sampleInfo"></p><div id="outline"></div><div id="methodBreakdown"></div><p id="nextHint"></p></section>'+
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
  ' <a href="https://rhodesmill.org/pyephem/rise-set.html">PyEphem</a> · <a href="calendar/review/bounds.csv">CSV</a></p><div id="limitTable"></div></details></section></div><p data-detail class="metric-note">'+t("Location tables follow your tolerance. Trials use ±1 minute unless otherwise indicated.","Konum tablosu seçilen toleransı izler. Denemelerde aksi belirtilmedikçe tolerans ±1 dakikadır.")+'</p>'+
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
  '<p>'+t("We checked 17 annual Diyanet exports on 28 December 2026. Five differed from the archive. The other 733 locations retain their original data. The selector updates region, country and location results without changing a single calculated time.",
  "28 Aralık 2026’da Diyanet’in 17 yıllık takvim dosyasını kontrol ettik. Beşi ilk arşivden farklıydı. Diğer 733 konumda ilk veriler korundu. Seçim bölge, ülke ve konum sonuçlarını günceller. Hesaplanan saatler aynıdır.")+'</p>'+
  '<p>'+t("The default view converts only the reference clocks on 4,253 location-days across 13 locations. We retain all 273,587 location-days and score every remaining difference. Select raw to see the printed times without conversion.",
  "Varsayılan görünümde 13 konumda 4.253 gün için yalnız referans saatini yerel saate çevirdik. 273.587 konum-gününün tamamı hesapta. Dönüşümden sonra kalan her farkı sayıyoruz. Basılı saatleri doğrudan karşılaştırmak için ham görünümü seçin.")+'</p>'+
  '<details id="verifiedStudy"><summary>'+t("Clock decisions and sources","Saat kararları ve kaynaklar")+'</summary><p>'+
  t("For each listed period the reference noon differs from independent solar transit plus five minutes by one hour within one minute. We checked both horizon events and IANA offsets. The sign below is the change applied to the reference. In Gagra and Gali the printed schedule fits Georgia’s UTC+4. Local clocks use UTC+3. Comparing the same instants gave 4,070 exact matches and all 4,380 within one minute. This does not establish an error by the publisher. Altai remains unresolved.",
  "Listelenen dönemlerde referans öğlesi, bağımsız güneş öğlesine beş dakika eklendiğinde 59–61 dakika farklıydı. Güneş doğuşu, akşam ve IANA saatlerini de kontrol ettik. İşaret referansa uygulanan değişimi gösteriyor. Gagra ve Gali’de basılı takvim Gürcistan’ın UTC+4 saatine uyuyor. Yerel kullanım UTC+3. Aynı anları karşılaştırdığımızda 4.380 vaktin 4.070’i birebir, tamamı bir dakika içinde kaldı. Bu sonuç yayıncının hata yaptığını göstermiyor. Altay için belirsizlik sürüyor.")+
  ' <a href="https://data.iana.org/time-zones/tzdb/zone1970.tab">IANA</a> · <a href="https://www.iana.org/time-zones/releases/2026f">2026f</a> · <a href="https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf">Georgia</a> · <a href="https://time.is/Gagra">Gagra</a> · <a href="https://time.is/Gali">Gali</a> · <a href="https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html">Altai</a></p><h4>'+t("Effect of the reference clock","Referans saatinin etkisi")+' · <span id="clockImpactWindow"></span></h4><div id="clockImpact"></div><div id="verifiedSites"></div><p><a href="calendar/review/verified-clocks.csv">CSV</a> · <a href="calendar/review/verified-clocks.json">JSON</a></p></details>'+
  '<details id="altaiStudy"><summary>'+t("Altai · unresolved reference clock","Altay · belirsiz referans saati")+' · <span id="altaiWindow"></span></summary><p>'+
  t("The 2026 airfield supplement lists UTC+7. All 1,460 UTC readings for civil twilight, sunrise and sunset agreed with PyEphem within a minute at the airport. This tests the solar calculation, but cannot resolve civil time in the city. The winter flight schedule uses Ulaanbaatar time. In the December 2026 passenger schedules, Altai shows the same clocks while Khovd shows one hour earlier.",
  "2026 havacılık ekinde UTC+7 yazıyor. Havalimanında doğuş, batış ve iki sivil alacakaranlık için 1.460 UTC kaydının tamamı PyEphem ile bir dakika içinde uyuştu. Bu kontrol şehirde hangi saatin kullanıldığını belirlemiyor. Kış uçuş tarifesi Ulan Batur saatini kullanıyor. Aralık 2026 yolcu tarifelerinde Altay aynı saati, Hovd ise bir saat öncesini gösteriyor.")+
  ' <a href="https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html">ZMAT §3.2</a> · <a href="https://atfm.ncac.mn/wp-content/uploads/2026/12/2026-2027-W-%D3%A9%D3%A9%D1%80%D1%87%D0%BB%D3%A9%D0%BB%D1%82_5-%D0%BE%D1%80%D0%BE%D0%BD-%D0%BD%D1%83%D1%82%D0%B0%D0%B3.pdf#page=1">ATFM</a> · <a href="https://flyteam.jp/en/airline_route/ubn_lti/flight_schedule">OM41</a> · <a href="https://flyteam.jp/en/airline_route/lti_ubn/flight_schedule">OM42</a> · <a href="https://flyteam.jp/en/airline_route/ubn_hvd/flight_schedule">OM31</a> · <a href="https://flyteam.jp/en/airline_route/hvd_ubn/flight_schedule">OM32</a></p><p>'+
  t("Only the last column assumes the 2027 Altai timetable prints UTC+7. All 2,190 calculated instants remain identical in UTC. We still count all 365 days in the reviewed score using UTC+8. The scenario is separate from the calendar selector and does not change the catalog.",
  "Yalnız son sütun 2027 Altay takviminin UTC+7 kullandığını varsayıyor. Hesaplanan 2.190 anın tamamı UTC olarak aynı. Mevcut puanda UTC+8 ile 365 günün tümünü sayıyoruz. Bu deneme takvim seçicisinden bağımsızdır ve kataloğu değiştirmez.")+
  ' <a href="https://namazvakitleri.diyanet.gov.tr/en-US/15521/prayer-time-for-altay-govi-altay">Diyanet 15521</a> · <a href="https://data.iana.org/time-zones/tzdb/asia">IANA</a> · <a href="calendar/review/altai-utc.json">UTC JSON</a> · <a href="calendar/review/altai-reference.json">2027 JSON</a></p><div id="altaiTable"></div></details>'+
  '<div id="regionTable"></div><details id="annualStudy"><summary>'+t("Which calendars changed?","Hangi takvimler değişti?")+'</summary><p>'+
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
  '<details id="springStudy"><summary>'+t("Full-year forecast with earlier observations","Önceki gözlemlerle tam yıl tahmini")+' · <span id="springLimit"></span></summary><p>'+
  t("All 750 locations and 273,587 observed days count, including the input weeks. We used the preceding seven dates for the spring transition and the first seven days without modelled dawn for later estimates. Without enough earlier data the default stands. All rows use the same verified local clock conversions. Altai and Pingxiang retain their differences.",
  "Girdi haftaları dahil 750 konumda gözlenen 273.587 günün tümünü saydık. İlkbahar geçişi için önceki yedi günü, sonraki tahminler için modelde imsak geçişi bulunmayan ilk yedi günü kullandık. Yeterli geçmiş veri yoksa varsayılanı koruduk. Tüm satırlarda aynı doğrulanmış yerel saat dönüşümleri geçerli. Altay ve Pingxiang farkları puanda kaldı.")+
  '</p><div id="springRows"></div><p>'+
  t("A −18° crossing still existed on 288 of the 355 spring dates with a change. The trial predicts a published schedule. At ten sites the combined trial gained 1,194 Fajr and 1,141 Isha matches within one minute worldwide. It lost no earlier matches at any displayed tolerance. Africa still falls below 99%. The trial requires a local calendar and uses the same year in which the rules were developed. This is separate from the default score.",
  "İlkbahar denemesinin değiştirdiği 355 günün 288’inde Güneş hâlâ −18° seviyesinden geçiyordu. Deneme takvim saatini tahmin eder. Üç dönemi birlikte değerlendirdiğimizde on konumda 1.194 imsak ve 1.141 yatsı daha ±1 dakikaya girdi. Gösterilen toleransların hiçbirinde önceki eşleşmelerden kayıp olmadı. Afrika hâlâ %99 altında. Deneme için yerel takvim gerekiyor. Kuralları geliştirdiğimiz yılı tekrar kullandık. Sonucu varsayılan puandan ayrı tuttuk.")+
  '</p><p>'+t("The last row lets each twilight respond separately to two consecutive days of consistent signals when the paired rule is inactive. It adds 64 Fajr and 18 Isha matches within one minute worldwide without losing an earlier match. The same 2027 dates informed the rule. This is a forecast of the published timetable.",
    "Son satırda ortak kural devreye girmediğinde iki gün üst üste tutarlı fark görülen imsak veya yatsıyı ayrı tahmin ettik. Dünya genelinde 64 imsak ve 18 yatsı daha bir dakika içine girdi. Önceki eşleşmeler korundu. Kuralı aynı 2027 tarihleriyle geliştirdik. Deneme yayımlanan takvimi tahmin ediyor.")+
  '</p><p><a href="calendar/review/spring-independent.json">Independent onset · JSON</a> · <code>calculateDiyanetSpringTrial</code> · <a href="calendar/review/spring-week.json">JSON</a> · <a href="calendar/review/last-dawn-jpl.json">JPL / PyEphem</a></p></details>'+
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
  '<h4>Pingxiang · 萍乡 · SXHWY</h4><p>'+
  t("The fitted longitude of 113.38° E is west of the municipality’s reported range, 113°35′–114°17′ E. Both the fit and a test at the westernmost longitude matched all 2,190 times within a minute. Only 435 were exact at that longitude, compared with 2,186 at the fit. Neither establishes the city centre. We kept the Jiangxi point and ID.",
  "Takvimden çıkarılan 113,38° doğu boylamı, belediye için verilen 113°35′–114°17′ doğu aralığının batısında. Hem bu noktada hem batı sınırının boylamında 2.190 vaktin tamamı bir dakika içindeydi. Sınır boylamında 435, takvimden çıkarılan noktada 2.186 birebir eşleşme var. İki sonuç da şehir merkezini belirlemiyor. Jiangxi noktasını ve kimliğini koruduk.")+
  ' <a href="https://www.weather.com.cn/cityintro/101240901.shtml">中国天气网</a> · <a href="https://szjyzx.nchu.edu.cn/sqjy/sqzl/gk/content_127351">南昌航空大学</a> · <a href="https://www.geonames.org/1798654/">GeoNames</a> · <a href="calendar/review/pingxiang.json">JSON</a></p><div id="pingxiang"></div>'+
  '<p>'+t("Aihui, China · The trial places the first returning dawn before midnight using a fixed solar declination. Ending the transition immediately recovered 38 dawns in 2027, from 327/365 to 365/365. A 39th improved from one minute to exact. No other clock changed in the 750-place replay. Only one archived site tested this branch. A separate 2025–28 simulation across 3,060 locations changed 836 dawns. All followed the previous Isha by at least 153 minutes.",
  "Aihui, Çin · Deneme, Güneş’in dik açıklığını gün boyunca sabit kabul ederek ilk dönüşü gece yarısından önceye yerleştiriyor. Geçişi doğrudan bitirmek 2027’de 38 sabahı geri kazandırdı. Uyum 327/365’ten 365/365’e çıktı. Bir sabah daha bir dakika farktan birebir eşleşmeye geçti. 750 konumun kalan vakitleri aynı kaldı. Arşivde bu koşulu yalnız bir konum sağladı. 2025–28 için 3.060 konumluk ayrı simülasyonda 836 sabah değişti. Hepsi önceki yatsıdan en az 153 dakika sonraydı.")+
  ' <a href="https://mihrabhq.github.io/mihrab-methods/diyanet/">Mihrab Methods</a> · <a href="calendar/review/transition.json">JSON</a></p>'+
  '<h4>'+t("Does the Sun reach −18°? ","Güneş −18° seviyesine ulaşıyor mu? ")+'<span id="returnLimit"></span></h4><p>'+
  t("For the morning of 14 July 2027 in Aihui the trial gives 23:43 on 13 July. PyEphem and JPL DE421 put the Sun only 17.967° below the horizon at its lowest. The first rising crossing is at 23:55 on 14 July, for the next morning. A calendar match can still be an estimate.",
  "Aihui’de 14 Temmuz 2027 sabahı için deneme 13 Temmuz 23.43 veriyor. PyEphem ve JPL DE421 hesaplarına göre Güneş o gece ufkun en fazla 17,967° altına iniyor. İlk yükselen geçiş 14 Temmuz 23.55’te, ertesi sabaha ait. Takvimle eşleşen bir vakit yine de takdir olabilir.")+
  '</p><p>'+t("Of 836 changed times, 36 lack a crossing. They include the last estimated night in all 26 site-years and the following night in ten. Only the other 800 can be compared with the unrounded crossing. This table measures solar timing, separately from the published calendar.",
  "Değişen 836 vaktin 36’sında geçiş yok. Bunlar 26 konum-yılın her birindeki son takdir gecesini ve onunda bir sonraki geceyi kapsıyor. Yalnızca kalan 800 vakti yuvarlanmamış geçişle karşılaştırabiliyoruz. Bu tabloda takvim uyumundan ayrı olarak Güneş’in konumuna göre zaman farkını ölçüyoruz.")+
  ' <a href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a href="calendar/review/returning-dawn.json">PyEphem</a> · <a href="calendar/review/returning-dawn-jpl.json">DE421</a></p><div id="returnTable"></div><p>'+
  t("The solar check recomputes the Sun’s position throughout the night. It withholds results within one arcminute of the threshold. On the changed dates it matched 796 of 800 physical crossings within 60 seconds. It recovered 12 of the 16 previous misses at ±3 minutes. Four uncertain crossings count as misses. Across all dates at the same 13 sites in 2025–28, 14,308 of 14,315 crossings matched within 60 seconds.",
  "Astronomi kontrolü Güneş’in konumunu gece boyunca yeniden hesaplıyor. Eşiğe bir yay dakikası veya daha yakınsa saat vermiyor. Değişen tarihlerde 800 fiziksel geçişin 796’sı 60 saniye içinde kaldı. ±3 dakika sınırını aşan 16 vaktin 12’sini geri kazandık. Dört belirsiz geçişi kayıp saydık. Aynı 13 konumda 2025–28 döneminin tamamında 14.315 geçişin 14.308’i 60 saniye içinde eşleşti.")+
  '</p><p>'+t("For Aihui in 2027 the solar check returned 320 times. Substituting these times would lose 43 matches against the printed timetable at ±1 minute and 35 at ±3. The calculator shows both readings separately.",
  "Aihui’de 2027 için astronomi kontrolü 320 saat verdi. Bunları basılı takvim tahmini yerine kullanırsak ±1 dakikada 43 ve ±3 dakikada 35 eşleşme kayboluyor. Hesaplayıcı iki sonucu ayrı gösteriyor.")+
  ' <a href="'+urlFor("calculator.html")+'&amp;dawn=7JHLD">'+t("Open Aihui · 14 July","Aihui · 14 Temmuz’u aç")+'</a> · <a href="calendar/review/dawn-inspection.json">JSON</a></p>'+
  '<h4>'+t("Southern summer · 2025–28","Güney yazı · 2025–28")+'</h4><p>'+
  t("The seasonal model returned no schedule on 840 of 4,383 city-days. The trial keeps local daytime events and estimates missing twilight. These cities have no matching calendar in our archive. This separate solar check uses a fixed ±3 minutes and contributes nothing to the official score.",
    "Mevsimsel hesap 4.383 şehir-günün 840’ında takvim üretemedi. Deneme gündüz vakitlerini yerel tutuyor ve eksik alacakaranlık vakitlerini takdir ediyor. Arşivimizde bu şehirlerin takvimi yok. Bu ayrı astronomi kontrolü sabit ±3 dakika kullanıyor ve resmî uyum puanına katılmıyor.")+
  '</p><div id="southernTable"></div><p>'+t("PyEphem and JPL DE421 agree on 107 evening crossings. The trial matches 104 and treats three borderline crossings as uncertain. The shortest interval between Isha and the next Fajr was 64 minutes. Choosing the nearest latitude separately for each event in 0.1° steps left just six minutes.",
    "PyEphem ve JPL DE421 aynı 107 yatsı geçişini buldu. Deneme 104’üyle uyuştu, sınırdaki üçünü belirsiz saydı. Yatsı ile sonraki imsak arasındaki en kısa süre 64 dakikaydı. Her vakit için ayrı ayrı 0,1° adımlarla en yakın enlemi seçince bu süre altı dakikaya indi.")+
  ' <a href="calendar/review/southern-twilight.json">JSON</a></p>'+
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
  ' <a href="https://cdn.banuri.edu.pk/banuri-panel/cdn/pdf/2020/04/20200427120241_2430.pdf#page=3">PDF</a> · <a href="https://www.banuri.edu.pk/readquestion/144112201338/12-08-2020">Banuri Town</a> · <a href="calendar/review/karachi-transit.json">JSON</a></p>'+
  '<h3 id="kingLocation">'+t("Kingston · does location explain the gap?","Kingston · fark koordinatlardan mı kaynaklanıyor?")+'</h3><p>'+
  t("For all 365 days of 2026 we kept ISNA, the date and Toronto time fixed. Changing only the coordinates shifted each of the six events by at most one minute. At the centre, 125 dawns were two minutes early and 13 were three minutes early. The centre’s address does not establish which coordinates the publisher used.",
  "2026’nın 365 gününde ISNA yöntemini, tarihi ve Toronto saat dilimini sabit tuttuk. Yalnızca koordinatları değiştirdiğimizde altı vaktin her biri en fazla bir dakika oynadı. Merkez binasında 125 sabah takvimden iki dakika, 13 sabah üç dakika erken çıktı. Kurumun adresi takvim için hangi noktayı kullandığını göstermiyor.")+
  ' <a href="calendar/review/kingston-location.json">JSON</a></p><div id="kingPoints"></div>'+
  '<h3 id="austinStudy">ISNA · Austin · 2025 · <span id="austinWindow"></span></h3><p>'+
  t("ICGA hosts IslamicFinder calendars using ISNA angles of 15° at dawn and night. Five sheets print 30.1678, −97.8225. At that point 145 of 148 dawns agree within one minute, compared with 121 at the catalog point. Both reach 148 within two minutes.",
    "ICGA’nın paylaştığı IslamicFinder takvimleri sabah ve yatsıda ISNA’nın 15° açısını kullanıyor. Beş ayda 30,1678 ve −97,8225 koordinatları yazılı. Bu noktada 148 sabahın 145’i, katalog noktasında 121’i bir dakika içinde. İki dakikada iki nokta da 148’e ulaşıyor.")+
  '</p><div id="austinTable"></div><p>'+
  t("For the other 217 days the PDF point is an assumption. On March 6, 8, 12, 14, 16 and 17 some printed times differ by over three minutes. We retained them and kept this study separate from Kingston. The Kingston trial recovers three dawns in the five confirmed months at ±1 minute but loses two exact matches.",
    "Kalan 217 gün için PDF noktasını varsaydık. 6, 8, 12, 14, 16 ve 17 Mart’ta bazı basılı saatler üç dakikadan fazla sapıyor. Bu günleri koruduk ve Austin’i Kingston puanından ayrı tuttuk. Kingston deneyi koordinatı yazılı beş ayda ±1 dakikada üç sabahı daha yakalıyor, iki birebir eşleşmeyi kaybediyor.")+
  '</p><p>'+t("The Austin print trial rounds the reflected time to the nearest minute and caps the delay at 55 seconds after the 15° crossing. On the 148 days with coordinates, exact dawns rose from 65 to 82. All 148 were within one minute, including 2, 5 and 13 September. No exact match was lost. The other five columns repeat the PDF point calculation. This retrospective comparison does not change ISNA.",
   "Austin baskı deneyi, akşamdan yansıtılan saati en yakın dakikaya yuvarlıyor ve 15° sabah geçişinden en fazla 55 saniye sonrasına izin veriyor. Koordinatı yazılı 148 günde birebir eşleşen sabah sayısı 65’ten 82’ye çıktı. 2, 5 ve 13 Eylül dahil 148 sabahın tamamı bir dakika içinde kaldı. Birebir eşleşme kaybı yok. Diğer beş sütun PDF noktasındaki hesabı tekrarlıyor. Bu geçmiş takvim deneyi ISNA’yı değiştirmiyor.")+
  '</p><p id="austinSources"></p><p><a href="calendar/review/austin-isna.json">JSON</a></p>'+
  '<details id="austinMarchStudy"><summary>'+t("March 2025 · Can one clock shift explain the six dates?","Mart 2025 · Altı gündeki farklar saat diliminden mi?")+'</summary><p>'+
  t("Each cell shows Fajr / Isha in minutes relative to ICGA. Positive means later. The last column uses all six events. Even the best common shift chosen separately for each date leaves at least one error of 28–61 minutes against DE421 at the assumed point.",
    "Her hücrede ICGA’ya göre sabah / yatsı farkı dakika olarak gösteriliyor. Artı değer daha geç demek. Son sütunda altı vakti kullandık. Her gün için ayrı bir saat kaydırması seçsek bile varsayılan noktada DE421’e göre en az bir vakitte 28–61 dakika fark kalıyor.")+
  '</p><div id="austinMarch"></div><p>'+
  t("Both nearby calendars agree with the rounded 15° crossings within a minute at dawn and night on all available dates (31 and 29 days). Their locations differ and their calculation settings are unconfirmed. We keep all ICGA readings in the comparison. The clock advanced on 9 March.",
    "Yakındaki iki takvimde de mevcut tüm tarihlerde (31 ve 29 gün) sabah ve yatsı, dakikaya yuvarlanan 15° geçişleriyle bir dakika içinde uyuşuyor. Noktalar farklı ve hesap ayarları doğrulanmadı. ICGA’nın tüm kayıtlarını karşılaştırmada tuttuk. Saatler 9 Mart’ta ileri alındı.")+
  '</p><p><a href="'+reportData.austin.sources[2].url+'">ICGA</a> · <a href="'+reportData.austinMarch.sources.nam+'">NAMCC ('+t("indexed copy","dizin kopyası")+')</a> · <a href="'+reportData.austinMarch.sources.icb+'">ICBC</a> · <a href="https://www.timeanddate.com/time/change/usa/austin?year=2025">Austin DST</a> · <a href="calendar/review/austin-march.json">JSON</a></p></details>'+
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
  dawnAngles()+
  '<h3 id="lisbonStudy">'+t("Lisbon · dawn within one minute of the solar crossing","Lizbon · Güneş geçişine bir dakika yakın imsak")+'</h3><p>'+
  t("The Lisbon trial limits the rounded reflection to within 60 seconds of the morning 18° crossing. It recovered 43 dawns in 2026 and 50 in 2027 with no losses outside tolerance. Ten exact matches became one minute apart. The printed dawn was two minutes later on 18 August 2026 and 19 August 2027. Independent PyEphem checks stayed within 60 seconds on all 730 dates. Only dawn and its associated imsak change.",
  "Lizbon denemesinde yansıtılan saati, sabahki 18° geçişine en fazla 60 saniye uzaklıkta tuttuk. 2026’da 43, 2027’de 50 sabah düzeldi. Tolerans dışına çıkan yeni vakit olmadı. On birebir eşleşme bir dakika ayrıldı. Basılı vakit 18 Ağustos 2026 ve 19 Ağustos 2027’de iki dakika daha geçti. Bağımsız PyEphem kontrolünde 730 günün tamamı 60 saniye içinde kaldı. Yalnız sabah ve ona bağlı imsak değişir.")+
  ' <a href="https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2026.pdf">CIL 2026</a> · <a href="https://irp.cdn-website.com/cce0f1db/files/uploaded/lisboa_2027.pdf">CIL 2027</a> · <a href="calendar/review/lisbon-geometry.json">PyEphem</a> · <a href="calendar/review/lisbon.json">JSON</a></p><div id="lisbonTable"></div>'+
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
  t("Across 29 e-Solat calendars, 63,459 of 63,510 clocks were within a minute. All 27 zones available in the historical trial reached 365/365 per event. We retained the two Kedah controls with 51 differences. 45 of the 51 misses were Asr. Using the yearbook alone misses 11 dawns and two afternoons each in WLY01 and SGR01. Both retain the Tanjung Rhu proxy. Choose a zone code for its survey reference or a linked city to open the calculator.",
  "29 e-Solat takviminde 63.510 vaktin 63.459’u bir dakika içinde kaldı. Tarihsel denemede sunulan 27 bölgenin her vaktinde 365/365 uyum var. 51 farkın bulunduğu iki Kedah bölgesini de tabloda tuttuk. 51 farkın 45’i ikindide. Yalnız yıllıktaki noktaları kullanınca WLY01 ve SGR01’in her birinde 11 imsak ve iki ikindi toleransı aşıyor. İkisinde de Tanjung Rhu için seçtiğimiz yaklaşık noktayı koruduk. Bölge kodu yıllıktaki referans sayfasını, şehir bağlantısı hesaplayıcıyı açar.")+
  '</p><p>'+t("For 29 of 31 catalog locations the optional zone calculation gained 17,451 matches without losing a one-minute match. Of the original exact results, 1,028 moved by a minute. Locations sharing a calendar count once in the zone table. The other twelve-zone study overlaps this one. The main method score still uses point calculations.",
  "31 katalog konumunun 29’unda seçimlik bölge hesabı 17.451 eşleşme kazandırdı. Tolerans kaybı yok, önceki birebir sonuçların 1.028’i bir dakika değişti. Ortak takvimler bölge tablosuna bir kez girdi. On iki bölgeli diğer çalışma bu örneklemle örtüşüyor. Ana yöntemin puanı hâlâ nokta hesabını kullanıyor.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a> · <a href="calendar/review/malaysia-catalog.json">JSON</a></p><details id="myDetail"><summary>'+t("Show all 29 zones","29 bölgeyi göster")+'</summary><div id="myCatalog"></div></details>'+
  '<h4>'+t("Kedah · testing monthly offsets","Kedah · aylık farkların sınanması")+'</h4><p>'+
  t("For each Hijri month, we used its first available day to measure differences from KDH01. We then added those differences to calculated KDH01 times for the remaining days. All 8,460 clocks were within one minute in 2024 and 2026. This requires calendar input. We excluded the 13 calibration dates per zone and year from both columns. This gained 155 matches within a minute without losing any, while 415 exact matches shifted by one minute. The model stays out of the library.",
  "Her hicrî ayın ilk mevcut gününde KDH01 ile farkı ölçtük. Kalan günlerde hesaplanan KDH01 saatlerine bu farkları ekledik. 2024 ve 2026’da 8.460 vakit bir dakika içinde kaldı. Bu hesap takvim verisi gerektiriyor. Her yıl ve bölge için kullanılan 13 günü iki karşılaştırmadan da çıkardık. 155 vakit toleransa girdi, hiçbiri çıkmadı. 415 birebir eşleşme bir dakika kaydı. Model kütüphaneye eklenmedi.")+
  ' <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-01-WAKTU-SOLAT.pdf">KDH01</a> · <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf">KDH02</a> · <a href="https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf">KDH05</a> · <a href="calendar/review/kedah.json">JSON</a></p><div id="myKedah"></div>'+
  '<h4>'+t("Kedah · predicting Asr without printed clocks","Kedah · yayımlanmış saatleri kullanmadan ikindi tahmini")+'</h4><p>'+
  t("For each Hijri month within a calendar year, we rounded the largest unrounded Asr difference from KDH01 to the nearest minute. We added that shift to each calculated KDH01 time. The calendar supplies month boundaries only. PyEphem and the library agreed on every shift. The same rule matched all 1,095 dates within one minute in three new zones. In KDH05 on 11 and 18 April 2024 it changed a one-minute delay to two minutes. This remains a research result.",
  "Yıl içindeki her hicrî ay için KDH01’e göre ham ikindi farklarının en büyüğünü en yakın dakikaya yuvarladık. Bu farkı hesaplanan günlük KDH01 vaktine ekledik. Takvimden yalnız ay sınırlarını aldık. PyEphem ve kütüphane aynı aylık farkları verdi. Üç yeni bölgede 1.095 günün tamamı bir dakika içinde kaldı. KDH05’te 11 ve 18 Nisan 2024’te bir dakikalık gecikme iki dakikaya çıktı. Bu yüzden kuralı araştırma aşamasında tuttuk.")+
  ' <a href="calendar/review/kedah-asr.json">JSON</a></p><div id="myAsr"></div>'+
  '<h3 id="malaysiaStudy">'+t("Malaysia · changing zone boundaries","Malezya · değişen bölge sınırları")+'</h3>'+
  '<h4>'+t("JAKIM · 33 annual calendars in 2027 · ","JAKIM · 2027 yılı için 33 takvim · ")+'<span id="jakimAnnualLimit"></span></h4><p>'+
  t("The area calculations matched 72,265 of 72,270 times within one minute and all within two. Both Kelantan areas use 17° for Isha. These are area estimates, separate from the 2026 city table. The links open verified catalog entries.",
    "Bölge hesabında 72.270 vaktin 72.265’i bir dakika, tamamı iki dakika içinde. İki Kelantan bölgesinde yatsı 17° ile hesaplandı. Bu sonuçlar 2026 şehir tablosundan ayrı tutuldu. Bağlantılar doğrulanan katalog kayıtlarını açar.")+
  ' <a href="https://www.e-solat.gov.my/">JAKIM e-Solat</a> · <a href="calendar/review/jakim-2027.json">JSON · 12</a> · <a href="calendar/review/selangor-codes.json">Selangor · 9</a> · <a href="calendar/review/jakim-extension.json">JSON · +13</a></p>'+
  '<p>'+t("Sarawak changed from nine state zones to twelve on 1 January 2027. SWK codes refer to the e-Solat exports. For Miri, 741 of 2,190 times in a secondary copy of the state schedule were one minute later. For Sibu, Lubok Antu and Kuching every time agreed. This separate check does not add observations to the score.",
    "Sarawak 1 Ocak 2027’de 9 eyalet bölgesinden 12’ye geçti. SWK kodları e-Solat takvimlerini gösterir. Miri için eyalet takviminin ikincil kopyasında 2.190 vaktin 741’i bir dakika daha geç. Sibu, Lubok Antu ve Kuching’de tüm saatler aynı. Bu kontrolü puana ikinci kez katmadık.")+
  ' <a href="https://ukas.sarawak.gov.my/web/subpage/news_view/55803">UKAS</a> · <a href="https://www.bernama.com/bm/news.php?id=2649621">Bernama</a> · <a href="https://muftinegeri.sarawak.gov.my/web/subpage/webpage_view/206">Mufti Sarawak</a> · <a href="https://www.24local.com.my/ms/waktu-solat-sarawak-2027/">24local</a> · <a href="calendar/review/sarawak-2027.json">JSON</a></p><div id="jakimAnnual"></div>'+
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
  t("Of 3,285 dawns, 211 matched exactly and 3,069 were one minute late. Five dawns were two minutes late, including 3 March in Hulu Selangor, 20 October and 18 November in Klang, and 30 January and 17 December in Kuala Langat. PyEphem gave the same differences with the same points and upward rounding. The points are estimates. In the five former SGR01 districts, reusing the old zone missed 1,840 clocks. The new trial recovered all of those but lost the 3 March match.",
  "3.285 imsak vaktinden 211’i birebir eşleşti, 3.069’u bir dakika geç çıktı. Beş imsak iki dakika geç çıktı. Hulu Selangor’da 3 Mart, Klang’da 20 Ekim ve 18 Kasım, Kuala Langat’ta 30 Ocak ve 17 Aralık. PyEphem aynı noktalar ve yukarı yuvarlama kuralıyla aynı farkları verdi. Noktalar tahminî. Eski SGR01 kapsamındaki beş ilçede önceki bölge hesabı 1.840 vakti kaçırıyordu. Deneme bunları düzeltirken 3 Mart eşleşmesini kaybetti.")+
  ' <a href="https://www.muftiselangor.gov.my/wp-content/uploads/2024/07/FULL-soalan-falak-240624-1.pdf#page=17">Mufti Selangor</a> · <a href="calendar/review/selangor-year.json">JSON</a></p>'+malaysiaRounding()+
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
  '<div id="londonUnified"></div><p><code>calculateLondonTimetableTrial({date, madhab})</code></p></section>'+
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
  '</p><div id="moscowCurrentTable"></div><p>'+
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
  t("In a separate replay of the same 40 places, we used only 1–7 October for calibration. All six events matched within one minute on each of the next 85 days. Sunrise gained 2,517 matches and Maghrib gained 961. No matches left tolerance. We lost 109 exact matches in this replay and 38 in the earlier tests. The samples overlap. The four other clocks are unchanged. The angles require local data. They are neither surveyed terrain nor a national rule. Other seasons remain untested.",
  "Aynı 40 yerleşimde yalnızca 1–7 Ekim ile açıları belirleyip sonraki 85 günü yeniden sınadık. Her vakitte 3.400/3.400 eşleşme elde ettik. Güneş doğuşunda 2.517, akşamda 961 ek vakit toleransa girdi. Hiçbiri çıkmadı. Bu denemede 109, önceki iki denemede 38 birebir eşleşme bir dakika kaydı. Örneklemler örtüşüyor. Diğer dört vakit değişmedi. Bu açılar yerel veri gerektiriyor. Arazi ölçümü veya ulusal bir kural olarak kullanılamaz. Diğer mevsimler henüz sınanmadı.")+
  ' <a href="https://www.habous.gov.ma/data/horaires-2026-12.js">Habous</a> · <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://mihrabhq.github.io/mihrab-methods/methods.html#morocco">Mihrab Methods</a> · <a href="calendar/review/morocco-horizons.json">JSON</a></p>'+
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
  '<h3 id="polarStudy">Moonsighting · 2026–28</h3><h4>'+t("Six cities · 2027 · ","Altı şehir · 2027 · ")+'<span id="moonWorldLimit"></span></h4><p>'+
  t("Each pair uses the same city coordinates, time zone and Asr rule. The first row uses the library default for that Asr rule. The next matches the committee option. Options 0 and 1 use Hanafi Asr with General and white twilight respectively. Option 2 uses standard Asr and red twilight. All three add five minutes at noon and three at sunset.",
  "Her satır çiftinde aynı koordinatlar, saat dilimi ve ikindi kuralı kullanıldı. İlk satır o ikindi kuralıyla kütüphanenin varsayılanını, ikincisi komitenin seçeneğine uygun profili gösteriyor. 0 ve 1 Hanefî ikindiyle sırasıyla genel ve beyaz şafak, 2 standart ikindiyle kırmızı şafak kullanıyor. Üçünde de öğleye beş ve gün batımına üç dakika ekleniyor.")+
  '</p><p>'+t("The 12 annual comparisons overlap. In Berlin, 13 white-twilight Isha clocks fall after midnight and count on the next day. Six formerly exact readings across all comparisons shifted by one minute. No ±1 match was lost. Auckland’s six events differ by 59–60 minutes on 3 April and 25 September, one day before each local clock change. The table uses verified local time. Raw scores are available below. These trials do not change the London headline or establish polar accuracy.",
  "2027 için karşılaştırılan 12 takvimde tarihler örtüşüyor. Berlin’de beyaz şafakla 13 yatsı gece yarısını geçtiği için ertesi güne ait. Tüm karşılaştırmalarda birebir eşleşen altı vakit bir dakika kaydı. ±1 içinde kayıp yok. Auckland’da 3 Nisan ve 25 Eylül’de, saat değişimlerinden birer gün önce, altı vakitte 59–60 dakika fark var. Tablo doğrulanmış yerel saati kullanıyor. Ham puanlar aşağıda. Bu denemeler Londra ana puanını değiştirmiyor ve kutuplardaki doğruluğu göstermiyor.")+
  ' <a href="https://www.moonsighting.com/pray.php">Moonsighting</a> · <a href="https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/">Govt.nz</a> · <a href="calendar/review/moonsighting-world.json">JSON</a></p><div id="moonWorldTable"></div>'+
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
  t("On 209 days the printed Asr was at least two minutes before Dhuhr. Even allowing one minute on each side cannot put them in order. With 7,665 observations each, a 99% target allows 76 misses per clock, or 152 together. At least 57 more misses are unavoidable. Preserving every Dhuhr caps Asr at 7,456/7,665.",
  "209 günde basılı ikindi öğleden en az iki dakika önce. Her ikisine bir dakika tolerans tanısak bile doğru sırayı kuramıyoruz. Vakit başına 7.665 ölçümde %99 hedefi en fazla 76 sapmaya izin veriyor. İki vaktin toplam payı 152. En az 57 sapma daha kaçınılmaz. Tüm öğle eşleşmelerini korursak ikindi en fazla 7.456/7.665 olabilir.")+
  ' <a href="calendar/moonsighting-polar-annual.csv">CSV</a></p><p>'+
  t("Across 578 northern sites in 2025–28, joining daily schedules produced 696 Isha–Fajr overlaps with method 2 and 631 with the trial. For the original 696 dates, the checked overnight API resolved 574 and 628 respectively. The other 68 still return errors. This checks ordering only.",
  "2025–28 döneminde 578 kuzey konumunun günlük sonuçları birleştirildiğinde yöntem 2 ile 696, denemeyle 631 yatsı–sabah çakışması görüldü. Başlangıçtaki 696 gecede sıralama kontrolü sırasıyla 574 ve 628 geceyi çözdü. Kalan 68 gecede hâlâ hata dönüyor. Bu test yalnızca sıralamayı denetler.")+
  ' <a href="calendar/review/night-stress.json">JSON</a></p>'+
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
