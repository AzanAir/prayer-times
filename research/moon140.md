# Beyaz şafak ve iki ikindi sütunu

[Komitenin hesaplama formunda](https://www.moonsighting.com/pray.php) beyaz şafak seçeneğini her iki ikindi sütunuyla istedik. [Açıklamadaki](https://www.moonsighting.com/how-we.html) ikindi ve şafak tercihlerini ayrı tuttuk. Altı şehir için tarihler, koordinatlar, saat dilimleri ve iki profilin tahmin özetleri indirmeden önce kaydedildi. Bunlar kurumun ileri tarihli takvimleri. Aynı günlerin [genel şafak sonuçları](moon123.md) önceden biliniyordu.

| Şehir ve kurum takvimi | Beyaz yatsı birebir / 365 | Genel ile beyaz arasında 3 dakikayı aşan gün |
|---|---:|---:|
| [São Paulo 2029](https://www.moonsighting.com/praytable.php?year=2029&tz=America/Sao_Paulo&lat=-23.570533&lon=-46.663713&method=1&both=true&time=0) | 353 | 138 |
| [Nairobi 2029](https://www.moonsighting.com/praytable.php?year=2029&tz=Africa/Nairobi&lat=-1.28333&lon=36.81667&method=1&both=true&time=0) | 362 | 0 |
| [Jakarta 2029](https://www.moonsighting.com/praytable.php?year=2029&tz=Asia/Jakarta&lat=-6.182283&lon=106.839426&method=1&both=true&time=0) | 358 | 0 |
| [Helsinki 2030](https://www.moonsighting.com/praytable.php?year=2030&tz=Europe/Helsinki&lat=60.16952&lon=24.9411049&method=1&both=true&time=0) | 320 | 146 |
| [Toronto 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=America/Toronto&lat=43.64877&lon=-79.38171&method=1&both=true&time=0) | 342 | 208 |
| [Auckland 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Pacific/Auckland&lat=-36.849193&lon=174.764111&method=1&both=true&time=0) | 343 | 187 |

Her iki ikindi sütununda ve diğer beş vakitte ham ±1 dakika sonucu ayrı ayrı 2.188/2.190. [Auckland saat dilimi incelemesindeki](../site/calendar/review/moonsighting-clocks.json) 3 Nisan ve 25 Eylül 2027 düzeltmeleriyle bu sayı 2.190/2.190. Referans farkı sırasıyla +60 ve −60 dakika. Hesaplanan saatler değişmedi. Aynı gün iki ayrı ikindi sütunu olduğu için gün sayısını ikiyle çarpmadık.

Beyaz ve genel yatsı arasındaki 679 fark iki kurum çizelgesinin karşılaştırmasıdır. Diğer sütunların dakika değerleri birebir aynıydı. Coğrafyadan kullanıcının şafak tercihini çıkarmıyoruz. Bu araştırma 22 yöntem puanını değiştirmiyor.

[Özet](../site/calendar/review/moon140.json) kaynakları, ham ve düzeltilmiş sonuçları içerir. Özel arşivle node research/moon140.mjs çalışır. Arşivsiz doğrulama için node --test test/moon140.test.mjs tahminleri yeniden üretir ve daha önce incelenen sütunlarla karşılaştırır.
