# Katalog kimliğinin etkisi

Aynı arşivde aynı konumları ve saat dilimlerini koruduğumuzda ±3 dakikada %99’a ulaşan çift sayısı 107’den 112’ye çıktı. Bu, mevcut yerel kuralların ölçümü. Yeni bir ulusal katsayı eklemedik.

| Hesap | Birebir | ±1 | ±2 | ±3 |
|---|---:|---:|---:|---:|
| Arşiv koordinatları | 3 | 86 | 96 | 107 |
| Aynı koordinatlar ve doğrulanmış kimlikler | 3 | 90 | 100 | 112 |
| Aynı kimlikler ve diğer noktalarda açık yerel GPS profili | 3 | 90 | 100 | 113 |
| İki ek noktaya taşınmış koordinatlar, yerel kurallar kapalı | 3 | 86 | 96 | 107 |
| Taşınmış noktalar ve kimlikler | 3 | 92 | 104 | 115 |

132 yöntem-vakit çiftinin 123’ünü puanladık. Altı uyumsuz ve üç eksik çift açık. Örneklemler bölgesel genelleme için eşit güçte değil. 27.812 konum-günde 166.187 vakit mevcut. Diyanet için bu karşılaştırma Türkiye ve Almanya’yı kapsıyor. 750 konumluk dünya taraması ayrı tutuluyor.

128 yöntem-konum kaydından 103’ünde kimlik, koordinatlar ve saat dilimi birebir uyuşuyor. İkinci satırda yalnızca bu noktalarda yerel kuralları açtık. [Moonsighting](moon88.md) Londra öğle 0/365’ten, akşam 354/365’ten 365/365’e yükseldi. Katar’da akşam ve yatsı 88/90’dan 90/90’a, Fas’ta doğuş 1.106/1.380’den 1.380/1.380’e çıktı. İncelenen sabit noktalarda mutlak farkı büyüyen vakit yok.

Son iki satır Kafsa için 26TG9 ve KTN01 için PLL9H varsayımını sınar. KTN02’ye kimlik atanmadı. Son satırın kazanç ve kayıp sütunlarının tabanı üçüncü satır. 2.088 vakit değişti. KTN01’i taşımak tek başına 191 vakti ±1 dakikanın dışına çıkardı. Tunus’taki üç ek başarıyı koşulsuz saymadık. JAKIM yatsı son satırda bile 4.265/4.380.

## Yeniden üretme

Özel 0.5.0 arşivi ve komşu konum deposu ile derlemeden sonra `node research/routes67.mjs` çalıştırılır. Kaynak dosyaları SHA-256 ile denetlenir. Her ilk sonuç önceki tolerans tablosuyla karşılaştırılır. Kayıtlar [CSV](../site/calendar/review/routes67.csv) ve [JSON](../site/calendar/review/routes67.json) olarak sunulur. Çevrimdışı testler dört toleransta tüm hücreleri ve paydaları denetler.

[Amman](amman67.md) ve [dört ek gün](amman68.md), [Atlanta](mwl67.md) ve [bayram günü](mwl68.md), [Bahreyn](gulf67.md) kontrolleri bu paydaya eklenmedi.

## Yerel profil ve ülke kodu

103 eşleşen kimliği koruduk. Geri kalan 25 örnekte kaynak konumunun ülkesini açıkça sağladık ve `catalogProfile: "local"` seçtik. JAKIM arşivinde ülke kodu yok. Bu deney, cihazın konumdan ülke belirleme başarısını ölçmüyor. Yöntemden veya saat diliminden ülke çıkarılmadı. 12 Malezya bölgesine aynı MY girdisi verildi. Hesaplayıcıya istasyon kodu aktarılmadı.

[Yerel yatsı hesabında](kelantan109.md) KTN01'de 88, KTN02'de 115 saat ±3 aralığına girdi. Bunların 189'u birebir, 14'ü bir dakika farkla eşleşti. Toplam 730 yatsı değişti. 4.380 yatsıda ±1 eşleşme 2.970'ten 3.687'ye yükseldi. [Kafsa’da](gafsa122.md) aynı noktada dört vakit daha birebir eşleşti. Eşleşen 116 çift, farklı noktalara taşınan karşılaştırmayla toplanamaz.

[JSON](../site/calendar/review/routes67.json) içindeki `recovered` dizisi önce ocaktan aralığa ayı, sonra yeni mutlak dakika farkını (0–3) gösteriyor. Her hücre yalnızca daha önce ±3 dışında kalan vakitleri sayıyor.
