# Fas’ta doğuş hesabının 25 ek şehre aktarılması

[Ocak 2027 Bakanlık dosyasının](https://www.habous.gov.ma/data/horaires-2027-01.js) yeniden alınan kopyası [önceki incelemedeki](morocco48.md) dosyayla bayt bayt aynı. Her şehir için yalnızca 1–9 Ocak satırları var. [Şubat adresi](https://www.habous.gov.ma/data/horaires-2027-02.js) kontrol sırasında HTTP 404 döndürdü. Desteklenen tarih aralığını uzatacak yeni gün bulunamadı.

Bu kez ilk 15 katalog şehrini değerlendirmeden çıkardık. Ocak tablosundaki diğer Arapça adlardan [GeoNames Fas verisinde](https://download.geonames.org/export/dump/MA.zip) tek bir yerleşime tam olarak uyan 25 adı aldık. Bu noktalar daha önce geçmiş takvimden ufuk tahmininde de kullanılmıştı. 225 yeni şehir-günlük ocak karşılaştırmasını, [ekim](https://www.habous.gov.ma/data/horaires-2026-10.js), [kasım](https://www.habous.gov.ma/data/horaires-2026-11.js) ve [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) karşılaştırmasından ayrı tuttuk.

Her noktada [Open Topo Data üzerinden SRTM30m](https://www.opentopodata.org/datasets/srtm/) rakımını aldık. [Daha önce belirlenen kuralı](atlas46.md) değiştirmedik. Standart doğuş ile rakımdan hesaplanan doğu ufku tahmininin erken olanını kullandık. Kütüphanedeki takvim denemesinin katalog kısıtlaması korundu. Araştırma, aynı hesabı katalog dışındaki noktalarda açık ufuk parametresiyle tekrarladı. Tarihler için daha önceki takvim saatlerinden bir düzeltme çıkarılmadı. Bakanlık dosyası GMT kullandığı için doğuşun UTC dakikasını karşılaştırdık.

| Dönem ve hesap | Birebir | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| 1–9 Ocak 2027 · standart | 1 | 50 | 122 | 136/225 |
| 1–9 Ocak 2027 · rakım | 57 | 174 | 223 | 225/225 |
| Ekim–Aralık 2026 · standart | 47 | 615 | 1.245 | 1.452/2.300 |
| Ekim–Aralık 2026 · rakım | 677 | 1.818 | 2.278 | 2.300/2.300 |

Her iki dönemde de önceki eşleşmeler dört eşiğin tamamında korundu. Bakanlığın kesin hesap noktasını bir ad eşleşmesinden doğrulayamayız. Sonuçlar coğrafi aktarımı destekliyor. İlkbahar ve yaz için yeni tarihli bir kurum denetimi gerekiyor. Varsayılan hesap değiştirilmedi.

[Konum bazında sonuçlar ve kaynak dosya özetleri](../site/calendar/review/morocco57.json) için `node research/morocco57.mjs` komutu derlenmiş paket ve özel arşivdeki dört aylık Bakanlık dosyası, MA.txt ve srtm.json ile çalışır. `node --test test/morocco57.test.mjs` özel verilere erişmeden ayrık şehir kümelerini, sayımları ve kayıpları doğrular.

## Katalogdaki 15 noktanın gün gün denetimi

Dört bakanlık dosyasında 1 Ekim 2026–9 Ocak 2027 arasında 101 ardışık günü her kimlik için UTC dakikasıyla karşılaştırdık. [Kimlik başına sonuçlar](../site/calendar/review/terrain57.json) 872 daha küçük mutlak fark, 643 eşit fark ve sıfır daha büyük fark gösteriyor. İlk 1.380 doğuşta ±3 dakika sayısı 1.106’dan 1.380’e, ocaktaki 135 doğuşta 103’ten 135’e çıktı. Bunlar önceki örneklemin tekrarları. Ek 25 şehir bu sayılara dahil değil.

Geliştirme sürümünde yalnız bu tarih aralığında tam eşleşen kimlik, ülke, koordinatlar, saat dilimi ve Fas yöntemiyle yerel doğuş kuralı kullanılır. Diğer vakitler, açık ufuk ayarları ve GPS korunur. Özel arşivle `node research/terrain57.mjs`, arşivsiz `node --test test/terrain57.test.mjs` çalıştırılır.
