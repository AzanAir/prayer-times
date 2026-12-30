# Fransa’da 2010 MWL takviminin bağımsız sınaması

[Uluslararası Astronomi Merkezi](https://astronomycenter.net/latitude.html?l=ar) tarafından arşivlenen [MWL Fıkıh Meclisinin Fransa cildinde](https://astronomycenter.net/France.pdf) 240 sayfada 20 şehir var. Adları aksanları kaldırarak aynı ülkedeki tekil katalog kayıtlarıyla eşleştirdik. Koordinatları değiştirmedik. Her noktanın yüksekliğini [Open-Meteo](https://open-meteo.com/en/docs/elevation-api) aracılığıyla [Copernicus DEM GLO-90](https://doi.org/10.5270/ESA-c5d3d65) verisinden tek sorguda aldık.

[Önceden belirlenmiş modelin](mwl51-model.mjs) sürümünü dosya özetiyle sabitledik. Model 45°–65° kuzey aralığında çalışıyor. Fransa sonuçlarına göre kural, konum, eşik veya rakım ayarlamadık. Fransa aynı yayıncının aynı yıl için hazırladığı ayrı bir cilt. Bu kontrol başka yıllardaki uygulamaları doğrulamıyor.

## Model kapsamındaki 14 şehir

5.110 tarih-konum çiftinde [Saint-Étienne 7 Haziran](https://astronomycenter.net/France.pdf#page=42) dahil dokuz yatsı boş. Boş hücreleri tamamlamadık. 28 Mart–30 Ekim dahil yaz saati işaretleri doğrulandı. Basılı takvimdeki yerel tarih ve saatleri kullandık. Gece yarısı geçişlerinde dakika farkını 24 saatlik kadran üzerinden aldık. Bu sınama bildirimin hangi geceye bağlanacağını belirlemiyor.

| Vakit | Okunabilen | Varsayılan ±3 | Deneme ±1 | Deneme ±3 | ±3 oranı | ±3 kaybı |
|---|---:|---:|---:|---:|---:|---:|
| İmsak | 5110 | 4357 | 5038 | 5043 | %98,69 | 1 |
| Güneş | 5110 | 3841 | 5090 | 5110 | %100 | 0 |
| Öğle | 5110 | 5110 | 5110 | 5110 | %100 | 0 |
| İkindi | 5110 | 5110 | 5110 | 5110 | %100 | 0 |
| Akşam | 5110 | 3813 | 5057 | 5110 | %100 | 0 |
| Yatsı | 5101 | 8 | 4985 | 4991 | %97,84 | 6 |

İmsak ve yatsı ayrı ayrı %99 hedefinin altında. İkindide 1.227 birebir eşleşme kayboldu ve 997 kazanıldı. Bu nedenle denemeyi otomatik hesaplamaya taşımadık.

## Takdir işaretleri

| Basılı işaret | İmsak ±3 | Yatsı ±3 |
|---|---:|---:|
| İşaretsiz | 4969/4972 | 4959/4962 |
| Kademeli geçiş `*#` | 71/133 | 29/131 |
| Oransal takdir `#` | 3/5 | 3/8 |

177 farkın 171'i takdir işareti taşıyor. Yedi ±3 kaybının tamamı kademeli geçişte. [Paris haziranında](https://astronomycenter.net/France.pdf#page=78) 18 işaretli satırın hepsinde imsak 12 veya 13 dakika geç, yatsı 13 dakika erken. [Lille](https://astronomycenter.net/France.pdf#page=150) yatsısında 22 kez 15 dakika, 22 kez 20 dakika geç. Birden fazla gün boyunca aynı kalan farklar geçişin başlangıç ve bitiş günlerini ayrıca incelemeyi gerektiriyor.

## Ayrı açı kontrolü

İşaretsiz yatsılarda sabit açıları doğrudan karşılaştırdık. Gece yarısından sonraki saati önceki akşamın geçişine bağladık. Bu hesapta kademeli geçiş ve yüksek enlem sınırı kullanılmadı. 14 şehirde 18° için 4.962/4.962 yatsı ±3 dakika içinde. 17° için sayı 0/4.962.

Bordeaux, Marsilya, Montpellier, Nice, Toulon ve Toulouse 45° güneyinde kaldığından bu altı şehir için modeli çalıştırmadık. Bu şehirlerdeki 2.190 günün hiçbirinde takdir işareti bulunmuyor. Toulouse ile Bordeaux'da birer yatsı boş. 2.188 okunabilir yatsının tamamı 18° ile ±1 dakika içinde. 17° için ±3 dakika içinde kalan yok. Bu ayrı sonuçları ana model puanına katmadık.

[Şehir ve vakit sonuçları](../site/calendar/review/france51.json) yeniden üretilebilir. Özel PDF dizininde PyMuPDF ile `python3 ../../../../research/france51.py`, ardından proje kökünde `node research/france51.mjs` kullanılır. Çevrimdışı `node --test test/france51.test.mjs` varsayılan hesabı ve kapsam içindeki sabit modeli yeniden çalıştırır.
