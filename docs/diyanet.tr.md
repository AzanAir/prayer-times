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

Eksik veya tanınmayan ülke kodu hata verir. TR ile Türkiye saat diliminin birlikte kullanılmasına dikkat edin. Diğer kodlarda ülke ile noktanın coğrafi uyumunu uygulama doğrular. Desteklenen bölgeyi, mezhep kısıtını ve kutup tarihlerini [yöntem belgesinden](methods.tr.md) kontrol edin. [Asya bölgeleri](seasonal-model.tr.md) için ülke ve saat dilimi eşleşmesi gerekir. Çözümsüz bir günü önceki günün saatleriyle doldurmayın.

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

## Dünya genelinde deneysel hesaplama

Katalogdaki altı yerleşik kıtada aynı ülke kuralını denemek için
`diyanetProfile: "world"` seçeneğini kullanın. Varsayılan bölge kapsamı değişmez.

```ts
const capeTown = calculateDiyanetEstimate({
  date: "2027-12-22",
  latitude: -33.92584,
  longitude: 18.42322,
  timezone: "Africa/Johannesburg",
  countryCode: "ZA",
  diyanetProfile: "world",
});
```

`calculatePrayerEvents` veya katalog hesaplayıcısında ayrıca
`method: "diyanet-experimental"` verin. Ülke ve saat dilimi çifti katalogda
bulunmalıdır. Koordinatların bu bölgeye ait olduğunu uygulama doğrular.
Türkiye sınırları ve yuvarlaması ile kuzey modelinin katalog eşiği korunur.
Güney Yarımküre’de imsak için 18°, yatsı için 17° kullanılır. Gerekli güneş
olayları gerçekleşmezse `local_prayer_unresolved` hatası döner. Tarih
değiştirme çizgisi çevresinde öğleyi istenen yerel tarihe yerleştiren
UTC gününden itibaren dakika sayılır. Batı boylamında bu başlangıç önceki
UTC gününe düşüyorsa dünya profilinin 17° hesabı Güneş konumunu istenen
tarihte UTC 00.00’da, Güneş öğlesi yakınında alır. 2027 kataloğunda bu
değişiklik Nuku‘alofa ve Apia’yı etkiler. Saat dilimleri değişmez.
[Samoa’da atlanan gün](https://mcil.gov.ws/wp-content/uploads/2023/10/International-Date-Line-Act-2011.pdf#page=2)
için vakit üretilmez. [Tarih çizgisi kontrolü](regional-controls.md#date-line-check).

Tüm sonuçlar tahminidir. Genişletilmiş 2027 karşılaştırmasında 204 ülke
veya bölge kodundan 750 konum incelendi. Nuuk ve Inuvik’in eksik
takvimleriyle birlikte toplam 273.587 gün karşılaştırıldı. Bazı vakitlerde bir saati aşan farklar görüldü.
Resmî uyum gerektiğinde yayımlanmış takvimi kullanın.

### Kutup günleri için isteğe bağlı tahmin

`world` profilinde `polar: "nearest-latitude"` yalnızca gün çözülemediğinde
devreye girer. Aynı tarih, boylam, saat dilimi ve ülkenin yatsı açısıyla
ekvatora doğru birer derece ilerler. Altı güneş vakti sıralı olarak
hesaplanabilen ilk enlemi tüm gün için kullanır. Bu durumda her vakitte
`proxyLatitude` kullanılan enlemi gösterir. Normal günlerde bu alan yoktur.

Varsayılan davranış ve `polar: "unresolved"` çözümsüz günlerde hata verir.
Alternatif enlemdeki doğuş ve batış saatleri gerçek konumdaki gözlemi
temsil etmez. Günler arasında büyük sıçramalar olabilir. Bildirimlerde
bu ayrımı gösterin ve bitişik geceleri kontrol edin.

Kuzeyde 16° modelini kullanan yerlerde `diyanetProfile: "world", polar: "seasonal"`
seçimi, güneşin doğmadığı veya batmadığı günler içeren yıllarda deneysel
takdiri etkinleştirir. O yılın **herhangi bir gününü** etkileyebilir.
Enlem değişmez. `proxyLatitude` olmasa da doğuş ve batış saatleri takdirî
olabilir. İkindi oluşmazsa veya öğleyle aynı dakikaya denk gelirse vakit
sırasını korumak için öğleden bir dakika sonraya alınır. Bazı günlerde
`local_prayer_unresolved` hatası yine mümkündür. [Modelin sınırları](rules.tr.md#polar)

## Kutup geçişleri

Sonbahardaki 20 günlük sınır, astronomik imsağa dönüşte ani bir değişime
yol açabilir. Sveagruva’da 29 Ekim 2027 için tahmin 05:00, takvimdeki
imsak 05:21’di. Narvik’te 2027 boyunca en büyük fark dört dakikaydı.
Model iki şehirde de aynı kuralları uygular. Geçiş günleri için bildirim
planlamadan önce yayımlanmış yerel takvimi kontrol edin.

### Güney yazı denemesi

Güney yarımkürede 17° yatsı kullanan bir nokta için ülke koduyla birlikte `diyanetProfile: "world"`, `polar: "seasonal"` ve `diyanetSouthernTwilight: "last-dawn"` seçilir. Tam takvimler korunur. Hesap sonuç vermezse yerel doğuş, öğle, ikindi ve akşam korunarak iki alacakaranlık geçişi kendi anında hesaplanır. Eksik veya belirsiz geçişlerde takdir uygulanır. Yerel doğuş veya batış yoksa bu seçenek takvim üretmez.

Punta Arenas, Ushuaia ve Río Gallegos’ta 2025–28 döneminde 840 gün tamamlandı. Bunların 210’u 2027’de. Hassas deklinasyonla 107 yatsı geçişinin tamamı iki referansın da tam dakikaya yuvarlanmış saatine bir dakika içinde kaldı. Bu sonuç resmî takvim uyumunu göstermiyor. [12 yıllık kontrol](regional-controls.md#southern-summer). Yerel takvimi kontrol edin.

### Hareketli Güneş ile referans gecesi

`calculateDiyanetEstimate` çağrısında `diyanetProfile: "world"`, `polar: "seasonal"` ve `diyanetDawnTransition: "moving-sun"` seçilebilir. Bu deneme kuzeyde 48° dahil, 60° hariç aralıkta yaz takdirinin referans oranını değiştirebilir. Mevcut takvime, konum kimliğine ve kıble verisine ihtiyaç duymaz. Dört konumda yalnız 2027 takvimiyle karşılaştırıldı. [Kural ve sınırlar](regional-controls.md#moving-sun-reference-night).

`diyanetDawnTransition: "moving-sun-first"` · Bu deneyde hareketli Güneş referans oranını değiştirirse o yıl yalnız bu kural kullanılır. Oran değişmezse gece yarısı öncesi kuralı denenir. Önceki güne taşan imsakta tarih farkını koruyun. Gerçek −18° geçişi olmayabilir. [2027](regional-controls.md#moving-sun-first)

`diyanetDawnTransition: "autumn-dawn"` yalnızca `diyanet-experimental`, `diyanetProfile: "world"` ve `polar: "seasonal"` ile seçilebilir. `moving-sun-first` üzerine kuzeyde bazı sonbahar imsak geçişlerini uzatır. Varsayılan değişmedi. [2027 karşılaştırması](https://docs.azanair.com/research?lang=tr#autumnStudy)

Aynı koşullarda 0.7.0 sürümündeki `diyanetDawnTransition: "autumn-retain-close"`, yuvarlanmış UTC imsak tahminleri en fazla bir dakika farklıysa `moving-sun-first` sonucunu korur. Diğer günlerde `autumn-dawn` kullanır. 2027 incelemesinde ilk denemenin kaybettiği 22 birebir eşleşmeyi korur. Toplamda `autumn-dawn` seçeneğinden 15 daha az ±1 dakika eşleşmesi verir. ±3 dakika sayısı aynıdır. Varsayılan değişmedi.
