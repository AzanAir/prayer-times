mount(()=>{
  const items=[
    ["Prayer Times","0.7.0",t("The experimental model uses country codes and seasonal thresholds. The library checks events across midnight.","Deneysel model ülke kodunu ve mevsimsel eşikleri kullanır. Kütüphane gece yarısını aşan vakitlerin sırasını kontrol eder."),t("21 stable methods. Some dates in polar regions may have no result. The Diyanet estimate is experimental. Use official calendars for authoritative schedules.","21 kararlı yöntem var. Kutup bölgelerinde bazı günler için vakit hesaplanamayabilir. Diyanet tahmini deneyseldir. Resmî vakitler için yayımlanan takvime başvurun."),"diyanet/index.html"],
    ["Location Catalog","1.4.2",t("8,490 distinct positions, 306 IANA zones and 204 country or territory codes.","8.490 farklı konum, 306 IANA saat dilimi ve 204 ülke veya bölge kodu."),t("Representative points can differ from city centers. Horst and Mabula have nearby alternatives. Amur is a region. The operating system supplies time zone rules.","Temsili konumlar şehir merkezinden farklı olabilir. Horst ve Mabula için yakın adaylar var. Amur bir bölgedir. Saat dilimi kurallarını işletim sistemi sağlar."),"map.html"],
  ];
  const logs=[
    [
      ["0.7.0","Updated polar twilight and overnight checks, local catalog adjustments and optional regional timetable models.","Kutup bölgelerinde şafak ve gece kontrolleri, yerel katalog düzeltmeleri ve isteğe bağlı bölgesel takvim modelleri güncellendi."],
      ["0.6.0","Local catalog rules for Doha, Gafsa and Kota Bharu. Corrected civil dates for Moonsighting and the experimental Diyanet world model. Added separate polar trials.","Doha, Gafsa ve Kota Bharu için yerel katalog kuralları eklendi. Moonsighting ve deneysel Diyanet dünya modelinde tarih düzeltildi. Kutup denemeleri ayrı sunuluyor."],
      ["0.5.0","Revised defaults for Algeria, Tunisia, Dubai, Morocco, Malaysia and Indonesia. Refresh cached schedules. New optional timetable comparisons and per-event research for 22 methods.","Cezayir, Tunus, Dubai, Fas, Malezya ve Endonezya varsayılanları değişti. Kayıtlı takvimleri yeniden hesaplayın. İsteğe bağlı takvim karşılaştırmaları ve 22 yöntem için vakit bazında araştırma eklendi."],
      ["0.4.0","Removed seasonal-horizon. Choose seasonal explicitly for the daily polar model. Existing seasonal times are unchanged.","seasonal-horizon kaldırıldı. Günlük kutup modeli için seasonal seçin. Mevcut seasonal vakitleri değişmedi."],
      ["0.3.0","Worldwide estimates, two polar options, updated clock rules and default UTC validation.","Dünya genelinde tahmin, iki kutup seçeneği, güncel saat kuralları ve varsayılan UTC doğrulaması."],
      ["0.2.2","Updated documentation links and npm homepage.","Dokümantasyon bağlantıları ve npm ana sayfası güncellendi."],
      ["0.2.1","Bilingual quick starts, examples and validation notes.","İki dilde başlangıç rehberi, örnekler ve doğrulama notları eklendi."],
      ["0.2.0","Country profiles, overnight checks and a 78-city study.","Ülke profilleri, gece kontrolü ve 78 şehirlik karşılaştırma eklendi."],
      ["0.1.0","Calculation details for 21 methods and a browser calculator.","21 yöntem için hesap ayrıntıları ve tarayıcıda hesaplama aracı eklendi."],
      ["0.1.0-beta.2","Experimental Diyanet profile and year-specific transitions.","Deneysel Diyanet profili ve yıla göre geçişler eklendi."],
      ["0.1.0-beta.1","Initial methods, time zones and experimental Türkiye model.","İlk yöntemler, saat dilimleri ve deneysel Türkiye modeli yayımlandı."]
    ],
    [
      ["1.4.2","Corrected eleven coordinates and refined Altay search. All 8,490 IDs and time zones are unchanged.","11 koordinat düzeltildi ve Altay araması iyileştirildi. 8.490 kimlik ve saat dilimleri korundu."],
      ["1.4.1","Updated the points for Bodø and Murmansk. All IDs, names and time zones are unchanged.","Bodø ve Murmansk koordinatları güncellendi. Tüm kimlikler, adlar ve saat dilimleri korundu."],
      ["1.4.0","Six coordinate updates, the full name of Tuxtla Gutiérrez and better search labels. All IDs retained.","Altı konumun koordinatları güncellendi. Tuxtla Gutiérrez’in tam adı geri geldi. Arama etiketleri iyileştirildi ve tüm kimlikler korundu."],
      ["1.3.1","Updated documentation links and npm homepage.","Dokümantasyon bağlantıları ve npm ana sayfası güncellendi."],
      ["1.3.0","Revised 443 labels and corrected Aqshi’s time zone. Added Latin spellings.","443 etiket ve Aqshi’nin saat dilimi düzeltildi. Latin harfli adlar eklendi."],
      ["1.2.0","Updated 129 points and 10 time zones. Added search and translations in 12 languages.","129 nokta ve 10 saat dilimi güncellendi. Arama ve 12 dilde çeviri eklendi."],
      ["1.1.0","Added Darh Obası in Syria.","Suriye’deki Darh Obası eklendi."],
      ["1.0.0","First release with 8,489 locations and stable IDs.","İlk sürüm 8.489 konum ve kalıcı kimliklerle yayımlandı."]
    ]
  ];
  main.innerHTML=heading("AzanAir",t("Changelog","Sürüm geçmişi"),t("Release highlights and known limits for both libraries.","İki kütüphanenin sürümlerindeki önemli değişiklikler ve bilinen sınırlar."))+
  `<div class="actions"><a href="#prayer-times">Prayer Times</a><a href="#location-catalog">Location Catalog</a></div>
  <p><a href="${urlFor("catalog.html")}">${t("Review the eleven corrected points in Location Catalog 1.4.2","Location Catalog 1.4.2’de düzeltilen 11 noktayı inceleyin")}</a></p>
  <div class="content-grid">` + items.map(([name,v,news,limit,path],i)=>{
    const id=name.toLowerCase().replace(" ","-");
    return `<article id="${id}" class="panel"><small><a href="https://www.npmjs.com/package/@azanair/${id}/v/${v}">npm · v${v} ↗</a></small><h2>${name}</h2>
    <a href="https://github.com/AzanAir/${id}/blob/main/CHANGELOG.md">${t("Full changelog","Tüm sürüm notları")} ↗</a>
    ${logs[i].map(([version,en,tr])=>`<h3>v${version}</h3>${version===logs[i][0][0] ? `<a href="https://github.com/AzanAir/${id}/releases/tag/v${version}">GitHub Releases ↗</a>` : ""}<p>${t(en,tr)}</p>`).join("")}
    <h3>${t("Scope and limits","Kapsam ve sınırlar")}</h3><p>${news}</p><p>${limit}</p><a href="${urlFor(path)}">${t("Explore","İncele")} →</a></article>`;
  }).join("")+
  `</div><p class="note">MIT · <a href="https://github.com/batoulapps/adhan-js">adhan-js</a> · <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · <a href="https://www.naturalearthdata.com/">Natural Earth</a></p>`;
});
