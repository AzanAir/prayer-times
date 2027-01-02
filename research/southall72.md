# Southall 2026 · üç dakikayı aşan 63 farkın kaynağı

[İkindiyi yerel noktada koruyan denemede](southall71.md) 13 tarihte görülen 63 fark, yayımlanan başlangıç sütunlarına kadar izlenebiliyor. Sekiz tarihteki 43 fark başka bir günün altı başlangıcının aynen tekrarlandığı satırlarda. Mayıstaki 20 fark, 11 saat alanı aynı olan beş satırda. Verilerin hangi aşamada tekrarlandığı bilinmiyor. Genel MWL veya Londra hesabında değişiklik önermiyoruz.

## Satır ve tarih denetimi

Darussalam’ın [Mayıs](https://www.darussalamcentre.org/prayer-times?month=5&year=2026), [Haziran](https://www.darussalamcentre.org/prayer-times?month=6&year=2026), [Eylül](https://www.darussalamcentre.org/prayer-times?month=9&year=2026), [Ekim](https://www.darussalamcentre.org/prayer-times?month=10&year=2026) ve [Kasım](https://www.darussalamcentre.org/prayer-times?month=11&year=2026) sayfalarının dizinlenmiş tablolarını başlıklarıyla tekrar okuduk. 152 günün tarih, hafta günü ve 1.672 saat alanının tamamı [önceki arşivle](london51.md) aynı. Tekrarlar doğrudan kurumun tablolarında görünüyor. Bu kontrol, aynı yayının iki okumasını karşılaştırır.

[East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times) ve [MWL Londra ofisi](https://www.mwllo.org.uk/prayer-times-2/) 13 tarihin tamamında altı başlangıçta birebir uyuşuyor. İki kurum ortak takvimden yararlanıyor olabilir. Aşağıda eşleşen diğer gün, altı saatin de aynı olduğu 2026 Londra satırını gösteriyor. Cemaat saati karşılaştırma puanına girmedi.

| Tarih | ±3 dışındaki vakitler | Adet | Altı başlangıcın eşleştiği gün | Başlangıçtan önce görünen cemaat |
|---|---|---:|---|---|
| 22 Mayıs | İmsak, güneş, akşam, yatsı | 4 | Yok | — |
| 23 Mayıs | İmsak, güneş, akşam, yatsı | 4 | Yok | — |
| 24 Mayıs | İmsak, güneş, akşam, yatsı | 4 | Yok | — |
| 26 Mayıs | İmsak, güneş, akşam, yatsı | 4 | Yok | — |
| 29 Mayıs | İmsak, güneş, akşam, yatsı | 4 | Yok | — |
| 19 Eylül | Altısı | 6 | 7 Eylül | İkindi 5 dk |
| 5 Ekim | Güneş, akşam, yatsı | 3 | 3 Ekim | — |
| 10 Ekim | Güneş, ikindi, akşam, yatsı | 4 | 7 Ekim | — |
| 26 Ekim | Altısı | 6 | 7 Ekim | Sabah 9 dk |
| 6 Kasım | Altısı | 6 | 7 Ekim | Sabah 9 dk |
| 13 Kasım | Altısı | 6 | 7 Ekim | Sabah 9 dk, ikindi 76 dk |
| 28 Kasım | Altısı | 6 | 7 Ekim | Sabah 9 dk, ikindi 91 dk |
| 29 Kasım | Altısı | 6 | 7 Ekim | Sabah 9 dk, ikindi 91 dk |

3 Haziran ve 4 Ekim de [önceki incelemede](london60.md) tekrarlanan tarihler arasındaydı. Bu iki tarihte denemenin altı farkı da ±3 içinde kaldığından burada 15 yerine 13 tarih var.

## Hangi açıklamalar destekleniyor?

**Sabit tarih kayması veya saat dilimi.** Eşleşen diğer günler 2 ila 53 gün önce. Altı vakte tek bir dakika düzeltmesi ekleyerek hiçbir satırın tümünü ±3 içine getiremiyoruz. Örneğin 26 Ekim’de kurumun saatleri aynı günkü Londra saatlerinden 27 ila 100 dakika ileride. Bir saat çıkarıldığında hem erken hem geç vakitler kalıyor.

**Başlangıç ve cemaat saatlerinin farklı güncellenmesi.** 7 Ekim’in altı başlangıcı 29 Kasım’da da aynıyken üç cemaat alanı farklı. Altı tarihte dokuz cemaat başlangıcından önce görünüyor. Bu durum, yerel cemaat tercihlerinin tek başına farkları açıklamasını güçleştiriyor. Özellikle 5 ve 10 Ekim’deki küçük farklar için tekrarın kasıtlı olup olmadığı bilinmiyor.

**Mayıs için başka bir çizelge.** Aynı 11 saat birbirini izlemeyen beş günde görülüyor. 25 ve 27 Mayıs’ta altı başlangıç yeniden aynı günün Londra tablosuyla örtüşüyor. Beş satır için 365 Londra tarihi arasında en büyük mutlak farkı en aza indiren tarih 29 Temmuz. Bu tarihte bile en uzak vakit 39 dakika farklı. Diğer bir takvim kullanıldığını doğrulayan kurum açıklaması bulunamadı.

[Bağımsız güneş kontrolündeki](independent-solar.md) PyEphem 4.2.1 ayarlarıyla 51,497428° K ve 0,399292° B noktasında atmosfer basıncı ve yükseklik sıfır, güneş merkezi −50′, yerel saat Europe/London alındı. Bu beş tarihte hesaplanan batışlar sırasıyla 20.57, 20.58, 21.00, 21.02 ve 21.06. Yayımlanan sabit 20.52, bu hesaptan yaklaşık 5–14 dakika erken. Son üç tarihte o dakikada güneş merkezi hâlâ geometrik ufkun üzerinde. Saha ufku ve hava koşulları ölçülmedi.

Tarihleri, eşleşen diğer günlere taşımadık. [63 fark](../site/calendar/review/southall71.json) ve 365 günlük payda korundu. Özel arşivdeki beş aylık ikinci okumanın SHA-256 özeti `353ed1366bb8236ca1237a304234b920d3922913e1a86ce4b656563380dfeb4f`.
