# Moskova’da Haziran ve Temmuz 2022

[DUM RF’nin haziran](https://t.me/DUM_RF/313) ve [temmuz](https://t.me/DUM_RF/375) afişleri iki kez bağımsız okundu. İki aktarım 61 günün altı vaktinde de aynıydı. [2023–24 yaz deneyinin](moscow61.mjs) denklemlerini değiştirmedik. Tahminlerin özetini haziran afişini gördükten sonra ve temmuz afişini açmadan önce kaydettik. Karşılaştırma Moskova 629V5, Europe/Moscow ve standart ikindi içindir.

| Vakit | Nokta ±3 | Yerel birebir | Yerel ±1 | Yerel ±3 |
|---|---:|---:|---:|---:|
| İmsak | 10 | 5 | 58 | 61 |
| Güneş | 0 | 6 | 59 | 61 |
| Öğle | 0 | 11 | 55 | 61 |
| İkindi | 61 | 28 | 61 | 61 |
| Akşam | 0 | 11 | 59 | 61 |
| Yatsı | 2 | 10 | 59 | 61 |

Her satırda payda 61. Yerel denemede iki tahminin farkı en fazla bir dakika olduğunda nokta saati korunuyor. Toplam 29 birebir eşleşme korundu, hiçbir mutlak fark büyümedi. Bir dakikayı aşan 15 farkın tamamı iki dakika. Temmuzun son dört gününde imsak güneşten sabit 115 dakika geri saymaya devam etmiyor. 27 Temmuz’dan itibaren çizelgedeki imsak her gün bir dakika gecikiyor.

Bu bulgu 2022 yazındaki iki ayla sınırlı. [İlkbahar denemesi](moscow59.md) biter bitmez standart hesaba dönmek 23–24 Mayıs 2020’de 02.04’ten 02.08’e, 12–13 Mayıs 2021’de 02.22’den 02.17’ye geçiş yaratıyor. Bunlar iki hesap arasında geçiş simülasyonu. Ertesi günlerin resmî saatleri bilinmiyor. Katalog ve standart Rusya yöntemi değişmedi. Bu sonuçlar genel hedefe eklenmedi.

[Özet ve dosya özet değerleri](../site/calendar/review/moscow90.json) için özel arşivle derlemeden sonra `node research/moscow90.mjs` çalıştırılır. Arşivsiz tahmin ve sınır kontrolleri için `node --test test/moscow-summer.test.mjs test/moscow77.test.mjs` yeterlidir.
