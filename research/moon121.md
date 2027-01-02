# Gece denetiminde hatırlatma ve çok kısa geceler

[120. turda](moon120.md) kalan 36 geçişi [tek tek](../site/calendar/review/moon121-sweep.json) inceledik. [Komitenin yedide bir açıklaması](https://www.moonsighting.com/how-we.html) bu gecelerde beşer dakika ayırma veya hatırlatmayı birleştirme yönünde bir karar içermiyor. Bu sınırlar AzanAir’in takdiridir. Bu kadar kısa bir aralıkta yerel dinî kuruma danışın.

## Denetimli çağrının kapsamı

Yalnız `calculateCheckedOvernightEvents` için geçerli. Verilen tarih sabah tarihidir. Akşamı görmek için önceki tarihte de aynı denetimli çağrıyı kullanın. Gündelik ve denetimsiz hesapların hatırlatmasını değiştirmedik. Buradaki düzeltme, uygulamaların bu çağrıyı kullandığını veya bildirimleri otomatik birleştirdiğini göstermez.

60° kuzeyin üzerinde açık Genel ve beyaz şafak profilleri, varsayılan yüksek enlem ve en yakın enlem ayarı gerekir. Önceki batışla doğuş gerçek, sonraki batış eksik ve sivil alacakaranlık sürekli olmalı. Yerel akşam, batıştan üç dakika sonra ve takdir yatsısı zaten doğuşa ulaşmış olmalı. Yuvarlanmış gecenin yedide biri beş dakikadan kısa bir değere yuvarlandığında yatsı için batıştan beş dakika sonrası, sabah için doğuştan beş dakika öncesi denenir.

| Motorun gece süresi | Gece | Karar |
|---|---:|---|
| 6–10 dakika | 8 | Beşer dakika ile sıra kurulamıyor. Gece sonundaki çağrı hata verir. |
| 11–14 dakika | 11 | Arada 1–4 dakika var. Hatırlatma sabahla birleşir. |
| 15–20 dakika | 16 | Arada 5–10 dakika var. Hatırlatma sabahla birleşir. |
| 31 dakika | 1 | Longyearbyen’de 18 Nisan 2028 sabahına kadar olan gece. İki vakit arası 21 dakika. Hatırlatma ayrı kalır. |

`imsakAtFajr` doğruysa aynı anda iki bildirim kurmayın. Yatsı ile sabahın bir dakika arayla sıralanabilmesi pratikte yeterli süre bulunduğunu göstermez. Gecenin başladığı güne tek başına bakmak da yeterli değildir. İki uç birlikte sığmazsa ertesi günün denetimi `local_prayer_night_collision` verir. Eski Genel denetiminde sekiz gecenin dördünde doğuş sonrası sabah kabul ediliyordu. Takdir ile fiziksel doğuşu karşılaştırırken ayrı sütunlarda verdiğimiz PyEphem sürelerini karar vermek için kullanmadık. Yuvarlamaya yakın sınırlarda iki motor farklı karar verebilir.

## 2025–29 taraması

29 konum × 1.826 gün için denetimli API çalıştırıldı. Genel profilde 63 ret 52’ye indi. Önceden reddedilen 15 güne sonuç geldi, dört gün için tam çizelge reddedildi. Beyazda 99 ret 72’ye indi. Her profilde 28 günün kendi içindeki sıra zaten çözülemiyordu, bu sayı değişmedi. Bunlar günlük hesapta görülen 738 gece çakışmasından farklı bir ölçümdür. İki API’nin paydalarını toplamadık. Genel profilin dört mevsim tarihinde 8.490 konumda çıktısı değişmedi.

Önceki yatsıyla sonraki sabahın ikisinin de mevcut olduğu değişen gecelerde PyEphem ufuklarına aynı payları uyguladık. Gällivare 1 Haziran 2026 yatsısında fark iki dakika. Diğer karşılaştırmalar bir dakika içinde. İki ikindi seçeneği ve dört şafak profiliyle 36 gece için hem önceki hem sonraki çağrıyı ayrıca kontrol ettik. Çözülemeyen günleri başarı saymadık.

## Takvimler

[70 yıllık takvimin adresleri ve tarihe göre sonuçlar](../site/calendar/review/moon121.json). Değişen ve iki hesapta da mevcut 44 saatten altısının basılı karşılığı yoktu. Ölçülebilen 38 farkın tümü azaldı. Yalnız yedisi üç dakika içine girdi. Eski denetimin reddettiği 17 günde yeni sonuç alındı. Bu günlerde basılı 56 vaktin 36’sı üç dakika içinde. Önceden dönen iki tam gün artık reddedildi. Kemi 19 Haziran 2026 ve Tornio 15 Haziran 2028 öğle saatleri 13.28 ve 13.29, günlük hesapta aynı kaldı.

Dört ek takvimi tahminler kaydedildikten sonra aldık. Rovaniemi, Narvik, Kirovsk ve Jokkmokk yatsı farkları sırasıyla 77→7, 75→9, 74→7 ve 153→6 dakika oldu. Bu dört yatsının hiçbiri hedefi geçmedi. Sonraki sabahlar için eksik kurum vakitlerini değerlendirmeye almadık.

## Tekrarlama

Özel dizindeki moon121/before önceki derlemeyi içerir. Yeni derleme ile `node research/moon121-plan.mjs` dört tahmini kaydetti. İstekler arasında en az 18 saniye beklendi. `node research/moon121-sweep.mjs` komutuna sırayla general-standard, white-standard ve world argümanları verilir. Sonra `node research/moon121-review.mjs` ve `node research/moon121.mjs` çalıştırılır. Kaynak arşivi olmadan `node --test test/moon121.test.mjs` her geceyi ve önceden kaydedilen yıllık tahminleri kontrol eder.
