# Belçika’da takdir gününü seçerken dakika yuvarlaması

[2010 MWL takviminin](https://astronomycenter.net/Belgium.pdf) [ilk bağımsız kontrolünde](belgium51.md) 58 imsak ve 205 yatsı ±3 dakika dışında kalmıştı. Bunların 261’i takdir işaretliydi. Bu kez yalnızca takdire geçişi belirleyen günlük değişimi sınadık. Ana model birbirini izleyen iki Güneş geçişini önce dakikaya yuvarlıyor ve farkın 10 dakikayı aşıp aşmadığına bakıyor. İki sınırın ayrı ayrı yuvarlanması, gerçek değişim 10 dakikadan biraz büyük olduğunda eşiğin aşılmasını gizleyebilir. Alternatif hesap aynı 10 dakika eşiğini doğrudan kesirli dakikalara uyguluyor. İki yöntemde de nihai saatler basılı dakikalarla karşılaştırılırken yuvarlanıyor.

[Çalışma kodu](belgium52.mjs) kurumun basılı saatlerini açmadan önce her iki yıllık diziyi de yalnızca koordinat, yükseklik, takvim yılı ve saat dilimiyle üretiyor. Sabit modelin ürettiği altı vaktin 18 şehirde 365 gün boyunca birebir tekrarlandığı ve yıllık gece oranının eşit olduğu doğrulanıyor. Ardından aynı yükseklikler ve değişmeden kalan beş dakikalık geçiş adımıyla hesaplanan alternatif ölçülüyor. Karar değiştiğinde yıllık orana katılan günler de doğal olarak değişebiliyor.

## İlk ve son `*#` işaretli gün

Mechelen için mayıs sayfası boş olduğundan ilk takdir günü 17 şehirde, son gün ise 18 şehirde gözlenebildi. Ortadaki `#` günleri ayrı bir yaz dönemi sayılmadı. Basılı saatlerdeki işaretler yalnızca değerlendirme için okundu.

| Vakit | Sabit model ilk gün | Kesirli dakika ilk gün | Sabit model son gün | Kesirli dakika son gün |
|---|---:|---:|---:|---:|
| İmsak | 16/17 | 14/17 | 17/18 | 14/18 |
| Yatsı | 14/17 | 14/17 | 13/18 | 14/18 |

Sabit modelde Genk imsak başlangıcı 26 Mayıs yerine 25 Mayıs’a geliyor. Kesirli dakika bu farkı gidermiyor, ayrıca Liège ve La Louvière’i bir gün erkene çekiyor. Yatsıda ilk günün doğru sayısı sabit kalırken eşleşen şehirler değişiyor. Liège, La Louvière ve Genk düzeliyor. Roeselare, Namur ve Aalst bir gün erken başlıyor. Bir günlük sınır değişikliği geçişte izlenen birden fazla haftanın saatlerini etkileyebiliyor.

## 6.539 şehir-gününde sonuç

Her hücre sabit modelden kesirli dakika hesabına geçişi gösterir. Kazanım ve kayıplar doğrudan bu iki hesap arasındadır.

| Vakit | Birebir | ±1 | ±2 | ±3 | ±3 kazanım | ±3 kayıp |
|---|---:|---:|---:|---:|---:|---:|
| İmsak | 5760 → 5626 | 6415 → 6291 | 6453 → 6332 | 6481 → 6362 | 24 | 143 |
| Yatsı | 5743 → 5724 | 6268 → 6281 | 6322 → 6342 | 6334 → 6357 | 93 | 70 |

İmsakta ±3 dakika uyumu %99,11’den %97,29’a iniyor. Yatsıda %96,86’dan %97,22’ye çıkıyor. İki vakitte toplam 213 önceki eşleşme kayboluyor. Bu alternatif benimsenmedi. Kurumun günlük değişim eşiğini nasıl uyguladığını açıklayan doğrudan bir karar bulunmadan basılı saatlerden kesin algoritma çıkarılamaz.

Yerel Belçika arşiviyle depo kökünde `node research/belgium52.mjs` çalıştırılır. Şehir satırları sırasıyla basılı, sabit ve alternatif ilk günleri, aynı sıradaki son günleri, ±3 dakika kazanım ve kayıp sayılarını verir. Çalışma dosya yazmaz.
