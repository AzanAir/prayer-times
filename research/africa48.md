# Hargeysa adları ve ilçe sınırları

**Aynı adı taşıyan ikinci yerleşim, dört dakikalık farkı açıklamıyor.** Katalogdaki TMBJ3 noktası ile [ABD Kongre Kütüphanesinin Hargeysa kaydı](https://authorities.loc.gov/authority/no97064862?searchFields=lccn) 251 metre arayla aynı ilçede. Kayıt Hargaysa, Hargeisa, Hargesa ve Harghessa yazımlarını birleştiriyor. Kütüphanenin 2002 tarihli GEOnet atfı da 44°04′ D boylamına işaret ediyor. Güncel sayısal koordinat GeoNames kökenli olduğu için bunu [önceki GeoNames kontrolünden](last-dawn.md) bağımsız yeni bir ölçüm olarak saymıyoruz.

Kayıtta ayrıca Jubbada Dhexe'de başka bir Hargeysa olduğu belirtiliyor. [Bu köyün noktası](https://mapcarta.com/12460258) katalogdan 1.019 km uzakta. 2027 arşivinde öğle vakti yılın hiçbir gününde ±3 dakika sınırına girmiyor.

## OCHA ilçe kontrolü

[OCHA Somalia COD-AB](https://data.humdata.org/dataset/cod-ab-som) veri kümesindeki [91 ilçe çokgenini](https://data.humdata.org/dataset/ec140a63-5330-4376-a3df-c7ebf73cfc3c/resource/f3f2fedd-10e6-4acd-82d4-d7f5fab8e741/download/som_admin_boundaries.geojson.zip) kullandık. Veri kaynağı OCHA Somalia, lisansı CC BY-IGO. Bu idari sınıflandırma 1984 kökenli, insani yardım için 8 Ocak 2025'ten itibaren geçerli. Güncel belediye veya dinî yetki sınırlarını belirlemiyor.

| Deneme | Bölge ve ilçe | 2027 öğle ±3 dk | Altı vakit ±3 dk |
|---|---|---:|---:|
| Katalog | Woqooyi Galbeed / Hargeysa | 8/365 | 34/2.190 |
| Kütüphane koordinatı | Woqooyi Galbeed / Hargeysa | 3/365 | 15/2.190 |
| Aynı adlı köy | Middle Juba / Jilib | 0/365 | 308/2.190 |
| [Boylamı bir derece doğuya kaydırma deneyi](africa45.md) | Togdheer / Owdweyne | 365/365 | 2.190/2.190 |

[Arşivdeki coğrafi kıble ve uzaklık alanlarının](last-dawn.md#independent-signals-from-the-city-detail-service) 337° ve 1.434 km değerlerini kullanarak [önceki 98 senaryoyu](../site/calendar/review/africa-points.json) ilçe çokgenleriyle karşılaştırdık. Küre ve WGS84 modellerinde her iki girdi için −0,5 ile +1 arasını 0,25 adımla örnekledik. En batıdaki sonuç 44,96903° D, Hargeysa ilçesinin en doğu sınırı 44,89768° D. Örneklerin 84'ü Owdweyne, 14'ü Burco içinde. Bu sayılar olasılık göstermiyor.

Web sayfasındaki 342° ifadesi aynı coğrafi alan olarak doğrulanmadı. Duyarlılık kontrolünde 342° ile aynı uzaklığı varsayarsak 77 senaryo Hargeysa ilçesinde, 21'i veri kümesindeki çokgenlerin dışında kalıyor. Bu iki açı kaynağını birleştirmedik.

Sonuçlar takvimin farklı bir referans noktası kullanmasıyla tutarlı. Belirli bir yerleşimin seçildiği veya boylamın yanlış girildiği gösterilemiyor. Konum kimliğini, koordinatı, saat dilimini ve karşılaştırma paydasını koruduk. Diyanet'e yeni istek yapılmadı.

[Sonuçlar](../site/calendar/review/africa48.json) için özel arşivdeki `swarm/africa48/adm2.json` dosyası, OCHA arşivinden çıkarılmış `som_admin2.geojson` kopyasıdır. `node research/africa48.mjs` çevrimdışı çalışır. `node --test test/africa48.test.mjs` ham veri olmadan tahminlerin ve önceki denemeyle ortak sayıların değişmediğini doğrular.
