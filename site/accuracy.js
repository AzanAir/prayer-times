const continents=["AF","AN","AS","EU","NA","SA","OC"];
let sample="expanded";
const {coverage,byCode}=continentData;
let localClocks=true;
// Reviewed archive aggregates only. The calculator always uses the catalog clock.
const reviewed={
  expanded:{AS:[9,18255,19710,1],NA:[41,83507,89790,1]},
  trial:{AS:[170,345140,371621,8],OC:[15,30456,32850,1]},
  solar:{OC:[15,30456,32850,1]}
};
function calendarRows(mode,adjust=false){
  if(adjust)return mode==="raw"?calendarRows("aligned"):{...calendarRows(mode),...reviewed[mode]};
  const stats={};
  if(mode==="trial")return {AF:[15,28183,30660,4],AS:[170,328500,354101,61],EU:[210,431171,458880,8],NA:[19,38420,41610,1],SA:[16,32359,35040,1],OC:[15,26278,28458,61]};
  if(mode==="expanded"||mode==="solar"){
    for(const [code,row] of Object.entries(mode==="solar"?supplement.solar:supplement.api))stats[code]=row.slice();
  }
  if(mode!=="solar")for(const [city,[,exact,near,,max]] of Object.entries((mode==="aligned"?annual:annualRaw).cities)){
    const code=byCode[city.slice(-2)];
    const s=stats[code]??=[0,0,0,0];
    s[0]++;s[1]+=exact;s[2]+=near;s[3]=Math.max(s[3],max);
  }
  return stats;
}
// Display-only comparison. See research/last-dawn.md for unrounded calculations.
const referencePoints=[
  ["Hargeisa", 337, 1434, 341.52, 1394.7, 337.6, 1431.9],
  ["Sevastopol", 165, 2684, 165.28, 2640.1, 165.54, 2683.6],
  ["Amangeldy", 245, 4345, 245.9, 4354.8, 245.64, 4344.9],
  ["Griesbachwinkl", 130, 3755, 130.82, 3762.9, 130.66, 3754.7],
  ["Karazhar", 234, 4535, 234.52, 4540.8, 234.46, 4533.6],
  ["Bærum", 138, 4863, 138.73, 4856.9, 138.72, 4863.3],
  ["Kharkiv", 172, 3194, 173.06, 3191.1, 172.96, 3195.6],
  ["Surnadalsøra", 138, 5180, 138.5, 5177.5, 138.42, 5180.6],
  ["Hoshoot", 252, 5295, 252.86, 5295.8, 252.86, 5293.8],
  ["Jastrzębie-Zdrój", 141, 3682, 141.83, 3679.4, 141.86, 3681.0],
  ["Valkeala", 161, 4511, 161.19, 4508.2, 161.18, 4510.6],
  ["Klyuchi", 231, 4315, 231.14, 4314.0, 231.14, 4315.0],
  ["Bugt", 278, 7668, 278.9, 7667.0, 278.89, 7666.0]
];
function figures(mode,names){
  const raw=calendarRows(mode);
  const stats=calendarRows(mode,localClocks);
  const clockNote='<sup><a href="#clock-sources" aria-label="'+t("Clock alignment sources","Saat uyarlaması ve kaynaklar")+'">1</a></sup>';
  const pct=(n,total)=>new Intl.NumberFormat(t("en","tr"),{style:"percent",maximumFractionDigits:2}).format(n/total);
  const sum=rows=>Object.values(rows).reduce(([n,x,y,m],[a,b,c,d])=>[n+a,x+b,y+c,Math.max(m,d)],[0,0,0,0]);
  const total=sum(stats);
  const rate=(v,n,mark)=>`<td>${pct(v,n)}${mark}<br><small>${fmt(v)}</small></td>`;
  const placeNote=stats.AF?`<sup><a href="#hargeisa" aria-label="${t("Hargeisa comparison","Hargeisa karşılaştırması")}">2</a></sup>`:"";
  const darhNote=mode==="expanded"||mode==="trial";
  function referenceMark(code){
    if(code==="AF")return placeNote;
    const relevant=code==="EU"&&(mode==="expanded"||mode==="trial")||
      code==="AS"&&(mode==="solar"||mode==="trial");
    const mark=relevant?`<sup><a href="#reference-points" aria-label="${t("Reference point comparison","Referans noktası karşılaştırması")}">3</a></sup>`:"";
    if(code!=="AS"||!darhNote)return mark;
    return mark+`<sup>${mark?", ":""}<a href="#darh-obasi" aria-label="${t("Separate Darh Obası comparison","Ayrı Darh Obası karşılaştırması")}">5</a></sup>`;
  }
  const line=(name,values,before)=>{
    const mark=before&&values[2]!==before[2]?clockNote:"";
    const [n,x,y,m]=values||[0,0,0,0],count=n*2190;
    return `<tr><th scope="row">${name}</th><td>${n}</td>${n?rate(x,count,mark)+rate(y,count,mark)+`<td>${m}${mark}</td>`:`<td colspan="3">${t("No sample","Örneklem yok")}</td>`}</tr>`;
  };
  const labels=t(["Continent","Places","Exact","Within ±1 min","Max (min)"],["Kıta","Konum","Birebir","±1 dk içinde","En çok (dk)"]);
  const note={
    trial:t("Research only. The country rule and summer transition were tested on 445 additional places, including 227 in the main comparison. The initial 78 cities are excluded.","Araştırma amaçlıdır. Ülke kuralı ve yaz geçişi 445 ek konumda sınandı. Bunların 227’si ana karşılaştırmada da yer alıyor. İlk 78 şehir hariçtir."),
    expanded:localClocks?t("The initial 78 cities and 227 additional places. The comparison uses local clocks for Gagra, Gali and Winnipeg.","İlk 78 şehir ile 227 ek konum. Karşılaştırmada Gagra, Gali ve Winnipeg için yerel saatler esas alındı."):t("Raw local times for the initial 78 cities and 227 additional places. The largest differences are in Gagra and Gali. No clock adjustments were made.","İlk 78 şehir ile 227 ek konumun ham yerel saatleri. En büyük farklar Gagra ve Gali’de. Saat farkı düzeltmesi uygulanmadı."),
    raw:t("The original sample includes 28 calibrated points. Winnipeg accounts for every difference above one minute.","İlk örneklem 28 kalibre edilmiş nokta içeriyor. Bir dakikayı aşan farkların tamamı Winnipeg’de."),
    aligned:t("Only the initial study. The adjustment adds one hour to 762 Winnipeg winter readings.","Yalnızca ilk çalışma. Winnipeg’de kış dönemindeki 762 arşiv vaktine bir saat eklendi."),
    solar:t("Research only. For unsupported locations we tested a fixed 18°/17° solar calculation separately. These results do not measure the performance of the experimental Diyanet method.","Araştırma amaçlıdır. Desteklenmeyen konumlarda sabit 18°/17° güneş hesabını ayrıca sınadık. Bu sonuçlar kütüphanenin deneysel Diyanet yönteminin başarısını ölçmez.")
  };
  const fitNote=mode==="trial"?`
    <p class="note"><strong>⁴ ${t("11 estimated reference points","11 tahmini referans noktası")}</strong> ·
    ${t("Within ±1 minute","±1 dakika içinde uyum")} <strong>${pct(localClocks?973790:951878,total[0]*2190)}</strong>
    (${fmt(localClocks?973790:951878)} / ${fmt(total[0]*2190)}).
    ${t("We kept all 445 places and changed only 11 points for this comparison. Diyanet did not provide the coordinates.","Bu karşılaştırmada 445 konumun tamamını koruduk ve yalnızca 11 noktanın koordinatlarını değiştirdik. Diyanet bu koordinatları paylaşmadı.")}</p>
    <details><summary>${t("How the estimate was tested","Tahmini nasıl sınadık?")}</summary>
    <p>${t("We estimated the points from January and February times. In both Earth models their distances to the Kaaba were closer to Diyanet’s figures. The locations were selected after reviewing discrepancies.","Noktaları ocak ve şubat vakitlerinden tahmin ettik. Her iki Dünya modelinde de Kâbe uzaklıkları Diyanet’in değerlerine daha yakındı. Konumları sapmaları inceledikten sonra seçtik.")}</p>
    <p>${t("With the same local clock adjustments, March–December agreement was 99.91% (816,260 of 817,020). In Bærum the maximum difference increased from 8 to 13 minutes. The catalog remains unchanged.","Aynı yerel saat uyarlamalarıyla mart–aralık döneminde 817.020 vaktin 816.260’ı ±1 dakika içinde kaldı (%99,91). Bærum’da en büyük fark 8 dakikadan 13 dakikaya yükseldi. Kataloğu değiştirmedik.")}</p>
    </details>`:"";
  return `<p>${note[localClocks&&mode==="raw"?"aligned":mode]}</p>
    <div class="metrics">${[[t("Places","Konum"),total[0]],[t("Readings","Vakit"),fmt(total[0]*2190)],[t("Within ±1 min","±1 dk içinde"),pct(total[2],total[0]*2190)+(localClocks?clockNote:"")]].map(([label,v])=>`<div>${label}<b>${v}</b></div>`).join("")}</div>
    <div class="scroll"><table><thead><tr>${labels.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${continents.map((key,i)=>line(names[i]+referenceMark(key),stats[key],raw[key])).join("")}</tbody><tfoot>${line(t("Total","Toplam")+(fitNote?'<sup><a href="#fit-study">4</a></sup>':""),total,sum(raw))}</tfoot></table></div>
    ${localClocks?`<p class="note">${clockNote} ${t("Clock differences removed for comparison only. Raw total","Saat farkları yalnızca karşılaştırmada giderildi. Ham toplam")} · ${pct(sum(raw)[1],total[0]*2190)} ${labels[2]} · ${pct(sum(raw)[2],total[0]*2190)} ${labels[3]} · ${labels[4]} ${sum(raw)[3]}. <a href="#clock-sources">${t("Sources","Kaynaklar")}</a></p>`:""}
    ${fitNote?`<div id="fit-study">${fitNote}</div>`:""}
    ${darhNote?`<div id="darh-obasi" class="note">
      <strong>⁵ Darh Obası · ${t("Syria","Suriye")}</strong>
      ${t("This separate 32-day check does not affect the annual totals. From 21 December 2026 to 21 January 2027, calculated sunrise, noon and sunset at the village near Afrin were 13–15 minutes later than Diyanet’s archived times.",
      "Bu 32 günlük ayrı çalışma yıllık oranları etkilemiyor. 21 Aralık 2026–21 Ocak 2027 arasında Afrin yakınındaki köyün koordinatlarıyla hesapladığımız güneş, öğle ve akşam vakitleri, Diyanet arşivindeki saatlerden 13–15 dakika sonrasına denk geldi.")}
      <a href="https://www.geonames.org/11806079/al-ghurrah.html">Al Ghurrah</a>
      ${t("lies about 315 km east. Its coordinates reproduced all 96 times to the minute. The geographic Qibla bearing and distance to the Kaaba also suggest a different reference point. Diyanet’s exact coordinates remain unconfirmed.",
      "yaklaşık 315 km doğuda. Bu noktayla 96 vaktin tamamı dakika düzeyinde birebir eşleşti. Coğrafi kıble açısı ve Kâbe uzaklığı da farklı bir referans noktası kullanılmış olabileceğini gösteriyor. Diyanet’in kullandığı kesin koordinatı doğrulayamadık.")}
      <a href="https://mapcarta.com/12687664">${t("Village near Afrin","Afrin yakınındaki köy")}</a>
    </div>`:""}`;
}
function renderResults(){
  const names=t(["Africa","Antarctica","Asia","Europe","North America","South America","Oceania"],["Afrika","Antarktika","Asya","Avrupa","Kuzey Amerika","Güney Amerika","Okyanusya"]);
  byId("figures").innerHTML=figures(sample,names);
  byId("hargeisa").hidden=sample==="raw";
  byId("reference-points").hidden=sample==="raw";
  byId("solarStudy").hidden=sample!=="expanded";
  byId("solarResults").innerHTML=sample==="expanded"?figures("solar",names):"";
  byId("capacity").innerHTML=continents.map((key,i)=>{
    const {count,mwl,experimental}=coverage[key];
    return `<tr><th scope="row">${names[i]}</th><td>${fmt(count)}</td><td>${fmt(mwl)}</td><td>${fmt(experimental)}</td></tr>`;
  }).join("");
}
mount(()=>{
  main.innerHTML=heading("AzanAir",t("Calendar comparisons for 22 methods","22 yöntemin takvim karşılaştırması"),t("The samples cover different places, dates and prayers. Agreement with a timetable cannot rank methods or establish astronomical accuracy.","Örnekler farklı yerleri, tarihleri ve vakitleri kapsıyor. Takvimle uyum oranları yöntemleri sıralamak veya astronomik doğruluğu ölçmek için kullanılamaz."))+
    `<section class="panel"><h2>${t("What changes with a catalog ID?","Katalog kimliği neyi değiştiriyor?")}</h2><p>${t("In version 0.7.0, verified IDs at the same coordinates raise the number of method–event pairs meeting 99% within three minutes from 107 to 112 out of 132. The gains are Qatar Maghrib and Isha, Moonsighting Dhuhr and Maghrib, and Morocco sunrise. Keeping those IDs and explicitly selecting local GPS with country codes for the other sites brings JAKIM Isha to 4,380/4,380 and recovers four Gafsa times at the original point. The total reaches 116/132.","0.7.0 sürümünde aynı koordinatlarda doğrulanmış kimlikler kullanıldığında ±3 dakikada %99’a ulaşan çift sayısı 132 içinde 107’den 112’ye yükseliyor. Katar’da akşam ve yatsı, Moonsighting’de öğle ve akşam, Fas’ta güneş eşiği geçiyor. Bu kimlikleri koruyup kalan noktalarda ülke koduyla yerel GPS profilini seçince JAKIM yatsısı 4.380/4.380’e ulaşıyor. Kafsa’da özgün noktada dört vakit daha eşleşiyor ve toplam 116/132 oluyor.")}</p><a href="${urlFor("research.html")}#routes67">${t("Compare the five runs","Beş hesabı karşılaştır")} →</a></section>`+
    `<section class="panel"><h2>${t("Which twilight does the calendar use?","Takvim hangi şafağı kullanıyor?")}</h2><p>${t("London’s red twilight calendar matches General Isha on 109 of 365 days within three minutes. Each option matches its own calendar on all 365 days within one minute. The fixed comparison keeps the original selection.","Londra’nın kızıl şafak takvimiyle genel yatsı hesabı 365 günün 109’unda üç dakika içinde eşleşiyor. Her seçenek kendi takvimiyle 365 günün tamamında bir dakika içinde kalıyor. Sabit karşılaştırma ilk seçimi koruyor.")}</p><a href="${urlFor("research.html")}#moon123">${t("Compare both options in 19 cities","19 şehirde iki seçeneği karşılaştır")} →</a></section>`+
    document.getElementById("calendar-summary").innerHTML+
    `<section class="panel"><h2>${t("Iran · official calendars","İran · resmî takvimler")}</h2><p>${t("In Tehran, Mashhad and Isfahan all 2,190 readings per event were within one minute for Fajr, sunrise, Dhuhr and Maghrib. The university calendars for solar Hijri years 1404 and 1405 omit Asr and Isha. This comparison is separate from the Persian Calendar sample above.","Tahran, Meşhed ve İsfahan’da imsak, güneş, öğle ve akşamın her birinde 2.190 vaktin tamamı bir dakika içinde kaldı. Üniversitenin 1404 ve 1405 Hicrî Şemsî takvimlerinde ikindi ve yatsı yok. Bu karşılaştırma yukarıdaki Persian Calendar örnekleminden ayrı.")}</p><a href="${urlFor("research.html")}#iran94">${t("See all six calendars","Altı takvimi incele")} →</a></section>`+
    worldStudy(t,true)+
    `<section class="panel"><h2>${t("Earlier studies","Önceki çalışmalar")}</h2><p>${t("The controls below apply only to earlier samples. Their clock adjustments and calculation rules differ from the 750-place study.","Aşağıdaki seçimler yalnızca önceki örneklemleri etkiler. Saat uyarlamaları ve hesap kuralları 750 konumluk çalışmadan farklıdır.")}</p><div class="study-filters"><label for="sample">${t("Places to compare","Karşılaştırılacak yerler")}</label>
    <select id="sample">${[["expanded","305 places · experimental","305 konum · deneysel"],["raw","78 cities · initial study","78 şehir · ilk çalışma"],["trial","445 places · regional trial","445 konum · bölgesel araştırma"],["solar","183 places · solar research","183 konum · güneş araştırması"]].map(([key,en,translated])=>`<option value="${key}">${t(en,translated)}</option>`).join("")}</select>
    <label for="clocks">${t("Which clock to use","Kullanılacak saat")}</label>
    <select id="clocks"><option value="local">${t("Local clock ¹","Yerel saate uyarlanmış ¹")}</option><option value="raw">${t("Raw archive","Ham arşiv")}</option></select>
    </div><div id="figures" aria-live="polite"></div><p class="note">${t("The ±1 column includes exact readings. Place counts reflect completed comparisons. Africa and Oceania appear in the separate solar study. There is no Antarctic catalog point.","±1 sütunu birebir eşleşmeleri içerir. Konum sayıları tamamlanan karşılaştırmaları gösterir. Afrika ve Okyanusya ayrı güneş araştırmasında yer alıyor. Antarktika’da katalog kaydı yok.")}</p>
    <a href="${urlFor("diyanet/chart.html")}">${t("Monthly charts for the initial 78 cities","İlk 78 şehrin aylık grafikleri")} →</a></section>
    <section class="panel" id="solarStudy"><h2>${t("Solar research · separate sample","Güneş araştırması · ayrı örneklem")}</h2><div id="solarResults"></div></section>
    <section class="panel" id="hargeisa"><h2>² Hargeisa · ${t("Africa","Afrika")}</h2>
    <p>${t("All 15 places are included in the 93.33% agreement rate. Across the other 14 places, all 30,660 readings are within one minute. In Hargeisa the archived calendar is three to four minutes earlier for all 2,190 readings.","Afrika’daki %93,33 uyum oranına 15 konumun tamamı dahil. Hargeisa dışındaki 14 konumda 30.660 vaktin tamamı ±1 dakika içinde. Hargeisa’da ise arşivdeki 2.190 vaktin tamamı hesapladığımızdan 3–4 dakika erken.")}</p>
    <p>${t("The catalog point is 250 m from the GeoNames locality. Diyanet’s city service gives a geographic Qibla angle of 337° and a distance of 1,434 km to the Kaaba. These are closer to a point inferred from winter times about 109 km east of the city. The service did not return coordinates.","Katalog noktamız GeoNames kaydına 250 metre uzaklıkta. Diyanet’in şehir servisi coğrafi kıble açısını 337°, Kâbe uzaklığını 1.434 km olarak veriyor. Bu değerler, kış vakitlerinden tahmin ettiğimiz ve şehrin yaklaşık 109 km doğusunda kalan noktaya daha yakın. Servis koordinat döndürmedi.")}</p>
    <p class="note">${t("The archived page shows 342° without specifying the angle convention. The evidence suggests different reference points. It does not confirm a coordinate error.","Arşiv sayfasında açının türü belirtilmeden 342° yazıyor. Bulgular farklı referans noktalarına işaret ediyor. Koordinat hatası doğrulanmış değil.")} <a href="https://www.geonames.org/57289/">GeoNames · Hargeysa</a> · <a href="#reference-points">${t("Compare 13 locations","13 konumu karşılaştır")}</a> · <a href="https://awqatsalah.diyanet.gov.tr/files/56d83ac4-f7f5-4f6e-9b9e-b1ffeebf1b6a.pdf#page=10">${t("Diyanet API guide","Diyanet API kılavuzu")}</a></p></section>
    <section class="panel" id="reference-points">
      <h2>${t("³ Reference points","³ Referans noktaları")}</h2>
      <p>${t("The 445-place study includes 13 locations with differences above one minute after clock alignment. We compared Diyanet’s geographic Qibla angle and distance to the Kaaba with the catalog and a point inferred from January and February times. All 13 remain in the totals.","445 konumluk çalışmada saat uyarlamasından sonra 13 konumda bir dakikayı aşan farklar kaldı. Diyanet’in coğrafi kıble açısı ve Kâbe uzaklığını hem katalog noktasından hem de ocak ve şubat vakitlerinden tahmin ettiğimiz noktadan hesaplanan değerlerle karşılaştırdık. 13 konum da toplama dahil.")}</p>
      <p>${t("In Sevastopol the service reports 2,684 km. We calculate 2,640 km from the catalog point and 2,684 km from the winter estimate. In Amangeldy the corresponding distances are 4,345, 4,355 and 4,345 km. These comparisons suggest different reference points. The service did not supply coordinates.","Sivastopol için servis 2.684 km bildiriyor. Katalog noktasından 2.640 km, kış vakitlerinden tahmin edilen noktadan 2.684 km hesapladık. Amangeldy için bu uzaklıklar sırasıyla 4.345, 4.355 ve 4.345 km. Bulgular farklı referans noktalarına işaret ediyor. Servis koordinat vermedi.")}</p>
      <p class="note">${t("The winter estimate gives a closer distance in 11 of 13 places on both a sphere and WGS84. In Bugt and Hoshoot the comparison depends on the Earth model.","13 konumun 11’inde hem küre hem de WGS84 elipsoidi kullanıldığında kış tahmininin uzaklığı servis değerine daha yakın. Bugt ve Hoshoot’ta sonuç Dünya modeline göre değişiyor.")}</p>
      <details><summary>${t("Compare all 13 locations","13 konumun tamamını karşılaştır")}</summary>
      <p class="note">${t("Each cell shows geographic bearing in degrees and distance in km. Calculations use a sphere with a radius of 6,371 km. Small differences may reflect rounding or the choice of Earth model.","Her hücrede coğrafi kıble açısı (°) ve Kâbe uzaklığı (km) yer alıyor. Hesapta 6.371 km yarıçaplı küre kullandık. Küçük farklar yuvarlamadan veya Dünya modelinden kaynaklanabilir.")}</p>
      <div class="scroll"><table><thead><tr><th>${t("Place","Konum")}</th><th>Diyanet</th><th>${t("Catalog","Katalog")}</th><th>${t("Winter fit","Kış tahmini")}</th></tr></thead>
      <tbody>${referencePoints.map(([place,...values])=>`<tr><th scope="row">${place==="Sevastopol"?t(place,"Sivastopol"):place}</th>${[0,2,4].map(i=>`<td>${fmt(values[i])}°<br>${fmt(values[i+1])} km</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      </details>
      <p class="note">${t("These comparisons do not establish why a reference was chosen. No coordinate or agreement rate was adjusted.","Bu karşılaştırma referans noktasının neden seçildiğini göstermiyor. Koordinatları veya uyum oranlarını değiştirmedik.")} <a href="https://awqatsalah.diyanet.gov.tr/files/56d83ac4-f7f5-4f6e-9b9e-b1ffeebf1b6a.pdf#page=10">${t("Diyanet API guide","Diyanet API kılavuzu")} · §6.3.6</a></p>
    </section>
    <section id="clock-sources" class="panel"><h2>${t("¹ How did we adjust local times?","¹ Yerel saatleri nasıl uyarladık?")}</h2>
    <p>${t("Only the archived readings change in this view. All six events must agree within one minute after the same daily shift for the entire year. Dates and zones follow 2027 rules in IANA 2026e. The raw view preserves every difference.","Bu görünümde yalnızca arşiv saatlerini karşılaştırma için uyarlıyoruz. Yılın her gününde altı vaktin tamamı, o gün için aynı saat farkı uygulandıktan sonra ±1 dakika içinde kalmalı. 2027 kurallarını IANA 2026e ile kontrol ettik. Ham görünüm tüm farkları korur.")}</p>
    <div class="content-grid"><div class="entry"><h3>Winnipeg</h3>
    <p>${t("Manitoba kept UTC−5. Add one hour to 762 archived readings on January 1–March 13 and November 7–December 31.","Manitoba UTC−5’te kaldı. 1 Ocak–13 Mart ve 7 Kasım–31 Aralık arasındaki 762 arşiv vaktine bir saat eklendi.")} <a href="https://www.gov.mb.ca/timechange/index.html">Manitoba</a></p>
    </div><div class="entry"><h3>Gagra · Gali</h3>
    <p>${t("Georgia’s official UTC+4 matches the archive. Local clocks in both towns use UTC+3. We subtract one hour throughout the year for local comparisons. The two conventions coexist.","Arşiv Gürcistan’ın resmî UTC+4 saatiyle uyumlu. İki yerleşimde fiilen UTC+3 kullanılıyor. Yerel karşılaştırmada yıl boyunca bir saat çıkardık. İki farklı uygulama var.")} <a href="https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf">${t("Georgia","Gürcistan")}</a> · <a href="https://time.is/Gagra">Gagra</a> · <a href="https://time.is/Gali">Gali</a></p>
    </div><div class="entry"><h3>${t("Mongolia · regional trial","Moğolistan · bölgesel araştırma")}</h3>
    <p>${t("In Bayan-Ölgii (UTC+7), five records run an hour ahead. In Jargalant, Töv (UTC+8), one runs an hour behind. We subtract or add one hour respectively, all year.","Bayan-Ölgii’de (UTC+7) beş kayıt bir saat ileride. Töv’deki Jargalant’ta (UTC+8) bir kayıt bir saat geride. Yıl boyunca ilk gruptan bir saat çıkardık, ikinciye bir saat ekledik.")} <a href="https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/">IANA tz</a> · <a href="https://mapcarta.com/16406024">Jargalant</a></p>
    </div><div class="entry"><h3>${t("Australia · research","Avustralya · araştırma")}</h3>
    <p>${t("Western Australia, Queensland and the Northern Territory do not observe daylight saving. For four places subtract one hour on January 1–April 3 and October 3–December 31. This accounts for all 4,392 misses in Oceania.","Batı Avustralya, Queensland ve Kuzey Toprakları yaz saati uygulamıyor. Dört konumda 1 Ocak–3 Nisan ve 3 Ekim–31 Aralık arasında bir saat çıkardık. Okyanusya’daki 4.392 sapmanın tamamı bu farkla açıklanıyor.")} <a href="https://www.nsw.gov.au/about-nsw/daylight-saving">${t("NSW Government","NSW Hükûmeti")}</a></p></div></div></section>
    <section class="panel"><h2>${t("Regional research","Bölgesel araştırma")}</h2>
    <p>${t("Across the same 51 locations in China, Kazakhstan and Mongolia, using 16° Isha and the seasonal model raised agreement within one minute from 80.82% to 98.03%. Select the regional trial to see the wider sample.","Çin, Kazakistan ve Moğolistan’daki aynı 51 konumda 16° yatsı ve mevsimsel hesapla ±1 dakika uyumu %80,82’den %98,03’e çıktı. Daha geniş örneklem için bölgesel araştırmayı seçin.")}</p>
    <details><summary>${t("Last dawn · 13 locations under review","Son fecr · 13 konumun incelemesi")}</summary>
    <p>${t("In the 445-place trial, 13 locations account for all 3,889 differences above one minute after clock alignment. Nine catalog points match the named GeoNames records exactly. The other four are within 2.4 km.","445 konumluk araştırmada saat uyarlamasından sonra bir dakikayı aşan 3.889 farkın tamamı 13 konumda. Dokuz nokta GeoNames kayıtlarıyla birebir eşleşiyor. Diğer dördünde uzaklık 2,4 km’den az.")}</p>
    <p>${t("When 18° dawn disappears in summer, the model uses the last available dawn. We tried six alternatives. All increased differences in Europe. Using the previous day instead reduced some local differences but worsened 126 of 128 European results.","Yazın 18° fecr oluşmadığında model son gerçekleşen fecri esas alıyor. Altı alternatifin tamamı Avrupa’da sapmaları artırdı. Bir önceki günü esas almak bazı konumları iyileştirse de Avrupa’daki 128 konumun 126’sında sonucu kötüleştirdi.")}</p>
    <p>${t("We separately checked Valenton, Aschaffenburg, Bjørkelangen and Radom. All 8,760 readings agreed within one minute in 2027, including 7,285 exact matches.","Valenton, Aschaffenburg, Bjørkelangen ve Radom’u ayrıca sınadık. 2027’de 8.760 vaktin tamamı ±1 dakika içinde kaldı. Bunların 7.285’i birebir eşleşti.")}</p>
    <p>${t("Moving the last dawn one day earlier helped Bugt and the winter estimate for Bærum. Hoshoot needed a later dawn. All three latitude tests increased differences across Europe, so we kept the existing rule.","Son fecri bir gün erkene almak Bugt’ta ve Bærum’un kış tahmininde uyumu artırdı. Hoshoot’ta ise bir gün sonrası daha iyi sonuç verdi. Üç enlem denemesi de Avrupa genelinde farkları artırdığı için mevcut kuralı koruduk.")}</p>
    <p>${t("Three additional 2027 calendars are outside the totals. Wittenberge and Hyvinkää matched within one minute for all 4,380 readings. Rounding latitude to two decimals for the dawn interval and fraction introduced 608 misses. In the regional trial for Namir all 2,190 readings differed by over a minute. Subtracting one hour still left 220 Fajr and Isha differences above a minute, so we kept the raw result.","2027 için üç yeni takvim genel toplama dahil değil. Wittenberge ve Hyvinkää’da 4.380 vaktin tamamı ±1 dakika içinde kaldı. Fecr dönemi ve gece oranı için enlemi iki ondalığa yuvarlayınca 608 vakit bu sınırı aştı. Namir’de bölgesel modelle 2.190 vaktin tamamında fark bir dakikayı aştı. Arşivden bir saat çıkarınca bile 220 imsak ve yatsı farkı bir dakikayı aştığı için ham sonucu koruduk.")}</p></details>
    <details><summary>${t("Summer threshold · six affected locations","Yaz geçişi · etkilenen altı konum")}</summary>
    <p>${t("The experimental model now uses 22.18°. The table counts 2027 readings outside one minute at unchanged coordinates. Only Bakyrly belongs to the original 445-place trial.","Deneysel model artık 22,18° kullanıyor. Tablo, aynı koordinatlarda 2027 boyunca bir dakikayı aşan farkların sayısını gösteriyor. İlk 445 konumluk araştırmaya bu altı yerden yalnızca Bakyrly dahil.")}</p>
    <div class="scroll"><table><thead><tr><th>${t("Place","Konum")}</th>${["20","19","18"].map(x=>`<th>22${t(".",",")}${x}°</th>`).join("")}</tr></thead><tbody>
    <tr><th scope="row">Bakyrly</th><td>97</td><td>0</td><td>0</td></tr>
    <tr><th scope="row">Smederevska Palanka</th><td>99</td><td>0</td><td>0</td></tr>
    <tr><th scope="row">Mali Zvornik</th><td>98</td><td>98</td><td>0</td></tr>
    <tr><th scope="row">Pierrelatte</th><td>98</td><td>98</td><td>0</td></tr>
    <tr><th scope="row">Saint-André-de-Rosans</th><td>102</td><td>102</td><td>0</td></tr>
    <tr><th scope="row">Pierre</th><td>97</td><td>97</td><td>0</td></tr>
    </tbody><tfoot><tr><th scope="row">${t("Total","Toplam")}</th><td>591</td><td>395</td><td>0</td></tr></tfoot></table></div>
    <p>${t("The last three locations were checked after choosing the candidate threshold. All 13,140 readings across these six places agree within one minute. The threshold is empirical. These calendars cover only 2027.","Son üç konumu aday eşiği seçtikten sonra sınadık. Altı konumdaki 13.140 vaktin tamamı ±1 dakika içinde. Bu eşik 2027 takvimlerinden elde ettiğimiz deneysel bir sonuç.")}</p></details></section>
    <section class="panel"><h2>${t("Earlier study · Full-year coverage","Önceki çalışma · Yıllık hesaplama kapsamı")}</h2><p>${t("Counts of catalog points with an ordered schedule on every day. This checks completeness without comparing with a calendar.","Her gün sıralı vakit üretilen katalog noktalarının sayısı. Bu test takvim uyumundan bağımsız olarak hesaplamanın tamamlanmasını kontrol eder.")}</p>
    <div class="scroll"><table><thead><tr><th>${t("Continent","Kıta")}</th><th>${t("Catalog","Katalog")}</th><th>MWL</th><th>${t("Experimental","Deneysel")}</th></tr></thead><tbody id="capacity"></tbody></table></div>
    <p class="note">${t("Grouping follows catalog country codes. Türkiye, Georgia and Kazakhstan are in Asia, Russia in Europe, and the Caribbean in North America.","Gruplama katalog ülke koduna göredir. Türkiye, Gürcistan ve Kazakistan Asya’ya, Rusya Avrupa’ya, Karayipler Kuzey Amerika’ya dahildir.")}</p></section>
    <section class="panel"><h2>${t("Earlier exclusions","Önceki çalışmada dışarıda kalanlar")}</h2><p>${t("Of 447 additional mapped files, 35 could be completed only in the regional trial, one lacked valid times and one covered 2026. Dellwig in 2026 had 1,849 exact matches out of 2,190, all within one minute. Some archive locations were used during geographic review.","Eşleştirilen 447 ek dosyanın 35’inde hesap yalnızca bölgesel araştırmada tamamlandı, birinde geçersiz vakitler vardı, biri 2026 yılına aitti. Dellwig’de 2026 için 2.190 vaktin 1.849’u birebir eşleşti, tamamı ±1 dakika içindeydi. Bazı konumlar coğrafi incelemede de kullanıldı.")}</p>
    <a href="${urlFor("diyanet/index.html")}#rules">${t("Rules and sources","Kurallar ve kaynaklar")} →</a></section>`;
  byId("clocks").value=localClocks?"local":"raw";
  byId("clocks").onchange=e=>{localClocks=e.target.value==="local";renderResults()};
  byId("sample").value=sample;
  byId("sample").onchange=e=>{sample=e.target.value;renderResults()};
  renderResults();
});
