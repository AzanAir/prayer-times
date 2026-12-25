# Hesaplama yöntemleri

[Başlangıç](../README.tr.md) · [English](methods.md) · [API](api.tr.md) · [Yöntemleri karşılaştır](https://azanair.github.io/prayer-times/compare.html?lang=tr)

Açılar Güneş’in ufkun kaç derece altında olduğunu gösterir. Yatsı sütunundaki süreler gün batımından başlar. Son sütundaki dakikalar belirtilen vakte eklenir. Yerel takvimler ek düzeltmeler uygulayabilir.

| Kod | Sabah | Yatsı | Diğer kurallar |
| --- | ---: | ---: | --- |
| mwl | 18° | 17° | |
| isna | 15° | 15° | |
| egypt | 19,5° | 17,5° | |
| umm-al-qura | 18,5° | 90 dk | Ramazan gecelerinde 120 dk |
| karachi | 18° | 18° | |
| tehran | 17,7° | 14° | Akşam açısı 4,5° |
| gulf | 19,5° | 90 dk | |
| kuwait | 18° | 17,5° | |
| qatar | 18° | 90 dk | |
| singapore | 20° | 18° | |
| france | 12° | 12° | |
| russia | 16° | 15° | |
| moonsighting | 18° | 18° | Mevsimsel alacakaranlık sınırları |
| dubai | 18,2° | 18,2° | Öğle ve Akşam +3 dk |
| jakim | 20° | 18° | |
| tunisia | 18° | 18° | |
| algeria | 18° | 17° | |
| kemenag | 20° | 18° | |
| morocco | 19° | 17° | Öğle ve Akşam +5 dk |
| portugal | 18° | 80 dk | Öğle +5 dk, Akşam +3 dk, Yatsı akşamdan 77 dk sonra |
| jordan | 18° | 18° | Akşam +5 dk |

## Güneş konumundan yerel saate

1. Hesap, gözlemci yüksekliğini sıfır alır. Güneşin doğuşu ve batışı için −50 yay dakikası kullanılır.
2. Güneş en yüksek noktadayken oluşan gölgeye standart ikindi için cismin bir boyu, Hanefî hesabında iki boyu eklenir.
3. Açıya bağlı alacakaranlıkta gece payı açı / 60 ile sınırlanır. Moonsighting kendi mevsimsel kurallarını uygular.
4. Yöntemin düzeltmeleri eklenir ve vakitler en yakın dakikaya yuvarlanır. İmsak hatırlatması sabah vaktinden 10 dakika öncedir. Her vaktin UTC farkı ayrı hesaplanır.

## Ramazan

Ümmü’l-Kurâ yönteminde `ramadanNight` doğruysa yatsı gün batımından 120 dakika sonra, diğer gecelerde 90 dakika sonra başlar. Diğer yöntemler bu seçeneği kullanmaz. `isRamadanNight` için 29 veya 30 gecelik aralığı uygulama sağlar. `firstEvening` dahildir, `eidEve` hariçtir. Kütüphane hilal gözlemi tahmin etmez.

## Yüksek enlemler ve gece

`polar` için varsayılan `nearest-latitude` ekvatora doğru alternatif enlem arar. `nearest-day` alternatif gün kullanır. `unresolved` tam çözüm yoksa hata verir. `highLatitude` seçenekleri `angle`, `seventh` ve `half` değerleridir.

`civil-day` aynı güne sığan bir tahmin arar. Mutlak enlem en az 48° ise aynı boylamda 45° yönüne yarım derecelik adımlarla ilerler. Sabit süreleri gece yarısında başa sarmaz. [Tam algoritma ve sınırlar](methods.md#polar-regions).

Bildirimlerde `utcMinute`, `dayOffset` ve `estimated` değerlerini kontrol edin. Saat değişiminde aynı yerel dakika iki kez oluşabilir. `calculateOvernightEvents` gerçek gün batımını ve ertesi güne sarkan vakitleri korumayı dener.

`calculateCheckedOvernightEvents(options, previousRamadanNight)` istenen tarihte biten geceyi kontrol eder. İkinci argüman önceki akşamı, `options.ramadanNight` istenen akşamı belirtir. Yalnızca erken hatırlatma çakışırsa imsak sabaha taşınır ve `imsakAtFajr` doğru olur. Aynı anda iki bildirim kurmayın. Yatsı ile sabah çakışırsa `local_prayer_night_collision`, gündüz sırası geçersizse `local_prayer_unresolved` hatası oluşur.

## Deneysel Diyanet modeli

[Ülke koduna göre kullanım](diyanet.tr.md) · [Kurallar ve kaynaklar](rules.tr.md) · [Mevsimsel hesap ayrıntıları](seasonal-model.tr.md)

Resmî vakit gerektiğinde Diyanet’in yayımladığı takvimi kullanın.
