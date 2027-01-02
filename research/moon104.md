# Kutup gecesinde yerel sabah ve yatsı

Güneş ufka ulaşmadan da merkezi sabah yükselirken ve akşam alçalırken −18° yüksekliğinden geçebilir. [Komitenin yöntem açıklaması](https://www.moonsighting.com/how-we.html) ve [SSS](https://www.moonsighting.com/faq_pt.html) şafak seçeneklerini ve yüksek enlem sorununu ele alıyor. Aşağıdaki koruma koşulu AzanAir kararıdır. [Kızıl şafakta daha önce sınanan yaklaşımı](moonsighting.md) genel ve beyaz şafakta ayrıca kontrol ettik.

## Hangi koşullarda değişir?

Yalnızca açıkça seçilen `general-standard`, `method-0`, `white-standard` ve `method-1` için en yakın enlem takdirinde geçerli. Kuzeyde yerel doğuş ve batış yoksa efemeris gününün hem başında hem sonunda enlem eksi Güneş dik açıklığı 90°50′ değerini aşmalı. İki yerel −18° geçişi hesaplanabilmeli. Yuvarlanmış sabah tahmini doğuştan önce, yatsı tahmini akşamdan sonra olmalı. Sabahın on dakika öncesindeki hatırlatma da güncellenir. Öğle, ikindi, doğuş ve akşam korunur.

İlk denemede Tromsø’da 27 Kasım 2026 günü basılı doğuş 11.18, batış eksikti. Sabah 09.30 yerine yerel −18° hesabı 05.52 verdi. Bu 218 dakikalık farktan sonra günün iki ucunu da denetledik. İki ek şehir için ilk tahminler daha önce kaydedildi. Bu nedenle son korumayı bağımsız, kör bir sınama olarak sunmuyoruz. Koruma nedeniyle önceki tahminin kaldığı tarihler Tromsø 27 Kasım 2026, Longyearbyen 15 Şubat 2027, Kiruna 1 Ocak 2028, Kirkenes 15 Ocak 2028, Sveagruva 14 Şubat ve 27 Ekim 2028. Önceki tahminlerin de basılı saatlere uymadığı günler var.

## Yıllık karşılaştırma

[Komite formundaki](https://www.moonsighting.com/pray.php) 0 ve 1 numaralı seçenekler için iki ikindi sütununu birlikte aldık. [Önceki altı şehrin](moon85.md) yanına [Kirkenes](https://www.moonsighting.com/praytable.php?year=2028&tz=Europe/Oslo&lat=69.724365&lon=30.055037&method=0&both=true&time=0) ve [Sveagruva](https://www.moonsighting.com/praytable.php?year=2028&tz=Arctic/Longyearbyen&lat=77.90029&lon=16.72006&method=1&both=true&time=0) eklendi. Takvim adresleri, dosya özetleri ve aylardan bağımsız yıl toplamları [sonuç dosyasında](../site/calendar/review/moon104.json). Yerel tarih, enlem, boylam, saat dilimi, seçenek başlıkları ve gün sayısı eşleştirildi. Akşam sütunundaki sıfırdan sonraki yatsı saati günün öğlesinden önce görünüyorsa ertesi güne taşındı. Bu yorum takvimin kendisinde gün numarasıyla belirtilmiyor.

| Profil | Sabah ±3 önce → sonra / mevcut | Yatsı ±3 önce → sonra / mevcut |
|---|---:|---:|
| Genel, tek gölge | 1.735 → 2.110 / 2.347 | 1.758 → 2.133 / 2.349 |
| Genel, çift gölge | 1.747 → 2.122 / 2.347 | 1.770 → 2.145 / 2.349 |
| Beyaz, tek gölge | 1.735 → 2.110 / 2.347 | 1.767 → 2.142 / 2.349 |
| Beyaz, çift gölge | 1.747 → 2.122 / 2.347 | 1.779 → 2.154 / 2.349 |

Dört satır aynı 2.923 konum-gününü tekrar kullanıyor. İkindi tercihi, takdir için geçerli enlemi etkileyebiliyor. Her profilde 576 sabah ve 574 yatsı eksik kaldı. Bunları başarı saymadık. Değişen 375 farklı günde her iki vakit bir dakika içinde kaldı. Mevcut saatlerden hiçbirinde mutlak hata artmadı. Londra’daki sabit karşılaştırma ve profil belirtilmeyen hesap değişmedi.

## Bağımsız doğrulama

[PyEphem](https://rhodesmill.org/pyephem/rise-set.html) 4.2.1 ile basınç sıfır, Güneş merkezi, yerel gün ve −18° kullanıldı. 29 kuzey noktasında 2025–29 boyunca üst geçişi −50′ altında kalan 2.965 günün 2.896’sında kural uygulandı. Her iki geçişte de fark en çok bir dakikaydı. [Konum başına sonuçlar](../site/calendar/review/moon104-solar.json) astronomi kontrolüdür. Komiteye ait yeni günler olarak sayılmadı.

Dört mevsim tarihinde 8.490 konumun 13’ünde değişiklik oldu. Beş yıllık ve dört tarihli taramalarda varsayılan profil ve method-2 korundu. Değişen günlerle bitişik gecelerde örtüşme çıkmadı. Tarama, dünya genelinde her geceyi doğrulamıyor.

Özel arşivde BEFORE önceki derlemenin dist/index.js yoludur. Yeni derleme sonrasında sırasıyla şu denetimler çalıştırılır.

```sh
python3 research/moon104.py
python3 research/moon104.py --sweep
node research/moon104.mjs "$BEFORE"
node research/moon104-sweep.mjs "$BEFORE"
node research/moon104-solar.mjs
node --test test/moon104.test.mjs test/moon85.test.mjs
```
