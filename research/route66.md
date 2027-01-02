# Kota Bharu ve Jeli · yatsı için tarih ve kimlik denetimi

Kota Bharu’nun `PLL9H` kaydında 2018–21 döneminin 1.461 gününü [JAKIM](https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=KTN01&lang=BM) ile karşılaştırdık. [Bölge ve istasyon incelemesi](kelantan66.md) ile [şehir noktası karşılaştırması](jakim66.md) aynı tarihleri kullanıyor. İki çalışmayı toplayarak örneklem sayısını artırmadık.

| PLL9H · yatsı | Birebir | ±1 | ±2 | ±3 |
|---|---:|---:|---:|---:|
| 2018–21 şehir 18° | 0 | 0 | 114 | 1.246 |
| 2018–21 KTN01 | 1.339 | 1.460 | 1.460 | 1.460 |

Her yıl tek başına ±3 dakikada %99’un üzerinde. 18 Nisan 2021’de arşivdeki yatsı akşamdan önce. 719 dakikalık farkı saydık. Dört yılda şehirdeki 18° sonucundan daha büyük hata oluşmadı. 2022–27’deki 2.191 günle birlikte 3.652 günün 3.361’i birebir, 3.651’i ±1 dakika içinde. Tam bölge hesabının sabah vakti bu incelemede sınanmadığından o işlevin başlangıç yılını değiştirmedik.

Jeli’de açık KTN02 seçimi 2018–20 döneminde 1.096 günün tamamında ±1 dakikada eşleşti. 2021’de 362/365 ±3 dakikada %99’u geçiyor ancak 18 Mart’ta şehir hesabının bir dakikalık farkı istasyonda iki dakikaya çıktı. Bu yüzden 2021 için otomatik ya da açık KTN02 geçişi eklemedik. Jeli'nin bir katalog kimliği yok. KTN02 yalnızca bölge açıkça belirtilirse kullanılabilir.

## Uygulama

`createCatalogCalculator` doğrulanmış `PLL9H` noktasında aynı `jakimIshaZone` seçeneğini kullanır. `catalogProfile: "standard"` ve koordinatla doğrudan çağrılar şehir hesabını korur. `jakimRegion: "kelantan"` belirtilirse 17° kullanılarak girilen noktada hesaplamaya devam edilir. İkindi tercihi ve diğer beş vakit korunur. Yükseltme sırasında Kota Bharu için 2018–21 tarihli önbellekleri yenileyin.

## Kontrol

Derlemeden sonra `node research/route66.mjs` komutu kardeş katalog deposundaki 8.490 kimliği 1 Ocak 2018, 21 Haziran 2019, 29 Şubat 2020 ve 18 Nisan 2021 tarihlerinde JAKIM ile sınar. Ayrıca Malezya’daki 31 kaydı 2018–27 boyunca her gün, toplam 113.212 kez karşılaştırır. Yerel kuralla standart seçeneğin ayrıldığı tek kayıt PLL9H, tek vakit yatsıdır. En kısa yatsı–ertesi sabah aralığı 542 dakika. Bunlar yönlendirme kontrolleridir. Diğer ülkelerde JAKIM’in yerel takvime uyduğunu göstermez.

[Kontrol sonuçları](../site/calendar/review/route66.json) ve [hesaplayıcı](../site/calculator.html?lang=tr&catalogId=PLL9H&date=2018-01-01). Ham arşiv olmadan `node --test test/route66.test.mjs test/kelantan66.test.mjs test/jakim66.test.mjs` çalıştırılabilir.
