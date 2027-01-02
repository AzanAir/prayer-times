# Rusya 2027 · Yakın bir noktanın takdir saatlerini kullanmak güvenilir mi?

[Ufa ve Ramenskoye’deki sonuç](ufa63.md) başka şehirlerde de geçerli mi diye sınadık. [2027 arşivinde](world62.md) 48° K dahil, 60° K hariç sekiz Rusya takvim noktası var. Bunların yedisi katalog noktası. Kirovsk için [Leningrad eşleştirmesini](calendar-point.mjs) kullandık. Murmansk bölgesindeki kayıt aynı kaldı. İki şehir kuralın geliştirilmesinde kullanıldığı için diğer altı şehri ayrı değerlendirdik. Her şehirde 365 gün imsak ve yatsı karşılaştırıldı. Yeni takvim indirilmedi.

## Deneme düzeni

Takvim sonuçlarına bakmadan önce bütün şehirlerde 1, 2,5 ve 5 km uzaklıklara, kuzeyden başlayıp saat yönünde 45° aralıklarla sekiz yön belirledik. Küresel hesapta Dünya yarıçapı 6.371 km. Birinci denemede şehir başına 24 ayrı nokta ele alındı. İkincisinde her uzaklıktaki sekiz noktanın tamamı aynı anda kullanıldı. Merkezdeki mevsimsel saat ile doğrudan 18°/16° saatinin basılı dakikası aynıysa o vakit korunuyor. Doğrudan hesapta imsak oluşmuyorsa veya ilgili dakika farklıysa merkez dahil karşılaştırılan noktalar arasından en erken imsak ve en geç yatsı seçiliyor. Diğer dört vakit değişmiyor.

Bir eşikte en az bir eski eşleşme kaybedildiyse o denemeyi kayıp sütununa yazdık. Yeni kazanımlar kayıpları silmiyor. Aynı tarihler farklı yönlerde yeniden sınandığından toplamlar benzersiz vakit sayısını göstermiyor.

| Kontrol şehri | Birebir kaybı olan deneme / 24 | ±1 dk kaybı / 24 | ±3 dk kaybı / 24 |
|---|---:|---:|---:|
| Şarıpovo | 13 | 3 | 0 |
| Veliki Novgorod | 15 | 5 | 0 |
| Kirovsk · Leningrad | 15 | 3 | 0 |
| Nijni Novgorod | 11 | 6 | 0 |
| Sankt Petersburg | 21 | 12 | 6 |
| Kryukovo | 17 | 0 | 0 |
| **Toplam / 144** | **92** | **29** | **6** |

| Uzaklık | Tek nokta · kayıp olan deneme / 48 | Sekiz nokta birlikte · kayıp olan deneme / 6 |
|---|---:|---:|
| 1 km | 25 / 0 / 0 | 6 / 0 / 0 |
| 2,5 km | 33 / 11 / 3 | 6 / 3 / 1 |
| 5 km | 34 / 18 / 3 | 6 / 5 / 1 |

Son tablodaki üç sayı sırasıyla birebir, ±1 dakika ve ±3 dakika eşikleridir. Kontrol şehirlerinde başlangıçta tüm imsak ve yatsılar ±1 dakika içindeydi. Bu nedenle bu grupta ±1 ve ±3 dakikada yeni eşleşme kazanmak mümkün değildi. Tek nokta denemelerinde 9.308 birebir eşleşme bozuldu ve 1.087 birebir eşleşme kazanıldı. ±1 dakikada 3.397, ±3 dakikada 1.992 kayıp sayıldı.

## Sankt Petersburg’da sınır günü

Altı büyük sapma 2,5 ve 5 km kuzey, kuzeydoğu ve kuzeybatı noktalarında görüldü. Her birinde ilk eksik model imsağı 23 Nisan’dan 22 Nisan’a kaydı. Bu, yaz takdir oranının dayandığı gecenin değişmesi demek. Her denemede 169 imsak ve 163 yatsı üç dakika sınırını aştı. Altı denemenin aynı şehirde toplanması, kaybın uzaklıkla tek başına açıklanamayacağını gösteriyor.

## Önceden incelenen iki şehir

Ufa’da 24 tek nokta denemesinde eşleşme kaybı olmadı. Ramenskoye’de dokuz deneme birebir eşleşme kaybettirdi. Üç denemede ±3 dakika içinde kalan sonuçlar da kaybedildi. Bu üçü 5 km kuzey, kuzeydoğu ve kuzeybatı noktalarıydı. Dolayısıyla önceki iki başarılı konumdan hareketle genel bir yakın nokta kuralı önermiyoruz. Katalog, varsayılan hesap ve ana puanlar değişmedi.

[Deneme bazında sayımlar ve tahmin özetleri](../site/calendar/review/russia64.json). Derlemeden sonra yerel arşivle `node research/russia64.mjs`, ham takvim kullanmayan üç kontrol için `node --test test/russia64.test.mjs` çalıştırılır.
