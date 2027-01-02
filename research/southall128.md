# Londra 2026 · İki takvim için tek saat sınırı

[Southall](https://www.darussalamcentre.org/prayer-times?month=12&year=2026) ve [MWL Londra ofisi](https://www.mwllo.org.uk/prayer-times-2/) için [365 günlük karşılaştırmayı](london51.md) özel arşivden yeniden ürettik. Her tarihte iki yayına **aynı dakika** verildiğini varsayıyoruz. Konumlara ayrı vakit hesaplandığında bu sınır uygulanamaz.

Bir vakitte %99 için her takvimde en az 362 gün gerekir. Aradaki fark tam altı dakika ise orta dakika her iki takvimde de ±3 içindedir. Fark daha büyükse en az bir takvim o günü kaybeder. Böyle günlerin sayısı C ise düşük puan en fazla 365 − ⌈C/2⌉ olur. Ofiste en az H eşleşme korunacaksa Southall en fazla min(365, 730 − C − H) eşleşme alabilir. Bunlar erişim garantisi vermeyen üst sınırlardır.

| Vakit | C | Düşük puanın üst sınırı | Londra denemesinde ofis H | H korunursa Southall üst sınırı |
|---|---:|---:|---:|---:|
| İmsak | 12 | 359 | 364 | 354 |
| Güneş | 10 | 360 | 365 | 355 |
| Öğle | 5 | 362 | 365 | 360 |
| İkindi | 6 | 362 | 365 | 359 |
| Akşam | 12 | 359 | 365 | 353 |
| Yatsı | 12 | 359 | 365 | 353 |

[Ortak takvimin](https://londonsalahtimes.com/technical/) Southall’da kullanıldığını doğrulayamadık. Bu sonuç belirli bir yayının yanlış olduğunu göstermiyor. [Tekrarlanan günler](southall72.md) dahil tüm tarihler ve ana MWL puanı korundu.

`node research/southall128.mjs` yalnızca [yayımlanabilir farkları](../site/calendar/review/london51.json) kullanarak [±1, ±2 ve ±3 sınırlarını](../site/calendar/review/southall128.json) üretir. İki fark da aynı East London Mosque saatine göre ölçüldüğü için çıkarma sırasında bu üçüncü saat sadeleşir.
