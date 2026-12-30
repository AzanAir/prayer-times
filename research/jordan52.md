# Amman'da şubat ve mart takvimlerinin iki yıl arasında kontrolü

[Bakanlığın 2025 çizelgesinden](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=116) 17–26 Şubat'ın ilk, Amman'ı içeren bölge satırlarını dizin metninden okuduk. Üç eski kaydın 18 hücresi de aynı. Yedi yeni günle birlikte 17 Şubat – 6 Mart aralığındaki 18 günün tamamını [2026 çizelgesinin](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=53) aynı ay ve günleriyle karşılaştırdık. Bu karşılaştırmada hiçbir hesaplanan saat girdi olmadı.

| Olay | 2026 dizini eksi 2025 dizini |
|---|---:|
| 17, 20, 21, 24, 26 ve 27 Şubat akşam | −10 dk |
| 28 Şubat akşam | −11 dk |
| 22 Şubat akşam | +10 dk |
| 18 Şubat akşam | −2 dk |
| 28 Şubat ve 3 Mart güneş | +50 dk |

İmsak, öğle, ikindi ve yatsı için 72 karşılaştırmanın tamamında iki yıl arasındaki fark en fazla bir dakika. Doğuşta 16/18, akşamda 9/18 aynı sınırda. İki farklı doğuş tarihindeki tam 50 dakika fark ve ters yöndeki 22 Şubat akşam farkı basım veya metne aktarma sırasında bir rakamın değişmiş olabileceğini düşündürüyor. Bunun hangi aşamada gerçekleştiğini belirleyemedik.

Yedi yeni günde Amman denemesi 42 vaktin 41'inde ±1 dakika içinde. 22 Şubat 2025 akşamı dizindeki saatten 10 dakika sonra. Bu günü de koruduk. [Önceki 177 günün](jordan48.md) üzerine bu yedi günü eklediğimizde doğuş ±3 dakikada 180/184, akşam 174/184 olur. Eski puanları değiştirmedik.

[Ürdün İftâ Dairesinin](https://www.aliftaa.jo/) mayıstaki tarihli sonuçları gibi bu dokuz vakti doğrudan doğrulayacak bir kayıt bulamadık. [Amman Arap Üniversitesi'nin 2026 Ramazan duyurusu](https://www.aau.edu.jo/ar/node/9791) önceki incelemede altı tarihi kapsıyordu. 17 Şubat bunun dışında kalıyor. Takvimlere sabit dakika eklemek veya standart hesaplamayı değiştirmek için yeterli kanıt yok.

Özel arşivle `node research/jordan52.mjs` [yıllar arası karşılaştırmayı](../site/calendar/review/jordan52.json) üretir. `node --test test/jordan52.test.mjs` iki yıllık karşılaştırmanın önceki istisnalarla tutarlılığını denetler.
