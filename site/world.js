// 2027 seasonal replay, grouped by catalog country code.
// Continent, places, readings, exact, within one minute, maximum difference.
const worldResults = {"DE":["EU",39,85410,80013,85164,6],
"FI":["EU",11,24090,22480,24049,7],
"FR":["EU",32,70080,66081,69864,5],
"NL":["EU",24,52560,49806,52560,1],
"GB":["EU",8,17520,16413,17520,1],
"SE":["EU",10,21900,19942,21825,14],
"TR":["AS",10,21900,20583,21900,1],
"US":["NA",29,63510,58938,63510,1],
"CA":["NA",16,34404,30808,33624,60],
"AT":["EU",23,50370,47372,50366,2],
"NO":["EU",25,54750,48877,54289,8],
"IE":["EU",2,4380,4261,4380,1],
"LV":["EU",1,2190,2167,2190,1],
"ES":["EU",4,8760,8148,8760,1],
"PT":["EU",2,4380,4232,4380,1],
"IT":["EU",9,19710,18439,19710,1],
"IS":["EU",1,2190,2143,2190,1],
"BA":["EU",4,8760,8040,8760,1],
"AL":["EU",1,2190,1872,2190,1],
"GR":["EU",3,6570,6349,6570,1],
"RS":["EU",8,17520,16845,17520,1],
"HR":["EU",4,8760,8451,8760,1],
"ME":["EU",4,8760,8494,8760,1],
"MK":["EU",4,8760,8344,8760,1],
"BG":["EU",6,13140,12771,13140,1],
"AD":["EU",1,2190,2100,2190,1],
"MT":["EU",1,2190,2149,2190,1],
"RU":["EU",20,43800,37366,43187,16],
"SI":["EU",1,2190,2078,2190,1],
"RO":["EU",4,8760,8448,8760,1],
"AR":["SA",3,6570,6440,6570,1],
"AU":["OC",13,28470,21070,22980,61],
"AZ":["AS",4,8760,7383,8749,2],
"BS":["NA",2,4380,4235,4380,1],
"BH":["AS",2,4380,4151,4380,1],
"BB":["NA",1,2190,1942,2190,1],
"BY":["EU",2,4380,4119,4380,1],
"BE":["EU",8,17520,16329,17520,1],
"BZ":["NA",1,2190,2150,2190,1],
"BJ":["AF",5,10950,10509,10950,1],
"BM":["NA",1,2190,2151,2190,1],
"AE":["AS",1,2190,1957,2190,1],
"BO":["SA",6,13140,11166,13140,1],
"BW":["AF",1,2190,2141,2190,1],
"BR":["SA",6,13140,12420,13140,1],
"CN":["AS",28,61320,53069,59138,134],
"DK":["EU",7,15330,14421,15330,1],
"CD":["AF",1,2190,922,2190,1],
"ID":["AS",3,6570,6383,6570,1],
"PH":["AS",2,4380,4306,4380,1],
"PS":["AS",3,6570,6472,6570,1],
"AX":["EU",1,2190,2010,2190,1],
"GM":["AF",1,2190,2085,2190,1],
"ZA":["AF",1,2190,2078,2190,1],
"GE":["AS",5,10950,6440,6570,61],
"IN":["AS",5,10950,10216,10950,1],
"HK":["AS",2,4380,3912,4380,1],
"IQ":["AS",5,10950,9953,10950,1],
"IR":["AS",2,4380,4098,4380,1],
"IL":["AS",1,2190,2057,2190,1],
"CH":["EU",11,24090,21910,24090,1],
"JP":["AS",6,13140,12587,13140,1],
"KZ":["AS",53,116070,107766,115815,8],
"KG":["AS",18,39420,37202,39420,1],
"CO":["SA",1,2190,2083,2190,1],
"XK":["EU",2,4380,4273,4380,1],
"KW":["AS",2,4380,4067,4380,1],
"LA":["AS",2,4380,4214,4380,1],
"LT":["EU",1,2190,2164,2190,1],
"LU":["EU",1,2190,1945,2190,1],
"HU":["EU",1,2190,2143,2190,1],
"MY":["AS",3,6570,6423,6570,1],
"MX":["NA",2,4380,4135,4380,1],
"EG":["AF",3,6570,6238,6570,1],
"MN":["AS",31,67890,42341,45780,66],
"NI":["NA",2,4380,4150,4380,1],
"CF":["AF",1,2190,2076,2190,1],
"UZ":["AS",5,10950,8641,10950,1],
"PG":["OC",2,4380,4222,4380,1],
"PL":["EU",5,10950,9031,10837,2],
"CL":["SA",1,2190,2183,2190,1],
"SK":["EU",1,2190,2123,2190,1],
"SO":["AF",2,4380,2127,2190,4],
"TJ":["AS",4,8760,7737,8760,1],
"TH":["AS",1,2190,2151,2190,1],
"TW":["AS",1,2190,1840,2190,1],
"TM":["AS",10,21900,21050,21900,1],
"UA":["EU",18,39420,35670,38856,5],
"NZ":["OC",3,6570,6235,6570,1],
"LC":["NA",1,2190,1983,2190,1],
"GI":["EU",1,2190,2126,2190,1],
"NE":["AF",1,2190,2169,2190,1],
"SY":["AS",9,19710,18850,19710,1],
"AF":["AS",3,6570,6348,6570,1],
"BI":["AF",2,4380,4231,4380,1],
"GA":["AF",1,2190,1868,2190,1],
"PK":["AS",1,2190,2095,2190,1],
"PE":["SA",1,2190,1941,2190,1],
"SG":["AS",1,2190,2139,2190,1],
"UY":["SA",1,2190,2106,2190,1],
"MR":["AF",1,2190,2109,2190,1],
"CZ":["EU",1,2190,1690,2178,2],
"EE":["EU",1,2190,1556,2171,2],
"LI":["EU",1,2190,2117,2190,1],
"MC":["EU",1,2190,2160,2190,1],
"MD":["EU",1,2190,1982,2190,1],
"SJ":["EU",2,4380,3564,4379,21],
"VA":["EU",1,2190,2128,2190,1],
"AM":["AS",1,2190,2073,2190,1],
"BD":["AS",1,2190,2116,2190,1],
"BN":["AS",1,2190,2093,2190,1],
"BT":["AS",1,2190,1920,2190,1],
"CY":["AS",1,2190,1323,2190,1],
"JO":["AS",1,2190,2031,2190,1],
"KH":["AS",1,2190,2180,2190,1],
"KP":["AS",1,2190,1400,2190,1],
"KR":["AS",1,2190,1958,2190,1],
"LB":["AS",1,2190,2127,2190,1],
"LK":["AS",1,2190,2132,2190,1],
"MM":["AS",1,2190,1576,2190,1],
"MO":["AS",1,2190,1950,2190,1],
"MV":["AS",1,2190,2043,2190,1],
"NP":["AS",1,2190,2072,2190,1],
"OM":["AS",1,2190,1095,2190,1],
"QA":["AS",1,2190,1613,2190,1],
"SA":["AS",1,2190,1317,2190,1],
"TL":["AS",1,2190,2156,2190,1],
"VN":["AS",1,2190,2174,2190,1],
"YE":["AS",1,2190,2121,2190,1],
"AO":["AF",1,2190,2127,2190,1],
"BF":["AF",1,2190,2164,2190,1],
"CG":["AF",1,2190,2143,2190,1],
"CI":["AF",1,2190,2082,2190,1],
"CM":["AF",1,2190,2151,2190,1],
"CV":["AF",1,2190,2046,2190,1],
"DJ":["AF",1,2190,2142,2190,1],
"DZ":["AF",1,2190,1787,2190,1],
"ER":["AF",1,2190,2062,2190,1],
"ET":["AF",1,2190,2116,2190,1],
"GH":["AF",1,2190,2159,2190,1],
"GN":["AF",1,2190,1973,2190,1],
"GQ":["AF",1,2190,2077,2190,1],
"KE":["AF",1,2190,2115,2190,1],
"KM":["AF",1,2190,1920,2190,1],
"LR":["AF",1,2190,2163,2190,1],
"LS":["AF",1,2190,2166,2190,1],
"LY":["AF",1,2190,2100,2190,1],
"MA":["AF",1,2190,2037,2190,1],
"MG":["AF",1,2190,2152,2190,1],
"ML":["AF",1,2190,2141,2190,1],
"MU":["AF",1,2190,2135,2190,1],
"MW":["AF",1,2190,2010,2190,1],
"MZ":["AF",1,2190,2048,2190,1],
"NA":["AF",1,2190,2102,2190,1],
"NG":["AF",1,2190,66,1934,2],
"RE":["AF",1,2190,2149,2190,1],
"RW":["AF",1,2190,2121,2190,1],
"SC":["AF",1,2190,2053,2190,1],
"SD":["AF",1,2190,2019,2190,1],
"SN":["AF",1,2190,2059,2190,1],
"SZ":["AF",1,2190,2112,2190,1],
"TD":["AF",1,2190,2187,2190,1],
"TG":["AF",1,2190,2149,2190,1],
"TN":["AF",1,2190,2147,2190,1],
"TZ":["AF",1,2190,2047,2190,1],
"UG":["AF",1,2190,2071,2190,1],
"YT":["AF",1,2190,1974,2190,1],
"ZM":["AF",1,2190,2129,2190,1],
"AG":["NA",1,2190,2108,2190,1],
"AI":["NA",1,2190,2150,2190,1],
"AW":["NA",1,2190,2115,2190,1],
"CR":["NA",1,2190,2160,2190,1],
"CU":["NA",1,2190,395,432,61],
"CW":["NA",1,2190,2119,2190,1],
"DM":["NA",1,2190,2106,2190,1],
"DO":["NA",1,2190,2118,2190,1],
"GD":["NA",1,2190,2170,2190,1],
"GP":["NA",1,2190,2109,2190,1],
"GT":["NA",1,2190,2048,2190,1],
"HN":["NA",1,2190,2127,2190,1],
"HT":["NA",1,2190,2174,2190,1],
"JM":["NA",1,2190,1987,2190,1],
"MQ":["NA",1,2190,2120,2190,1],
"MS":["NA",1,2190,2064,2190,1],
"PA":["NA",1,2190,1968,2190,1],
"PR":["NA",1,2190,2014,2190,1],
"SV":["NA",1,2190,1990,2190,1],
"TT":["NA",1,2190,2138,2190,1],
"EC":["SA",1,2190,1956,2190,1],
"GY":["SA",1,2190,2145,2190,1],
"PY":["SA",1,2190,2092,2190,1],
"SR":["SA",1,2190,2152,2190,1],
"VE":["SA",1,2190,2102,2190,1],
"FJ":["OC",1,2190,2173,2190,1],
"FM":["OC",1,2190,2174,2190,1],
"GU":["OC",1,2190,2018,2190,1],
"NC":["OC",1,2190,2064,2190,1],
"NU":["OC",1,2190,2083,2190,1],
"PN":["OC",1,2190,2116,2190,1],
"PW":["OC",1,2190,1911,2190,1],
"TO":["OC",1,2190,1302,2190,1],
"VU":["OC",1,2190,2118,2190,1],
"WS":["OC",1,2190,1521,2190,1],
"GL":["NA",1,1848,1753,1848,1]};

const verifiedCountries = {"CA":["NA",16,34404,31557,34386,13],"AU":["OC",13,28470,26292,28470,1],"GE":["AS",5,10950,10510,10950,1],"MN":["AS",31,67890,61038,65270,61],"CU":["NA",1,2190,1984,2190,1]};
// The original country and clock-review snapshots are retained above.
// Reconcile their exact counts with the date-line replay in Research.
const dateLineCountries = { TO:["OC",1,2190,2171,2190,1], WS:["OC",1,2190,2118,2190,1] };
// District 33439 is the current Əsgəran timetable. Keep 11620 in the archive only.
const districtCountries = { AZ:["AS",4,8760,8203,8760,1] };
function worldStudy(t, detailed) {
  const localResults={...worldResults,...verifiedCountries,...dateLineCountries,...districtCountries};
  const regions = t(
    {AF:"Africa",AS:"Asia",EU:"Europe",NA:"North America",SA:"South America",OC:"Oceania"},
    {AF:"Afrika",AS:"Asya",EU:"Avrupa",NA:"Kuzey Amerika",SA:"Güney Amerika",OC:"Okyanusya"}
  );
  const locale=t("en","tr");
  const number=n=>n.toLocaleString(locale);
  const percent=(n,total)=>(n/total).toLocaleString(locale,{style:"percent",minimumFractionDigits:2});
  const totals=rows=>rows.reduce((sum,row)=>sum.map((n,i)=>
    i===4?Math.max(n,row[i+1]):n+row[i+1]),Array(5).fill(0));
  const all=Object.values(localResults);
  const counts=totals(all);
  const head=label=>`<thead><tr><th>${label}</th><th>${t("Places","Konum")}</th><th>${t("Readings","Vakit")}</th><th>${t("Exact","Birebir")}</th><th>±1 ${t("min","dk")}</th><th>${t("Max (min)","En fazla (dk)")}</th></tr></thead>`;
  const line=(name,r,i)=>`<tr><th scope="row">${name}</th><td>${number(r[0])}</td><td>${number(r[1])}</td>${[i,i+1].map(k=>`<td>${percent(r[k],r[1])}<br><small>${number(r[k])}</small></td>`).join("")}<td>${r[i+2]}</td></tr>`;
  function breakdown(i) {
    const names=new Intl.DisplayNames([locale],{type:"region"});
    const countries=Object.keys(localResults).sort((a,b)=>names.of(a).localeCompare(names.of(b),locale));
    return `<div class="scroll" tabindex="0"><table>${head(t("Continent","Kıta"))}<tbody>
      ${Object.entries(regions).map(([code,name])=>line(name,totals(all.filter(r=>r[0]===code)),i)).join("")}
      </tbody></table></div>
      <details><summary>${t("All 204 country and territory codes","204 ülke ve bölge kodunun tamamı")}</summary>
      <div class="scroll" tabindex="0"><table>${head(t("Country or territory","Ülke veya bölge"))}<tbody>
      ${countries.map(c=>line(names.of(c)+" · "+c,localResults[c].slice(1),i)).join("")}</tbody></table></div></details>`;
  }
  return `<section class="panel" id="world"><small>${t("Local calculations · 2027 calendar comparison","Yerel hesaplar · 2027 takvim karşılaştırması")}</small>
    <h2>${t("2027 · 750 places across six continents","2027 · Altı kıtada 750 konum")}</h2>
    <p>${t("We compared six daily times using the experimental world profile with the seasonal option. For northern polar years, it estimates missing events at the original latitude.","Deneysel world profilinin seasonal seçeneğiyle günde altı vakti karşılaştırdık. Kuzeyde kutup koşullarının görüldüğü yıllarda bu seçenek eksik vakitleri aynı enlemde takdir eder.")}</p>
    <div class="scroll" tabindex="0"><table>${head(t("Polar option","Kutup seçeneği"))}<tbody>${line("seasonal",counts,2)}</tbody></table></div>
    <p class="note">${t("Exact matches count toward ±1 minute. We converted the reference clock on 4,253 location-days across 13 locations after checking civil time and solar noon. Each reading counts equally. We have 365 days for 748 places, 308 for Nuuk and 259 for Inuvik. This table requires complete days. Research scores 815 readable times separately on the 163 days with incomplete Maghrib. We used the reviewed Bodø and Murmansk points and a separate reference for Kirovsk in Leningrad Oblast.","±1 dakika sütunu birebir eşleşmeleri içerir. Yerel saati ve güneş öğlesini kontrol ederek 13 konumda 4.253 günün referans saatini çevirdik. Her vakte eşit ağırlık verdik. 748 konumda 365 gün, Nuuk’ta 308 ve Inuvik’te 259 gün var. Burada yalnız tam satırları saydık. Akşam dakikası eksik 163 gündeki 815 geçerli vakti Araştırma bölümünde ayrıca ölçtük. Bodø ve Murmansk’ta güncellenen noktaları, Leningrad bölgesindeki Kirovsk için ayrı bir referans kullandık.")}</p>
    <p><a href="${detailed?"":"../"}research.html?lang=${locale}#regions">${t("Sources, raw results and corrections","Kaynaklar, ham sonuçlar ve düzeltmeler")}</a></p>
    <p><a href="${detailed?"":"../"}research.html?lang=${locale}#polarCellStudy">${t("Nuuk and Inuvik · partial days","Nuuk ve Inuvik · eksik günler")}</a> · <a href="${detailed?"":"../"}research.html?lang=${locale}#autumnStudy">${t("Autumn dawn trial","Sonbahar imsak deneyi")}</a></p>
    <p><a href="${detailed?"":"../"}research.html?lang=${locale}#districtPairStudy">${t("Əsgəran · district 33439 and the previous archive","Əsgəran · 33439 numaralı takvim ve eski arşiv")}</a></p>
    <p><a href="${detailed?"":"../"}research.html?lang=${locale}#dateLineStudy">${t("Tonga and Samoa · solar date correction","Tonga ve Samoa · Güneş tarihinin düzeltilmesi")}</a></p>
    <p><a href="${detailed?"":"../"}research.html?lang=${locale}#movingStudy">${t("Compare the moving Sun trial with the default by prayer","Hareketli Güneş deneyi ile varsayılan hesabı vakit bazında karşılaştırın")}</a></p>
    <details><summary>${t("Polar transitions in Narvik and Sveagruva","Narvik ve Sveagruva’da kutup geçişleri")}</summary>
    <p>${t("In 2027, 2,098 of 2,190 times in Narvik were within one minute. The largest difference was four minutes. In Sveagruva, 2,189 were within one minute. On October 29 the model returned to astronomical dawn at 05:00 while the calendar gave 05:21. Check a local calendar before relying on transition dates.","2027’de Narvik’te 2.190 vaktin 2.098’i bir dakika içinde kaldı. En büyük fark dört dakikaydı. Sveagruva’da 2.189 vakit bir dakika içinde kaldı. Model 29 Ekim’de astronomik imsağa döndü ve 05:00 sonucunu verdi. Takvimde imsak 05:21’di. Geçiş günlerinde yerel takvimi kontrol edin.")}</p></details>
    ${detailed ? `<h3>${t("Results by region","Bölgelere göre sonuçlar")}</h3>
      <p>${t("We group locations by catalog country code. Russia is in Europe and Türkiye is in Asia. A sample does not represent every city in a country.","Konumları katalogdaki ülke koduna göre grupladık. Rusya Avrupa’da, Türkiye Asya’da yer alıyor. Örneklem bir ülkedeki tüm şehirleri temsil etmez.")}</p>
      <details open><summary>seasonal</summary>${breakdown(2)}</details>
      <a href="diyanet/index.html?lang=${locale}">${t("Calculation rules","Hesaplama kuralları")} →</a>` :
      `<a href="../accuracy.html?lang=${locale}#world">${t("Compare continents and countries","Kıtaları ve ülkeleri karşılaştır")} →</a>`}
    </section>`;
}
