# Moonsighting · kimlikle hesaplamada öğle ve akşam

[Komitenin hesap açıklaması](https://www.moonsighting.com/how-we.html) ve [SSS](https://www.moonsighting.com/faq_pt.html) öğle için meridyen geçişine beş dakika, Sünnî akşam için gün batımına üç dakika ekliyor. Bu iki pay şafak renginden ve ikindi gölge katsayısından bağımsızdır.

## Uygulama sınırı

2026–2030 arasında [19 incelenmiş kayıt](../site/calendar/review/catalog88.json) için kimlik, ülke, koordinatlar ve saat dilimi birebir uyuşunca yerel katalog seçimi standart ikindide general-standard, Hanefî ikindide method-0 kullanır. İki seçenek de genel şafağı korur. Aynı noktayı nesne olarak vermek veya catalogProfile alanını standard seçmek eski sonucu verir. Kullanıcının belirlediği Moonsighting profiline yeniden pay eklenmez. Kütüphanenin bu değişikliği yayımlanmadı.

İlk [23 şehir-yılı](../site/calendar/review/moon60.json) içinde 8.398 günün tamamında paylı öğle ve akşam saatleri bir dakika içinde kaldı. Bunlar kızıl şafak takvimleridir. Auckland için [önceki iki yerel saat doğrulaması](../site/calendar/review/moonsighting-clocks.json) kullanıldı. [İki sütunlu 0 seçeneği](moon65.md) öğle ve akşam saatlerinin aynı olduğunu 4.016 günde doğruluyor. Aynı günleri iki kez saymadık.

Kutup bölgelerine yaymadık. [Takdir enlemi incelemesinde](moonsighting.md) öğle payı bazı günlerde ikindi sırasını ve takdir enlemini değiştirebiliyor. Diğer noktalara yakınlık üzerinden seçim yapılmıyor.

## Tahminleri kaydettikten sonra alınan üç farklı yıl

Aynı kentlerin farklı yılları için öğle ve akşam UTC dakikaları arşivden önce kaydedildi. [Tahmin ve kaynak özetleri](../site/calendar/review/moon88.json) her ayrı takvim için SHA-256 içeriyor. Takvimde her iki ikindi sütunu var. Aşağıdaki sayılar ±3 dakikadaki uyumdur.

| Yer | Öğle önce → sonra | Akşam önce → sonra |
|---|---:|---:|
| [Londra 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0) | 0 → 365 | 344 → 365 |
| [Helsinki 2028](https://www.moonsighting.com/praytable.php?year=2028&tz=Europe/Helsinki&lat=60.16952&lon=24.9411049&method=0&both=true&time=0) | 0 → 366 | 340 → 366 |
| [Cape Town 2029](https://www.moonsighting.com/praytable.php?year=2029&tz=Africa/Johannesburg&lat=-33.92584&lon=18.42322&method=0&both=true&time=0) | 0 → 365 | 364 → 365 |

Üç takvimde yedi sütunun her biri 1.096/1.096 kez ±1 dakika içinde. İleri tarihler kurumun ürettiği projeksiyonlardır. [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile 19 noktada 1.826 gün boyunca bağımsız meridyen ve −50′ batış saati hesaplandı. Aynı paylar eklendiğinde 34.694 günün tamamı ±1 dakika içinde. Öğlede 34.278, akşamda 33.790 birebir. Her şehirde beş yıllık kurum takvimi olduğu anlamına gelmez.

Her iki ikindi seçimiyle 69.388 çizelgede eski derlemeye göre yalnız öğle ve akşam değişti. Diğer 8.471 kimlik beş kontrol tarihinde değişmedi. [Sabit karşılaştırmada](routes67.md) doğrulanmış kimliklerle eşik 110’dan 112’ye çıktı. Londra’daki kızıl şafak yatsısı genel şafak kullanıcılarına otomatik uygulanmadı.

## Yerel tekrar

Özel arşivle derlemeden sonra çalıştırın. BEFORE önceki derlemenin index.js dosyasıdır.

```sh
python3 research/moon88.py /path/to/de421.bsp
node research/moon88.mjs
node research/catalog88.mjs "$BEFORE"
node research/routes67.mjs
```
