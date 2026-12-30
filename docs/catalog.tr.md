# Konum kataloğuyla vakit hesaplama

[English](catalog.md) · [API](api.tr.md) · [Konum kataloğu](https://github.com/AzanAir/location-catalog)

Ondalık koordinatları, IANA saat dilimini, yerel tarihi ve hesap yöntemini verin. İlçe kimliğini uygulamanızda tutun. Koordinatlar E7 tam sayılarıysa yalnızca bir kez 10.000.000’a bölün.

```ts
import { calculatePrayerEvents } from "@azanair/prayer-times";

const place = { latitude: 41.007107, longitude: 28.972182, timezone: "Europe/Istanbul" };
const events = calculatePrayerEvents({ ...place, date: "2027-03-15", method: "mwl" });
```

[Tarayıcıdaki hesaplayıcı](https://docs.azanair.com/calculator?lang=tr) UTF-8 biçiminde, en fazla 5 MB ve 20.000 konum içeren yerel JSON dizilerini açar. Her satırda beş karakterli `id`, ekranda gösterilecek `city` ve yukarıdaki `place` alanları bulunur.

Katalog bir hesap yöntemi veya ikindi kuralı belirlemez. Resmî takvim için ayrı bir kaynak gerekir. Eksik resmî vakitlerin yerine deneysel tahmin koymayın.

## Kimlikle arama

İki paketi kurun. Arama dizinini bir kez oluşturun.

```js
import { createCatalogCalculator } from "@azanair/prayer-times";
import { locations, createCountryLookup } from "@azanair/location-catalog";

const countryAt = createCountryLookup(locations);
const calculate = createCatalogCalculator(locations, countryAt);
const day = calculate("STK4J", {
  date: "2027-06-21",
  method: "diyanet-experimental",
});
console.log(day.isha.time); // 23:44
```

Yalnızca kimlikle arama yapıyorsanız ülke arama işlevini atlayabilirsiniz. Kimlik yerine enlem, boylam ve IANA saat dilimi içeren bir nokta da verebilirsiniz. Açıkça belirttiğiniz ülke kodu önceliklidir. Deneysel Diyanet hesabında kod eksikse verdiğiniz işlev çağrılır. Ülke bulunamazsa hata oluşur. Diğer yöntemler ülke araması gerektirmez.

Katalog tam koordinat eşleşmelerini ve isteğe bağlı yerel GeoJSON sınırlarını destekler. Katalog dışındaki noktalar için kendi haritanızı sağlayın.

## Bildirimler

Bildirimleri tarihli UTC dakikalarına göre sıralayın. Ekranda göstermek için yerel gün farkını saklayın. Yatsı gece yarısını aşarsa ertesi günün ilk vaktini de kontrol edin. Sabit bir aralık sonraki sabahı aşabilir. Kısa gecelerde erken hatırlatmaya yer kalmayabilir. Vakitler çakışırsa ilgili takvimi reddedin ve nedeni gösterin. Süreleri kısaltmayın, gerçek gün batımını taşımayın veya kendiliğinizden yöntem değiştirmeyin. Koordinat, saat dilimi, yöntem veya Ramazan tarihlerindeki değişiklikler yeni bir kontrol gerektirebilir.

## Kimliğe bağlı yerel vakitler

Bu geliştirme sürümünde `createCatalogCalculator` kimlik ile çağrıldığında varsayılan seçenek `catalogProfile: "local"` olur. Kimlik, koordinatlar, ülke ve saat dilimi doğrulanmış kayıtla eşleşmelidir. Yöntem seçimi ve GPS ile yapılan hesaplar değişmez.

| Kimlik ve yöntem | Tarihler | Yerel kural |
|---|---|---|
| NPZJS · `qatar` | 2025–26 | Gün batımı gerektiğinde üst dakikaya yuvarlanır. Akşam için iki dakika, ardından yatsı için 90 dakika eklenir. İkisi de tahmini olarak işaretlenir. |
| PLL9H · `jakim` | 2022–27 | Kota Bharu’da yalnızca yatsı KTN01 takvimine göre belirlenir. |
| 26TG9 · `tunisia` | 2025–27 | 314 m yükseklikle imsak, güneş, akşam ve yatsı tahmini yapılır. On dakikalık hatırlatma imsakla birlikte değişir. |

Kafsa’da 32 ayrı günde 192 vaktin tamamı bir dakika içindeydi. [Kaynaklar ve denetim](regional-controls.md#gafsa-catalog). Diğer günler doğrudan doğrulanmadı.

Doha’da [Katar Takvim Evi](https://www.qatarch.com/) ile karşılaştırılan 708 günde her iki vakit bir dakika içinde kaldı. Kalan 22 güne de aynı tahmin uygulanır. Bu tarihler doğrudan doğrulanmadı. Kota Bharu’da [JAKIM KTN01](https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=KTN01&lang=BM) ile karşılaştırılan 2.191 yatsının tamamı bir dakika içindeydi.

Önceki nokta hesabı için `calculate("NPZJS", {date:"2026-12-01", method:"qatar", catalogProfile:"standard"})` kullanın. Açıkça seçilen `regionalProfile` veya `jakimRegion` korunur. Koordinatla yapılan çağrılar, diğer kimlikler, yöntemler ve kapsam dışı tarihler aynı kalır. Önbellek anahtarına kimliği ve profili ekleyin. Sürüm yükseltirken etkilenen tarihleri yenileyin.
