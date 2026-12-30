# Doha için 148 yeni gün

Katar Takvim Evinin beş aylık yayını [önceki 384 günle](local47.md) kesişmiyor. NPZJS için mevcut kuralı ve katalog koordinatını değiştirmeden altı vakti denedik. 26 Temmuz–21 Kasım 2025 ve 20 Mart–17 Nisan 2026 tarihleri iki boşluğu tamamen kapatıyor. Böylece 26 Haziran 2025–9 Aralık 2026 arasında 532 kesintisiz gün var. İlk 384 günün bir bölümü kuralı seçerken kullanıldı. Yeni 148 günü bu nedenle ayrı gösteriyoruz.

## Basılı kaynaklar

[Arşiv](https://mail.qatarch.com/dar-releases) ve [ikinci sayfa](https://mail.qatarch.com/dar-releases?page=2) üzerinden her tarihin altı saatini görsel olarak okuduk. Yatsı her gün akşamdan 90 dakika sonra. Tablodaki birebir eşleşmeler hem akşam hem de yatsı için ayrı ayrı geçerli.

| 1447 ayı | Gün | Sabit +3 birebir | Katalog birebir | Katalog ±1 |
|---|---:|---:|---:|---:|
| [Safer](https://mail.qatarch.com/public/uploads/orginal/documents/SAFAR.pdf) | 29 | 13 | 27 | 29 |
| [Rebiülevvel](https://mail.qatarch.com/public/uploads/orginal/documents/3%29%20RABIA%20I%20NEW%20BG%20AR%201447%20OK.pdf) | 30 | 17 | 26 | 30 |
| [Rebiülahir](https://mail.qatarch.com/public/uploads/orginal/documents/4%29%20RABIA%20II%20NEW%20BG%20AR%201447%20OK.pdf) | 30 | 21 | 25 | 30 |
| [Cemaziyelevvel](https://mail.qatarch.com/public/uploads/orginal/documents/5%29%20JUMADA%20I%20NEW%20BG%20AR%201447%20OK_compressed.pdf) | 30 | 10 | 25 | 30 |
| [Şevval](https://mail.qatarch.com/public/uploads/orginal/documents/10%29%20SHAWWAL%20NEW%20BG%20AR%201447%20OK_compressed.pdf) | 29 | 1 | 16 | 29 |
| Toplam | 148 | 62 | 119 | 148 |

Katalog hesabı ham gün batımını tam dakikaya yukarı yuvarlayıp iki dakika ekliyor. Standart hesapta tutan hiçbir vakit kaybolmadı. Manuel `doha-evening` seçeneğinin sabit üç dakikasına göre ise 65 yeni birebir eşleşme ve sekiz birebir kayıp var. [13–16 Eylül](https://mail.qatarch.com/public/uploads/orginal/documents/3%29%20RABIA%20I%20NEW%20BG%20AR%201447%20OK.pdf#page=43) ve [24–27 Eylül 2025](https://mail.qatarch.com/public/uploads/orginal/documents/4%29%20RABIA%20II%20NEW%20BG%20AR%201447%20OK.pdf#page=5) sayfalarını ikinci kez okuduk. Sekiz tarihte de katalog bir dakika erken. Bu nedenle iki profili eşdeğer saymıyoruz. Kurumun aynı yuvarlama işlemini kullandığı sonucunu bu örneklemden çıkaramayız.

## Vakit bazında karşılaştırma

| Katalog | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Yeni 148 gün birebir | 8 | 131 | 0 | 0 | 119 | 119 |
| Yeni 148 gün ±1 | 130 | 148 | 120 | 115 | 148 | 148 |
| Yeni 148 gün ±2 ve ±3 | 148 | 148 | 148 | 148 | 148 | 148 |
| Birleşik 532 gün ±1 | 494 | 532 | 466 | 460 | 532 | 532 |
| Birleşik 532 gün ±2 ve ±3 | 532 | 532 | 532 | 532 | 532 | 532 |

2025–26 içindeki diğer 198 gün için doğrudan doğrulama eksik. İncelenen arşivde 2027 takvimi doğrulanamadı. Bu sonuçlar kapsamı başka yıllara veya tüm Katar'a genişletmek için yeterli değil. Manuel seçimler korundu.

[Karşılaştırma özeti](../site/calendar/review/qatar48.json) için `node research/qatar48.mjs` özel arşivi gerektirir. `node --test test/qatar48.test.mjs test/local47.test.mjs` özel veriler olmadan kayıtlı sayımları ve hesapların aylık imzalarını denetler.
