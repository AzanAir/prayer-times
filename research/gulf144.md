# Körfez · Nokta ve saat kaydırma denetimi

[Altı ülkenin yerel takvimlerinden](gulf48.md#kaynaklar-ve-tarihler) 894 konum-günü ve altı başlangıç vakti kullanıldı. [AlAdhan 8](https://aladhan.com/calculation-methods) ile yazılım uyumu [ayrı bir çalışmada](gulf117.md) ölçülüyor. Kurumların aynı yöntemi benimsediğini doğrulayamadığımızdan bu takvimler Körfez yöntemine başarı veya başarısızlık olarak yazılmadı.

## Kapsam

Her şehir için katalog noktasıyla birlikte sekiz ana ve ara yönde 10, 25 ve 50 kilometre uzaklıkta toplam 25 nokta var. Küresel yarıçap 6.371 km. Bunlar konum duyarlılığını ölçen yapay noktalardır. Belediye sınırı veya alternatif şehir merkezi iddiası yok. Yöntem, saat dilimi, standart ikindi ve tarih değişmedi. Toplam 22.350 günlük hesap çalıştırıldı. Her sabit noktada en düşük eşleşme sayısına sahip vakti aldık. Bu sayılar arasından en büyüğünü seçtik.

## Günlük ortak kaydırma

Bir günün altı vakti için hesap eksi takvim farklarını dakika cinsinden ele aldık. O gün hepsine aynı süreyi ekleyebiliriz. Tolerans t ise aynı anda eşleşen farkların en büyüğü ve en küçüğü arasındaki mesafe en çok 2t olur. Altı vaktin boş olmayan 63 alt kümesini ayrı ayrı taradık. Her kümede, her gün için 2t genişliğindeki bir aralığa sığmayan en az kaç değer olduğunu bulduk.

Bir kümenin k vakti ve günler boyunca en az L kaybı varsa en az bir vakit en az ⌈L/k⌉ gün kaybeder. Her kümeden gelen üst sınırların en küçüğünü kullandık. Ardından 25 noktadaki üst sınırların en büyüğünü aldık. Bu sınırın kendisi ulaşılabilir bir puan olmayabilir. Günlük ortak kaydırma saat dilimi hatasından daha geniş bir varsayım. Bu hesabı kullanıcının vakitlerine uygulamadık.

| ±3 dakika | Gün | %99 için gereken | En iyi sabit nokta | Katalog ve kaydırma üst sınırı | Nokta ve kaydırma üst sınırı |
|---|---:|---:|---:|---:|---:|
| Manama | 29 | 29 | 0 | 11 | 13 |
| Kuveyt | 60 | 60 | 0 | 26 | 30 |
| Dubai | 42 | 42 | 0 | 16 | 16 |
| Mekke | 355 | 352 | 249 | 329 | 339 |
| Doha | 384 | 381 | 32 | 321 | 345 |
| Umman, altı şehrin her biri | 4 | 4 | 0 | 1 | 2 |

Örneğin Doha katalog noktasında 126 günde imsak ve doğuş farkları altı dakikadan fazla ayrıldı. İki vakitten en az biri en az 63 gün kaybediyor. Böylece en düşük puan en çok 321/384. Bu sonuçlar örneklenen noktalara ve verilen takvimlere özgü. Başka noktalar, vakte özel paylar veya farklı açı kuralları bu sınamaya dahil değil.

[Sayısal sonuçlar](../site/calendar/review/gulf144.json) ±1, ±2 ve ±3 dakikayı içerir. Özel arşivle derlemeden sonra node research/gulf144.mjs, arşivsiz node --test test/gulf144.test.mjs çalışır.
