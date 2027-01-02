# Govi Altay · yerel saat ve 2027 karşılaştırması

[26 Haziran 2017 tarihli GoGo haberi](https://mongolia.gogo.mn/r/806d6) ülke genelinde sandıklar kapanırken Hovd, Uvs ve Bayan Ölgii'de oylamanın saat farkı nedeniyle bir saat daha sürdüğünü bildiriyor. Aynı haberde Gobi Altay ve Zavhan ayrı iller olarak listelenmiş. Üç illi dağılımı destekleyen bu tarihsel gözlem, 2027 için Govi Altay'ın yerel saatini gösteren bir karar değil.

[2025 Moğolca havacılık eki, Tablo 1](https://ais.mn/files/aip/eAIP/2024-12-31/html/eSUP/ZM-eSUP-24-02-mn-MN.html) Gobi Altay ZMAT ve Zavhan ZMDN için UTC+7, doğuda ZMBU ve ZMCD için UTC+9 yazıyor. [2026 yayını](https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html) ZMAT için aynı değeri veriyor. İki yayın aynı kurumdan. Bu tablolar havaalanlarında UTC'den yerel saate dönüşümü tarif ediyor. İlin sivil saatini tek başına doğrulamıyor.

[27 Ekim 2026 tarihli IANA 2026f](https://www.iana.org/time-zones/releases) için [kaynak arşivini](https://data.iana.org/time-zones/releases/tzdata2026f.tar.gz) denetledik. Hem `zone.tab` hem `zone1970.tab` Hovd bölgesi için yalnız üç il sayıyor. [2024b'deki açıklama değişikliği](https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/) sürüyor. Seçilen bölgeyi IANA'nın il notları ve mevcut katalog belirliyor. Derlenen saat kuralları şehir sınırlarını kendi başlarına göstermez. 2017, 2025, 2026 ve 2027 yıllarının her birinde 8.760 UTC saatini taradık. Ulan Batur UTC+8, Hovd UTC+7 ve ikisinde de yıl içi değişim yok.

## Arşivdeki fark

Önceki 2027 arşivindeki AP9XQ için şehir noktası ve UTC anları sabit. İşaret, kütüphanenin UTC+8 saati eksi basılı vakit. Her ayda altı vaktin her biri aynı üç dakika değerinden birinde kaldı.

| Vakit | +59 dk | +60 dk | +61 dk |
|---|---:|---:|---:|
| İmsak | 17 | 331 | 17 |
| Güneş | 19 | 346 | 0 |
| Öğle | 15 | 350 | 0 |
| İkindi | 26 | 339 | 0 |
| Akşam | 19 | 346 | 0 |
| Yatsı | 21 | 326 | 18 |

[750 konumlu çalışmada](world62.md) olağan ve hareketli Güneş öncelikli hesap AP9XQ'da aynı 2.190 UTC dakikasını üretiyor. Basılı saatleri varsayımsal olarak UTC+7 yorumlamak her vakte 365 eşleşme ekler. ±3 dakikada Asya'nın 89.060 konum-gününde hareketli denemenin her bir vakti 88.695'ten 89.060'a çıkar. Aynı denemede dünya genelinde her vakit için payda 273.587 olarak kalır. Altı vakitteki toplam kazancın tamamı saat yorumundan gelir. Bu senaryo resmî kararı doğrulamadığı için ana ölçüme uygulanmadı. 2027 için karşılıklı yerel ve UTC zaman damgası bulunan güncel bir sivil kayda ihtiyaç sürüyor.

[Sonuçlar ve her toleranstaki etki](../site/calendar/review/altai63.json). Yerel arşivle IANA 2026f dosyasını `test-data/private/swarm/altai63/latest.tar.gz` yolunda tutarak `python3 research/altai63.py`, derlemeden sonra `node research/altai63.mjs`, çevrimdışı doğrulama için `node --test test/altai63.test.mjs` çalıştırılır.
