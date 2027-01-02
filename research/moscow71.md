# Moskova · Ocak 2027 ve Ocak 2024

Rusya Müslümanları Dinî İdaresi (DUM RF) kendi kanalında [1 Ocak 2027](https://t.me/DUM_RF/6066) ve [1 Ocak 2024](https://t.me/DUM_RF/2324) tarihlerinde Moskova ve Moskova bölgesi için tam aylık çizelgeler yayımladı. İki afişte de yıl ve ay başlıklarını, haftanın günlerini ve altı vakit sütununu kontrol ettik. Hicri takvim sütununu vakit olarak almadık. Bu çalışma, iki ayrı ocak ayından toplam 62 günü kapsıyor.

## Aynı kuralı farklı yıllara taşıma

[Önceki Moskova denemesindeki](../docs/regional-controls.md#moscow-calendar-trial) 55,741469° K ve 37,615561° D koordinatları ile standart ikindiyi koruduk. Güneş konumunu sınanan tarihte hesapladık. 2025 kuralı sabah için gün başındaki, akşam için iki günlük değerin ortalamasındaki Güneş eğimini kullanıyor. 2026 kuralı sabah ortalamayı, akşam ertesi günün değerini kullanıyor. Öğle geçişine ve batışa beş dakika ekleniyor, doğuştan beş dakika çıkarılıyor. İmsak ve yatsı yaz geçişleri bu çalışmanın dışında.

| Ay ve yöntem | Birebir | ±1 dk | ±3 dk | Kaybolan birebir |
|---|---:|---:|---:|---:|
| 2024 · Rusya nokta hesabı | 18 | 62 | 62 | 0 |
| 2024 · 2025 kuralı | 68 | 186 | 186 | 6 |
| 2024 · 2026 kuralı | 116 | 186 | 186 | 0 |
| 2024 · 2026 kuralı, yakın sonuçları koru | 102 | 186 | 186 | 0 |
| 2027 · Rusya nokta hesabı | 34 | 62 | 62 | 0 |
| 2027 · 2025 kuralı | 75 | 184 | 186 | 8 |
| 2027 · 2026 kuralı | 152 | 186 | 186 | 0 |
| 2027 · 2026 kuralı, yakın sonuçları koru | 144 | 186 | 186 | 0 |

Her satırda aynı ayın 186 vakti karşılaştırıldı. Kayıp sütunu nokta hesabının daha önce tam eşleştiği ancak yeni hesapla değişen sonuçları sayıyor. [Yakın sonuçları koruyan seçenekte](moscow59.md) nokta ile yerel hesap arasındaki fark en çok bir dakikaysa nokta hesabı tutuluyor.

2026 kuralı iki ayda da hiçbir mutlak farkı büyütmedi. ±3 dakikada toplam 248 ek eşleşme sağladı. İmsak, doğuş, öğle ve akşamın her biri her iki ayda 0/31'den 31/31'e çıktı. İkindi ve yatsı her iki ayda da 31/31 kaldı. 2025 kuralı 29 ve 30 Ocak 2027 akşamlarında çizelgeden iki dakika erken kaldı.

## 1 Ocak 2027'de iki kurum farklı saat verdi

[Önceki bölge müftülüğü kaydı](moscow57.md) ile DUM RF afişinin aynı günü karşılaştırıldığında imsak ve akşam aynı. Afişte doğuş ve öğle iki, ikindi ve yatsı bir dakika geç. İki kaydı bağımsız şehir-günler olarak toplamadık. Tam ocak ölçümünde tek kaynaktan gelen aylık afiş kullanıldı. Kurumların aynı hesaplama yazılımını veya aynı koordinatları kullandığını doğrulayamadık. Ocak sonucundan 2027 bahar ve yaz geçişlerine ilişkin bir kural çıkarmadık.

Özel arşivde afişler, kanal sayfaları ve yayın sırasıyla okunmuş altı sütun tutuluyor. Kitaplık derlendikten sonra `test-data/private/swarm/moscow71` dizininden `node check.mjs` ile bu iki aydaki karşılaştırma yeniden üretilebilir.

## Ağustosta yatsı aralığı

[Ağustos 2023](https://t.me/DUM_RF/1624) ve [Ağustos 2024](https://t.me/DUM_RF/3130) afişlerinde önceden incelenmiş [62 sabah](moscow57.md) için diğer beş vakti de okuduk. İkinci görsel okumada 372 hücre doğrulandı. Bu kez 310 yeni hücre var. Temmuzdaki 115 dakika aralığının ağustosta ne ölçüde sürdüğünü karşılaştırdık.

| Ağustos yatsısı | Birebir | ±1 | ±3 | Noktadan daha uzak |
|---|---:|---:|---:|---:|
| Hesaplanan akşam +115 dakika | 6 | 14 | 24 | 50 |
| 15° sınırıyla iki saat veya gecenin dörtte birinden uzun olanı | 29 | 62 | 62 | 18 |
| Mevcut Rusya hesabı | 30 | 62 | 62 | 0 |

Ağustos için yatsıda mevcut hesabı koruduk. İmsakta hesaplanan 27 Temmuz vaktine geçen gün başına bir dakika ekleyerek elde edilen saatle 18° doğrudan hesabından geç olanı kullandık. Doğuş, öğle ve akşam için temmuzun geometrisi korundu. 19 Ağustos 2024 sabahında yeniden kurulan saat, nokta hesabının tam eşleşmesini bir dakika ileri alıyor. `retain-close` bu değişikliği önlüyor. Tarihsel denemeyi otomatik hesaplara uygulamadık.

[Bağımsız gölge kontrolünde](../site/calendar/review/shadow71.json) JPL DE421 ile yerel meridyen geçişinde gölge boyunu hesapladık. Öğleden sonra gölge buna bir cisim boyu daha eklendiğinde oluşan anı aradık. Kırılma eklemedik. Dört ayın 124 gününden 122’sinde kütüphaneyle en yakın dakika aynı. 31 Ağustos 2023’te iki hesap da afişten iki dakika erken. Bu nedenle ikindi saatini değiştirmedik. Hanefî tercihinde saatlerin korunduğunu ayrıca test ettik. Afiş ölçümleri standart ikindiye aittir.

[Ocak sonuçları](../site/calendar/review/winter71.json) dört yılın her ocak ayını gösterir. Ocak 2027 için tahmin özetini yeni afişin saatlerini okumadan kaydettik. 1 Ocak göstergesi daha önce incelenmişti. [Ağustos sonuçları](../site/calendar/review/aug71.json) üç yatsı seçeneğini içerir. Tekrar için özel arşivle aşağıdaki komutlar kullanılır.

```sh
node research/winter71.mjs
node research/aug71.mjs
python3 research/moscow-geometry.py de421.bsp --asr-71 > test-data/private/swarm/moscow71aug/asr.csv
node research/shadow71.mjs
node --test test/moscow71.test.mjs
```
