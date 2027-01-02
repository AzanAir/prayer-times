# Amman · İftâ’nın 47 tam günü

[Ürdün Genel Fetva Dairesi](https://www.aliftaa.jo/) sayfalarının arama dizininde Amman yerel saat başlığını, miladi tarihi ve altı Arapça vakit adını izledik. Sayfalar güncellendiği için [tarihli bağlantılar](../site/calendar/review/amman92.json) daha sonra başka bir gün gösterebilir. 18 ve 19 Nisan’da hicri başlık aynı göründüğünden miladi tarihi esas aldık. İki takvim birbirinden bağımsız algoritma olarak değerlendirilmedi.

[Mayısın dört günü](jordan51.md) ile [21 günlük çalışmanın](jordan75.md) toplamı 144 gözlemdi. Yeni aktarımlarda 72 tekrar aynı dakikayı verdi. 18 Nisan, 4 ve 8 Haziran ve 18 Ağustos’un eksik altı vaktiyle 22 yeni tam günden 138 ek gözlem geldi. İftâ örneği böylece Mart–Aralık 2026 döneminden 47 tam güne ulaştı. Bunların 24’ünün doğuşu [bakanlık dizininde](amman75.md) de yer alıyor. İki kaynağın paydalarını toplamadık.

## Vakit başına 47 gün

Her hücrede sırasıyla birebir, ±1 ve ±3 dakika sayıları var. İkindi tek gölge hesabıdır.

| Vakit | Amman şehri | İki nokta | Yalnız doğuş |
|---|---:|---:|---:|
| İmsak | 25 / 47 / 47 | 34 / 47 / 47 | 25 / 47 / 47 |
| Doğuş | 0 / 0 / 0 | 23 / 47 / 47 | 23 / 47 / 47 |
| Öğle | 27 / 47 / 47 | 45 / 47 / 47 | 27 / 47 / 47 |
| İkindi | 15 / 47 / 47 | 43 / 47 / 47 | 15 / 47 / 47 |
| Akşam | 0 / 16 / 47 | 22 / 47 / 47 | 0 / 16 / 47 |
| Yatsı | 17 / 47 / 47 | 42 / 47 / 47 | 17 / 47 / 47 |

İki noktalı deneme 209 birebir eşleşmeye ulaşıyor. Ancak 24 Ağustos, 29 Eylül ve 26 Ekim 2026 yatsısında şehir hesabı tam uyarken bu deneme bir dakika geç. Yalnız doğuş seçeneği önceki 84 birebir eşleşmenin tamamını koruyarak 107’ye çıkıyor.

## Kullanım sınırı

`calculateAmmanTimetableTrial({date, mode: "sunrise-only"})` 2025–26’da Amman D4TZU noktasının doğuşunu Marka hesabından altı dakika önceye alır. Hatırlatma ve beş vakit aynı kalır. İki noktalı eski seçenek değişmez. Altı dakika, çizelgelerden çıkarılmış bir takvim payıdır. Astronomik doğuşun hatalı olduğuna veya bu payın Bakanlığın kesin kuralı olduğuna dair kanıt yok.

[Bakanlığın 2026 takviminin](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf) asıl baskısını indirme denemesi zaman aşımına uğradı. Bakanlık dizinindeki yedi doğuş farkı korundu. Yerel deneme bu kaynakta 245/252 ile %97,22 düzeyinde kaldı. 31 Aralık 2026’da yerel 07.30’dan 1 Ocak 2027’de şehir hesabı 07.37’ye geçmek yapay bir sıçrama yaratır. Bu nedenle tercih otomatikleştirilmedi.

Özel arşiv ve derlenmiş paketle `node research/amman92.mjs`, çevrimdışı tahmin ve arayüz kontrolleri için `node --test test/amman92.test.mjs test/amman75.test.mjs test/research-render.test.mjs` çalıştırılır.
