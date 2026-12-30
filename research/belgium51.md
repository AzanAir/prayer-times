# Belçika’da 2010 MWL takviminin bağımsız kontrolü

[MWL İslam Fıkıh Konseyinin 240 sayfalık Belçika takvimini](https://astronomycenter.net/Belgium.pdf) daha önce belirlenen [2010 araştırma modeliyle](mwl51-model.mjs) karşılaştırdık. Modelin dosya özeti sabitlendi. Belçika verisine göre hiçbir parametre ayarlanmadı.

20 yer adından 18’i katalogla eşleşti. Oostende ile Ostend, Brussels ile Bruxelles, Bruges ile Brugge ve aksan farkları olan Liège ile La Louvière aynı yerler olarak alındı. Seraing katalogda bulunmadı. [Saint-Nicolas](https://www.saint-nicolas.be/) adı ayrı bir belediyeyi de ifade edebildiğinden Sint-Niklaas’a otomatik eşleştirme yapılmadı. Mechelen’in [mayıs sayfasında](https://astronomycenter.net/Belgium.pdf#page=89) saatler görüntüde de yok. Bu ay dışarıda kaldı. Kalan 6.539 şehir-günün tamamında altı saat sütunu da okundu.

[Open-Meteo üzerinden Copernicus GLO-90](https://open-meteo.com/en/docs/elevation-api) yükseklikleri 18 katalog koordinatı için tek bir sorguyla alındı. Adayın UTC dakika değerleri en yakın dakikaya yuvarlandı. Europe/Brussels için 28 Mart–30 Ekim dahil UTC+2, diğer günlerde UTC+1 uygulandı. Her tarih için bu ayrım basılı yıldızla doğrulandı. Gece yarısından sonraya düşen 1.146 yatsı hücresi dahil karşılaştırma basılı gün ve saat üzerinden 24 saatlik döngüde yapıldı. Sonuçlar bildirimlerin hangi geceye ait olduğunu doğrulamaz.

## Standart MWL ile adayın karşılaştırması

Her hücrede solda standart, sağda aday için uyumlu gün sayısı var. Son sütun standartta eşleşip adayda kaybolan günleri sırasıyla 0, ±1, ±2 ve ±3 dakikada gösteriyor.

| Vakit | Birebir | ±1 | ±2 | ±3 | Kayıplar |
|---|---:|---:|---:|---:|---:|
| İmsak | 4701 → 5760 | 5039 → 6415 | 5060 → 6453 | 5090 → 6481 | 4 / 2 / 2 / 3 |
| Güneş | 0 → 2981 | 988 → 6500 | 5177 → 6539 | 6438 → 6539 | 0 / 0 / 0 / 0 |
| Öğle | 6231 → 6231 | 6539 → 6539 | 6539 → 6539 | 6539 → 6539 | 0 / 0 / 0 / 0 |
| İkindi | 3867 → 3595 | 6458 → 6531 | 6539 → 6539 | 6539 → 6539 | 1493 / 8 / 0 / 0 |
| Akşam | 0 → 2742 | 1081 → 6505 | 5314 → 6539 | 6416 → 6539 | 0 / 0 / 0 / 0 |
| Yatsı | 7 → 5743 | 20 → 6268 | 35 → 6322 | 49 → 6334 | 2 / 4 / 7 / 12 |

Aday ±3 dakikada imsakta %99,11 ve yatsıda %96,86 uyuma ulaştı. Diğer dört vakitte uyum %100. 58 imsak sapmasının 49’u Genk ve La Louvière’de görüldü. 58 imsağın 57’si ve 205 yatsının 204’ü takvimde # işaretli. En büyük mutlak farklar sırasıyla 19 ve 20 dakika. İkindide 1.493 birebir kayba karşılık 1.221 yeni birebir eşleşme gerçekleşti. Hesaplama kütüphanesi değişmedi.

Özel arşivdeki kaynak dosyalarıyla önce `python3 research/belgium51.py` (PyMuPDF), ardından `node research/belgium51.mjs` ve `node --test test/belgium51.test.mjs` çalıştırılır. [Şehir sonuçları, giriş özetleri ve yükseklik sorgusu](../site/calendar/review/belgium51.json) yeniden üretim için saklandı.
