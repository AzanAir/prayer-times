# Amman için dört şüpheli doğuşun basılı gazete kontrolü

Al-Ghad’ın ilk sayfasındaki tarih ve sayı numarasını, ardından alt reklam şeridindeki altı vakti PDF görüntüsünden okuduk. **Şeritlerde şehir adı belirtilmiyor.** [Ocak kontrolündeki](amman67.md) gibi, gazetenin başka bir yayın olması ayrı bir hesap yöntemi kullandığını göstermiyor. [Bakanlık dizininin 201 gününe](jordan57.md) yeni gün eklemedik.

| Al-Ghad, sayfa 1 | Bakanlık dizini | Gazete | Aynı tarihte diğer yayın | Marka eksi 6 dk |
|---|---:|---:|---:|---:|
| [28 Şubat 2025, 7364](https://legacy.alghad.com/static/newspaper/2025/2025-02/2025-02-28.pdf#page=1) | 06.09 | 06.58 | — | 06.58 |
| [3 Mart 2025, 7367](https://legacy.alghad.com/static/newspaper/2025/2025-03/2025-03-03.pdf#page=1) | 06.05 | 06.51 | 06.55, Husna | 06.55 |
| [15 Mayıs 2026, 7789](https://legacy.alghad.com/static/newspaper/2026/2026-05/2026-05-15.pdf#page=1) | 05.23 | 05.33 | 05.32, İftâ | 05.33 |
| [16 Mayıs 2026, 7790](https://legacy.alghad.com/static/newspaper/2026/2026-05/2026-05-16.pdf#page=1) | 05.23 | 05.31 | 05.32, İftâ | 05.32 |

**28 Şubat.** Gazete doğuşu bakanlık dizininden 49 dakika geç. Diğer beş vakit dizinden en çok bir dakika ayrılıyor. Gazetedeki doğuş yerel denemeyle aynı. İkinci bir resmî Amman kaydı bulunmadığından özgün satırı koruduk.

**3 Mart.** Gazete saatleri bakanlığın aynı tarihli satırından imsak, doğuş, öğle, ikindi, akşam ve yatsı sırasıyla −4, +46, −1, +1, +2, +2 dakika ayrılıyor. Gazetedeki altı vaktin tamamı [6 Mart bakanlık dizini](jordan57.md) ile birebir aynı. Gazete şeridinin yanlış güne ait olması mümkün. [Husna Radyosu](https://husna.fm/محلي/إمساكية-رمضان-2025-الأردن) ile 3 Mart doğuşunda dört dakika fark var. Gazete satırını başka bir güne taşımadık.

**15–16 Mayıs.** [İftâ Dairesinin iki günlük Amman saatleri](jordan51.md) ile gazetenin 12 vaktinden yedisi birebir, tamamı ±1 dakika içinde. 15 Mayıs akşamı gazete, bakanlık dizininden on dakika sonra, İftâ’dan bir dakika önce. Bu karşılaştırma İftâ’nın tarihli verisini destekliyor. Bakanlık baskısını görmeden farklılığın kaynağını belirleyemiyoruz.

Dört günün tamamında yerel deneme doğuşta gazete ile iki kez birebir, üç kez ±1 ve ±3 dakika içinde. Üç dakika dışındaki tek doğuş 3 Mart. Bu kontrolün sonuçlarını resmî puanlara katmadık.

## Özel arşiv

Aşağıdaki değerler PDF dosyalarının SHA-256 özetleri. Özel arşivdeki `swarm/amman68/alghad.csv` dört günlük okuma içeriyor. Hesaplar `calculateAmmanTimetableTrial` ile tekrarlandı. Önceki serilerin kontrolü için `node --test test/jordan51.test.mjs test/jordan57.test.mjs` çalıştırılır.

| Sayı | SHA-256 |
|---|---|
| 7364 | `78fe5a1cb18253635b48490fd847f255cc95b1edde15a5291a3178fed73a42b0` |
| 7367 | `b12144d362e9f86965326057f6ed0d7ea55b8641a2e50201e220fd74abfbe149` |
| 7789 | `c6b6c89bbcba9b41bc20f4c7a1ec6fc5f37472ede696bda26550970d33b84ff8` |
| 7790 | `62b97e05a1b2c7254c8cc5eb43c8318fcf1103f1378eb261569decbba0cb5cdf` |
