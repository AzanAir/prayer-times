# Doha’da 2025’in ilk 118 günü

[Katar Takvim Evinin arşivinden](https://mail.qatarch.com/dar-releases?page=3) 1446 yılı [Recep](https://mail.qatarch.com/public/uploads/orginal/documents/7%29%20Rajab%20Wall%201446%20H.pdf), [Şaban](https://mail.qatarch.com/public/uploads/orginal/documents/8%29%20Shaban%201446%20H.pdf), [Ramazan](https://mail.qatarch.com/public/uploads/orginal/documents/9%29%20Ramadan%201446%20arab.pdf) ve [Şevval](https://mail.qatarch.com/public/uploads/orginal/documents/10%29%20Shawwal%201446%20H.pdf) takvimlerini okuduk. 1 Ocak–28 Nisan 2025 aralığı [önceki 590 günü](qatar49.md) tamamlıyor. Tarih, haftanın günü, Hicri gün sırası ve altı ana saat kontrol edildi. Cuma ilk ezanı ile [30 Mart bayram namazı](https://mail.qatarch.com/public/uploads/orginal/documents/10%29%20Shawwal%201446%20H.pdf#page=3) dipnotlarını ölçüme almadık.

| NPZJS katalog hesabı | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Yeni 118 gün birebir | 45 | 65 | 96 | 104 | 48 | 48 |
| Yeni 118 gün ±1 | 118 | 118 | 118 | 118 | 118 | 118 |
| 708 gün birebir | 95 | 580 | 150 | 158 | 428 | 428 |
| 708 gün ±1 | 668 | 708 | 642 | 636 | 708 | 708 |
| 708 gün ±2 ve ±3 | 708 | 708 | 708 | 708 | 708 | 708 |

Doha için 1 Ocak 2025–9 Aralık 2026 arasında 708 ardışık günü doğruladık. Kuralın geliştirilmesinde kullanılan günler de bu toplamda yer alıyor. Yeni 118 günde standart hesapla karşılaştırıldığında hiçbir hata büyümedi. Akşam ve yatsı ±1 içinde standart hesapla 9/118, manuel üç dakika ile 109/118, yukarı yuvarlama ve iki dakika ile 118/118. Bu inceleme 10–31 Aralık 2026 veya 2027 için doğrudan doğrulama sağlamıyor.

## Ramazan’da sabit üç dakika

Aşağıdaki iki seri ana toplamın içinde. [2025 Ramazan takvimini](https://mail.qatarch.com/public/uploads/orginal/documents/9%29%20Ramadan%201446%20arab.pdf) ve [2026 imsakiyesini](https://www.qatarch.com/public/uploads/orginal/emsakia/emsakya.pdf) ayrı ayrı inceledik. Her tarihte basılı yatsı akşamdan 90 dakika sonra. Tablodaki sayılar her iki vakit için ayrı ayrı geçerli.

| Tarih | Katalog birebir | Sabit +3 birebir | +3 ile kazanılan | +3 ile kaybedilen |
|---|---:|---:|---:|---:|
| 1–29 Mart 2025 | 15/29 | 27/29 | 14 | 2 |
| 18 Şubat–19 Mart 2026 | 14/30 | 28/30 | 14 | 0 |

İki seçenek de 59 günün tamamında ±1 içinde. Sabit üç dakika [19 Mart](https://mail.qatarch.com/public/uploads/orginal/documents/9%29%20Ramadan%201446%20arab.pdf#page=39) ve [28 Mart 2025](https://mail.qatarch.com/public/uploads/orginal/documents/9%29%20Ramadan%201446%20arab.pdf#page=57) satırlarında bir dakika geç. Her iki satırı görsel olarak da kontrol ettik. Ramazan geçişine ilişkin resmî bir hesaplama kuralını doğrulayamadık. Mevcut seçimi koruduk.

[Özet](../site/calendar/review/qatar50.json) özel arşivle `node research/qatar50.mjs` kullanılarak yenilenir. `node --test test/qatar50.test.mjs` hesaplamaları ve sayımları çevrimdışı kontrol eder.
