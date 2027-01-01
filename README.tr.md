# @azanair/prayer-times

[English](README.md) · **Türkçe**

[![npm](https://img.shields.io/npm/v/@azanair/prayer-times)](https://www.npmjs.com/package/@azanair/prayer-times)
[![Testler](https://github.com/AzanAir/prayer-times/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/AzanAir/prayer-times/actions/workflows/test.yml)
[![Kod lisansı](https://img.shields.io/badge/Kod-MIT-176b61)](LICENSE)

Bir günün namaz vakitlerini tarih, koordinat ve saat dilimiyle hesaplayın. 21 yöntem arasından seçim yapın. Hesaplama Node.js, tarayıcı ve Workers üzerinde çevrimdışı çalışır.

[Hesaplayıcıyı aç](https://docs.azanair.com/calculator?lang=tr) · [Yöntemleri karşılaştır](https://docs.azanair.com/compare?lang=tr) · [Hesaplama rehberi](https://docs.azanair.com/guide?lang=tr)

## Kurulum

```sh
npm install @azanair/prayer-times
```

Node.js 22.12 veya üzerini kullanın. ESM paketi TypeScript türlerini içerir. Çalışırken ek paket gerektirmez.

**0.6.0 sürümüne geçiş** — Doha, Gafsa ve Kota Bharu için kimlikle hesaplanan vakitleri ve Moonsighting önbelleğini yenileyin. Nokta hesabını korumak için `catalogProfile: "standard"` seçin. [Değişiklikler](CHANGELOG.md)

**0.5.0 sürümüne geçiş** — Cezayir, Tunus, Dubai, Fas, JAKIM ve Kemenag için kayıtlı vakitleri yeniden hesaplayın. Bildirimleri ve yerel takvimi kontrol edin. [Değişiklikler](CHANGELOG.md) ve [yöntem bazında araştırma](https://docs.azanair.com/research?lang=tr) sayfalarında farkları ve deneysel seçenekleri inceleyebilirsiniz.

**0.4.0 öncesinden geçiş** — Deneysel `seasonal-horizon` seçeneği kaldırıldı. Günlük model için `diyanetProfile: "world"` ve `polar: "seasonal"` seçin. Bildirimleri planlamadan önce yeni vakitleri kontrol edin. Mevcut seasonal sonuçları değişmedi. [Kutup takdiri ve sınırları](docs/diyanet.tr.md)

## Londra’da bir gün

1 Haziran 2026 için Dünya İslam Birliği (MWL) yöntemini ve Hanefî ikindi kuralını kullanalım.

```ts
import {
  calculatePrayerTimes,
} from "@azanair/prayer-times";

const day = calculatePrayerTimes({
  date: "2026-06-01",
  latitude: 51.5074,
  longitude: -0.1278,
  timezone: "Europe/London",
  method: "mwl",
  madhab: "hanafi",
});

console.log(day.asr); // "18:31"
```

| Vakit | Yerel saat |
| --- | --- |
| İmsak hatırlatması | 02:21 |
| Sabah | 02:31 |
| Güneş | 04:49 |
| Öğle | 12:58 |
| İkindi | 18:31 |
| Akşam | 21:08 |
| Yatsı | 23:19 |

**Sabah vakti için `fajr` alanını kullanın.** 21 standart yöntemde `imsak`, sabah vaktinden 10 dakika önceki hatırlatmadır.

## Hangi işlevi kullanmalıyım?

- **Günlük vakitler** — `calculatePrayerTimes` yerel saatleri `HH:mm` biçiminde verir. Bir vakit gün sınırını aşarsa hata verir.
- **Bildirimler** — `calculatePrayerEvents` ile saatin yanında gün farkını ve UTC dakikasını alın. Gece yarısını aşan vakitlerde komşu günleri kontrol edin.
- **Hesabı inceleme** — `explainPrayerEvents` açıları, düzeltmeleri ve yuvarlamayı gösterir.
- **Deneysel Diyanet hesabı** — `calculateDiyanetEstimate` tahmin üretir. Resmî vakitler için [Diyanet takvimine](https://namazvakitleri.diyanet.gov.tr/) başvurun.

## Ayrıntılar

- [API, Ramazan, kutup bölgeleri ve hata durumları](docs/api.tr.md)
- [Diyanet kullanım kılavuzu](docs/diyanet.tr.md) ve [kural kaynakları](docs/rules.tr.md)
- [21 yöntemin ayarları](docs/methods.tr.md) ve [konum kataloğuyla hesaplama](docs/catalog.tr.md)
- [Diyanet takvimiyle karşılaştırma](https://docs.azanair.com/accuracy?lang=tr) ve [araştırma rehberi](https://github.com/AzanAir/prayer-times/blob/main/research/README.tr.md)

Kod [MIT](LICENSE) lisanslıdır. [Hesaplama motorunun kaynakları ve lisansları](THIRD_PARTY_NOTICES.md).

## Projeye katkı

[Sürümler](https://github.com/AzanAir/prayer-times/releases) · [Değişiklikler](CHANGELOG.md) · [Katkı rehberi](CONTRIBUTING.md) · [Güvenlik](SECURITY.md)
