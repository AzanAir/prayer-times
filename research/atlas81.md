# Fas’ta doğuş için ekim ayarının ocak sınaması

15 şehirde [rakım hesabını](morocco57.md) başlangıç kabul ettik. [1–7 Ekim 2026](https://www.habous.gov.ma/data/horaires-2026-10.js) GMT takviminden daha önce çıkarılan doğu ufku açılarını sabit tuttuk. Her şehir için aynı açıyı sonraki günlere taşıdık. Yalnızca doğuşu karşılaştırdık. Eğitim haftası her iki sonuç kümesinin dışında.

`calculateMoroccoCatalogTrial({location, date, model: "calibrated-sunrise"})` rakım hesabının verdiği dakikayla takvimden tahmin edilen **yuvarlanmamış** doğuş arasında 60 saniyeden fazla fark varsa tahminin yuvarlanmış saatini kullanır. Eşitlikte rakım hesabı korunur. Bu, mevcut takvim denemesindeki koruma kuralını rakım hesabına uygular. Hesap gününden önceki haftanın verisini istemez. Ekimin ilk haftasından çıkarılmış açı kütüphanede kayıtlıdır. Açı, arazinin ölçülmüş ufku değildir.

| Örneklem | Hesap | Birebir | ±1 | ±2 | ±3 | Rakıma göre kaybedilen birebir |
|---|---|---:|---:|---:|---:|---:|
| 8 Ekim–31 Aralık | Rakım | 344 | 853 | 1.211 | 1.275 | 0 |
| Aynı dönem | Her gün ekim açısı | 1.186 | 1.275 | 1.275 | 1.275 | 4 |
| Aynı dönem | 60 saniye koşullu | 872 | 1.275 | 1.275 | 1.275 | 0 |
| 1–9 Ocak | Rakım | 29 | 85 | 123 | 135 | 0 |
| Aynı dönem | Her gün ekim açısı | 123 | 135 | 135 | 135 | 1 |
| Aynı dönem | 60 saniye koşullu | 90 | 135 | 135 | 135 | 0 |

Koşulsuz geçiş beş birebir sonucu bozdu. Koşullu seçimde rakım hesabına göre hiçbir mutlak fark büyümedi. Bu koruma karşılaştırması yalnızca rakım modeli içindir. Standart koordinat, otomatik katalog ve eski takvim denemesi ayrı kaldı. [Kasım](https://www.habous.gov.ma/data/horaires-2026-11.js), [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) ve [ocak](https://www.habous.gov.ma/data/horaires-2027-01.js) tabloları önceden incelenmişti. Ocak günleri açının hesaplanmasına katılmadı, ancak yeni ve kör bir doğrulama olarak sunulmuyor. Puanlar 15 şehir içindir. Salé için ayrı tablo yok.

## Mevsim duyarlılığı

[Yılı belirtilmeyen aynalanmış arşive](morocco47.md) aynı açıları taşıdık. Rabat-Salé ortak satırını çıkardık. Güneş konumu için 2020’yi, kaynak ölçeği için sabit UTC+1’i kullandık. Kış, ilkbahar, yaz ve sonbaharda rakım hesabı sırasıyla 896/1.274, 963/1.288, 916/1.288 ve 966/1.274 doğuşu bir dakika içinde verdi. Koşullu seçimde toplam 5.124/5.124, birebir eşleşme 1.328’den 3.046’ya çıktı. Mutlak farkı büyüyen gün yok. Yıl ve yasal saat varsayımları yüzünden bu sayılar resmî puanı ve desteklenen tarihleri genişletmiyor.

Özel arşiv ve derlenmiş paketle `node research/atlas81.mjs` [şehir bazında özeti](../site/calendar/review/atlas81.json) üretir. `node research/atlas81-stress.mjs` mevsim kontrolünü ayrı çalıştırır. `node --test test/morocco-catalog.test.mjs` ham kaynaklara gerek duymadan tarayıcı ve paket hesaplarını sınar.
