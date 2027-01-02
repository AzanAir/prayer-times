# Prayer Times API ve örnekler

[Başlangıç](../README.tr.md) · [English](api.md) · [Yöntemler](methods.tr.md) · [Diyanet](diyanet.tr.md)

## Hangi bilgileri vermeliyim?

- `date` için konumun yerel takvim gününü `YYYY-MM-DD` biçiminde verin. Tarihi UTC’ye dönüştürmeyin.
- `latitude` ve `longitude` ondalık derecedir. Kuzey ve doğu pozitiftir.
- `timezone` için çalışma ortamındaki Intl verisinin desteklediği bir IANA adı kullanın. Kendi kurallarınızı uygulamak için Unix dakikası alıp UTC’nin doğusundaki dakika farkını tam sayı olarak döndüren bir işlev de verebilirsiniz. İşlev komşu UTC günleri için de çağrılabilir.
  Küba için eski sistemlerin uyguladığı iptal edilmiş Kasım 2026 saat değişimi 14 Mart 2027 tarihine kadar düzeltilir. Özel saat farkı işlevleri aynen kullanılır. [IANA 2026f](https://www.iana.org/time-zones/releases/2026f)
  Kütüphane ayrıca eski Intl verilerinde Winnipeg, Edmonton, Inuvik, Vancouver, Kazablanka ve El Aaiun için 2026 saat değişikliklerini uygular. Güncel sistemlerde ortamın kendi kuralları geçerlidir. [IANA](https://www.iana.org/time-zones/releases)
- `method` bir [yöntem kodu](methods.tr.md) veya büyük harfli karşılığıdır. `methods` kodları listeler. `isMethod` standart yazımı doğrular.
- `madhab` varsayılan olarak `standard` değerini alır. Hanefî ikindi hesabı için `hanafi` seçin.

`calculatePrayerTimes` yedi yerel saati 24 saatlik `HH:mm` biçiminde verir. 21 standart yöntemde `imsak` sabah vaktinden 10 dakika önceki hatırlatmadır. Sabah vakti için `fajr` kullanın.

Geçersiz girişlerde veya hesaplanamayan vakitlerde `RangeError` oluşur. Vakit yerel günün dışına çıkarsa `local_prayer_outside_day` hatasını ele alın. Bu durum özellikle yüksek enlemlerde görülür.

## Yuvarlama sonrası denetim

Kütüphane düzeltmeleri ve yuvarlamayı uyguladıktan sonra altı vaktin UTC dakikalarını kontrol eder. İki vakit aynı dakikaya düşerse seçili kutup kuralına göre sıradaki enlemi veya günü dener. Alternatif vakitlerde `estimated` doğru olur. `polar: "unresolved"` alternatif aramayı kapatır. Geçerli sıra bulunamazsa `local_prayer_unresolved`, öğle başka bir yerel güne düşerse `local_prayer_outside_day` hatası döner. İmsak hatırlatması bu altı vaktin dışındadır.

Bildirimler için `calculateCheckedOvernightEvents(options, previousRamadanNight)` kullanın. Önceki ve bugünkü çizelgeler ile aralarındaki gece kontrol edilir. Önceki yatsı sabahla aynı dakikaya veya daha geç bir saate denk gelirse `local_prayer_night_collision` hatası oluşur. Yalnızca hatırlatma çakışırsa `imsakAtFajr` doğru olur ve tek bildirim yeterlidir.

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

Bu örnek akşam tarihini kullanır. [Basılı takvimdeki Ramazan satırları](methods.tr.md#ramazan) bir gün farklı olabilir.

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

[2027 karşılaştırmasında](https://docs.azanair.com/accuracy?lang=tr) 750 konumu `diyanetProfile: "world"` ve `polar: "seasonal"` ile inceledik. Saatleri düzeltmeden 1.641.522 vaktin 1.483.215’i birebir eşleşti, 1.599.745’i bir dakika içinde kaldı. Eksik 163 günü dışarıda bıraktık. [Kutup geçişi örnekleri](diyanet.tr.md#kutup-geçişleri)

[Önceki 2027 araştırmasında](https://github.com/AzanAir/prayer-times/blob/main/research/annual-2027.md) Winnipeg kış saatlerini UTC−5’e uyarladıktan sonra 78 şehirde 170.820 vaktin 161.239’u tam eşleşti. Tümü bir dakika içinde kaldı. Bazı konumlar takvimlerden tahmin edildi. Raporda ham sonuçlar da bulunur.

[37 şehirlik önceki çalışmada](https://github.com/AzanAir/prayer-times/blob/main/research/seasonal-validation.md) eklenen sekiz şehirde katalog noktalarını değiştirmeden 17.520 vaktin 17.130’unda fark en fazla bir dakika oldu. Kış verisine göre konum ayarlama deneyi kütüphanede uygulanmaz.

### −18° geçişini kontrol etme

Deneysel dünya profilinde `polar: "seasonal"` ile `diyanetDawnTransition: "moving-sun"` seçildiğinde imsak ve yatsı takdiri için [referans gecesi deneyi](regional-controls.md#moving-sun-reference-night) çalışır. Geçiş seçeneklerinden yalnızca birini seçin. Varsayılan hesap değişmez.

`diyanetDawnTransition: "moving-sun-first"` · Bu deneyde hareketli Güneş referans oranını değiştirirse o yıl yalnız bu kural kullanılır. Oran değişmezse gece yarısı öncesi kuralı denenir. Önceki güne taşan imsakta tarih farkını koruyun. Gerçek −18° geçişi olmayabilir. [2027](regional-controls.md#moving-sun-first)

`diyanetDawnTransition: "autumn-dawn"` yalnızca `diyanet-experimental`, `diyanetProfile: "world"` ve `polar: "seasonal"` ile seçilebilir. `moving-sun-first` üzerine kuzeyde bazı sonbahar imsak geçişlerini uzatır. Varsayılan değişmedi. [2027 karşılaştırması](https://docs.azanair.com/research?lang=tr#autumnStudy)

Aynı koşullarda 0.7.0 sürümündeki `diyanetDawnTransition: "autumn-retain-close"`, yuvarlanmış UTC imsak tahminleri en fazla bir dakika farklıysa `moving-sun-first` sonucunu korur. Diğer günlerde `autumn-dawn` kullanır. 2027 incelemesinde ilk denemenin kaybettiği 22 birebir eşleşmeyi korur. Toplamda `autumn-dawn` seçeneğinden 15 daha az ±1 dakika eşleşmesi verir. ±3 dakika sayısı aynıdır. Varsayılan değişmedi.

Akşam kontrolü için aynı world ve seasonal ayarlarıyla `inspectDiyanetIsha(options)` çağrılır. Sonuçta değişmeyen yatsı tahmini ve Güneş merkezinin bölgeye göre 16° veya 17° aşağıya indiği saat bulunur. `angle` seçilen açıyı verir. Yerel saati gösterirken giriş tarihine `solar.dayOffset` ekleyin. Gece yarısından sonraki geçiş ertesi güne aittir. Geçiş yoksa veya belirsizse `solar` null döner. İki kontrol de önceki günlerin takvimine ihtiyaç duymaz.

`inspectDiyanetDawn` için world ve seasonal gerekir. Gece yarısı öncesi denemesi isteğe bağlıdır. `estimate` değişmeyen imsak vaktidir. `depth` yerel güneş gece yarısı civarında Güneş’in ufkun altına en fazla kaç derece indiğini gösterir. `status` değeri `"crossing"` ise `solar` ayrı hesaplanan geçişi, UTC dakikasını ve tarih farkını verir. `"absent"` veya `"uncertain"` durumunda `solar` boş döner. Model teğet geçişe bir yay dakikası veya daha yakınsa ve arama aralığı tamamen 2025–36 içindeyse DE421 deklinasyonuyla yeniden hesaplar. İkinci hesapta bir yay saniyesi veya daha yakınsa saat vermez. Kapsam dışındaki tarihlerde bir yay dakikası sınırı korunur. Aşağıdaki iki saat de 14 Temmuz’a aittir.

```ts
import { inspectDiyanetDawn } from "@azanair/prayer-times";

const result = inspectDiyanetDawn({
  date: "2027-07-15", latitude: 50.24413, longitude: 127.49016,
  countryCode: "CN", timezone: "Asia/Shanghai",
  diyanetProfile: "world", polar: "seasonal",
  diyanetDawnTransition: "pre-midnight"
});
console.log(result.estimate.time, result.solar?.time, result.solar?.dayOffset);
// 23:58 23:55 -1
```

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

Başka bir projede `npm install /path/to/azanair-prayer-times-0.7.0.tgz` çalıştırın veya [yayımlanmış arşivleri inceleyin](https://github.com/AzanAir/prayer-times/releases).
