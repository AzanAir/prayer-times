# Amman · Yakın tarihlerle 21 farkın denetimi

[Bakanlık dizinindeki 254 tam gün ve 20 ek doğuşu](amman141.md) tek tek sınadık. Bu çalışma, [2025](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf) ve [2026](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf) takvimlerinden okunan değerlerin kendi içindeki tutarlılığını inceliyor. Üretim hesabı hiçbir geçmiş günün vaktine ihtiyaç duymuyor.

Her hedef tarih için o günü dışarıda bıraktık. Aynı vakte ait en az yedi kayıt aradık. Her tarih çiftinde dakika değişimini gün farkına böldük. Bu eğimlerin medyanıyla her kaydı hedef güne taşıdık ve bulunan saatlerin medyanını aldık. Kütüphane tahmini, gazete ve bilinen uyuşmazlıklar bu işlemde kullanılmadı. Eşik yuvarlamadan önce üç dakika. Yöntemi uyuşmazlıkları gördükten sonra seçtiğimiz için sonuç bağımsız bir doğrulama değildir.

| Öncesi ve sonrası | Sınanan | Üç dakikayı aşan | Deneme farkıyla ortak |
|---|---:|---:|---:|
| 7 gün | 1.504 | 23 | 21 |
| 10 gün | 1.534 | 21 | 21 |
| 14 gün | 1.544 | 21 | 21 |
| 21 gün | 1.544 | 22 | 21 |

Yedi günlük aralık 22 ve 23 Şubat 2026 akşamını, 21 günlük aralık 22 Ocak 2026 imsak vaktini de işaretledi. Bu üç kayıtta iki noktalı hesap dizinle üç dakika içinde uyuşuyor. Tek başına sıra dışı bir farkın kayıt hatası sayılmamasının bir nedeni bu.

14 günlük aralıkta bir imsak, yedi doğuş, bir öğle, iki ikindi ve on akşam ayrıştı. 1 Ocak 2026 için yalnız daha sonraki 14 gün vardı. İki noktalı denemenin bu 21 vakitte yerel eğilimden en büyük mutlak farkı 1,4 dakika. [Al-Ghad’ın 3 Mart 2025 doğuşu](amman68.md) 3,6 dakika erken. Gazetedeki diğer 20 değer üç dakika içinde. Gazete şeritlerinde şehir adı görünmüyor. Baskı doğrulanmadan dizinde değişiklik yapmadık. Doğuş sonucu 267/274 olarak kaldı.

[Satır bazında farklar ve kaynaklar](../site/calendar/review/amman142.json) dakika cinsinden kaydedildi. Özel arşivle node research/amman142.mjs ve arşivsiz node --test test/amman142.test.mjs çalışır.
