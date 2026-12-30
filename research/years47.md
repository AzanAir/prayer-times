# Amman, Londra ve Moskova’da yıllar arası kontrol

Aynı tarih ve şehir için varsayılan hesabı yerel denemeyle karşılaştırdık. [Sonuç dosyasında](../site/calendar/review/years47.json) altı vaktin her biri için ±3 dakika içindeki kazanımlar ve kayıplar, ±1 dakika içindeki sonuçlar ve bozulan birebir eşleşmeler ayrı sayılıyor. Aynı takvim satırını başka kaynakta görmek bağımsız gözlem sayısını artırmıyor. Bu çalışma önceki kontrol satırlarını da içeriyor.

## Amman

[Ürdün Vakıflar Bakanlığının 2025 takvimi, s. 3](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3) 2001’de alınan kararı açıklıyor. Amman’da sabah ve doğuş için doğudaki Marka, diğer vakitler için batıdaki Süveylah kullanılıyor. Bu bilgi, denemedeki koordinatları veya doğuş için seçilen altı dakikayı tek başına doğrulamıyor.

| Güneş | Gün | Varsayılan ±3 | Yerel ±3 | Bozulan birebir |
|---|---:|---:|---:|---:|
| 2025, ocak–mart | 8 | 0 | 7 | 0 |
| 2026, 2–4 Ocak ve mayıs | 34 | 0 | 32 | 0 |

2025 için arama dizininde görülen 46, 56, 64, 116, 122, 130, 144 ve 180. PDF sayfalarındaki Amman satırlarını aldık. İki sunucu adresinden de tam PDF indirme süresi doldu. [3 Mart 2025](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=144) için dizindeki 06.05 ile denemedeki 06.55 arasında 50 dakika fark var. Görüntüyü doğrulayamadığımızdan değeri düzeltmedik. [2026 örneklemindeki](east46.md) 15–16 Mayıs farkları da sayımda. Daha geniş ve görsel olarak doğrulanmış bir takvim olmadan yerel denemeyi otomatikleştirmeyi önermiyoruz.

## MWL ve Londra

[East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times) 2026 ile [London Unified Prayer Timetable](https://londonsalahtimes.com/downloads/) 2027–32 tarihlerinde Southall posta kodundaki standart MWL hesabını M25 için hazırlanan yerel denemeyle karşılaştırdık. 2027’de iki yayındaki 365 satır aynı, her günü bir kez saydık. Yerel denemede 2.557 günün altı vakti de ±1 dakika içinde. 2026’da 114 ikindi birebir eşleşmesi değişti. [Modelin geliştirilmesinde kullanılan yıllar](../docs/regional-controls.md#london-inside-the-m25) ile yayımlanmış ileri yıl projeksiyonları bağımsız saha gözlemleri değildir.

[Southall’ın Ağustos 2027 sayfasını](https://www.darussalamcentre.org/prayer-times?month=8&year=2027) ayrıca kaydettik. 31 tarihin gün adları ve altı başlangıç saati sıralı, ancak 12 yatsı cemaat saatinde dakika alanı 59’u aşıyor. Cemaat saatleri hiçbir puana girmiyor. Başlangıçlar da şüpheli olduğu için bu ayı yalnızca uyuşmazlık kontrolü olarak veriyoruz.

| 31 gün, ±3 dakika | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| MWL | 2 | 0 | 25 | 6 | 0 | 2 |
| Londra denemesi | 0 | 0 | 6 | 6 | 0 | 0 |

24 eski eşleşme tolerans dışına çıkıyor. [Ocak 2027 kontrolünde](north46.md) de vakit sıralaması bozulmuştu. Londra’daki ortak takvime uyum, her caminin internet sayfasına ve dünya genelindeki MWL hesabına taşınamaz.

## Moskova

[Moskova Katedral Camisi 2020](https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020) ve [DUM RF 2021](https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf) Ramazan çizelgelerini, [2025 bölge takvimini](https://www.dummo.ru/files/praytime2025.pdf) ve [2026 aylık çizelgelerini](https://new.dumrf.ru/vremia-molitv) ayrı değerlendirdik.

| Dönem | Gün | Varsayılan imsak ±3 | Yerel imsak ±3 | Altı vakitte bozulan birebir |
|---|---:|---:|---:|---:|
| 2020 Ramazan | 30 | 10 | 30 | 2 |
| 2021 Ramazan | 30 | 14 | 30 | 3 |
| 2025 | 365 | 0 | 365 | 67 |
| 2026 | 365 | 0 | 365 | 57 |

Tarihe özgü deneme 4.740 vaktin tamamını ±1 dakika içinde tutuyor. Bunlar [mevcut kuralların seçildiği tarihler](../docs/regional-controls.md#moscow-calendar-trial). 2021 kuralı 2025–26 ilkbaharında 60 imsakta hiç eşleşmedi. Eski kuralın hangi tarihte bırakıldığı kesinleşmediğinden 2022–24 veya 2027 için yeni bir varsayım yapmadık.

## Tekrarlama

Özel arşiv kurulu olduğunda kütüphaneyi derleyip `node research/years47.mjs` çalıştırın. `node --test test/years47.test.mjs` kaynak takvimlerine ihtiyaç duymadan bütün tahminlerin özetlerini ve toplamları denetler.
