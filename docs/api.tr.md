# Prayer Times API ve örnekler

[Başlangıç](../README.tr.md) · [English](api.md) · [Yöntemler](methods.tr.md) · [Diyanet](diyanet.tr.md)

## Hangi bilgileri vermeliyim?

- `date` için konumun yerel takvim gününü `YYYY-MM-DD` biçiminde verin. Tarihi UTC’ye dönüştürmeyin.
- `latitude` ve `longitude` ondalık derecedir. Kuzey ve doğu pozitiftir.
- `timezone` için çalışma ortamındaki Intl verisinin desteklediği bir IANA adı kullanın. Kendi kurallarınızı uygulamak için Unix dakikası alıp UTC’nin doğusundaki dakika farkını tam sayı olarak döndüren bir işlev de verebilirsiniz. İşlev komşu UTC günleri için de çağrılabilir.
- `method` bir [yöntem kodu](methods.tr.md) veya büyük harfli karşılığıdır. `methods` kodları listeler. `isMethod` standart yazımı doğrular.
- `madhab` varsayılan olarak `standard` değerini alır. Hanefî ikindi hesabı için `hanafi` seçin.

`calculatePrayerTimes` yedi yerel saati 24 saatlik `HH:mm` biçiminde verir. 21 standart yöntemde `imsak` sabah vaktinden 10 dakika önceki hatırlatmadır. Sabah vakti için `fajr` kullanın.

Geçersiz girişlerde veya hesaplanamayan vakitlerde `RangeError` oluşur. Vakit yerel günün dışına çıkarsa `local_prayer_outside_day` hatasını ele alın. Bu durum özellikle yüksek enlemlerde görülür.

## Ramazan ve gece yarısını aşan vakitler

Aşağıdaki tarihler örnektir. Yerel takvim kesinleştiğinde ilgili akşamları uygulamanız belirlemelidir.

```ts
import { calculatePrayerEvents, isRamadanNight } from "@azanair/prayer-times";

const date = "2027-02-07";
const events = calculatePrayerEvents({
  date, latitude: 21.4225, longitude: 39.8262, timezone: "Asia/Riyadh",
  method: "umm-al-qura",
  // Örnek tarihler. Yerel takvim kesinleştiğinde güncelleyin.
  ramadanNight: isRamadanNight(date, { firstEvening: "2027-02-07", eidEve: "2027-03-08" }),
});
console.log(events.isha.time, events.isha.dayOffset, events.isha.utcMinute);
```

`calculatePrayerEvents` gün farkını korur. `calculateOvernightEvents` normal hesap başarısız olduğunda gerçek gün batımını geri kazanmayı dener. Bildirim kurmadan önce ardışık günleri ve [yüksek enlem kurallarını](methods.tr.md) kontrol edin.

## Deneysel Diyanet hesabı

[Ülke kodu ve kullanım](diyanet.tr.md) · [Kural kaynakları](rules.tr.md)

```ts
import { calculateDiyanetEstimate } from "@azanair/prayer-times";

const day = calculateDiyanetEstimate({
  date: "2027-06-21",
  latitude: 52.524932,
  longitude: 13.407032,
  timezone: "Europe/Berlin",
  countryCode: "DE",
});
console.log(day.isha.time, day.isha.estimated); // 22:52 true
```

Türkiye profili Meeus hesabını kullanır ve önce saniyeye yuvarlar. Kuzey modeli son astronomik fecri, doğrusal geçişi ve asgari gece ve gündüz sürelerini kullanır. `turkey-experimental` adı da geçerlidir. Resmî vakitler için Diyanet takvimine başvurun.

[2027 araştırmasında](https://github.com/AzanAir/prayer-times/blob/main/research/annual-2027.md) Winnipeg kış saatlerini UTC−5’e uyarladıktan sonra 78 şehirde 170.820 vaktin 161.239’u tam eşleşti. Tümü bir dakika içinde kaldı. Bazı konumlar takvimlerden tahmin edildi. Raporda ham sonuçlar da bulunur.

[37 şehirlik önceki çalışmada](https://github.com/AzanAir/prayer-times/blob/main/research/seasonal-validation.md) eklenen sekiz şehirde katalog noktalarını değiştirmeden 17.520 vaktin 17.130’unda fark en fazla bir dakika oldu. Kış verisine göre konum ayarlama deneyi kütüphanede uygulanmaz.

## Bir vakit nasıl hesaplandı?

```ts
import { explainPrayerEvents } from "@azanair/prayer-times";

const { events, details } = explainPrayerEvents({
  date: "2027-03-15", latitude: 41.007107, longitude: 28.972182,
  timezone: "Europe/Istanbul", method: "mwl"
});
console.log(events.fajr.time, details.fajr.solarDepressionDegrees); // 05:45 18
```

`explainPrayerEvents` 21 standart yöntemi destekler. Temel an, varsa alacakaranlık sınırını, kutup düzeltmesini veya sabit süreyi içerir. Yöntemin dakika düzeltmesi ve yuvarlama daha sonra uygulanır.

```js
baseUtcMs + adjustmentMinutes * 60000 + roundingMs
  === utcMinute * 60000
```

İmsak hatırlatması sabahın temel anından 10 dakika öncedir. `solarDepressionDegrees` değeri `null` ise açı kullanılmamıştır. Vakti göstermeden önce `polarSubstitution`, `twilightLimited` ve `estimated` değerlerini kontrol edin. Deneysel Diyanet ve gece kurtarma hesaplarında bu ayrıntılar bulunmaz.

## Veri ve doğrulama

Paket ilçe veritabanı içermez. [Konum verilerini programa aktarabilirsiniz](catalog.tr.md). Hesap motoru [Batoul Apps adhan-js PR 243](https://github.com/batoulapps/adhan-js/pull/243) çalışmasına dayanır. [AlAdhan](https://aladhan.com/calculation-methods) yöntem referansı ve [doğrulama](validation.tr.md) takvimleri için kullanıldı. Paket AlAdhan kodu veya takvim arşivi içermez ve API isteği yapmaz. [Lisanslar](../THIRD_PARTY_NOTICES.md).

## Kaynaktan kurulum

Node.js 24 ile depo kökünde çalıştırın.

```sh
npm ci
npm test
node examples/london.mjs
npm pack
```

Başka bir projede `npm install /path/to/azanair-prayer-times-0.2.0.tgz` çalıştırın veya [hazır arşivi indirin](https://github.com/AzanAir/prayer-times/releases/download/v0.2.0/azanair-prayer-times-0.2.0.tgz).
