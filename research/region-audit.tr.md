# 22 yöntem için bölgesel takvim denetimi

0.5.0 araştırma sonuçları. [Vakit bazlı tablo](../site/calendar/summary.csv) · [Bölgesel pay ve paydalar](../site/calendar/review/regions.csv) · [Otoriteler ve gerekçeler](method-source-audit.tr.md) · [Takvim bağlantıları](calendar-sources.mjs) · [Tekrar çalıştırma](calendar-audit.md)

## Her vakitte önce ±3 dakika içinde %99

[22 yöntemin karşılaştırması](../site/research.html?lang=tr) · [Üç tolerans için sayılar](../site/calendar/review/tolerance.csv)

Her satırda aynı gözlemler kullanılır. 21 yöntem ve altı vakitten oluşan 126 çiftin üçünde veri eksik. Körfez için farklı kuralları izleyen Bahreyn’i ayrıca gösteriyoruz.

| Tolerans | En az %90 | En az %95 | En az %99 | Altı vakitte de %99 sağlayan yöntem |
|---|---:|---:|---:|---:|
| ±1 dk | 96 | 89 | 86 | 8 |
| ±2 dk | 109 | 104 | 96 | 9 |
| ±3 dk | 114 | 114 | 107 | 11 |

±3 dakikada 16 çift %99’un altında. ISNA Kingston sabahı 227/365’ten 352/365’e, sonra 365/365’e çıkıyor. WLY01 ve SGR01 şehir noktalarında ±3 dakika içinde altı vakit de 365/365. KTN01 ve KTN02’de kalan 203 yatsı farkını [açı ve nokta deneyinde](../site/calendar/review/kelantan-window.json) ayrı ölçtük. Şehirde yalnız 17° seçilirse KTN02’de 13 eski ±1 dakika eşleşmesi kayboluyor. Aday bölge noktası ve 17° birlikte iki bölgede de yatsıda ±1 dakikada tam uyum veriyor. Bu sonuç ana puana dahil edilmedi.

Diyanet’in otomatik Türkiye ve Almanya örneklemi ile dünya çalışması ayrıdır. İlk arşivde ±3 dakikada Asya %94,84–95,08, Okyanusya her vakitte %91,05, dünya %97,44–97,78 aralığındaydı.

### Yerel saate çevrilmiş referanslar · varsayılan görünüm

[Karar ve kaynaklar](../docs/regional-controls.md#reviewed-local-clock-score) · [Konum ve tarih aralıkları](../site/calendar/review/verified-clocks.json) · [Ham ve yerel saatli sayılar](../site/calendar/review/verified-clocks.csv)

17 dosyası yenilenen 2027 arşivinde toplam 273.587 konum-günü koruduk. [Ölgii](https://www.timeanddate.com/worldclock/%401515436) ile [Uvs](https://time.is/Ulaangom) için sekiz konumda 2.920 gün, [Mandorah](https://www.nsw.gov.au/about-nsw/daylight-saving) için 183, [Winnipeg](https://www.gov.mb.ca/timechange/index.html) için 127 ve [Havana](https://www.timeanddate.com/news/time/cuba-keeps-dst-until-nov-2027.html) için 293 günün referans saatini çevirdik. Aynı gün altı vakte de aynı dönüşüm uygulandı. Namir’deki alacakaranlık farkları dahil kalan sapmaların tamamı sayılıyor. Gagra ve Gali için ayrıca 730 günün basılı saatini yerel kullanıma çevirdik. Altay’da kaynaklar çeliştiği için ham fark kaldı. Bu 13 konumun hiçbirinde hesaplama motoru veya katalog değişmedi.

| Kapsam | ±1 dakika | ±3 dakika |
|---|---:|---:|
| Dünya | %98,95–99,60 | %99,36–99,74 |
| Asya | %98,65–99,25 | %99,23–99,59 |
| Okyanusya | %100 | %100 |
| Amerika | %99,95–100 | %99,99–100 |

[Gagra](https://time.is/Gagra) ve [Gali](https://time.is/Gali) için [konsolosluk bilgisi](https://www.kdmid.ru/docs/abkhazia/information-about-the-country/) UTC+3 kullanımını destekliyor. [Gürcistan’ın resmî saat açıklaması](https://airnav.ge/eaip/2025-10-02-000000/pdf/UG-GEN-2.1.pdf) UTC+4 veriyor. İki saat diliminde de aynı koordinatlarda aynı UTC dakikalarını hesapladık. [Gagra takvimi](https://namazvakitleri.diyanet.gov.tr/en-US/13546/gagra-prayer-times) 1.995, [Gali takvimi](https://namazvakitleri.diyanet.gov.tr/en-US/13553/gali-prayer-times) 2.075 vakitte birebir eşleşti. Kalan 310 vakit bir dakika farklı. Bu karşılaştırma basılı takvimi UTC+4 kabul ediyor. Yayıncının saat dilimi tercihini doğrudan doğrulamadık.

Aralıklar altı vaktin en düşük ve en yüksek oranlarıdır. Alttaki tablolar ham arşivleri gösteriyor. Ayrı 2026 Torcy kontrolünde mart sayfasındaki 186 vakti bir saat ileri taşıyınca ±3 dakikada sabah 362/365, diğer vakitler 365/365. Yerel cami takvimi ana örnekleme eklenmedi.

### 28 Aralık 2026 · Diyanet’in 2027 yıllık dosyaları

[Kaynaklar](../site/calendar/review/annual-clock-refresh.json) · [İki sürümün vakit bazında karşılaştırması](../site/calendar/review/annual-clock-refresh.csv) · [Tekrar çalıştırma](calendar-audit.md#annual-diyanet-exports-checked-on-28-december-2026)

750 konumun 273.587 şehir-gününü tekrar hesapladık. Saat farkı görülen 17 konumun tamamında Diyanet’in yıllık Excel dosyasını aldık. Diğer 733 konumda ilk arşiv korundu. Her tarihte aynı hesap iki referansla da karşılaştırıldı.

| Yenilenmiş örneklem | Her vakit için ±1 dk | Her vakit için ±3 dk |
|---|---:|---:|
| Asya | %94,68–95,15 | %95,25–95,49 |
| Okyanusya | %98,21 | %98,21 |
| Dünya | %97,44–98,04 | %97,84–98,18 |

Jargalant’ta 365 gün, Welshpool, Croydon, Alice Well ve Santa Teresa’da 183’er gün boyunca altı vakit değişti. Beş konumda altı vaktin her biri 365/365 ile ±1 dakikanın içinde. Dizin örnekleminde eksik olan Mandorah, Gali ve Tarhatay artık yıllık dosyayla kontrol edildi. Bağımsız PyEphem öğle denetiminde 11 Asya konumunda 4.015 gün ve Mandorah’ta 183 gün 59–61 dakika fark sürdü. Konum kimliklerini ve hesaplama kurallarını koruduk. Aşağıdaki ilk arşiv deneylerinin sayıları kendi örneklemlerine aittir.

### Saat farkından bağımsız süre kontrolü

[750 konumun süre tablosu](../site/calendar/review/annual-intervals.csv) ardışık beş vakit aralığını ve güneş doğuşundan akşama kadar geçen süreyi içerir. İki uçtaki ortak kayma birbirini götürür. Gece yarısını aşan saatler için 24 saat üzerinden en kısa farkı aldık. İki arşivde 1.641.522 süre karşılaştırması aynı sonucu verdi. Sürenin tutması saatin doğru olduğunu göstermez.

Okyanusya’da altı sürenin tamamı ±3 dakika içinde. Gerçek saatlerde ise vakit başına 10.037/10.220 uyum var. Mandorah’da 1 Ocak–3 Nisan ve 3 Ekim–31 Aralık arasında öğle farkı yaklaşık bir saat. [Northern Territory yaz saati uygulamıyor](https://www.nsw.gov.au/about-nsw/daylight-saving).

Asya’da ±3 dakikayı aşan imsak–güneş ve akşam–yatsı sürelerinin sayıları sırasıyla Klyuchi’de 125 ve 117, Namir’de 108 ve 75, Bugt’ta 41 ve 8, Aihui’de 37 ve 0, Höshööt’te 10 ve 0. Aynı gün iki sütunda da sayılabilir. [IANA](https://data.iana.org/time-zones/tzdb/zone1970.tab) Uvs için Asia/Hovd kullanıyor. Namir’de öğle farkı yıl boyunca yaklaşık bir saat. Ayrıca sabah süresi 26 Nisan–17 Ağustos, akşam süresi 1 Mayıs–14 Ağustos arasında ±1 dakika dışında kaldı. Süre farkı tek başına iki vakitten hangisinin farklı olduğunu açıklamaz.

### Koordinat hassasiyeti

[Deney ve kaynaklar](last-dawn.md#coordinate-precision-and-the-seasonal-boundary) · [Vakit başına sayılar](../site/calendar/review/coordinate-precision.csv)

750 konumda her denemede 1.641.522 vakti karşılaştırdık. En yakın yay saniyesine yuvarlama ±3 dakikada yalnız bir eşleşme kazandırdı ve 238 birebir eşleşmeyi değiştirdi. En yakın yay dakikasına yuvarlama 67 vakit kazandırdı, 699 vakit kaybettirdi. Namir’de bu ikinci adım sabah ve akşam sürelerini yıl boyunca üç dakika içine taşıdı. Altı vaktin tamamındaki yaklaşık bir saatlik fark sürdü. Klyuchi’de dört hassasiyet de ±3 dakikada yeni eşleşme sağlamadı.

Namir’de modelin son imsak günü 8 Haziran’dan 9 Haziran’a kaydı. [JPL ve PyEphem karşılaştırmasında](../site/calendar/review/precision-edges.json) her iki noktada da 9 Haziran’da −18° geçişi vardı. Beş Asya konumunun hiçbirinde fiziksel sınır günleri yuvarlamayla değişmedi. Deneme katalog veya hesaplama değişikliğini desteklemiyor.

### İlkbaharda modelin imsak bulamadığı ilk sabah

[Deneyin kapsamı](last-dawn.md#first-missing-spring-dawn--20252028) · [Güneş kontrolleri](../site/calendar/review/first-missing-solar.json) · [Takvim sonuçları](../site/calendar/review/first-missing.json)

2025–2028 arasında 223 konumda 892 ilk sabah ve ertesi günleri incelendi. JPL ve PyEphem ilk sabahların 88’inde −18° geçişi buldu. Kütüphanenin astronomi kontrolü 32 geçişte saat verdi. Bunların tamamı JPL’ye 30 saniyeden yakındı. Belirsizlik sınırındaki 56 geçişte saat vermedi. Ertesi günlerde geçiş bulunmadı. Bu deney, modelin geçiş bittikten sonra da saat verdiği durumları kapsamıyor.

Yalnız 2027 takvimleri için 750 konumu yeniden hesapladık. Bulunan 12 geçişi son imsak kabul etmek Höshööt’te ±1 dakika içinde 111 imsak ve 99 yatsı kazandırdı. Diğer konumlarda 1.278 imsak ve 1.233 yatsı kaybedildi. ±3 dakikada 12 imsak kazanıldı, 1.162 imsak ve 1.105 yatsı kaybedildi. Namir’de süreler düzelse de bir saat farkı sürdü. Klyuchi’de 24 Mayıs’ta geçiş yoktu.

Yalnız yıl boyu −16° yatsı geçişi olan ve modelde −18° sınırına en çok bir yay saniyesi kalan konumları seçince 2027’de Höshööt ve Namir kaldı. Aynı ölçüt diğer üç yılda hiçbir konum seçmedi. Sonuçları gördükten sonra seçilen bu ölçütü genellemek için yeterli kanıt yok. Varsayılan hesap değişmedi.

### Klyuchi’de referans gecesi

[Kaynaklar ve deney](last-dawn.md#klyuchi-and-the-reference-fraction) · [Yedi nokta](../site/calendar/review/klyuchi.json) · [Bağımsız geçişler](../site/calendar/review/klyuchi-solar.json) · [750 konum](../site/calendar/review/dawn-fraction.json)

24 Mayıs’ta geçiş olmaması, takvimin 23 Mayıs’ı esas aldığını kanıtlamıyor. GeoNames, Yandex ve 1KZ noktalarının üçünde de ±3 dakika dışında 125 imsak ve 117 yatsı kaldı. Diyanet’in 231° ve 4.315 km verilerini karşılayan dört varsayımsal noktada model hem 22 hem 23 Mayıs sonucunu verebiliyor. İki kuzey örneği ±1 dakikada 2.190 vaktin tamamına uydu ancak 64 ve 153 birebir eşleşmeyi değiştirdi. Yedi noktada da JPL ve PyEphem 23 Mayıs’ta −18° geçişi buldu. Katalog değişikliği için kanıt yok.

Koordinat ve geçiş günlerini koruyup yalnız gece oranında 22 Mayıs’ı kullanmak Klyuchi’de ±3 dakika dışındaki 242 vakti geri kazandırdı. Aynı kontrol 190 konumda uygulandığında dünya genelinde 37.825 eşleşme kaybedildi. Bunun yerine aynı tarihin fiziksel geçişini kullanmak Asya’da ±3 dakikada 51 imsak ve 53 yatsı kazandırdı, bu toleransta kayıp olmadı. Ancak ±1 dakikada 912 imsak ve 466 yatsı kaybedildi. Bu nedenle iki denemeyi de varsayılan yapmadık.

## ±1 dakika ile önceki karşılaştırma
[İnteraktif araştırma](../site/research.html?lang=tr) · [Vakit başına sayılar](../site/calendar/review/events.csv) · [Konum bazında ölçümler](../site/calendar/review/places.json)

Varsayılanların 132 yöntem-vakit çiftinden 86’sı hedefe ulaştı, 37’si altında kaldı. Üçünde ölçüm eksik, Körfez için altı Bahreyn ölçümü farklı kurallara ait. Altı vakitte birden eşiği karşılayan sekiz örneklem Diyanet (Türkiye + Almanya), Mısır, Ümmü’l-Kurâ, Kuveyt, Fransa, Dubai, Cezayir ve Kemenag. Diyanet dünya geneli ayrı raporlanır. Kaynağın türü ve örneklem süresi her satırda ayrıca değerlendirilmelidir.

| Seçimlik deneme | Bulgular |
|---|---|
| [Singapur](../site/calendar/review/iftar.json) | 2025–27 oruç günlerinde akşam +1 dk. 24 kazanım, sıfır tolerans kaybı. Geriye yalnız 4 ikindi kaldı. 2024 ayrı kontrolünde 2.196/2.196. |
| [Doha](../site/calendar/review/doha.json) | İlk üç ayda 540/540, 18 Nisan–16 Mayıs 2026 kontrolünde 174/174. Son ayın akşam ve yatsıları bir dakika geç. Resmî parametreler olarak kabul edilmedi. |
| [Malezya](../site/calendar/review/zones.json) | İki noktalı WLY01 ve SGR01 ile 26.254/26.280. Bu iki bölgeye Tanjung Rhu eklenince 2026’da 12 bölgenin her vaktinde 4.380/4.380. [Ayrı yıl kontrolü](../docs/regional-controls.md). |

[Sabah tarihi kontrolü](../site/calendar/review/dawn-date.json) ertesi UTC gününün geçişini kullanmanın Lizbon’da iki, Kingston’da 30 doğru sonucu bozduğunu gösterdi. Tarihi kaydırmadık. Diyanet için 19 noktada 5.601 konum-günde altı vaktin tamamı aynı yönde 59–61 dakika farklı. Bu bir tanı işaretidir. Katalog saat dilimlerini değiştirmedik.

## ISNA · Minneapolis ve Kingston

[Dar Omar Al-Farooq](https://daromaralfarooq.org/prayer-times/) kendi ezan saatleri varsa bunları, yoksa 15° hesabını gösteriyor. Aralık 2026 ve Ocak 2027’deki 62 günün tamamında hem AzanAir hem de merkezin kendi hesabı ezandan tam üç dakika önce imsak verdi. Merkez noktasında JPL’ye göre en büyük farkımız 29,03 saniye. Katalog noktasını kullanınca yalnız yedi sabahın farkı iki dakikaya indi. Şubat–Aralık 2027’deki 334 günü yazılım karşılaştırması olarak ayrı tuttuk.

Aralık verisinden çıkan imsakta +3 ve akşamda +1 dakikayı ocakta uygulayınca 186 vaktin tamamı ±1 içinde kaldı. [Masjidal](https://help.masjidal.com/knowledge-base/salah/) ayarlamaya izin veriyor ancak merkezin ayarı doğrulanamadı. Yalnız imsaka üç dakika eklemek Kingston’da 56, Ocean County’de 111 vakti ±3 dışına çıkardı. İki hesap da Kingston’ın 2026 takviminde ±1 dakikada 227/365, ±2 dakikada 352/365, ±3 dakikada 365/365 verdi. Birebir sayıları sırasıyla 110 ve 108. [Yöntem ve kaynaklar](calendar-audit.md#minneapolis-adhan-and-calculator-controls) · [Sonuçlar](../site/calendar/review/minneapolis.json)

## Kingston basılı takvim kontrolü

[32 aylık karşılaştırmada](../site/calendar/review/kingston-columns.json) her ayın ilk yedi günündeki doğuş ve akşam vakitleriyle gün seçimi yaptık. 9 Mart 2025 geçiş gününde tekrar eden iki saati de kullandık. Kalan 749 sabahta varsayılan hesabın 587 eşleşmesine karşılık bu denemede 749 eşleşme var. 241 tahmin 15° geçişine bir dakikadan daha uzak. 11 birebir eşleşme bir dakika kaydı. Bu geriye dönük sonuç genel ISNA puanına girmedi. [İki ayrı 2022 takviminin uyuşmazlığı ve kayıplar](../docs/regional-controls.md#kingston-overlapping-calendars-and-source-dates) ayrıca gösterildi.

## Son bağımsız kontroller

- [Koşullu üst sınırlar](../site/calendar/review/bounds.csv) hedef altındaki 35 çiftin 21’inde takvimle bağımsız hesap arasındaki iki dakikadan büyük farkları sayıyor. Kingston’da dokuz imsak iki koşulu birlikte sağlayamıyor. Diğer her gün uyumlu olsa bile 356/365 (%97,53). Kalan 14 çift için bu test tek başına karar veremez.
- [Yerel öğle denetiminde](../site/calendar/review/noon-control.json) arşivdeki basılı saatleri doğrudan okuduk. PyEphem 4.2.1 ve IANA 2026f ile yerel meridyen geçişine beş dakika ekledik. Asya’da 12 konum × 365 gün, Okyanusya’da beş konum × 183 gün için 59–61 dakika fark var. Bu kuralı ±1 dakika içinde koruyarak ulaşılabilecek üst sınırlar sırasıyla %95,08 ve %91,05. Winnipeg’de 127, Havana’da 293 günde de saat farkı var. [Beş alternatif](../site/calendar/review/solar-variants.json) yeni kayıplar üretti.
- [Altı vakit kontrolü](../site/calendar/review/clock-geometry.json) üç ülkedeki 49 konumda 10.290 konum-günü kapsıyor. Asya’da 1.930 ve Okyanusya’da 915 günde altı vaktin tamamı bağımsız yerel hesaptan aynı yönde 58–62 dakika ayrılıyor. Diğer gözlemlerin tümü başarılı sayılsa bile yerel hesaba ±1 dakika yakın kalındığında vakit başına üst sınır Asya’da %97,83, Okyanusya’da %91,05. Moğolistan yaz ayları yalnız bu bağımsız kontrolde dışarıda. Ham puanlar tam yılı kapsıyor.
- [Kingston](../docs/regional-controls.md#testing-a-repeated-row-in-kingston) için 2024’te altı, 2025’te on ve 2026’da on iki ayı kontrol ettik. Yalnız yazın bir önceki güne ait güneş verisini denemek 2025’te 304/304, diğer iki yılda 98/184 ve 195/365 verdi. Takvimdeki olası satır tekrarını uygulamaya taşımadık.
- [Malezya](../docs/regional-controls.md#malaysia) için 2025–26 tarihsel seçenek WLY01 ve SGR01’de 8.760/8.760. 2027 [dokuz ilçe denemesinde](../site/calendar/review/selangor-year.json) 19.705/19.710 vakit tuttu. Her ilçede her vakit en az 363/365. WLY01 ayrıca 2.190/2.190. Ocak Petaling örneğini iki kez saymadık.

## Hedef neyi ölçüyor?

Bir gözlem aynı yerel tarih, nokta, yöntem ve vakit için yayımlanmış bir başlangıç saatidir. Örneğin 365 × 6 = 2.190 gözlem varsa en az 2.169 tanesi birebir veya bir dakika erken/geç olmalı. ±1 dakika bu incelemede kullanılan çalışma toleransıdır. Yüzdeyi yuvarlamadan önce eşiği uygularız. Birebir eşleşmeler ve altı vaktin birlikte tuttuğu günler ayrı ölçülür. Bir ülkenin daha çok satır sağlaması toplamda ağırlığını artırır. Bu yüzden örneklem oranından test edilmeyen ülke, şehir, mevsim veya vakit için sonuç çıkaramayız.

Uygulamanın otomatik seçimi kurumsal onay sayılmaz. Diyanet’te Türkiye ve Almanya’yı ayrı inceledik. MWL genel varsayılan, Moonsighting yöntem seçimine bağlı. Dubai ilçesi ayrı, Körfez için Bahreyn’i bölge puanına katmadık. Veri yokluğunu başarı veya başarısızlık olarak puanlamadık. Ana sayfadaki dünya tablosu ve bölgesel alt küme farklı soruları yanıtlıyor.

## Yöntemlere göre sonuçlar

Mevcut yerel varsayılanlarla 9 örneklem toplamda %99 eşiğine ulaştı, 11 örneklem altında kaldı. İki yöntem tek bölgesel oranla değerlendirilemedi. Bu sayılar 9 ülkenin resmen doğrulandığı anlamına gelmez. Satırlardaki bağlantılarda kaynaklar, tarih aralığı, vakitler, sapmalar ve farklı seçenekler bulunur.

| Yöntem | ±1 dakika | Kanıt ve karar |
|---|---:|---|
| [Diyanet](../site/diyanet/index.html?lang=tr#calendar) | 107.064/107.310 | Türkiye 10 noktada 21.900/21.900, Almanya 39 noktada 85.164/85.410. Marl-Hamm’da nisan–ağustos döneminde 127 sabah ve 119 yatsı. Enlemi 0,02° değiştirerek farkı kapatmak koordinat düzeltmesi için gerekçe değil. [Yer kaydı](https://www.geonames.org/11611460/). Dünya arşivi 1.599.745/1.641.522. |
| [MWL](../site/methods/mwl.html?lang=tr#calendar) | 31/186 | Southall’da yalnızca ikindi tuttu. [Adres](https://api.postcodes.io/postcodes/ub25ns) ve şehir merkezinde sayı aynı. 129 ayrık aralık var. Cami takvimindeki tüm kararların yalnızca 18°/17° olduğu varsayılamaz. |
| [ISNA](../site/methods/isna.html?lang=tr#calendar) | 2.050/2.190 | Kingston’da [cami noktası](https://mapcarta.com/W656853729) ile ölçüldü. Şehir merkezinde 1.716/2.190. Şubat örneği 167/168 iken 12 aylık takvimde 138 sabah, iki yatsı sınırı aştı. [FCNA](https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/) görüşü ile caminin açı tercihi ayrı. [Ocean County](https://icocnj.org/prayer-times/calendar) ayrı sınandı. 365 sabahın tamamı tuttu. İkindi 349/365. Doğuş yayımlanmıyor. |
| [Mısır](../site/methods/egypt.html?lang=tr#calendar) | 228/228 | ESA’nın 27 ve 28 Aralık 2026 bültenleri. 19 şehir, tek mevsim. |
| [Ümmü’l-Kurâ](../site/methods/umm-al-qura.html?lang=tr#calendar) | 30/30 | Dört şehir, beş şehir-gün. Ramazan yok. AlAdhan’ın ayrıca 29 gece kullandığı 120 dakikayı açık seçenekle tekrar ürettik. |
| [Karaçi](../site/methods/karachi.html?lang=tr#calendar) | 1.825/1.825 | Banuri Town daimî çizelgesi. Hanefî ikindi, zeval hariç. Diğer üç otomatik ülke ve öğle ölçülmedi. |
| [Tahran](../site/methods/tehran.html?lang=tr#calendar) | 360/360 | Üç İran şehri, 30 gün, dört vakit. Hesaplayıcı üniversiteye atıf yapıyor. İkindi ve yatsı eksik. |
| [Körfez](../site/methods/gulf.html?lang=tr#calendar) | — | BAE’de [AlAdhan 8](https://aladhan.com/calculation-methods) yazılımı 2.189/2.190. [Bahreyn’in kuralları](https://scia.gov.bh/MediaCenter/pressRelease/4Aug2021.aspx) farklı, 113/174 bölge puanı değil. BAE kurum eşleşmesi açık. |
| [Kuveyt](../site/methods/kuwait.html?lang=tr#calendar) | 180/180 | 1444 Ramazan ana çizelgesi. İlçe ekleri sınanmadı. |
| [Katar](../site/methods/qatar.html?lang=tr#calendar) | 337/540 | Üç ay. Öğle ve ikindi +1, akşam ve yatsı +3 ile 2026’da 360/360, ayrı 2025 yazında 174/180. Sonradan sabahı da −1 kaydırmak 540/540 veriyor. Aynı örnek üzerinde ayarlandığından genel kural olarak kullanılmadı. |
| [Singapur](../site/methods/singapore.html?lang=tr#calendar) | 5.676/6.570 | [MUIS](https://www.muis.gov.sg/resources/islamic-calendar/) 2025–27. Adhan JS kuralı seçimlik olarak 6.542/6.570. 1.067/1.095 günün altısı da tuttu. 866 kazanım, sıfır kayıp. |
| [Fransa](../site/methods/france.html?lang=tr#calendar) | 558/558 | UOIF 12°/12° belirten yazılım, üç şehir. Roissy camisi 34/186, yöntemi doğrulanamadı. Bu iki kontrolü birleştirmedik. |
| [Rusya](../site/methods/russia.html?lang=tr#calendar) | 133/180 | Moskova DUM RF. Yarım gece 134, yedide bir 108. 17 gün iki alacakaranlıkta gece sınırı var. Öğle farkları bununla açıklanamaz. |
| [Moonsighting](moonsighting.md) | — | Yöntem 2 için Londra 2.190/2.190, Sidney yerel 2.190/2.190 (ham 2.178/2.190). 21 kutup noktası 37.258/40.193. 118 konum-gününü içeren incelemede sıralama ve yerel geçişleri koruma koşuluyla en az 449 uyuşmazlık, üst sınır %98,88. Varsayılan korunuyor. |
| [Dubai](../site/methods/dubai.html?lang=tr#calendar) | 180/180 | Aynı 30 gün doğuş payını seçmek için de kullanıldı. Başka mevsime genellenemez. |
| [JAKIM](../site/methods/jakim.html?lang=tr#calendar) | 20.708/26.280 | 12 şehir noktası. [JAKIM’in yıllık takvimleri](../site/calendar/review/jakim-direct.json) arşivle birebir aynı. Bölge denemesi farklıdır. Aday noktalar ve yalnızca iki Kelantan bölgesinde 17° yatsı ile 26.280/26.280. JUPEM yıllığındaki noktaları ayrıca sınadık. [29 bölgenin](../site/calendar/review/malaysia-catalog.json) 27’sinde altı vaktin her biri 365/365. KDH02 ve KDH05’te 51 fark var. [Aylık Kedah denemesi](../site/calendar/review/kedah.json) takvimden veri gerektiriyor. |
| [Tunus](../site/methods/tunisia.html?lang=tr#calendar) | 250/268 | Sekiz yerde önceki 147/268’e göre 103 kazanım. Öğle ve ikindi 40/40. On sekiz farkın 16’sı Gafsa’da. |
| [Cezayir](../site/methods/algeria.html?lang=tr#calendar) | 4.260/4.260 | Adrar ve Celfa’da 1448 Hicrî yılı. Üç dakikalık yerel payla 710 akşam kazanıldı. Önceki 84 gün bir kez sayıldı. |
| [Kemenag](../site/methods/kemenag.html?lang=tr#calendar) | 2.189/2.190 | Aktarılan Cakarta çizelgesinde yalnız 21 Mart 2026 öğle iki dakika erken. |
| [Fas](../site/methods/morocco.html?lang=tr#calendar) | 7.022/8.280 | Bakanlık GMT çizelgesi, 15 şehir. Doğuşu iki dakika erkene almak 751 eşleşme kazandırıp 26 eşleşme kaybettirdi. [Yerel ufuk denemesinde](../site/calendar/review/morocco-horizons.json) 40 yerleşimin 1–7 Ekim verileriyle sonraki 85 günün her vaktinde 3.400/3.400. Takvimsiz tahmin puanına girmedi. |
| [Portekiz](../site/methods/portugal.html?lang=tr#calendar) | 2.137/2.190 | Lizbon. 51 sabah ve iki doğuş. Birer dakika kaydırma 53 kazanım ve 71 kayıp verdi. Günlere göre farkın nedeni kesinleşmedi. |
| [Ürdün](../site/methods/jordan.html?lang=tr#calendar) | 12/18 | Amman/Zerka 2–4 Ocak. Komisyon Marka ve Süveylah’ı ayrı kullanıyor. Doğuş 6–7 dakika geç, akşam iki dakika erken. [Ayrı iki nokta denemesi](../site/research.html?lang=tr#ammanStudy) 2025 ve 2026’dan 39 kontrol günü ekledi. 17 Nisan sabahı dizin metni doğrulanamadı. Bu fark dahil 233/234. |

## Hangi koşullarda %99 mümkün görünmüyor?

- [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) ile aynı konum, kural, yuvarlama ve payları bağımsız hesapladık. Takvim ile model iki dakikadan fazla ayrılmışsa tek dakika değeri ikisine de ±1 içinde kalamaz. Bu koşulla MWL, ISNA, Katar, Singapur, Rusya, JAKIM, Tunus, Fas ve Ürdün örneklerinde %99 mümkün değil. Bu sınır başka koordinat, farklı ihtiyat payı veya başka yöntem seçilirse geçerli olmayabilir. Bahreyn bölge dışı tutuldu.
- [Sabit düzeltme taramasında](../site/calendar/review/offsets.json) her vakit için gün çevrimindeki 1.440 tam dakika kaydırmasını denedik. Önceden tutan bütün örnekleri koruyunca Lizbon’da en fazla 2.137/2.190, Moskova’da 161/180 elde edilebiliyor. Bu bulgu başka bir yöntemin imkânsızlığını kanıtlamaz. [Denemeler](../site/calendar/review/trials.json) uygulama ayarlarından ayrıdır.
- [AlAdhan](../site/calendar/review/implementation.json) 21 ayrı yazılım karşılaştırması sağladı. Her biri aynı noktada 365 gün, altı vakit. AlAdhan’ın isimlendirmesi kurumun yayımladığı çizelge yerine geçmez. Moonsighting’de doğrudan sağlayıcı kullanıldı.
- [İkindi kontrolünde](../site/calendar/review/shadow.json) AlAdhan ile bir dakikadan fazla fark veren, takdir uygulanmayan 1.043 ikindiyi PyEphem ile yeniden hesapladık. AzanAir pay ve yuvarlama kuralları altında 1.043 sonuç da modelle ±1 dakika içinde. Buna Moskova’da 223, Londra’da 164 ve Fransa profilinde 141 ikindi dahil. Farklı yazılım ayarlarını eşitlemediğimiz için bu deney AlAdhan’ın kendi kurallarına göre hatalı olduğunu göstermez.
- [Regresyon](../site/calendar/review/stress.json) bu incelemenin önceki yerel derlemesine göre yapıldı. npm sürümüne göre bir karşılaştırma değil. 22 yöntemde 8.490 konum × 5 tarih, |enlem| ≥ 55° olan 578 konum × 365 gün ve birer deney noktası × 365 gün. Altı vakit sırası, UTC dakikası, yerel saat, gün kayması ve takdir işareti kontrol edildi. Cezayir’de katalog taramasında 90 ve örnek şehirde 365 akşam üç dakika gecikti. Tunus’ta 40 katalog ve 365 örnek şehir gününde öğle yedi, akşam iki dakika gecikti. Diğer yöntemlerin çıktıları değişmedi. Yeni sonuç kaybı yok. Diyanet world + seasonal ile 21 Aralık 2026’da 5RY4W, UDYLU ve V2MSS önceki gibi sonuç vermedi. Üçü de nearest-latitude ile çözüldü. Bu alternatif sessizce etkinleştirilmedi.

Kingston’da mart geçişinde yaz saati etkisini çıkarınca güneş ve akşam farkları 2024’te −2/+1, 2025’te 0/0, 2026’da −1/+1 dakika. İkisi de tekrarlanırsa yazın önceki günü yansıtmak 184/184, 304/304 ve 365/365 verdi. Basılı iki saati gerektiren bu geriye dönük deneme bağımsız tahmin sayılmadı. PyEphem 4.2.1 ile sürekli −15° sabah geçişinden 60 saniyeden fazla ayrılan 279 sonuç var. Geçiş ve baskı için ortak tam dakika 2026’da en çok 303/365 günde mümkün. Varsayılan korundu.

2027’de tam yıllık 748 kayıt içinde aynı ülke ve saat diliminde en fazla 50 km aralıklı 337 çift var. On dört çiftte her gün altı vakit aynı yönde 50–70 dakika ayrılıyor. Konumları çakışmayan beş çiftte en küçük fark 52 dakika. Tahminler arası fark 50 dakikanın altında kalırsa Asya’da vakit başına en az 1.825 sapma zorunlu. Bu koşullu sınır gök mekaniği incelemesiyle toplanamaz. Билүү için D5D5B ve WNTUP ayrı kaldı.

Selangor SGR02 ve SGR03 için 2023–26 takvimlerinde 17.531/17.532 sonuç bir dakika içinde. Her yıl ve bölgede vakit başına en az 364/365 eşleşme var. Batı referansına iki doğu noktası eklemek 2.229 güneş doğuşunu düzeltti. Tam eşleşme kaybı yok. 16 Eylül 2025 SGR03 ikindisi iki dakika erken kaldı. Bukit Jugra zirvesi için 2026 özel kuralını yalnız zirve seçilince uyguluyoruz. Bu ayrı karşılaştırmada akşam uyumu 286/365’ten 365/365’e çıktı.

Mihrab karşılaştırmasında aynı 709 konum ve 258.622 konum-gün için noktayı, saati ve ikisini birlikte sınadık. Boylam farkının derece başına dört dakikalık etkisini en yakın çeyrek saate yuvarlayıp dış saat farkına ekleyen denemede Asya’da yalnızca 220/244 konum karşılaştırılabildi. Okyanusya’da altı vaktin her biri 10.220/10.220 oldu. Rabat, Havana ve Nuuk’ta toplam 4.260 eşleşme kaybı var. Dış model yayımlanan takvimlerden yararlandığı için bunlar bağımsız başarı sayılmıyor. Konum kimlikleri ve yerel saatler değişmedi.

Ocean County’de 2025–27 döneminde varsayılan imsak 1.095/1.095 oldu. İkindide 55 saniyelik yerel deneme 1.013/1.095 sonucunu 1.093/1.095’e çıkardı. Üç tam eşleşme bir dakika ayrıldı. 30 ve 31 Ocak 2027’de takvimden iki dakika geç çıkan sonuçlar bağımsız gölge hesabından altı saniye uzaktaydı. Bu takvim istek anında hesaplanıyor ve güneş doğuşu yayımlanmıyor. Kingston’da aynı kural 46 eşleşmeyi bozuyor. ISNA varsayılanı değişmedi.

MWL Londra ofisinin 2026 Aralık sayfasındaki 186 saat Southall ile birebir aynı. W1T 4LU posta koduyla doğrudan 18°/17° hesabı yalnız ikindide 31/31 eşleşti. Ofisin tablosu formülü doğrulamıyor. Çifte sayım yapmadık.

Malezya’da 2025–27 dönemindeki 18 takvimde 6.570 sabahı beş yuvarlama ve açı seçeneğiyle karşılaştırdık. 2027 Selangor’da aşağı yuvarlama 3.285/3.285 uyum sağlasa da 3.281 sonuç bağımsız 18° geçişinden önce kalıyor ve aynı seçenek 2025–26 takvimlerinde 221 eşleşmeyi bozuyor. Beş sapmada basılı dakikaya göre 60,92–62,00 saniyelik fark bulundu. Aday koordinatların resmî ölçüm noktaları olduğu doğrulanmadı.

### Moskova 2026

[Dokuz ayın ayrı sonuçları](../site/calendar/review/moscow-current.json) 276 günü kapsıyor. İlk denemede ocak, şubat ve eylül yoktu. Nisan hem eski kuralın kontrolünde hem yeni denemede kullanıldığı için iki çalışmanın sayıları toplanmaz. 2020–21 kuralı Nisan 2026’da 58/180 kaldı. Yeni denemede ilk beş vakit ayrı ayrı 276/276, yatsı 199/276. Çeyrek geceyle 180, bu geometriyle sabit payların en iyisinde en çok 202 gün tutuyor. Yatsıda 14 eski eşleşme kaybolduğu için uygulama hesabı değiştirilmedi.

### Moskova yerel takvim denemesi

[İkinci deneme](../site/calendar/review/moscow-timetable.json) ocak, şubat ve eylül kaynaklarını da kapsıyor. 2026’da altı vaktin her biri 365/365. Sonradan eklenen 89 gün yaz geçişini sınamıyor. 2026 modelini Mayıs–Ağustos 2025’e uygulayınca sabah 118/123, yatsı 87/123. 2025 için ayrı doğrusal geçiş denedik. [2025 bölge takviminde](https://www.dummo.ru/files/praytime2025.pdf) mayıs–aralık ayları arşivle aynı. Yeni ocak–nisan kontrolünde 720 vaktin tamamı bir dakika içinde, 527’si birebir eşleşti. [27 Ocak 2026](https://t.me/DUM_RF/4921) doğuşunu kaynaktan tekrar okuyup 08.28 yerine 08.27 olarak düzelttik. İlk beş vakit iki yılda her gün, yatsı 313 gün aynı. 2020 ve 2021 Ramazan örnekleriyle birlikte toplam 790 günün 4.740 vakti bir dakika içinde, 3.696’sı tam eşleşti. 129 tam eşleşme bir dakika kaydı. JPL DE421 modern iki dönemin Güneş hesabını aynı varsayımlarla doğruluyor. Kurumun bu kuralları kullandığı doğrulanmadı. Rusya varsayılanını değiştirmedik.

### Kingston basılı sabah sütunu

[Yalnızca takvim tahmini](../site/calendar/review/kingston-print.json) 2024’te 184/184, 2025’te 304/304 ve 2026’da 362/365. Eski tam eşleşmeler korundu. 853 sabahın 114’ünde 15° geçişine göre gecikme 60 saniyeyi aştı. 2022 Şubat ve Mayıs kontrolleri ek gecikmeye ihtiyaç duymadı. Üç yaz farkını PDF’lerden yeniden doğruladık. Bu deneme uygulamada kullanılmıyor ve varsayılan hedefe dahil değil.

### Diyanet’te diğer beş vakitle kontrol

[750 konumun tamamında](../site/calendar/review/clock-consensus.json) her vakti saklayıp kalan beş vaktin en az üçünde aynı yönde 59–61 dakika fark aradık. 19 konumda işaret çıktı. Asya ve Okyanusya için 1 Ocak öğle kontrolüyle aynı sonuç elde edildi. Asya’da 503, dünya genelinde 1.753 konum-günde en büyük ve en küçük fark arasındaki açıklık iki dakikadan fazla. Bu günlerde tek bir saat kaydırması altı vakti birden düzeltemez. Aynı günün takvimini gerektiren bu denemeyi ham başarı oranına eklemedik.

### WLY01 ve SGR01 noktalarını ayrı ayrı sınama

[12 takvimde 48 deneme](../site/calendar/review/malaysia-points.json) yaptık. Tanjung Rhu olmadan 121 sabah ve altı ikindi bir dakikayı aşıyor. SGR01’de WLY01 doğu noktası 729 güneş doğuşunu değiştiriyor. Tolerans kaybı sıfır, tam eşleşme kaybı 668, kazanım 61. Tersinde 45 doğuş tolerans dışında. 2027 WLY01 kuzeybatı köşesi çıkarılırsa 17 ikindi, 35 akşam ve 41 yatsı kayboluyor. Bölgeleri ve yılları ayrı tuttuk.

### Singapur yerel takvim denemesi

[MUIS’in dört takvimi](../site/calendar/review/singapore-timetable.json) 1.461 gün ve 8.766 vakit içeriyor. 2025’te ocak–şubat ikindilerinde önceki günün yukarı yuvarlanmış saati 55, aynı günün saati 38 kez tam eşleşti. Denemede önceki günün en yakın dakikası bugünün yukarı yuvarlanan ikindisinden geçse bugüne bir dakika ekledik. Yalnız 2025’te uyguladık. 20 tam eşleşme kazandık, 5, 16, 17 ve 18 Eylül’deki dört fark bir dakikaya indi. Her yıl ve vakitte %100 uyum, toplam 6.338 tam eşleşme gördük. Diğer yıllara taşımak 22 kayba yol açıyor. Varsayılanla karşılaştırıldığında 463 tam eşleşme bir dakika kayıyor. Bu yüzden deneme ayrı tutuldu. MUIS’in kuralı doğrulanmış değil.

### Singapur öğle vakti

[Dört noktada](../site/calendar/review/singapore-noon.json) aynı 1.461 saati sınadık. Katalog noktasında yerel yukarı yuvarlama ve bir dakika ekleme 458/1.461 sonucunu 1.461/1.461’e çıkarıyor. Tuas Link’te üç eski eşleşme kayboluyor. Changi’de 40 gözlem tolerans dışında. Sabit takvim referansı dört noktada da yerel JPL meridyen geçişinden sonra, en küçük pay 7,669 saniye. Tuas Link’te 43 tam eşleşmeyi kaydırıyor. Bu nedenle serbest koordinat hesabını koruduk.

### Cezayir’de akşam payı

[Adrar ve Celfa](../site/calendar/review/algeria-year.json) takvimlerinden 355’er gün okuduk. İlk 84 gözlemin altı sütunu yeniden eşleşti. Ek 626 akşamın tamamında aynı üç dakika payı çalıştı. Yerel varsayılan değişiklikten önce birebir tutan hiçbir vakit kaybolmadı. 4.260 sonucun 2.190’ı tam eşleşti. AlAdhan’ın Cezayir başkenti için 2027 karşılaştırmasında akşam 365 gün ayrıştı. Yazılım karşılaştırması ile bakanlık takvimlerini ayrı tutuyoruz.

[Regresyon taraması](../site/calendar/review/algeria-regression.json) 8.490 kimliğin beş gününü ve Cezayir’deki 18 konumun 2025–28 arası bütün günlerini iki ikindi kuralıyla kontrol etti. İkinci testte 52.596 hesapta yalnız akşam üç dakika değişti. Bu tarama 18 şehir için takvim uyumu kanıtı değildir.

### Tunus’ta dört mevsim

[Enstitünün sekiz noktası](../site/calendar/review/tunisia-sites.json) ile katalog ayrı ayrı aynı 18 vakitte sınırı aştı. Öğle 40/40, akşam 63/68. Gafsa’da 16 fark, Kayrevan’da 20 Mart akşamı ve Bizerte’de 21 Haziran sabahı birer fark var. [Ufuk denemesinde](../site/calendar/review/tunisia-horizon.json) geometrik ufuk alçalması Gafsa’nın 16 vaktini birebir verdi, Kayrevan’da dört doğru tan vaktini kaybettirdi. Bu düzeltme etkin değil. AlAdhan yazılımıyla başkentte öğle 365, akşam 356 gün bir dakikadan fazla ayrıldı. Yazılım karşılaştırması enstitü ölçümüne katılmadı.

### Kingston’da iki bağımsız Güneş hesabı

[Çift denetim](../site/calendar/review/kingston-precision.json) seçimlik Kingston denemesinin 853 gözlemdeki uyumunu 779’dan 781’e çıkardı. İki bağımsız 15° geçişine en çok 60 saniye uzaklıktaki tam dakikalarla 2026’da en fazla 303/365 mümkün. 18 ve 29 Eylül yeniden eşleşti. 3 Ağustos 2024 değişti fakat yayımlanmış satır bulunamadı. Bu günü puana katmadık. [Ayrı modellerde](../site/calendar/review/kingston-epochs.json) 2026 sabahlarının tamamına uyan dört yöntem güneş doğuşunda 267 ile 365 arasında eşleşme verdi. Güncel takvimin tek başına sabah sütunundan hangi yazılımla üretildiğini belirleyemiyoruz.

### Asya ve Okyanusya için bağımsız alacakaranlık denetimi

[Dört gündüz vaktinden belirlenen saat farklarını](../site/calendar/review/daylight.json) [imsak ve yatsıda ayrıca sınadık](../site/calendar/review/asia-oceania-solar.json). Ham fiziksel geçişe 60 saniye yakın kalma şartıyla Asya’da imsak için en çok 86.982/89.060, yatsı için 86.952/89.060 eşleşme mümkün. Okyanusya’da iki üst sınır da 9.305/10.220. Bu hesapta ayrılan 15.190 kuzey konum-gününün tamamını başarılı varsaydık. Uygulama puanına hiçbir varsayımsal başarı eklenmedi. [Öğle geçişinin UTC tarihine ilişkin kontrol](../docs/regional-controls.md#independent-twilight-checks-for-asia-and-oceania) mevcut gün seçimini destekliyor.

### Kingston’da yöntem değişmiş olabilir mi?

[Kaynak takvimler](calendar-audit.md#kingston-revision-check-and-calendar-free-controls) dört yılda da ISNA 15° diyor. Yazılımın veya yuvarlamanın ne zaman değiştiğini gösteren bir kayıt bulamadık. [Takvimden saat almayan denemede](../site/calendar/review/kingston-free.json) aynı günün akşamını yansıtıp yukarı yuvarlamak 2026’da 365/365, 2025’te 222/304 verdi. Yaz saatinde önceki günü seçmek 2025’te 304/304, 2026’da 195/365 verdi. 2022 ve 2024 de kısmi yıllardır. Genel ISNA yöntemi değişmedi.

749 günün 241’inde tahmin astronomik geçişe 60 saniyeden uzaktı. 185’inde tahmini geçişe yaklaştırınca takvimle fark yine en fazla bir dakika oldu. Kalan 56’sında iki koşulu birden sağlayan tam dakika yoktu. 60 saniye eşiği bu çalışmaya ait.

### Kingston 2026 için gecikmeyle sınırlı takvim karşılaştırması

`estimateKingstonPrintedFajr({date:"2026-07-27"})` varsayılan 04.08 ve basılı takvim tahmini 04.10 değerlerini ayrı verir. Hesapta basılı vakit girdisi yoktur. Aynı günün akşam 15° geçişini güneş öğlesine göre yansıtıp yukarı yuvarlarız. Varsayılan sabahı erkene almayız ve en çok iki dakika gecikmeye izin veririz. Bu deneme namaz ve imsak saatlerini değiştirmez.

[Sonuçlar](../site/calendar/review/kingston-delay.json) 365 sabahın 205’inde birebir, tamamında bir dakika içinde eşleşti. 110 eski birebir eşleşme korundu. Bağımsız PyEphem hesabı 365/365 verdi. İki uygulama 360 günde aynı dakikayı seçti. JPL verisiyle hesaplanan astronomik geçişe göre 128 gün 60 saniyeyi aştı. Denemeyi bu takvimle geliştirdik. Genel ISNA başarı oranına eklemedik.

### Bir öğle saatiyle arşiv kontrolü

[1 Ocak öğlesini](../site/calendar/review/first-noon.json) bağımsız PyEphem hesabıyla karşılaştırdık ve o günü puana katmadık. Avustralya’da Sidney’in yaz saati tarihlerini yalnız arşiv tahmininde sınadık. Kalan 364 gün boyunca ±3 dakikada Asya’da sabah 88.492/88.816, yatsı 88.616/88.816 ve diğer dört vakit 88.816/88.816 oldu. Okyanusya’da altı vakit ayrı ayrı 10.192/10.192 verdi. Bu bir arşiv saatini tahmin etme deneyi. Yerel saatin doğruluğunu ölçen ana tabloda bu kaymalar uygulanmadı.

### Doha akşam denemesi

[237 günlük kontrolde](../site/calendar/review/doha-windows.json) 90 günlük ilk örnekleme ilkbahar, yaz ve kasım–aralık takvimlerinden 147 gün eklendi. Tüm Doha profilinde ilk dört vakti koruyup gün batımını yukarı yuvarladıktan sonra iki dakika eklediğimizde üç noktada da 237 günün altı vakti ±1 içinde kaldı. Son 30 günü kuralı seçtikten sonra sınadık. PyEphem ile 711 gün batımı karşılaştırmasında fark 3,13 saniyeden az. Yeni deneme katalogda her akşam vaktinde 16 eski tam eşleşmeyi bir dakika kaydırdığı için seçimlik profilleri koruduk. NPZJS noktasında yalnız akşam ve yatsıyı üç dakika geciktirince önceki birebir eşleşmelerin tümü korundu. Altı vakit ayrı ayrı ±2 dakikayı, akşam ve yatsı ±1 dakikayı sağladı. Diğer iki Doha noktasında ±1 dakikada kayıplar var. `regionalProfile: "doha-evening"` seçimliktir. Varsayılan Katar profili, konum ve ana puan değişmedi.

### Ürdün ve Fas doğuşları

[Ürdün](../site/calendar/review/amman-window.json) için 70 ayrı günde merkez ve Marka tek başına ±3 içinde 0/70 verdi. Açık ufuk ve 752 metre varsayımı 70/70, ±1 içinde 11/70 verdi. Yerel deneme ±1 içinde 70/70. 17 Nisan sabahı ve 2 Nisan öğlesi hâlâ açık. İrbid ve Akabe’de altı dakika çıkarmak sırasıyla beş ve sekiz doğuşu ±3 dışına itiyor.

[Fas](../site/calendar/review/morocco-selective.json) için yalnızca yedi gün boyunca aynı yönde bir dakikadan fazla sapan ufku ayarladık. İlk ekim haftasından sonraki 3.400 konum-günde doğuş ±3 uyumu 2.347’den 3.400’e, ±1 uyumu 883’ten 2.838’e çıktı. [85 örtüşen başlangıçta](../site/calendar/review/morocco-rolling.json) birebir kayıp yok. Farklı mevsim kanıtı yok. İki ülkenin denemeleri de varsayılan puanın dışında.

Fas’ta varsayılan hesabın ±3 dakika dışındaki 274 doğuşu Beni Mellal (92), Huribga (80), Ucda (62), Meknes (18), Tetuan (14) ve Marakeş’te (8) görüldü. Yeni deneme her ufku ayrı değerlendiriyor. Varsayılan dakika ile yedi günlük veriden hesaplanan yuvarlanmamış an arasında 60 saniyeden fazla fark varsa tahmini kullanıyor. 8 Ekim–31 Aralık 2026 arasında [40 şehirde](../site/calendar/review/morocco-guard.json) her vakit için 3.400/3.400, [dört ek şehirde](../site/calendar/review/morocco-extra.json) 340/340 sonuç ±1 içinde kaldı. Önceden birebir eşleşen vakitlerde kayıp olmadı. Bu sonuçlar başka mevsimleri kapsamıyor.

### Moonsighting 2027

[Altı şehir ve üç seçenek](../site/calendar/review/moonsighting-world.json) için 12 takvimi ayrı değerlendirdik. Her vakitte Hanefî 0 ve 1 ayrı ayrı 1.095/1.095, standart 2 ise yerel saatle 2.190/2.190 (ham 2.188/2.190) ile ±1 içinde kaldı. Auckland’da iki günün altı vakti de hesapta kaldı. Berlin’de 13 beyaz şafak yatsısı gece yarısını geçti. Altı birebir yatsı bir dakika kaydı. ±1 dışına çıkan eski eşleşme yok. [Yöntem ve kaynaklar](moonsighting.md#matching-the-provider-option-across-six-continents).

[Sidney 2026](https://www.timeanddate.com/time/change/australia/sydney?year=2026) ve [Auckland 2027](https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/) takvimlerinde dört günün referans saatini çevirdik. [Ham ve yerel sonuçlar](../site/calendar/review/moonsighting-clocks.json) aynı 730 günü içeriyor. Her iki nisan geçişinden önceki gün ikindide birer dakikalık fark kaldı. [Doğrulama](moonsighting.md#independent-local-clock-check) hesaplama motorunu ve Londra puanını değiştirmiyor.

### Malezya 2027 katalog noktaları

[Üç katalog kaydı](../site/calendar/review/malaysia-catalog-2027.json) için 365 günün altı vaktini karşılaştırdık. Kuala Lumpur’da WLY01, Labuan’da WLY02 ve Klang’da ilçe takvimi kullandık. ±3 içinde her iki yaklaşımda 6.570/6.570, ±1 içinde şehirde 6.474/6.570 ve bölgede 6.568/6.570 eşleşme var. Bölge hesabı 96 vakit kazandı ve Klang’da iki sabah kaybetti. Önceden birebir eşleşen 542 vakit değişti. Bu örneklem 2027 ilçe ve federal takvimlerini tekrar kullanıyor. Varsayılan hesap korunuyor.

### Kelantan’da akşam ile yatsı arasındaki süre

[PyEphem deneyi](../site/calendar/review/kelantan-intervals.json) aynı sekiz bölgenin takvimlerinde ortak saat kaymasını çıkarıyor. Hem şehir hem bölge koordinatında akşam ile yatsı arasındaki süre, ±1 dakika içinde KTN01 ve KTN02’de 17° ile 730/730, diğer altısında 18° ile 2.190/2.190 eşleşti. Açıları ters kullanınca eşleşme yok. 2026 sabahında ise bölge noktasında 18° ile 2.920/2.920, 19° ve 20° ile sıfır eşleşme var. İki nokta denemesi aynı tarihleri kullanıyor.

### Aihui ve gece yarısı geçişleri

2025–28 döneminde denemenin değiştirdiği 836 vakti [PyEphem](../site/calendar/review/returning-dawn.json) ve [JPL DE421](../site/calendar/review/returning-dawn-jpl.json) ile denetledik. İki hesapta da 36 gece −18° geçişi yoktu. Diğer 800 gecede ±1, ±2 ve ±3 dakikada sırasıyla 620, 764 ve 784 eşleşme var. 14 Temmuz 2027 Aihui sabahı için 13 Temmuz 23.43 tahmindir. Fiziksel geçiş bir sonraki gece 14 Temmuz 23.55’te gerçekleşiyor. 2027 arşivinde Aihui için 365/365 takvim uyumu, astronomik doğruluk puanı değildir.

### Gece boyunca değişen Güneş konumu

[Ayrı astronomi kontrolü](../site/calendar/review/dawn-inspection.json) 13 konumdaki 18.993 günü kapsıyor. DE421’in geçiş bulduğu 14.315 gecenin 14.308’inde yuvarlanmış saat 60 saniye içinde kaldı. Sınırdaki 15 gecede saat vermedik. Bunların yedisinde geçiş vardı ve yedisini de kayıp saydık. Diğer sekizi geçiş olmayan gecelerdendi. İlk 836 vakitlik örneklemde ±3 dakika içindeki fiziksel eşleşme 784/800’den 796/800’e çıktı. Deneme için kullanılan konumlar geniş taramaya da dahil. Bu, Diyanet’in yayımladığı saatlere ilişkin bir puan değil. Aihui’de denemenin saatlerini bu 320 astronomik değerle değiştirmek ±3 dakikada 35 takvim eşleşmesini kaybettirirdi.

### Güney yazı, 2025–28

Punta Arenas, Ushuaia ve Río Gallegos için 4.383 şehir-günü tarandı. Mevcut 3.543 tam takvim korundu. Eksik 840 günde yerel dört gündüz vaktinin 3.360’ı da aynı paylar uygulandığında PyEphem ile ±3 dakika içinde kaldı. JPL DE421 ve PyEphem’in bulduğu 3 imsak ve 107 yatsı geçişinin sırasıyla 3 ve 104’ü eşleşti. Sınırda kalan 20 Ocak 2025 ve 20 Kasım 2027 Punta Arenas ile 27 Ocak 2026 Ushuaia yatsılarını başarı saymadık. Takdir edilen vakitlere resmî uyum puanı verilmedi. [Deneme](calendar-audit.md#southern-twilight-202528) · [Sayısal sonuçlar](../site/calendar/review/southern-twilight.json)

### Diyanet saatlerini iki yılda karşılaştırma

[Konum ve tarih dökümü](../site/calendar/review/indexed-clocks.json) · [Yöntem](calendar-audit.md#indexed-diyanet-clocks)

Bir saat fark görülen 17 konumun 14’ünde arama dizininden tam satır elde ettik. Mandorah (11324), Gali (13553) ve Tarhatay (15491) için eksik veriyi tamamlanmış saymadık. Dizin, Diyanet’in yayımladığı sayfaların kısmi bir görüntüsü. Yıllık arşivin yerine geçmiyor.

* [Jargalant](https://namazvakitleri.diyanet.gov.tr/en-US/15507/prayer-time-for-jargalantulan-batur) için aynı 99 tarihte altı vaktin tamamı 2027 arşivinden tam 60 dakika ileride. Mevcut hesap her vakitte 99/99 ile ±1 dakika içinde. PyEphem ile yerel öğle kontrolü 99/99. Değişikliğin zamanı ve nedeni belirsiz. Diğer 266 günü yukarıdaki yıllık dosyayla ayrıca doğruladık.
* 2027 için toplam 961 şehir-gününden diğer 862’sinde arşiv ve dizin altı vakitte de birebir uyuşuyor. Bunlar ana örnekleme eklenmedi.
* 2026 için 291 şehir-gününü aynı ay ve günün 2027 arşiviyle eşleştirdik. Avustralya’da Welshpool, Croydon, Alice Well ve Santa Teresa için 171 günün 171’inde 2026 yerel hesabı her vakitte ±1 dakika içinde. 2027’de 127 günde altı vakit birden yaklaşık bir saat ileride. Kalan 44 günde tüm vakitler ±1 içinde. Gruplar [Sidney yaz saati](https://www.nsw.gov.au/about-nsw/daylight-saving) tarihleriyle örtüşüyor. Bu dört konumda yaz saati uygulanmıyor. Konumları veya saat dilimlerini değiştirmedik.

### JAKIM 2027 yıllık denetimi

[Dokuz ilçe ve kodları](calendar-audit.md#selangor-code-changes-in-2027) · [İlk 12 resmî bölge takvimi](../site/calendar/review/jakim-2027.json) · [Yöntem ve tekrar çalıştırma](calendar-audit.md#jakim-2027-annual-comparison)

[Selangor Müftülüğü](https://www.muftiselangor.gov.my/pengumuman/pemakluman-perubahan-zon-waktu-solat-negeri-selangor-mulai-1-januari-2027/) 1 Ocak 2027’de üç bölgeden dokuz ilçeye geçtiğini duyurdu. [81 karşılaştırmada](../site/calendar/review/selangor-codes.json) her e-Solat takvimi tek bir ilçe PDF’siyle 2.190 vakitte birebir eşleşti. SGR01–09 sırasıyla Hulu Selangor, Gombak, Petaling, Hulu Langat, Sepang, Sabak Bernam, Kuala Selangor, Klang ve Kuala Langat’a karşılık geliyor. Eşleşme 2027’ye özgü. [Kod tablosu ve kütüphane örneği](../docs/regional-controls.md#checking-a-2027-selangor-code).

Eski kodla 2027 takvimini seçmek 4.489 vakti ±1, 1.269 vakti ±2, 81 vakti ±3 dakika dışında bırakıyor. Bu 81 vaktin tamamı Sabak Bernam’da. Bu deney iki yayımlanmış takvimi karşılaştırıyor. İlçe hesabı ise 19.710 vaktin 19.705’inde ±1, tamamında ±2 dakika içinde kaldı. İlk 12 dosyaya sekiz yeni dosyayı ekleyip SGR01’i bir kez sayınca 20 takvimde 43.800 vaktin 36.605’i birebir, 43.795’i ±1 ve tamamı ±2 dakika içinde. 120 bölge ve vakit çiftinin her biri ±1 dakikada %99’u geçti. Bu sonuçlar yalnızca isteğe bağlı 2027 bölge hesabına ait.

İlk 12 takvimde bölge hesabı 26.280 vakitte 23.017 birebir, 26.279 ±1 ve 26.280 ±2 dakika uyum verdi. Bağımsız PyEphem hesabı ±1 içinde 26.279 sonuç verdi. WLY01, WLY02 ve iki Kelantan bölgesinde altı vaktin her biri 365/365. SGR01 verisi dokuz ilçe içinde yalnız Hulu Selangor PDF’siyle tam eşleşti. Bölge hesabı 3 Mart sabahı iki dakika geç kaldı. Eski SGR01 bölgesinin tamamını bu ilçeye taşımadık.

[Perlis karşılaştırması](../site/calendar/review/perlis.json) için 2025–27 döneminde 1.095 gün tarandı. Batı noktasına ilçe haritasının en doğu noktasını ekleyince 2027’de 20 Mart, 8 Nisan, 18 Ağustos ve 16 Eylül gün doğumları da bir dakika içine girdi. Altı birebir eşleşme bir dakika kaydı. 2025’te 23, 2026’da 30 eşleşme kaybı olacağı için yalnızca 2027 denemesinde kullanıldı. Kurumun uyguladığı kural kesinleşmedi. Sabit bir dakika çıkarmak da 2027’de 365/365 sağladı.

Tüm 12 takvimde ilk şehir noktalarıyla karşılaştırınca ±1 içinde 4.891 vakit kazanıldı ve bir vakit kaybedildi. Birebir eşleşen 660 vakit değişti. Bu yüzden yöntem seçimlik kaldı. Hulu Selangor’da 3 Mart sabahı, basılı vakit ile geçiş arasındaki fark JPL DE421 ile 61,12 saniye, PyEphem ile 61,24 saniyeydi.

### Kelantan’ın iki bölgesinde 2020–27

[16 yıllık bölge takvimi](../site/calendar/review/kelantan-years.json) ile [tekrar çalıştırma adımları](calendar-audit.md#kelantan-annual-replay-and-change-of-dawn-criterion). 2022–26’da her bölge ve yıl için altı vaktin her biri ±1 dakika içinde %99’u geçti. 21.912 vaktin 21.900’ü bu sınırda. Kalan 12 farkın tamamı 2022’de. Yedi fark yaklaşık 12 saat, dört sabah vakti imsak uyarısıyla aynı veya ondan erken, 2 Ocak’ta KTN02 öğlesi 23.09. Bu satırların tamamı puanda tutuldu. 2027’yi de kapsayan ayrı kontrolde 4.382 yatsının tamamı 17° ile ±1 dakika içinde. Aynı noktalarda 18° ile yalnızca 82 yatsı ±3 dakika içinde. Bu inceleme şehir karşılaştırmasının puanını değiştirmiyor.

[Kelantan Müftüsü’nün duyurusunda](https://www.malaysiakini.com/news/521867) sabahın 19°’den 18°’ye geçiş tarihi 24 Nisan 2020. Bağımsız PyEphem hesabında 1–23 Nisan günlerinin tümü KTN01’de 19° ile, KTN02’de 18° ile ±1 dakikada eşleşti. Erken geçiş için ayrı karar doğrulanamadı. 2021’de yaklaşık 12 saat farklı 22 kayıt var. Her iki yılı da yalnız araştırmada gösteriyoruz.

### Diyanet’in 2027 takvimlerinde yerel saat değişimleri

[Geçiş sonuçları](../site/calendar/review/clock-jumps.json) · [Kaynak ve denetim adımları](calendar-audit.md#civil-clock-changes-across-the-2027-archive)

750 konumda ardışık 272.835 gün çiftinin öğle farkını IANA 2026f ile karşılaştırdık. İki veri boşluğu üzerinden karşılaştırma yapmadık. Beklenen 693 değişimin tamamı bir dakikalık sınır içinde. Asya’da 88.816 çiftte beklenen 12 geçiş dışında geçiş yok. Bu test sabit farkları göstermez. Okyanusya’da Mandorah için 4 Nisan ve 3 Ekim’de iki ek geçiş sürüyor. Kütüphanenin yerel öğle saatindeki UTC farkı 85.977 farklı saat dilimi ve tarih çiftinde IANA ile eşleşti.

İlk 17 dosyaya ek olarak Winnipeg ve Havana’yı ayrı kontrol ettik. Havana’nın 2.190 vakti ilk arşivle aynı. Winnipeg’de yıllık dosya 365 gün boyunca bir saat ileride. 1 Ocak 2027 öğlesi haftalık tabloda 12.37, yıllık tabloda 13.37. Her vakitte uyum 238/365’ten 127/365’e indi. 19 dosyalı karşılaştırmada dünya sonuçları ±3 dakikada %97,80–98,14 aralığında. İki sürümün sonuçlarını ayrı gösteriyoruz.

### Moonsighting yönteminde 55° kuzey sınırı

[2026–28 karşılaştırmasında](moonsighting.md#the-55-n-boundary-in-202628) Newcastle ile aynı boylamda 54,989692°’den 55°’ye geçince komite takviminde sabah 67 dakikaya kadar gecikti, yatsı 25 dakikaya kadar erkene geldi. 55°’den 55,01°’ye geçince hiçbir vakit bir dakikadan fazla değişmedi. PyEphem ile her iki adımda da doğuş ve batış farkı en fazla beş saniyeydi.

[Şehir sonuçlarına](../site/calendar/review/moonsighting-boundary.json) deneme noktaları katılmadı. Newcastle üç yıl, Derry, Hamilton ve Edinburgh birer yıl incelendi. Varsayılan hesapta ±3 dakika içinde öğle 0/2.191, akşam 2.095/2.191, yatsı 668/2.191. Komitenin 2 numaralı seçeneğiyle her vakitte 2.191/2.191 sonuç ±1 içinde kaldı. Birebir eşleşen 32 yatsı bir dakika değişti. Genel hesap ve kutup puanı korundu.

### Londra ortak takvimi ve MWL

[East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) ile Southall ve MWL Londra ofisinin Aralık 2026 başlangıç saatleri 186/186 birebir örtüştü. [Ortak takvimin teknik açıklaması](https://londonsalahtimes.com/technical/) Charing Cross noktasını ve gözlemsel alacakaranlık sürelerini esas alıyor. Bu yöntem genel 18°/17° karşılaştırmasından ayrı tutuldu.

[Yerel deneme](../site/calendar/review/london-unified.json) 2026’daki 365 günü model oluştururken kullandı. 2027–30 geliştirme sürecinde incelendi. Kural belirlenince [2031 ve 2032 dosyaları](https://londonsalahtimes.com/downloads/) ayrıca kontrol edildi. İki ikindi seçeneği de dahil her vakit için 731/731 sonuç ±1 dakika içindeydi. Gelecek yıllar aynı yayıncının tahminleri. 2027 iki kaynakta aynı olduğundan tek sayıldı. Yedi takvim yılındaki toplam 2.557 gündür.

### Atina MWL karşılaştırması

[2024–26 yerel takvimlerinde](https://islamforgreeks.org/prayer-times-greece/) 1.096 gün var. Ramazan takvimindeki 29 ortak günü tekrar saymadık. ±1 dakikada sabah uyumu takvim noktasında 948, katalogda 951 gün. İki noktada da altı vaktin tamamı ±2 dakika içinde. PyEphem ile takvim noktasındaki hesabımız 6.576 vakitte ±1 dakika içinde örtüştü. [Sonuçlar](../site/calendar/review/mwl-athens.json) Londra’dan ayrı tutuldu.

### Tunus’ta 2025 ve 2026 için ayrı kontrol

[Üç enstitü noktasında](../site/calendar/review/tunisia-years.json) 36 konum-günde 216 vakti kontrol ettik. Bunların 12 konum-günü ana örnekte de var. Gafsa ve Bizerte’de dört geçişe geometrik alçalma ekledik. Kayrevan’da 2026 için yalnız akşama uygulanan kural 2025’in dört mevsiminde 21/24 tuttu. 2025 için dört geçişi kullanınca 24/24 oldu. Sonradan alınan dört [ocak ve temmuz kontrolünde](https://www.meteo.tn/ar/heures-prieres) yıl ayrımı 24/24 verdi. Kurumun hesaplama kuralını değiştirdiği doğrulanmadı.

[Sekiz konumda aynı örneklemle](../site/calendar/review/tunisia-mixed.json) ±1 dakika içinde 250/268’den 268/268’e ulaştık. Birebir eşleşmeler 144’ten 168’e çıktı, öncekilerin tümü korundu. Deneme seçimliktir. Ana puana, katalog kimliklerine ve genel hesaba dokunmadık.

### İlk haftadan sonraki imsak ve yatsı

[Dört yeni dosya ve önceki Namir kontrolü](../site/calendar/review/twilight-week.json) arşivle aynı. [Yedi günlük denemede](last-dawn.md#forecasting-after-a-week-of-observed-twilight) 223 konumda ilk haftayı ayırıp 16.123 sonraki konum-günü ölçtük. Eksik 163 kaydı saymadık. İlk deneme Ramenskoye’de yedi yatsıyı kaybettirdi. Düzeltmeyi hem süre hem saat farkının desteklediği miktarla sınırlayınca dokuz noktada değişiklik oldu. ±1 dakikada 457 imsak ve 451 yatsı, ±3 dakikada 376 imsak ve 344 yatsı kazandık. Birebir ve üç toleranstaki önceki eşleşmeler korundu.

Asya’da 40 konum ve 1.529 konum-günde ±3 dakika içinde imsak 1.313’ten 1.371’e, yatsı 1.319’dan 1.372’ye çıktı. Namir’in saat farkı sürüyor. Okyanusya’da bu koşulu sağlayan konum yok. Bu geçmiş takvim denemesi yıllık puana eklenmedi.

### Austin · ISNA 2025

[On iki aylık kaynaklar ve sonuçlar](../site/calendar/review/austin-isna.json). Koordinatı görünen 148 günde katalog noktasından PDF noktasına geçince ±1 dakika içindeki sabah sayısı 121’den 145’e çıktı. ±2 ve ±3 dakikada iki noktada da altı vaktin tamamı uydu. Kingston deneyi üç sabahı kurtarırken iki birebir eşleşmeyi kaybetti. Koordinatı kesilmiş 217 günü ayrı tuttuk. 6, 8, 12, 14, 16 ve 17 Mart’ta toplam 21 fark üç dakikayı aştı. Saatleri PDF üzerinde kontrol ettik. Nedeni belirsiz. Bu karşılaştırma ana puana katılmadı.

### Kelantan · aynı gecelerde açı ve nokta karşılaştırması

[2022–27, iki bölge](../site/calendar/review/jakim-region-replay.json). Şehir noktasında yatsı 18° ile ±3 dakikada 3.131/4.382, [Federal Müftülüğün Kelantan için açıkladığı 17°](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) ile 4.382/4.382. ±1 dakikada 3.235 yeni eşleşme ve 67 kayıp, ±2 dakikada 3.353 yeni eşleşme ve 231 kayıp var. Aday bölge noktası ve 17° birlikte ±1 içinde 4.382/4.382 sağladı. Bu altı yılda diğer beş vakitte de hiçbir ±1 eşleşmesi kaybolmadı. 2026 yılı 12 bölge deneyiyle örtüşüyor. WLY01 ve SGR01 dahil diğer on bölgede açı deneyi altı vakti de değiştirmedi. Ana puan şehir hesabında kaldı.

### 2027 · takdir sonrasındaki günler

[Sonbahar denemesi](../site/calendar/review/return-global.json) 60° kuzeyin altında 179 konumda 28.947 günü kapsıyor. 44 yüksek enlem kontrolünü başarı sayısına katmadık. İlk gözlem haftasıyla ±1 dakikada imsak 27.050’den 27.378’e, yatsı 27.148’den 27.431’e çıktı. ±3 dakikada sırasıyla 189 ve 132 yeni eşleşme var. Dört farklı başlangıç haftasında birebir, ±1, ±2 veya ±3 dakika içinde kalan hiçbir eşleşme kaybolmadı. Sonuçlar aynı yıla ait ve örtüşüyor.

[Basılı takvim saati deneyi](../site/calendar/review/combined-noon.json) ayrı bir karşılaştırma. 1 Ocak ve kullanılan yaz gözlemleri çıkarıldı. Asya’da 88.536 konum-günde basılı saat farkıyla birlikte yaz ve sonbahar denemesi ±1 içinde imsak 87.993, yatsı 88.062 eşleşme verdi. ±3 içinde imsak 88.391, yatsı 88.481. Okyanusya’da yalnızca basılı saat tahmini uygulandı. 10.192 günün tamamında altı vakit ±1 içinde kaldı. Aynı tarihlerde yerel saatle yalnızca 10.010 gün eşleşti. Bu yüzden ana puan değişmedi.

### DİTİB · 2026 yerel takvimleri

[Kaynaklar ve ayrıştırma](last-dawn.md#local-calendars-outside-the-2027-study) · [Dört takvim](../site/calendar/review/ditib-relay.json). Weil am Rhein’da 104 gün, Frankfurt-Höchst, Herten ve Torcy’de 365’er gün ölçtük. Yalnız Weil am Rhein sayfasında kaynak olarak Diyanet yazıyor. Diğer üç yerel takvimde hesap ayarları belirsiz. Bu nedenle 1.199 konum-günü ana puana katmadık.

Torcy’de 13–19 Haziran verisiyle 1 Temmuz–31 Aralık arasında ±1 dakika içinde imsak 138’den 184’e, yatsı 141’den 184’e çıktı. ±3 dakikada ikisi de zaten 184/184 idi. Birebir eşleşme kaybı yok. Yıllık satırda marttaki 186 vakti koruduk. Bağımsız PyEphem hesabıyla martta 31 öğle yaklaşık bir saat erken görünüyor. Herten’de 365 sabahın tamamı güneşten 30 dakika önce. Frankfurt ve Herten’de düzeltme devreye girmedi. Bu tek etkin örnek 2027 işlevinin başka yıllara açılması için yeterli görülmedi.

## Yerel saat ve küçük takvim farkları

[Diğer 21 yöntemin taraması](../site/calendar/review/other-clocks.json) 9.927 konum-günü kapsıyor. 9.899 günde aynı yönlü, sıfırdan farklı bir 15 dakika katına en az üç vaktin ±3 dakika yaklaşmasını aradık. Aday çıkmadı. 28 Tunus kaydında üçten az vakit vardı. Hiçbirinde saat dönüşümü yapmadık. Ortak fark tek başına saat dilimi hatasını kanıtlamaz.

[Ocak ve haftalık denemede](../site/calendar/review/printed-week.json) ilk yedi günün güneş, öğle ve akşam ortancalarını ayrı aldık. Üçü de aynı olmalı, mutlak fark 2–5 dakika olmalı ve 21 farkın hiçbiri bu değerden bir dakikadan çok sapmamalı. 750 konumdan Hargeisa (−4) ve Pingxiang (+2) bu koşulu sağladı. Sonraki 358 günde bu iki konumda 4.296 vakit ±1 dakika içinde kaldı. [PyEphem](../site/calendar/review/printed-week-solar.json) aynı kaymalarla sonucu tekrarladı ancak Hargeisa akşam ortancası −5 dakika çıktı. Bu deneme saat dilimi düzeltmesi değildir ve ana puana yansımaz.

[Hargeisa kaydı](https://geographic.org/geographic_names/name.php?c=somalia&fid=5774&uni=-4566761) ve [Mapcarta](https://mapcarta.com/Hargeisa) katalog boylamını destekliyor. [Mihrab](https://github.com/MihrabHQ/mihrab-methods/blob/main/docs/diyanet.md) karşılaştırmasındaki yaklaşık 113,38° doğu boylamı [Pingxiang’ın batı sınırının](https://www.weather.com.cn/cityintro/101240901.shtml) (113°35′) dışında. Koordinatları koruduk.

## Amman ve Zerka · Şubat 2026

[Bakanlık takviminde](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf#page=37) şubatın 28 gününü kontrol ettik. 8 ve 10 Şubat önceki örneklemde vardı. [96 benzersiz tarihte](../site/calendar/review/amman-month.json) iki noktalı denemenin ±1 dakika sayıları sırasıyla 95, 96, 95, 96, 89 ve 96 oldu. Merkez hesabının önceki birebir veya ±1/2/3 eşleşmelerinden kayıp olmadı. Doğuşta −2° ile 51, mevcut denemeyle 76 birebir eşleşme var. İki model de 96 günü bir dakika içinde verdi. Bu sonuç resmî açıyı kanıtlamaz.

17, 20, 21, 24, 26, 27 ve 28 Şubat’ta dizindeki akşam vakti, Süveylah için −50′ güneş merkeziyle hesaplanan batıştan dört dakika önce. Özgün sayfayı doğrulayamadığımızdan yedi farkı koruduk. [Havacılık tablosunda](https://carc.gov.jo/sites/default/files/inline-files/GEN_2.7_Sunrise-Sunset_Tables.pdf#page=2) Marka için 92 doğuşun hiçbiri yerel saat yorumuyla ±3 dakikaya girmiyor. UTC varsayımında 91’i giriyor. Bu tablo namaz vakti puanına katılmadı.

## Malezya 2027 · 33 bölge

[13 yeni e-Solat takvimindeki](../site/calendar/review/jakim-extension.json) 28.470 vaktin 26.322’si birebir, tamamı ±1 dakika içinde. [JUPEM noktalarıyla](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=174) bağımsız PyEphem kontrolünde 26.240 birebir, tamamı ±1 dakika içinde. 16 ek katalog konumunda 12.316 vakit ±1 içine girdi, bu sınırdan çıkan olmadı. 285 birebir eşleşme bir dakika kaydı. Aynı takvimi kullanan konumları bir kez saydığımızda toplam 33 bölgede 72.270 vaktin 62.927’si birebir, 72.265’i ±1 ve tamamı ±2 dakika içinde. Beş fark Selangor sabahlarında kaldı. Bunlar açıkça seçilen bölge hesabının sonuçlarıdır.

[UKAS](https://ukas.sarawak.gov.my/web/subpage/news_view/55803) ve [Bernama](https://www.bernama.com/bm/news.php?id=2649621) 1 Ocak 2027’de Sarawak’ın 12 bölgeye geçtiğini bildiriyor. E-Solat arşiv kodlarıyla eyalet numaraları Miri için SWK02 ve 5, Sibu için SWK04 ve 8, Lubok Antu için SWK06 ve 10, Kuching için SWK08 ve 12. [Müftülüğün sayfasına](https://muftinegeri.sarawak.gov.my/web/subpage/webpage_view/206) doğrudan erişim zaman aşımına uğradı. [İkincil kopyadaki](https://www.24local.com.my/ms/waktu-solat-sarawak-2027/) Miri vakitlerinin 741’i e-Solat’tan bir dakika geç. [Ayrı karşılaştırmayı](../site/calendar/review/sarawak-2027.json) toplam puana eklemedik.

## Diyanet 2027 · İlkbahardan sonbahara

[750 konumun tamamında](../site/calendar/review/spring-week.json) gözlenen 273.587 gün puanda kaldı. [Doğrulanmış saatleri](../site/calendar/review/verified-clocks.json) kullandık. Altay ve Pingxiang farklarını koruduk. İlkbahar tahmini hemen önceki yedi güne bakıyor. Yaz ve sonbaharda, modelde imsak geçişi bulunmayan ilk yedi gün kullanılıyor. Yeterli veri yoksa varsayılan hesap korunuyor.

Asya’da 89.060 gün için imsak 87.859’dan 88.282’ye, yatsı 87.942’den 88.352’ye çıktı. Dünya genelinde ±1 dakikaya 1.194 imsak ve 1.141 yatsı daha girdi. Birebir ve ±1/2/3 eşleşmelerde kayıp yok. Afrika %99’un altında. [JPL ve PyEphem kontrolüne](../site/calendar/review/last-dawn-jpl.json) göre ilkbaharda değişen 355 günün 288’inde −18° geçişi vardı. Bu sonuç, önceki takvim verisiyle yapılan bir tahmindir. Varsayılan hesap ve başka yıllar için kanıt saymadık.

## Afrika · 59 konum, 21.535 gün

[2027 taramasında](../site/calendar/review/africa-points.json) yalnız Abuja ve Hargeisa’da bir dakikayı aşan farklar görüldü. Abuja için [BM’nin şehir noktası](https://ungegn.un.org/dashboard/cities/details?id=244) katalogdan 34,61 km uzakta. 2.190 vakitte 2.128 birebir eşleşme verdi. [Getty’nin idari bölge noktası](https://www.getty.edu/vow/TGNFullDisplay?english=Y&find=&nation=&place=&subjectid=1001862) 1.511 birebir eşleşme verdi. İki noktada da tüm vakitler ±1 dakika içinde. [Aralık 2026](https://namazvakitleri.diyanet.gov.tr/en-US/15600/prayer-time-for-abuja) için BM noktasıyla 175/186 birebir, 186/186 bir dakika içinde. [Bağımsız PyEphem hesabı](../site/calendar/review/africa-solar.json) da iki dönemde bu noktada bir dakikayı aşmadı.

Hargeisa için [şehir servisi](last-dawn.md#independent-signals-from-the-city-detail-service) 337° ve 1.434 km bildiriyor. Küre ve WGS84 üzerinde yuvarlama varsayımlarını değiştirerek 98 senaryo denedik. Boylam farkının güneş saatine olası etkisi −5,00 ile −3,61 dakika arasında. Aralığın ortasını yuvarlayınca −4 dakika elde ettik. Sayfadaki 342° ile aynı uzaklığı kullanınca kayma çıkmadı. 13 kayıttan yalnız bu şehirde servis verisiyle tüm senaryolar bir dakikayı aştı. [Getty](https://www.getty.edu/vow/TGNFullDisplay?english=Y&find=&nation=&place=nation&subjectid=1092713) de katalog boylamına yakın bir nokta gösteriyor. Denemelerden hiçbiri saat dilimi değişikliğini veya katalog noktasının taşınmasını gerektirmiyor. Ana puanda ham farkları koruduk.

### Kingston’da yalnız geçmiş günlerle sabah tahmini

[Merkez](https://kingstonmuslims.ca/prayer-timings/) 15° belirtiyor. [32 aylık denemede](../site/calendar/review/kingston-rolling.json) önceden incelenen 749 gün de dahil 973 sabah var. Yaz saati geçişindeki tekrar bilgisini ancak ertesi gün kullandık. [9 Mart 2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-March-2025.pdf) tahmini iki dakika erken kaldı. ±1 dakikada varsayılan 761, tahmin 972, sabah geçişine 60 saniye sınırı koyduğumuz tahmin 898 eşleşme sağladı. ±3 dakikada varsayılan zaten 973 sabahın tamamını karşılıyor. Kingston’da 14, [London, Ontario](https://islamiccentre.ca/prayer-times/) örnekleminde sekiz birebir eşleşme değiştiği için varsayılanı koruduk.

### Fas kataloğu ve ilk hafta

Bakanlığın [ekim](https://www.habous.gov.ma/data/horaires-2026-10.js), [kasım](https://www.habous.gov.ma/data/horaires-2026-11.js) ve [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) dosyalarında 16 katalog noktasının 15’i Arapça adıyla eşleşti. Salé için ayrı satır bulunamadı. Rabat verisini kullanmadık.

[Şehir sonuçlarında](../site/calendar/review/morocco-catalog.json) 1 Ekim varsayılan hesapla, 2–7 Ekim ilk günün doğuş ve akşamından türetilen açılarla, 8 Ekim’den sonrası ilk haftayla hesaplandı. ±1 dakikada doğuş 355’ten 1.369’a, akşam 1.147’den 1.378’e yükseldi. Diğer dört vakitte 1.380 eşleşmenin tamamı korundu. Doğuşta 11 şehir ayrı ayrı 91/92’de kaldı. Aynı dönemde geliştirilen bu deneme tüm mevsimleri doğrulamıyor.

### Moonsighting yerel ikindi denemesi

[Komitenin gölge tarifi](https://www.moonsighting.com/how-we.html) ve [saat açısı hesabıyla](https://praytimes.org/docs/calculation) karşılaştırdık. Öğle deklinasyonunu sabit tutan formül 2027’de 7.665 ikindiye ±1 dakikada uydu. Güneş merkezinin öğleyin ufkun altında kaldığı 815 günü bu matematiksel uyuma dayanarak gerçek gölge kabul etmedik.

[Yıllık denemede](../site/calendar/review/moonsighting-asr.json) 2027’de 21 konumda 6.725 olan eşleşme 6.748’e çıktı. 1.004 takdir ikindisinin 917’si tolerans dışında kaldı. 2025, 2026 ve 2028’de Longyearbyen ve Sveagruva’da 56 ek eşleşme kazandık. [Hesap ve doğrulama](moonsighting.md#local-afternoon-shadow-and-fixed-declination) mevcut yöntemden ayrı. Doğru ikindi sırası ve diğer vakitler korundu.

### 2027 Selangor ve WLY01 sınır noktaları

[On bölgenin karşılaştırması](../site/calendar/review/selangor-boundaries.json) için 365 gün boyunca Selangor’da ilçe bazında 1.614, WLY01’de 208 harita noktası kullanıldı. Hesaplanan 665.030 nokta-gün, 3.650 takvim gününün farklı noktalarda tekrarıdır. WLY01’de 2.190 vakit de bir dakika içinde kaldı. Selangor’da sabah 3.280/3.285’ten 3.271/3.285’e düştü. Ek dokuz kaybın tamamı Klang’da. Toplam 298 birebir eşleşme kayboldu ve 296 yeni birebir eşleşme kazanıldı.

[Klang takvimi](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/KLANG-.pdf) ile batı noktasındaki [18° geçişi](https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/) arasında 20 Ekim’de PyEphem ile 61,61 ve DE421 ile 61,48 saniye, 18 Kasım’da 60,92 ve 60,77 saniye ölçtük. [14 tarih ve iki hesap](../site/calendar/review/selangor-crossings.json) bu harita noktalarıyla sınırlıdır. Resmî noktalar doğrulanmadığı için koordinatları ve hesapları koruduk.

### Altay, Moğolistan (AP9XQ)

2026 havacılık eki UTC+7, IANA ise bu şehir için UTC+8 gösteriyor. Havalimanındaki [1.460 UTC kaydının](../site/calendar/review/altai-utc.json) 1.428’i PyEphem ile birebir, tamamı bir dakika içinde uyuştu. Bu test yerel saati belirlemiyor. 15, 22 ve 29 Aralık 2026 için Ulan Batur saatli kış tarifesiyle yolcu tarifesinde Altay varış ve kalkışı aynı (15.10 ve 15.55). Hovd’da yolcu tarifesi bir saat erken (09.00 ve 09.40). Yolcu sayfaları değişiyor. Ocak 2027 için aynı karşılaştırma doğrulanamadı.

[ZMAT §3.2](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) · [IANA](https://data.iana.org/time-zones/tzdb/asia) · [ATFM](https://atfm.ncac.mn/wp-content/uploads/2026/12/2026-2027-W-%D3%A9%D3%A9%D1%80%D1%87%D0%BB%D3%A9%D0%BB%D1%82_5-%D0%BE%D1%80%D0%BE%D0%BD-%D0%BD%D1%83%D1%82%D0%B0%D0%B3.pdf#page=1) · [OM41](https://flyteam.jp/en/airline_route/ubn_lti/flight_schedule) · [OM42](https://flyteam.jp/en/airline_route/lti_ubn/flight_schedule) · [OM31](https://flyteam.jp/en/airline_route/ubn_hvd/flight_schedule) · [OM32](https://flyteam.jp/en/airline_route/hvd_ubn/flight_schedule)

[2027 senaryosunda](../site/calendar/review/altai-reference.json) yalnızca [Diyanet 15521](https://namazvakitleri.diyanet.gov.tr/en-US/15521/prayer-time-for-altay-govi-altay) saatlerini UTC+7 olarak yorumladığımızda 2.190 vaktin tamamı bir dakika içine giriyor. Bu varsayımı ana puana katmadık. Konum kimliği, hesaplanan UTC anları ve paydalar aynı kaldı.

### Austin · sınırlandırılmış baskı deneyi

[ICGA Eylül 2025](https://austinmosque.org/wp-content/uploads/2025/01/Sep-2025.pdf) çizelgesinde 2, 5 ve 13 Eylül sabahlarını bir dakika içine getirdik. [Deney](../docs/regional-controls.md#austin-print-comparison-for-2025) koordinatı basılı beş ayda 20 sabahı bir dakika ileri aldı. Birebir 65 → 82, ±1 dakika 145 → 148. Birebir kayıp yok. Diğer yedi ayda aynı noktayı varsayarsak ±1 dakika 205 → 213. Hesaplanan sabahlar her iki grupta da DE421 ve PyEphem geçişlerinden 54 saniyeden az uzaklıkta. Aynı örneklemle seçtiğimiz bu kuralı ana ISNA puanına katmadık.

### Austin · Mart 2025 saat kontrolü

[ICGA](https://austinmosque.org/wp-content/uploads/2025/01/Mar-2025.pdf) çizelgesinin 12, 14, 16 ve 17 Mart sabahları varsayılan noktadaki DE421 geçişinden 100, 97, 94 ve 93 dakika önce. Aynı satırlarda yatsı en fazla bir dakika farklı. [Saatler 9 Mart’ta ileri alındı](https://www.timeanddate.com/time/change/usa/austin?year=2025). Her bir günün altı vaktini birlikte kaydırınca bile bu dört günün en büyük hataları sırasıyla en az 60, 61, 48 ve 61 dakika. [North Austin](https://namcc.org/wp-content/uploads/2025/02/Ramadan-Calendar-2025.pdf) (dizin kopyası, doğrudan bağlantı 404 döndü) ve [Brushy Creek](https://icbrushycreek.org/timings/Ramadan_2025.pdf) çizelgeleri yalnızca bölgesel kontrol. [Altı günün farkları](../site/calendar/review/austin-march.json) asıl karşılaştırmada korundu.
