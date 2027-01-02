# Amman doğuş denemesi · 2027

[Mawaqeetna](https://mawaqeetna.com/) Ürdün Bakanlığının yöntemini kullandığını belirtiyor. [Amman takvimindeki](https://mawaqeetna.com/assets/pdf/mawaqeet-alsalah-amman.pdf) 14 ayı, ilk iki ay ve 2027 takvim yılı olarak ayırdık. Bu yayın ikincil bir hesaplama kaynağı. Kurumun karar metni veya gözlem kaydı olarak değerlendirilmedi. 2027 satırları yayımlanmış tahminlerdir.

| Dönem | Şehir doğuşu ±3 | Marka −6 birebir | Marka −6 ±1 | PyEphem ile fiziksel Marka doğuşu ±1 |
|---|---:|---:|---:|---:|
| Kasım–Aralık 2026 | 0/61 | 46/61 | 61/61 | 61/61 |
| Ocak–Aralık 2027 | 0/365 | 264/365 | 365/365 | 365/365 |

[Önceki denemede](amman92.md) belirlenen altı dakika değiştirilmedi. PyEphem 4.2.1 ile basınç sıfır, Güneş merkezi −50′ ve Asia/Amman yerel günü kullanıldı. Hem D4TZU hem Marka için 426 tarih ayrı hesaplandı. Bu kontrolün kapsamı astronomik doğuş. Altı dakikanın kurumsal niteliğini kanıtlamıyor.

[Bakanlığın dinamik sayfasının](https://awqaf.gov.jo/ar/Pages/PrayerTime) arama dizininde 9–18 Aralık 2026 için on tam gün vardı. Öğleden sonraki saatler 24 saat biçimine çevrildi. İki yayının doğuşları dört kez birebir, on kez bir dakika içinde. Şehir seçimi görünmediğinden bunlar yalnızca yan kontrol. [Bakanlık karşılaştırmasındaki](amman113.md) yedi uyuşmazlık ve 256/263 sonucu korunuyor.

2027 için yalnızca açıkça seçilen `calculateAmmanTimetableTrial({date, mode:"sunrise-only"})` genişletildi. Standart ve Hanefî ikindilerinde diğer tüm saatler şehir hesabıyla aynı. İki noktalı denemenin diğer vakitlerini bu seçeneğe taşımadık. Örneğin 2027’de şehir hesabıyla 329 imsak birebir eşleşirken iki nokta hesabında 265 eşleşiyor. 2028 ve sonrasına kendiliğinden geçiş yok.

## Yeniden üretim

Özel yerel dizin `test-data/private/swarm/amman124` içinde kaynak PDF, on satırlık dizin aktarımı ve değişiklik öncesi derleme tutuluyor. `research/amman124.py` pdfplumber ile sayfa ayını, her günün numarasını, altı saatin sırasını ve dosya özetini denetler. `research/amman124-solar.py` astronomi kontrolünü üretir. Derlemeden sonra `node research/amman124.mjs` ve `node research/amman124-sweep.mjs` çalıştırılır. [Karşılaştırma](../site/calendar/review/amman124.json) ve [8.490 kimlikte dört mevsim kontrolü](../site/calendar/review/amman124-sweep.json) ham takvimleri içermez. Arşivsiz test için `node --test test/amman124.test.mjs test/amman92.test.mjs` kullanılır.
