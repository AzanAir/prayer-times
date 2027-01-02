# Pakistan · Beş şehirde saniyeli vakitler

[Benûrî’nin 17 Aralık 2019 cevabı](https://www.banuri.edu.pk/readquestion/144104200661/17-12-2019) Prof. Abdüllatif’in çizelgesini öneriyor. [18 Şubat 2021 cevabı](https://www.banuri.edu.pk/readquestion/144207200347/18-02-2021) öğle namazının başlangıcını açıklıyor. İkisi de benzer görünen iki sütunu birbirinin yerine kullanmak için bir dakika kuralı vermiyor. [Benûrî’nin aylık çizelgesindeki](karachi48.md) zeval sütununu öğle puanına katmadık.

## Davet-i İslami ile karşılaştırma

Arama dizinindeki ay başlıkları esas alındı. Canlı sayfalar zamanla farklı tarihlere dönebilir. Ekrandaki yıl, hesaplamanın belirtilen yılda kurum tarafından ayrıca gözlemlendiğini göstermiyor.

| Aralık çizelgesi | Katalog | Öğle fark aralığı, saniye |
|---|---|---:|
| [Karaçi 2026](https://www.dawateislami.net/prayer-times/world/pakistan/karachi-prayer-times) | VSUY9 | −44…+13 |
| [Lahor 2027](https://www.dawateislami.net/prayer-times/world/pakistan/lahore-prayer-times) | YT8KA | −55…+2 |
| [Faysalabad 2027](https://www.dawateislami.net/prayer-times/world/pakistan/faisalabad-prayer-times) | VHDDV | −51…+9 |
| [Multan 2027](https://www.dawateislami.net/prayer-times/world/pakistan/multan-prayer-times) | WWVW4 | −46…+13 |
| [Karaçi 2027](https://www.dawateislami.net/prayer-times/world/pakistan/karachi-prayer-times/) | VSUY9 | −43…+12 |
| [Gujranwala 2027](https://www.dawateislami.net/prayer-times/world/pakistan/gujranwala-prayer-times) | Z48SR | −47…+11 |

Son iki ay [önceki 62 günü](karachi58.md) içeriyor. Yeni 124 günle birlikte 186 konum-gün var. Tek ay ve tek yayıncı mevsimsel genelleme için yetersiz. Katalog koordinatları korundu. Kurumun sayfalarında sıfır fit ve UTC+5 yazıyor. Kurumla aynı kesin koordinatları kullandığımız doğrulanmadı.

Kütüphane dakikasını sıfır saniyede alıp yayımlanan saniyeyi çıkardık. İkindi ve yatsı için Hanefî sütunlarını kullandık. Birebir dakika sütununda kurum saatini en yakın dakikaya yuvarladık. Diğer sütunlarda saniyeler korunuyor.

| Vakit | Aynı dakika | ±60 sn | ±120 sn | ±180 sn |
|---|---:|---:|---:|---:|
| İmsak | 71 | 159 | 186 | 186 |
| Doğuş | 0 | 19 | 162 | 186 |
| Öğle | 123 | 186 | 186 | 186 |
| İkindi | 0 | 0 | 132 | 186 |
| Akşam | 0 | 14 | 169 | 186 |
| Yatsı | 129 | 186 | 186 | 186 |

## Neden bir dakika eklemedik?

Karaçi Aralık 2026’da Davet-i İslami’nin öğlesi ile Benûrî’nin dakika çözünürlüğündeki zevali arasındaki fark −4 ile +55 saniye. Bir gün önce, 30 gün sonra geliyor. İki kurumun koordinatları, yuvarlamaları ve vakit tanımları aynı olmayabilir. Bu ölçüm, Benûrî’nin zeval dakikasından namaza başlama saati üretmek için kullanılamaz. [Binoria yazılımındaki](karachi70.md) bir dakikalık öğle payı burada ±60 saniyelik uyumu 186’dan 160’a indiriyor.

Aynı örneklemde doğuşu bir dakika erkene alıp ikindi ve akşamı bir dakika geciktirmeyi de sınadık. Sonucu gördükten sonra seçilen bu deneme, Davet-i İslami için ±60 saniyede sırasıyla 143, 132 ve 155 eşleşme kazandırıyor. Benûrî’nin dört şehirde farklı aylara ait 122 günlük örnekleminde ise 3, 22 ve 14 eşleşme kaybediliyor. Ortak bir kaydırma uygulamadık.

[Sonuçlar](../site/calendar/review/karachi93.json) arşivdeki altı aylık çizelge ve dört Benûrî tablosu ile `node research/karachi93.mjs` çalıştırılarak yeniden üretilebilir. `node --test test/karachi93.test.mjs` kaynak çizelgeleri paylaşmadan tahminleri ve sayımları kontrol eder.
