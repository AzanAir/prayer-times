# Doha ve Kota Bharu için katalog kimliğine göre yerel vakit seçimi

Katar’da 3, Malezya’da 31 katalog kaydını inceledik. Her ülkenin yalnızca bir noktasında hem konum kimliği hem de uygun takvim doğrulandı. [Sonuçlar](../site/calendar/review/local47.json) ana şehir karşılaştırmasından ayrı tutulur. Bir katalog kimliğinin eşleşmesi için enlem, boylam, ülke ve saat dilimi de değişmeden kalmalıdır.

## Doha

[Katar Takvim Evinin Muharrem 1447 duyurusu](https://www.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=3) Doha takvimini doğu kıyısında El Hor’dan El Vekre’ye kadar ortak referans kabul ediyor. Bu ifade ülkenin tamamında her şehrin kendi gün batımına üç dakika eklenmesini doğrulamıyor. Er Reyyan (3T3QC) ve Duhan (Y6C79) için bu araştırmada otomatik değişiklik önermiyoruz.

NPZJS konumunda (25.251557, 51.564826, QA, Asia/Qatar) [önceki 237 günü](../docs/regional-controls.md#doha-evening-preview) ve [59 ek günü](regions45.md) birlikte kontrol ettik. Çakışan 30 günün altı sütunu da aynıydı. Her tarihi bir kez saydık. 26 Haziran–25 Temmuz 2025, 18 Şubat–19 Mart 2026 ve 18 Nisan–9 Aralık 2026 aralıkları toplam 296 gündür. Her gün yatsı ile akşam arasında tam 90 dakika vardı.

| Vakit | Şehir ±1 | Yalnız akşam ve yatsı ±1 | Şehir ±3 | Yalnız akşam ve yatsı ±3 | Bozulan birebir |
|---|---:|---:|---:|---:|---:|
| İmsak | 279 | 279 | 296 | 296 | 0 |
| Güneş | 296 | 296 | 296 | 296 | 0 |
| Öğle | 264 | 264 | 296 | 296 | 0 |
| İkindi | 258 | 258 | 296 | 296 | 0 |
| Akşam | 0 | 296 | 294 | 296 | 0 |
| Yatsı | 0 | 296 | 294 | 296 | 0 |

Şehir hesabıyla daha önce birebir olan 21 imsak saatinin tamamı tam Doha profiliyle değişti. Sadece `doha-evening` kullanıldığında eski eşleşmeler kaldı. Akşamda 70 ve yatsıda 70 yeni birebir eşleşme oluştu. Yalnızca kontrol edilen tarihler doğrudan kanıtlıdır. Aynı profilin bütün yıla veya gelecek yıllara genellenmesi ek doğrulama gerektirir.

### Kış kontrolü ve otomatik seçim

[Katar Takvim Evinin arşivinden](https://mail.qatarch.com/dar-releases?page=2) üç ayrı basılı takvimi inceledik. [Cemaziyelahir](https://mail.qatarch.com/public/uploads/orginal/documents/6%29%20JUMADA%20II%20NEW%20BG%20AR%201447%20OK_compressed.pdf), [Recep](https://mail.qatarch.com/public/uploads/orginal/documents/7%29%20RAJAB%20NEW%20BG%20AR%201447%20OK_compressed.pdf) ve [Şaban](https://mail.qatarch.com/public/uploads/orginal/documents/8%29%20SHABAN%20NEW%20BG%20AR%201447%20OK_compressed.pdf) aylarında 22 Kasım 2025–17 Şubat 2026 arasında 88 ayrı tarihin tüm vakitlerini görsellerden okuduk. 13, 26 ve 31 Aralık 2025’te sabit üç dakika eklendiğinde akşam ve yatsı takvimden iki dakika geç çıkıyor. Önceki 296 günle bu 88 gün örtüşmüyor.

Aşağıdaki sayılar 384 tarihin **her bir akşam vakti** için geçerlidir. Takvimde her gün yatsı akşamdan 90 dakika sonra geldiği için akşam ve yatsı ayrı ayrı aynı puanları aldı.

| Hesap | Birebir | ±1 | ±2 | ±3 | Standarttan kaybedilen ±1 |
|---|---:|---:|---:|---:|---:|
| Standart | 0 | 3 | 311 | 382 | 0 |
| Sabit +2 | 308 | 382 | 384 | 384 | 0 |
| Sabit +3 | 71 | 381 | 384 | 384 | 3 |
| Güneş batışını yukarı yuvarla, +2 ekle | 233 | 384 | 384 | 384 | 0 |

Sabit +2 daha fazla birebir sonuç verse de iki gün bir dakikalık aralığın dışına çıkıyor. [Önceki denemede](regions45.md) ayrıca sınanan yukarı yuvarlama kuralı, kış dâhil her tarihte bir dakika içinde kaldı. [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) ile sıfır basınç ve −50′ güneş merkezi üzerinden yapılan bağımsız kış kontrolünde en büyük ham fark 2,297 saniyeydi. Aynı yuvarlama ve pay ile 88 akşamın tamamı bir dakika içindeydi. Bu bulgu kurumun yazılımındaki yuvarlama kararını kanıtlamıyor.

Katalog hesabı 2025–26’da tam NPZJS eşleşmesinde yukarı yuvarlama ve iki dakika payı kullanıyor. İki takvim yılının 730 gününden ilk aşamada 384’ünü karşılaştırdık. [148 yeni gün](qatar48.md) ile toplam 532 oldu. [İki ay daha](qatar49.md) eklenince 590 güne ulaştık. [Dört ek ayla](qatar50.md) 708 gün tamamlandı. Kalan 22 gün doğrudan doğrulanmadı. Kullanıcının açıkça seçtiği `doha-evening` sabit üç dakikayı koruyor.

## Kota Bharu

[JAKIM e-Solat](https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=KTN01&lang=BM) Kota Bharu’yu KTN01 içinde adlandırıyor. [Kelantan bölge listesi](https://www.kelantanlibrary.gov.my/v4/images/download/aktiviti/20240311/imsakiyah.pdf#page=1) ve [Federal Müftülüğün 17° açıklaması](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) ayrıca incelenmiştir. İncelenen katalogda KTN02 ile eşleştirilmiş bir şehir yok. Diğer 30 Malezya kimliği ve serbest koordinatlar için Kelantan hesabı çıkarılamaz.

Burada PLL9H katalog noktasını (6.04861, 102.273206, MY, Asia/Kuala_Lumpur) kullandık. [Önceki bölge karşılaştırmasında](east46.md) KTN01 için 6.1254, 102.2381 noktası kullanılmıştı. Sonuçları birleştirmedik. 2022–26 için `calculateJakimCatalogTrial`, 2027 için `calculateJakim2027CatalogTrial` KTN01’e bağlanıyor. Her gün için yalnız yatsıyı değiştirip altı vakti de karşılaştırdık.

| Vakit | Şehir ±1 | Yalnız yatsı ±1 | Şehir ±3 | Yalnız yatsı ±3 | Bozulan birebir |
|---|---:|---:|---:|---:|---:|
| İmsak | 1.802 | 1.802 | 2.188 | 2.188 | 0 |
| Güneş | 1.798 | 1.798 | 2.189 | 2.189 | 0 |
| Öğle | 1.692 | 1.692 | 2.191 | 2.191 | 0 |
| İkindi | 1.797 | 1.797 | 2.190 | 2.190 | 0 |
| Akşam | 1.810 | 1.810 | 2.191 | 2.191 | 0 |
| Yatsı | 0 | 2.191 | 1.877 | 2.191 | 0 |

2022–27 arasındaki 2.191 günün tamamında yatsı ±1 içinde kaldı. 2.022 yatsı birebir eşleşti. Bölge hesabını tüm vakitlere uygulamak bir eski birebir imsak eşleşmesini değiştirdi. [2022’deki altı takvim istisnası](../docs/regional-controls.md) paydada tutuldu.

## Sınırlar ve yeniden üretim

Doha’da yukarı yuvarlama ve Kota Bharu’da yalnızca yatsı seçiminde birebir, ±1, ±2 ve ±3 dakikada hiçbir eski eşleşme kaybolmadı. Manuel profil seçimi korunmalıdır. Kimlik doğrulanamıyorsa veya tarihin kapsamı dışındaysa standart hesabı kullanın. Katalog kimliğinde de standart hesabı korumak için `catalogProfile: "standard"` seçilebilir. Örneklemlerin bir bölümü adayları belirlemek için de kullanılmıştır.

Yerel arşivle `node research/local47.mjs` altı vakti yeniden puanlar. Dosyalar önceden kaydedilmiş özetlerle doğrulanır. `node --test test/local47.test.mjs` ham takvim kullanmadan her günün UTC dakika sonuçlarının özetini yeniden üretir.
