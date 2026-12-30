# Moskova’da 107. gün varsayımının 2022 takvimiyle sınanması

[DUM RF’nin 1 Nisan 2022’de kendi kanalında yayımladığı çizelge](https://t.me/DUM_RF/128) Moskova ve Moskova bölgesi için 1 Nisan–2 Mayıs arasında altı sütun içeriyor. Görselden 32 günün tamamını okuduk. [Moskova Katedral Camisi’nin duyurduğu 1/22 sayılı karar](https://www.mihrab.ru/news/333-bogoslovskoe-zaklyuchenie-1-22) ve çizelgenin hicrî sütunuyla uyumlu olarak 2 Nisan–1 Mayıs arasındaki 30 oruç gününü ayrıca değerlendirdik. İlk ve son satırlar 30 Şaban ve 1 Şevval. Görselde sahurun bitişi imsakla aynı veriliyor.

[2023 ve 2024 verilerinde seçilen imsak kuralını](russia51.md) değiştirmeden, yaz başlangıcını yılın 107. gününe yerleştirdik. 2022’de bu tarih 17 Nisan. 2025 hesabıyla o gün için bulunan imsaktan sonraki her gün bir dakika çıkarılıyor. Basılı doğuşun model karşılığından 115 dakika öncesi daha erkense o dakika alınıyor. Tahminler oluşturulurken 2022 takviminden hiçbir saat kullanılmadı. 2020, 2021, 2025 ve 2026 kurallarının çalışma kodunda önceki kütüphane denemesiyle aynı sonuçları verdiği 790 günde doğrulandı.

| 2022 çizelgesi, ±1 / ±3 dakika | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Standart Rusya | 24 / 28 | 0 / 0 | 0 / 0 | 32 / 32 | 0 / 0 | 26 / 32 |
| 2020–21 kuralı | 32 / 32 | 0 / 0 | 0 / 0 | 32 / 32 | 0 / 0 | 32 / 32 |
| 107. gün imsak denemesi | 8 / 9 | — | — | — | — | — |
| 2025 kuralı | 0 / 0 | 32 / 32 | 32 / 32 | 32 / 32 | 32 / 32 | 16 / 32 |
| 2026 kuralı | 0 / 0 | 32 / 32 | 32 / 32 | 32 / 32 | 32 / 32 | 31 / 32 |

**107. gün varsayımı 2022’ye taşınamıyor.** En büyük mutlak fark 22 dakika. Sadece 30 oruç gününde imsak uyumu ±1 dakikada 7/30, ±3 dakikada 8/30. 17 Nisan dahil ilk 17 günde tek bir imsak bile ±3 dakika içine girmedi. Dolayısıyla yalnızca geçiş gününü kaydırmak bu farkı açıklamıyor. Eski modelin 16° sabah hesabı aynı ilk 17 günün tamamında ±1 dakika içinde.

2022 çizelgesinde imsak ve yatsı önceki modelle uyumluyken doğuş, öğle ve akşamda sonraki modeller daha iyi eşleşiyor. Bu sonuçlar değişikliklerin kesin yürürlük tarihini veya resmî algoritmayı belirlemiyor. Aynı satırlardan en iyi bileşenleri seçip yeni bir başarı oranı çıkarmadık. Kütüphane ve varsayılanlar değişmedi.

Özel arşivle depo kökünde `node research/moscow54.mjs`, ardından `node --test test/moscow54.test.mjs` çalıştırılır. [Dönemlere göre sayımlar ve kaynak özetleri](../site/calendar/review/moscow54.json).
