# Moskova · 2023–26 ve yaz kuralının aktarımı

[Moskova bölge müftülüğünün 2023 takvimi](https://www.dummo.ru/files/praytime2023.pdf#page=1) Moskova için sıfır kilometre noktasını, 151 metre yüksekliği ve yaz dışında imsak için 18°, yatsı için 15° açılarını açıklıyor. Yaz dönemi 19 Nisan–26 Ağustos olarak belirtilmiş. Doğuş beş dakika önce, öğle ve akşam beş dakika sonra veriliyor. Açıklama, yaz günlerinde kullanılan formülün tamamını vermiyor. Katalog noktasını değiştirmedik.

## Dokuz yeni gün

On iki ayın başlığını, tarihlerini ve altı sütunu denetledik. [Nisan tablosu](https://www.dummo.ru/files/praytime2023.pdf#page=5) 22–30 Nisan boşluğunu kapattı. [2023 Ramazan kaydıyla](https://www.mihrab.ru/images/news/Ramadan_2023.jpeg) çakışan 30 günde 180 saat aynı. Bu günleri iki kez saymadık. Önceden belirlenmiş [ilkbahar modelini](moscow110.md) eşiklerini değiştirmeden uyguladık. Yakın saatleri koruyunca dokuz günde 38 sonuç iyileşti, 16 sonuç aynı uzaklıkta kaldı. 27 Nisan yatsısı üç dakika erken. Bu gün için özel bir düzeltme yapmadık.

## Yıllık sonuçlar

Yalnız isteğe bağlı Moskova hesabının retain-close seçeneği ve tek gölge ikindisi değerlendirildi. Her hücre ±1 dakika içindeki gün sayısını gösteriyor. ±3 dakikada 8.766 vaktin tamamı uyuyor. Nokta hesabına göre hiçbir mutlak fark büyümedi. Daha önce formülün geliştirildiği aylar da kapsandığı için sonuçlar geriye dönük.

| Yıl | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| [2023](../site/calendar/review/moscow134-year.json) | 365 | 362 | 353 | 364 | 364 | 344 | 356 |
| [2024](moscow127.md) | 366 | 364 | 366 | 297 | 366 | 355 | 354 |
| [2025](https://www.dummo.ru/files/praytime2025.pdf) | 365 | 365 | 365 | 365 | 365 | 365 | 365 |
| [2026](https://new.dumrf.ru/vremia-molitv) | 365 | 365 | 365 | 365 | 365 | 365 | 365 |

[Çapraz denemede](../site/calendar/review/moscow134.json) sabah ve akşam Güneş deklinasyonlarını seçme kuralıyla yatsıdaki gece payını ayrı değiştirdik. 2025 geometrisinde sabah gün başının, akşam iki gün başının ortalamasının deklinasyonu kullanılıyor. 2026 için sırasıyla ortalama ve ertesi gün başı kullanılıyor. 2025’te doğrusal değişen gece payı 2026’da üç günlük basamaklarla ilerliyor. 2026 geometrisiyle doğrusal payı kullanmak dört yatsıyı ±3 dışına çıkarıyor. Her iki kuralı da 2025’ten almak altı yatsıyı kaybettiriyor. 2024’e iki 2025 kuralını taşımak 106 imsak ve 44 yatsıyı sınır dışına çıkarıyor. İleriki yıllara otomatik aktarım yapılmadı.

## Tekrar üretim

Özel dizindeki 2023.pdf için pdfplumber ile research/moscow134.py, derleme sonrası node ile research/moscow134-year.mjs ve research/moscow134.mjs çalışır. Önceki derleme ile research/moscow134-sweep.mjs 2020–27 arasında iki ikindi kuralında eski 1.789 günü ve standart hesabı denetler. Dokuz gün eklendi, 1.124 gün kapsam dışında. Arşivsiz kontrol için `node --test test/moscow134.test.mjs test/moscow77.test.mjs` kullanılır.
