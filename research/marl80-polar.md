# Diyanet 2027 · Marl-Hamm benzeri sekiz geçiş

[750 konumun yıllık taramasında](../site/calendar/review/world62-3.json) doğrulanmış yerel saatleri kullandık. Hem imsak hem yatsı 365 günde 362 eşleşmenin altında kalırken diğer dört vakti 365 gün boyunca ±3 dakika içinde olan sekiz konum var. Bu seçim ortak saat kaymalarını ayırıyor. İki eksik akşam serisinin [tamamlayıcı kayıtları](world62.md) incelendiğinde ikisinde de yatsı 365/365. Yeni takvim alınmadı.

## Birbirine 22 cm uzaklıktaki iki model noktası

[Modelde](../src/turkey.ts) ilk kez 18° imsak oluşmayan tarihe D diyelim. Her katalog boylamında D ve D−1 günleri için `missingModelDawn` sonucunun değiştiği enlemi 48°–62° kuzey aralığında 40 kez ikiye bölerek bulduk. İki sınırdan katalog enlemine yakın olanı seçtik. Eşikten 0,000001° güneyde ve aynı miktarda kuzeyde birer yıl hesapladık. İki nokta arasındaki mesafe yaklaşık 22 cm. Tablodaki kilometre ise **katalogdan sınıra** uzaklık (derece başına 111,195 km).

Her sayı çifti ±3 dakika dışındaki imsak / yatsı adedidir. Son sütun, sınırın diğer tarafına geçildiğinde katalogda birebir eşleşen 730 imsak ve yatsı adayı arasından kaç eşleşmenin bozulduğunu gösterir. Dört gündüz vakti deneyde değiştirilmedi.

| Şehir ve kimlik | Katalog | Sınıra yön ve km | D değişimi | Katalog tarafı | Karşı taraf | Birebir kayıp |
|---|---:|---|---|---:|---:|---:|
| Bærum RME5N | 168 / 159 | Kuzey 6,685 | 23 → 22 Nisan | 170 / 164 | 0 / 0 | 25 |
| Ufa 3PTX2 | 142 / 133 | Kuzey 1,772 | 10 → 9 Mayıs | 144 / 136 | 0 / 0 | 8 |
| Marl-Hamm U3YA6 | 125 / 105 | Kuzey 1,986 | 23 → 22 Mayıs | 127 / 119 | 0 / 0 | 2 |
| Harkiv SXDBU | 95 / 89 | Kuzey 2,709 | 2 → 1 Haziran | 118 / 110 | 0 / 0 | 9 |
| Carrières-sous-Poissy CF9ZU | 70 / 21 | Güney 0,208 | 11 → 12 Haziran | 79 / 24 | 0 / 0 | 5 |
| Klyuchi 9QUML | 125 / 117 | Kuzey 0,471 | 24 → 23 Mayıs | 125 / 119 | 0 / 0 | 0 |
| Namir Z9DYF | 110 / 74 | Güney 0,019 | 9 → 10 Haziran | 110 / 74 | 0 / 0 | 0 |
| Bugt 2BJ64 | 40 / 9 | Kuzey 0,370 | 15 → 14 Haziran | 110 / 82 | 0 / 0 | 1 |

[Önceki taramadaki](world62.md) `moving-sun-first` seçeneği son üç şehirde katalog koordinatlarıyla bu farkları zaten kapatıyor. İlk beşinde ±3 dışındaki 1.107 vakit değişmiyor. Fransa ve Namir’de hesaplanan imsak erken, yatsı geç. Diğer altı şehirde yön ters. Her yerde bir önceki geceyi kullanmak iki grubu birlikte açıklamıyor.

**Karar** — Deney 18° eşiğindeki gün değişiminin yaz döneminin tamamını etkileyebildiğini gösteriyor. İki yakın noktanın sonuçları arasındaki sıçrama, kurumun tam olarak hangi koordinatı veya kuralı kullandığını göstermiyor. Özellikle Fransa’da karşı tarafta birebir eşleşme 486’dan 482’ye düşüyor. Toplam 50 eski birebir eşleşme bozuluyor. Başarıya göre seçilmiş bu sekiz şehre dayanarak konum veya hesap kuralı değiştirmiyoruz. Bağımsız yer adları ve kaynaklar için [Marl-Hamm](marl62.md), [Ufa](ufa63.md) ve [önceki geçiş incelemesine](last-dawn.md) bakılabilir.

Tekrar için [dünya taramasındaki](world62.mjs) arşiv, tarih ve saat dönüşümlerini kullanın. Her iki yapay enlemde `calculateDiyanetEstimate` çağrısına `diyanetProfile: "world"` ve `polar: "seasonal"` verin. Geçiş tercihini boş bırakın. Dakika farkını gece yarısını hesaba katarak en kısa yönde ölçün. Tablo için model eşiğini tam hassasiyetle kullanın. Yuvarlanmış kilometre değerleri eşiğin öteki tarafına geçirebilir.
