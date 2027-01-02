import {readFileSync,writeFileSync} from "node:fs";
import {calendars} from "./calendar-sources.mjs";
const dir=new URL("../site/calendar/review/",import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name+".json",dir)));
const implementation=read("implementation"),stress=read("stress"),trials=read("trials");
const notes={
 diyanet:["TR 21,900/21,900 · DE 85,164/85,410. All 246 misses were in Marl-Hamm, 127 at dawn and 119 at night. Moving the latitude to fit these dates would change the physical site.",
 "TR 21.900/21.900 · DE 85.164/85.410. Farkların tamamı Marl-Hamm’da görüldü. Sabah 127, yatsı 119 kez sınırı aştı. Bu günleri tutturmak için enlemi değiştirmek gerçek hesap noktasını kaydırır."],
 mwl:["Southall is a local example of a general convention. At the mosque postcode only Asr agreed throughout. The angle pair alone does not specify a mosque timetable.",
 "Southall genel bir yöntemin yerel örneği. Caminin posta kodunda yalnızca ikindi ay boyunca tuttu. Açı çifti tek başına caminin çizelgesini belirlemiyor."],
 isna:["In the full year, Fajr matched on 227 days and Isha on 363. PyEphem confirmed all 365 local dawn crossings within a minute. Substituting the next UTC day’s dawn lost 30 earlier matches. At Ocean County all 1,095 dawns matched in 2025–27. Symmetry lost 24 in 2026.", "Yıl boyunca sabah 227, yatsı 363 günde tuttu. PyEphem 365 yerel sabah geçişini bir dakika içinde doğruladı. Ertesi UTC gününün sabahını kullanmak 30 eşleşmeyi bozdu. Ocean County’de 2025–27 döneminde 1.095 sabahın tamamı tuttu. Simetri denemesi 2026’da 24 eşleşmeyi kaybettirdi."],
 egypt:["All six events agreed in both December bulletins. No summer observations were available in this sample.",
 "İki aralık bülteninde altı vaktin tamamı tuttu. Örneklemde yaz gözlemi yok."],
 "umm-al-qura":["AlAdhan listed Isha 30 minutes later on 29 nights. Setting ramadanNight for 8 February to 8 March matched all 365 evening readings in that software. Confirm the dates locally.",
 "AlAdhan 29 gece yatsıyı 30 dakika geç verdi. 8 Şubat–8 Mart için ramadanNight seçilince yazılımdaki 365 yatsı da tuttu. Tarihleri yerel takvimden doğrulayın."],
 karachi:["Five events at one Pakistani site cannot establish coverage of Afghanistan, Bangladesh or India. No Dhuhr result is inferred.",
 "Pakistan’daki tek noktada beş vakit ölçüldü. Öğle ile Afganistan, Bangladeş ve Hindistan için sonuç çıkarılamaz."],
 tehran:["The Iranian sample excludes Asr and Isha. Agreement here checks the calculator’s convention only.",
 "İran örneği ikindi ve yatsıyı içermiyor. Uyum yalnızca hesaplayıcının uyguladığı kuralları sınar."],
 gulf:["Bahrain is excluded from the regional target. In the UAE, AlAdhan method 8 provides a software check only. No common institutional Gulf calendar was established.",
 "Bahreyn bölgesel hedefin dışında. BAE’de AlAdhan 8 yalnızca yazılım karşılaştırması sağlıyor. Ortak bir Körfez kurum takvimi doğrulanamadı."],
 kuwait:["The Kuwait City base table does not test the printed adjustments for other districts.",
 "Kuveyt şehri ana çizelgesi diğer ilçeler için basılı düzeltmeleri sınamıyor."],
 qatar:["The Doha trial shifts Fajr −1, Dhuhr and Asr +1, Maghrib and Isha +3 minutes. All 540 development readings and 882 readings across five additional months matched within one minute at NPZJS. The separate sunset rounding experiment also matched at two other points. This is an empirical option.", "Doha denemesinde sabah −1, öğle ve ikindi +1, akşam ve yatsı +3 dakika değişti. NPZJS noktasında ilk 540 ölçüm ve ek beş ayda 882 ölçüm bir dakika içinde kaldı. Ayrı gün batımı yuvarlama denemesi diğer iki noktada da tuttu. Bu seçenek gözleme dayanıyor."],
 singapore:["Upward rounding left 4 Asr and 24 Maghrib misses. All 24 evenings were Ramadan fasting dates in MUIS calendars. With upward-iftar only on these local fasting days, Maghrib matched 1,095/1,095 and Asr 1,091/1,095. In the separate 2024 control all 2,196 readings matched. A separate local trial recovered the four September 2025 Asr readings. Applying the same Asr change to the other years would lose 22 matches. The rule is unconfirmed.", "Yukarı yuvarlamadan sonra 4 ikindi ve 24 akşam sınırı aştı. 24 akşam da MUIS takviminde Ramazan oruç günleriydi. Yalnız yerel Ramazan oruç günlerinde upward-iftar ile akşam 1.095/1.095, ikindi 1.091/1.095 tuttu. Ayrı 2024 kontrolünde 2.196 vakit de tuttu. Ayrı yerel denemede Eylül 2025’teki dört ikindi farkı giderildi. Aynı ikindi kuralı diğer yıllarda 22 eşleşme kaybettiriyor. Kuralın resmî olduğu doğrulanmadı."],
 france:["A separate Roissy mosque timetable matched 34/186. Its twilight rules were unconfirmed, so we kept it separate from the named convention.",
 "Roissy cami takvimiyle 34/186 vakit tuttu. Alacakaranlık kuralları doğrulanamadığı için bu kontrolü adı belirtilen yöntemden ayrı tuttuk."],
 russia:["The half-night limit matched 134/180 and one seventh matched 108/180. Changing the night limit cannot repair the 12 midday misses. Moscow does not represent every regional council.",
 "Yarım gece sınırı 134/180, yedide bir 108/180 verdi. Gece sınırı öğledeki 12 farkı gideremez. Moskova her bölge kurulunu temsil etmiyor."],
 moonsighting:["Method 2 matched 2,190/2,190 in London and Sydney on local clocks (Sydney raw 2,178/2,190). Across the 21 polar sites 37,258/40,193 matched. Preserving event order and local solar crossings caps agreement there at 98.88%. The preceding-night trial recovered 691 dawns, reaching 6,269/6,513.",
 "2 numaralı seçenek yerel saatte Londra ve Sidney’de ayrı ayrı 2.190/2.190 verdi (Sidney ham 2.178/2.190). 21 kutup konumunda 37.258/40.193 tuttu. Vakit sırasını ve yerel güneş geçişlerini koruyunca bu kutup örneğinde üst sınır %98,88. Önceki gece denemesiyle 691 sabah düzeldi ve 6.269/6.513 oldu."],
 dubai:["The Dubai district is separate from the UAE Gulf default. Reuse of the calibration month limits the evidence.",
 "Dubai ilçesi BAE’nin Körfez varsayılanından ayrı. Aynı ay ayarlamada da kullanıldığı için kanıt sınırlı."],
 jakim:["The optional zone calculation takes the earliest sunrise and latest prayer starts among candidate points. With Kelantan Isha at 17°, 26,254/26,280 readings matched. WLY01 and SGR01 each missed 11 dawns and two Asr times. Adding Tanjung Rhu in a separate historical trial recovered all 26 misses. The candidates are not official boundaries. In 2027, the nine Selangor district trials matched 19,705/19,710 and WLY01 matched 2,190/2,190. Across all 33 e-Solat calendars, 72,265 of 72,270 times were within one minute and all were within two. Sarawak state numbers differ from the federal export codes.", "Seçimlik bölge hesabı aday noktalar arasında en erken doğuş ve en geç namaz başlangıçlarını alıyor. Kelantan yatsısı 17° seçilince 26.254/26.280 vakit tuttu. WLY01 ve SGR01’de ayrı ayrı 11 sabah ve iki ikindi sınırı aştı. Tanjung Rhu’yu eklediğimiz ayrı tarihsel denemede 26 fark da sınır içine girdi. Aday noktalar resmî sınır değildir. 2027’de dokuz Selangor ilçesinde 19.705/19.710, WLY01’de 2.190/2.190 vakit tuttu. 33 e-Solat takviminde 72.270 vaktin 72.265’i bir dakika, tamamı iki dakika içinde kaldı. Sarawak eyalet numaraları federal takvim kodlarından farklı."],
 tunisia:["The local Tunisia calculation adds seven minutes at noon and two at sunset. Compare the INM points with the catalog points in Research. A separate trial covers three INM points in 2025–26. Reference dates sample the seasons.",
 "Tunus’ta yerel hesap öğleye yedi, akşama iki dakika ekliyor. Araştırma bölümünde enstitü ve katalog noktalarını karşılaştırabilirsiniz. Ayrı bir denemede 2025–26 döneminde üç enstitü noktasını farklı mevsimlerde sınadık."],
 algeria:["The local three-minute margin recovered 710 Maghrib readings and kept every prior match. The 84 earlier observations are included once. The sample covers two cities.", "Yerel üç dakika payı 710 akşam farkını giderdi. Önceden tutan bütün vakitler korundu. Önceki 84 gözlemi yalnız bir kez saydık. Örneklem iki şehri kapsıyor."],
 kemenag:["The only miss was Jakarta Dhuhr on 21 March 2026, two minutes early. We retained the general rule.",
 "Tek fark 21 Mart 2026 Cakarta öğle vaktinde iki dakika erken sonuçtu. Genel kuralı koruduk."],
 morocco:["Moving sunrise two minutes earlier gained 751 matches and lost 26. The remaining city differences rule out this simple fix.",
 "Doğuşu iki dakika erkene almak 751 yeni eşleşme sağladı ve 26 eşleşmeyi bozdu. Şehirler arasındaki fark bu basit düzeltmeyle kapanmadı."],
 portugal:["51 Fajr and two sunrise readings missed by two minutes. Delaying Fajr and advancing sunrise by one minute gained 53 matches but lost 71. The separate Lisbon trial matched 364/365 dawns in both 2026 and 2027.",
 "51 sabah ve iki doğuş iki dakika saptı. Sabahı bir dakika geciktirip doğuşu bir dakika erkene almak 53 eşleşme kazandırdı ve 71 eşleşmeyi bozdu. Ayrı Lizbon denemesinde 2026 ve 2027 yıllarının her birinde 364/365 sabah tuttu."],
 jordan:["The committee uses Marka at dawn and sunrise and Suwaylih later. Adding two minutes at Maghrib still leaves all three sunrise differences. One city point cannot reproduce the committee’s inputs.",
 "Komisyon sabah ve doğuşta Marka’yı, sonra Süveylah’ı kullanıyor. Akşama iki dakika eklemek üç doğuş farkını gidermiyor. Tek şehir noktası komisyonun iki girdisini temsil etmiyor."]
};
const offsets=read("offsets"),shadow=read("shadow");
const samples=Object.fromEntries(Object.keys(calendars).map(s=>[s,s==="moonsighting"?null:read(s).sample]));
const links={
 algeria:[["Adrar · Rajab","https://marw.gov.dz/media/calendrier/1448/Adrar.pdf#page=8"],["Djelfa · Rajab","https://marw.gov.dz/media/calendrier/1448/Djelfa.pdf#page=8"],["GeoNames","https://www.geonames.org/2500017"]],
 qatar:[["Dhul-Qa’da 1447","https://mail.qatarch.com/public/uploads/orginal/documents/11%29%20DHUL%20QAADA%20NEW%20BG%20AR%201447%20OK_compressed.pdf"],["Doha JSON","../calendar/review/doha.json"],["Jumada II 1448","https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf"],["Dhul Hijja 1447","https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20DHUL%20HIJJA%20NEW%20BG%20AR%201447%20OK_compressed.pdf"],["Muharram 1448","https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20moharram%201448_organized.pdf"],["Safar 1448","https://mail.qatarch.com/public/uploads/orginal/documents/2%29%20Safar%201448.pdf"],["Doha · 237","../calendar/review/doha-windows.json"]],
 jakim:[["Jurnal Falak · 2015","https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=89"],["12 zones","../calendar/review/zones.json"],["JAKIM · 2026","../calendar/review/jakim-direct.json"],["JAKIM · 2027 (+13)","../calendar/review/jakim-extension.json"],["Sarawak · 2027","https://ukas.sarawak.gov.my/web/subpage/news_view/55803"]],
 france:[["Lyon","https://fajrtoisha.com/fr/france/lyon/"],["Marseille","https://fajrtoisha.com/fr/france/marseille/"],["Roissy","https://mawaqit.net/fr/calendar/9cca2742-89c9-40af-9a3d-c543f2734702.pdf"],["Roissy JSON","../calendar/review/roissy.json"]],
 tehran:["isfahan","mashhad"].map(c=>[c,"https://www.persian-calendar.com/prayer-times/"+c]),
 "umm-al-qura":["riyadh","jeddah","dammam"].map(c=>[c,"https://ummulqura.org.sa/ar/prayer-times/"+c]),
 singapore:[["MUIS 2024","https://isomer-user-content.by.gov.sg/48/5961f069-b088-42f2-878f-b226c84aa181/Prayer%20Timetable%202024.pdf"],["Islamy","https://www.islamy.app/prayer-times/singapore/"],["Iftar JSON","../calendar/review/iftar.json"],["Adhan JS","https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts#L73-L78"]]
};
for(const s of ["isna","mwl"])links[s]=[["Map",read("../"+s).pointSource]];
links.tunisia=[["INM · 2025–26","../calendar/review/tunisia-years.json"],["INM · شروق الشمس وغروبها","https://www.meteo.tn/ar/lever-coucher-soleil"],["INM · Tunis","../calendar/review/tunis-inm.json"],["INM · 2026","../calendar/review/tunisia-sites.json"]];
links.mwl.push(["MWL London","https://www.mwllo.org.uk/prayer-times-2/"]);
links.isna.push(["Ocean County","https://icocnj.org/prayer-times/calendar?month=1&year=2027"]);
function overview(t,link,fmt){
 const headings=[t("Profile","Profil"),t("Sample","Örnek"),"±1",t("Needed for 99%","%99 için gereken"),t("All six within ±1","Altısı da ±1 içinde")];
 const rows=[["method","source","within_1","compared","needed","complete_within","complete_days"]];
 const html=Object.entries(samples).map(([s,c])=>{
  const selected=s==="gulf"||!c?null:c;
  const place=s==="diyanet"?"TR + DE":s==="gulf"?t("Contrast only","Farklı kural"):!c?t("See profile tests","Profil testlerine bakın"):t(calendars[s][5],calendars[s][6]);
  rows.push([s,calendars[s][0],...["within","compared","needed","completeWithin","complete"].map(k=>selected?.[k]??"")]);
  const rate=selected?fmt(c.within)+"/"+fmt(c.compared)+" ("+fmt(100*c.within/c.compared,2)+"%)":"—";
  return '<tr><th scope="row">'+link((s==="diyanet"?"diyanet/index":"methods/"+s)+".html?lang="+t("en","tr")+"#calendar",s)+'</th><td>'+place+'</td><td>'+rate+'</td><td>'+(selected?fmt(c.needed):"—")+'</td><td>'+(selected?.complete?fmt(c.completeWithin)+"/"+fmt(c.complete):"—")+'</td></tr>';
 }).join("");
 writeFileSync(new URL("regions.csv",dir),rows.map(r=>r.join(",")).join("\n")+"\n");
 return '<div class="scroll" tabindex="0"><table><thead><tr>'+headings.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+html+'</tbody></table></div>'+
 link("calendar/review/regions.csv",t("Regional samples (CSV)","Bölgesel örnekler (CSV)"))+
 '<p>'+notes.moonsighting[t(0,1)]+" "+t("Singapore upward preview","Singapur yukarı yuvarlama önizlemesi")+" "+fmt(6542)+"/"+fmt(6570)+" ("+fmt(99.57382,2)+"%).</p>";
}
export function reviewPanel(s,lang,link,fmt){
 const t=(en,tr)=>lang==="tr"?tr:en;
 let html="<h3>"+t("Regional check · 99% target","Bölgesel kontrol · %99 hedefi")+"</h3><p>"+t("Count each available clock once, including exact matches and differences of one minute either way. A complete day requires six matches out of six published clocks. A sample cannot certify an entire region.",
 "Birebir tutan ve en fazla bir dakika erken veya geç olan her vakti bir kez sayıyoruz. Tam gün başarısı için yayımlanan altı vaktin altısı da sınırda kalmalı. Örneklem bütün bölgeyi doğrulamaz.")+"</p>";
 html+='<p>'+link((s?"../":"")+"research.html?lang="+lang+(s==="diyanet"?"#regions":"#methods"),t("Research · results by prayer and region →","Araştırma · vakit ve bölge sonuçları →"))+'</p>';
 const localStudy={
  tunisia:["tunisStudy","Tunisia · eight INM locations","Tunus · sekiz enstitü noktası"],
  algeria:["algeriaStudy","Algeria · two complete Hijri calendars","Cezayir · iki tam Hicrî takvim"],
  singapore:["singaporeStudy","Singapore · four MUIS calendars and noon by location","Singapur · dört MUIS takvimi ve konuma göre öğle"],
  russia:["moscowLocalStudy","Moscow · local trial over 790 dates","Moskova · 790 günlük yerel deneme"],
  jakim:["myStudy","29 zones · calendar and point checks","29 bölge · takvim ve nokta kontrolleri"],
  isna:["kingstonStudy","Kingston · Fajr and the printed timetable","Kingston · sabah ve basılı takvim"],
  diyanet:["clockStudy","Asia and Oceania · clock differences","Asya ve Okyanusya · saat farkları"],
  portugal:["lisbonStudy","Lisbon · dawn controls","Lizbon · sabah kontrolleri"]
 }[s];
 if(localStudy)html+='<p>'+link("../research.html?lang="+lang+"#"+localStudy[0],t(localStudy[1],localStudy[2]))+'</p>';
 if(s==="isna")html+='<p>'+link("../research.html?lang="+lang+"#austinStudy",t("Austin · two coordinates","Austin · iki koordinat"))+'</p>';
 if(s==="isna")html+='<p>'+link("../research.html?lang="+lang+"#kingPaper",t("Kingston · 32 months and conflicting calendars","Kingston · 32 ay ve çelişen takvimler"))+'</p>';
 if(s==="jakim")html+='<p>'+link("../research.html?lang="+lang+"#malaysiaStudy",t("WLY01 and SGR01 · testing individual points","WLY01 ve SGR01 · nokta kontrolleri"))+'</p>';
 if(s==="mwl")html+='<p>'+link("../research.html?lang="+lang+"#londonStudy",t("London calendar cross-check","Londra takvimlerinin çapraz kontrolü"))+'</p>';
 if(s==="russia")html+='<p>'+link("../research.html?lang="+lang+"#moscowStudy",t("Moscow · 2020, 2021 and 2026","Moskova · 2020, 2021 ve 2026"))+'</p>';
 if(s==="jordan")html+='<p>'+link("../research.html?lang="+lang+"#ammanStudy",t("Amman · 42 dates","Amman · 42 tarih"))+'</p>';
 if(["mwl","russia","qatar","moonsighting","jakim","tunisia","morocco","jordan"].includes(s))
  html+='<p>'+link("../research.html?lang="+lang+"#"+s+"-targetAudit",t("Local alternatives and losses at ±3 minutes","±3 dakikada yerel seçenekler ve kayıplar"))+'</p>';
 if(s==="morocco")html+='<p>'+t("The optional elevation-sunrise trial matched all 1,380 sunrises within three minutes at 15 catalog points in October–December 2026. The same model matched 135 of 135 on 1–9 January 2027.","İsteğe bağlı elevation-sunrise denemesi Ekim–Aralık 2026’da 15 katalog noktasında 1.380 doğuşun tamamını üç dakika içinde karşıladı. Aynı model 1–9 Ocak 2027’de 135 doğuşun tamamında sınır içinde kaldı.")+' '+link("../calculator.html?lang="+lang+"&moroccoElevation=SLED5",t("Try Tétouan","Tetuan’da dene"))+'</p>';
 if(s==="morocco")html+='<p>'+link("../research.html?lang="+lang+"#moroccoStudy",t("Local horizon tests","Yerel ufuk denemeleri"))+'</p>';
 if(["jakim","isna","diyanet","portugal"].includes(s))html+='<p>'+link("../research.html?lang="+lang+"#validation",t("Regional controls and losses","Bölgesel kontroller ve kayıplar"))+'</p>';
 if(!s)return html+'<p>'+t("The Diyanet subset follows automatic selection in Türkiye and Germany. General conventions and local examples are labelled by sample. Missing observations, incomplete comparisons and software checks cannot establish official coverage. See the source types above.","Diyanet alt kümesi Türkiye ve Almanya’daki otomatik seçimi izliyor. Genel yöntemlerde ölçülen yerel örneği gösteriyoruz. Eksik gözlemler, kısmi takvimler ve yazılım kontrolleri resmî uyumu kanıtlamaz. Kaynak türleri üst tablodadır.")+'</p>'+overview(t,link,fmt);
 const c=samples[s],a=implementation[s],base="../calendar/review/";
 html+='<p>'+notes[s][t(0,1)]+'</p>';
 const extraChecks={
  "umm-al-qura":["saudi1448",t("Four cities · 1448 AH","Dört şehir · 1448")],egypt:["egyptOutside",t("Alexandria and Aswan","İskenderiye ve Asvan")],
  dubai:["dubaiIndex",t("Dubai · 56 extra dates","Dubai · 56 ek tarih")],kuwait:["kuwaitWinter",t("Kuwait City · December","Kuveyt şehri · Aralık")],
  russia:["moscowSpring",t("Moscow · 2023","Moskova · 2023")],qatar:["dohaCatalog",t("Doha · 708 days","Doha · 708 gün")],
  tunisia:["gafsaCatalog","Gafsa · 26TG9"],morocco:["habousJanuary","Habous · 2027"],jakim:["jeliZone","Jeli · KTN02"],
  jordan:["ammanCombined",t("Amman · 177 dates","Amman · 177 tarih")],mwl:["minhajLondon","Minhaj · Southall"],
  moonsighting:["moonRounding",t("Isha · 5,112 days","Yatsı · 5.112 gün")],kemenag:["indonesiaCities","Semarang · Bandar Lampung"],
  france:["franceMosques","Cachan · Saint-Geniès"],karachi:["karachiNoon",t("Dhuhr · Karachi and Lahore","Öğle · Karaçi ve Lahor")],
  tehran:["iranControl",t("Iran · checks for 2028","İran · 2028 kontrolleri")],gulf:["gulfControl",t("Six separate calendars","Altı ayrı takvim")]
 };
 const additional={tehran:[["iran94",t("University calendars · 2,190 city-days","Üniversite takvimleri · 2.190 konum-gün")]],"umm-al-qura":[["saudi1444",t("Six cities · 1444 AH","Altı şehir · 1444")]],mwl:[["london2025",t("London · 2025","Londra · 2025")],["mwlHistory",t("Five calendars · 2010","Beş takvim · 2010")],["londonOffice",t("London · 365 days","Londra · 365 gün")]],jordan:[["ammanEditions",t("Amman · 1982 and 2025","Amman · 1982 ve 2025")],["ammanIftaa",t("Amman · two publishers","Amman · iki kurum")]],russia:[["moscow2022",t("Moscow · 2022","Moskova · 2022")],["moscowMay",t("May editions","Mayıs baskıları")],["moscow2024",t("Moscow · 2024","Moskova · 2024")]]};
 for(const [id,title] of additional[s]||[])html+='<p>'+link("../research.html?lang="+lang+"#"+id,title)+'</p>';
 if(extraChecks[s]){
  const [id,title]=extraChecks[s];
  html+='<p>'+link("../research.html?lang="+lang+"#"+id,title)+'</p>';
 }
 const refs=[...(links[s]??[])];
 if(c){
  if(s!=="gulf")html+="<p>±1 · "+fmt(c.within)+"/"+fmt(c.compared)+" ("+fmt(c.within*100/c.compared,2)+"%). "+t("Required","Gereken")+" "+fmt(c.needed)+". "+t("All six within tolerance","Altı vakti de tutan günler")+" "+(c.complete?fmt(c.completeWithin)+"/"+fmt(c.complete):"—")+".</p>";
  html+='<p>'+t("PyEphem 4.2.1 using the same angles, allowances and points, excluding estimates","Aynı açılar, paylar ve noktalarda takdirler hariç PyEphem 4.2.1 kontrolü")+" · "+fmt(c.geometryWithin)+"/"+fmt(c.modelled)+" (±1). ";
  if(c.ceiling<c.needed)html+=t("The timetable and the independent model differ by more than two minutes on at least "+fmt(c.disjoint)+" readings. Staying within one minute of both limits agreement to at most "+fmt(c.ceiling)+"/"+fmt(c.compared)+" under these assumptions.","En az "+fmt(c.disjoint)+" vakitte takvim ile bağımsız model arasında iki dakikadan fazla fark var. Bu varsayımlarla her ikisine de bir dakika içinde kalma koşulu, uyumu en fazla "+fmt(c.ceiling)+"/"+fmt(c.compared)+" ile sınırlıyor.");
  if(c.within<c.needed&&s!=="gulf"){
   html+="</p><p>"+t("Best possible with one fixed integer shift per prayer while retaining every previous ±1 match","Daha önce ±1 içinde kalan her vakti koruyup her vakit türüne tek sabit tam dakika ekleyerek veya çıkararak ulaşılabilen en yüksek sayı")+" · "+fmt(offsets[s].best)+"/"+fmt(c.compared)+". "+t("This uses the test data itself and cannot establish a local rule.","Bu sonuç aynı veriye göre seçildiği için yerel bir kuralı doğrulamaz.");
   refs.push([t("Fixed shifts","Sabit düzeltmeler"),base+"offsets.json"]);
  }
  const matched=a.hist.reduce((n,h)=>n+(h[-1]??0)+(h[0]??0)+(h[1]??0),0);
  html+='</p><p>'+link("https://aladhan.com/calculation-methods","AlAdhan "+a.id)+" · 2027 · "+fmt(matched)+"/"+fmt(2190)+" (±1). "+t("One point, software comparison only.","Tek noktada yazılım karşılaştırması.")+"</p>";
  if(shadow[s]){
   const {local,compared}=shadow[s];
   html+="<p>"+t("On dates when Asr differed by more than a minute from AlAdhan, AzanAir agreed with the independent shadow calculation using AzanAir’s margins and rounding","AlAdhan ile ikindide bir dakikadan fazla fark olan günlerde AzanAir’in pay ve yuvarlama kurallarıyla bağımsız gölge hesabına uyumu")+" · "+fmt(local)+"/"+fmt(compared)+" (±1).</p>";
   refs.push([t("Shadow check","Gölge kontrolü"),base+"shadow.json"]);
  }
  refs.push(["PyEphem", "https://rhodesmill.org/pyephem/"],["JSON",base+s+".json"],["AlAdhan JSON",base+"implementation.json"]);
 }else refs.push(["PyEphem JSON","../calendar/moonsighting-geometry.json"]);
 if(["isna","portugal","mwl","russia","singapore"].includes(s))refs.push([t("Dawn date test","Sabah tarihi deneyi"),base+"dawn-date.json"]);
 if(trials[s])refs.push([t("Trials","Denemeler"),base+"trials.json"]);
 const v=stress[s];
 html+='<p>'+t("Default regression checks","Varsayılanların regresyon kontrolü")+" · "+fmt(v.catalog.locations)+" × 5 + "+fmt(v.high.locations)+" × 365 (2027, |φ| ≥ 55°). "+t("Changed results","Değişen sonuç")+" "+(v.high.changed+v.catalog.changed)+". "+t("Unresolved","Sonuç alınamayan")+" "+(v.catalog.failures+v.high.failures)+".</p>";
 refs.push([t("Regression JSON","Regresyon JSON"),base+"stress.json"]);
 return html+"<p>"+refs.map(([name,url])=>link(url,name)).join(" · ")+"</p>";
}
