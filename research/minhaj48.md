# Minhaj tarih seçimi ve Mekke kontrolü

30 Aralık 2026'da [MWL'nin yönlendirdiği](https://www.themwl.org/ar/jdwl-awqat-alslat) [Minhaj web ekranında](https://portal.themwl.org/ar/applications) Southall konumuyla görünen namaz vakti kontrollerini inceledik. Şehir değiştirme ve mevcut konumu kullanma düğmeleri var. Gün seçimi, aylık veya yıllık vakit indirme seçeneği göremedik. Ayrı hicri takvimde 15'e basınca [15 Aralık etkinlikleri](https://portal.themwl.org/ar/media-center/events/list/2026-12-15) açıldı. [Uygulama açıklaması](https://www.themwl.org/ar/alasylt-alshayt-n-ttbyq-mnhaj) konum desteğini belirtiyor. Mobil uygulamanın tüm seçeneklerini doğrulamadık. Southall veya Madrid için [önceki kontrole](mwl48.md) yeni bir Minhaj günü eklenmedi.

## Londra ve takdir

[MWL Fıkıh Meclisinin Aralık 2012 açıklaması](https://ar.themwl.org/index.php/node/48), 48°–66° kuşağında vakit işaretinin bulunmaması veya düzensizleşmesi durumunda oransal takdiri ele alıyor. İşaret varken güçlük yaşayan kişiler için cem ruhsatı ayrı bir konu. Metin, Aralık ayında Londra'da herkese uygulanacak sabit bir dakika düzeltmesi vermiyor.

Southall'da 2026 Mart, Haziran, Eylül ve Aralık boyunca yalnızca kütüphanenin MWL çıktısındaki `estimated` işaretini saydık. Haziranda 30 günün tamamında hem imsak hem yatsı takdir edildi. Diğer üç ayın 92 gününde her iki vakitte de sayı sıfırdı. Aralıktaki yerel takvim farkını kütüphanenin takdire geçişiyle açıklayamıyoruz. Bu sayılar Minhaj'ın yazın nasıl hesap yaptığını göstermiyor.

## Mekke'de aynı günün basılı takvimi

[21 Recep 1448 tarihli resmî basılı satırı](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=7) [Mekke incelemesindeki](umm45.md) kaynak üzerinden karşılaştırdık. 9TBAN koordinatları değişmedi. Değerler dakika olarak ilgili saat eksi basılı vakit.

| Kaynak veya hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Minhaj | −1 | +1 | −1 | 0 | 0 | 0 |
| MWL | +1 | +1 | −1 | 0 | 0 | −16 |
| Ümmü'l-Kurâ | −1 | +1 | −1 | 0 | 0 | 0 |

Portal ile basılı takvimde akşam ve yatsı arası 90 dakika. Mekke için otomatik yöntem değişimini belgeleyen bir MWL kararı doğrulayamadık. Tek günlük uyumdan geçiş kuralı çıkarmadık. Bu kontrol mevcut satırları tekrar kullandığından başarı oranlarına eklenmedi.

[Özet](../site/calendar/review/minhaj48.json) özel arşivle `node research/minhaj48.mjs` kullanılarak yenilenir. `node --test test/minhaj48.test.mjs` önceki sonuçlarla tutarlılığı ve dört aylık takdir sayımlarını çevrimdışı kontrol eder.
