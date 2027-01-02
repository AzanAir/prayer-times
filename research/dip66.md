# Fas’ta doğuş · ufuk açısı ile dakika payını ayırma

[prayer.ma](https://prayer.ma/en/methode) Güneş merkezinin düşey açısına metre cinsinden yüksekliğin kareköküyle 0,0293° çarpımını ekliyor. Doğuş için iki dakika erken saati seçiyor. Bu, sitenin kendi yöntemi. Bakanlığın aynı hesabı yaptığına ilişkin kanıt yok. [Andrew Young’ın açıklaması](https://aty.sdsu.edu/explain/atmos_refr/dip.html) geometrik ufuk çökmesi ile ışığın kırılması arasındaki farkı anlatıyor. Rakım, gözlem yerinin gerçek doğu ufkunu tek başına tarif edemez.

Mevcut 15 katalog noktası ve [ayrı 25 yerleşim](morocco57.md) için aynı SRTM yüksekliklerini, koordinatları, güneş hesabını ve en yakın dakikaya yuvarlamayı koruduk. [Ekim](https://www.habous.gov.ma/data/horaires-2026-10.js), [kasım](https://www.habous.gov.ma/data/horaires-2026-11.js), [aralık](https://www.habous.gov.ma/data/horaires-2026-12.js) ve [1–9 Ocak](https://www.habous.gov.ma/data/horaires-2027-01.js) dosyalarının her birinde GMT sütunlarıyla hesaplanan UTC dakikalarını karşılaştırdık. Önceki incelemelerle aynı tarih ve şehirler kullanıldığı için toplam örneklem artmadı.

| Hesap | Birebir | ±1 | ±2 | ±3 | Katalog kuralına göre birebir kayıp |
|---|---:|---:|---:|---:|---:|
| Rakımsız standart | 74 | 1.050 | 2.129 | 2.797 | 1.067 |
| Geometrik katalog kuralı | 1.141 | 3.004 | 3.938 | 4.040 | 0 |
| Yalnız açı değişikliği | 553 | 2.873 | 3.833 | 4.040 | 588 |
| Yalnız dakika payı değişikliği | 1.670 | 3.924 | 4.040 | 4.040 | 1.089 |
| İki değişiklik birlikte | 2.094 | 3.797 | 4.040 | 4.040 | 490 |

Katalog kuralı −50′ geçişine geometrik ufuk alçalmasını ekler, sonucu bir dakika erkene alır ve standart doğuşla karşılaştırıp erken olanı seçer. Tek değişkenli denemelerde bu son karşılaştırma korunuyor. İki değişiklik birlikte denenirken doğrudan 0,833° + 0,0293° × √h kullanıldı ve iki dakika çıkarıldı. Bu deneme prayer.ma tarafından verilen parametreleri bizim güneş motorumuzda uyguluyor. Sitenin kendi saatlerini ölçmüyor.

Yalnız payı değiştirmek ±1 dakikada en yüksek sayıya ulaştı. Buna rağmen 1.089 önceki birebir eşleşme bozuldu. Dört rakım seçeneği de ±3 dakikada aynı sonucu verdiği için mevcut hesap korundu. 25 ek noktaya otomatik kural atanmadı. Eylül ayındaki [Khouribga kontrolü](morocco66.md) bu 4.040 güne dahil değil.

Özel arşivle `node research/dip66.mjs`, arşivsiz `node --test test/dip66.test.mjs` çalıştırılır. [Her konumda ve dönemde kazanımlar, kayıplar ve hesap özetleri](../site/calendar/review/dip66.json).
