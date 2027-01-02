# Londra 2026 · Arşivdeki şafak seçimi

[Komitenin hesaplama açıklaması](https://www.moonsighting.com/how-we.html) farklı şafak ölçütlerini ayırıyor. [Yıllık takvimde](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) Asr(S) ve Isha(S) başlıklarını, konumu, saat dilimini ve her tarihi doğruladık. Kayıtlı 365 günün altı vakti de aynı dakikayı verdi. Ek gün veya saat düzeltmesi yok.

[Kimlik veya yerel GPS karşılaştırmasında](../site/calendar/review/routes67.csv) 5ZFPR için tek değişiklik olarak `moonsightingProfile: "method-2"` belirttik. Bu seçim standart ikindi ve kızıl şafak takvimiyle karşılaştırıldı. Konumdan şafak tercihi çıkarılmadı.

| Ayar | Birebir yatsı | ±1 | ±2 | ±3 | 22 yöntem içinde ±3 hedefini geçen çift |
|---|---:|---:|---:|---:|---:|
| Varsayılan | 81 | 102 | 104 | 109 | 116/132 |
| Kızıl şafak | 342 | 365 | 365 | 365 | 117/132 |

Diğer 1.825 vakit değişmedi. 265 yatsı birebir eşleşmeye geçti ve [dört birebir sonuç](moon60.md) bir dakika değişti. Bu örnek [19 şehirdeki sınamanın](moon123.md) içinde. Ayrı bir doğrulama yılı sayılmadı. Açık seçimin başarısı otomatik seçim puanına eklenmedi.

Özel arşivle derlemeden sonra `node research/moon130.mjs` komutu [özeti](../site/calendar/review/moon130.json) oluşturur. Arşivsiz kontrol için `node --test test/moon130.test.mjs` çalıştırılır.
