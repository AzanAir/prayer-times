# Moskova · 2020 ve 2021 yıllarının tamamı

Bölge müftülüğünün [2021](https://www.dummo.ru/files/praytime2021.pdf#page=1) ve [2020](https://www.dummo.ru/files/praytime2020.pdf#page=1) takvimleri sıfır kilometre noktasını, standart ikindiyi, yaz dışında 16° imsak ve 15° yatsıyı bildiriyor. 2021’de yaz aralığı 27 Nisan–16 Ağustos, 2020’de 26 Nisan–17 Ağustos. 2020 açıklaması yazın doğuştan iki saat önce ve batıştan iki saat sonra ölçütlerini veriyor. 2021’de öğle, ikindi ve akşamı 3–5 dakika geç kılma tavsiyesini basılı saatlere eklemedik. 2020’deki sahur tavsiyesini de imsak yerine kullanmadık.

## İlk tahmin ve aktarım

İki yıl için ilk tahminleri 2021 günlük satırlarını çıkarmadan önce kaydettik. İlkbahar dizilerini yaz boyunca sürdürmek 2021’de 35 imsak ve 30 yatsıyı üç dakikanın dışına taşıdı. [Temmuz tablosunda](https://www.dummo.ru/files/praytime2021.pdf#page=8) doğuş ve batışa bağlı iki saatlik aralıklar görülüyor. Önceki 30 Ramazan tarihinde kullanılan imsak ve yatsı kuralları aynı kaldı.

Haziranın 21’inden itibaren iki saatlik aralıkları esas aldık. 26 Temmuz’dan sonra imsak için o tarihteki doğuştan iki saat öncesine günde bir dakika ekledik. Nokta hesabındaki imsak daha geçse onu aldık. 1 Ağustos’tan itibaren yatsıyı nokta hesabına bıraktık. Bunlar tarihsel modelin geçişleri. Kurumun uyguladığı algoritmayı göstermez. 2020 günlük satırlarını okumadan önce bu sürümü de kaydettik. Önceki Ramazan örneği ve 2020 kapak açıklaması biliniyordu.

| Yıl | Gün | İmsak ±1 | Güneş ±1 | Öğle ±1 | İkindi ±1 | Akşam ±1 | Yatsı ±1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2021 | 365 | 362 | 365 | 287 | 364 | 365 | 365 |
| 2020 | 366 | 363 | 366 | 287 | 366 | 366 | 365 |

Yakın saatleri koruyan seçenekte 4.386 saatin tamamı iki dakika içinde. 60 ortak Ramazan gününde 360 vakit önceki kayıtlarla aynı. Kalan 671 günde 318 mutlak hata küçüldü, hiçbiri büyümedi. [2022](moscow135.md) ve [2023–26](moscow134.md) yıllarının kuralları bu iki yıla uygulanmadı. Rusya genelinin 2021 imsak puanı değişmedi.

Özel arşivde ilk ve düzeltilen tahminler research/moscow136-plan.mjs ile üretilir. PDF aktarımı için pdfplumber ile research/moscow136.py ve research/moscow136-transfer.py kullanılır. Derlemeden sonra node ile research/moscow136.mjs [özetleri](../site/calendar/review/moscow136.json) oluşturur. research/moscow136-sweep.mjs önceki derlemeyle tüm tarih ve ikindi seçeneklerini karşılaştırır. Arşivsiz kontrol için `node --test test/moscow136.test.mjs test/moscow77.test.mjs` çalıştırılır.
