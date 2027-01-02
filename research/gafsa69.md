# Kafsa’da INM noktası ile 26TG9 aynı yerde mi?

**İki nokta arasında yaklaşık 515 metre var.** INM’nin çizelgesini değerlendirirken kurumun verdiği koordinatları, katalog hesabında 26TG9’un kendi koordinatlarını kullandık. Dört arşiv gününde iki noktada aynı rakım modeliyle hesaplanan 24 vaktin tamamı aynı dakikaya denk geldi. Bu sonuç konumları birleştirmeyi gerektirmiyor.

| Kaynak | Kuzey | Doğu | Kapsam |
|---|---:|---:|---|
| INM Gafsa | 34,421° | 8,787° | İl 365, ilçe 638, Gafsa / قفصة |
| 26TG9 | 34,425° | 8,78417° | Katalogdaki şehir noktası |
| Tunus Astronomi Derneği | 34°25′ | 8°48′ | Kafsa için 314 metre, dakika hassasiyetinde koordinatlar |

Derneğin [2015 yıllığı, s. 159](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-2015.pdf#page=159) ile [2016 yıllığı, s. 154](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154) aynı rakımı veriyor. İki baskı aynı kuruma ait. Tablo doğu boylamlarını eksi işaretiyle yazıyor. Buradaki 314 metre şehir için bir model girdisi. İki noktanın da arazi yüksekliğinin veya gerçek doğu ve batı ufuklarının ölçüldüğünü göstermiyor.

## Kaynaktan arşive

[Tunus Ulusal Meteoroloji Enstitüsünün](https://www.meteo.tn/ar/heures-prieres) 20 Mart, 21 Haziran, 23 Eylül ve 21 Aralık 2026 tarihli dört [namaz çizelgesi](https://www.meteo.tn/horaire_gouvernorat/2026-03-20/365/638) ile dört [güneş çizelgesinin](https://www.meteo.tn/lever_coucher_gouvernorat/2026-03-20/365/638) özgün JSON kayıtlarını okuduk. Bağlantılar ilk güne örnek veriyor. Canlı sorgu zaman aşımına uğradığından önceden kaydedilmiş yanıtları kullandık. Sekizinde de kayıt etkin, tarih, il ve ilçe, Arapça ve Fransızca ilçe adları ile nokta eşleşiyor. 0.5.0 ana CSV’sinin ve Kafsa alt kümesinin SHA-256 değerleri arşiv dizinindekilerle aynı.

İmsakı temsil eden sabah için `sobh`, güneş için `lever`, ardından `dhohr`, `aser`, `magreb`, `isha` alanlarını aldık. 24 kayıt ana ve alt tablolarda aynı. Ek dakika çıkarılmamış. [Önceki incelemenin](gafsa48.md) 32 gününde 64 JSON yanıtının tamamı aynı noktayı veriyor. Her gün `dhohr`, güneş tablosundaki `pm` değerinden 7 dakika sonra, `magreb` ise `coucher` değerinden 2 dakika sonra geliyor.

## Dört arşiv gününde ±3 dakika içindeki vakitler

| 2026 hesabı | Sabah | Güneş | Öğle | İkindi | Akşam | Yatsı | Toplam |
|---|---:|---:|---:|---:|---:|---:|---:|
| INM noktasında standart veya açık `tunis` | 3 | 4 | 4 | 4 | 2 | 3 | 20/24 |
| INM noktasında `tunisia-2` | 3 | 4 | 0 | 4 | 2 | 3 | 16/24 |
| INM noktasında `tunisia-solar` | 3 | 4 | 0 | 4 | 0 | 3 | 14/24 |
| Katalog koordinatlarında standart veya açık `tunis` | 3 | 4 | 4 | 4 | 3 | 3 | 21/24 |
| INM noktasında `calculateTunisiaTimetableTrial`, `site: "gafsa"` | 4 | 4 | 4 | 4 | 4 | 4 | 24/24 |
| 26TG9 kimliğiyle yerel hesap | 4 | 4 | 4 | 4 | 4 | 4 | 24/24 |

Açık `tunis` seçimi öğle ve akşam paylarını doğrulanmış biçimde uygular. Rakım denemesi için ayrıca Kafsa hesabı gerekir. Son iki satırda 21 vakit birebir, kalan üç ikindi bir dakika içinde. Geliştirme sürümünde Kafsa için kurum noktasındaki araştırma çağrısını 2025–2027 dönemine genişlettik. Bizerte ve Kayrevan 2025–2026 ile sınırlı. Katalog hesabı 2025–2027 arasında tam kayıt eşleşmesi ve açık bölge seçimi olmaması koşuluyla çalışıyor. Kurumun aynı rakım formülünü kullandığını doğrulayamıyoruz. Koordinatları, kimliği ve mevcut profilleri koruduk.

[32 günlük sonuçlar](../site/calendar/review/gafsa48.json) için `node --test test/gafsa48.test.mjs` kimlik sınırını, yıllık hesapları ve eşik kayıplarını kontrol eder.
