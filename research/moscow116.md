# Moskova’da beş ilkbahar ve eksik tarihler

[2020](https://www.mihrab.ru/news/232-raspisanie-namazov-na-ramadan-2020) ve [2021](https://dumrf.ru/img/ramadan2021/ramadan2021time.pdf) için önceki tarihsel seçimi koruduk. [2022](https://t.me/DUM_RF/128) çizelgesinde eski imsak ve yatsı kuralını, sonraki takvimlerdeki doğuş, öğle ve batış paylarıyla birlikte sınadık. İki saat sınırlarında nokta hesabının doğuş ve batışını kullandık. Bu seçim [önceki karşılaştırmanın](moscow54.md) sonuçlarından yararlanıyor. Kurumun uygulama ayrıntısını doğrulamıyor.

[2023 çizelgesine](https://www.mihrab.ru/images/news/Ramadan_2023.jpeg) ve [2024 Ramazan](https://t.me/DUM_RF/2535) ile [nisan](https://t.me/DUM_RF/2625) çizelgelerine [mayıs modelini](moscow110.md) uyguladık. Yılın 107. gününden önce imsak için 18° ve gece süresinin %30’u sınırı, 118. günden önce yatsı için 15° kullanıldı. 1–10 Nisan 2024 iki yayında aynı. 60 vakti bir kez saydık.

| İncelenen tarihler | Vakit | Nokta ±3 | Yakın saati koru ±1 | Yakın saati koru ±3 |
|---|---:|---:|---:|---:|
| 1 Nisan–2 Mayıs 2022 | 192 | 92 | 186 | 192 |
| 23 Mart–21 Nisan 2023 | 180 | 60 | 171 | 180 |
| 11 Mart–30 Nisan 2024 | 306 | 104 | 276 | 306 |

Yakın saati koruyan modda mutlak hata artmadı. 678 vaktin 191’i birebir, 633’ü bir dakika, tamamı iki dakika içinde. İmsak ±3 uyumu 30/113’ten 113/113’e çıktı. Bunlar daha önce incelenmiş tarihler. Yalnızca kütüphanedeki isteğe bağlı kapsam genişledi. Ana Rusya örneği aynı kaldı.

## Otomatik geçiş riski

Son deneme gününün ardından nokta hesabına dönülürse imsak 23–24 Mayıs 2020’de 02.04’ten 02.08’e, 12–13 Mayıs 2021’de 02.22’den 02.17’ye, 2–3 Mayıs 2022’de 02.33’ten 02.27’ye ve 21–22 Nisan 2023’te 02.43’ten 02.50’ye gider. Bunlar iki ayrı hesap arasındaki geçişlerdir. Ertesi günlerin resmî saatleri doğrulanmadı. Yalnızca 2024’te incelenen ilkbahar günleri kesintisiz olarak mayıs çizelgesine bağlanıyor.

[Özet ve tahmin özetleri](../site/calendar/review/moscow116.json) için özel arşivle `node research/moscow116.mjs` çalıştırılır. `node research/moscow116-sweep.mjs` değişiklik öncesi derleme ile 2020–27 arasında 2.922 günü ve iki ikindi seçimini karşılaştırır. Önceden desteklenen 1.587 tarih iki modda da aynı. 113 tarih eklendi ve 1.222 tarih kapsam dışında. Arşivsiz denetim için `node --test test/moscow116.test.mjs test/moscow77.test.mjs` çalıştırılır.
