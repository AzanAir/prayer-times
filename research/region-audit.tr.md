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

[Ayrı astronomi kontrolü](../site/calendar/review/dawn-inspection.json) 13 konumdaki 18.993 günü kapsıyor. DE421’in geçiş bulduğu 14.315 gecenin tamamında yuvarlanmış saat 60 saniye içinde kaldı. Bir gecede sonuç belirsiz kaldı, DE421 o gece geçiş bulmadı. Diğer sekizi geçiş olmayan gecelerdendi. İlk 836 vakitlik örneklemde ±3 dakika içindeki fiziksel eşleşme 784/800’den 800/800’e çıktı. Deneme için kullanılan konumlar geniş taramaya da dahil. Bu, Diyanet’in yayımladığı saatlere ilişkin bir puan değil. Aihui’de denemenin saatlerini bu 320 astronomik değerle değiştirmek ±3 dakikada 35 takvim eşleşmesini kaybettirirdi.

### Güney yazı, 2025–28

Punta Arenas, Ushuaia ve Río Gallegos için 4.383 şehir-günü tarandı. Mevcut 3.543 tam takvim korundu. Eksik 840 günde yerel dört gündüz vaktinin 3.360’ı da aynı paylar uygulandığında PyEphem ile ±3 dakika içinde kaldı. JPL DE421 ve PyEphem’in bulduğu 3 imsak ve 107 yatsı geçişinin tamamı eşleşti. Sınırdaki 20 Ocak 2025 ve 20 Kasım 2027 Punta Arenas ile 27 Ocak 2026 Ushuaia yatsılarında fiziksel geçiş saptandı. Takdir edilen vakitlere resmî uyum puanı verilmedi. [Deneme](calendar-audit.md#southern-twilight-202528) · [Sayısal sonuçlar](../site/calendar/review/southern-twilight.json)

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

[JAKIM’in yayımladığı karar](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) Jeli için Pos Dakoh’u doğruluyor. [İstasyon ile köyün ayrımı](kelantan58.md) ve [yatsıya özel karşılaştırma](../site/calendar/review/isha58.json) aynı 2022–27 günlerine dayanıyor. İlk iki şehir noktasında üç dakika içinde 3.131 yatsı vardı. Açıkça seçilen bölgeyi yalnız yatsıya uygulayınca 4.382 yatsının tamamı bir dakika içinde kaldı, bunların 4.024’ü birebir eşleşti. Kalan vakitleri ve elle seçilen ikindiyi koruduk. Bu seçenek coğrafi sınır tespiti yapmıyor. Tekrar çalıştırmak için özel arşivle `node research/isha58.mjs`, yalnız özet ve hesaplayıcı denetimi için `node --test test/isha58.test.mjs` kullanılır.

[16 yıllık bölge takvimi](../site/calendar/review/kelantan-years.json) ile [tekrar çalıştırma adımları](calendar-audit.md#kelantan-annual-replay-and-change-of-dawn-criterion). 2022–26’da her bölge ve yıl için altı vaktin her biri ±1 dakika içinde %99’u geçti. 21.912 vaktin 21.900’ü bu sınırda. Kalan 12 farkın tamamı 2022’de. Yedi fark yaklaşık 12 saat, dört sabah vakti imsak uyarısıyla aynı veya ondan erken, 2 Ocak’ta KTN02 öğlesi 23.09. Bu satırların tamamı puanda tutuldu. 2027’yi de kapsayan ayrı kontrolde 4.382 yatsının tamamı 17° ile ±1 dakika içinde. Aynı noktalarda 18° ile yalnızca 82 yatsı ±3 dakika içinde. Bu inceleme şehir karşılaştırmasının puanını değiştirmiyor.

[Kelantan Müftüsü’nün duyurusunda](https://www.malaysiakini.com/news/521867) sabahın 19°’den 18°’ye geçiş tarihi 24 Nisan 2020. Bağımsız PyEphem hesabında 1–23 Nisan günlerinin tümü KTN01’de 19° ile, KTN02’de 18° ile ±1 dakikada eşleşti. Erken geçiş için ayrı karar doğrulanamadı. 2021’de yaklaşık 12 saat farklı 22 kayıt var. [2020 karşılaştırmasında](kelantan84.md) yalnız KTN02’de 1–23 Nisan tam bölge hesabının dışında. 2021 için her iki bölgenin tam takvimi yalnız araştırmada gösteriliyor.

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

## 0.5.0 sonrasındaki ek kontroller

[Kaynaklar ve tekrar testi](calendar-audit.md#supplemental-checks-after-050) · [Ek takvimler](../site/calendar/review/additional-calendars.json) · [Diyanet deneyi](../site/calendar/review/combined-forecast.json)

Bu ölçümleri yukarıdaki sürüm tablosuna eklemedik. Oakbrook Terrace’ta iki adres tahmini aynı 61 günü temsil ediyor. 366 vaktin 122’si birebir, tamamı ±1 dakika içinde. Cakarta’da sekiz ek gün mevcut arşivi doğruluyor. Ramazan dahil 38 günü kontrol ettik. 327 günün doğrudan teyidi eksik.

Malezya SGR01’de 2020 ve 2021 için açık bölge seçimiyle 4.386 vaktin tamamı ±1 dakika içinde. 2022’de 106 doğuş iki dakika farklı olduğu için o yıl deneme kapsamında kaldı. WLY01’de 2021 federal cetveli ile API arasındaki iki farkı API sonuçlarında koruduk.

Diyanet’in 2027 takviminde 750 konumu ve 273.587 konum-günü yeniden hesapladık. Doğrulanmış saat dilimi düzeltmelerini her iki hesapta da uyguladık. Önceki takvim günlerini kullanan birleşik denemede 1.296 imsak ve 1.159 yatsı daha ±1 dakika içine girdi. Altı vakit arasında en düşük ±1 oranı Asya’da %99,20, Okyanusya’da %100 ve dünya örnekleminde %99,42 oldu. Aynı yıl üzerinde geliştirdiğimiz bu deneme için başka bir yılda doğrulama gerekiyor.

### 2025 bölge karşılaştırması ve Kedah kontrolü

[2025’te 12 bölge](../site/calendar/review/malaysia-annual25.json) için 26.280 vakti tekrar hesapladık. Şehir noktalarıyla 20.757, açık bölge seçimiyle 26.278 sonuç ±1 dakika içinde. Bölge hesabıyla her bölgenin her vaktinde en az 364/365 eşleşme var. Bağımsız PyEphem de Perlis’te aynı iki farkı buldu. 1 Mart’ta kaynak sabahı 18.23 veriyor. 21 Mart doğuşu üç dakika erken. Bu iki kaydı puanda tuttuk. Şehir yerine bölge seçmek 476 birebir eşleşmeyi değiştiriyor. Otomatik seçim ve katalog kimlikleri değişmedi.

[Kedah’ta ikindi](../site/calendar/review/seasonal-controls.json) için 2025’te dört bölgede 1.460/1.460 eşleşme bulundu. Aynı aylık kural 2027’de KDH02 ve KDH05’te 678/730 verdi. 52 sapmanın 51’i KDH01 ile farkın ay içinde değiştiği dönemlerde. [Alternatiflerin](calendar-audit.md#kedah-monthly-controls) tamamında daha önce doğru olan vakitler kaybedildi.

### Asya ve Kingston için ek kontroller

2027 Asya örnekleminde önceki takvim günleri olmadan referans gecesi oranını üç konumda değiştiren denemede imsak 88.209/89.060, yatsı 88.266/89.060 oldu. Klyuchi için ek mesafe bilgisi gerekiyor. 50 aday konum-yılın 47’sinde takvim teyidi yok. Mesafe koşulunu kaldırıp 30 yay saniyesi eşiği kullandığımızda Asya dışında ±1 dakika içinde kalan 890 imsak ve 837 yatsı kayboldu. Bu deneme başarı tablosuna dahil edilmedi.

[Kingston](https://kingstonmuslims.ca/prayer-timings/) takvimlerinde 26 PDF kaydını kontrol ettik. Birden çok sürümü olan 334 günün altı vakti değişmedi. Bu günler 138 sabah sapmasının 114’ünü kapsıyor. Ortak öğle merkezine göre simetrik iki çift varsayımı sabit paylarla bile en çok 346 günü birebir açıklayabiliyor. Bu, ±1 dakika uyumuna sınır koymuyor.

### Hareketli Güneş ile referans gecesi

[Yeni seçenek](../docs/regional-controls.md#moving-sun-reference-night) takvim saati, konum kimliği veya Kâbe uzaklığı kullanmıyor. Yalnız deneysel dünya profilinde seasonal ile seçiliyor. [750 konumun tamamında](../site/calendar/review/moving-sun.json) 2027’nin 273.587 konum-gününü yeniden hesapladık.

| Örneklem | İmsak ±1 | Yatsı ±1 | Konum-gün |
|---|---:|---:|---:|
| Asya | 88.320 | 88.369 | 89.060 |
| Okyanusya | 10.220 | 10.220 | 10.220 |
| Dünya | 271.177 | 271.545 | 273.587 |

Bugt, Klyuchi, Höshööt ve Namir’de 465 imsak ve 435 yatsı değişti. ±1 dakikada kazanım 461 imsak ve 427 yatsı. Birebir ve ±1/2/3 dakikada eşleşme kaybı yok. 2027 verilerini kural seçiminde de kullandık. [12 yıllık tarama](../site/calendar/review/moving-screen.json) ve [iki bağımsız Güneş hesabı](../site/calendar/review/moving-crossings.json) yalnız astronomik geçişleri ve vakit sırasını sınadı. Diğer yıllardaki kurum uyumu henüz bilinmiyor.

### 2025 Malezya kapsamı

[15 ek bölgede](../site/calendar/review/malaysia-extra25.json) 32.850 vaktin 32.849’u ±1 dakika içinde. 16 Eylül’de SGR03 ikindisi iki dakika erken. İlk 12 bölgeyle birlikte 27 bölgede 59.127/59.130 uyum var. Her bir bölgenin her vaktinde en az 364/365 eşleşme var. KDH02 ve KDH05 bu kapsama girmiyor. İkindi ay sınırını ekinoksta değiştirmek 13 bölge-yılda 35 eşleşme kazandırıp 41 eşleşme kaybettirdi.

### Kingston aktarım kontrolü

Her sütuna ayrı Güneş konumu seçmek, 2026’da bir ayı dışarıda bırakıp kalan 11 ayla tahmin ettiğimiz 12 denemede 2.190/2.190 uyum sağladı. Yılın tek sıra numaralı 183 gününde seçilen ayrı ayar 2025’te 64, 2022’de 21, Ocean County’de 88 sabah eşleşmesi kaybetti. Kingston’ın 2026 takviminde 157 sabah, geometrik 15° geçişine bir dakikadan uzaktı. Bu ayarları genel hesaba aktarmadık.

### Aynı kural başka takvimlerde çalışıyor mu?

[Vakit bazında karşılaştırma](../site/calendar/review/transfer.json) ve [kaynaklar](calendar-audit.md#testing-a-calendar-rule-on-other-dates-and-places) ana puandan ayrı tutulur. Kingston 2026 için seçilen altı hesap anı kütüphanenin Güneş konumlarıyla 1.715 birebir ve 2.190/2.190 ±1 verdi. Diğer yıl ve merkezlerde 9.825 vakitte 95 kazanım ve 630 kayıp nedeniyle genel ISNA değişmedi. Şubat 2025 Lizbon örneğinde iki hesap da 168/168. Tahran Üniversitesi 1405 tablosunun dört ortak sütununda 1.460/1.460. Karaçi’de iki ayrı yayıncıda 57 farklı öğle birebir tuttu. Kurumun eksik sütunları bu kaynaklardan doldurulmadı.

Singapur 2023 takviminde aynı yerel kural 2.190/2.190 verdi. Bir dakika içinde 284 kazanım ve sıfır kayıp var. 108 birebir vakit bir dakika kaydı. 2025 ikindi gecikmesi yalnız 2025’te kalıyor.

### Bölgesel kuralların sınırları

- [Cleveland](https://firstclevelandmasjid.org/prayer-times) 2026 takviminde merkez noktasında altı vakit ayrı ayrı 365/365. Aynı takvim şehir noktasında 11 ikindiyi kaçırıyor. [Altı merkezdeki 2.673 sabahın](../site/calendar/review/isna-limits.json) 72'sinde seçilen noktada hem iki ayrı 15° geçişine 60 saniye hem de basılı saate bir dakika içinde kalan tam dakika bulunmuyor. Bu günlerin 62’si Kingston 2026, 10’u Kingston 2024. Önceki yedi sabahı kullanan deneme 38 yeni eşleşme verdi. Hepsi Kingston’da.
- [SGR01](../site/calendar/review/selangor-sensitivity.json) için 4.598 nokta çifti her yıl ayrı %99’u tutturuyor. En az kayıp veren çift bile 816 birebir sonucu bozuyor. 2022 doğuş açığı sürüyor.
- [Diyanet üç öğle denemesinde](../site/calendar/review/three-noons.json) 2027 başındaki üç öğle farkıyla Pingxiang ve Hargeisa’da 4.087 vakit ±1 içine girdi. Her gün yeniden seçmek Abuja’da iki kayıp verdi. Önceki basılı vakitlere bağlı tahminleri genel başarıya eklemedik. Altay’ın saat uyuşmazlığı açık.

### Yerel seçeneklerin başka takvimlerde sınanması

[Kingston](https://kingstonmuslims.ca/prayer-timings/) 15° bildiriyor. Yansıma denemesini kurum doğrulamadı. Bu deneme Ocean County’de 125 sabahı ±1 dakika dışına çıkardığı için genel kurala taşınmadı. [Moonsighting](https://www.moonsighting.com/pray.php) için dört şehirde üç seçeneği ayrı ayrı eşlediğimizde 1.460 farklı şehir-günde 26.280 vaktin tamamı ±1 dakikada kaldı. Önceden birebir eşleşen 10 vakit değişti. Bu sonuç varsayılan hesabın puanına eklenmedi.

KDH02 ve KDH05’te ikindi dışındaki beş vakitte 14.551/14.610 eşleşme var. KDH05’te 2026 için yönlü yuvarlama altı vakti kurtarırken 38 eşleşmeyi bozdu. Amman’da [üniversite takvimi](https://www.aau.edu.jo/ar/node/9791) altı akşamda dizinden 8–9 dakika farklı. 17 Şubat yok. Yedi kaydı da açık bıraktık.

[Güney denemesi](../site/calendar/review/southern-extended.json) 2025–36 arasında 10.631 tam günü korudu. Önceden eksik 2.518 günde altı yeni geçiş ve 52 komşu takdir vakti değişti. En kısa gece aralığı 58 dakikaya indi. [9.600 yapay sınır örneğinin](../site/calendar/review/tangent-grid.json) 2.400’ü belirsiz kaldı. 3.600 geçişin tamamı PyEphem’e göre 60 saniye içinde. Diğer 3.600 durumda geçiş yoktu. Bu sonuçlar resmî takvim uyumuna katılmadı.

### SGR01 ve WLY01 doğuş sırası

[2.557 günlük eşleştirmede](../site/calendar/review/selangor-paired.json) her bölgenin üç noktasındaki en erken doğuşu karşılaştırdık. [Selangor Müftülüğü](https://www.muftiselangor.gov.my/soalan-lazim/) doğuşun aşağı yuvarlandığını açıklıyor. Aynı işlem iki bölgede de uygulanırsa 2022’de SGR01’in 11–51 saniyelik önceliği yuvarlanınca sıfır veya bir dakikaya dönüşür. Ortak bir düzeltme her gün değişse de sonuç bu aralıkta kalır. Oysa SGR01 takviminde 48 gün daha geç, 87 gün iki dakika daha erken. Diğer beş vakit 364 gün aynı. 135 çelişki iki bölgenin farkında 10 saniye belirsizliğe izin verildiğinde de sürüyor. Bu sayı kütüphanenin tek bölgedeki 106 tolerans kaybıyla toplanamaz.

Kalan altı yılda toplam 11 çelişki var. 2021’de [federal basılı takvimi](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf) kullanınca üç çelişki bire iniyor. Ham API verileri korundu. 2022’ye özgü bir koordinat ya da sabit süre değişikliği için kanıt yetersiz.

### Güneş hareketi ve gece yarısı geçişi

`moving-sun-first` seçiminde referans oranı değiştiğinde ikinci kural uygulanmıyor. [2027 takvimlerinde](../site/calendar/review/combined-transition.json) beş konumda toplam 499 imsak ve 427 yatsı daha ±1 dakikada. Önceki birebir veya ±1/2/3 eşleşmelerde kayıp yok. Asya’da 89.060 günde 88.358 imsak ve 88.369 yatsı, Okyanusya’da 10.220 günde her vakit 10.220 eşleşme verdi. Altay’ın tartışmalı farkını koruduk. Arşiv aynı yıl üzerinde geliştirilen kuralın başka yıllara aktarılabileceğini göstermiyor.

[2025–36 kontrolü](../site/calendar/review/combined-screen.json) 3.060 kuzey konumunda 13.411.980 güneş gününü kapsıyor. İki kuralı üst üste uygulamak sekiz konum-yılda yeni bir saat üretti. Öncelik kuralıyla bu durum kalmadı. 31.782 gün değişti. Değişen günlere komşu yatsı ve imsak arasında en az 152 dakika kaldı. Sekiz çakışma için resmî takvim yok. Aihui’de 14 Temmuz 2027 imsak tahmini önceki akşam 23.43 ve fiziksel geçiş yok. Seçenek varsayılan değil.

### ISNA için önceki beş sabah

[Kingston](https://kingstonmuslims.ca/prayer-timings/) iki vakit için 15° bildiriyor. [FCNA](https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/) ABD için 15°, Kanada için 13° öneriyor. Kingston hesabında kurumun beyanını esas aldık. İki kaynak da aşağıdaki tahmin kuralını önermiyor.

[Altı merkezde 2.673 sabah](../site/calendar/review/isna-prior.json) için önceki beş basılı saatin hesapla farkına baktık. Beş fark aynı yöndeyse, hiçbiri üç dakikayı aşmıyorsa ve en az biri bir dakikadan büyükse ortancayı en çok iki dakika uyguladık. Gün atlandığında geçmiş sıfırlandı. Yaz saati değişimlerinde her gün kendi saat dilimi farkıyla karşılaştırıldı.

Varsayılan 2.458 eşleşmeden 2.650’ye çıktık. Bu 192 ek eşleşmenin tamamı Kingston’da. Ancak 247 tahmin bağımsız 15° geçişine bir dakikadan fazla uzak. Pencere uzunluğunu diğer merkezlerle seçince toplam 2.640, yalnız önceki yıllarla seçince 2.613 oldu. Beş günlük denemeyi kütüphanenin ham geçişine 55 saniyeyle sınırlamak 2.559 eşleşme verdi. Birebir veya ±1 kayıp olmadı. 251 ek Austin sabahını koordinat ve açı teyidi bulunmadığı için ana puana katmadık. Bu çalışmayı varsayılan hesaplamaya taşımadık.

### Malezya 2025 katalog karşılaştırması

[29 konumu](../site/calendar/review/malaysia-catalog25.json) 24 bölge takvimiyle karşılaştırdık. Şehir noktası 46.083/63.510, açık katalog bölgesi 63.507/63.510 vakitte ±1 dakikada kaldı. 17.424 kazanç, bu eşikte sıfır kayıp var. 888 birebir eşleşme bir dakika değişti. Kuala Lumpur’da WLY01 ile 735 ek eşleşme elde ettik. Aynı takvim birden fazla kayıt için kullanılabildiğinden bu sayıları 27 bölge toplamına eklemiyoruz.

Perlis’te 1 Mart sabahı kaynakta 18.23 görünüyor. 21 Mart doğuşunda şehir iki, bölge üç dakika geç. Klang’da 16 Eylül ikindisi iki hesapta da iki dakika erken. [WLY01](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL-WAKTU-SOLAT-WPKLPTJ-2025.pdf), [SGR01](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon1-tahun2025.pdf) ve [SGR03](https://www.muftiselangor.gov.my/wp-content/uploads/2024/11/zon3-tahun2025.pdf) basılı takvimlerinin her biri [JAKIM](https://www.e-solat.gov.my/) ile 2.190 vakitte aynı. SGR01 yalnız açık bölge koduyla seçiliyor. 2027 ilçe ayrımı korundu.

### Kingston ve Cleveland

[Kingston](https://kingstonmuslims.ca/prayer-timings/) için 2026’da altı vakte ayrı hesap anı seçen model, aynı merkezin 2025 örnekleminde 24 eşleşme kazanıp 106 eşleşme kaybetti. [Cleveland](https://firstclevelandmasjid.org/prayer-times) merkezinin 2026 çizelgesinde standart ISNA her vakitte 365/365 verdi. Kingston ayarı 32 sabahı ve 8 ikindiyi iki dakika uzağa taşıdı. [Bu kontrol](../site/calendar/review/transfer.json) ilk 9.825 ölçümün dışında. Şehre bağlı otomatik geçiş eklemedik.

### İkindi gölgesinin hesaplandığı an

[21 yazılım profilinde](../site/calendar/review/asr-epochs.json) yerel pay ve yuvarlamaları koruyunca PyEphem ile 7.665 ikindinin tamamı bir dakika içinde. 7.376 sonuç birebir eşleşti. [Islamic Network](https://1x.ax/islamic-network/libraries/prayer-times) kodundaki iki tarih hesabını [USNO](https://aa.usno.navy.mil/faq/sun_approx) yaklaşımıyla sınadık. Öğle gölgesini arşiv yanıtındaki saatle hesaplayan deneme ertesi günün Güneş konumunu kullandı. AlAdhan ile tümü ±1 dakika içinde kalsa da bağımsız gölge hesabında 1.418 kayıp verdi. Sunucudaki giriş saatini ve kod sürümünü doğrulayamıyoruz. Kurum takvimi puanları değişmedi.

### Kuala Lumpur ve Labuan kataloğu, 2020–24

[İki kayıt için bölge hesabı](../site/research.html?lang=tr#federalStudy) toplam 21.924 vaktin 21.923’ünü ±1 dakikada karşıladı. Kuala Lumpur’da 3.781 kazanım var. Labuan’da ±1 dakika sonucu değişmedi. İki şehirde de bu eşikte kayıp yok, ancak 823 birebir eşleşme bir dakika değişti. [2021 Kuala Lumpur takvimine](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf) göre [e-Solat](https://www.e-solat.gov.my/) 11 Şubat ve 20 Mart doğuşlarını on ve altı dakika, 23–24 Ocak akşamını bir dakika erken gösteriyor. İki kaynağı ayrı değerlendirdik. [Labuan’da 28 Aralık 2020](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/Jadual-Waktu-Solat-LBN-2020.pdf#page=13) ikindi farkı tek vakitle sınırlı. Saat dilimini değiştirmedik, farkı koruduk. SGR01 için 2022 doğuş sorunu açık.

### Diyanet için her şehirde ayrı %99 denetimi

[Tam yıl karşılaştırmasında](../site/research.html?lang=tr#fullYearStudy) 365 günün her vakitte en az 362’si tutmalı. 750 konumun 748’i tam. Nuuk ve Inuvik’in mevcut günlerini bölge toplamında tuttuk. Varsayılan 708 konumda, moving-sun-first 713 konumda altı vakti birden ±1 dakika içinde %99’a taşıdı. Asya’da 235 konumdan 240’a çıkıldı. Altay ve Pingxiang 4.131 farkın 4.120’sini oluşturuyor. Okyanusya’da 28 konumun tamamı geçti. Ülke kodu NA olan Namibya ile aynı kısaltmayı kullanan Kuzey Amerika’yı saat düzeltmelerinde ayırdık.

[Selangor’un tek bölgeli süre kontrolünde](../site/calendar/review/selangor-duration.json) 2022’de 182 gün, diğer altı yılda toplam iki gün 10 saniye genişletilmiş yuvarlama aralığı dışında kaldı. Aynı saat kayması doğuşla akşam arasındaki süreyi değiştirmez. [Kingston merkezinin ekranındaki nokta](../site/calendar/review/kingston-board.json) ile 5.100 vakit aynı dakikada kaldı. [Kaynaklar ve tekrar adımları](calendar-audit.md#duration-within-selangor-and-a-second-kingston-point).

### Austin, Pingxiang ve Raub

[Austin 2024](../site/research.html?lang=tr#austin24Study) için 12 aylık PDF’yi iki ayrı yöntemle okuduk. Koordinatı basılı 149 günde standart ISNA sabah hesabı 143, baskı denemesi 149 kez ±1 dakikada kaldı. Koordinatın görünmediği 217 gün ayrı kaldı. Önceki güne ihtiyaç duyulmuyor. Tahmin ibadet saatini değiştirmiyor.

[Çin’de 28 konum](../site/research.html?lang=tr#chinaNoonStudy) için DE421 ve PyEphem öğle geçişleri 0,15 saniyeden az ayrıldı. Jiangxi Pingxiang’da 365 günün yalnız 29’unda takvim, geçiş ve beş dakika pay toplamına 90 saniye yakındı. Diğer 27 şehirde 9.855 günün tamamı bu sınırdaydı. [Raub denemesinde](../site/research.html?lang=tr#raubRows) 2022’de başarılı olan beş yakın nokta diğer altı yılda 611–662 sapma verdi. [Kaynak ve yöntemler](calendar-audit.md#chinese-meridian-crossings-and-altai-time).

## Asya ve Okyanusya için 2027 imsak ve yatsı kontrolü

[272 konumun 99.280 gününde](../site/calendar/review/twilight-inspection.json) iki geçişten 196.033’ü oluştu. Tümü PyEphem ile ±1 dakika içinde. Kalan 2.527 geçiş iki hesapta da yok. [JPL DE421](../site/calendar/review/twilight-jpl.json) ile ayrıca sınanan 22 farkta astronomik dakika birebir aynı. Takdir yerine her yerde astronomik geçiş kullanmak Asya’da 4.532 imsak ve 9.629 yatsıyı, Okyanusya’da 48 yatsıyı tolerans dışına çıkarıyor. Varsayılan hesap korunuyor.

[11620 arşiv doğrulamasında](../site/calendar/review/askeran-comparison.json) yalnızca karşılaştırma noktasını Xankəndi’ye taşıdık. Əsgəran kimliği 64C6Y aynı kaldı. Hareketli Güneş denemesinde Asya’da imsak 88.358’den 88.369’a çıktı. Bu ayrı sonuç, [ilk ölçümün](../site/calendar/review/combined-transition.json) yerini almıyor. [Tekrar adımları](calendar-audit.md#2027-twilight-and-district-replay).

## Diyanet · referans sabah ve yerleşim denetimi

[Namir](https://namazvakitleri.diyanet.gov.tr/en-US/15488/prayer-time-for-namir) için doğrulanmış bir saatlik dönüşümden sonra 2027’de 363/365 imsak ve 365/365 yatsı ±1 dakika içinde. [Höşööt](https://namazvakitleri.diyanet.gov.tr/en-US/15485/prayer-time-for-hoshoot-olgiy) için ikisi de 365/365. Referans sabahı belirleyen 2/3 ağırlığını [1.001 farklı değerle sınadık](../site/calendar/review/tangent-weight.json). İki yerde de tümünü tutturabilen 20 değer en az 24 önceki birebir sonucu değiştirdi. Bir yerde birebir toplamını en yüksek yapan katsayılar diğerinde her iki vakitte de %99 altında kaldı. Eşit puanlı seçeneklerin tamamı hesaba katıldı. 0,6 ağırlığı 44 başka konum-yılda 2.281 vakti değiştiriyor. Bu günlerin takvimle uyumu bilinmiyor.

[Kazakistan arşivinde](../site/calendar/review/steppe-points.json) yıllık dosyanın doğrudan bağlantısı eksik. Menüdeki [14949](https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan) ve [14935](https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz) kayıtlarını eski katalog ile karşılaştırdık. [Mapcarta](https://mapcarta.com/N10842133900) noktası bir yatsıyı ±1 içine alıp bir birebir eşleşmeyi değiştiriyor. 1KZ’nin [ilk](https://1kz.pro/kazakhstan/naselennye-punkty/oblast-zhetisu/koksuskiy-rayon/zylikhi-tamshybay-koksuskiy-rayon) ve [ikinci](https://1kz.pro/kazakhstan/naselennye-punkty/pavlodarskaya-oblast/ekibastuz-gorodskaya-administratsiya/karazhar-ekibastuz-gorodskaya-administratsiya) köy noktalarında toplam üç kayıp var. Katalog değişmedi.

## ISNA · Newark, Delaware

[Kurumun açıkladığı 39,6155° K ve 75,7044° B](https://myisd.org/monthly-prayer-timings/index.html) ile [2026 sonuçları](../site/calendar/review/newark-isna.json) yalnızca imsak ve güneş doğuşu için geçerli. Dört ezan sütunu yerel programa bağlı. Kingston ve Newark ayrı ölçümler. ±1 dakikada imsak 364/365 (%99,73), doğuş 317/365 (%86,85). ±2 dakikada iki vakit de 365/365. JPL DE421 ve PyEphem, 24 Kasım’daki −15° geçişinde aynı dakikaya yuvarlanmıyor. Takvimdeki dakikayı seçmek için astronomi motorunu değiştirmedik. Doğuşta −50′ ile iki bağımsız hesap da aynı 48 tarihi kaçırdı. Aşağı yuvarlama toplamı 335’e çıkarıyor ancak daha önce tutan 29 günü kaybettiriyor.

## SGR01 · 2022 belge geçmişi

[MAIS 2019](https://mais.gov.my/wp-content/uploads/2020/06/Artikel-Khas-Bil.7.2019-Mendasari-Ilmu-Falak.pdf#page=1) Gedangsa’yı veriyor. [2021 fetva yanıtı](https://emusykil.muftiselangor.gov.my/index.php/site/jawapan?id=2950) iftarla ilgili. [Bölge takviminin](https://www.masjidsaidinaali.com.my/TakwimZon12022.pdf) oluşturma ve değiştirme metaverileri 7 Ekim 2021’i gösteriyor. Bu tarih yayım tarihini kanıtlamaz. 365 doğuşun tamamı API ile aynı. 106 farkı açıklayabilecek 2022’ye özgü bir doğuş noktası doğrulanamadı.

## ISNA · vakit başlangıcı ile cemaat saatini ayırma

[Kingston](https://kingstonmuslims.ca/prayer-timings/) için 12 PDF’de ICK başlıklarını, [Newark](https://myisd.org/monthly-prayer-timings/index.html) için altı PDF’de Adhan ve Iqama başlıklarını çıkardık. [2.920 saat](../site/calendar/review/isna-columns.json) mevcut arşivle aynı. Bu kontrol örneklemi büyütmüyor. Doğrulanan sütunların özetiyle eşleşmeyen bir veri dosyası karşılaştırma başlamadan reddediliyor.

[Doğuş kontrolünde](../site/calendar/review/isna-date-control.json) Newark’ta yaz saatinde bir önceki güneş gününü alıp istenen tarihin saat farkını koruyarak aşağı yuvarladık. Takvimde 355/365 birebir, 365/365 ±1 eşleşme çıktı. İstenen tarihin DE421 ve PyEphem geçişlerinin ikisinden de 60 saniyeden fazla uzaklaşan 146 sonuç var. Aynı işlem Kingston’da 72, ICNA Chicago’da 21 ve Cleveland’da 66 doğuşu tolerans dışına çıkardı. İmsakta aynı tarih kayması Newark’ta 364/365 yerine 303/365 veriyor. Bu deneme hangi tarihin kullanıldığını kanıtlamıyor.

## WLY01 ve SGR01 · 2020–26 doğuşları

[Üç noktalı hesabın 5.114 bölge-günlük kontrolü](../site/calendar/review/kl-rise.json) WLY01 için federal PDF’lerle 2.557/2.557, e-Solat ile 2.555/2.557 gün ±1 dakika veriyor. [Federal 2021 takvimi](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Jadual-Waktu-Solat-WPKL-PTJ-2021.pdf#page=3) ile iki bağımsız Güneş hesabı da 11 Şubat ve 20 Mart günlerinde aşağı yuvarlanan dakikada aynı. SGR01’in 2022 kontrolünde JPL ve PyEphem 257/365, üç noktalı deneme 259/365 verdi. Diğer altı yılda bütün doğuşlar ±1 dakika içinde. 2022’yi başarıya dahil etmedik.

## Çin · iki Pingxiang

[Arşiv kontrolü](../site/calendar/review/pingxiang-archive.json) iki farklı kaynaktaki toplam 4.380 vaktin doğru illere bağlandığını doğruladı. [Jiangxi](https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times) ve [Guangxi](https://namazvakitleri.diyanet.gov.tr/en-US/12532/pingxiang-gzar-prayer-times) noktalarını yer değiştirince iki şehirde de hiçbir vakit ±3 dakika içine girmiyor. Eski bir [botanik çalışmasında](https://ir.xtbg.ac.cn/bitstream/353005/741/1/The%20relationship%20between%20geography%20and%20climate%20in%20the%20generic-level%20patterns%20of%20Chinese%20seed%20plants.pdf#page=25) Jiangxi için 113,83° doğu verilmiş. Katalog enleminde rakamları değiştirerek 113,38° denendiğinde 2.176/2.190 birebir çıkıyor. Bu kaynak aranan boylam bilindikten sonra bulundu. Diyanet’in aynı belgeyi kullandığı doğrulanamadı. Mevcut noktada 1.930 fark sayılmaya devam ediyor.

## Fark notları nasıl okunur?

[22 yöntemin özetleri](../site/calendar/review/difference-notes.json) 27.812 konum-gün ve 166.187 gözlenmiş vakit içeriyor. Bu sayılar arşiv büyüklüğünü gösteriyor. Yalnızca karşılaştırma amacıyla incelenen örnekler de bu toplama dahil. Farkı hesaplarken AzanAir saatinden takvimdeki vakit girişini çıkarıyoruz. Eksi değer daha erken demek. İlk ve son tarih arasındaki her gün fark olmayabilir. Eksik vakitleri puanlamıyoruz. Grafikte tolerans değişse bile açıklamalar ±1 dakikayı esas alıyor. Cemaatle namaza başlama saatlerini karşılaştırmaya katmıyoruz.

Türkiye ve Almanya örnekleminde bir dakikayı aşan 246 farkın tamamı [Marl-Hamm](../site/calendar/review/marl-hamm.json) için görüldü. Bunların 230’u üç dakikayı da aştı. [Gündüz karşılaştırmasında](marl80.md) 11 noktayı inceledik. [Haltern Belediyesi](https://www.haltern-am-see.de/bso?id=12224&seite=angebot) ve [sınır düzenlemesi](https://recht.nrw.de/system/files/BH/4050-562.htm) komşu belediyedeki noktaları da denememize dayanak sağladı. Diyanet’in hangi noktayı kullandığını doğrulayamadık. [Asya ve Okyanusya denemelerinde](../site/calendar/review/asia-point-bias.json) de mevcut konumları ve puanları koruduk.

Kingston’da [Minaret 4](https://github.com/KamalAbdali/minaret/tree/b6508942c1ae3bf3579f1f942768001cf623a849) kendi koordinatlarıyla 973 sabahın 726’sında, mevcut hesap ise 761’inde bir dakika içinde kaldı. [Güncel takvim](https://kingstonmuslims.ca/prayer-timings/) bu yazılımın kullanıldığını doğrulamıyor. Selangor’da 105 başka doğuş dizisini artık yılları da hesaba katarak 115 biçimde hizaladık. 41.975 döngüsel kaydırmanın hiçbiri SGR01’in 2022 yılını birebir vermedi. Ertesi günün hesabını kullanınca önceki on eşleşme kayboldu. İki denemede de varsayılan hesabı koruduk.

Derlemeden sonra paket dizininde aşağıdaki komutlar çalıştırılabilir. AUDIT her yöntemin işaretli farklarını içeren JSONL dosyalarının dizini, PAIRED ise eşleştirilmiş yerel 2027 Diyanet JSON dosyasıdır. Marl denemesi komşu backend deposundaki arşivi okur.

```sh
node research/difference-notes.mjs "$AUDIT"
node research/marl-hamm.mjs
node research/asia-point-bias.mjs "$PAIRED"
node research/metadata.mjs
```

## Bölge takvimi, basılı saat ve yerel uygulama

[Kota Bharu ve Klang karşılaştırmasında](../site/calendar/review/malaysia-catalog-history.json) beş şehir-yıl için 10.962 vakti sınadık. [Kelantan birinci bölgesindeki](https://www.kelantanlibrary.gov.my/v4/images/download/aktiviti/20240311/imsakiyah.pdf#page=1) Kota Bharu için 2022–24, Klang için [2023](https://www.muftiselangor.gov.my/wp-content/uploads/2023/10/jadual_solat_zon3_tahun2023_v2.pdf) ve [2024](https://www.muftiselangor.gov.my/wp-content/uploads/2023/11/WAKTU-SOLAT-NEGERI-SELANGOR-2024-1445-1446-ZON-3.pdf) takvimlerini kullandık. İsteğe bağlı katalog hesabı bir dakika içindeki eşleşmeyi 8.609’dan 10.956’ya yükseltti. Önceden birebir eşleşen 74 vakit bir dakika değişti. Altı farkın tamamı [e-Solat](https://www.e-solat.gov.my/) KTN01 2022 kayıtlarında. En düşük oran o yılın sabah vaktinde 362/365. Aynı takvimleri bölge çalışmasına ikinci kez eklemiyoruz.

[Tracy Islamic Center](https://www.tracyislamiccenter.org/ramadan2026.pdf) kendi koordinatlarını ve akşam için üç dakikalık ek süreyi belirtiyor. [30 günlük karşılaştırmada](../site/calendar/review/tracy.json) bu kural akşamı 0/30’dan 30/30’a çıkardı. Sabah 28 gün birebir, 30 gün bir dakika içindeydi. Yalnızca arama dizininden okunabilen 2024 belgesini puanlamadık.

[Moğolistan hükümetinin portalı](https://huduu.mn/gobi-altai) UTC+7 bilgisini ilgisiz bir alanda da tekrarlıyor. [31 takvimde](../site/calendar/review/mongolia-offsets.json) boylamdan hesapladığımız ortalama güneş öğlesini hem basılı öğleyle hem doğuş ve batışın orta noktasıyla karşılaştırdık. [Zaman denkleminin](https://aa.usno.navy.mil/faq/eqtime) mevsimsel etkisini hesaba katmak için 20, 25 ve 29 dakikalık sınırlar denedik. Üçü de Altay takvimi için yalnızca UTC+7 ile uyuştu. Bu sonuç 2027’de geçerli yasal saati kanıtlamıyor. [Takvim saati denemesini](../site/calendar/review/altai-reference.json) katalog puanından ayrı tuttuk.

## Kedah ikindisi ve sabah açısı kontrolleri

[KDH02 takvimi](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-02-WAKTU-SOLAT.pdf) Kuala Muda, Yan ve Pendang’ı kapsıyor. 2023–26 için `calculateJakimHistoricalZone({zone: "KDH02", date: "2024-02-29"})` çağrısında yalnızca ikindiye aylık fark uygulanır. Her hicrî ayın seçilen takvim yılı içindeki günlerinde KDH02 ve KDH01’in en geç ikindilerini hesaplayıp birbirinden çıkarıyoruz. En büyük işaretli farkı dakikaya yuvarlayıp ilgili günün hesaplanan KDH01 ikindisine ekliyoruz. Sonuç tahmin olarak işaretleniyor. Hazır vakit kullanılmıyor.

[Denemede](../site/calendar/review/kedah-monthly.json) 1.461 ikindinin tamamı bir dakika içindeydi. 107 yeni eşleşme kazanıldı, 50 birebir eşleşme bir dakika değişti. Altı vakitteki toplam 8.766 sonuçta yalnız 2025 yatsısı üç gün iki dakika farklıydı. 27 Ağustos’ta erken, 30 Kasım ve 5 Aralık’ta geçti. 2023 verisini seçenekler belirlendikten sonra [e-Solat](https://www.e-solat.gov.my/) üzerinden aldık. 2027’de 37 eski ikindi eşleşmesi kayboldu. Bu yıl ile KDH05 kapsam dışında kaldı.

[Kingston](https://kingstonmuslims.ca/prayer-timings/) için [NOAA](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) ve [FAO](https://www.fao.org/4/x0490e/x0490e07.htm) denklemlerini karşılaştırdık. [Hesap sonuçlarında](../site/calendar/review/solar-controls.json) her yıl aynı ay ve gün için tek UTC dakikası seçmenin üst sınırı 922/973. Yıla göre değişen bir denklem bu sınıra tabi değil. Selangor’da ise 2027 sabah farklarını kapatan açı önceki dört yılda 36 birebir eşleşmeyi kaybettirip 24 yeni eşleşme sağladı. [Müftülüğün 18° değerini](https://www.muftiselangor.gov.my/fatwa/pandangan-hukum-syarak-penilaian-semula-nilai-altitud-matahari-di-bawah-ufuk-bagi-penentuan-awal-waktu-solat-subuh-di-negeri-selangor/) koruduk.

[Eski bölge tanımı](https://github.com/eggert/tz/commit/7eb5bf887927e35079e5cc12e2252819a7c47bb0) Moğolistan’daki farkı tek başına açıklamıyor. Eski katalogda Asia/Hovd kullanılan üç kayıttan yalnız Altay’ın arşivi UTC+7 ile uyumlu. Aynı Uliastay şehrini temsil eden diğer iki takvim UTC+8 ile uyuşuyor.

## Sungai Petani, Pingxiang ve ISNA karşılaştırmaları

[Sungai Petani](https://pbt.kedah.gov.my/index.php/latar-belakang-mpsp/) için 5AHSG kaydını 2023–26 döneminde KDH02 bölgesine bağladık. [Dört yıllık karşılaştırmada](../site/calendar/review/kedah-city.json) şehir hesabı 7.380, bölge hesabı 8.763 vakitte bir dakika içinde kaldı. Aynı 8.766 gözlemi ikinci kez puanlamıyoruz. 1.385 yeni eşleşme kazanıldı. 30 Kasım ile 5 Aralık 2025 yatsılarında şehir hesabı bir dakika, bölge hesabı iki dakika geç kaldı. [DE421 kontrolü](../site/calendar/review/kedah-isha.json) bu tarihlerde sekiz noktanın en geç 18° geçişini basılı vakitten 64 ve 65,16 saniye sonra buldu. Tam saniyeye indirilip bir sonraki dakikaya yuvarlandığında iki dakika fark oluşuyor. 27 Ağustos 2025’te iki hesap da iki dakika erken. Bu nedenle zamanları elle değiştirmedik.

[Çin Meteoroloji İdaresi](https://image.data.cma.cn/static/doc/A/A.0012.0001/SURF_CHN_MUL_HOR_STATION.pdf#page=17) ve yerel değerlendirmede Pingxiang için verilen iki istasyon noktası katalogla bir kilometre içinde uyuşuyor. [Uzak noktayı deneyince](../site/calendar/review/pingxiang-station.json) 2.190 vaktin 2.186’sı birebir eşleşiyor. 46,69 kilometrelik bu kaydırmanın coğrafi dayanağı yok. Katalog değişmedi.

[PrayTimes](https://praytimes.org/code) üç sürümde 3.217 sabah için aynı dakikayı veriyor. [Kingston karşılaştırmasında](../site/calendar/review/praytimes-versions.json) yukarı yuvarlama 973 sabahta 836 eşleşme verdi, ancak eski 60 eşleşmeyi kaybettirdi. Diğer yerlerde 2.234 eşleşme 2.223’e düştü. ISNA varsayılanı korundu.

## Takvim farklarının yorumu

Vakit başlangıçlarını karşılaştırıyoruz. Nedeni belirsiz farklar sayımda kalır. Cemaatin ihtiyacını ancak yayıncı açıkça belirtirse gerekçe gösteriyoruz.

* [Kingston 2026](https://kingstonmuslims.ca/prayer-timings/) için 43–45,5° K, 78–75° B aralığında sabit bir noktada doğrudan −15° sabah geçişiyle en fazla 313/365 eşleşme mümkün görünüyor. Bu, [JPL](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile yuvarlama öncesi 90 saniye pay verilen modelin sayısal üst sınırı. Takvimin kuralı henüz bilinmiyor.
* [11620](https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times) için [eski ilçe merkezinin](https://files.preslib.az/projects/azerbaijan/gl2.pdf#page=132) [koordinatı](https://www.gov.pl/attachment/5f97a9da-6250-4675-8496-11d40ca234e7#page=1) ve yuvarlama alanının dört köşesi ayrı ayrı 2.190/2.190 sonucu verdi. Kalede 9, yerel idare noktasında 13 sabah ±1 dakikanın dışında. Takvimin dayandığı nokta doğrulanmadı. Kimlik ve koordinat korundu.
* [KDH05](https://mufti.kedah.gov.my/wp-content/uploads/2024/03/KDH-05.pdf#page=1) için [e-Solat](https://www.e-solat.gov.my/) karşılaştırmasında günlük ve aylık sabahtan geç olanı, ikindide aylık farkı, yarım dakika sınırına bir saniye içinde ise günlük hesabı aldık. Diğer vakitler günlük. 2023–26 döneminde ±1 dakikada 7.529 yerine 8.751/8.766 eşleşme var. Kayıp yok, 365 tam eşleşme bir dakika kaydı. PyEphem ile 1.461 sabah ve ikindi doğrulandı. Bu yıllar kuralı geliştirirken görüldü. 2021’de 27, bağımsız 2022 sınamasında 28 sabah, 2027’de 30 ikindi ile 14’er akşam ve yatsı başarısız. Yalnızca isteğe bağlı tarihsel deneme.

## 2019 geçişi ve aktarım denemeleri

[Selangor Müftülüğü](https://www.muftiselangor.gov.my/wp-content/uploads/2024/01/Edisi-12-c.pdf#page=9), [MAIS](https://mais.gov.my/wp-content/uploads/2021/02/LAPORAN-TAHUNAN-MAIS-2019.pdf#page=125) ve [USM](https://ppkt.eng.usm.my/iSolat/makluman_terkini/index.html) kaynakları SGR01’de 18° uygulamasını 29 Kasım’da başlatıyor. Bir gün önce 05.43 ile e-Solat’ın 05.51 kaydı arasındaki farkı koruduk. WLY01’de arşiv ve [dönemin haber kaydı](https://www.1media.my/2019/11/subuh-di-wilayah-persekutuan-turut.html) 30 Kasım’a işaret ediyor. Sabah için ±1 dakika içinde SGR01’de 364, WLY01’de 365 gün var. Diğer beş vaktin her biri iki bölgede de 365/365. DE421 ile sabah geçişleri ayrıca sınandı. 2019 yalnızca tarihsel seçenekte kullanılıyor.

[Selangor bülteninin 21. sayfası](https://www.muftiselangor.gov.my/wp-content/uploads/2025/08/Buletin-At-Taqwa-35.2024-FULL3.pdf#page=21) ortalama Güneş yarıçapı için 64 saniyeyi açıklıyor. WLY01’de 2020–26 arasında 182 yeni tam eşleşmeye karşılık 10 kayıp var. 2019 kontrolünde 24 kazanım, beş kayıp çıktı. Öğle hesabı korundu.

Kingston’da [ITL](https://github.com/arabeyes-org/ITL/blob/07de1851722d0818d1f981df234e1b585eb60e05/prayertime/prayer.c#L109-L159) geometrisini DE421 ile sınamak 973 sabahta ±1 dakika eşleşmesini 761’den 718’e düşürdü. Bir saniye eşiğinde 721 eşleşme var. Diyanet için Kâbe uzaklığı, yön ve mevsim koşullarıyla nokta taşıma denemesi Kazakistan’da dokuz farkı giderdi. Diğer sekiz noktada 12 yeni kayıp verdi. İki varsayımı da varsayılana taşımadık.

## 2019 Labuan ve arşiv kontrolleri

[29 Kasım federal bildirimi](https://www.yadim.com.my/v2/masuk-waktu-subuh-di-kl-labuan-dan-putrajaya-lewat-8-minit-bermula-esok/) Labuan’ı da kapsıyor. Aynı bölge noktalarında 2019 sabah uyumu 32/365’ten 365/365’e çıktı. [Ocak PDF tablosunda](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=2) 6 Ocak doğuşu hesapla aynı. [Haziran PDF tablosu](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2019.pdf#page=7) 27 Haziran akşamı e-Solat ile aynı saati veriyor. İki günü de saydık. PDF’de yalnızca iki satırı ayrıca denetledik.

[Kingston takvimlerinin](https://kingstonmuslims.ca/prayer-timings/) 26 kayıt durumunda değişen yedi saat yalnızca ikindi ikametine ait. Sabah sapmaları sürüyor. [Altay](https://legalinfo.mn/mn/detail?lawId=17140840711681) için mevsimler arası gün uzunluğu farkı il merkezini destekliyor. Bu kontrol sivil saat dilimini belirleyemez.

Diyanet’in 102 arşiv kaydındaki ayrı astronomik saatleri, Güneş merkezinin −50′ ufuk geçişleriyle karşılaştırdık. Doğuş ve batış sapmaları birbirine en fazla 60 saniye yakınken ortalama farkın mutlak değeri 90–300 saniye arasında olan tek konum [Jiangxi](https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times) oldu. İki dakika eklemek 2027 takviminde 1.930 farkı gideriyor. İki yıl da aynı kurumdan ve sonuç önceden biliniyordu. 16 Asya, 62 Avrupa ve 24 Kuzey Amerika kaydı var. Okyanusya için bu denemede veri yok. Deneme puanlara veya kullanıcı saatlerine yansıtılmadı.

## Kanada Ramazan çizelgeleri ve ortak saatler

[Kanada’daki beş çizelgede](../docs/regional-controls.md#canadian-ramadan-calendars) yalnızca vakit başlangıçlarını kullandık. Mississauga’da 2025 ve 2026 Ramazan aylarında altı vakit genel şafak ve standart ikindiyle ±1 dakika içinde. 2024 ikindi sütunu Hanefî seçeneğiyle uyuşuyor. Toronto Jami’de 2025’te 29 doğuşun 28’i, 2024’te 30 sabahın tamamı standart seçenekle sınırın dışında. Takvimler ayarları doğrulamıyor. ISNA puanı korunuyor.

Kingston’ın [2025](https://kingstonmuslims.ca/wp-content/uploads/2025/01/ISK-Prayer-Timings-Ramadhan-1446-AH-2025.pdf) ve [2026](https://kingstonmuslims.ca/wp-content/uploads/2026/02/ISK-Prayer-Timings-Ramadhan-1447-AH-2026.pdf) adresleri doğrudan erişimde 404 döndürdü. Dizindeki PDF metinlerinde 18° imsak ve sabah sütunları 2025 yaz saatine geçişte UTC’ye göre tekrarlanıyor. 2026 geçişinde iki sütun da iki dakika öne geliyor. 59 sabahın tamamı aylık takvimde de bulunduğundan ikinci kez sayılmadı.

2027 federal ve Petaling takvimlerinde doğuş dışında tüm vakitler aynı. Batı noktasını eklemek 269 tam öğle eşleşmesi kazandırıp 231 tam sabah eşleşmesi kaybettiriyor. Konumları değiştirmedik. Diyanet’in 102 ayrı astronomik saat çiftini normal gün doğuşu ve akşam üzerinden sınadığımızda 102 tarama kararı da aynı çıktı. Bu alanlar bağımsız boylam kanıtı sağlamıyor.

### 2018 bölge kontrolü ve Kanada'da bağımsız örneklem

2018 için WLY01 iki noktayla ve SGR01 üç noktayla 365 gün × 6 vakitte ayrı ayrı ±1 dakika içinde. İki noktayı her yere uygulamak SGR01'de 18, üç noktayı her yere uygulamak WLY01'de 12 kayıp üretiyor. 20° sabah geçişi DE421 ile, altı vakit PyEphem ile kontrol edildi. Nokta seçimi geriye dönük. 2017 e-Solat kayıtları bulunamadı. [Bölgesel notlar](../docs/regional-controls.md) ve [hesap karşılaştırması](../site/calendar/review/malaysia-2018.json).

[Yellowknife](../site/calendar/review/yellowknife.json) için 2024 ve 2025 Ramazanlarında DE421 ile −15° sabah geçişi de 8/59, −50′ doğuş 51/59 eşleşti. Doğuşta önceki güne geçmek 2025'in ilk sekiz gününü kurtarsa da diğer 51 günü kaybettiriyor. Sabahı ertesi güne taşımak 21/59'da kalıyor. Toronto'da doğuş merkezini −34′ almak 2025'te 1/29'u 29/29'a çıkardı, ancak Mississauga'da 29/29'u 15/29'a düşürdü. Bunlar kurumun yöntemini kanıtlamıyor. Kanada'nın genel hesabını değiştirmedik.

### Saat farkı mı, başka konum mu?

[Karşılaştırma verisi](../site/calendar/review/clock-identities.json) üç ayrı kontrol içeriyor.

- [Bayan Ölgii ilçe merkezi](https://altai.bo.gov.mn/zdtg-taniltsuulga/) Çihertey (3A9RX, 15512) ve [Govi Altay](https://govi-altai.gazar.gov.mn/?p=2490) (AP9XQ, 15521) ayrı yerler. 60 katalog konumu ve Hovd’daki adaşta iki UTC farkını sınadık. 15521 takviminde yalnız AP9XQ UTC+7 ile 2.190/2.190 sağlıyor. Bu, resmî saat kararı için yeterli değil. Katalog kimliklerini ve saat dilimlerini koruduk.
- 2.151 konum-günde 11 geçişin sekiz gün öncesi ve sekiz gün sonrası karşılaştırıldı. [Kingston](https://kingstonmuslims.ca/prayer-timings/) ve [Yellowknife](https://www.isnacanada.com/wp-content/uploads/2025/02/ICYKPrayer-Calendar_WEB.pdf) aynı gün farklı yönlere kaydı. 2025 yaz saatinde Kingston’da önceki güneş günü, 177 günde doğuşta 48 kazanç sağlarken imsak eşleşmesi 42 azaldı.
- [Ocak](https://selangorkini.my/wp-content/uploads/2022/01/SelangorKini-6-12-Januari-2022-NEW.pdf#page=4) ve [haziran](https://selangorkini.my/wp-content/uploads/2022/06/Selangorkini-9-15-Jun-2022.pdf#page=4) nüshaları SGR01’in 84 vakti ve 14 imsak hatırlatmasını doğruluyor. 106 doğuş farkının yalnızca ikisinde diğer yedi bölgeden biri aynı gün altı vakti de birebir karşılıyor. [Batı noktasından iki dakika çıkarma](https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf#page=90) doğuşta 365/365 veriyor. Aynı noktayı diğer vakitlerde de kullanınca imsak 354/365, ikindi 363/365. Kurumun doğuşta ayrı bir kural kullandığı doğrulanamadı.

### Tarih çizgisinde dünya profili

[Samoa](https://mcil.gov.ws/wp-content/uploads/2023/10/International-Date-Line-Act-2011.pdf#page=2) ve [Tonga](https://ago.gov.to/cms/images/LEGISLATION/PRINCIPAL/1903/1903-0006/InterpretationAct_3.pdf#page=14) için saatleri önceki UTC gününün başından itibaren sayıyoruz. Batı boylamında önceki UTC gününe düşen 17° dünya hesabında Güneş konumunu artık istenen tarihin UTC 00.00 anında alıyoruz. UTC anlarıyla yerel günlerin karıştırılmadığını 2011 Samoa geçişinde de sınadık.

- [Okyanusya ve iki şehrin sonuçları](../site/calendar/review/date-line.json). 2027 saat incelemesinden sonra Okyanusya’da 61.320 vaktin tamamı ±1 içinde kaldı. 1.519 yeni birebir, 53 birebir kayıp var. 750 konumun 273.587 gününde yalnız 3FG7R (343 gün) ve 7VBM8 (323 gün) değişti. İlk arşiv dosyaları eski hesabı saklıyor. Güncel Research özeti, şehir listesi ve events.csv, iki kaydın birebir farklarını içeriyor.
- 2010–12, 2020, 2024, 2026–28 ve 2030 için [PyEphem](https://rhodesmill.org/pyephem/) ile 39.462 vaktin 39.462’si ±1 içinde. Önceki 39.338’e göre 124 kazanım. Birebir 25.692’den 34.973’e çıktı, 1.701 birebir kayıp var. Bunlar basılı takvim sonuçları değil.
- 8.490 konum × 365 günde tarih koşulunu ve tüm kayıtları 1 Ocak, 21 Haziran ve 31 Aralık 2027’de eski sürümle sınadık. Punta Arenas, Ushuaia ve Río Gallegos için ilk ve son gün, her iki sürümün mevsimsel hesabında çözümsüz kaldı. Açıkça seçilen last-dawn altı durumda da önceki sonuçları döndürdü. Başarılı varsayılan hesap sayılmadılar.

### Selangor 2022 · yalnız doğuş

[JUPEM 2022, s. 172–173](https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=178) Gedangsa ve Broga'yı doğruluyor. [Dokuz yıllık tekrar](../site/calendar/review/selangor-rise-only.json) yalnız doğuşta batı noktasından iki dakika çıkarmanın 2022'de 106 farkı kapattığını gösteriyor. Üç birebir kayıp, diğer sekiz yılda 345 yeni ±1 dışı sonuç var. 2022’de 141 gün öneri her iki bağımsız modelin üç noktadaki en erken doğuşundan sonra. Düz ufuk ve −50′ ile en erken doğuşu geçmeme koşulunda 46 gün takvimle ±1 içinde eşleşemez. Bu koşula bağlı üst sınır 319/365. Kurumun uygulaması doğrulanmadı, arşiv desteği açılmadı.

### Yellowknife · nisan ayındaki kırılma

[2024 Ramazan çizelgesinin](https://www.isnacanada.com/wp-content/uploads/2024/03/ICYKRamadan-Calendar-WEB.pdf) son dört gününde −15° sabah ve akşam geçişleri var. Günün doğuş ve batış farkından hesaplanan gece süresine N dersek, iki geçişten biri N/4'ü aşınca ikisini birden 14N/60 veya N/4−9 dakika ile değiştirmek sekiz saati de ±1 içinde veriyor. İki varsayım da veriye bakıldıktan sonra kuruldu. [2025 örnekleminde](https://www.isnacanada.com/wp-content/uploads/2025/02/ICYKPrayer-Calendar_WEB.pdf) aynı koşul hiç oluşmuyor. Kurumun yöntemi belirsiz.

[Mandorah Yer Adları Sicili 2097](https://www.ntlis.nt.gov.au/placenames/view.jsp?id=2097) GDA94 koordinatlarını −12,449432 ve 130,757617 olarak veriyor. Noktayı takvim referansı varsaymak 2027’de 1.980 birebir eşleşmeyi 1.995’e çıkarıyor. ±1 sonucu değişmiyor. Sicil Diyanet’in hangi noktayı kullandığını göstermediğinden ET9YU’yu taşımadık.

[DE421 tekrarı](../site/calendar/review/date-line-sky.json) aynı 39.462 vaktin 39.338 → 39.462 ±1 sonucunu doğruladı. Birebir 25.688 → 34.969. İki astronomik modelin en büyük farkı 0,673 saniyenin altında kaldı. DE421 geçişlerinde PyEphem saatleri yalnızca sayısal çözümün başlangıç tahmini olarak kullanıldı. Aynı ufuk varsayımlarıyla Güneş konumu DE421'den yeniden hesaplandı.

## Yerel tarih ve takvim farkları

[Pasifik karşılaştırması](../site/research.html#moonDateStudy) için önce research/moonsighting-date-line.py dosyasına DE421 dosyası ve yerel moon30 klasörü verilir. Ardından research/moonsighting-date-line.mjs dört arşivle doğrulanmış eski tarayıcı paketini kullanır. Waitangi’de 385 fark açık kaldı. Ertesi gün deneyi puan dışı. Ham saatler ve eski paket yerel arşivde kalır.

Kingston’da 192 denemenin 36’sı 2026 sabahlarının tamamına ±1 dakika içinde uydu. Her biri geçmiş yıllarda en az 16, diğer şehirlerde en az 53 isabet kaybetti. Bu nedenle ISNA kuralı korunuyor. Diyanet’te 120° doğu boylamının doğusundaki 13 Asya konumunda 28.470 vaktin tamamı ±1 içinde kaldı. Her vakit için ayrı örnekleme Pyongyang’da 11 Eylül 2027 yatsısını kaybettirdi. Malezya’da ikinci nokta WLY01 2018 ve WLY02 2019 için ±1 sayısını değiştirmedi. Bu deneme SGR01’in 2022 doğuşlarını açıklamıyor.

## Selangor 2022 tek rakam deneyi

[JUPEM 2022, s. 178–179](https://www.jupem.gov.my/storage/upload/almanak/almanak2022-1732505769.pdf#page=179) noktalarında derece, dakika ve saniye alanlarının genişliğini koruduk. İki noktada tek rakam değiştirerek 164 geçerli seçenek elde ettik. Güney noktası sabit. Yalnızca Broga’nın 2° yerine 3° alınması bir dakikada %99’a ulaştı. Deneme noktası eyalet dışında. Bir aktarım hatası olduğu doğrulanmadı. Sonuçlar başarı sayılmıyor.

Yerel tekrar için önce `python3 research/selangor-digit-check.py /path/to/de421.bsp`, ardından `node research/selangor-digits.mjs` ve `node research/metadata.mjs` çalıştırılır. [Altı vakit ve iki Güneş modeli](../site/calendar/review/selangor-digits.json) basılı takvimi üç noktayla ve tek noktayla ayrı karşılaştırır.

## Diyanet · aynı yıl içindeki iki geçiş

[2025–2036 taramasında](../site/calendar/review/combined-screen.json) 3.060 konumda saptanan [sekiz örnekte](../site/calendar/review/combined-conflicts.json) gece yarısı denemesinin değiştirdiği 289 sabahı inceledik. DE421 ve PyEphem 279 geçiş ve 10 geçişsiz gün buldu. Tarih ve saati birlikte değerlendirince 60 saniye içinde hareket öncelikli seçenek 19, gece yarısı denemesi 207 ve doğrudan geçiş 279 sonuç verdi. Bu dönemlere ait Diyanet verisi yok. [Aihui 2027](../site/calendar/review/combined-control.json) ayrı bir karşı örnek. Geçişi doğrudan kullanmak mevcut seçeneğin 365 imsak eşleşmesinden yedisini kaybettirdi. Bu sonuçlar varsayılan hesabı değiştirmiyor.

[750 konumda tekrar](../site/calendar/review/combined-current.json) Tonga ve Samoa düzeltmesini içeriyor. Asya ve Okyanusya için incelenen saatlerle ±1 dakika oranları aynı kaldı. Eski takvim ve önceki sonuçlar saklandı. Çalıştırma adımları [araştırma notunda](last-dawn.md#when-both-rules-fire).

## Singapur ve Malezya · ikindi ve tarih

[On üç yıllık takvim karşılaştırması](../site/calendar/review/singapore-date-window.json) her yılın ilk iki ayında ikindide en çok birebir eşleşmeyi veren tarihi seçiyor. Mart–aralık döneminde Singapur’da 1.530 ikindinin 1.300’ü bu seçimle birebir uydu. Aynı günle 896 ikindi uydu. WLY01 ve SGR01’de 2023–26 boyunca her yıl aynı gün önde. Singapur’da 334 ikindi aynı günün kırılmasız tek gölge geçişinden 60 saniyeden fazla uzaklaştığı için tarihi kaydırmadık. Önceden incelenmiş takvimler bağımsız yeni örneklem sayılmıyor.

Yerel tekrar için paket kökünde çalıştırılır. MUIS 2023 dosyası muis5, 2024–27 doğrulanmış CSV dosyaları muis34 klasöründedir. 2022 için oruç tarihleri doğrulansa da yılın tamamına ait MUIS saatleri elde edilemedi.

```sh
python3 research/singapore-shadow.py "$KERNEL" > test-data/private/swarm/muis34/shadow.csv
python3 research/singapore-shadow-ephem.py > test-data/private/swarm/muis34/ephem.csv
node research/singapore-date-window.mjs
node research/metadata.mjs
```

### ISNA sabahı, aynı tarihli dört takvim (2026)

[Kingston](https://kingstonmuslims.ca/prayer-timings/), [Ocean County](https://icocnj.org/prayer-times/calendar),
[Cleveland](https://firstclevelandmasjid.org/prayer-times) ve [Newark](https://myisd.org/monthly-prayer-timings/index.html)
için 365 ortak tarihte ±1 dakika içindeki sabah sayıları sırasıyla 227, 365, 365 ve 364.
Kingston'da takvim 125 gün iki dakika, 13 gün üç dakika geç. Tüm sapmalar haziran–aralık döneminde.
Mevcut ±1 dakika eşleşmelerini koruyan ortak yıllık ayarla 264, aylık ayarlarla 357 gün elde edildi.
Birebir eşleşmelerin korunması garanti edilmedi. Aynı örneklemle ayar seçildiği için bu bir tahmin testi değil.
[Ortak ayar deneyi](../site/calendar/review/isna-same-day.json) varsayılana taşınmadı.

### Selangor 2017 oruç çizelgesi

[JAKIM’in 2017 çizelgesinin](https://www.islam.gov.my/images/documents/Waktu_Imsak_dan_Berbuka_Puasa_1438H-Selangor.pdf) dizinlenmiş PDF tablosundan 1. bölgenin 29 gününü aldık. Doğrudan indirme 403 döndürdü.
[Federal Müftülüğün açıklamasına](https://muftiwp.gov.my/ms/artikel/irsyad-hukum/edisi-ramadhan/1054-irsyad-al-fatwa-khas-ramadhan-76-adakah-bermulanya-puasa-setelah-masuk-waktu-imsak) göre hesaplanan sabah vaktinden 10 dakika çıkararak imsakı karşılaştırdık.
20° ile iki noktada 29, güney noktası eklenince 26 gün ±1 dakika içinde. İftarda iki hesap da 29 gün uydu.
Aynı miladi tarihlerde 2018 imsak kontrolünde iki nokta 21, üç nokta 29 gün uydu.
[Karşılaştırma](../site/calendar/review/selangor-ramadan.json) yıllık hedefe ve doğrudan sabah vakti sayısına eklenmedi.

### Diyanet uzaklık ve yön verileriyle üç nokta karşılaştırması

[Amangeldi](https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan)
ve [Karazhar](https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz) bağlantıları arşiv menüsünden geliyor.
13 konumda 28.470 vakit incelendi. Beş konumda üç aday noktanın tamamı 2027’de imsak geçişi bulunmayan tarihleri korudu ve iki Dünya modelinde de yön kontrolünden geçti.
Üçü aynı UTC dakikasını verince bu dakikayı kullanmak 35 yeni ±1 dakika eşleşmesi getirdi, bu sınırda kayıp olmadı. 231 birebir eşleşme bozuldu.
2025–36 boyunca tüm adaylarda aynı tarihleri ve bir dakikalık değişim sınırını koruyan yalnızca Amangeldi oldu. Beş kazanıma karşı 33 birebir kayıp var.
GeographicLib 2.1 ile uzaklıkları doğruladık. Kurumun hangi noktayı kullandığını bu yolla belirleyemiyoruz.
[Deneme](../site/calendar/review/distance-consensus.json) ana puana katılmadı.

### Əsgəran için ayrı Diyanet takvimi

[Diyanet 33439](https://namazvakitleri.diyanet.gov.tr/tr-TR/33439/askeran-icin-namaz-vakti) ve [11620](https://namazvakitleri.diyanet.gov.tr/tr-TR/11620/xankandi-icin-namaz-vakti) aynı ülke menüsünde iki ayrı yerleşim. [Azerbaycan Cumhurbaşkanlığı](https://president.az/az/articles/view/61595) Əsgəran’ı Xocalı rayonunda bir kasaba olarak tanımlıyor. 2027 Excel dosyalarında 843 vakit farklı. İlk arşiv 11620 ile birebir aynıydı. [İncelenen sonuçlarda](../site/calendar/review/district-coverage.json) 64C6Y için 33439 kullanıldı. Koordinat ve hesap aynı kaldı. 11 imsak farkı kapandı, birebir eşleşme 1.299’dan 2.119’a çıktı. İki ham karşılaştırmada eski eşleşme korunuyor.

### Jiangxi Pingxiang ilçe sınırları

[DataV haritasında](https://geo.datav.aliyun.com/areas_v3/bound/360300_full.json) beş ilçenin 13.962 örnek noktasını [Diyanet 12533](https://namazvakitleri.diyanet.gov.tr/en-US/12533/prayer-time-for-pingxiang-jiangxi) ile karşılaştırdık. Altı vakitte ayrı ayrı en az 362 gün ±1 dakika koşulunu sağlayan 24 noktanın tamamı Xiangdong’da. Katalog noktası Anyuan’da. [Belediyenin batı uç boylamı](https://www.weather.com.cn/cityintro/101240901.shtml) ile şehir enlemini birleştiren eski deneme noktası bu haritada sınır dışında kalıyor. Haritanın konum hassasiyeti kesin sınır tespiti için yeterli değil.

Anyuan’ın batısına 0,01° pay eklediğimizde bile model öğleyi 365 günün tamamında erken hesaplıyor. En fazla 179 gün bir dakika içinde kalıyor. Aynı boylamda DE421 ve PyEphem, beş dakika eklenmiş öğle geçişini 173 gün basılı saate 90 saniye içinde buldu. [Sonuçlar](../site/calendar/review/pingxiang-map.json) coğrafi düzeltmeye veya puana dönüştürülmedi.


### Bölgesel karşılaştırmalarda kullanılan Diyanet takvimleri

[Əsgəran 33439](https://namazvakitleri.diyanet.gov.tr/tr-TR/33439/askeran-icin-namaz-vakti) · [Xankəndi 11620](https://namazvakitleri.diyanet.gov.tr/tr-TR/11620/xankandi-icin-namaz-vakti) · [2027 Aihui](https://namazvakitleri.diyanet.gov.tr/en-US/12422/aihui-heihe-prayer-times) · [Amangeldy](https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan) · [Karazhar](https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz)

## Kutup bölgelerinde sonbahar imsak geçişi

Kuzeyde doğuş veya batışın kaybolduğu yıllarda, son takdir noktasından 20 dakika sonraki eşiğe dönen ilk astronomik imsak aranır. Ara günler 20’yi aşıyorsa, 22. gün hâlâ eşiğin altındaysa ve dönüş gününde doğuş öğleden 150 dakikadan daha erkense 20 dakikalık artış tüm ara günlere yayılır. Bu bir araştırma hipotezidir. Diyanet’in yayımladığı bir kural değildir.

2027’de 750 konumun 21’inde 385 imsak değişti. ±1 dakikada 178 kazanım ve sıfır kayıp, birebir eşleşmede 305 kazanım ve 22 kayıp var. 2025–2036 döneminde 29 noktada 127.107 konum-gün için yalnızca süreklilik sınandı. Değişen imsaklara komşu geçişlerde 24 saatten en büyük UTC sapması 21 dakikadan 4 dakikaya indi.

[Nuuk](https://namazvakitleri.diyanet.gov.tr/en-US/13452/prayer-time-for-nuuk) ve [Inuvik](https://namazvakitleri.diyanet.gov.tr/en-US/33338/prayer-time-for-inuvik) PDF ve Excel çıktılarında 163 akşam dakikası eksik. Diğer 815 hücre ±1 dakika içinde. Eksikler başarı sayılmadı.

`diyanetDawnTransition: "autumn-dawn"` yalnızca `diyanet-experimental`, `diyanetProfile: "world"` ve `polar: "seasonal"` ile seçilebilir. `moving-sun-first` üzerine kuzeyde bazı sonbahar imsak geçişlerini uzatır. Varsayılan değişmedi. [2027 karşılaştırması](https://docs.azanair.com/research?lang=tr#autumnStudy)

```sh
python3 research/polar-cells.py
node research/polar-cells.mjs
node research/autumn-dawn.mjs test-data/private/swarm/paired6/diyanet-2027.json
node research/autumn-years.mjs
```

### 2027 · Asya ve Okyanusya’da öğle farkıyla sınama

[NOAA denklemlerindeki](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF#page=2) derece başına dört dakikayı kullanarak katalog enlemini sabit tuttuk. Ocak ve aralık için ayrı ayrı 31 öğle vaktinden, meridyen geçişi ve beş dakikalık paya göre ortalama farkı çıkardık. Mutlak fark 15 saniyeyi geçip iki dakikayı aşmıyorsa deneme boylamından farkın dakika cinsinden dörtte birini çıkardık. Eşikler ve beş dakika payı NOAA kuralı değil. Altay aralığın dışında kaldı. Doğrulanan 31 öğle girdisini puanlamaya katmadık. Aralık aynı yılın geriye dönük kontrolü.

[Karazhar yerleşim kaydı](https://1kz.pro/kazakhstan/naselennye-punkty/pavlodarskaya-oblast/ekibastuz-gorodskaya-administratsiya/karazhar-ekibastuz-gorodskaya-administratsiya) katalog noktasına yakın. [Diyanet Karazhar](https://namazvakitleri.diyanet.gov.tr/en-US/14935/prayer-time-for-karazharekibastuz) ve [Amangeldy](https://namazvakitleri.diyanet.gov.tr/en-US/14949/prayer-time-for-amangeldy-taldy-kurgan) için ocak deneyi tüm yatsılarda ±1 dakika içinde. PyEphem 4.2.1 ile Karazhar farkı ocakta 15,7 saniye ve aralıkta 14,0 saniye. Aralıkta dört yatsı yeniden eşik dışında. [Namir](https://namazvakitleri.diyanet.gov.tr/en-US/15488/prayer-time-for-namir) için 30 Mayıs ve 8 Haziran imsakları her iki ayın deneylerinde de iki dakika farklı. [Sonuçlar](../site/calendar/review/january-geometry.json) resmî hesap noktası veya bağımsız yıl doğrulaması sağlamıyor.

Önce `python3 research/january-transit.py`, ardından `node research/january-geometry.mjs test-data/private/swarm/paired6/diyanet-2027.json` çalıştırılır.

### Kuala Lumpur ve Putrajaya · 2014–17

Federal müftülüğün yıllık çizelgeleri · [2014](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Waktu_Solat_KL_2014.pdf) · [2015](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Waktu_Solat_WP_KLP_2015.pdf) · [2016](https://www.muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Scan-Jadual-Waktu-Solat-2016.pdf) · [2017](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/Takwim_Solat_KLP_2017.pdf)

1.461 günün 8.766 vaktini ayrı ayrı sınadık. 2015 doğuşları için seçilen Gedangsa noktası 2014’te 2.190/2.190 sonucu ±1 dakika içinde verdi. 2016–17 için 2018’in iki noktalı kuralını değiştirmeden kullandık. Bunlar kurumun doğruladığı yazılım ayarları değil. [Federal açıklama](https://www.muftiwp.gov.my/en/artikel/al-kafi-li-al-fatawi/4271-al-kafi-1638-pasca-perubahan-waktu-subuh-adakah-waktu-syuruk-dan-imsak-berubah) sabah, imsak uyarısı ve doğuşu ayırıyor. 27 Kasım 2014’te dokuz dakikalık uyarı farkı var. Puan yalnız Subuh sütununa dayanıyor.

[Sonuçlarda](../site/calendar/review/federal-early.json) 2015 için 11 ve 13 Ekim doğuşları ile 21 Aralık akşamı PDF metninde bir saat erken. PyEphem aynı üç farkı veriyor. Belgeyi doğrudan indiremediğimiz için metin çıkarımını kullandık. Baskı veya metin çıkarımı hatası olup olmadığı açık. Bu üç hücreyi koruduk. DE421 dört yılda 1.461 sabahı da ±1 dakikada doğruluyor. Aynı takvime göre yapılan bu kontroller örneklemi büyütmüyor.

### 2025–36 · İmsak gününün değiştiği geceler

[Geçiş taramasında](../site/calendar/review/transition-dates.json) 3.060 konumun 18’inde toplam 82 imsak önceki akşama geçti. 31 gecede −18° geçişi yoktu. 51 gecede astronomik sonuç iki bağımsız çözüme 45 saniye içinde uydu. Takvim tahmini 106–536 saniye daha geçti. 7 Ağustos 2028 Nijnekamsk için kütüphanenin belirsiz sonucu korunuyor. Yalnız Aihui’de iki tarihin takvimi mevcut.

Kütüphane derlendikten sonra önce `node research/transition-dates.mjs`, sonra `python3 research/transition-dates.py /path/to/de421.bsp` çalıştırılır. Ara kayıtlar için `test-data/private/swarm/day45` kullanılır.

### 2018 · Labuan

[Federal müftülüğün 9. sayfasında](https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2018.pdf#page=9) ağustos boyunca akşam sütunu yatsıyı tekrarlıyor. [Karşılaştırmada](../site/calendar/review/malaysia45.json) yayımlanan altı sütunu koruduk. WLY02 ve SLKGC için diğer 334 günün 2.004 vakti de bir dakika içinde kaldı. Aynı kontrolü PyEphem ile tekrarladık. Ağustosu destek kapsamına almadık.

### Ek karşılaştırmalar

- [Abuja ve Hargeisa](africa45.md) ve [Fas istasyonları](ma45.md)
- [ISNA aktarımı](isna45.md), [Singapur ikindisi](sg45.md) ve [Moonsighting seçenekleri](msc45.md)
- [Katar, Rusya, Tunus](regions45.md) ve [Ürdün, MWL, Körfez](sources45.md)
- [Kahire 2027 · aylık resmî bültenler](season45.md)
- [Mekke · 1448 takvimi ve Ramazan seçimi](umm45.md)
- [Portekiz’de dört şehir ve Fransa’daki kaynak sınırı](west45.md)
- [Karaçi ve Tahran’da karşılaştırılabilen sütunlar](shadow45.md)

### Ek takvimlerde kaynak ve kapsam

Aşağıdaki kontroller ana örnekleme eklenmedi. Oranlar ±1 dakika içindeki vakitleri gösteriyor. PyEphem ile aynı koordinatlarda güneş merkezinin geçişlerini sıfır basınçla ayrıca hesapladık. İki hesabın uyuşması basılı takvimin hangi noktayı kullandığını kanıtlamıyor.

| Kaynak | Kapsam | Sonuç |
|---|---|---|
| [Cezayir Bakanlığı · Adrar 1447](https://marw.gov.dz/media/calendrier/1447/Adrar.pdf#page=8) | 2–13. sayfalarda arama dizininden okunabilen 166 ayrı gün. Kıble sütunu hariç. | 996/996. Akşamda üç dakikalık pay kaldırılınca 166 eşleşme de kayboluyor. |
| [Kuveyt Ulusal Muhafızları · Ramazan 1441](https://www.kng.gov.kw/uploads_info/magpdf/2212_40.pdf#page=26) | 24 Nisan–23 Mayıs 2020, başkent | 179/180. Her iki hesap 30 Nisan yatsısında iki dakika geç. |
| [Dubai IACAD · 1445](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=171) | Eylül 2023 ve Ocak 2024’ten altışar gün. Arama dizininde yalnızca şehir sütunu. | 69/72. İkindi farkları 23 Eylül +9, 2 Ocak −12 ve 14 Ocak −2 dakika. Sayfa görselleriyle doğrulanana kadar üçü de açık. |

[Adrar sonuçları](../site/calendar/review/adrar-check.json) ve [Kuveyt ile Dubai sonuçları](../site/calendar/review/gulf-years.json) ham takvim saatlerini içermez. Yerel arşivle yeniden hesaplamak için derlemeden sonra önce ilgili Python dosyasını, ardından aynı adlı Node betiğini çalıştırın. Dosyalar `research/adrar-check` ve `research/gulf-years` adlarını taşır.

Cakarta için [SIMAS](https://simas.kemenag.go.id/) kontrolünü tekrarladık. Şehir örneğinde 48/48, ilçe örneğinde 65/66 vakit bir dakika içinde. İlçelere ait günleri şehir tablosuna katmadık.

### ±3 dakika hedefinde açık kalan 16 yöntem ve vakit çifti

[Ana tablodaki](../site/calendar/review/tolerance.csv) paydaları sabit tutarak aşağıdaki ayrımı yaptık. Bahreyn’in ayrı değerlendirilen altı vakti ve diğer yöntemlerdeki üç eksik sütun bu 16 çifte dahil değil. Ayrı bir seçeneğin sonucunu varsayılan hesabın yerine yazmadık.

| Yöntem | %99 altında kalan vakitler | Kararı değiştirebilecek kanıt |
|---|---|---|
| MWL | İmsak, güneş, öğle, yatsı | [Londra yerel takvimiyle yazılım örneğini](sources45.md) ayıran, kurumca yayımlanmış saat ve yöntem açıklaması |
| Moonsighting | Öğle, akşam, yatsı | [Aynı sağlayıcı seçeneğiyle](msc45.md) karşılaştırma yapılmalı. Londra’daki 2 numaralı seçim tüm bölgeler için varsayılan kabul edilemez. |
| Tunus | İmsak, akşam, yatsı | [Kayrevan](regions45.md) için dört gün dışında tam yıllık doğrulama |
| Katar | Akşam, yatsı | [Doha seçeneğinin](regions45.md) farklı bölgelerdeki geçerliliği |
| Rusya | İmsak | [Moskova](regions45.md) için takvim yılına bağlı kuralın hangi tarihte yürürlüğe girdiği |
| JAKIM | Yatsı | [Bölge sınırları ve kullanılan referans noktaları](../docs/regional-controls.md). Labuan 2018 kontrolü başka yıllardaki şehir ve bölge farkını çözmüyor. |
| Fas | Güneş | [İstasyon denemesinin](ma45.md) önceki takvim günlerine ihtiyaç duymadan bağımsız noktalarda tekrarlanması |
| Ürdün | Güneş | [Amman’daki](sources45.md) farkların takvim görüntüsünden kontrolü ve başka aylardan kayıtlar |

## 16 çiftin aynı tarihlerde yeniden karşılaştırılması

[Varsayılan puanlar](../site/calendar/review/tolerance.csv) değişmedi. Aşağıda her satır kendi tarihleri ve referans saatleriyle değerlendirildi. Bir denemenin aynı örneklemde başarılı olması, sonraki mevsimlerde veya başka şehirlerde de başarılı olacağını göstermiyor. Yerel denemeler tek bir otomatik hesaplama profili oluşturmuyor.

| Yöntem | Vakit | Varsayılan ±3 | Yerel aday ±3 | Bozulan birebir |
|---|---|---:|---:|---:|
| [MWL](north46.md) | İmsak | 0/31 | 31/31 | 0 |
| MWL | Güneş | 2/31 | 31/31 | 0 |
| MWL | Öğle | 0/31 | 31/31 | 0 |
| MWL | Yatsı | 0/31 | 31/31 | 0 |
| [Rusya](north46.md) | İmsak | 14/30 | 30/30 | 0 |
| [Katar](east46.md) | Akşam | 88/90 | 90/90 | 0 |
| Katar | Yatsı | 88/90 | 90/90 | 0 |
| [JAKIM](east46.md) | Yatsı | 4.177/4.380 | 4.380/4.380 | 0 |
| [Ürdün](east46.md) | Güneş | 0/3 | 3/3 | 0 |
| [Moonsighting](msc45.md) | Öğle | 0/365 | 365/365 | 0 |
| Moonsighting | Akşam | 354/365 | 365/365 | 0 |
| Moonsighting | Yatsı | 109/365 | 365/365 | 4 |
| [Fas](atlas46.md) | Güneş | 1.106/1.380 | 1.380/1.380 | 0 |
| [Tunus](atlas46.md) | İmsak | 39/40 | 40/40 | 0 |
| Tunus | Akşam | 66/68 | 68/68 | 0 |
| Tunus | Yatsı | 39/40 | 40/40 | 0 |

Hiçbir satırda önceden ±3 içindeki bir vakit bu aralığın dışına çıkmadı. Londra ve Moskova profillerini tüm vakitlere uygulamak ise tabloda yer almayan 20 ikindi ve 3 yatsı birebir eşleşmesini bozuyor. Amman’da üç gün yetersiz. Mayıs kontrolünde 29/31 doğuş uyuştu. Bu nedenle ana karşılaştırmada her yöntemin varsayılanını koruduk.

### Londra’da şafak seçimi

[Komitenin hesaplama açıklaması](https://www.moonsighting.com/how-we.html) öğle için beş, akşam için üç dakikalık payı açıklıyor. İki payı uygulayan `general-standard` bu iki vakti düzeltiyor. Yatsı yine 109/365. [Takvimin](https://www.moonsighting.com/pray.php) kırmızı şafak ve standart ikindi seçimini `moonsightingProfile: "method-2"` ile eşleştirince yatsı 365/365 oluyor. 256 sonuç tolerans içine giriyor. Dört eski birebir eşleşme bir dakika farklı. Bu seçim yalnızca takvimin seçeneği bilindiğinde kullanılmalı.

### Sabit dakika düzeltmesinin sınırı

[Denetim verileri](../site/calendar/review/target-audit.json) iki ayrı sınama içeriyor. İlkinde aynı örnekleme uyan en iyi tam dakika kaydırmasını aradık. Her hata için ±3 aralığının iki ucunu ve sıfırı denedik. Eşit puanda sıfıra en yakın kaydırmayı, eşit uzaklıkta küçük olanı aldık. İkincisinde her konumu sırayla ayırıp yalnız kalan konumlardan seçilen değeri ayrılan konumda sınadık. Tek konumda ayları, tek ayda yedi günlük blokları, üç günlük Amman örneğinde tarihleri sırayla ayırdık. Bu kontroller geçmiş tarihleri tahmin amacıyla kullanmaz. Aynı takvim içindeki aktarımı ölçer.

Londra yatsısında bütün tarihlerden seçilen en iyi sabit kaydırma bile 208/365’te kalıyor. JAKIM’de bölgeyi sırayla dışarıda bırakınca 172 eski eşleşme kayboluyor. Bu düzeltmeler kütüphaneye eklenmedi. Yerel arşivle yeniden hesaplamak için derlemeden sonra `node research/target-audit.mjs`, `node research/north46.mjs`, `node research/east46.mjs`, `node research/atlas46.mjs` ve ardından `npm run build:site` çalıştırılır.

## Yıllar arası kontrol ve katalog kararları

- [Doha ve Kota Bharu](local47.md) için bölgeyi yalnız doğrulanmış kimlikle seçiyoruz. Nokta hesabı ana karşılaştırmada korunuyor. [Kapsam ve önceki hesaba dönüş](../docs/catalog.tr.md#kimliğe-bağlı-yerel-vakitler).
- [Fas’ın dört mevsimi](morocco47.md) için yıllık arşivin kaynak yılı doğrulanamadı. Doğuş denemesi isteğe bağlı kaldı.
- [Amman, Londra ve Moskova](years47.md) örneklerinde yıllar veya kurumlar arasında taşınamayan kurallar ve bozulan birebir eşleşmeler nedeniyle varsayılanlar değişmedi.

### Katalog gerileme testi

[Yayımlanan kaynak koduyla](https://github.com/AzanAir/prayer-times/commit/eb59cae4f1a3822fd12e4bb948500ce8a775e378) [yerel hesapları karşılaştırdık](../site/calendar/review/catalog-regression47.json). 8.490 kimlik, 22 yöntem ve beş tarih (20 Mart, 21 Haziran, 22 Eylül, 21 Aralık 2026 ve 29 Şubat 2028) toplam 933.900 hesap ediyor. Bu bir yazılım karşılaştırmasıdır. Resmî takvim uyum sayımına eklenmez.

- NPZJS akşam ve yatsı, PLL9H yatsı ve 26TG9 imsak, hatırlatma, güneş, akşam ve yatsı dörder tarihte değişti. Diğer saat, gün devri ve tahmin işaretleri aynı.
- Her iki sürümde 21 Aralık 2026’da Diyanet dünya profilinin mevsimsel hesabı Ushuaia, Punta Arenas ve Río Gallegos’ta sonuç üretmedi. [Güney yazı denemesi](../docs/regional-controls.md#southern-summer) ayrı kaldı.
- Ek 2026 taraması Katar’da üç, Tunus’ta sekiz ve Malezya’da 31 konumun her gününü kapsadı. Toplam 15.330 karşılaştırmanın hiçbirinde yeni sonuç kaybı görülmedi.

Tekrarlamak için karşılaştırılan commit’i ayrı bir dizinde derleyin. Güncel sürümü de derledikten sonra `node research/catalog-regression47.mjs /path/to/baseline/dist/index.js` komutuna eski derlemenin giriş dosyasını verin.

## 22 yöntemde vakit başına hedef

[132 satırlık döküm](../site/calendar/review/goal-matrix.csv) desteklenen bölgeyi temsil etme yeterliliğinden ayrı olarak mevcut referanslardaki eşleşmeyi gösterir. 123 çiftte saatler karşılaştırılabilir. Bunların 107’si ±3 dakika içinde %99’a ulaşıyor. 16 başarılı çift ikincil kaynaklı. 16 çift eşiğin altında. Üç ayrı saat eksik, Körfez için altı saatin karşılaştırıldığı takvimler başka kurallara dayanıyor. Yerel denemeleri, aynı tarihleri veya başka bir kurumu ekleyerek ana puanı yükseltmedik.

- [Kafsa](gafsa48.md) için 32 tarihte altı vakit de ±1 dakika içinde. [Kelantan](kelantan48.md) için KTN02 bölge noktası doğrulandı. Jeli için katalog kimliği bulunmuyor.
- [Southall ve Madrid](mwl48.md) ile [Minhaj](minhaj48.md) karşılaştırmaları yerel cami ve yöntem kaynağını ayırıyor. [Fransa’daki iki cami](france48.md) 12° beyanına rağmen farklı yatsı saatleri uyguluyor.
- [Moonsighting](moon48.md) için takvimde seçili seçenekle 5.112 gün karşılaştırıldı. [Endonezya](indonesia48.md) için ek 119 şehir-günü Ramazan ile sınırlı.
- [Pakistan](karachi48.md) öğle ve [İran](iran48.md) ikindi ve yatsı kontrolleri eksik kurum saatleri yerine kullanılamaz. [Altı Körfez ülkesinde](gulf48.md) yerel takvimlerin tek bir yazılım profiline uyması beklenemez.
- [Amman ve Zerka](jordan48.md) için 177 ayrı günde yerel deneme doğuşu iyileştirdi. Kaynağın dizin metnindeki belirgin sapmaları koruduk.
- [Doha’da 148 yeni gün](qatar48.md) ile 532 kesintisiz güne ulaştık. [Moskova’da 2023 takvimi](russia48.md) aynı geçişi başka yıllara taşımanın imsak hatalarını gösterdi.
- [Fas’ta 2027 ocak kontrolü](morocco48.md) ile yalnız rakım denemesini 9 Ocak’a kadar genişlettik. [Tahran için Farsça kaynaklar](tehran48.md) ayrı ikindi ve yatsı takvimlerini doğrulamaya yetmedi.

### İlk günleri yeni profillerle yeniden hesaplama

[16 açık satır](../site/research.html?lang=tr#openPairs) için yalnız aynı örneklemi kullandık. [Hesap denetimi](../site/calendar/review/profile-checks48.json) sekiz yöntemin altı vaktini de kapsıyor. Kaynak arşivin dosya özetlerini, her vaktin paydasını ve dört toleransta eski sonuçları `node research/profile-checks48.mjs` ile kontrol ediyoruz.

- **Katalog kimliğiyle altı çift**. Doha’da NPZJS ile akşam ve yatsı 90/90. Tunus grubunda yalnız Kafsa’yı INM noktasından 26TG9 noktasına ve yerel ufuk hesabına taşıdık. İmsak ve yatsı 40/40, akşam 68/68. Fas’ta 15 katalog noktasının doğuşu 1.380/1.380. Kafsa’daki nokta değişikliğini sabit koordinat iyileştirmesi saymıyoruz.
- **Açık seçimle beş çift**. Moonsighting seçeneği 2 ile öğle, akşam ve yatsı 365/365. Londra’da [dört birebir yatsı](msc78.md) bir dakika kayıyor. [KTN01 ve KTN02](jakim78.md) için yalnız yatsıyı bölge hesabından alınca 4.380/4.380. [Moskova](moscow59.md) 2021 Ramazanında yakın saatleri koruyan denemeyle 30/30 imsak ve altı vakitte sıfır birebir kayıp.
- **Yerel denemeyle beş çift**. Southall’da M25 ile imsak, doğuş, öğle ve yatsı 31/31. Ancak Aralık 2026’da 20 birebir ikindi değişti. [2026 genelinde](southall71.md) M25 hesabında 64, yerel ikindiyi koruyunca 63 vakit üç dakikayı aşıyor. [Amman’da](amman75.md) iki noktalı modelle ilk üç doğuş da eşik içinde, geniş örneklemde 245/252.

Üç eksik ve altı farklı kurala dayanan vakit bu 16 satırın dışında. İlk örneklemin 107/132 sonucu değişmedi. Farklı seçeneklerle aynı günlerin 16 satırında da ±3 sınırına ulaşmak, bütün bölgelerde hedefi sağladığımız anlamına gelmiyor.

Bu sonuçlar bağımsız yeni gözlemler değildir. İkincil kaynaklardan aktarılan takvimler ve sınırlı örneklemler bütün bölgeyi doğrulamaz.

[Doha’nın iki ek ayı](qatar49.md) ile kesintisiz seri 590 güne çıktı. [Benûrî’nin öğle açıklamalarını](zuhr48.md) karşılaştırdık ve ihtiyat süresini eksik vakit yerine kullanmadık. [Hargeysa için bağımsız ilçe sınırları](africa48.md) bir derecelik boylam kaymasının gerçek şehirle bağdaşmadığını gösterdi.

[Doha için 2025’in ilk 118 günü](qatar50.md) eklenince 1 Ocak 2025 ile 9 Aralık 2026 arasında 708 gün doğrulandı. Akşam ve yatsı 708/708 gün ±1, altı vakit de ayrı ayrı 708/708 gün ±2 dakika içinde kaldı. 2026’nın son 22 günü sayılmadı.

### Tarihsel takvimler ve yerel yayınlar

[MWL Avrupa 2010](mwl51.md) ile [Londra 2026](london51.md) ayrı incelemelerdir. [Moskova 2024](russia51.md) iki sonraki yılın kurallarını sınar. Amman’da [İftâ ve Bakanlık](jordan51.md) ile [aynı günlerin iki yıldaki farkları](jordan52.md) kaynak uyuşmazlıklarını gösterir. Bu kontroller başlangıç örneklemindeki tarihleri veya puanları değiştirmez.

[Amman’ın 1982 basılı takvimi](jordan53.md) tek bir referans noktası kullanıyor. [Mart 2025 radyo çizelgesi](amman53.md) ve [Moskova’nın iki mayıs baskısı](moscow53.md) tarihli karşılaştırmalar sağlıyor. [Karaçi kurum incelemesi](pakistan53.md) Benûrî ile Darul Uloom’un ayrı kurumlar olduğunu belgeliyor.

## Ana örneklemin tarih ve konum kapsamı

[132 çiftin tarih sayıları](../site/calendar/review/scope54.csv) ile [konum ve çeyrek dönem sayımları](../site/calendar/review/scope54.json) aynı takvim kayıtlarından türetildi. [Yeniden hesaplama](scope54.mjs) özel arşivdeki dosya özetlerini, konum ve tarih tekilliğini, altı vakti ve her toleranstaki toplamları denetliyor. Konumlar ortak tarihleri paylaştığında o gün her konum için ayrı ölçüm, yöntem ve vakit için tek tarih sayılır. Çeyrekler ocak, nisan, temmuz ve ekimde başlar. Farklı yılların çeyrekleri ayrı tutulur. Dört çeyreğin her birinde bir ölçüm bulunması yılın tüm günlerini kapsamaz.

±3 dakikada %99’a ulaşan 107 çiftin 58’inde 100’den az farklı tarih var. Bu sayı güven aralığı veya asgari örneklem kuralı olarak kullanılmadı. Her çiftin desteği ayrıca incelenmeli. Örneğin Mısır’ın ilk örnekleminde 38 konum-gün, 19 konum ve yalnız iki farklı tarih var. [Diyanet ve Moonsighting incelemesi](independence54.md) geliştirme ve sonradan açılan karşılaştırmaları ayırıyor.

Türkiye ve Almanya grubunda 49 konumun her birinde 365 gün var. Toplamda %99’u geçtiği halde en az bir konumda veya bir konumun herhangi bir çeyreğinde %99’un altında kalan iki çift Diyanet imsak ve yatsı. [Marl-Hamm](../site/calendar/review/marl-hamm.json) noktasında nisandan hazirana 91 günde imsak 21, yatsı 34 kez ±3 dakikada eşleşti. Temmuzdan eylüle 92 günde bu sayılar 37 ve 44. Diğer iki çeyrekte bütün vakitler eşleşti. Noktayı veya ülke toplamını değiştirmedik.

[Londra 2025](london54.md) sınaması, ayarları değiştirmeden isteğe bağlı M25 denemesinin bir yıl geriye genişletilmesini destekledi. [Moskova 2022](moscow54.md) aynı geçiş kuralının yıldan yıla kullanılamadığını gösterdi.

### Kısa örneklemler için ek takvimler

[Ümmü’l-Kurâ kontrolünde](umm55.md) basılı ay seçimiyle 1448’de 1.420 konum-günde 8.520 saat ±2 dakika içinde kaldı. Akşam öngörüsünün etkisi iki sınır tarihinde ayrıca gösterildi. 1444’teki diğer kurum yayını altı şehirde 90 dakika kullanıyor. [İskenderiye ve Asvan’da](egypt55.md) 732 yeni vakit ±1 dakikada eşleşti. [Kuveyt’te](kuwait55.md) iki tarihli kurum kaydı ile yılı doğrulanamayan çizelge ayrı tutuldu. [Dubai’de](dubai55.md) dizinden okunan 56 günde üç dakika dışına çıkan beş kayıt korundu. Ek sonuçlar ana örneklemle toplanmadı.
