# Diyanet 2027 · Her şehir ve her vakit için yıllık eşik

[Ana karşılaştırma](../site/calendar/review/goal-matrix.csv) Türkiye ile Almanya’daki 49 konumun birleşik sayımını kullanıyor. [Geniş arşivi](../site/calendar/review/world62.json) ayrıca taradık. Almanya dışı sayım 10 Türkiye konumunu içeriyor. Ana karşılaştırmayla toplam alınmamalı.

Bir şehirde bir vaktin 365 gün boyunca en az 362 defa ±1 dakika içinde olması gerekiyor. Aşağıdaki sayılar %99’un **altında kalan** yıllık şehir-vakit çiftleridir. Örneğin ilk satırda 14, dört Asya şehrinde kalan vakit çiftlerinin sayısıdır.

| Bölge | Tam yıllık çift | Basılı saat | Doğrulanmış saat | Doğrulanmış saat ve hareketli Güneş önceliği |
|---|---:|---:|---:|---:|
| Asya | 1.464 | 81 | 23 | 14 |
| Okyanusya | 168 | 6 | 0 | 0 |
| Avrupa, Almanya hariç | 1.680 | 42 | 42 | 42 |
| Afrika | 354 | 12 | 12 | 12 |
| Kuzey Amerika | 454 | 13 | 1 | 1 |
| Güney Amerika | 144 | 0 | 0 | 0 |
| Almanya hariç tüm konumlar | 4.264 | 154 | 78 | 69 |
| Dünya | 4.498 | 156 | 80 | 71 |

Kuzey Amerika’da Inuvik’in 106 ve Nuuk’un 57 akşam vakti yayımlanmamış. Bu iki yıllık akşam serisini hedefe dahil etmedik. [Aynı satırlardaki 815 okunabilen vakti](../site/calendar/review/polar-cells.json) sayınca iki şehirde toplam 10 tam yıllık seri elde ediliyor. Inuvik imsağı 347/365 ile eşiğin altında. Yalnız altı sütunu da tam şehirleri alan bir tarama bu farkı kaçırıyor.

## Asya ve Okyanusya

- Hareketli Güneş önceliğiyle 244 Asya konumunda her vaktin birleşik uyumu %99’u geçiyor. [Karazhar ve Amangeldy’de](../site/calendar/review/longitude-window.json) yatsı 361/365. Her ikisi de tek eşleşmeyle eşiği kaçırıyor.
- [Pingxiang’da](../site/calendar/review/pingxiang-map.json) altı vakit de eşiğin altında. Birkaç dakikalık ortak fark, saat dilimi düzeltmesi olarak işlenmedi.
- [Govi Altay’da](../site/calendar/review/altai-reference.json) altı vakit 365 günün tamamında aynı yönde 59–61 dakika farklı. Bu imzayı doğrulanmış saatlere geçildikten sonra başka hiçbir tam satırda görmedik. Yerel sivil saat kararı kesinleşmediğinden bu günleri puanda tuttuk.
- Okyanusya’da Mandorah’ın 183 günlük [referans saati farkı](../site/calendar/review/verified-clocks.json) giderilince 28 konumun her birinde altı vaktin tümü ±1 dakika içinde kaldı.

## Kapsam ve yeniden üretim

İndirme yapmadan 750 arşiv kaydındaki 273.587 tam satırı kullandık. [Yenilenen takvimler](../site/calendar/review/annual-clock-refresh.json), [Əsgəran ilçe eşleştirmesi](../site/calendar/review/district-coverage.json) ve Kirovsk’un Leningrad karşılaştırma noktası tüm seçeneklerde sabit. Kayıt kimlikleri değişmedi. İkinci sütun grubu 13 konumdaki 4.253 gün için belgelenen saat farklarını yalnızca basılı referansa uygular. Son grup aynı karşılaştırmaya `moving-sun-first` seçeneğini ekler. Karşılaştırma yerel saat kadranına göre yapılır, ertesi güne sarkan vakitlerde tarih doğruluğunu ölçmez.

JSON içindeki `groups` tam satırlara, `extended` iki kutup şehrinin okunabilen sütunlarına, `completePairs` ise yıllık tam vakit serilerine aittir. Gruplar ülke ve kıta kodlarını ayrı değerlendirir. Örneğin Afganistan’ın AF ülke kodu Afrika kıtasına eklenmez.

```sh
node research/world62.mjs
node --test test/world62.test.mjs
```

## Aynı örneklemde ±1, ±2 ve ±3 dakika

Üstteki tablo yalnızca [±1 dakika](../site/calendar/review/world62.json) içindir. [±2 dakika](../site/calendar/review/world62-2.json) ve [±3 dakika](../site/calendar/review/world62-3.json) taramalarında aynı şehirler, günler, doğrulanmış saat dönemleri ve kütüphane seçenekleri kullanıldı. Tüm toleranslarda %99 için gereken eşleşme sayısı 365 günde 362. Aşağıda her hücrede solda doğrulanmış saatle mevcut dünya hesabının, sağda aynı saatlerle hareketli Güneş önceliğinin **eşiğe ulaşamadığı** tam yıllık çiftlerin sayısı var.

| Bölge | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|
| Asya | 23 / 14 | 15 / 6 | 14 / 6 |
| Okyanusya | 0 / 0 | 0 / 0 | 0 / 0 |
| Avrupa, Almanya hariç | 42 / 42 | 17 / 17 | 11 / 11 |
| Afrika | 12 / 12 | 6 / 6 | 6 / 6 |
| Kuzey Amerika | 1 / 1 | 1 / 1 | 1 / 1 |
| Güney Amerika | 0 / 0 | 0 / 0 | 0 / 0 |
| Almanya hariç tüm konumlar | 78 / 69 | 39 / 30 | 32 / 24 |
| Dünya | 80 / 71 | 41 / 32 | 34 / 26 |

±3 dakikada hareketli Güneş önceliği seçilirse Asya’da yalnız Govi Altay’ın altı vakti kalıyor. Inuvik imsağı ±2 dakikada 354/365, ±3 dakikada 360/365. Toleransı genişletmek eksik akşam serilerine yeni gözlem getirmiyor. Saat dilimi tanısı üç taramada da aynı 59–61 dakikalık pencereyi kullanıyor.
