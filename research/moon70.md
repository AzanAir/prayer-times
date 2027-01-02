# İkindi tercihini şafak renginden ayrı sınamak

[Moonsighting formu](https://www.moonsighting.com/pray.php) aynı günün standart ve Hanefî ikindi vakitlerini birlikte yazdırabiliyor. [Hesap açıklaması](https://www.moonsighting.com/how-we.html) ikindi gölge katsayısını ve şafak kurallarını ayrı ele alıyor. Beyaz şafakta standart ikindi ve kızıl şafakta Hanefî ikindi için komitenin kendi çift sütunlu tablolarını kullandık. Yeni bir açı veya dakika payı belirlemedik.

## Örneklem

| Şehir | Yıl | Gün | İki yatsı arası fark >3 dk | Beyaz şafakta ertesi gün |
|---|---:|---:|---:|---:|
| Londra | 2024 | 366 | 366 | 0 |
| Kuala Lumpur | 2025 | 365 | 365 | 0 |
| Ushuaia | 2026 | 365 | 365 | 54 |
| Oslo | 2024 | 366 | 262 | 0 |
| Bogotá | 2026 | 365 | 365 | 0 |
| Punta Arenas | 2025 | 365 | 365 | 54 |

[12 kaynak çizelgenin tam bağlantıları, dosya özetleri ve sonuçlar](../site/calendar/review/moon70.json) arşivdeki nokta, yıl, saat dilimi ve seçimle eşleştirildi. Londra’da [beyaz](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=1&both=true&time=0) ve [kızıl](https://www.moonsighting.com/praytable.php?year=2024&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=true&time=0) örneklerinde olduğu gibi her şehrin iki tablosunda yatsı dışındaki tüm sütunlar gün gün aynı. Aynı satırdaki ikindi sütunlarının birbirinden farklı olması beklenir.

## Birebir eşleşmeler

Her hücrenin paydası 2.192 konum-gün. Her satırda ve her vakitte ±1 dakika sonucu 2.192/2.192. Aynı tarihler dört kez sayılmadı. Akşamdan önce görünen bir yatsı ertesi güne taşındı. Bu 108 tarihte gün ofseti korundu. Saat dilimi düzeltmesi yapılmadı.

| Profil | Sabah | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| white-standard | 2.008 | 2.031 | 2.144 | 1.841 | 2.055 | 2.053 |
| method-1 | 2.008 | 2.031 | 2.144 | 1.796 | 2.055 | 2.053 |
| method-2 | 2.008 | 2.031 | 2.144 | 1.841 | 2.055 | 2.058 |
| red-hanafi | 2.008 | 2.031 | 2.144 | 1.796 | 2.055 | 2.058 |

Yerel saat, enlem, boylam, şafak ve ikindi kuralını kullanıcı seçer. Geliştirme sürümündeki iki ek seçenek, ilgili tablonun diğer ikindi sütununu kullanır. Beyaz şafakla standart ikindi için `white-standard`, kızıl şafakla Hanefî ikindi için `red-hanafi` ve `madhab: "hanafi"` kullanılır. Mevcut profil ve varsayılanlar değişmedi. İki yatsı 2.088 günde üç dakikadan fazla ayrıldı. Tek bir şafak seçeneğini herkes için varsayılan yapmak bu bulguyla desteklenmiyor.

Karşılaştırma basılı takvimi yeniden üretme başarısını ölçüyor. Astronomik gözlem, kutup takdiri veya dünya genelinde geçerlilik kanıtı sağlamıyor. Özellikle [asıl Londra örneklemi](../site/calendar/review/goal-matrix.csv) 2026 yılında başka bir ayarla hesaplanmıştı. Puanını koruduk.

Derlemeden sonra özel arşivle `node research/moon70.mjs`, arşiv olmadan `node --test test/moon70.test.mjs` çalıştırılır.
