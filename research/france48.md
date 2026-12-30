# Fransa’da 12° beyanı ve iki caminin takvimi

[Mawaqit’in açıklaması](https://help.mawaqit.net/en/articles/9047426-why-are-prayer-times-different-from-one-mosque-to-another) Musulmans de France’ın eski adının UOIF olduğunu, sabah ve yatsı için 12° kullandığını bildiriyor. İki caminin kendi duyurularında da bu açı var. Ancak ikisinin çizelgesinde de yerel saat tercihleri görülüyor. Aşağıdaki karşılaştırmalar ulusal yöntem puanına katılmadı.

## Kaynaklar ve tarihler

- [Saint-Geniès-de-Malgoirès camisi](https://mawaqit.net/fr/m/mosquee-saint-genies-de-malgoires-saint-genies-de-malgoires-30190-france) 15 Mayıs 2026 tarihli duyurusunda yakın camilerle uyum için 12° seçtiğini açıkladı. Oruç için ayrıca önerdiği ihtiyat süresini sabah vaktinden düşmedik. Caminin yayımladığı aylık çizelge gün ve ayları içeriyor. Şablonda 29 Şubat da var. 29 Mart ve 25 Ekim saat geçişleri 2026 ile tutarlı. Duyurudan sonraki 16 Mayıs–30 Kasım dönemini 2026 güneş konumlarıyla ayrı bir sınama olarak tuttuk. [Tarihli Fransız dizini](https://www.mosquee-proche.com/mosquee/mosquee-saint-genies-de-malgoires-saint-genies-de-malgoires-30190-france/25597/) ile Aralık 2026 ve Ocak 2027’deki 372 saatin tamamı aynı. Arşiv ve dizin eşleşmesini iki kez saymadık.
- [Cachan El Falah camisi](https://mawaqit.net/fr/m/mosquee-falah-cachan) 12° ve UOIF adını açıkça veriyor. 1 Mart 2023 tarihli beyan [dizinde](https://www.mosquee-proche.com/mosquee/mosquee-falah-cachan/1/) de mevcut. Haziran 2026 için dizinin eski arama kaydını, Aralık 2026 ve Ocak 2027 için tarihli aylık tablolarını kullandık. Bu saatlerin kaynağı ikincil. Camiden doğrudan doğruladığımız bilgiler açı beyanı ve hesap noktasıyla sınırlı.
- İki noktada da caminin sayfasında verdiği koordinatları, Europe/Paris saatini ve standart ikindiyi kullandık. Ezan başlangıçları ile güneş sütununu aldık. İkamet ve cuma merasimi saatlerini dışarıda bıraktık. Karşılaştırma yalnızca gözlemlenen aylara aittir.

## ±3 dakika içindeki varsayılan sonuçlar

| Konum ve dönem | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Saint-Geniès · Mayıs–Kasım şablonu | 199 | 0 | 199 | 0 | 199 | 197 | 51 |
| Saint-Geniès · Aralık 2026 | 31 | 0 | 31 | 0 | 31 | 31 | 0 |
| Saint-Geniès · Ocak 2027 | 31 | 0 | 31 | 0 | 31 | 19 | 0 |
| Cachan · Aralık 2026 | 31 | 0 | 31 | 0 | 0 | 30 | 0 |
| Cachan · Ocak 2027 | 31 | 0 | 31 | 0 | 21 | 20 | 0 |
| Cachan · Haziran 2026 | 30 | 0 | 30 | 0 | 30 | 30 | 26 |

## Bir caminin tercihleri başkasına taşınabilir mi?

Saint-Geniès tablosunda incelenen 261 günün her birinde yatsı, akşamdan 80 dakika sonra. Hesaptaki imsağı sekiz dakika erkene alıp öğleye beş, akşama üç dakika ekledik. Yatsı için bu 80 dakikayı kullandık. İkindi ve güneş değişmedi. Aynı satırlarda altı vakit de ±3 dakika içinde kaldı. Ocak 2027’de 31 ikindinin sadece biri ±1 dakika içinde. Duyuru bu farkların nasıl hesaplandığını açıklamıyor.

Cachan’ın kış çizelgesinde yatsı 62 gün boyunca 19.15. Sabahı altı dakika erkene, akşamı üç dakika ileriye aldık. Öğleyi beş dakika geciktirip en erken 13.00, ikindiyi en erken 15.00, yatsıyı 19.15 kabul ettik. Altı vakit de iki kış ayında ±3 içinde kaldı. Bu değişiklikler gözlemlerden türetildi. Bağımsız doğrulama olarak kullanılamaz.

Kış seçeneklerini camiler arasında değiştirince 124 yatsının yalnızca üçü ±3 dakika içinde kaldı. Cachan kuralı Saint-Geniès’de 11 birebir ikindiyi de bozdu. Üstelik Cachan’da haziranda yatsı, akşamdan 90 dakika sonra. Kış saatini bu aya taşımak 30 günün tamamında yatsıyı akşamdan önceye getiriyor ve daha önce ±3 dakika içindeki 26 yatsıyı kaybettiriyor. Bu nedenle iki yerel denemeyi de kütüphaneye aktarmadık.

[Sonuçlar ve dosya özetleri](../site/calendar/review/france48.json) birebir, ±1, ±2 ve ±3 dakika sırasındadır. Özel arşiv kurulu olduğunda `node research/france48.mjs` ile tekrar hesaplanabilir. `node --test test/france48.test.mjs` kütüphanenin UTC sonuçlarını ve kayıpları ham tablolara ihtiyaç duymadan sınar.
