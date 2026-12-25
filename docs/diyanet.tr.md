# Deneysel Diyanet hesabı kullanım kılavuzu

[Hangi kural hangi kaynağa dayanıyor?](rules.tr.md)

[English](diyanet.md) · [Yöntem ayrıntıları](methods.tr.md)

Bu işlev bir yerel tarih, bir koordinat çifti, bir IANA saat dilimi ve bir ülke koduyla çevrimdışı tahmin üretir. Resmî takvim gerektiğinde [Diyanet’in yayımladığı vakitleri](https://namazvakitleri.diyanet.gov.tr/) kullanın. AzanAir sunucusundaki resmî Diyanet akışı ayrıdır.

## İlk hesap

Paketi yerel projenize bağladıktan sonra JavaScript veya TypeScript ile kullanabilirsiniz.

```ts
import { calculateDiyanetEstimate } from "@azanair/prayer-times";

const day = calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 40.43489,
  longitude: -3.678245,
  timezone: "Europe/Madrid",
  countryCode: "ES",
});
console.log(day.isha.time, day.isha.dayOffset); // 23:44 0
```

- Tarih konumun yerel takvim günüdür. UTC tarihinden otomatik kesmek gece yarısı yakınında yanlış günü seçebilir.
- Enlem ve boylam ondalık derecedir. Güney ve batı negatiftir.
- Saat dilimi yaz saati geçişlerini belirler. Sabit saat farkı yerine IANA bölgesini verin.
- Ülke kodu konuma aittir. Telefon dili, SIM kart veya kullanıcının vatandaşlığı bu seçimi belirlemez.

## Ülke kodu nasıl sağlanır?

**Katalogdan seçim.** Yerel hesaplayıcı, AzanAir katalog kaydının ülke grubunu okuyup alanı doldurur. Tek şehir içeren bir dosyada bile sınıflandırma tam katalogdan gelir. Kendi uygulamanızda şehir seçimi sırasında iki harfli kodu saklayıp hesaplamaya aktarın.

**GPS.** Koordinattan ülke çıkarmak için ülke sınırlarını içeren bir harita ve noktanın hangi alan içinde olduğunu belirleyen bir sorgu gerekir. Cihazda güvenilir adres bilgisi varsa oradaki ülke kodunu kullanabilirsiniz. Kütüphane uzak sunucuya koordinat göndermez. Sınır yakınında en yakın şehrin ülkesini varsaymayın.

**Ülke bilinmiyorsa.** Yeni işlev kod olmadan hata verir. Kodu doğrulayamıyorsanız eski davranışı açıkça seçebilirsiniz.

```ts
import { calculatePrayerEvents } from "@azanair/prayer-times";

const legacy = calculatePrayerEvents({
  date: "2027-06-21",
  latitude: 40.43489,
  longitude: -3.678245,
  timezone: "Europe/Madrid",
  method: "diyanet-experimental",
});
console.log(legacy.isha.time); // 23:36
```

Eski işleve de `countryCode` verebilirsiniz. Yukarıdaki iki örnekte yalnızca ülke bilgisinin sağlanması Madrid'in yatsısını sekiz dakika değiştirir.

## Hesap seçimi

| Girdi | Davranış |
|---|---|
| TR ve Europe/Istanbul | Türkiye için 18° imsak, 17° yatsı ve saniye yuvarlaması korunur |
| Ülke grubunun katalogdaki en kuzey noktası 45° altında | 17° yatsı, örneğin ES ve PT |
| Aynı değer 45° veya üstünde | 16° yatsı ve mevcut mevsimsel hesap, örneğin IT, DE ve CA |
| Eski işlevde ülke kodu yok | Türkiye dışında önceki kuzey modeli korunur |

45° tek bir şehrin enlemine uygulanmaz. Ülke grubu ölçütü arşivlerden çıkarılmış deneysel bir varsayımdır. Diyanet’in resmî algoritması doğrulanmadı. Yaz geçişi ayrı bir konudur. 16° kuzey modelinde yıllık en düşük gece derinliği 22,18° veya altındaysa tam mevsimsel geçiş uygulanır. Bu değer yatsı açısı değildir.

Türkiye dışında doğrulanmış bir yöntem varsa isteğe bağlı `diyanetProfile` otomatik seçimden önceliklidir. `solar-16` ve `solar-17` fiziksel açıları, `seasonal-16` tam mevsimsel geçişi kullanır. Her iki güneş açısının oluşmadığı yüksek enlemlerde doğrudan hesap hata verebilir.

## Sonuçlar ve bildirimler

Altı vakit sırasıyla `fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib`, `isha` alanlarındadır. Bu yöntemde `imsak` ile `fajr` aynı andır. İki bildirim kurmayın.

- `time` yerel saattir. `dayOffset` sıfırsa aynı gün, 1 ise ertesi gündür.
- `utcMinute` Unix başlangıcından itibaren dakikadır. Zamanlamak için `new Date(day.isha.utcMinute * 60000)` kullanın.
- `estimated` deneysel sonuçlar için doğrudur. Arka arkaya iki günün yatsı ve imsak sırasını UTC üzerinden kontrol edin.

## Sorun giderme

Eksik veya tanınmayan ülke kodu hata verir. TR ile Türkiye saat diliminin birlikte kullanılmasına dikkat edin. Diğer kodlarda ülke ile noktanın coğrafi uyumunu uygulama doğrular. Desteklenen bölgeyi, mezhep kısıtını ve kutup tarihlerini [yöntem belgesinden](methods.tr.md) kontrol edin. Ülke kodu mevcut coğrafi kapsamı genişletmez. Çözümsüz bir günü önceki günün saatleriyle doldurmayın.

## AzanAir kataloğuyla tek çağrı

Aşağıdaki örnekte iki dosya da yerel katalogdan gelir. Dizini bir kez oluşturun. Şehir seçildiğinde koordinat, ülke kodu ve IANA saat dilimini tekrar girmeniz gerekmez.

```js
import { createCatalogCalculator } from "@azanair/prayer-times";
import locations from "./locations.json" with { type: "json" };
import { createCountryLookup } from "./country.mjs";

const countryAt = createCountryLookup(locations);
const calculate = createCatalogCalculator(locations, countryAt);
const options = { date: "2027-06-21", method: "diyanet-experimental" };
const day = calculate("STK4J", options); // Madrid
console.log(day.isha.time); // 23:44
```

Sadece kimlik kullanıyorsanız `createCatalogCalculator(locations)` yeterli.
Koordinattan hesaplamak için kimlik yerine `{ latitude, longitude, timezone }`
verebilirsiniz. Noktanın kendi ülke kodu varsa öncelik onundur. Aksi halde
Diyanet hesabı için yerel arama çalışır. Katalog yalnızca birebir koordinatları
çözer. Diğer noktalar için `createCountryLookup(locations, boundaries)` ile kendi GeoJSON verinizi sağlayın.
Ülke kodu belirlenemezse hesaplama hata verir. IANA saat dilimini ayrıca belirtin.
