# Münih’te MWL 18°/17° · 25 aylık yerel karşılaştırma

[Münih Al-Ummah Camisi’nin aylık çizelgesi](https://moschee-al-ummah.de/gebetszeiten) ve [hesaplama açıklaması](https://moschee-al-ummah.de/fragen) MWL yöntemini, imsak için 18° ve yatsı için 17° açılarını açıkça belirtiyor. Kurum, cami içindeki kamet saatini ayrı tutuyor. Cuma günü kartında cemaat saati gösterildiği için her gün aynı aylık tablonun öğle başlangıcını kullandık. Sonuçlar bu caminin yayımladığı hesaplanmış vakitlerle uyumu ölçüyor. MWL merkezinin çizelgesi veya bağımsız gökyüzü gözlemi olarak değerlendirilmemeli.

1 Ocak 2027’de sayfanın ay seçicisiyle Aralık 2026’dan Aralık 2028’e kadar 25 ayın gün, tarih ve altı başlangıç sütununu kaydettik. İleriki tarihler aynı sitenin projeksiyonlarıdır. Şehir noktası 3MXLP, 48,152126° K, 11,544467° D ve Europe/Berlin. Cami kesin hesap koordinatını açıklamadığı için konumu değiştirmedik. Her ay gün sayısını, haftanın gününü ve saat sırasını denetledik. Hiçbir günü çıkarmadık.

## Sabit tarihlerde karşılaştırma

| ±3 dakika | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Aralık 2026, varsayılan MWL | 31 | 31 | 31 | 30 | 0 | 31 | 31 |
| 2027, varsayılan MWL | 365 | 177 | 365 | 340 | 0 | 365 | 195 |
| 2027, yalnız Hanefi ikindi | 365 | 177 | 365 | 340 | 365 | 365 | 195 |
| 2027, Hanefi ve gecenin yedide biri | 365 | 365 | 365 | 340 | 365 | 365 | 365 |
| 2027, yerel deneme | 365 | 365 | 365 | 365 | 365 | 365 | 365 |
| 2028, varsayılan MWL | 366 | 178 | 366 | 347 | 0 | 366 | 196 |
| 2028, yerel deneme | 366 | 366 | 366 | 366 | 366 | 366 | 366 |

[Southall’ın aynı 31 gününde](southall59.md) doğrudan 18°/17° hesabı üç dakika içinde hiçbir imsak veya yatsıyı yakalayamadı. Münih’te aynı yöntemin iki vakti de 31/31 gün bir dakika içinde. İki şehir kendi saat diliminde ve sabit koordinatlarında karşılaştırıldı. Biri diğerinin yerine puanlanmadı.

## Kuralın sınırları

Aralık 2026 ve 2027’yi incelerken tek gölge ikindinin sürekli erken kaldığını gördük. Kütüphanedeki `madhab: "hanafi"` ve `highLatitude: "seventh"` seçeneklerini birlikte kullandık. Yuvarlanmış öğleye üç, akşama iki dakika ekledik. Yatsı akşamdaki ek süreden etkilenmedi. Bu dört seçim deneysel. Kurumun açıklamasında yalnız yöntem ve iki açı doğrulanabiliyor.

2028 takvimini bu seçimleri sabitledikten sonra aldık. 29 Şubat ve saat değişimleri dahil 2.196/2.196 vakit bir dakika içinde, 1.895’i birebir eşleşti. 17 Eylül 2028 yatsısında önceki birebir sonuç bir dakika erkene kaydı. 25 ay toplamında 4.572/4.572 vakit ±1, 3.935’i birebir. Eski ±1, ±2 veya ±3 eşleşmelerde kayıp yok. Aynı yayımlayıcının farklı yılındaki başarı başka camilere genellenemez. Varsayılan MWL değişmedi.

[Aylık sonuçlar ve kaynak dosyası özetleri](../site/calendar/review/mwl62.json) birebir, ±1, ±2 ve ±3 sırasını kullanır. Özel arşivle derlemeden sonra `node research/mwl62.mjs`, açık hesap özetiyle `node --test test/mwl62.test.mjs` çalıştırılır.
