# Hamm (Marl) · 10200 kaydının kıble ve ufuk bilgileri

**24 Aralık 2026 tarihli Diyanet kaydı iki adayı ayırmıyor.** [Önceki çalışmadaki](marl62.md) U3YA6 kimliği ve koordinatı korundu. Bu incelemede Diyanet’e istek gönderilmedi. Karşılaştırma yerel HTML arşivlerini ve arama dizinini kullandı.

## Arşivde ne var?

| Diyanet kaydı | Kıble açısı | Kıble saati | Astronomik doğuş | Astronomik batış |
|---|---:|---:|---:|---:|
| [10200 Hamm (Marl)](https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times) | 127° | 08.33 | 08.37 | 16.24 |
| [11127 Hamm](https://namazvakitleri.diyanet.gov.tr/en-US/11127/hamm-prayer-times) | 127° | 08.34 | 08.34 | 16.22 |

İki HTML dosyasında da yayın tarihi 24 Aralık 2026. 10200 sayfasının şehir seçicisinde iki kimlik ayrı seçenekler. 11127, aşağıdaki ikinci aday olan Haltern am See sınırlarındaki Hamm ile aynı yer olarak ele alınmadı. 10200 için takvimdeki güneş ve akşam vakitleri 08.30 ve 16.31. Bunları astronomik doğuş ve batış satırlarıyla karıştırmadık. Sayfada enlem, boylam veya Kâbe uzaklığı bulunamadı. Yerel ilçe listesindeki 10200 satırı da yalnızca idari ad ve kimliklerden oluşuyor.

## İki farklı aday ne kadar ayırt edilebilir?

[SalatTimes arama dizini](https://www.salattimes.app/nordrhein-westfalen-hamm-marl-namaz-vakitleri) 127° ve yaklaşık 4.386 km bildiriyor. Mesafenin Diyanet’ten geldiği doğrulanamadı. [Mesafe hesabında](reference-distance.mjs) Kâbe için 21,4225° K ve 39,8262° D, küre için 6.371 km yarıçap kullanıldı. WGS84 sütunu aynı uç noktaları elipsoit üzerinde karşılaştırıyor.

| Nokta | Küresel açı | Küresel mesafe | WGS84 açısı | WGS84 mesafesi |
|---|---:|---:|---:|---:|
| [Marl-Hamm](https://www.geonames.org/11611460/) · 51,68363° K, 7,13107° D | 127,669° | 4.385,54 km | 127,552° | 4.384,59 km |
| [Hamm](https://www.geonames.org/2911239/hamm.html) · 51,72341° K, 7,17098° D | 127,757° | 4.386,07 km | 127,640° | 4.385,11 km |

İki küresel mesafe de en yakın kilometrede 4.386 km verir. İki açı da en yakın dereceye yuvarlanırsa 128°, kesir atılırsa 127° verir. Kurumun hangi yön veya yuvarlama kuralını kullandığı belgelenmedi. Yayımlanan tam dereceyi hassas bir doğrultu gibi kullanamayız.

## Aynı günün bağımsız güneş kontrolü

[JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ve Skyfield ile deniz seviyesinde Güneş merkezinin yerel azimutunun her noktanın küresel kıble açısına eşit olduğu anı 08.00–10.00 arasında ikiye bölme yöntemiyle aradık. Doğuş ve batışta merkez yüksekliği −50 yay dakikası alındı. Saatler Europe/Berlin, UTC+1.

| Nokta | Kıble azimutuna geçiş | Doğuş | Batış |
|---|---:|---:|---:|
| Marl-Hamm | 08:32:37 | 08:36:56 | 16:25:09 |
| Hamm | 08:32:55 | 08:36:59 | 16:24:47 |

Her iki geçiş 08.33’e, iki doğuş 08.37’ye, iki batış 16.25’e yuvarlanıyor. Batışlar arşivden bir dakika geç. 08.33’te Güneş merkezi iki noktada da geometrik ufkun yaklaşık 1,3° altında. Bu hesap yalnız yönü karşılaştırıyor, o saatte Güneş’in görülebileceğini göstermiyor. Kıble ve ufuk verileri tek başına iki noktadan birine geçişi desteklemiyor.

Yerel arşivde `backend/.local/location-review/` altındaki dosyaların SHA-256 değerleri aşağıda.

| Dosya | SHA-256 |
|---|---|
| `10200-page.html` | `e9c398bbb33a410546c83016c366a189ac31864a43c2dc79940d17106d7f8e22` |
| `11127-page.html` | `5318aa7c3494a55d791e7942b1bf658ca44f691e24b139f50eb973947b539b30` |
