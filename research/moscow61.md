# Moskova’da Haziran ve Temmuz 2023–24

[DUM RF’nin 1 Temmuz 2023’te yayımladığı çizelgenin](https://t.me/DUM_RF/1514) altı sütununu ilk kez okuduk. Görseli açmadan önce Temmuz 2023–26 için nokta, yerel deneme ve yakın saatleri koruyan denemenin tahminlerini hesaplayıp özetini kaydettik. [Temmuz 2024](https://t.me/DUM_RF/3030) çizelgesindeki imsak geçişi ve akşam ile yatsı arasındaki 115 dakika bu modelin seçilmesinde kullanıldı. Dolayısıyla Temmuz 2023 takvimi ayrı bir sınama sağlıyor.

[Haziran 2023](https://t.me/DUM_RF/1401) ve [Haziran 2024](https://t.me/DUM_RF/2918) kayıtlarında daha önce okunmayan sütunları da ekledik. Önceki [60 imsak ve doğuş](moscow58.md) ile [30 imsak](moscow57.md) tekrar okundu, hepsi aynıydı. Toplam 732 saatin **456’sı yeni**. Haziran 2023’te 120, Haziran 2024’te 150 ve Temmuz 2023’te 186. Aynı gözlemler tek kez sayıldı.

## Sabit hesap

[2025 denemesindeki](../docs/regional-controls.md#moscow-calendar-trial) doğuş, öğle ve akşam denklemleri ile tek gölge ikindisini kullandık. İmsak 27 Temmuz dahil hesaplanan doğuş sütunundan 115 dakika önce. 28–31 Temmuz’da 27 Temmuz için hesaplanan imsaka aradan geçen gün sayısı kadar dakika ekleniyor. Bu dört günde 18° geçişi bu sınırı ileri taşımıyor. Yatsı hesaplanan akşam sütunundan 115 dakika sonra. Doğuş ve akşam sütunları zaten beşer dakikalık yerel pay içeriyor. Hesap sırasında yayımlanan hiçbir saat kullanılmadı.

[Yakın sonuçları koruyan seçenekte](moscow59.md) nokta ile yerel tahmin arasında en fazla bir dakika olduğunda nokta saati tutuluyor. Aşağıda altı vakit için toplam eşleşme sayıları var.

| Ay | Nokta ±3 dk | Yerel ±1 dk | Yakın saatler korunduğunda ±1 dk | Yakın saatler korunduğunda ±2 ve ±3 dk |
|---|---:|---:|---:|---:|
| Haziran 2023 | 30/180 | 168 | 168 | 180/180 |
| Temmuz 2023 | 44/186 | 186 | 185 | 186/186 |
| Haziran 2024 | 30/180 | 164 | 164 | 180/180 |
| Temmuz 2024 | 45/186 | 185 | 183 | 186/186 |

Nokta hesabına göre üç dakikada **583 ek eşleşme** var. Hiçbir mutlak fark büyümedi, hiçbir birebir eşleşme kaybolmadı. 732 sonucun 700’ü bir dakika içinde kaldı. Bunlar Moskova ve çevresi için belirtilen iki dönemle ve standart ikindiyle sınırlı.

## Başka yıllara aktarım

Aynı yaz varsayımı [Temmuz 2025](https://www.dummo.ru/files/praytime2025.pdf#page=7) için 11, [Temmuz 2026](https://dumrf.ru/img/namaz/07.jpg) için altı mutlak farkı büyüttü. Üç dakika içindeki imsak sayısı 31 günde sırasıyla 10 ve 11. Bu iki yılda önceden sınanan kurallar korunmalı. 2023 ve 2024’te hazirandan önceki ve temmuzdan sonraki tüm sütunlar da bu testin dışında. Yalnız imsak uyumu altı vakit için kapsam sağlamıyor.

[Karşılaştırmalar ve dosya özetleri](../site/calendar/review/moscow61.json). Derlemenin ardından yerel arşivle `node research/moscow61.mjs`, ham çizelgelere gerek kalmadan tahminleri sınamak için `node --test test/moscow61.test.mjs` çalıştırılır.

## Bağımsız Güneş hesabı ve uygulama sınırları

[JPL DE421](https://ssd.jpl.nasa.gov/doc/de421_announcement.pdf) ile aynı meridyen ve saat açısı varsayımlarını sınadık. İki hesapta da önce yerel denemeyi hesapladık, sonra nokta hesabına en fazla bir dakika uzaklıktaki saatler için nokta sonucunu koruduk. Bu seçim öncesinde 732 saatin 725’i aynı dakikaya yuvarlandı. Yuvarlanmış kütüphane tahminiyle JPL’nin kesirli dakikası arasındaki en büyük fark 30,6 saniye. Bu kontrol hesaplama varsayımlarının etkisini ölçer. Kurumun aynı formülü kullandığı sonucunu vermez.

| 122 gün | Birebir | ±1 | ±3 | Yerel denemeye göre birebir kayıp |
|---|---:|---:|---:|---:|
| Kütüphane, yakın saatleri koru | 151 | 700 | 732 | 0 |
| JPL, aynı saat açısı yaklaşımı | 153 | 697 | 732 | 0 |
| JPL, doğuş ve batışta hareketli Güneş | 110 | 723 | 732 | 47 |

İkinci JPL denemesinde doğuş ve batış için Güneş merkezinin −50′ geçişini doğrudan çözdük. ±1 dakikada net 23 eşleşme kazansa da 47 birebir saati kaybettirdiği için bu değişikliği eklemedik. [Bir dakika dışında kalan 32 saatin tarihleri ve üç hesabın işaretli farkları](../site/calendar/review/moscow-motion61.json) sırasıyla kütüphane, sabit açılı ve hareketli JPL hesaplarını gösteriyor.

İki yaz dönemi geliştirme sürümündeki [isteğe bağlı Moskova hesabına](../docs/regional-controls.md#moscow-calendar-trial) eklendi. Katalog veya genel Rusya hesabına otomatik geçiş yok. `node --test test/moscow-summer.test.mjs` hem doğrudan tahmini hem yakın sonuçları koruyan seçeneği bağımsız tahminlerle karşılaştırır.

```sh
python3 research/moscow-geometry.py de421.bsp --summer > test-data/private/swarm/moscow61/jpl.csv
node research/moscow-motion61.mjs
```
