# Fas ve Tunus’ta konuma göre ufuk çökmesi

İlk karşılaştırmadaki tarihleri ve koordinatları koruduk. Güneşin doğuşu ve batışı için 50 yay dakikasına, Tunus’ta imsak ve yatsı için 18 dereceye [geometrik ufuk çökmesini](https://aty.sdsu.edu/explain/atmos_refr/dip.html) ekledik. Açıyı metre cinsinden h yüksekliğiyle acos(6371000 / (6371000 + h)) olarak hesapladık. Hiçbir aday önceki günlerin takvim saatini kullanmıyor. Yükseklik, görünen ufuktaki tepeleri veya kurumun gerçek hesap noktasını tek başına belirlemiyor.

| Vakit | Varsayılan ±3 | Aday ±3 | Kazanç | ±3 kaybı | Birebir kaybı |
|---|---:|---:|---:|---:|---:|
| Fas güneş, SRTM ile erken olan | 1.106/1.380 | 1.380/1.380 | 274 | 0 | 0 |
| Tunus imsak | 39/40 | 40/40 | 1 | 0 | 0 |
| Tunus akşam | 66/68 | 68/68 | 2 | 0 | 0 |
| Tunus yatsı | 39/40 | 40/40 | 1 | 0 | 0 |

## Fas

[Vakıflar Bakanlığının ekim](https://www.habous.gov.ma/data/horaires-2026-10.js), [kasım](https://www.habous.gov.ma/data/horaires-2026-11.js) ve [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) 2026 takvimlerinde 15 şehri sınadık. [HCP istasyonlarını](ma45.md) [Settat](https://www.hcp.ma/file/233898/#page=8), [Rabat](https://www.hcp.ma/file/233898/#page=6) ve [Huribga](https://www.hcp.ma/region-drta/docs/Publications/Annuaire%20Statistique%20Regional%202021.pdf#page=53) ile genişlettik. Muhammediye’de bağımsız istasyon yüksekliği bulamadığımız için 92 günde varsayılan hesabı koruduk. İstasyon yüksekliğiyle hesaplanan doğuş en az iki dakika erkense onu kullanmak 1.366/1.380 verdi. %99 eşiği için bir eşleşme daha gerekiyor.

14 farkın tamamı Tetuan’da. [HCP tablosu](https://www.hcp.ma/file/235415/#page=32) 35°35′ K, 5°20′ B için 5 m veriyor. [İki noktanın arazi sorgusu](https://api.opentopodata.org/v1/srtm30m?locations=35.57845,-5.36837%7C35.583333,-5.333333) aynı istasyonda 6 m, katalogda 124 m gösteriyor. Bu nedenle [SRTM yükseklik modelini](https://www.opentopodata.org/datasets/srtm/) 15 katalog noktasının tamamında ayrıca sınadık. Tek başına yüksekliğin değişmesi iki dakika şartı altında 14 farkı kapatmıyor.

Varsayılan doğuşla yüksekliğe göre hesaplanan doğuştan erken olanı aldık. İkinci hesapta kütüphanenin Fas ufuk seçeneğindeki bir dakikalık erken doğuş payı var. Bu kural istasyonlarla yine 1.366, SRTM ile 1.380 eşleşme verdi. SRTM ile birebir eşleşme 26’dan 378’e, ±1 dakika 355’ten 927’ye çıktı. Yüksekliği koşulsuz kullanmak da ±3 dakikada aynı sonucu veriyor ancak 11 birebir eşleşmeyi bozuyor. Aday seçiminde bu üç ayı kullandığımız için başka bir mevsimde bağımsız sınama gerekiyor.

## Tunus

[INM namaz vakitleri](https://www.meteo.tn/ar/heures-prieres) ile [astronomi yıllığındaki](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154) Kafsa 314 m, Kayrevan 68 m ve Bizerte 3 m değerlerini kullandık. Akşamda iki dakikayı koruduk. Yükseklik hesabı mevcut sonuçtan en az üç dakika ayrılıyorsa kullandık. Diğer beş şehirde varsayılan saatleri koruduk. 2026’da tüm kazanımlar Kafsa’da. Eşiksiz uygulama imsak ve yatsıda dörder birebir eşleşmeyi kaybediyor.

Ayrı 2027 kontrolünde [Kayrevan](https://www.meteo.tn/horaire_gouvernorat/2027-06-21/357/630), [Kafsa](https://www.meteo.tn/horaire_gouvernorat/2027-06-21/365/638) ve [Bizerte](https://www.meteo.tn/horaire_gouvernorat/2027-06-21/361/634) için 20 Mart, 21 Haziran, 23 Eylül ve 21 Aralık tarihlerine baktık. İmsak, akşam ve yatsı sırasıyla 11, 10 ve 11 eşleşmeden 12’şer eşleşmeye çıktı. Birebir kayıp yok. ±1 dakikada sonuçlar sırasıyla 7, 12 ve 8. Bu kontrol tam yıl doğrulaması sağlamıyor.

[Sonuçlar](../site/calendar/review/atlas46.json) birebir, ±1, ±2 ve ±3 dakika sırasındadır. Özel 0.5.0 arşivi ve atlas46 kaynaklarıyla derlemeden sonra `node research/atlas46.mjs`, ardından `node --test test/atlas46.test.mjs` çalıştırılır.
