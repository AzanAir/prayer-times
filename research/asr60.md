# Southall ikindisi · bir gölge mi, iki gölge mi?

[Darussalam’ın Aralık 2026 takvimindeki](https://www.darussalamcentre.org/prayer-times?month=12&year=2026) 31 ikindi başlangıcı, [East London Mosque’un](https://www.eastlondonmosque.org.uk/prayer-times) tek gölge sütunuyla birebir örtüşüyor. İki gölge hesabı aynı günlerin hiçbirinde üç dakikaya girmiyor. Bu bulgu çizelgedeki başlangıç saatine ait. Caminin mezhebi veya cemaatin hangi saatte namaz kıldığı hakkında sonuç çıkarmadık.

## Bağımsız güneş hesabı

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile UB2 5NS posta kodu merkezi (51,497428° K, 0,399292° B) ve [Charing Cross](https://londonsalahtimes.com/technical/) (51,5073° K, 0,12755° B) için meridyen geçişini ve güneş merkezinin bu andaki yüksekliğini bulduk. Basıncı sıfır aldık. Birim dik çubuğun öğle gölgesine bir veya iki birim ekledik. Öğleden sonra güneşin yüksekliği bu gölgeye karşılık gelen açıya indiğinde ikindi başlıyor. İki hesapta da aynı tarih, Europe/London saat dilimi ve en yakın dakikaya yuvarlama kullanıldı. Ölçülen saatlere göre hiçbir parametre ayarlanmadı.

| Aralık 2026, 31 gün | Birebir | ±1 | ±3 | Hesap eksi yayın, dakika |
|---|---:|---:|---:|---:|
| Posta kodu, bir gölge | 20 | 31 | 31 | 0…1 |
| Charing Cross, bir gölge | 7 | 31 | 31 | −1…0 |
| Posta kodu, iki gölge | 0 | 0 | 0 | 30…32 |
| Charing Cross, iki gölge | 0 | 0 | 0 | 28…31 |
| Kütüphane MWL, posta kodu | 20 | 31 | 31 | 0…1 |
| Kütüphane Londra denemesi | 8 | 31 | 31 | −1…0 |

Aralıktaki tek gölge geçişi posta kodu merkezinde 67,77–67,98 saniye daha geç. Bu fark ve dakika yuvarlaması iki noktanın birebir sayılarının ayrılmasını açıklıyor. İki nokta da bir dakikada aynı sonucu verdiğinden kaynağın gerçek koordinatlarını belirleyemiyoruz. Londra denemesi 20 birebir eşleşmeyi değiştiriyor ve sekiz yeni birebir eşleşme getiriyor.

## Diğer aylar

[2026 arşivinde](london51.md) 365 ayrı tarih var. Aralık ayını yeniden eklemedik. Southall’ın 351 ikindisi ELM tek gölge saatiyle aynı. Hiçbiri çift gölge sütunuyla aynı değil. Beş tarih çift gölgeye daha yakın olsa da bu tarihlerde dahi fark 51–96 dakika. Dolayısıyla bu beş farkı gölge seçimi açıklamıyor.

| 2026, 365 gün | Birebir | ±1 | ±3 |
|---|---:|---:|---:|
| PyEphem, posta kodu, tek gölge | 123 | 355 | 358 |
| PyEphem, Charing Cross, tek gölge | 201 | 354 | 357 |
| PyEphem, her iki konumda ayrı ayrı çift gölge | 0 | 0 | 0 |
| Kütüphane MWL, posta kodu | 111 | 355 | 358 |
| Kütüphane Londra denemesi | 207 | 354 | 357 |

İki kütüphane hesabının yuvarlanmış ikindileri 365 günün tamamında farklı. Londra denemesi 111 eski birebir eşleşmeyi değiştiriyor. [5 Ekim](https://www.darussalamcentre.org/prayer-times?month=10&year=2026) ikindisi üç dakika erkenden dört dakika erkene kayıyor. Tüm yıl için otomatik geçiş önermiyoruz.

## Yıllar arası kontrol

[ELM’nin açıklaması](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained?Title=prayer-times-and-calendar-explained) iki gölge seçeneğini ve iki dakikalık güvenlik payını veriyor. 2026 ELM tablosunda Charing Cross’un paysız geometrik hesabı her iki sütunda ayrı ayrı 365/365 günü bir dakika içinde karşılıyor. [2027 çizelgesinde](https://londonsalahtimes.com/downloads/) paysız sonuçlar 43/365 ve 44/365. Açıklanan iki dakika eklenince ikisi de 365/365 oluyor. 2027 payını 2026’ya uygulamadık.

[Southall’ın sorunlu 2027 aylarını](years47.md) ana örneğe katmadık. Ocak’ta 31 gün ikindi akşamdan sonra görünüyor. Ağustos’ta tek gölge yerel MWL ve Londra denemesi üç dakikada ayrı ayrı 6/31 ile sınırlı.

[Aylık karşılaştırmalar](../site/calendar/review/asr60.json) sırasıyla birebir, ±1, ±2 ve ±3 dakikayı gösterir. Özel arşiv ve derlenmiş kütüphaneyle `python3 research/asr60.py` ve `node research/asr60.mjs` çalıştırılır. Kaynak saatler olmadan `node --test test/asr60.test.mjs` kütüphane tahminlerini ve sayımları kontrol eder.
