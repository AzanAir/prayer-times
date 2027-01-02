# Moskova’da yaz imsağı ve 2027 kış kontrolü

DUM RF'nin [Ağustos 2023](https://t.me/DUM_RF/1624), [Haziran 2024](https://t.me/DUM_RF/2918) ve [Ağustos 2024](https://t.me/DUM_RF/3130) çizelgelerinden 92 yeni imsak okuduk. [Önceki çalışmadaki Temmuz 2024](russia51.md) kural seçimine girdiği için bu sayıya dahil değil. Yeni haziran posteri tahminler hesaplanmadan önce görüldü. İki ağustos posterindeki 62 imsağı okumadan önce dört yıllık tahminlerin özetini kaydettik.

## 18° hesabına dönüş

Moskova için 55,741469° K ve 37,615561° D konumunda [2025 modelinin](../docs/regional-controls.md#moscow-calendar-trial) doğuş ve sabah açılarını kullandık. Hazirandan 27 Temmuz’a dek hesaplanan doğuştan 120 dakika çıkardık. Bu, beş dakika erken gösterilen doğuş sütunundan 115 dakika çıkarmaya denk geliyor. Sonraki günlerde 27 Temmuz tahminine geçen gün sayısı kadar dakika ekledik. Hiçbir hesapta önceki çizelge saatlerini kullanmadık.

[Çehov topluluğunun açıklamasındaki](https://imanchehov.ru/maj/) 26 Ağustos sınırını sabit kabul eden ilk deneme 27 Ağustos’ta doğrudan 18° hesabına dönüyor. İkinci deneme ise 27 Temmuz’dan itibaren birer dakika ilerleyen tahminle 18° sabah geçişinden geç olanı seçiyor. Geçiş olmayan günlerde güneş açısının saat açısı 180° ile sınırlı ve bu erken değer seçilmiyor. İki deneme de araştırma varsayımı. DUM RF’nin [kademeli geçiş açıklaması](https://new.dumrf.ru/articles/sufatwa/ramadan-o-perexode-na-uslovnoe-vremia-v-raspisaniiax-namazov-dlia-tex-rai774onov-gde-ne-nastupaet-noc-v-letnii774-period) bu adımları tek tek doğrulamıyor.

| İmsak, ±3 dakika | Standart Rusya | 2025 kuralı | 27 Ağustos dönüşü | 18° ile karşılaştırma |
|---|---:|---:|---:|---:|
| Ağustos 2023 | 7/31 | 4/31 | 30/31 | 31/31 |
| Haziran 2024 | 0/30 | 12/30 | 30/30 | 30/30 |
| Ağustos 2024 | 5/31 | 5/31 | 31/31 | 31/31 |
| [Haziran–Ağustos 2025](https://www.dummo.ru/files/praytime2025.pdf) | 0/92 | 92/92 | 38/92 | 37/92 |
| [Haziran–Ağustos 2026](regions45.md) | 0/92 | 92/92 | 37/92 | 36/92 |

Yeni 92 günde ikinci deneme 80 ek eşleşme kazandı. ±1 ve ±3 dakikada kayıp yok, fakat Ağustos 2024’te bir birebir eşleşme kayboldu. Bu sonucu gördükten sonra iki tahminin farkı en fazla bir dakikaysa varsayılanı koruduk. Birebir eşleşme sayısı dörtten beşe çıktı, 92/92 bir dakika içinde kaldı. Bu son kontrol aynı örneklemde seçildi. 2025 ve 2026 yazlarında ise yalnız **73/184** sonuç üç dakika içinde kaldı. Bu nedenle kuralı diğer yıllara veya varsayılan Rusya yöntemine taşımadık.

## 1 Ocak 2027

[Moskova Bölge Müftülüğünün ana sayfasındaki](https://www.dummo.ru/) Moskova ve Moskova bölgesi için tarihli göstergeyi kaydettik. Sayfa her gün değişebilir. Yerel kopyada basılı altı saat, HTML saat alanları ve UTC+3’e çevrilen zaman damgaları aynı. İmsak, doğuş, öğle, ikindi, akşam ve yatsı sırasıyla hesap eksi yayın farkları dakika cinsindendir.

| Hesap | İmsak | Doğuş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Standart Rusya | +15 | +7 | −4 | 0 | −6 | +1 |
| 2025 ve 2026 kurallarının ayrı ayrı uzatılması | 0 | +2 | +1 | 0 | −1 | +1 |

Her iki uzatmada da üç dakika içindeki sayı 2/6’dan 6/6’ya çıktı. Birebir eşleşme kaybı yok. Tek bir kış günü 2027 yaz geçişini değerlendirmeye yetmiyor. Moskova denemesinin kütüphanedeki tarih sınırları aynı kaldı.

[Sonuçlar ve veri özetleri](../site/calendar/review/moscow57.json). Derlemeden sonra yerel arşivle `node research/moscow57.mjs`, arşiv gerektirmeyen kontroller için `node --test test/moscow57.test.mjs` çalıştırılır.
