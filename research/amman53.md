# Amman'da 3 Mart 2025 güneş doğuşu

[Ürdün'den Husna Radyosu](https://husna.fm/محلي/إمساكية-رمضان-2025-الأردن) 4 Mart'ta yayımladığı ve 5 Mart'ta güncellediği çizelgede Amman için 3 Mart güneş doğuşunu 06.55 gösteriyor. [Bakanlık çizelgesinin dizin okuması](jordan48.md) 06.05. Diğer beş vakit iki yayında aynı. 1–6 Mart'ta 36 vaktin 34'ü birebir örtüşüyor. Diğer fark 1 Mart imsak saatinde, radyo bir dakika geç. İki farkta da Amman denemesi radyo ile birebir uyuşuyor.

[Ürdün Açık Veri Portalı](https://opendata.gov.jo/ar/dataset/annual-calendar-2025-ministry-of-endowments-3489-2024) Bakanlığın 2025 takvimini listeliyor. Bağlantı zaman aşımına uğradığı için basılı satırı buradan doğrulayamadık. Radyo takviminin hangi kaynaktan üretildiği açıklanmıyor. Farkın basımda mı dizinde mi oluştuğu belirsiz. Bu çizelge 28 Şubat'ı kapsamıyor.

## İhtiyat süresi

[Mawāqītnā'nın Arapça Amman açıklamasının](https://mawaqeetna.com/sunrise/amman/) arama dizini altı dakikayı sabah namazının bitişi için ihtiyat olarak açıklıyor. Doğrudan Bakanlık kararı doğrulanamadı. Mevcut Marka hesabı ile radyo arasındaki farkı ayrıca ölçtük. 1–30 Mart arasında radyodaki doğuş 28 gün altı, iki gün beş dakika daha erken. Bu veriler tek başına yıl boyu sabit payı kanıtlamıyor.

| Radyo ile 30 gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Yerel deneme birebir | 27 | 28 | 30 | 25 | 27 | 30 |
| Yerel deneme ±1 | 30 | 30 | 30 | 30 | 30 | 30 |

Radyonun yayımladığı Miladi tarihleri kullandık. Tablodaki gün sayısı Ramazan'ın fiilî süresi konusunda bir değerlendirme içermiyor. Bu ikinci yayın resmî ölçüme eklenmedi. [Özet](../site/calendar/review/amman53.json) özel arşivle `node research/amman53.mjs` kullanılarak üretilir. `node --test test/amman53.test.mjs` kayıtlı farkları ve hesapları çevrimdışı kontrol eder.
