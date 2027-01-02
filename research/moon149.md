# Moonsighting · üç şafak seçeneği ve altı şehir

[Komite açıklaması](https://www.moonsighting.com/how-we.html) farklı şafak tercihlerini tanımlar. [Genel ve kızıl](moon123.md) ile [beyaz](moon140.md) takvimlerin ortak olduğu altı şehir-yıl için 18 yıllık tabloyu yeniden okuduk. Standart ikindiyi sabit tuttuk. Bunlar daha önce ölçülen 2.190 konum-günü. Dokuz karşılaştırma bağımsız dokuz örneklem sayılmadı.

[Veride](../site/calendar/review/moon149.json) her satır bir hesabı, her sütun bir kurum takvimini gösteriyor. İki eksenin sırası da genel, beyaz, kızıl. Her hücre birebir ve ±1, ±2, ±3 dakika içindeki gün sayılarını içeriyor. urls alanı ilgili üç yıllık takvime bağlanır. raw basılı saati, checked ise [Auckland yaz saati incelemesindeki](../site/calendar/review/moonsighting-clocks.json) iki geçiş uygulandıktan sonraki sonucu gösteriyor.

Aynı seçenekler karşılaştırıldığında her şehirde 365 yatsının tamamı ±1 dakika içinde. Genel hesabı beyaz takvimle karşılaştırırsak ±3 dakika içinde kalan gün sayısı Nairobi ve Jakarta’da 365, São Paulo’da 228, Helsinki’de 217, Auckland’da 178 ve Toronto’da 157. Bu nedenle eşleşmeden otomatik şafak tercihi türetmedik. Londra’daki [kızıl takvim karşılaştırması](moon130.md) ayrı kaldı.

Derlemeden sonra özel arşivle `node research/moon149.mjs /path/to/azdeep` çalıştırılır. 2027 kızıl takvimleri için verilen dizin kullanılır. Arşivsiz kontrol için `node --test test/moon149.test.mjs` yeterlidir.
