# Moskova, Mayıs 2023 ve 2024

DUM RF'nin [2023](https://t.me/DUM_RF/1304) ve [2024](https://t.me/DUM_RF/2800) afişleri aynı şehre ait. İki bağımsız okuma 2023'te 186 hücrede eşleşti. 2024 için [önceki incelemedeki](moscow53.md) düzeltilmiş kayıt kullanıldı. Tekrar okunan günler örnekleme ikinci kez eklenmedi.

| 62 gün, 372 vakit | Tam | ±1 dk | ±3 dk |
|---|---:|---:|---:|
| Standart Rusya hesabı | 29 | 69 | 92 |
| İlk tahmin | 67 | 322 | 352 |
| Düzeltilen deneme | 70 | 347 | 372 |
| Bir dakikaya kadar farkta standart saati koruyan deneme | 73 | 345 | 372 |

İlk tahminde yatsı için yılın 116. gününü kullandık. ±3 dakikada 2023'te 20, 2024'te 22 akşam eşleşti. İki ayı da gördükten sonra 118. günü seçtik. 1 Ocak birinci gün olduğundan bu tarih 2023'te 28 Nisan, 2024'te 27 Nisan. O tarihteki 15° akşam geçişini her gün bir dakika geciktirip hesaplanan akşamdan 115 dakika sonrasıyla karşılaştırıyoruz. Geç olanı alıyoruz.

İmsakta yılın 107. gününün 18° hesabına gece süresinin %30'u kadar üst sınır uyguluyoruz. Her gün bir dakika erkene çekilen bu saat ile denemedeki güneş doğuşundan 115 dakika öncesinin erken olanını alıyoruz. İkindi standart hesapta kalıyor.

`retain-close` seçeneğinde 372 vaktin hiçbirinde mutlak hata artmadı. En büyük hata iki dakika. Bu sonuç yalnızca incelenen iki mayıs ayına ait. Sonradan seçilen kuralın başka yıllarda geçerli olduğunu veya kurumun aynı formülü kullandığını göstermiyor. Genel Rusya hesabı ve 2021 karşılaştırması değişmedi.

Özel arşiv bulunan ortamda derlemeden sonra `node research/moscow110.mjs` ile ilk tahmin dosyaları ve iki okuma karşılaştırılabilir. [Vakit bazında sayımlar ve dosya özetleri](../site/calendar/review/moscow110.json) herkese açık testlerde kullanılabilir. `node --test test/moscow110.test.mjs test/moscow-summer.test.mjs` ile tarih sınırlarını ve çıktıları denetleyin.
