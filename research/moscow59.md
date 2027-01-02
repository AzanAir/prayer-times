# Moskova · yakın sonuçlar korunduğunda

[Önceki dört dönem](years47.md) için aynı 790 tarihi ve standart ikindiyi kullandık. Her vakit için Rusya nokta hesabı ile Moskova’nın tarihsel tahminini karşılaştırdık. İki tahmin arasında en fazla bir dakika varsa nokta saati kalıyor. Daha büyük farkta tarihsel tahmin kullanılıyor. Hesap sırasında yayımlanan vakitler girdi olarak kullanılmıyor. Hatırlatma, seçilen imsak vaktinden on dakika önce.

| Kaynak | Gün | İmsak ±3, önce | İmsak ±3, yeni | Altı vakit ±1, yeni | Altı vakit ±3, yeni |
|---|---:|---:|---:|---:|---:|
| [Moskova Katedral Camisi 2020](https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020) | 30 | 10 | 30 | 169/180 | 180/180 |
| [DUM RF 2021](https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf) | 30 | 14 | 30 | 168/180 | 180/180 |
| [Bölge müftülüğü 2025](https://www.dummo.ru/files/praytime2025.pdf) | 365 | 0 | 365 | 2.190/2.190 | 2.190/2.190 |
| [DUM RF 2026](https://new.dumrf.ru/vremia-molitv) | 365 | 0 | 365 | 2.190/2.190 | 2.190/2.190 |

Nokta hesabına göre 3.186 mutlak fark azaldı, 1.554 aynı kaldı. Artan fark yok. İlk tarihsel tahmin tek başına 4.740 vaktin tamamını bir dakika içine getirirken nokta hesabının 129 birebir eşleşmesini değiştirmişti. Yeni seçenekte 129 eşleşmenin tamamı korunuyor. Karşılığında 23 vakit iki dakika uzaklıkta kalıyor. Bunların 22’si öğle, biri imsak. Toplam birebir sayısı nokta hesabında 1.110, ilk tarihsel hesapta 3.696, yeni seçenekte 3.651.

## Aktarım sınırları

[2022 tarihli 32 günlük çizelgede](https://t.me/DUM_RF/128) yalnızca eski ilkbahar imsak ve yatsı kurallarını kontrol ettik. Yakın saatler korununca bir dakika içinde kalan imsak sayısı 24’ten 32’ye çıktı, yatsı 26’da kaldı. Bu kaynak [önceki deneyde](moscow54.md) de incelendi. Tarihleri yeniden saymadık. Bu iki vakit diğer dört vaktin 2022’deki davranışını doğrulamıyor.

[2024 ile 2025 arasındaki geçiş](moscow58.md) aynı takdir kuralının diğer yıllara taşınamayacağını gösteriyor. Ayrıca 31 Aralık 2026 için tarihsel hesap 06.39, 1 Ocak 2027 için genel hesap 06.54 imsak veriyor. Gece yarısında otomatik geçiş yapmak yapay bir sıçrama yaratır. Bu nedenle yöntem, konum ve tarih sınırlı kullanıcı seçimi olarak kaldı. İlk Rusya örneklemi ve kataloğun otomatik davranışı korunuyor. Bu kontrol, kurumun hesap algoritmasını kanıtlamıyor.

[Sonuçlar](../site/calendar/review/moscow59.json) birebir, ±1, ±2 ve ±3 dakika sırasındadır. Derlemeden sonra özel arşivle `node research/moscow59.mjs`, yalnızca tahmin ve arayüz kontrolleri için `node --test test/moscow59.test.mjs` çalıştırılır.
