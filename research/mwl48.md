# MWL kaynakları ve yerel takvimler

[MWL Fıkıh Meclisi kararları, 9. oturum, 6. karar](https://d1.islamhouse.com/data/ar/ih_books/single_010/ar_qrarat_elmogama3_alfiqhy.pdf#page=217) ve [Arapça karar metni](https://astronomycenter.net/latitude.html?l=ar) imsak için 18°, yatsı için 17° esasını açıklıyor. [Birliğin namaz vakitleri sayfası](https://www.themwl.org/ar/jdwl-awqat-alslat) doğrudan [Minhaj portalına](https://portal.themwl.org/ar/applications) bağlanıyor. [Minhaj açıklaması](https://www.themwl.org/ar/alasylt-alshayt-n-ttbyq-mnhaj) konumun kullanımını açıklıyor. Bu kaynaklardan portalın her yerde aynı formülü kullandığı çıkarılamıyor.

## 30 Aralık 2026 günü Minhaj

Tarayıcıya her noktanın koordinatını ve saat dilimini verdik. Arapça ekrandaki yer, tarih, sabah ve akşam işaretleriyle altı vakti kontrol ettik. Madrid, Berlin, Cape Town, Kahire'deki Nasr City, Londra'da üç nokta ve Mekke için sekiz geçerli kayıt elde ettik. Kuala Lumpur denemesinde konum hatası ve Mekke etiketi görüldüğü için kayıt geçersiz. Londra'daki üç nokta aynı kentte. Bu çalışma tek günlük bir kontrol.

[Sonuçlarda](../site/calendar/review/mwl48.json) sıra imsak, güneş, öğle, ikindi, akşam ve yatsı. Farklar dakika olarak kütüphane eksi portal.

| Tolerans | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| ±1 | 7/8 | 8/8 | 8/8 | 8/8 | 8/8 | 7/8 |
| ±3 | 8/8 | 8/8 | 8/8 | 8/8 | 8/8 | 7/8 |

Mekke'de MWL hesabı imsakta 2 dakika geç, yatsıda 16 dakika erken. Portalın akşam ve yatsı arasında gösterdiği süre 90 dakika. Aynı noktada Ümmü'l-Kurâ ile altı vakit de birebir örtüştü. Bu gözlem otomatik yöntem seçim kuralını kanıtlamıyor. Mekke'yi tabloda tuttuk.

### Londra'da aynı noktada iki yayın

[Darussalam](https://www.darussalamcentre.org/prayer-times?month=12&year=2026) için UB2 5NS posta kodu merkezini (51.497428, −0.399292) ve cemaat saatleri yerine vakit başlangıçlarını kullandık. [MWL Londra ofisi](https://www.mwllo.org.uk/prayer-times-2/) için 51.519439, −0.13607 noktasını kontrol ettik. [Aralık ayı incelemesinde](calendar-audit.md) iki yerel yayının 31 günü örtüşüyor.

| Fark (dakika) | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Southall, MWL hesabı − Minhaj | 0 | 0 | −1 | 0 | 0 | 0 |
| Southall, Minhaj − Darussalam | −22 | +4 | −3 | +1 | −2 | +18 |
| Londra ofisi, MWL hesabı − Minhaj | 0 | 0 | −1 | 0 | 0 | 0 |
| Londra ofisi, Minhaj − Darussalam | −24 | +3 | −4 | 0 | −3 | +17 |

Konum değişikliği sabah ve yatsı farkını açıklamıyor. Yerel takvimin hangi ek kuralla üretildiği belirsiz. Bu nedenle genel MWL hesabını yerel saatlere uydurmadık.

## Madrid'de 122 günlük ayrı kontrol

[Madrid İslam Kültür Merkezi tarihçesi](https://centro-islamico.com/sobre-nosotros/) merkezin arazisiyle MWL arasındaki bağı açıklıyor. [Merkezin vakit sayfasında](https://centro-islamico.com/horario-de-oracion/) kesin hesaplama noktası ve MWL formülü doğrulanamadı. Bu yüzden aşağıdaki yerel sonuçları MWL başarı oranına eklemiyoruz.

2026 yılı [Mart](https://centro-islamico.com/Doc/Horario/2026/Marzo-2026.pdf), [Haziran](https://centro-islamico.com/Doc/Horario/2026/Junio-2026.pdf), [Eylül](https://centro-islamico.com/Doc/Horario/2026/Septiembre-2026.pdf) ve [Aralık](https://centro-islamico.com/Doc/Horario/2026/Diciembre-2026.pdf) takvimlerini STK4J noktasında Europe/Madrid saat dilimiyle karşılaştırdık. Tarih ve haftanın gününü doğruladık. 22 ve 31 Mart öğle hücrelerindeki noktayı saat ayıracı olarak okuduk.

| Tolerans | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Birebir | 86 | 2 | 0 | 0 | 0 | 0 |
| ±1 | 122 | 101 | 52 | 52 | 0 | 64 |
| ±2 | 122 | 122 | 122 | 122 | 61 | 122 |
| ±3 | 122 | 122 | 122 | 122 | 119 | 122 |

Akşam uyumu ±3 dakikada %97,54. Hesap 8, 11 ve 14 Eylül'de dört dakika erken. 30 Aralık'ta Minhaj eksi merkez sırasıyla 0, +2, 0, −1, −2, −1 dakika. Tek günün çapraz kontrolü diğer tarihlerdeki farkın nedenini belirlemeye yetmiyor.

Özel arşiv, kardeş konum kataloğu ve PyMuPDF mevcutsa `node research/mwl48.mjs` özeti yeniden üretir. `node --test test/mwl48.test.mjs` ham takvim gerektirmeden özet ve Madrid hesaplarının aylık imzalarını kontrol eder. Birden çok yıl ve mevsimde doğrudan Minhaj kayıtları olmadan %99 hedefine ulaşıldığını söyleyemeyiz.
