# Moskova’da eylül kuralının sonbahar kontrolü

DUM RF'nin Moskova ve çevresi için yayımladığı dört afişi iki ayrı ajan birbirinin metnini görmeden aktardı. Gün ve vakit sırasındaki 732 değer birebir aynıydı. Afişlere karşı puanlamadan önce eylül kuralının ve alternatif 15° yatsı hesabının 122 günlük tahminlerini kaydettik. [Betik](moscow76.mjs) bu tahminlerin, afiş dosyalarının ve iki okumanın kontrolünü içeriyor. Kaynak görüntüler ve saatler özel arşivde kalır.

| Kurum afişi | Standart ±1 | Deneme ±1 | Deneme birebir | Büyüyen fark |
|---|---:|---:|---:|---:|
| [Ekim 2023](https://t.me/DUM_RF/1849) | 62/186 | 186/186 | 129 | 0 |
| [Kasım 2023](https://t.me/DUM_RF/2018) | 60/180 | 180/180 | 98 | 0 |
| [Ekim 2024](https://t.me/DUM_RF/3278) | 62/186 | 186/186 | 113 | 0 |
| [Kasım 2024](https://t.me/DUM_RF/3356) | 60/180 | 180/180 | 103 | 0 |

İmsak, doğuş, öğle, ikindi, akşam ve yatsı sırasıyla 88, 85, 32, 112, 54 ve 72 kez birebir eşleşti. Her vakit 122/122 kez ±1 ve ±3 dakika içinde kaldı. Aynı noktadaki standart Rusya hesabına göre iyileşen dört sütun imsak, doğuş, öğle ve akşam. İkindi ve yatsıyı değiştirmedik. Standart ve Hanefî ikindi seçimlerinin korunduğunu kodda ayrı sınadık. Afiş puanları standart ikindiye ait.

Alternatif akşam deklinasyonu ile yatsıda 102 birebir eşleşme elde ettik. Ancak Ekim 2023’te bir doğru saat değişti. ±1 ve ±3 içinde kazanım yoktu. Bu nedenle eylül kuralını değiştirmeden yalnızca bu dört ayı Moskova denemesine ekledik. Kaynaklar şehir dışındaki noktaları veya aralık ayını doğrulamıyor. [Vakit bazlı sonuçlar](../site/calendar/review/moscow76.json).

## Bağımsız Güneş konumu hesabı

[Skyfield](https://rhodesmill.org/skyfield/almanac.html) ve [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile aynı konumda atmosfer düzeltmesi eklemeden Güneş merkezinin −18°, −50′ ve −15° geçişlerini, meridyen geçişini ve öğlen gölgesine bir boy eklenen ikindi anını hesapladık. Doğuştan beş dakika çıkardık, öğle ve akşama beşer dakika ekledik. Bunlar yerel denemenin payları. Bu sınama payların dinî gerekçesini veya DUM RF’nin kullandığı yöntemi belirlemez.

[Karşılaştırmada](moscow76-jpl.json) kütüphanenin yuvarlanmış saatleri ile bağımsız hesabın yuvarlanmamış sonuçları arasındaki en büyük mutlak fark 55,7 saniyenin altında kaldı. Öğle ve ikindi, dakikaya yuvarlandığında 122 günün her birinde aynıydı. Afiş ve astronomi karşılaştırmalarını ayrı tuttuk.

Özel arşivle tekrar için derlemeden sonra önce `python3 research/moscow76.py /path/to/de421.bsp`, ardından `node research/moscow76.mjs` çalıştırılır.
