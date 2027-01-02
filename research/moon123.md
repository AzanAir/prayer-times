# Moonsighting yatsısı hangi takvimle karşılaştırılmalı?

[Komitenin hesaplama açıklaması](https://www.moonsighting.com/how-we.html) ve [hesap formu](https://www.moonsighting.com/pray.php) farklı şafak seçenekleri sunuyor. İkindi sütununu sabit tutarak aynı nokta ve tarihte genel şafak ile kızıl şafak takvimlerini karşılaştırdık. [Londra 2026 genel](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0) ve [kızıl](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) çizelgeleri 30 Ocak’ta 22 dakika ayrılıyor. Doğru şafak tercihini şehir kimliğinden çıkarmadık.

## Karşılaştırma

[Önceki 11 çift](moon65.md) ile [kızıl şafak arşivinde](moon60.md) olup eşleniği eksik kalan 12 çift aynı hesapla yeniden sınandı. 19 şehir, 23 şehir-yıl ve 8.398 farklı konum-günü var. Gelecek yıllar kurumun hesapladığı takvimlerdir. Kutup takdiri ayrı inceleniyor. 12 yeni genel takvimi indirmeden önce iki ikindi ve iki yatsı tahmini kaydedildi. Kızıl takvimler zaten biliniyordu.

| Yatsı hesabı ve takvimi | Birebir | ±1 dk | ±3 dk |
|---|---:|---:|---:|
| Yerel kimlik, genel takvim | 7.826 | 8.398 | 8.398 |
| Açık method-2, kızıl takvim | 7.863 | 8.398 | 8.398 |
| Yerel kimlik, kızıl takvim | 874 | 1.402 | 1.704 |

İki takvimde imsak, güneş, öğle, standart ikindi ve akşam tüm günlerde aynı. Yatsı 6.698 günde üç dakikadan fazla ayrıldı. İki takvimin kendi arasındaki fark ile hesaplamanın takvime uzaklığı farklı ölçümlerdir. Londra'da bu sayılar sırasıyla 257 ve 256 gün. Londra’da genel hesap kızıl takvimde 109/365, kendi takviminde 365/365. Kızıl hesap kendi takviminde 365/365. Eski dört birebir eşleşme bir dakika kayıyor. Orijinal karşılaştırmayı koruduk.

[Auckland saat incelemesi](../site/calendar/review/moonsighting-clocks.json) uyarınca 3 Nisan ve 25 Eylül 2027 için sırasıyla +60 ve −60 dakika kullandık. Ham sonuçlarda her iki profilde altı vaktin her biri 8.396/8.398 ±1. Yeni 12 genel takvimde herhangi bir saat düzeltmesi gerekmedi. Her vakit 4.382/4.382 ±1. Hanefî ikindi de kendi sütununda bu eşiği geçti.

## Tekrarlama

[Sonuçlar ve 46 kaynak bağlantısı](../site/calendar/review/moon123.json) her yıllık tablonun SHA-256 değerini ve saat düzeltmesinden önceki sonuçları içerir. Özel arşivdeki tahminleri koruyun. Yeni bir arşiv için `node research/moon123-plan.mjs` yalnızca eksik genel şafak eşlerinin tahminlerini kaydeder. Önceki kızıl tabloların dizinini `node research/moon123.mjs /path/to/azdeep` komutuna verin. Arşivsiz denetim için `node --test test/moon123.test.mjs` çalıştırın.
