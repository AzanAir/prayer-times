# Finlandiya 2010 takviminde kademeli geçiş ne zaman başlıyor?

[Uluslararası Astronomi Merkezi’nin kuralı](https://astronomycenter.net/latitude.html?l=ar) ardışık vakitler arasındaki fark 10 dakikayı aştığında veya astronomik işaret kaybolduğunda alternatif hesaba geçilmesini tarif ediyor. [Finlandiya çizelgesinde](https://astronomycenter.net/Finland.pdf) geçişin beşer dakikalık adımlarını [daha önce](finland51.md) doğruladık. Burada geçişin başladığı **tarihi** sınadık. Sonuçta 10 dakika kuralı mevsim sınırını bir gün hassasiyetle buluyor. Aynı katalog noktalarında ilk işaretli günü her zaman belirlemiyor.

## Çevrimdışı test

19 şehirde hem imsak hem yatsı için 2010 yılının ilk ve son gününden yaza doğru yürüdük. Baharda karşılaşılan ilk `*#` satırı, sonbaharda ise takvimi ters okuyunca karşılaşılan ilk `*#` satırı hedef tarih oldu. Takvimde bunlar 8–20 Nisan ve 24 Ağustos–5 Eylül aralığında. Toplam 76 geçiş var.

Her şehir için [önceki deneydeki katalog koordinatları](../site/calendar/review/finland51.json) ve `SolarTime.hourAngle(-18, evening)` kullanıldı. Güneş gününe bağlı UTC dakikalarını gece yarısında sıfırlamadan çıkardık. İlk mutlak farkın 10 dakikayı **aştığı** veya geçişin hesaplanamadığı günü seçtik. Bu karşılaştırmaya yaz saati sıçraması girmedi. Sonraki denemelerde bu güne ait yatsı Finlandiya yaz saatinde gece yarısını geçtiyse tarihi bir gün ileri taşıdık. Yalnızca tarih etiketlemesinde UTC+3 kullanıldı. Hedef tarihi seçmek için tablodan saat okunmadı.

| Aynı tarihte bulunan geçiş | İmsak bahar | İmsak sonbahar | Yatsı bahar | Yatsı sonbahar | Toplam | ±1 gün |
|---|---:|---:|---:|---:|---:|---:|
| Ham fark, güneş günü | 11 | 12 | 0 | 9 | 32/76 | 64/76 |
| Ham fark, yerel tarih | 11 | 12 | 10 | 8 | 41/76 | 76/76 |
| Farkı en yakın dakikaya yuvarla, yerel tarih | 13 | 15 | 14 | 14 | 56/76 | 76/76 |
| İki saati ayrı ayrı en yakın dakikaya yuvarla, yerel tarih | 14 | 16 | 15 | 13 | 58/76 | 76/76 |

Ham fark ve yerel tarihle 20 tarih bir gün erken, 15 tarih bir gün geç çıktı. İki saat ayrı yuvarlanınca 12 tarih bir gün erken ve 6 tarih bir gün geç çıktı. Bu seçenekler aynı veride karşılaştırıldı. Belgenin hangi yuvarlamayı kullandığını göstermiyor.

## Tek bir eşik neden yeterli değil?

İmsakta, 38 geçişten 15'inde ham fark basılı geçişten bir gün önce 10 dakikayı aşmıştı. Kotka'da 19 Nisan geçişinden hemen önceki normal adım 11,017 dakika, Mikkeli'de 14 Nisan geçişini başlatması gereken adım 10,257 dakika. İlkini normal saymak için en az 11,017 dakikalık bir eşik gerekirken ikincisini işaretlemek için eşik 10,257 dakikanın altında olmalı. Bu iki koşul seçili noktalarda aynı anda sağlanamaz.

Ayrı bir kontrol olarak, çizelgede her geçişin hemen öncesindeki son iki işaretsiz satırı karşılaştırdık. İmsakta 38 farkın tümü 9–10 dakika, yatsıda tümü 4–10 dakika. Ancak yılın diğer işaretsiz satırlarında yaz saati değişimini çıkardıktan sonra bile 13 yatsı farkı 10 dakikayı geçiyor. Bunların tamamında saat alanı değişiyor. Örneğin [Helsinki ağustos tablosunda](https://astronomycenter.net/Finland.pdf#page=212) tarihin gece yarısına denk gelmesi günler arası farkı etkiliyor. Bu nedenle basılı komşu saatler tek başına güvenilir bir başlangıç ölçütü değil.

Bu 76 örnekteki ±1 gün, vakitlerin ±1 veya ±3 **dakika** içinde olduğu anlamına gelmiyor. Kullanılan tarihsel nokta ve yuvarlama yöntemi doğrulanmadan otomatik geçiş kuralı değiştirilemez. İnceleme aynı özel PDF arşivi ve yerel hesaplarla yapıldı. Yeni kurum isteği veya yayın yok.
