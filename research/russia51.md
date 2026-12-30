# Moskova’da 2024 ilkbaharı ve yaz geçişi

[DUM RF’nin 10 Mart tarihli Ramazan çizelgesini](https://t.me/DUM_RF/2535) kurumun kendi kanalından aldık. Görselde Moskova ve Moskova bölgesi belirtiliyor. 11 Mart–9 Nisan arasındaki 30 Ramazan gününe 10 Nisan bayram günü eklenmiş. [Haberrus’taki daha büyük kopya](https://haberrus.ru/ramazan/2024/03/11/2024-yili-moskova-ramazan-imsakiyesi.html) aynı yayının okunmasını kolaylaştırdı. [Nisan](https://t.me/DUM_RF/2625), [Mayıs](https://t.me/DUM_RF/2800) ve [Temmuz](https://t.me/DUM_RF/3030) çizelgelerini de DUM RF kanalından alarak altı vakti okuduk. 1–10 Nisan tarihlerindeki 60 hücre iki posterde aynıydı. Her tarihi bir kez saydık. Haziran bu örneklemde yok.

## Yeni 113 gün

[Önceki çalışmadaki](russia48.md) 2025 ve 2026 kurallarını 2024’e değişiklik yapmadan uyguladık. Sonuçlar ±1 / ±3 dakika içinde kalan gün sayılarıdır.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Standart Rusya | 7 / 21 | 0 / 0 | 0 / 0 | 113 / 113 | 0 / 0 | 47 / 66 |
| 2025 kuralı | 41 / 51 | 113 / 113 | 77 / 113 | 113 / 113 | 108 / 113 | 44 / 87 |
| 2026 kuralı | 34 / 50 | 98 / 113 | 77 / 113 | 113 / 113 | 107 / 113 | 58 / 83 |

**Okuma düzeltmesi.** [24 Mayıs öğle hücresini](https://t.me/DUM_RF/2800) [ikinci yayındaki tabloyla](moscow53.md) karşılaştırıp özgün görselden tekrar okuduk. Arşivde bu dakikayı bir dakika ileri düzelttik. İki yerel kuralda da ±1 dakika içindeki öğle sayısı 78’den 77’ye indi. ±3 dakika sayıları ve diğer beş vakit değişmedi. Önceki dosya özeti sonuç kaydında korundu.

Ramazan çizelgesindeki 186 vaktin tamamı iki yerel kuralla da ±3 dakika içinde kaldı. 17 Nisan–12 Mayıs arasında ise 26 imsağın yalnız biri 2025 kuralına uydu. 2026 kuralına uyan olmadı. İki kural da standart Rusya hesabının ±3 dakika içinde kaldığı 21 imsağın tümünü kaybediyor. Yatsıda aynı eşikten çıkan sonuç sayısı sırasıyla iki ve sekiz.

## İmsak geçişi ne zaman değişti?

2023’te 17 Nisan, 2024’te 16 Nisan yılın 107. gününe denk geliyor. 2024’te bu tarihten 12 Mayıs’a kadar 26 gün üst üste imsak her gün tam bir dakika erkene geliyor. 13–31 Mayıs’ta 19 günün tamamında ve 1–27 Temmuz’da imsak ile basılı doğuş arasında 115 dakika var. 28–31 Temmuz’da ise imsak her gün bir dakika ileri gidiyor. Basılı doğuşun hesaplanan doğuştan yaklaşık beş dakika önce olması, bu 115 dakikanın Güneş’in doğuşundan yaklaşık iki saat önceye karşılık gelmesiyle uyumlu.

İki eski çizelgeyi gördükten sonra şu varsayımı sınadık. Yılın 107. gününe kadar 2025 modelinin sabah hesabını kullanıyoruz. Ardından 107. gün için hesaplanan imsaktan her gün bir dakika çıkarıyoruz. Bu değer ile modelin doğuş sütunundan 115 dakika önceki değerin erken olanını alıyoruz. Önceki günlere ait takvim saatleri hesaplamaya girmiyor.

| Yıl ve kapsam | ±1 dakika | ±3 dakika | En büyük mutlak fark |
|---|---:|---:|---:|
| 2023 · 23 Mart–21 Nisan | 30/30 | 30/30 | 1 dk |
| 2024 · 11 Mart–31 Mayıs | 82/82 | 82/82 | 1 dk |
| 2025 · 11 Mart–31 Mayıs | 38/82 | 38/82 | 20 dk |
| 2026 · 11 Mart–31 Mayıs | 31/82 | 38/82 | 21 dk |

Böylece çizelgelerdeki ilkbahar davranışının 2024 ile 2025 arasında değiştiğini görebiliyoruz. [Kurulun açıklaması](https://new.dumrf.ru/articles/sufatwa/ramadan-o-perexode-na-uslovnoe-vremia-v-raspisaniiax-namazov-dlia-tex-rai774onov-gde-ne-nastupaet-noc-v-letnii774-period) kademeli geçişi destekliyor. 107. gün ile 115 dakika kurumun açıkladığı parametreler olarak doğrulanmadı. 2023 ve 2024 gözlemleri kural seçiminde kullanıldığından bu iki yüksek oran bağımsız başarı sayılmadı. Kütüphanedeki geçerli tarih sınırları ve varsayılanlar korundu.

Özel arşiv ve derlenmiş kütüphaneyle `node research/russia51.mjs`, ardından `node --test test/russia51.test.mjs` çalıştırılır. [Dönemlere göre sayımlar ve kaynak özetleri](../site/calendar/review/russia51.json).
