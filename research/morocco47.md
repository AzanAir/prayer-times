# Fas’ta doğuş hesabının dört mevsim kontrolü

**Tarihi doğrulanmış resmî örneklem Ekim–Aralık 2026 ile sınırlı.** [Bakanlık](https://www.habous.gov.ma/) takviminde 15 konum ve 1.380 gün için standart hesap ±3 dakikada 1.106, isteğe bağlı `elevation-sunrise` hesabı 1.380 eşleşme veriyor. Aynı 26 birebir eşleşme korunuyor. [Mart](https://www.habous.gov.ma/data/horaires-2026-03.js), [haziran](https://www.habous.gov.ma/data/horaires-2026-06.js) ve [eylül](https://www.habous.gov.ma/data/horaires-2026-09.js) dosyaları kontrol sırasında HTTP 404 döndürdü. Bu ayları güncel resmî puana dahil etmedik.

## Yıl belirtilmeyen aynalanmış arşiv

[kafiln/habous-scraper](https://github.com/kafiln/habous-scraper/tree/f3db4f09144aea378369030983d7caed997877a0) projesinin [ayarları](https://github.com/kafiln/habous-scraper/blob/f3db4f09144aea378369030983d7caed997877a0/config.js) Fas Bakanlığının aylık sayfasını gösteriyor. [Toplama kodu](https://github.com/kafiln/habous-scraper/blob/f3db4f09144aea378369030983d7caed997877a0/index.js) şehir ve ayla sorguluyor. [5 Nisan 2020 tarihli kayıt](https://github.com/kafiln/habous-scraper/commit/d27e5fb810c9f48df5fae6d75a07a18cef0ffe51) bir arşiv tarihi. 366 gün içeren kaynakta takvim yılı yazmıyor. Bu nedenle aşağıdaki sonuçları güncel kurum takviminden ayrı tutuyoruz.

14 şehir adını Arapça tam eşleşmeyle belirledik. Aynı katalog koordinatları ve [SRTM yükseklikleri](atlas46.md) kullanıldı. Rabat ile Salé için tek bir ortak satır bulunduğundan, Rabat noktasındaki ayrı kontrolü toplamdan çıkardık. Diğer mevsimlere uyguladığımız deneyde önceki günlerin takvim saatleri kullanılmadı. Deneyin standart doğuş ile rakım tahmininden erken olanı alma kuralı, asıl tarih aralığında kütüphanedeki seçenekle her gün aynı sonucu verdi.

2020 artık yılını güneş konumu için örnek aldık. Kaynakta öğlen saatlerinin yıllık değişim aralığı şehir başına 30–31 dakika. Sabit UTC+1 varsayımında kütüphane ile kaynak arasında en büyük öğle farkı bir dakika. Arşivin doğuş değerlerine müdahale etmedik.

| Dönem | Standart ±3 dk | Rakım denemesi ±3 dk | Bozulan birebir |
|---|---:|---:|---:|
| Aralık–şubat | 999/1.274 | 1.274/1.274 | 0 |
| Mart–mayıs | 1.074/1.288 | 1.288/1.288 | 0 |
| Haziran–ağustos | 1.011/1.288 | 1.288/1.288 | 0 |
| Eylül–kasım | 1.065/1.274 | 1.274/1.274 | 0 |
| Toplam | 4.149/5.124 | 5.124/5.124 | 0 |

Birebir eşleşme 65’ten 1.328’e, ±1 dakika 1.474’ten 3.741’e çıktı. Tek bir eski eşleşme herhangi bir eşikte kaybolmadı. Aynı arşivi 2020’deki gerçek `Africa/Casablanca` saatine göre doğrudan karşılaştırdığımızda ±3 dakikada 4.536/5.124 kaldı. Uygulama gerçek yerel saati kullanmaya devam etmeli.

Aynı tablodaki 29 Şubat dışındaki günleri 2021, 2022 ve 2023 güneş konumlarıyla tekrar denedik. Sırasıyla 5.110, 5.110 ve 5.108 doğuş 5.110 örneğin içinde ±3 dakika sınırını karşıladı. Bu üç hesaplama yeni takvim kanıtı sağlamıyor. Tarihi doğrulanmış başka mevsimler görülmeden varsayılan hesabı veya desteklenen tarih aralığını değiştirmiyoruz.

[Sayım ve dosya özetleri](../site/calendar/review/morocco47.json) için derlenmiş paket ve özel yerel arşivle `node research/morocco47.mjs` çalıştırılır. `node --test test/morocco47.test.mjs` yalnızca yayımlanabilir toplamları kullanır.
