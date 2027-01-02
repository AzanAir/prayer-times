# Moskova · kıştan ilkbahara ve 2024 yılının tamamı

DUM RF'nin [Şubat 2023](https://t.me/DUM_RF/943), [Mart 2023](https://t.me/DUM_RF/1036), [Şubat 2024](https://t.me/DUM_RF/2407) ve [Mart 2024](https://t.me/DUM_RF/2508) Moskova ve çevresi afişlerini iki kez bağımsız okuduk. 714 vakit iki aktarımda da aynıydı. [Ramazan incelemesindeki](moscow116.md) 23–31 Mart 2023 ve 11–31 Mart 2024 ile örtüşen 180 değerin tamamı da aynı. [Yeni karşılaştırma](../site/calendar/review/moscow127.json) yalnızca kalan 89 günü kapsıyor.

Yeni afişleri okumadan önce [önceki ilkbahar modeliyle](moscow110.md) tahminleri kaydettik. 629V5, Europe/Moscow ve standart ikindi korunuyor. Yeni formül veya dakika ayarı eklenmedi. Şubatta ve martta sabah için 18° ile gece süresinin %30’u sınırı ve yatsı için 15° kullanılıyor.

| Yeni tarihler | Standart ±3 | Yakın sonucu koru ±1 | Yakın sonucu koru ±3 |
|---|---:|---:|---:|
| İmsak | 0 | 89 | 89 |
| Güneş | 0 | 78 | 89 |
| Öğle | 0 | 71 | 89 |
| İkindi | 89 | 89 | 89 |
| Akşam | 0 | 89 | 89 |
| Yatsı | 89 | 89 | 89 |

Tüm satırlarda payda 89. 534 saatin 505’i bir dakika, tamamı iki dakika içinde. Yakın sonucu koruyan modda mutlak hata artmadı. Bu incelemede eksik kalan 22–30 Nisan 2023 daha sonra [yıllık çizelgeyle](moscow134.md) doğrulandı.

## 2024 · on iki aylık afişin birleşimi

Her ayın tarihlerini tek tek denetledik. Her takvim günü bir kez sayıldı. Yılın tamamı [aylık kaynak bağlantıları ve özetleriyle](../site/calendar/review/moscow127-year.json) kaydedildi. Bu yılın bazı ayları kural geliştirme sırasında görüldü. Yukarıdaki 2024 gözlemleri bu örneğin içindedir.

| Vakit | Rusya ±3 | Moskova retain-close ±1 | Moskova retain-close ±3 |
|---|---:|---:|---:|
| İmsak | 26 | 364 | 366 |
| Güneş | 0 | 366 | 366 |
| Öğle | 0 | 297 | 366 |
| İkindi | 366 | 366 | 366 |
| Akşam | 0 | 355 | 366 |
| Yatsı | 289 | 354 | 366 |

Aynı nokta ve tarihlerde 2.196 mutlak farkın hiçbiri büyümedi. Bu tablo 2021 Ramazan puanını değiştirmiyor ve başka bir Rusya şehrine aktarılamaz. 2020–27 taramasında 1.700 eski tarih iki mod ve iki ikindi seçeneğinde değişmedi. Yeni 89 günle 1.789 tarihe ulaşıldı. Kalan 1.133 gün açıkça kapsam dışı.

## Tekrarlama

Özel dizindeki ilk tahmin dosyaları saklanır. Yeni bir arşivde afişler okunmadan önce `node research/moscow127-plan.mjs` kullanılır. Derlemeden sonra `node research/moscow127.mjs`, `node research/moscow127-year.mjs` ve önceki derleme ile `node research/moscow127-sweep.mjs` çalıştırılır. Arşivsiz doğrulama için `node --test test/moscow127.test.mjs test/moscow77.test.mjs` yeterlidir.
