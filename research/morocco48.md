# Fas’ta doğuş hesabının Ocak 2027 kontrolü

[Bakanlığın Ocak 2027 verisinin](https://www.habous.gov.ma/data/horaires-2027-01.js) incelenen kopyası yalnızca **1–9 Ocak** günlerini içeriyor. 190 şehrin her birinde dokuz satır var. Ekim–Aralık 2026 deneyinde belirlenen 15 katalog noktası, [SRTM yükseklikleri ve seçim kuralı](atlas46.md) değiştirilmeden sınandı. 135 doğuşun tamamı ±3 dakika içinde kaldı. Aynı kurumun yeni tarihleri önceki örneklemden ayrı tutuldu.

| Doğuş | Aynı dakika | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| Standart | 0 | 30 | 59 | 103 |
| Rakım denemesi | 29 | 85 | 123 | 135 |
| Eski eşleşme kaybı | 0 | 0 | 0 | 0 |

Bakanlık dosyasında saat ölçeği GMT olarak belirtildiği için hesaplanan UTC dakikasını doğrudan karşılaştırdık. Yalnızca güneş doğuşu için standart hesapla doğu yönündeki rakım hesabından erken olanı aldık. İmsak, öğle, ikindi ve yatsı 135/135, akşam 108/135 kez ±1 dakika içinde. Altı vakitte toplam 810/810 sonuç ±3 dakika içinde. Bu kontrol dokuz kış günüyle sınırlı. Başka mevsimlerde aynı performansı garanti etmiyor.

## Arapça çizelgelerle ikinci kontrol

[Bu dizindeki](https://aboussalih.blogspot.com/2025/06/1447.html) Khouribga PDF1 bağlantısının [dosyası](https://drive.google.com/file/d/1gnrUfDPtWZ-h5XkcAC6vd5KpLWo83A_j/view) başlıktaki eski aya karşın Recep 1448 takvimini içeriyordu. Belgedeki 11–31 Aralık 2026 ve 1–9 Ocak 2027 doğuşlarının tümü [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) ve [ocak](https://www.habous.gov.ma/data/horaires-2027-01.js) Bakanlık verisiyle birebir aynı. Bu 30 günü yeniden saymadık. Bu kontrol ocak ayının ilk dokuz gününün tarih sırasını da destekliyor.

[Ayrı bir Şevval 1447 çizelgesi](https://www.scribd.com/document/1016163760/KHOURIBGA-CHOUAL-1447) aynı şehir için 20 Mart – 17 Nisan 2026 günlerini ve 830 m yüksekliği veriyor. Belgedeki yükseklikle parametre ayarlamadık. JPJKX için 804 m olan SRTM değerini koruduk. İlk iki gün ve 22 Mart'taki saat değişimi dahil yerel saatleri Africa/Casablanca ile karşılaştırdık. Nisan başındaki satırda ay adı ve Şevval’in 13. günü yazıyor. Miladi günü 31 Mart ve 2 Nisan arasındaki sıra belirliyor.

| Khouribga, 29 gün | Aynı dakika | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| Standart | 0 | 0 | 0 | 10 |
| Rakım denemesi | 21 | 29 | 29 | 29 |

Şevval çizelgesini bir kullanıcı paylaşmış. Bakanlıktan geldiğini bağımsız doğrulayamadık. Bu sonuç resmî uyum oranının dışında kaldı. Deneyde önceden yayımlanan vakitler girdi olarak kullanılmadı. Yalnızca isteğe bağlı `elevation-sunrise` seçeneğinin bitişini 9 Ocak 2027’ye uzattık. Takvim tekrarı 31 Aralık 2026’da bitiyor.

## Tekrar çalıştırma

Yerel ham verilerle `node research/morocco48.mjs` komutu [şehir sayımlarını ve dosya özetlerini](../site/calendar/review/morocco48.json) üretir. Bakanlık ileride dosyayı tamamladığında özet değişeceği için aynı deney ilk dokuz günlük kopyayı gerektirir. `node --test test/morocco48.test.mjs` ham veri olmadan tahminlerin ve sayımların tutarlılığını kontrol eder.
