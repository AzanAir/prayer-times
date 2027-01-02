# Doha’da bağımsız kış kontrolü

[Katar Takvim Evinin Arapça aylık yayınlarında](https://www.qatarch.com/dar-releases) inceleme sırasında erişebildiğimiz en yeni ay 1448 Cemaziyelahir’di. [Diğer arşiv adresi](https://mail.qatarch.com/dar-releases) de aynı ayda bitiyordu. 10–31 Aralık 2026 için sürekliliği sağlayacak Recep 1448 sayfalarını doğrulayamadık. [2025–26 karşılaştırması](qatar50.md) 730 günün 708’ini kapsamaya devam ediyor.

[1446 Cemaziyelahir takvimi](https://www.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%20wall%201446%20H.pdf#page=3) başka bir yılın aynı mevsimi için veri sağlıyor. 2–31 Aralık 2024 tarihlerini PDF’nin 3–61 arasındaki tek numaralı sayfalarında arama dizininden okuduk. Her günün miladi tarihi, haftanın günü, hicri gün sırası ve altı ana saat kontrol edildi. Yatsı her gün akşamdan 90 dakika sonra. [10 Aralık](https://www.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%20wall%201446%20H.pdf#page=19) ile [31 Aralık](https://www.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%20wall%201446%20H.pdf#page=61) arasındaki 22 gün bu 30 günün alt kümesidir.

NPZJS noktasında (25,251557° K, 51,564826° D, Asia/Qatar) standart hesap, manuel `doha-evening` ve [2025–26 katalog kuralını](local47.md) karşılaştırdık. Son kuralda hesaplanan gün batımını tam dakikaya yukarı yuvarlayıp iki dakika ekledik. Bu kuralı 2024 için yalnızca araştırma amacıyla uyguladık. Kütüphane 2024’te standart hesabı koruyor.

| Dönem ve hesap | İmsak ±1 | Güneş ±1 | Öğle ±1 | İkindi ±1 | Akşam ±1 | Yatsı ±1 |
|---|---:|---:|---:|---:|---:|---:|
| 2–31 Aralık 2024 · standart | 24 | 30 | 30 | 30 | 6 | 6 |
| 2–31 Aralık 2024 · sabit +3 | 24 | 30 | 30 | 30 | 24 | 24 |
| 2–31 Aralık 2024 · yukarı yuvarlama +2 | 24 | 30 | 30 | 30 | 30 | 30 |
| 10–31 Aralık 2024 · standart | 17 | 22 | 22 | 22 | 6 | 6 |
| 10–31 Aralık 2024 · sabit +3 | 17 | 22 | 22 | 22 | 16 | 16 |
| 10–31 Aralık 2024 · yukarı yuvarlama +2 | 17 | 22 | 22 | 22 | 22 | 22 |

Üç hesapta da altı vakit 30 gün boyunca ±2 ve ±3 içinde kaldı. Yukarı yuvarlama standarda göre hiçbir mutlak farkı büyütmedi. Akşamda dokuz, yatsıda dokuz birebir eşleşme sağladı. Bu tarihlerin hiçbiri 2026 için doğrudan kanıt sayılmaz. Yeni bir yılın tüm tarihlerine otomatik geçiş önermiyoruz.

[Sayım ve imzalar](../site/calendar/review/doha61.json) ham takvim saatlerini içermez. `node research/doha61.mjs` standart girdiden tarih ve boşlukla ayrılmış altı basılı saati içeren JSON dizisini okur. Saatleri ilk sütunda imsak olacak şekilde yerel 12 saatlik basılı biçimde tutun. `node --test test/doha61.test.mjs` özel arşiv gerektirmeden toplamları, tarihlere göre mevcut davranışı ve hesaplama imzasını denetler.
