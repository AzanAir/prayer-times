# Doha’da 1447 baskısına geçiş ve öğle saati

[Katar Takvim Evinin 25 Haziran 2025 sayfası](https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20Dhul%20Hijja%201446%20H.pdf#page=59) öğleyi 11.36, [26 Haziran sayfası](https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=5) 11.38 gösteriyor. İki basılı sayfada Miladi ve Hicri tarihi, haftanın gününü ve öğle başlığını kontrol ettik. [Kurum notu](https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=3) doğu kıyısında Doha saatlerini ortak referans gösteriyor. Öğleye eklenen pay hakkında açık bir kural bulamadık.

[Önceki 708 günlük arşivi](qatar50.md) yeniden kullandık. Tekrarlanan günlerin altı saati de aynıydı. Her tarihi bir kez saydık. [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile NPZJS noktasında (25,251557° K, 51,564826° D) Güneş merkezinin yerel meridyenden geçişini hesapladık. Basılı saat eksi yuvarlanmamış geçişin ortalaması aşağıda saniye cinsinden gösteriliyor.

| Takvim dönemi | Gün | Ortalama fark | Katalog birebir | Deneme birebir | Katalog ±1 | Deneme ±1 |
|---|---:|---:|---:|---:|---:|---:|
| 1 Ocak–25 Haziran 2025 · 1446 | 176 | +8,79 | 150 | 150 | 176 | 176 |
| 26 Haziran 2025–15 Haziran 2026 · 1447 | 355 | +66,99 | 0 | 310 | 310 | 355 |
| [16 Haziran](https://mail.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20moharram%201448_organized.pdf)–[9 Aralık 2026](https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%201448.pdf) · 1448 | 177 | +65,29 | 0 | 156 | 156 | 177 |

## Karar

İlk 176 güne dokunmadan 26 Haziran 2025’ten itibaren bir dakika eklemek 466 yeni birebir eşleşme sağlıyor. Kalan 66 vakitte fark iki dakikadan bire iniyor. Her iki durumda da ±3 sonucu 708/708. İkindiye bir dakika eklemek 1447’de iki birebir eşleşmeyi değiştirirdi. İkindiye ve diğer dört vakte dokunmadık.

Aynı seriden hareketle tarih ve pay seçildi. [25 Şubat](https://www.gulf-times.com/pdf/2026/02/25/main-20260225-1.pdf?ts=003352#page=1) ve [17 Mart 2026](https://www.gulf-times.com/pdf/2026/03/17/main-20260317-1.pdf?ts=005032#page=1) günlerinde Gulf Times öğleyi kurumdan bir dakika erken yayımladı. [Gazetedeki](qatar73.md) iki birebir eşleşme yeni seçimde bir dakika değişiyor. Bu nedenle yalnızca `calculateDohaTimetableTrial` içinde açık seçim sağladık. Genel yöntem, mevcut profiller, katalog kimliği ve otomatik seçim aynı kaldı.

10 Aralık 2026 ve sonrası için yeni basılı seri bulunamadı. [Günlük sayfadaki](https://www.qatarch.com/cal) görüntülenen tarih ile altı saatin aynı güne ait olduğunu doğrulayamadık. Bu saatleri kullanmadık. Bu kural gelecekteki takvimlere veya Katar’daki diğer konumlara uygulanmıyor.

## Tekrar

Özel arşiv ve derlenmiş paketle önce `python3 research/doha79.py /path/to/de421.bsp`, sonra `node research/doha79.mjs` çalıştırılır. [Özet](../site/calendar/review/doha79.json) altı vakit için birebir ve ±1, ±2, ±3 sayılarını içerir. [Test](../test/doha79.test.mjs) özel arşiv olmadan iki ikindi kuralını, tarih sınırlarını ve 708 günün tahminlerini denetler.
