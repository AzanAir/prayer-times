# Afrika 2027 · Eski yer adları ve boylam farkı

[59 konumun](../site/calendar/review/district-coverage.json) 21.535 gününde altı vakti ayrı saydık. Bir dakikayı aşan 2.446 farkın 256’sı Abuja’da, 2.190’ı Hargeysa’da. Diğer 57 konumun her vaktinde 365 günün tamamı ±1 dakika içinde. Aşağıdaki deneyler aynı gözlemleri kullanıyor. Ana puanı ve katalog noktalarını değiştirmedik.

## Abuja ve Suleja

[Nijerya Federal Başkent Kalkınma İdaresi](https://fcda.gov.ng/the-history-of-abuja/), eski Abuja kasabasının adının Suleja olarak değiştiğini ve Abuja adının yeni başkente ayrıldığını açıklıyor. [Getty](https://www.getty.edu/vow/TGNFullDisplay?english=N&find=indus&nation=&place=river&subjectid=1091831) ile [GeoNames kaydı](https://www.mindat.org/feature-2322794.html) iki farklı Suleja noktası veriyor. İkisinde de Abuja adı kayıtlı. WGS84 üzerinde [BM’nin Abuja noktası](https://ungegn.un.org/dashboard/cities/details?id=244), bu iki noktadan sırasıyla 5,51 ve 3,91 km, [Abuja Ulusal Camisi’nden](https://mapcarta.com/W188837229) 39,17 km uzakta.

| Deneme | Kataloğa uzaklık, km | 2027 birebir | 2027 ±1 dk | Aralık 2026 ±1 dk |
|---|---:|---:|---:|---:|
| Katalog | 0 | 66 | 1.934/2.190 | 167/186 |
| Ulusal Cami | 6,20 | 0 | 1.556/2.190 | 126/186 |
| Suleja · Getty | 30,65 | 2.011 | 2.190/2.190 | 186/186 |
| Suleja · GeoNames | 31,74 | 2.060 | 2.190/2.190 | 186/186 |
| Abuja · BM | 34,58 | 2.128 | 2.190/2.190 | 186/186 |

[Abuja takvimi](https://namazvakitleri.diyanet.gov.tr/en-US/15600/prayer-time-for-abuja) için üç ayrı nokta aynı ±1 dakika sonucunu veriyor. Bu yüzden vakitlerden hangi yerin seçildiğini belirleyemiyoruz. PyEphem de bu üç noktada her iki dönem için tüm vakitleri bir dakika içinde hesapladı.

## Hargeysa

[Somali Sivil Havacılık Kurumu, HCMH AD 2.2](https://aip.scaa.gov.so/eaip/2026-07-09-AIRAC-AMDT-01-2026/eAIP/HC-AD-2.HCMH-en-GB.html) havalimanı referans noktasını 09°31′05,12″ K, 044°05′22,95″ D olarak veriyor ve şehre uzaklığı 6 km olarak bildiriyor. Katalog noktamızın uzaklığı 5,39 km. Ne havalimanında ne de katalogda 2.190 vakitten biri bile ±1 dakika içine girdi.

Katalog enlemini sabit tutup boylamı deneme amaçlı tam 1° doğuya kaydırınca 2.156 vakit birebir eşleşti. 2.190 vaktin tamamı ±1 dakika içine girdi. Tüm sonuçlar, [önceki deneydeki](../site/calendar/review/africa-points.json) dört dakikalık sabit çıkarma ile dakika düzeyinde aynı. Ancak bu deneme noktası havalimanından 107,40 km uzakta. Ayrıca koordinatları tam yay dakikasına aşağı yuvarlayıp aynı 1° farkı uyguladık. Bu kez 19 saat değeri değişti ve yine 2.190 vakit de ±1 dakika içindeydi. PyEphem iki kaydırmada da 2.190 eşleşme verdi. Takvimde bir yazım hatası olduğu veya şehir için dört dakika çıkarılması gerektiği kanıtlanmadı.

## Tekrar çalıştırma

[Sonuçlar](../site/calendar/review/africa45.json) her vakit için birebir, ±1, ±2 ve ±3 dakikayı bu sırayla içerir. WGS84 mesafeleri ve küresel kıble hesabı ayrı tutuldu. Özel 2027 arşivi ve aralık CSV’siyle, kütüphaneyi derledikten sonra PyEphem 4.2.1 bulunan ortamda çalıştırılır.

```sh
node research/africa45.mjs "$DECEMBER_ABUJA_CSV" python3
node --test test/africa45.test.mjs
```
