# Kafsa’da dört farkı konum değişikliği açıklıyor mu?

**Dört ayrı noktada bağımsız olarak aynı dört farkı bulduk.** [INM](https://www.meteo.tn/ar/heures-prieres) verisindeki dört takvim gününde ufuk çökmesi olmadan hem kurum noktasındaki kütüphane hesabı hem de [PyEphem](https://rhodesmill.org/pyephem/rise-set.html) şu sonuçları verdi. İşaret, hesaplanan saatten takvim saatini çıkarınca kalan dakikayı gösterir.

| INM tarihi | Vakit | Ufuk çökmesi olmadan | INM noktasında 314 m ile |
|---|---|---:|---:|
| [21 Haziran 2026](https://www.meteo.tn/horaire_gouvernorat/2026-06-21/365/638) | İmsak | +4 | 0 |
| 21 Haziran 2026 | Akşam | −4 | 0 |
| 21 Haziran 2026 | Yatsı | −4 | 0 |
| [21 Aralık 2026](https://www.meteo.tn/horaire_gouvernorat/2026-12-21/365/638) | Akşam | −4 | 0 |

## Bağımsız konum ve yükseklik deneyi

[Önceki 32 günün](gafsa48.md) her birinde imsak, güneş, akşam ve yatsı için toplam 128 karşılaştırma yaptık. Öğle ve ikindi ufuk deneyinin dışında. [Tunus Astronomi Derneği yıllığı](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154) ve [Dünya Bankası raporundaki 607450 numaralı istasyon](https://documents1.worldbank.org/curated/en/753771468311363122/pdf/761860FRENCH0B0C00TBN0P40Tunisia0FR.pdf#page=79) 314 m verirken boylamları bir yay dakikası farklı. İstasyon konumunu bağımsız bir duyarlılık kontrolü olarak kullandık. [Üç noktanın SRTM arazi verisini](https://api.opentopodata.org/v1/srtm30m?locations=34.421,8.787%7C34.425,8.78417%7C34.4166667,8.8) ayrıca sınadık.

| Nokta (K, D) | Çökme olmadan ±3 | 314 m birebir | 314 m ±1 | SRTM | SRTM birebir | SRTM ±1 |
|---|---:|---:|---:|---:|---:|---:|
| INM (34,421° / 8,787°) | 107 | 125 | 128 | 301 m | 119 | 128 |
| 26TG9 (34,425° / 8,78417°) | 107 | 124 | 128 | 295 m | 118 | 128 |
| Yıllık (34°25′ / 8°48′) | 106 | 120 | 128 | 294 m | 112 | 128 |
| İstasyon (34°25′ / 8°49′) | 108 | 110 | 128 | — | — | — |

PyEphem 4.2.1 ile basıncı sıfır aldık. Güneş merkezinin sabah ve akşam geçişleri için 18° veya 50 yay dakikasına acos(6371000 / (6371000 + h)) kadar çökme ekledik. h metre cinsindendir. UTC+1’e çevirdik, en yakın dakikaya yuvarladık ve akşam için iki dakika ekledik. Kütüphane ve PyEphem bazı dakikalarda farklı yuvarladığından tabloda yalnızca PyEphem sonuçları var.

314 m yerine SRTM verisini kullanmak kurum noktasında yedi, katalog noktasında sekiz birebir eşleşmeyi kaybettirdi. Her iki noktada da başka tarihlerde kazanımlar olduğu için net kayıp altışar eşleşme. [SRTM](https://www.opentopodata.org/datasets/srtm/) bir arazi modelidir. Görünen doğu ve batı ufuklarını veya INM’nin benimsediği yüksekliği tek başına belirleyemez.

**Karar** — 26TG9 koordinatlarını ve mevcut Kafsa yerel hesabını koruyoruz. Dört farkı açıklamak için şehir konumunu kaydırmaya gerek yok. Ana karşılaştırmada standart koordinat hesabının dört farkı görünür kalmalı. 29 Şubat 2028 için INM sorgusu zaman aşımına uğradı. Bu çalışma 2025–2027 arşivini yeniden sınar, yeni yılı doğrulamaz.
