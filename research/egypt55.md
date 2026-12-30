# Mısır · İskenderiye ve Asvan’da kış ve yaz kontrolü

[Mısır Harita Kurumunun aylık namaz vakitleri](https://www.esa.gov.eg/monthlymwaket.aspx) formunda İskenderiye (الأسكندرية) ve Asvan (أســوان) için ocak ve haziran tablolarını ayrı ayrı aldık. Form seçimi bağlantıda saklamıyor. Yılı her satırdaki Miladi tarihten doğruladık. Dört tablo da 2027’ye ait. Sabah için فجر, öğle için ظهر sütununu kullandık.

[Kahire çalışmasıyla](season45.md) aynı 61 tarihte, farklı enlemlerdeki iki şehirde mevcut Mısır ayarını sınadık. Bu 122 konum-gün, 27–28 Aralık 2026’daki 19 şehirlik örneklemden de ayrı. Kurum aynı olduğu için bu kontrol yeni bir kaynak veya Kahire’ye ek bir yıl sağlamıyor.

| Şehir ve ay | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| İskenderiye · Ocak | 31 | 29 | 28 | 28 | 29 | 28 | 27 |
| İskenderiye · Haziran | 30 | 23 | 22 | 28 | 30 | 29 | 27 |
| Asvan · Ocak | 31 | 29 | 29 | 31 | 31 | 29 | 29 |
| Asvan · Haziran | 30 | 28 | 30 | 29 | 29 | 28 | 29 |
| Birebir | 122 | 109 | 109 | 116 | 119 | 114 | 112 |
| ±1 dakika | 122 | 122 | 122 | 122 | 122 | 122 | 122 |
| ±3 dakika | 122 | 122 | 122 | 122 | 122 | 122 | 122 |

732 vaktin 679’u aynı dakikaya denk geldi. İskenderiye’de haziranın sekiz gününde güneş bir dakika geç hesaplandı. Asvan’da aynı ay güneş 30 günün tamamında eşleşti. Bu fark genel bir düzeltmeyi desteklemiyor. Koordinatları, konum kimliklerini ve hesaplama kuralını koruduk.

[Çevrimdışı karşılaştırma](egypt55.mjs) özel arşivdeki dört HTML tablosunun sütunlarını, tarih sırasını ve saat işaretlerini denetliyor. M4ZER ve 9ZSS2 için Africa/Cairo yerel saati ocakta UTC+2, haziranda UTC+3. [Özet](../site/calendar/review/egypt55.json) her vakit için hesaplanan dakika eksi kurum dakikası dağılımını ve dosya özetlerini içeriyor. [Regresyon testi](../test/egypt55.test.mjs) kurumdan yeniden veri çekmeden hesaplanan tüm UTC dakikalarını ve özet tutarlılığını kontrol ediyor.
