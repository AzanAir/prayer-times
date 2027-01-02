# Southall’daki tekrarlar ve ortak Londra takvimi

[Southall](https://www.darussalamcentre.org/prayer-times?month=10&year=2026), [MWL Londra ofisi](https://www.mwllo.org.uk/prayer-times-2/) ve [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times) için [önceki karşılaştırmanın](london51.md) kaynak dosyalarını yeniden okuduk. Altı başlangıç vaktini aynı sırayla karşılaştırdık. Önce Southall içinde aynı altı dakikayı veren günleri grupladık. Sonra aynı tarihli East London Mosque satırından farklı olan 15 günü inceledik. Bu günlerin tamamında MWL ofisi ile East London Mosque birebir uyuşuyor. İki yayının aynı çizelgeyi kullanması mümkün.

| 2026 Southall | Aynı altı vakti veren East London Mosque tarihi |
|---|---|
| 22, 23, 24, 26 ve 29 Mayıs | Yıl içinde yok. Beş günün cemaat saatleri dahil 11 alanı kendi aralarında aynı |
| 3 Haziran | 1 Haziran |
| 19 Eylül | 7 Eylül |
| 4 ve 5 Ekim | 3 Ekim |
| 10 ve 26 Ekim, 6, 13, 28 ve 29 Kasım | 7 Ekim |

15–16 ve 18–19 Haziran çiftlerinde de altı vakit tekrar ediyor. Bu çiftlerde East London Mosque aynı günlerde aynı saatleri veriyor. Dolayısıyla tekrar tek başına hata kanıtı sağlamıyor. Hiçbir tarihi taşımadık, düzeltmedik veya çıkarmadık.

[İkindi kontrolünde](asr60.md) tek gölge hesabı aralık ayında iki noktada da her gün bir dakika içinde kaldı. Yıl genelinde [ortak Londra takvimine](https://londonsalahtimes.com/technical/) geçiş Southall’da üç dakika içindeki ikindi sayısını 358’den 357’ye düşürüyor. [Hesaplayıcıdaki M25 denemesi](../site/calculator.html?lang=tr&londonTrial=1&date=2026-12-01) kullanıcı açıkça seçtiğinde çalışıyor. Genel MWL hesabı, kayıtlı nokta ve ikindi tercihi korunuyor.

Özel arşivle `node research/london60.mjs` önce dosya özetlerini, hesaplanan vakitleri ve 365 günlük istatistikleri önceki raporla karşılaştırır. [Tarih listesi](../site/calendar/review/london60.json) ham takvim saatlerini içermez. Aralık dosyasında yalnız altı başlangıç vakti bulunduğundan 11 alan karşılaştırması ocak–kasım ile sınırlı.

## 2027 formülünü önceki yıllara uygularsak

[Londra ortak takviminin teknik açıklamasındaki](https://londonsalahtimes.com/technical/) öğle anına dayalı güneş hesabını, 2027’deki iki dakikalık ilaveyi çıkartarak denedik. Her iki hesapta Charing Cross noktası, gölge seçimi ve İngiltere yaz saati aynı kaldı. [2025 Somers Town](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf) ve 2026 East London Mosque için her satır 365 günü kapsıyor.

| İkindi | Mevcut birebir | Öğle formülü birebir | Birebir kayıp / kazanç | ±1 dakika dışına çıkan |
|---|---:|---:|---:|---:|
| 2025 tek gölge | 204 | 202 | 42 / 40 | 0 |
| 2025 çift gölge | 165 | 160 | 51 / 46 | 3 |
| 2026 tek gölge | 216 | 195 | 61 / 40 | 0 |
| 2026 çift gölge | 146 | 150 | 50 / 54 | 7 |

Dört satırda da her iki formül ±3 dakika içinde kalıyor. Yeni formül 2026 çift gölgede dört ek birebir sonuç verse de yedi günü ±1 dakikanın dışına taşıyor. Bu nedenle 2025–26 için hareketli güneş hesabı korunuyor.
