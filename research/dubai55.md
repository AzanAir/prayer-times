# Dubai’de Ramazan dışındaki 56 gün

[Dubai İslam İşleri ve Hayır Faaliyetleri Dairesinin 1445 takvimi](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf) için doğrudan PDF isteği HTTP 403 verdi. Sayfa görüntüleri doğrulanamadı. Bu çalışma, erişilebilen Arapça arama dizinindeki saatleri inceliyor. Tam yıllık kurum doğrulaması olarak kullanılmamalı.

[19 Temmuz–5 Ağustos](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=4), [16 Ekim–2 Kasım](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=93) ve [16–25 Aralık 2023](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=154) ile [20–31 Ocak 2024](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=189) arasındaki 58 tam günlük tabloyu okuduk. 21 ve 24 Ocak tarihlerinde altı sütun da [önceki kayıtla](../site/calendar/review/gulf-years.json) aynı. Tekrarları çıkardık. Puan yalnızca دبي (Dubai şehri) sütunundan hesaplandı. أرياف دبي (kırsal Dubai) ve حتا (Hatta) sütunları olağandışı değerlerin aynı güne denk gelip gelmediğini incelemek için kullanıldı. Katalogdaki QLB6B, Asia/Dubai ve standart ikindi seçimi korundu.

| Vakit | Birebir | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| İmsak | 53 | 54 | 54 | 54 |
| Güneş | 33 | 55 | 55 | 55 |
| Öğle | 48 | 56 | 56 | 56 |
| İkindi | 6 | 51 | 54 | 54 |
| Akşam | 33 | 56 | 56 | 56 |
| Yatsı | 46 | 56 | 56 | 56 |

## ±3 dakika dışındaki beş kayıt

- [17–18 Ekim 2023, imsak](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=94). Kütüphane iki gün de dizinden dokuz dakika erken. Dubai şehri kırsal sütundan on dakika sonra görünüyor. Bu fark 16 ve 19 Ekim’de yalnızca bir dakika.
- [25 Ocak](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=194) ve [27 Ocak 2024, ikindi](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=196). Kütüphane iki gün de dokuz dakika geç. Her üç bölgenin dizin değerleri komşu günlerin ortalamasından 9,5–10,5 dakika erken.
- [30 Ocak 2024, doğuş](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=199). Kütüphane 61 dakika geç. Üç ayrı sütunda da komşu günlerin ortalamasına göre 59,5–60 dakikalık ani düşüş var. Aynı günün diğer beş vakti ±1 dakika içinde. Saat dilimini bir saat kaydırmak bu beş vakti bozardı.

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile kırılma kapalıyken Güneş merkezi için 18,2° alacakaranlık, −50′ ufuk, meridyen geçişi ve tek gölge hesabını aynı sabit dakika paylarıyla tekrarladık. Kütüphane ile 336 değerin 335’i birebir aynı, kalan birinin farkı bir dakika. Bu kontrol hesaplama tutarlılığını ölçüyor. Kurumun aynı parametreleri kullandığını veya yanlışlığın dizinde mi baskıda mı olduğunu belirlemiyor. Beş aykırı gözlemin tamamı puanda tutuldu. Ana ölçüm ve kütüphane değiştirilmedi.

Özel arşiv ve PyEphem ile `node research/dubai55.mjs`, ardından `node --test test/dubai55.test.mjs` çalıştırılır. [Ay bazında sonuçlar ve farklar](../site/calendar/review/dubai55.json) hesap eksi dizin işaretiyle verilmiştir.
