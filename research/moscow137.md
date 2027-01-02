# Moskova · Ocak 2020 – Ocak 2027

[Karşılaştırma](../site/calendar/review/moscow137.json) her günü bir kez sayıyor. 2.588 günün tümünde katalogdaki 629V5 için Rusya hesabı, 55.741469° K ve 37.615561° D noktasında Europe/Moscow ile alınan sonuçları verdi. Deneme aynı şehirde standart ikindi ile `retain-close` seçeneğini kullanıyor.

| Hesap | Birebir | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| Nokta | 3.701 | 7.337 | 7.594 | 7.692 |
| Deneme | 7.889 | 15.178 | 15.527 | 15.528 |

Mutlak fark 8.008 vakitte azaldı, 7.520 vakitte aynı kaldı. Her yıl için altı vaktin her biri ±3 dakikada %100. Geliştirmede kullanılan günler de tabloda yer alıyor. Bu nedenle bu sonuç bağımsız bir Rusya geneli doğrulaması sayılmıyor.

## Kaynaklar ve sınırlar

Bölge müftülüğünün [2020](https://www.dummo.ru/files/praytime2020.pdf), [2021](https://www.dummo.ru/files/praytime2021.pdf), [2022](https://www.dummo.ru/files/praytime2022.pdf), [2023](https://www.dummo.ru/files/praytime2023.pdf), [2024](https://www.dummo.ru/files/praytime2024.pdf) ve [2025](https://www.dummo.ru/files/praytime2025.pdf) takvimlerini [2026 aylık çizelgeleri](../site/calendar/review/moscow-current.json) ve [Ocak 2027 afişi](https://t.me/DUM_RF/6066) izliyor.

2024 yıllık takvimi ile aylık kayıtları karşılaştırırken iki ikindi aktarım hatası bulduk. [3 Ocak](https://t.me/DUM_RF/2324) için 13.56 ve [22 Temmuz](https://t.me/DUM_RF/3030) için 16.58 değerlerini iki afişten de doğruladık. Düzeltmeden sonra 2.196 hücre aynı. Bu iki sunumu ayrı gözlem olarak saymadık.

Sekiz dakikayı aşan tek günlük değişim 1 Ocak 2023’te imsak için görüldü. Takvimde 14, denemede 15 dakika erkene kaydı. 31 Ocak 2027’den sonra deneme tarih kabul etmiyor. 1 Şubat’ta nokta hesabına dönülürse imsak 14 dakika ileri kayar. Bu varsayımsal farkı takvim hatası saymadık. Otomatik seçim ve diğer şehirler değişmedi.

Özel arşivle yeniden üretmek için önce `python3 research/moscow137.py` (pdfplumber), ardından derlenmiş paketle `node research/moscow137.mjs` çalıştırılır. Kaynak özetleri ve tahminlerin SHA-256 değerleri JSON dosyasında yer alır. `node --test test/moscow137.test.mjs` ham takvimler olmadan tahminleri yeniden üretir.
