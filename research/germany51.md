# Almanya’da MWL Fıkıh Meclisinin 2010 takvimi

[Uluslararası Astronomi Merkezi](https://astronomycenter.net/latitude.html?l=ar) Avrupa merkezlerine dağıtılan çizelgelerin kopyalarını ve yerel oransal takdirin kurallarını yayımlıyor. [Almanya cildi](https://astronomycenter.net/Germany.pdf) 21 şehirde 252 sayfa ve 7.665 şehir-gün içeriyor. Frankfurt için Frankfurt am Main, Nürnberg ve Münih için katalogdaki kendi şehir merkezlerini aldık. Basılı koordinatlar bilinmiyor. Tüm şehirler ve kullanılan noktalar [sonuçlarda](../site/calendar/review/germany51.json) bulunuyor.

Her ayın tarih dizisini ve takvimdeki yaz saati yıldızını kontrol ettik. Tüm şehirlerde 28 Mart–30 Ekim dahil 217 gün yaz saati işaretli. [Münih 1 Haziran yatsısı](https://astronomycenter.net/Germany.pdf#page=42) boş. Toplam 45.989 okunabilir vakit var. 972 yatsı gece yarısından sonra gösterilmiş. Bu vakitleri basılı yerel tarihten önceki akşamın hesabıyla, gün farkını da kullanarak karşılaştırdık. İşaretsiz 523 gece yarısı sonrası satırda 18° ile önceki akşam 515, aynı günün akşamı 88 kez ±3 dakika içinde. İki varsayımı ayrı kaydettik.

## Varsayılan MWL

| Tolerans | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Okunabilen | 7665 | 7665 | 7665 | 7665 | 7665 | 7664 |
| ±1 dakika | 5855 | 262 | 7665 | 7471 | 332 | 24 |
| ±3 dakika | 5908 | 5171 | 7665 | 7665 | 5190 | 47 |

## Ayrı sınamalar

[Wuppertal Haziran açıklamasına](https://astronomycenter.net/Germany.pdf#page=6) göre vakit yanındaki `#` yerel oransal takdiri, `*#` kademeli geçişi belirtiyor. 610 oransal ve 1.639 geçişli vakit yukarıdaki genel ölçümde yer alıyor. Aşağıdaki açı denemesi yalnızca 13.080 işaretsiz imsak ve yatsı için geçerli.

- Yüksek enlem sınırı uygulanmadan merkez −18° geçişi en yakın dakikada imsak için 6.533/6.541, yatsı için 6.531/6.539 kez ±3 dakika içinde. Aynı satırlarda −17° yatsı 0/6.539 ve ortalama 8,81 dakika erken. Bu bulgu 2010 Avrupa çizelgesine özgü. Güncel genel MWL seçeneğinin açısını değiştirmedik.
- Kalan 16 farkın 14’ü Stuttgart, birer tanesi Dresden ve Aachen’da. Tarih ve yönleri sonuçlarda `unmarkedMisses` dizisinde bulunuyor. Şehir merkezlerini bu farkları azaltmak için kaydırmadık.
- İkindiyi bir sonraki tam dakikaya yuvarlamak ±1 sayısını 7.471’den 7.658’e çıkarıyor. Öğle için en yakın dakika 7.665/7.665 kez ±1 içinde.
- Katalog noktalarının deniz seviyesindeki hesabı güneşte ortalama 3,16 dakika geç, akşamda 3,11 dakika erken. [Open-Meteo](https://open-meteo.com/en/docs/elevation-api) aracılığıyla [Copernicus DEM GLO-90](https://doi.org/10.5270/ESA-c5d3d65) verisinden her noktanın yüksekliğini tek sorguda aldık. Kütüphanenin rakım düzeltmesi ve en yakın dakika ile güneş ve akşam ayrı ayrı 7.665/7.665 kez ±3 içinde. ±1 sayıları sırasıyla 7.038 ve 6.950. Arazi yüksekliği gerçek ufuk açıklığını kanıtlamıyor.

Bu denemeler birleştirilmiş yeni bir profilin başarısını göstermiyor. Ham PDF ve saatler özel arşivde kalır. Arşiv dizininde PyMuPDF ile `python3 ../../../../research/germany51.py`, ardından proje kökünde `node research/germany51.mjs` özeti üretir. `node --test test/germany51.test.mjs` arşiv olmadan varsayılan hesabı yeniden çalıştırır.
