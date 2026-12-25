# Konum kataloğuyla vakit hesaplama

[English](catalog.md) · [API](api.tr.md) · [Konum kataloğu](https://github.com/AzanAir/location-catalog)

Ondalık koordinatları, IANA saat dilimini, yerel tarihi ve hesap yöntemini verin. İlçe kimliğini uygulamanızda tutun. Koordinatlar E7 tam sayılarıysa yalnızca bir kez 10.000.000’a bölün.

```ts
import { calculatePrayerEvents } from "@azanair/prayer-times";

const place = { latitude: 41.007107, longitude: 28.972182, timezone: "Europe/Istanbul" };
const events = calculatePrayerEvents({ ...place, date: "2027-03-15", method: "mwl" });
```

[Tarayıcıdaki hesaplayıcı](https://azanair.github.io/prayer-times/calculator.html?lang=tr) UTF-8 biçiminde, en fazla 5 MB ve 20.000 konum içeren yerel JSON dizilerini açar. Her satırda beş karakterli `id`, ekranda gösterilecek `city` ve yukarıdaki `place` alanları bulunur.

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
