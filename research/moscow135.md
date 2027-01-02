# Moskova · 2022 takviminin tamamı

[Moskova bölge müftülüğünün yıllık takvimi](https://www.dummo.ru/files/praytime2022.pdf#page=1) sıfır kilometre noktasını, tek gölge ikindisini, 27 Nisan–17 Ağustos dışında imsak için 16° ve yatsı için 15° açılarını veriyor. Doğuş beş dakika erken, öğle ve akşam beş dakika geç gösteriliyor. Yazın nasıl geçiş yapıldığı bu açıklamadan tam olarak çıkarılamıyor. Katalog koordinatını değiştirmedik.

İlkbahar kuralının tarih sınırını 1 Ocak–31 Mayıs olarak genişleterek 365 günlük retain-close tahminini aylık satırları çıkarmadan kaydettik. Sonuçları [kapak ve on iki aylık çizelgeye](https://www.dummo.ru/files/praytime2022.pdf) karşı test ettik. Gün numaraları, hafta günleri, sütun sırası ve altı saatin kronolojisi denetlendi.

## Afişlerle karşılaştırma

[Ramazan afişindeki](https://t.me/DUM_RF/128) iki ikindiyi iki okuyucu tekrar kontrol etti. İlk aktarımda 28 Nisan 16.31 yerine 16.32, 2 Mayıs 16.35 yerine 16.34 olmalıydı. Afiş aktarımını düzelttik ve [32 günlük karşılaştırmayı](moscow54.md) ve [ilkbahar tablosunu](moscow116.md) yeniledik. [Haziran ve temmuz](moscow90.md) ile [ağustos–aralık](moscow101.md) afişleri dahil ortak 246 günün 1.476 saati yıllık çizelgeyle aynı. Bu günleri ayrıca toplamadık.

## Sonuçlar

| Dönem | Gün | İmsak ±1 | Güneş ±1 | Öğle ±1 | İkindi ±1 | Akşam ±1 | Yatsı ±1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ocak–mart ve 3–31 Mayıs | 119 | 118 | 112 | 119 | 119 | 111 | 114 |
| Yılın tamamı | 365 | 361 | 354 | 359 | 365 | 355 | 352 |

Yeni 714 vaktin 406’sında mutlak fark azaldı ve 308’inde aynı kaldı. Yılın tamamında 2.190 saat iki dakika içinde. İsteğe bağlı deneme 1 Ocak 2022–31 Ocak 2027 aralığında kesintisiz kullanılabiliyor. Diğer Rusya şehirlerine uygulanmadı. 2021 ana puanı değişmedi.

Özel arşivle pdfplumber üzerinden research/moscow135.py ve derlemeden sonra node ile research/moscow135.mjs çalışır. [Toplu sonuçlar](../site/calendar/review/moscow135.json) tahminlerin ve PDF’nin SHA-256 değerlerini içeriyor. Önceki derleme ile research/moscow135-sweep.mjs 2020–27 arasında 1.798 eski tarihi, 119 ek tarihi ve 1.005 kapsam dışı tarihi denetler. Arşivsiz kontrol için `node --test test/moscow135.test.mjs test/moscow77.test.mjs` kullanılır.
