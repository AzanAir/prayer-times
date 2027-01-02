# Pakistan · Davet-i İslami’nin tarihli öğle çizelgeleri

Davet-i İslami, [Karaçi sayfasında](https://www.dawateislami.net/prayer-times/world/pakistan/karachi-prayer-times/) öğlenin Güneş’in meridyeni geçmesiyle başladığını ve çizelgenin kendi vakit hesaplama kurallarına dayandığını açıklıyor. Aylık çizelgedeki **Zuhr** sütunu, Dahwa-e-Kubra ve ikindi sütunlarından ayrı. Her iki şehirdeki 31 saati günlük gösterimdeki tam tarihlerle ve saniyelerle eşleştirdik. Bunlar aynı çizelgenin iki gösterimi. Sayfalar dinamik, inceleme sırasında arama dizininde görünen tarihli kayıtlar 1–31 Aralık 2027’ye aitti. Bağlantılar ayı sabitlemiyor.

| Şehir | Hesap eksi kurum | En yakın dakika aynı | ±60 saniye | ±180 saniye |
|---|---:|---:|---:|---:|
| [Karaçi](https://www.dawateislami.net/prayer-times/world/pakistan/karachi-prayer-times/) · VSUY9 | −43…+12 sn | 20/31 | 31/31 | 31/31 |
| [Gujranwala](https://www.dawateislami.net/prayer-times/world/pakistan/gujranwala-prayer-times) · Z48SR | −47…+11 sn | 26/31 | 31/31 | 31/31 |

AzanAir’in dakika hassasiyetindeki öğle saatini saniyesi sıfır kabul ederek kurumun saniyeli saatiyle karşılaştırdık. Yalnızca birebir dakika karşılaştırmasında kurum saatini en yakın dakikaya yuvarladık. Hanefî ikindisini, mevcut Karaçi yöntemini, katalog noktalarını ve Pakistan yerel saatini (UTC+5) kullandık. Kurumun aynı koordinatları kullandığını doğrulayamadık. Erken görünen dakikalar namaza başlama tavsiyesi sayılmamalı.

62 konum-günde mutlak fark bir dakikanın altında kaldı. İki şehirde tek ayı kapsayan bu sonuç [Benûrî çizelgesindeki eksik öğle sütununu](zuhr48.md) doldurmuyor. Davet-i İslami’nin Benûrî ile aynı hesaplama standardını kullandığı belgelenmedi. Herhangi bir gecikme eklemedik.

[Çevrimdışı inceleme](karachi58.mjs) yerel tablo aktarımlarını dosya özetiyle doğrular. [Toplu sonuçlar](../site/calendar/review/karachi58.json) ile [regresyon testi](../test/karachi58.test.mjs) ham çizelgeleri yayımlamadan aynı hesapların tekrar sınanmasını sağlar.
