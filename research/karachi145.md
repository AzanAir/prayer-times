# Pakistan · Sind ve Belucistan’da iki ek kontrol

[Haydarabad](https://departments.dawateislami.net/toqeet/ppt/hyderabad.pdf#page=13) ve [Ketta](https://departments.dawateislami.net/toqeet/ppt/quetta.pdf#page=13) çizelgelerinin Urduca açıklamalarını iki okuyucu inceledi. Meridyen geçişi ve [daha önceki altı ikindi denemesi](karachi126.md) için tahminler basılı günlük saatler okunmadan kaydedildi. Bu iki şehir aynı yayınevinden yeni örneklerdir. Benûrî’nin zeval sütununa öğle anlamı vermedik.

| Yer | Yıllar | Öğle payı | Standart öğle ±60 sn | Deneme ±30 sn | Deneme en yakın dakika aynı |
|---|---|---:|---:|---:|---:|
| Haydarabad | 2010–2035 | 16 sn | 365/366 | 366/366 | 361/366 |
| Ketta | 2011–2036 | 12 sn | 366/366 | 366/366 | 365/366 |

Ay ve gün başına dönem içindeki en geç meridyen geçişini kullanmak bizim varsayımımız. Yuvarlamadan önce her iki şehirde de 365 öğle AzanAir ile üç, PyEphem ile bir saniye içinde. 29 Şubat’ta PyEphem sırasıyla 10,624 ve 11,334 saniye erken. Bu tarihe özgü müdahale yapmadık. Yuvarlanmış bir saat basılı başlangıçtan önce gelebilir.

## İkindi ve ufuk

Öğle gölgesine iki boy ekledik. İkindi geçişinde 16 yay dakikalık Güneş yarıçapı kullanan üst kenar denemesi 732 günde de 15 saniye içinde. Hem öğle hem ikindi için üst kenar ve kırılma uygulayan seçenek de aynı eşiği geçti. Bu karşılaştırma kurumu tek bir algoritmayla tanımlamaya yetmiyor.

Haydarabad’da 65 saniyelik ufuk payı uygulandı. Ketta’daki üç dakika uyarısı yakındaki yüksek yerlerle ilgili olduğundan şehir noktasına eklenmedi. Ketta’da doğuş tahmini 103–123 saniye geç, batış 110–122 saniye erken. Yalnızca öğle hesabı iki yeni noktaya genişletildi. Konum kimlikleri ve otomatik seçimler değişmedi.

Özel arşivle sırasıyla node research/karachi145-plan.mjs, python3 research/karachi126.py --transfer, python3 research/karachi126-read.py --transfer ve node research/karachi126.mjs --transfer çalıştırılır. [Saniye karşılaştırmasının](../site/calendar/review/karachi145.json) ardından node research/karachi126-sweep.mjs --transfer eski derleme ile [8.490 konum ve sekiz çizelge kontrolünü](../site/calendar/review/karachi145-sweep.json) üretir. Katalog kontrolü 2028’de dört tarih ve iki ikindi kuralıyla sınırlıdır.
