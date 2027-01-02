# Amman'da ocak ayı doğuşu ve yerel çizelge

[Ürdün Bakanlığının 2026 takviminde](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=8) 2–4 Ocak günlerinin Amman ve Zerka satırındaki الشروق sütununu tekrar okuduk. Üçü de ana arşivle aynı. [2025 takvimindeki](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3) aynı üç gün de aynı dakikaları veriyor. 4 Ocak 2026 için dizindeki iki alt satırda doğuş aynı. Birden çok değer bulunan tablolarda Amman'ın ilk satırını aldık.

[Timeanddate'in Amman için kırılmayı hesaba katan doğuşu](https://www.timeanddate.com/sun/jordan/amman?month=1&year=2026) bu üç günde bakanlık çizelgesinden sırasıyla 6, 7 ve 6 dakika geç. Bu astronomik karşılaştırmayı dinî takvim puanına katmadık.

| Karşılaştırma | Şehir noktası ±1 dk | Marka ±1 dk | Marka eksi 6 dk ±1 dk | Yerel deneme birebir |
|---|---:|---:|---:|---:|
| Bakanlık 2–4 Ocak 2026 | 0/3 | 0/3 | 3/3 | 1/3 |
| Bakanlık 2–4 Ocak 2025 | 0/3 | 0/3 | 3/3 | 1/3 |
| Bakanlık Ocak 2025 | 0/31 | 0/31 | 31/31 | 21/31 |
| Bakanlık Ocak 2026 | 0/30 | 0/30 | 27/30 | 19/30 |
| Astronomik doğuş Ocak 2026, aynı tarihler | 30/30 | 30/30 | 0/30 | 0/30 |

Her satırda ±3 dakikadaki sayılar ±1 dakikayla aynı. İlk iki satır ilgili ayların içinde. Önceki 13 gün tekrar sayılmadığında 48 yeni bakanlık kaydının 45'i yerel denemeyle uyuşuyor. [Önceki sonuçları](jordan57.md) değiştirmedik.

## Kaynak sınırları

Yayımlanmış PDF'lerin arama dizinini kullandık. Basılı sayfaları görsel olarak doğrulayamadık. 11 ve 20 Ocak 2025'te ilk satırdaki bölge adları bozuk görünüyor. Bu iki satırı ayrı tutarsak diğer 29 günün tamamında yerel deneme uyumlu. 2026'da salı gününe ait sayfanın dizininde 20 yerine 23 yazıyor. Cuma gününe ait ayrı 23 Ocak kaydı da var. Tarihi doğrulanamayan salı satırını iki karşılaştırmada da kullanmadık.

1, 18 ve 19 Ocak 2026'da dizinde aynı doğuş dakikası görünüyor. Doğuş 2025'teki karşılığından 27, 27 ve 26 dakika, astronomik saatten üç günde de 33 dakika erken. Bu üç satır ölçümde kaldı. Aynı tarihleri kontrol etmek için takvimden bağımsız bir ikinci resmî yayıma ulaşılamadı.

Ölçülen farkı yalnız konum seçimi açıklamıyor. Yerel denemeyi tüm Ürdün için varsayılan yapmak Amman'da astronomik karşılaştırmanın 30 eşleşmesini ve bunların içindeki 19 birebir eşleşmeyi kaybettirirdi. Altı dakikanın kurumca hangi tarihlerde ve hangi amaçla uygulandığı henüz doğrulanmadı.

[Özet](../site/calendar/review/jordan60.json) dizilerinde sırasıyla birebir, ±1, ±2 ve ±3 dakika sayıları var. Özel arşivle derlemeden sonra `node research/jordan60.mjs`, çevrimdışı kontrol için `node --test test/jordan60.test.mjs` çalıştırılabilir.
