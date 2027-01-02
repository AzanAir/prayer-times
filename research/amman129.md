# Amman · Üniversite çizelgesinin altı vakti

[Amman Arap Üniversitesi](https://www.aau.edu.jo/ar/node/9791) tarafından yayımlanan [2026 afişinin](https://www.aau.edu.jo/sites/default/files/inline-images/ramadan%202026%20%D8%A7%D9%85%D8%B3%D8%A7%D9%83%D9%8A%D8%A9%20A4.png) 19 Şubat–20 Mart tarihli 30 satırını iki kez ayrı ayrı okuduk. 180 saat aynı çıktı. [30 doğuş](amman62.md) ve ilk on akşam tekrar kontrol edildi. Geriye 140 yeni karşılaştırma kalıyor. Miladi tarihler esas alındı. Afiş hesap noktası veya yöntem vermiyor.

Her hücrede birebir, ±1 ve ±3 dakika sayıları var. Mevcut üç hesabı ayar değiştirmeden standart ikindiyle çalıştırdık.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---|---|---|---|---|---|
| Şehir | 29/30/30 | 0/0/0 | 28/30/30 | 25/30/30 | 18/30/30 | 29/30/30 |
| Yalnız doğuş | 29/30/30 | 0/10/30 | 28/30/30 | 25/30/30 | 18/30/30 | 29/30/30 |
| İki nokta | 25/30/30 | 0/10/30 | 20/30/30 | 17/30/30 | 0/9/30 | 17/30/30 |

Her iki deneme de 180 vaktin tamamında iki dakika içinde. İki nokta seçeneği şehir hesabına göre 65 vakitte mutlak farkı artırıyor. Akşamda ±1 içindeki 21 sonuç kayboluyor. Yalnız doğuş seçeneğinde 30 doğuş iyileşiyor ve diğer çıktılar değişmiyor. [İftâ](amman92.md) karşılaştırmasında ise iki nokta seçeneği bazı vakitlerde daha fazla birebir sonuç vermişti. Afişi bakanlık puanına katmadık. Bu örnekten ülke geneli için yeni bir varsayılan çıkarılamaz.

Özel arşivde iki aktarım için her satır imsak, güneş, öğle, ikindi, akşam ve yatsı sıralı altı HHMM alanı içerir. Derlemeden sonra `node research/amman129.mjs` ile [özet](../site/calendar/review/amman129.json) üretilir. Arşivsiz kontrol için `node --test test/amman129.test.mjs` çalıştırılır.
