# Genel şafak ile standart ikindiyi aynı çizelgede sınamak

[Komite formunda](https://www.moonsighting.com/pray.php) 0 numaralı seçeneği ve iki ikindiyi birlikte yazdırmayı seçtik. [Londra 2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0) çizelgesinde Asr(S) ve Asr(H) ayrı sütunlardır. Genel şafak ve standart ikindi için farklı yayınlardan saat birleştirmeye gerek kalmadı. [2 numaralı çizelge](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) standart ikindiyi koruyor ve kızıl şafak kullanıyor. [Kurumun açıklaması](https://www.moonsighting.com/how-we.html) şafak tercihini ve öğle ile akşamdaki payları anlatıyor.

## Aynı gün ve noktada iki yayın

2026 ve 2028 Londra, 2027 Berlin, Tokyo, Cape Town, Toronto, Lima ve Auckland, 2030 Newcastle upon Tyne, Glasgow ve Helsinki. 4.016 günün tamamında iki yayının imsak, güneş, öğle, standart ikindi ve akşam saatleri birebir aynı. Yatsılar 3.566 kez ayrıldı ve 3.208 kez fark üç dakikanın üzerine çıktı. Londra 2026'da bu sayılar 282 ve 257. İki kurum çizelgesini doğrudan karşılaştırdığımız için bu sayılar kütüphanenin hata sayısı değildir.

Londra 2026'da kütüphanenin varsayılan yatsısı genel şafakta 365, kızıl şafakta 102 kez ±1 dakika içinde. İki çizelgeyi birbirinin yerine puanlamadık. Ana hedefin ilk karşılaştırması [ayrı duruyor](../site/calendar/review/goal-matrix.csv).

## 0 numaralı çizelgede doğru sütun seçildiğinde

Her hücre 4.016 gün içinde birebir / ±1 dakika / ±3 dakika sayısıdır. İlk iki satır Asr(S), sonuncu Asr(H) kullanır. Son iki satırda öğleye beş dakika ve akşama üç dakika eklenir. İkindi tercihini sabit tutarak aynı tercihteki paysız hesapla karşılaştırdık. İki pay hiçbir mutlak farkı büyütmedi.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Varsayılan | 3688/4016/4016 | 3779/4016/4016 | 0/0/0 | 3252/4016/4016 | 0/0/3886 | 3760/4016/4016 |
| general-standard | 3688/4016/4016 | 3779/4016/4016 | 3933/4016/4016 | 3252/4016/4016 | 3758/4016/4016 | 3760/4016/4016 |
| method-0 | 3688/4016/4016 | 3779/4016/4016 | 3933/4016/4016 | 3249/4016/4016 | 3758/4016/4016 | 3760/4016/4016 |

İki profil için basılı saatlere karşı her vakitte 4.014/4.016 gün ±1 dakika içinde. [Önceden doğrulanan Auckland saat geçişlerinde](../site/calendar/review/moonsighting-clocks.json) 3 Nisan ve 25 Eylül 2027 tarihlerinin farklarını yerel saatle karşılaştırdıktan sonra her vakitte 4.016/4.016. Ham sonuçlar ve düzeltmeler aynı paydada tutuldu. Bu tarihlerdeki gece yarısı UTC ofsetlerini ayrıca denetledik. Diğer yerlerde hiçbir saat farkı çıkarılmadı.

İleri yıllar sağlayıcının ürettiği projeksiyonlardır. Aynı tarihleri daha önce başka şafak seçenekleriyle inceledik. Bu sonuçların gösterdiği, mevcut ayarların belirli bir takvimle uyumudur. Uygulama varsayılanı veya manuel seçimler değiştirilmedi.

## Tekrarlama

Özel arşiv varsa derlemeden sonra `node research/moon65.mjs /private/tmp/azdeep` ile çift sütunlu ve kızıl şafaklı kaynakların imzalarını ve satırlarını kontrol edin. [Sonuç dosyası](../site/calendar/review/moon65.json) 22 kaynak bağlantısını, SHA-256 özetlerini, hesaplanan UTC dakikalarının özetini ve tolerans sayılarını içeriyor. `node --test test/moon65.test.mjs` ham veriler olmadan hesapları yeniden üretir ve özetleri denetler.
