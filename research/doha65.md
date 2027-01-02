# Doha’da 2022 yaz kontrolü

[Katar Takvim Evinin Muharrem 1444 duvar takvimi](https://www.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20Moharram%20Wall%201444.pdf#page=5) 30 Temmuz–27 Ağustos 2022 için 29 günlük ayrı bir kontrol sağlıyor. Bu ay [2025–26 örnekleminde](qatar50.md) ve [Aralık 2024 kontrolünde](doha61.md) yer almıyor. Farklı bir yıl ve mevsim, aynı kurum. Yeni bir kurum veya tam yıllık doğrulama olarak saymıyoruz.

PDF'nin arama dizinindeki metninden Miladi tarih, haftanın günü ve altı ana vakit okundu. Bazı sayfalarda sıra yatsıdan sabaha doğru. Saat ve dakika sütunları ayrı aktarılan 4, 9 ve 18 Ağustos için satırlar ayrıca kontrol edildi. Her gün yerel saatlerin sırası ve akşam–yatsı arasındaki 90 dakika doğrulandı. Bölgesel farklar, cuma ezanı ve Ay’ın doğuş ve batış saatleri dahil edilmedi. Sayfa görsellerine erişilemediği için bu bir metin kontrolüdür.

NPZJS için konum ve kurallar değiştirilmedi. Katalog noktası 25,251557° K, 51,564826° D, Asia/Qatar. 2022'de katalog standart hesabı kullanıyor. Karşılaştırılan diğer seçenekler manuel `doha-evening` ve [2025–26 kuralının](local47.md) bu aya uygulanması. Sonuncusunda yuvarlanmamış gün batımı tam dakikaya yukarı yuvarlanıyor ve iki dakika ekleniyor.

| Akşam ve yatsı için ayrı ayrı | Birebir | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| Standart | 0 | 0 | 24 | 29 |
| Sabit +3 | 5 | 29 | 29 | 29 |
| Yukarı yuvarlama +2 | 22 | 29 | 29 | 29 |

İki alternatif de aynı 29 günü bir dakika içinde tutuyor. Yukarı yuvarlama sabit üç dakikaya göre 17 ek birebir eşleşme sağladı, mevcut beşini korudu. Standart hesap zaten ±3 dakika hedefini karşılıyordu. İlk dört vakit üç hesapta da aynıydı. Sabah başlangıcı, güneş, öğle ve ikindi sırasıyla 0, 28, 25 ve 23 kez birebir uydu. Dördü de 29 günün tamamında ±1 dakika içinde kaldı.

[Özet ve imzalar](../site/calendar/review/doha65.json) ham saatleri içermez. Derlenmiş paketle `node research/doha65.mjs` standart girdiden 29 satırlık bir JSON dizisi bekler. Her öğe ISO tarih ve tek boşlukla ayrılmış altı yerel saati içeren iki elemanlı bir dizidir. Saatleri sabahtan yatsıya, 12 saatlik düzende, saatin başında sıfır olmadan yazın. `node --test test/doha65.test.mjs` özel arşiv olmadan tahminlerin imzasını, standart davranışı ve karşılaştırma toplamlarını kontrol eder.
