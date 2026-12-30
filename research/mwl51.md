# Avrupa’da MWL takvimleri ve yerel oransal takdir

[Uluslararası Astronomi Merkezi’nin Arapça açıklaması](https://astronomycenter.net/latitude.html?l=ar) 1 Ağustos 2009 tarihli toplantının kararını ve hesap ekibini veriyor. İşaret gözlenebildiği sürece asıl vakit kullanılıyor. Komşu günle fark 10 dakikayı aşarsa düzensizlik başlıyor. İki uçta asıl vakitten günde beş dakika ilerleyerek yerel oransal takdire geçiliyor. Hedefe kalan fark beş dakika veya altına düştüğünde oran kullanılıyor. Oran, işaretin düzenli olduğu günlerde akşamdan yatsıya kadar geçen sürenin geceye oranlarının yıllık ortalaması. İmsakta aynı oran uygulanıyor. [MWL kararında](https://ar.themwl.org/index.php/node/48) işaretin kaybolması ve düzensizleşmesi ele alınıyor.

## Yeniden hesaplama

[Deneme](mwl51-model.mjs) yalnız 2010 ve 45°–65° kuzey için tanımlı. Günlük 10 dakika farkın hangi tarafına geçiş konacağı, farkın yuvarlamadan önce mi sonra mı alınacağı ve gece yarısı gösterimi ayrı varsayımlar. Yuvarlanmış saatlerin daha alt geçişe yakın tarafını seçtik. Gece uzunluğu için aynı satırın doğuşuna 24 saat ekleyip batışı çıkardık. İki alacakaranlık için 18°, öğle için geçiş, ikindi için kırılma düzeltmeli tek gölge kullandık. Doğuş ve batış yüksekliklerini Birleşik Krallık’ta [SRTM](https://www.opentopodata.org/datasets/srtm/), diğer gruplarda ilgili ülke incelemesindeki arazi verilerinden aldık. [Hesap yazılımındaki](https://astronomycenter.net/accut.html) seçeneklerin varlığı basılı yayının kesin ayarlarını veya koordinatlarını göstermez.

Takdir işareti taşımayan yatsılarda gece yarısından sonraki saati önceki akşamın geçişiyle karşılaştırdık. ±3 dakikada 18° ile Birleşik Krallık’ta 4.634/4.641, Almanya’da 6.531/6.539, Finlandiya grubunda 4.328/4.339 ve Fransa’nın çalışma alanında 4.962/4.962 uyum var. Aynı satırlarda 17° ile eşleşme yok. Gece seçimi bu tanıda basılı saate bağlı. Aşağıdaki model ise basılı saati girdi olarak almıyor.

## Tolerans içinde kalan saatler

Her hücrede ±3 dakikaya giren vakit sayısı var. Payda değiştiğinde hücrede belirttik. Belçika ile Fransa’da önceden sabitlenen modeli değiştirmedik.

| Cilt | Şehir-gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı | Kaybedilen imsak / yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [Birleşik Krallık](https://astronomycenter.net/UK.pdf) | 5809 | 5740 | 5809 | 5809 | 5809 | 5809 | 5731 | 5 / 4 |
| [Almanya](germany51.md) | 7665 | 7636 | 7665 | 7665 | 7665 | 7665 | 7483/7664 | 1 / 9 |
| [Finlandiya ve Mariehamn](finland51.md) | 6935 | 6800 | 6935 | 6935 | 6926 | 6930/6931 | 6755 | 9 / 12 |
| [Belçika](belgium51.md) | 6539 | 6481 | 6539 | 6539 | 6539 | 6539 | 6334 | 3 / 12 |
| [Fransa](france51.md) | 5110 | 5043 | 5110 | 5110 | 5110 | 5110 | 4991/5101 | 1 / 6 |

Toplam 88 şehirde 32.058 şehir-gün. [Bristol ağustos sayfası](https://astronomycenter.net/UK.pdf#page=164) ve Mechelen mayıs sayfası boş. Hull için Kingston upon Hull kullanıldı. [Bradford](bradford51.md) bölge merkezi ile belediye binası farklı noktalar. Konumları değiştirmedik. Belçika’da iki ad eşleşmedi. Fransa’da 45° kuzeyin güneyindeki altı şehir ana tabloda yok. Basılı boşlukları doldurmadık.

## Karar

Standart MWL’ye göre 19 imsak ve 43 yatsı eşleşmesi ±3 dışına çıktı. Londra’da altı sütun da 365/365 olmasına rağmen bir imsak ve 73 ikindi birebir eşleşmesini kaybetti. [Belçika’da eşiği yuvarlamadan uygulamak](belgium52.md) imsakta ek kayıplara yol açtı. [2026 Londra yayınlarında](london51.md) ise ortak yerel saatlerin etkisi var. Bu veriler güncel 18°/17° ayarını değiştirmeyi desteklemiyor. Basılı saatleri 24 saatlik kadranda karşılaştırmak gece yarısı sonrası bildirim tarihini sınamıyor.

Özel arşivle önce PyMuPDF kullanarak `python3 research/mwl51.py`, ardından derlemeden sonra `node research/mwl51.mjs` çalıştırılır. [Üç ülkenin sonuçları](../site/calendar/review/mwl51.json) ile Belçika ve Fransa’nın ülke raporları ayrı saklanır. `node --test test/mwl51.test.mjs test/belgium51.test.mjs test/france51.test.mjs` basılı saatlere erişmeden hesapları denetler.

## Bir kilometre neyi değiştiriyor?

[Finlandiya’da](finland52.md) yuvarlanmış geçişler ve yerel tarihlerle 76 başlangıçtan 58’i aynı güne, tamamı bir gün içine düştü. Bunun dakika etkisini incelemek için [ayrı bir deneyde](mwl52.mjs) her katalog noktasını sırayla kuzeye, güneye, doğuya ve batıya yaklaşık bir kilometre taşıdık. 6.371 km yarıçaplı kürede bir kilometrelik enlem ve ilgili paralel üzerinde bir kilometrelik boylam farkı kullandık. Yükseklik, saat dilimi, yıl ve model sabit. Katalog noktasına göre deneme saatinin üç dakikadan fazla değiştiği hücreleri saydık.

| Örneklem | İmsak ve yatsı | Dört yönden en az birinde 3 dk üzeri değişim | Takvime göre 3 dk dışı | İki koşulu da sağlayan |
|---|---:|---:|---:|---:|
| GB | 11618 | 285 | 147 | 88 |
| DE | 15329 | 528 | 210 | 146 |
| FI | 13870 | 597 | 315 | 214 |
| FR | 10211 | 205 | 177 | 153 |
| BE | 13078 | 534 | 263 | 152 |

[Sonuçlarda](../site/calendar/review/mwl52.json) 64.106 saatin 2.149’u konuma bu ölçüde duyarlı. 1.112 uyumsuz saatin 753’ü bu kümede. 1.049 uyumsuzluk takdir işaretli. En büyük değişim 29 dakika. Bu sonuç, geçiş sınırına yakın bir günün seçiminin etkisini de içerir. Basılı takvimin başka bir koordinat kullandığını kanıtlamaz. Doğuya kaydırmak 190 eşleşme kazandırırken 140 tanesini kaybettirdi. Diğer üç yönde kayıplar kazanımlardan fazla. Şehir veya vakit başına en uygun noktayı seçmedik.
