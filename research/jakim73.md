# JAKIM sabit örnekleminde 203 yatsı farkı

2026’da 12 bölge için 4.380 yatsının 4.177’si (%95,37) şehir hesabıyla ±3 dakika içinde kaldı. Eşiği aşan 203 saatin tamamı Kelantan’da ve tamamı takvimden geç. Diğer on bölgeye dokunmadan, yalnızca arşivde kodu doğrulanmış iki bölgede `jakimIshaZone` seçildiğinde 203 farkın 189’u sıfıra düşüyor. 11 sonuç bir dakika geç, üç sonuç bir dakika erken kalıyor.

| Bölge | +4 dk | +5 dk | İstasyonda birebir olan | İstasyonda ±1 içinde |
|---|---:|---:|---:|---:|
| KTN01 · Kota Bharu | 88 | 0 | 80 | 88 |
| KTN02 · Jeli | 71 | 44 | 109 | 115 |

| Bölge | Oca | Şub | Mar | Nis | May | Haz | Tem | Ağu | Eyl | Eki | Kas | Ara |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| KTN01 | 4 | 0 | 0 | 7 | 17 | 21 | 20 | 5 | 0 | 0 | 3 | 11 |
| KTN02 | 0 | 0 | 0 | 10 | 30 | 30 | 31 | 14 | 0 | 0 | 0 | 0 |

## Aynı örneklemde dört seçim

Kötüleşme, takvime mutlak dakika farkının büyüdüğü her günü içeriyor. Eşiğin içinde kalan değişimler de sayıldı.

| 4.380 yatsı | Birebir | ±1 | ±2 | ±3 | Kötüleşme |
|---|---:|---:|---:|---:|---:|
| Şehir, 18° | 1.124 | 2.970 | 3.648 | 4.177 | 0 |
| Kelantan’da şehir, 17° | 1.250 | 3.498 | 4.167 | 4.380 | 41 |
| Kelantan’da doğrulanmış istasyon, 17° | 1.792 | 3.687 | 4.208 | 4.380 | 0 |
| İki istasyon ters seçilirse, 17° | 1.308 | 3.284 | 3.940 | 4.279 | 179 |

[Kelantan kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1), [JUPEM istasyonları](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=188) ve [17° açıklaması](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) birlikte kullanıldı. KTN01 için Bandar Rantau Panjang, KTN02 için Pos Dakoh seçildi. [Arşivdeki şehir koordinatları](zone69.md) korundu. İstasyonları ters çevirme deneyi yanlış bölge atamasının maliyetini ölçüyor.

## Diğer yıllar

2026 dışındaki 2018–27 kayıtlarından API’nin desteklediği 17 bölge-yılı aynı koordinatlarla sınadık. 6.209 yatsıda şehir hesabı 4.439, doğru istasyon 6.208 kez ±3 içindeydi. İstasyon hesabı 5.704 kez birebir, 6.208 kez ±1 içindeydi. Hiçbir günün farkı büyümedi. Yalnız açıyı değiştirmek 304 günün farkını büyüttü. Kalan sapma KTN01’de 18 Nisan 2021’deki 719 dakikalık farktır. [KTN02 için 2021 istisnası](kelantan66.md) sürüyor. Bu yılın 365 gününde de API’nin seçimi reddettiğini kontrol ettik. Önceden incelenmiş takvimler tekrar kullanıldığı için bu deneme bağımsız yeni bir örneklem sayılmamalı.

## Öneri

Sabit şehir sonuçlarını koruyup doğrulanmış bölge seçimini ayrı gösterelim. [JAKIM e-Solat](https://www.e-solat.gov.my/) kodu bilinen kayıtlarda mevcut yatsı seçeneği yeterli. Otomatik kapsamı [doğrulanmış katalog kaydının](kelantan61.md) ötesine taşımayalım. Tüm destekli günlerde diğer beş vakit değişmedi. Yeni bir bölge tahmini veya dakika düzeltmesi gerekmedi.

Yerel tekrar için derlemeden sonra `node test-data/private/swarm/jakim73/check.mjs` çalıştırılır. Araç 0.5.0 ana ve ek arşivini, 2018–19 için kelantan66 kayıtlarını kullanır. Dosya özetlerini, günlerin sırasını ve sayısını doğrular. Gün gün sapmalar ve yıllık sayımlar yalnızca özel klasörde kalır.
