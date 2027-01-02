# İran · İki artık yılda 42 katalog noktası

[Tahran Üniversitesi il takvimlerinde](https://calendar.ut.ac.ir/اوقات-شرعي-مراکز-استانها) [incelediğimiz 72 başlık](tehran65.md) ayrı ikindi ve yatsı başlangıcı vermiyor. [PrayTimes](https://praytimes.org/docs/methods) 14° yatsı değerini üniversitenin açıkça belirtmediğini kaydediyor. Burada yalnızca yazılımın seçilen kuralı nasıl uyguladığını ölçtük.

Katalogda ülke kodu IR olan 42 noktanın tamamında iki artık yılı kullandık. [PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) için basınç ve yükseklik sıfır. Yerel üst geçişte birim cismin gölgesi, güneş yüksekliğinin kotanjantıdır. Bu gölgeye bir ve iki boy ekleyip her biri için öğleden sonraki Güneş merkezi geçişini çözdük. Yatsı için −14° kullandık. UTC dakikasını en yakına yuvarladık. Python zoneinfo ile kütüphanenin yerel saat farkını her olayda ayrıca sınadık.

| Yıl | Konum-gün | Standart ikindi birebir | Hanefî ikindi birebir | Yatsı birebir |
|---|---:|---:|---:|---:|
| 2020 | 15.372 | 15.196 | 15.192 | 15.182 |
| 2024 | 15.372 | 15.069 | 15.072 | 15.008 |

Her sütunda her gün ±1 dakika içinde. 2020’de nokta başına 182 gün UTC+03.30, 184 gün UTC+04.30 uygulandı. 2024’te 366 gün UTC+03.30. İki ikindi seçeneğinde diğer beş vakit aynı. Bu ölçüm, [üç şehirdeki 1404 ve 1405 karşılaştırmasına](iran94.md) yeni kurumsal veri eklemez.

Derlemeden sonra katalog deposuyla birlikte `python3 research/iran132.py` ve `node research/iran132.mjs` çalıştırılır. [Noktalar, sayımlar ve özetler](../site/calendar/review/iran132.json) ile `node --test test/iran132.test.mjs` özel arşiv veya ayrı katalog deposu olmadan çalışır.
