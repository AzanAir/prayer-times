# Khouribga’da 13–30 Eylül 2026 doğuş kontrolü

[Fas Vakıflar ve İslam İşleri Bakanlığının Arapça tablosunun](https://habous.gov.ma/prieres/horaire_hijri_2.php?ville=79) arama dizinindeki Rebiülahir 1448 kopyası 13 Eylül–12 Ekim 2026 tarihlerini içeriyor. Sayfa aylık değişebilir. Özel arşivde dizinden alınan tablo metnini sakladık. Doğrudan sayfa yeniden açılamadı.

İlk 18 günü [önceki incelemenin](morocco57.md) dışındaki tarihleri sınamak için ayırdık. Son 12 günü yalnızca şehir, saat ölçeği ve model kontrolünde kullandık. [Bakanlığın GMT etiketli ekim dosyasında](https://www.habous.gov.ma/data/horaires-2026-10.js) 190 şehirden yalnızca Khouribga (خريبكة, 79) için 72 vaktin tamamı Arapça tablodan tam 60 dakika önce. Arapça tablonun saatleri eylül geçişinde de kesintisiz ilerliyor. Bu nedenle tüm tabloyu GMT+1 olarak yorumladık.

[2.26.530 sayılı kararın](https://bdj.mmsp.gov.ma/Front/ar/PrintDocument.aspx?id_doc=10664) birinci maddesi uyarınca yasal saat 20 Eylül sabahı GMT’ye döndü. Bu yüzden örneklemde son 11 günün duvar saatleri farklı. Yasal saatle ham tabloda ±3 dakika içinde kalan standart hesap sayıları imsak, doğuş, öğle, ikindi, akşam ve yatsı sırasıyla 7, 3, 7, 7, 7 ve 7. Aşağıdaki UTC karşılaştırması 18 günün tamamını koruyor.

| Doğuş hesabı | Tam | ±1 | ±2 | ±3 | En büyük fark |
|---|---:|---:|---:|---:|---:|
| Standart | 0 | 0 | 0 | 7 | 4 dk |
| Rakım, 804 m | 13 | 18 | 18 | 18 | 1 dk |

JPJKX için önceden belirlenmiş [rakım ve doğu ufku kuralı](atlas46.md) bütün günlerde mutlak farkı azalttı. Diğer beş vaktin 90 karşılaştırmasının tamamı ±2 dakika içinde kaldı. Ekim kontrolünde doğuş tahminleri 12 gün boyunca kütüphanedeki rakım denemesiyle birebir aynıydı. Bir şehrin eylül sonucu başka şehirler veya yaz dönemi için genellenemez. Uygulama tarih aralığı değişmedi.

Özel arşiv ve derlenmiş paketle `node research/morocco66.mjs`, yalnızca [özet](../site/calendar/review/morocco66.json) ile `node --test test/morocco66.test.mjs` çalıştırılır.
