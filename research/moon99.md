# Moonsighting · İstanbul, New York ve Sidney

[Komite açıklaması](https://www.moonsighting.com/how-we.html) öğle için meridyen geçişine beş dakika, Sünnî akşam için teorik batışa üç dakika ekliyor. Üç yeni konumda 2026 genel şafak takvimini almadan önce altı vakit ve iki ikindi seçeneğinin UTC dakikalarını kaydettik. [Özet](../site/calendar/review/moon99.json) tahmin ve HTML dosyalarının ayrı SHA-256 değerlerini içeriyor. Bir tarihin iki ikindi sütunu iki bağımsız gün sayılmadı.

| Takvim | Öğle ±3 önce → sonra | Akşam ±3 önce → sonra | Genel yatsı ±1 | Basılı sonuçta her sütun ±1 |
|---|---:|---:|---:|---:|
| [İstanbul](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Istanbul&lat=41.007107&lon=28.972182&method=0&both=true&time=0) | 0 → 365 | 360 → 365 | 365 | 365 |
| [New York](https://www.moonsighting.com/praytable.php?year=2026&tz=America/New_York&lat=40.68295&lon=-73.9708&method=0&both=true&time=0) | 0 → 365 | 364 → 365 | 365 | 365 |
| [Sidney](https://www.moonsighting.com/praytable.php?year=2026&tz=Australia/Sydney&lat=-33.868633&lon=151.209421&method=0&both=true&time=0) | 0 → 365 | 364 → 365 | 365 | 363 |

İlk üç ölçümde yerel saat doğrulaması uygulandı. Son sütunda yeni yerel hesap doğrudan basılı saatle karşılaştırıldı. [NSW yönetimi](https://www.nsw.gov.au/about-nsw/daylight-saving) ve [Sidney 2026 saat geçişleri](https://www.timeanddate.com/time/change/australia/sydney?year=2026) ile Python ZoneInfo denetimi uyumlu. 4 Nisan’da yedi sütunda hesap 59–60 dakika geç, 3 Ekim’de 60 dakika erken çıktı. Geçişler 5 Nisan ve 4 Ekim sabahlarında oldu. Yalnız karşılaştırmada iki günün kaynak saatlerine sırasıyla +60 ve −60 uygulandı. Özgün kayıtlar ve kütüphanenin saat dilimi değişmedi. Sağlayıcının uygulama ayrıntısını bilmiyoruz.

Bu inceleme genel şafağı sınar. [Londra kızıl şafak takvimindeki](moon60.md) yatsı farkı aynı örneklemde görünmeye devam eder. Öğle ve akşam için 2026–30 döneminde 5.478 konum-günde DE421 ile ayrı hesap yaptık. 10.956 karşılaştırmanın tamamı bir dakika içindeydi. Bu sayı beş yıllık basılı takvim doğrulaması değildir.

Yalnız BJU89, A9PTY ve 5ACS4 kimliğiyle birlikte ülke, saat dilimi ve iki koordinatı da eşleşen 2026–30 yerel katalog hesapları değişti. [Önceki 19 kayıt](moon88.md) korunuyor. 8.490 kimlikte iki ikindi seçeneğiyle 95.826 karşılaştırma yaptık. Üç yeni kimlikte tüm günler, kalanlarda beş tarih sınandı. 22 yöntemin sabit karşılaştırma dosyaları değişmedi.

Özel arşivle doğrulamak için önce paketi derleyin. Tahmin kaydı moon99-plan.mjs yalnız ilk çalıştırmada dosya yazar. Mevcut tahminlerin üzerine yazmaz.

```sh
python3 research/moon88.py /path/to/de421.bsp --extra99
python3 research/moon99-clock.py
node research/moon99.mjs
node research/catalog99.mjs test-data/private/swarm/moon99/before/index.js
node --test test/moon99.test.mjs
```
