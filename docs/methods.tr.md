# Hesaplama yöntemleri

[Başlangıç](../README.tr.md) · [English](methods.md) · [API](api.tr.md) · [Yöntemleri karşılaştır](https://docs.azanair.com/compare?lang=tr)

Açılar Güneş’in ufkun kaç derece altında olduğunu gösterir. Yatsı sütunundaki süreler gün batımından başlar. Son sütundaki dakikalar belirtilen vakte eklenir. Yerel takvimler ek düzeltmeler uygulayabilir.

| Kod | Sabah | Yatsı | Diğer kurallar |
| --- | ---: | ---: | --- |
| mwl | 18° | 17° | |
| isna | 15° | 15° | |
| egypt | 19,5° | 17,5° | |
| umm-al-qura | 18,5° | 90 dk | Ramazan gecelerinde 120 dk |
| karachi | 18° | 18° | |
| tehran | 17,7° | 14° | Akşam açısı 4,5° |
| gulf | 19,5° | 90 dk | |
| kuwait | 18° | 17,5° | |
| qatar | 18° | 90 dk | |
| singapore | 20° | 18° | İsteğe bağlı yukarı yuvarlama ve öğle +1 dk |
| france | 12° | 12° | |
| russia | 16° | 15° | |
| moonsighting | 18° | 18° | Mevsimsel alacakaranlık sınırları |
| dubai | 18,2° | 18,2° | Öğle ve Akşam +3 dk · Doğuş −3 dk |
| jakim | 18° | 18° | Öğle +1 dk, Kelantan yatsı 17° |
| tunisia | 18° | 18° | Africa/Tunis saat diliminde ülke TN ise veya belirtilmemişse öğleye 7, akşama 2 dk eklenir |
| algeria | 18° | 17° | Başka ülke belirtilmedikçe Africa/Algiers için akşam +3 dk |
| kemenag | 20° | 18° | Namazlar +2 dk, doğuş −2 dk |
| morocco | 19° | 17° | Öğle ve Akşam +5 dk · Doğuş −2 dk |
| portugal | 18° | 80 dk | Öğle +5 dk, Akşam +3 dk, Yatsı akşamdan 77 dk sonra |
| jordan | 18° | 18° | Akşam +5 dk |

JAKIM ve Kemenag önce saniyenin kesirli kısmını atar, sonra namaz vakitlerini yukarı, doğuşu aşağı yuvarlar. Kalan saniye sıfırsa dakika değişmez. [Malezya sabah kontrolleri](regional-controls.md#malaysian-dawn-rounding). JAKIM için `jakimRegion: "kelantan"` yalnızca yatsı açısını değiştirir. Konumdan eyalet çıkarılmaz. Hesap verilen koordinata aittir, bölge takvimleri farklı olabilir.

## Güneş konumundan yerel saate

1. Hesap, gözlemci yüksekliğini sıfır alır. Güneşin doğuşu ve batışı için −50 yay dakikası kullanılır.
2. Güneş en yüksek noktadayken oluşan gölgeye standart ikindi için cismin bir boyu, Hanefî hesabında iki boyu eklenir.
3. Açıya bağlı alacakaranlıkta gece payı açı / 60 ile sınırlanır. Moonsighting günlük hesapta kendi mevsimsel kurallarını uygular.
4. Yöntemin düzeltmeleri eklenir ve vakitler JAKIM ile Kemenag dışında en yakın dakikaya yuvarlanır. İmsak hatırlatması sabah vaktinden 10 dakika öncedir. Her vaktin UTC farkı ayrı hesaplanır.

## Ramazan

Ümmü’l-Kurâ yönteminde `ramadanNight` doğruysa yatsı gün batımından 120 dakika sonra, diğer gecelerde 90 dakika sonra başlar. Diğer yöntemler bu seçeneği kullanmaz. `isRamadanNight` için 29 veya 30 gecelik aralığı uygulama sağlar. `firstEvening` dahildir, `eidEve` hariçtir. Kütüphane hilal gözlemi tahmin etmez.

[Kral Fahd Kompleksinin 1448 takviminde](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9) 120 dakikalık aralık 8 Şubat–8 Mart 2027 tarihlerinde, iki gün de dahil olmak üzere basılıdır. API örneğindeki gece öngörüsü bir gün önce başlayıp bir gün önce biter. Basılı saatleri karşılaştırırken satırdaki aralığı kullanın. Hatırlatmalarda ilk ve son akşamı yerel duyurudan doğrulayın. [Sağlık Bakanlığının 2023 çizelgesinde](https://www.moh.gov.sa/Documents/small.pdf#page=2) incelenen altı şehirde Ramazan boyunca 90 dakika kullanılmıştır.

## Yüksek enlemler ve gece

`polar` için varsayılan `nearest-latitude` ekvatora doğru alternatif enlem arar. `nearest-day` alternatif gün kullanır. `unresolved` tam çözüm yoksa hata verir. `highLatitude` seçenekleri `angle`, `seventh` ve `half` değerleridir.

`civil-day` aynı güne sığan bir tahmin arar. Mutlak enlem en az 48° ise aynı boylamda 45° yönüne yarım derecelik adımlarla ilerler. Sabit süreleri gece yarısında başa sarmaz. [Tam algoritma ve sınırlar](methods.md#polar-regions).

Bildirimlerde `utcMinute`, `dayOffset` ve `estimated` değerlerini kontrol edin. Saat değişiminde aynı yerel dakika iki kez oluşabilir. `calculateOvernightEvents` gerçek gün batımını ve ertesi güne sarkan vakitleri korumayı dener.

Güneşin doğmadığı günün sonunda gerçek gün batımı yeniden bulunduğunda gece işlevleri `highLatitude` seçimini kullanır. Moonsighting için bu durumda varsayılan pay 18/60’tır. 55° kuzey ve üstünde `method-2-previous-night` denemesi, açı ayarında sabah için dakikaya yuvarlanan gece süresinin yedide birini ve mevsimsel sınırı uygular. Aday sabahı erkene almamalı, yatsıdan sonra ve doğuştan önce kalmalıdır. Yatsı kuralı ve açıkça seçilen yarım veya yedide bir seçenekleri korunur. [Geçiş sınamaları](https://github.com/AzanAir/prayer-times/blob/main/research/moonsighting.md#restored-sunset).

`calculateCheckedOvernightEvents(options, previousRamadanNight)` istenen tarihte biten geceyi kontrol eder. İkinci argüman önceki akşamı, `options.ramadanNight` istenen akşamı belirtir. Yalnızca erken hatırlatma çakışırsa imsak sabaha taşınır ve `imsakAtFajr` doğru olur. Aynı anda iki bildirim kurmayın. Yatsı ile sabah çakışırsa `local_prayer_night_collision`, gündüz sırası geçersizse `local_prayer_unresolved` hatası oluşur.

## Deneysel Diyanet modeli


[İlkbahar tahmini](regional-controls.md#spring-forecast) için `calculateDiyanetSpringTrial` hedef tarihten hemen önceki yedi yerel takvim gününü alır. Yaz ve sonbahar denemeleri modelde imsak geçişi bulunmayan ilk yedi günü kullanır.

[Yedi günlük alacakaranlık denemesi](regional-controls.md#seven-day-twilight-trial) için `calculateDiyanetWeekTrial` aynı yerin yayımlanmış yedi günlük verisini kullanır. Yalnız 2027’de kuzeyde modelin 18° imsak geçişi bulamadığı dönemle sınırlıdır. Genel sonuçlara uygulanmaz.

[Ülke koduna göre kullanım](diyanet.tr.md) · [Kurallar ve kaynaklar](rules.tr.md) · [Mevsimsel hesap ayrıntıları](seasonal-model.tr.md)

Resmî vakit gerektiğinde Diyanet’in yayımladığı takvimi kullanın.

## Moonsighting Committee

Sabah ve yatsı için mevsimsel sınırlar, Güneş hesabı UTC’ye göre önceki günden başlasa bile konumun yerel tarihini izler. [Waitangi’de](https://docs.azanair.com/research?lang=tr#moonDateStudy) saat değişimleri incelendikten sonra 2.190 vaktin 385’inde bir dakikayı aşan fark kaldı. Nedeni henüz doğrulanmadı.

[Moonsighting SSS](https://www.moonsighting.com/faq_pt.html) 1.2 bölümünde aynı boylamda 0,1° adımlarla gün batımını arıyor. AzanAir varsayılan olarak 0,5° adımlarla geçerli günlük çizelgeyi arıyor. Varsayılan koordinat profili, 3.1 ve 5.1 bölümlerinde önerilen öğle için beş ve akşam için üç dakikalık payları eklemiyor. [Yöntem karşılaştırması](https://docs.azanair.com/methods/moonsighting?lang=tr)

0.7.0 sürümünde 2026–30 için doğrulanmış 25 katalog kimliğinde komitenin öğleye beş ve akşama üç dakikalık payı uygulanır. Genel şafak ve seçilen ikindi korunur. Koordinat hesabı ve açık profiller değişmedi. `catalogProfile: "standard"` · [Research](https://docs.azanair.com/research?lang=tr#moon88)

Kutup gündüzünde genel (general-standard, method-0) ve beyaz (white-standard, method-1) şafak profilleri, yerel tek veya çift gölge ikindisini öğle ile akşam arasındaysa ve en yakın enlem takdirinden bir dakikadan fazla farklıysa kullanır. Daha küçük farklarda takdir ve işareti korunur. Varsayılan profil değişmedi.

Genel şafak ve standart ikindiyi iki payla birlikte kullanmak için `method: "moonsighting"` ve `moonsightingProfile: "general-standard"` seçin. Bu önizleme [Adhan Moonsighting ayarlarıyla](https://github.com/batoulapps/adhan-js/blob/42f9e64c00b32866485fad369bb74edf4e03674b/src/CalculationMethod.ts) öğleye beş, akşama üç dakika ekler. Standart ikindi gerektirir. Ülkeye göre otomatik seçilmez. [Kanada takvimleriyle karşılaştırma](regional-controls.md#canadian-ramadan-calendars).

0.7.0 sürümünde [1 numaralı çift sütunlu çizelge](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=1&both=true&time=0) için beyaz şafak ve standart ikindiyi `moonsightingProfile: "white-standard"` ile seçebilirsiniz. [2 numaralı çift sütunlu çizelge](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=true&time=0) için kızıl şafak ve Hanefî ikindiyi `moonsightingProfile: "red-hanafi"` ve `madhab: "hanafi"` ile seçin. İki seçenek de öğleye beş, akşama üç dakika ekler. Şafak kuralını ikindi tercihinden ayrı belirleyin. 2024–26 yıllarında altı şehirde 2.192 günün 2.088’inde iki çizelgenin yatsı saatleri üç dakikadan fazla ayrıldı. Kutup bölgelerinde doğuş veya batış eksikse yerel ikindi seçilen gölge katsayısını kullanır. [21 Haziran 2026’da Tromsø’da](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=true&time=0) Hanefî ikindi 19.30, standart ikindi 17.58 olur. Kutup kışında takdir edilen ikindi basılı saatten farklı olabilir.

Kurumun [0 numaralı çizelgesinde](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0) iki ikindi sütununu birlikte yazdırın. Genel şafak için Asr(S) sütunu `general-standard`, Asr(H) ise `method-0` ile karşılaştırılabilir. Londra 2026’da varsayılan hesabın yatsısı genel şafakta 365/365, kızıl şafakta 102/365 gün ±1 dakika içindedir. Yalnız yatsı sütunu bu iki takvim arasında değişir. İkindi tercihini sabit tutun.

[Komitenin 0 ve 1 numaralı seçenekleri](https://www.moonsighting.com/pray.php)
için `method: "moonsighting", madhab: "hanafi"` ile birlikte genel şafakta
`moonsightingProfile: "method-0"`, beyaz şafakta `"method-1"` seçin.
İkisi de öğleye beş ve akşama üç dakika ekler. Gece yarısını geçen yatsının
gün farkını koruyun. İki seçeneği 2027 için Berlin, Cape Town ve Tokyo’da
sınadık. Kutup bölgelerinde doğrulanmadı.

Enlemi yuvarlamadan kullanın. 55° kuzeyde gecenin yedide biri kuralı başlar. Newcastle yakınında aynı boylamda 54,989692°’den 55°’ye geçince [komite takviminde](https://www.moonsighting.com/pray.php) 2026–28 boyunca sabah en fazla 67, yatsı 25 dakika değişti. Doğuş ve batıştaki astronomik fark en fazla beş saniyeydi.

2 numaralı önizlemeyi seçmek için `method: "moonsighting", moonsightingProfile: "method-2"`
kullanın. Standart ikindi ve kırmızı şafak (Ahmer) esas alınır. Öğleye beş,
akşama üç dakika eklenir. Seçenek verilmezse genel şafak ve eski vakitler
korunur. Bu seçenek Hanefi ikindiyle veya başka bir yöntemle kullanılamaz.
Kutup ve mevsim kuralları AzanAir’a özgüdür. Önbellek anahtarına seçeneği
ekleyin. [Kaynaklar ve karşılaştırmalar](https://docs.azanair.com/methods/moonsighting?lang=tr#calendar).

Kutup gecesinde 2 numaralı seçeneğin varsayılan enlem araması sırasında,
gerçek konumda iki −18° geçişi de hesaplanabiliyorsa ve tahmini güneş doğuşu
ile akşam bu ikisinin arasında kalıyorsa sabah ve yatsı yerel geçişleri kullanır.
Bu vakitler için açıklamada `polarSubstitution: false` görülür. Güneş doğuşu
ve akşam yine tahminidir. [118 günlük inceleme](https://docs.azanair.com/methods/moonsighting?lang=tr#polar-tr).

0.7.0 sürümünde `general-standard`, `method-0`, `white-standard` ve `method-1` için de en yakın enlem takdirinde yerel −18° geçişlerine bakılır. Yerelde doğuş ve batış yoksa ve iki geçiş tahmini doğuş ile akşamı çevreliyorsa kuzey enlemi ile Güneş dik açıklığı farkını denetliyoruz. Hesap gününün iki ucunda da fark 90°50′ değerini aşıyorsa iki geçişi de kullanıyoruz. Yalnız bir uçta ve üst geçişte bu koşul sağlanıyorsa varsayılan yüksek enlem kuralıyla sadece ilgili vakti değiştiriyoruz. Başlangıç sabahı, bitiş yatsıyı belirliyor. Bu sınırlar AzanAir tercihidir. Profil seçilmediğinde önceki tahmin korunur.

Bu dört profilde 60° kuzeyin üzerinde varsayılan kutup ve yüksek enlem seçenekleriyle yerel gün hesaplanamıyorsa yalnız ikindiye takdir uygulamayı deniyoruz. Güneş dik açıklığının −18° altında olmasını, önceki gün, seçilen gün ve ertesi gün için doğuş ile batışın bulunmasını arıyoruz. Takdir edilen ikindiyle yerel gün mevcut aralık ve sıralama denetimlerini geçmelidir. Bu durumda yalnız ikindide kutup takdiri işareti bulunur. Sabah ve yatsı yine mevsimsel tahmin olabilir. Kış için bu sınırları AzanAir belirledi.

Bu dört açık profilde, varsayılan yüksek enlem ve kutup seçenekleriyle kısa gecelerde önceki batış ile bugünkü doğuşu kullanıyoruz. Kuzey enlemi ile üç ardışık UTC gece yarısındaki en küçük Güneş dik açıklığının toplamı 84°’yi aşmalı. Yuvarlanmış UTC geçişleri arasındaki sürenin yedide biri ve mevsimsel sınır kullanılır. Fark en fazla bir dakika olduğunda veya önerilen sabahla doğuş arasında beş dakikadan az kaldığında eski sonuç korunur. Yalnız sabah ve hatırlatma değişir. Açıklamadaki isteğe bağlı `precedingNightMinutes` alanı süreyi verir. Önceki yatsıyla çakışmalar için gece denetimi yapan işlevi kullanın.

Aynı dört profilde, 60° kuzeyin üzerinde yerel ufuk geçişleri ve varsayılan ayarlar kullanıldığında yatsıyı ayrıca kontrol ediyoruz. Mevsimsel yatsı ertesi doğuşa denk gelir veya onu geçerse, yuvarlanan batış ve doğuş arasındaki sürenin yedide biri de beş dakikaya yuvarlanırsa yatsı batıştan beş dakika sonra olur. Üç dakika pay eklenen akşam ile yatsı arasında iki dakika kalır. İsteğe bağlı `followingNightMinutes` alanı gece süresini verir. Bu yuvarlama kararı AzanAir’e aittir. Çok kısa aralıkları yerel kurumdan doğrulayın.

Kızıl şafak önizlemesi yalnızca ikindiye takdir uygulayarak geçerli bir gün elde
edebiliyorsa yerel doğuş ve batışı korur. Gece yarısı güneşinde yerel gölge
hesabı öğleden sonra ve akşamdan önce sonuç veriyorsa onu kullanır.

## Singapur önizlemesi

Singapur’da sabit takvim karşılaştırma noktası için [calculateSingaporeTimetableTrial({date})](regional-controls.md#singapore-calendar-trial) 2023–27 oruç günlerini MUIS takviminden seçer. 2025 ikindisinde ayrı bir tahmini sınar.

`method: "singapore"` normalde en yakın dakikayı kullanır. `singaporeProfile: "upward"` eklenirse doğuş dahil her vakit saniye kalması koşuluyla bir üst dakikaya çıkar. Öğleye ayrıca bir dakika eklenir. Başka bir yöntemde bu seçenek reddedilir. [MUIS takvimleri](https://www.muis.gov.sg/resources/islamic-calendar/) ile 2025–2027 karşılaştırmasında 6.570 vaktin 6.542’si bir dakika içinde kaldı. Bu ayar Adhan JS’deki tercihi sınar. MUIS’in hesap kuralı olarak doğrulanmadı.

## Seçimlik bölgesel denemeler

- Singapur’da yalnız yerel Ramazan oruç günleri için `singaporeProfile: "upward-iftar"` seçilir. Yukarı yuvarlamaya ek olarak akşam bir dakika gecikir. Diğer günler `"upward"` kullanılır. Oruç günü ile Ramazan gecesi aynı tarih aralığı değildir.
- `regionalProfile: "doha"` yalnız standart ikindili `qatar` için sabah −1, öğle ve ikindi +1, akşam ve yatsı +3 dakika uygular. İmsak sabahın on dakika önündedir. Yatsı akşamdan 90 dakika sonradır.
- Tunus yöntemi Africa/Tunis saat diliminde ülke TN ise veya belirtilmemişse öğleye yedi, akşama iki dakika ekler. `regionalProfile: "tunisia-solar"` iki payı kaldırır. `tunis` seçeneği Africa/Tunis saat diliminde standart ikindiyle iki payı da bir kez uygular. [Enstitü karşılaştırması](regional-controls.md#tunisia).
- Cezayir yönteminde `Africa/Algiers` ile ülke belirtilmemişse veya `DZ` ise akşama üç dakika eklenir. Diğer saat dilimlerinde ve özel saat farkı işlevlerinde gün batımı korunur. `regionalProfile: "algeria-3"` üç dakika ekler, `"algeria-sunset"` eklemez. Pay yalnızca bir kez uygulanır. [İki takvimle karşılaştırma](regional-controls.md#algeria).
- 0.7.0 sürümünde 2025–26 için Kayrevan (6B3BY) ve Bizerte (JL2RS) katalog kayıtlarında yalnız akşam değişir. Ufuk alçalması için sırasıyla 68 m ve 3 m kullanılır. INM bu formülü doğrulamadı. Koordinat hesabı için `catalogProfile: "standard"` seçin.
- [Enstitü noktaları denemesi](regional-controls.md#tunisia-site-trial) için 2025–26 döneminde `calculateTunisiaTimetableTrial({date, site})` ile `gafsa`, `kairouan` veya `bizerte` seçin. 0.7.0 sürümü Kafsa için 2027’yi de kapsar. İkindi için `madhab` alanında `standard` (varsayılan) veya `hanafi` seçebilirsiniz. Deneme enstitünün sabit koordinatlarını kullanır.
- `regionalProfile: "tunisia-2"` yalnız akşama iki dakika ekler, öğleyi meridyen geçişinde bırakır.
- `calculateJakim2027Trial({date, area})` WLY01, WLY02, MLK01, SWK08, KTN01, KTN02, JHR02, SBH07, TRG01, PLS01, PNG01, JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06 veya dokuz [Selangor ilçesinden](regional-controls.md#selangor-and-federal-areas-in-2027) birini seçin. Eski SGR01 kodu tek bir ilçeyi tanımlamaz. İsteğe bağlı `eSolatZone`, seçilen ilçeyi Selangor’un 2027 koduyla doğrular. Klang için `area: "klang", eSolatZone: "SGR08"` kullanın. Eski SGR03 kodu artık Petaling’i verir. SWK kodları e-Solat takvimlerini gösterir. [2027 Sarawak eyalet numaraları](regional-controls.md#sarawak-in-2027) farklıdır.
- `calculateJakim2027CatalogTrial({date, location})` 2027’de [doğrulanmış 29 katalog kaydı](regional-controls.md#selangor-and-federal-areas-in-2027) için `{area, events}` döndürür. Özgün kaydı kullanın. Klang’da 20 Ekim ve 18 Kasım sabahı basılı takvimden iki dakika geç çıkıyor.
- `calculateJakimCatalogTrial({date, location})` 2025 ve 2026 için doğrulanmış 31 Malezya katalog kaydında `{zone, events}` döndürür. Destek Kuala Lumpur için 2014, Labuan için 2018 (Ağustos 2018 hariç), Kota Bharu için 2022, Klang, Sungai Petani ve Kulim için 2023 yılında başlar. Özgün kaydı kullanın. Ülke, koordinat veya saat dilimi değişirse işlem reddedilir. [Sungai Petani için KDH02](regional-controls.md#kedah-monthly-asr), [Kulim için KDH05 (`365FH`)](regional-controls.md#kulim-catalog-comparison) kullanılır.
- `calculateMunichTimetableTrial({date, madhab})` Münih katalog noktasında [Al-Ummah çizelgesini](regional-controls.md#munich-mwl-trial) karşılaştırır. Aralık 2026 ile 2028 sonu arasında kullanılabilir. İkindi tercihini açıkça belirtin.
- `calculateLondonTimetableTrial({date, madhab})` 2023–32 için [M25 içindeki Londra takvimini](regional-controls.md#london-inside-the-m25) tahmin eder. İkindi için `standard` (varsayılan) veya `hanafi` seçilebilir. Europe/London saat dilimini ve gözlemsel sürelerden türetilen modeli kullanır. Genel MWL hesabı değişmedi.
- 0.7.0 sürümünde `jakimIshaZone: "KTN01" | "KTN02"` yalnız yatsıyı doğruladığınız Kelantan bölgesine göre hesaplar. `method: "jakim"`, `countryCode: "MY"`, `timezone: "Asia/Kuala_Lumpur"` ve 2018–27 gerekir (KTN02 için 2021 hariç). `jakimRegion` ile birlikte kullanılamaz. Altı vakit için [bölge işlevlerini](regional-controls.md#kelantan-isha) kullanın.
- 0.7.0 sürümünde Kota Bharu ve Jeli’nin doğrulanmış iç kesimlerinde koordinat nesnesiyle birlikte açıkça `catalogProfile: "local"` seçilirse yatsı istasyonu belirlenir. Bunun için `method: "jakim"`, `countryCode: "MY"`, `Asia/Kuala_Lumpur` ve 2022–27 arasında bir tarih gerekir. Yalnız yatsı değişir. Elle seçilmiş `jakimRegion` ve `jakimIshaZone` önceliklidir. Standart profil, profil belirtilmeyen koordinatlar ve kapsam dışındaki noktalar önceki sonucu korur. Profili önbellek anahtarına ekleyin. GPS hata payı bir sınıra ulaşıyorsa bölgeyi [JAKIM](https://www.e-solat.gov.my/) üzerinden kontrol edin.
- `calculateJakimHistoricalZone({date, zone})` WLY01 için 2014–26, WLY02 için 2018–26 (Ağustos 2018 hariç), KTN01–02 için 2018–26 (KTN02’de 1–23 Nisan 2020 hariç), KDH02, KDH05 ve SGR01–03 için 2023–26 ve ayrıca SGR01 için 2018–21 dönemini destekler. SGR01 için 2022 kapsam dışıdır. [2019 sabah açısı](regional-controls.md#malaysia-in-2019) SGR01 için 29 Kasım’da 20°’den 18°’ye geçer. WLY01 ve WLY02 için 30 Kasım esas alınır. Labuan’ın katalog kimliği `SLKGC`. 28 Kasım’da SGR01 hesabı 05.43, e-Solat takvimi 05.51 gösterir. Yalnız 2026’da SGR03 içindeki Bukit Jugra zirvesi için `site: "bukit-jugra-summit"` eklenirse güneş bir dakika erken, akşam bir dakika geç hesaplanır. Yirmi ek kod 2025–26 için geçerlidir (MLK01, SWK08, JHR02, SBH07, PLS01, TRG01, PNG01, JHR03, JHR04, KDH01, NGS03, PHG02, PRK02, PRK05, PRK06, SBH01, SBH04, SWK02, SWK04, SWK06). WLY01 ve SGR01 için Tanjung Rhu köyünü, SGR02 ve SGR03 için bir batı ve iki doğu noktasını kullanır. Diğer yıl ve bölgeler hata verir. [Kontroller](regional-controls.md).
- `calculateJakimZoneEvents({date, points, jakimRegion})` içindeki points dizisinde her nokta latitude ve longitude içerir. Malezya yerel saati ve standart ikindi kullanılır. Doğuş için en erken, diğer vakitler için en geç değer seçilir. Kelantan için isteğe bağlı `jakimRegion: "kelantan"` kullanılır. Bölge noktaları otomatik belirlenmez.

- `diyanetDawnTransition: "moving-sun"` deneysel world ve seasonal hesabında referans gecesi oranını sınar. 48° ≤ kuzey enlemi < 60° aralığında imsak ve yatsı değişebilir. Yalnız 2027 takvimleriyle karşılaştırıldı. [Deney](regional-controls.md#moving-sun-reference-night).
- `diyanetDawnTransition: "moving-sun-first"` · Bu deneyde hareketli Güneş referans oranını değiştirirse o yıl yalnız bu kural kullanılır. Oran değişmezse gece yarısı öncesi kuralı denenir. Önceki güne taşan imsakta tarih farkını koruyun. Gerçek −18° geçişi olmayabilir. [2027](regional-controls.md#moving-sun-first)
- `diyanetDawnTransition: "pre-midnight"` yalnızca deneysel world profili ve seasonal takdiri ile kullanılır. Tahmini sabah vakti gece yarısından önceyse önceki günün tarihini koruyun. O gece gerçek −18° geçişi bulunmayabilir.
- İsteğe bağlı `calculateMoroccoCatalogTrial({date, location, model: "elevation-sunrise"})` standart doğuş ile rakım tahmininden erken olanı alır. Önceki günlerin takvimine ihtiyaç duymaz. Diğer vakitler standart hesapta kalır. Yalnız Ekim–Aralık 2026 döneminde incelenen 15 konum için geçerlidir.
- İsteğe bağlı `calibrated-sunrise` modeli 15 şehirde 1–7 Ekim 2026 takviminden çıkarılan doğu ufkunu kullanır. 8 Ekim 2026–9 Ocak 2027 arasında rakım hesabı yuvarlanmamış tahmine en fazla 60 saniye uzaktaysa korunur. Yalnızca doğuş değişebilir. [Araştırma](regional-controls.md#morocco)
- `calculateMoroccoTimetableTrial({date, latitude, longitude, observations})` aynı noktada art arda yedi günlük GMT gözleminden sonraki doğuş ve akşamı tahmin eder. Yuvarlanmamış yerel tahmine 60 saniye veya daha yakın olan varsayılan vakitleri korur. [Fas deneyi](regional-controls.md#morocco).
- `fitMoroccoHorizon({latitude, longitude, observations})` yedi günlük yerel takvimden doğu ve batı ufkunu tahmin eder. Her satırda `date`, `sunriseGMT` ve `maghribGMT` alanlarını kullanın. Saatleri GMT olarak, tarihleri art arda girin. [Deneme](regional-controls.md#morocco).
- `moroccoHorizon: {east, west}` yerel takvime ait doğu ve batı ufuk alçalmalarını derece olarak alır. Konumdan otomatik değer seçilmez. [Bölgesel kontroller](regional-controls.md).
- `calculateDohaTimetableTrial({date, madhab})` 1 Ocak 2025–9 Aralık 2026 Doha baskılarıyla karşılaştırma içindir. 26 Haziran 2025’ten itibaren yalnızca öğle değişir. [Öğle kontrolü](regional-controls.md#doha-printed-noon).
- `calculateDawatDhuhrTrial({date, site})` Pakistan’daki sekiz daimî çizelge için yalnızca öğleyi tahmin eder. [Yerler ve dönemler](regional-controls.md#dawat-e-islami-dhuhr).
- `calculateAmmanTimetableTrial({date, madhab})` Amman/Zerka için iki noktalı bir denemedir. 0.7.0 sürümündeki Hanefî seçimi yalnızca ikindiyi etkiler. Takvim puanları standart ikindiye aittir. [Kapsam ve sınamalar](regional-controls.md).

### Lizbon takvimi denemesi

[Moskova denemesi](regional-controls.md#moscow-calendar-trial) için `calculateMoscowTimetableTrial({date})` kullanılır. 2020 ve 2021 Ramazan örneklerini ve Ocak 2025–Aralık 2026 dönemini kapsar. 0.7.0 sürümüne 1 Ocak 2020–31 Ocak 2027 dönemi de eklendi. Yıla özgü sınırlar Rusya yöntemini değiştirmez.

[Kingston 2024–26 denemesinde](regional-controls.md#kingston-calendar-trial) `calculateKingstonTimetableTrial({date})` sabah vaktini ve ön uyarıyı birlikte en fazla bir dakika kaydırabilir. Bu geriye dönük seçenek yalnız bu cami için geçerlidir. `guard: "dual"` verildiğinde seçilen dakika hem JPL DE421 hem PyEphem ile hesaplanan 15° geçişine en çok 60 saniye uzaktadır. Seçenek verilmezse önceki deneme korunur.

[2026–27 Lizbon denemesinde](regional-controls.md#lisbon-dawn-trial) `calculateLisbonTimetableTrial({date})` yalnız sabah ve ona bağlı imsak vaktini tahmin eder. Portekiz varsayılanı değişmedi.

### Moonsighting önceki gece denemesi

Standart ikindi için `moonsightingProfile: "method-2-previous-night"` seçilebilir. 55° kuzey ve üstünde, önceki günün yerel gün batımıyla bugünkü doğuşu tam dakikaya yuvarlayıp aradaki gecenin yedide birini kullanır. Sabahın mevsimsel sınırı korunur. Takdir konumunda veya önceki gün batımı yoksa yöntem 2 korunur. Seçimi önbellek anahtarına ekleyin. Günler arasında `calculateCheckedOvernightEvents` kullanın. 2025–28 taramasındaki 696 çakışmanın 68’inde bu kontrol hâlâ hata verdi. Çözülemeyen geceyi zamanlamayın.

### Moonsighting yerel ikindi denemesi

0.7.0 sürümünde kızıl şafak ve Hanefî ikindi için `moonsightingProfile: "red-hanafi-local-asr"` ile `madhab: "hanafi"` birlikte seçilebilir. Aşağıdaki kontroller iki gölgeyle uygulanır. Yedi kutup takviminde 287 yerel sonuç bir dakika değişti, 163 ek ikindi ±1 içine girdi. ±3 sayısı değişmedi. [Longyearbyen 2027 takviminde](https://www.moonsighting.com/praytable.php?year=2027&tz=Arctic/Longyearbyen&lat=78.2186&lon=15.64007&method=2&both=true&time=0) 21 tarihte Asr(H) yatsıdan en az beş dakika sonra. İki vakte de ±3 dakika pay verildiğinde bile araya akşam vakti sığmıyor.

Standart ikindiyle `moonsightingProfile: "method-2-local-asr"` seçeneği 55° kuzeyden itibaren ayrı bir deneme sunar. Gerçek yerel gölge hesabı ile öğle deklinasyonunu sabit tutan hesabı karşılaştırır. Yuvarlanmış vakitler tam iki dakika farklıysa ortadaki dakika yalnızca hareketli Güneş hesabına 60 saniye içinde kaldığında, öğle ile akşam arasındaysa ve UTC farkı değişmiyorsa kullanılır. Değişen vakitler `estimated: true` işareti taşır. Takdir edilen ikindi ve önceki gece hesabı değişmez.

### Ocean County ikindi denemesi

[Ocean County takvim denemesi](regional-controls.md#ocean-county-asr) için `calculateOceanCountyTimetableTrial({date})` yalnızca Toms River’daki camide 2025–27 tarihlerini kapsar. Sadece ikindi en fazla bir dakika değişebilir. Değişen sonuç tahmin olarak işaretlenir. Diğer konumlarda normal ISNA hesabı geçerlidir.
