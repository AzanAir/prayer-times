# Londra'da 2025 yerel takvimi

[Somers Town Camisi'nin 2025 yıllık çizelgesi](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf) her ayın altında London Unified Prayer Timetable kaynağını ve iki ikindi kuralını belirtiyor. [MWL Londra ofisinin 6 Mart tarihli duyurusundaki](https://www.mwllo.org.uk/mwll-ramadan-2025-calendar/) [sabit çizelge](https://www.mwllo.org.uk/wp-content/uploads/Ramadan-2025-Updated-1.pdf) 28 Şubat–30 Mart arasında 31 gün içeriyor. İki yayını aynı günler için ayrı ayrı karşılaştırdık. Bu 31 günü yıllık toplamda tekrar saymadık.

[2026 incelemesindeki](london51.md) Londra kuralını değiştirmeden 2025 için araştırma kodunda uyguladık. Charing Cross noktası, hareketli güneş hesabı, doğuş için −3, öğle için +5 ve akşam için +3 dakika ile 2026'dan alınan alacakaranlık aralıkları aynı kaldı. İkindide her iki gölge kuralını da sınadık. Bu sınamadan sonra yalnızca isteğe bağlı Londra denemesini 2025–32 aralığına genişlettik. Her iki ikindi kuralında 2026–32 arasındaki 5.114 eski çıktı birebir korundu. Karşılaştırma yerel takvime ait, genel MWL açı puanına katılmadı.

| 365 gün | İmsak | Güneş | Öğle | İkindi 1 | İkindi 2 | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Birebir | 246 | 302 | 307 | 204 | 165 | 302 | 214 |
| ±1 dakika | 361 | 365 | 365 | 365 | 365 | 365 | 360 |
| ±2 ve ±3 dakika | 365 | 365 | 365 | 365 | 365 | 365 | 365 |

Aynı Charing Cross noktasında standart MWL hesabı ±3 dakika içinde 365 doğuş, iki ikindi seçeneğinde 365’er gün ve 302 akşamı karşıladı. İmsak, öğle ve yatsı bu sınırın dışında kaldı. Yerel denemeye geçerken standart hesabın aynı takvimdeki hiçbir birebir, ±1, ±2 veya ±3 eşleşmesi kaybolmadı.

Bir dakikayı aşan dokuz vakitte deneme iki dakika erken. [Eylül çizelgesinin](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf#page=9) 30. satırında gün adı Perşembe, üstteki takvim ızgarasında Salı. Sayısal tarihi koruduk. Kalan 364 satırın gün adı doğru. İlk ayda üst üste yerleştirilmiş cemaat hücreleri var. Bütün aylarda yalnızca tekil başlangıç sütunlarını ve güneşi kullandık.

Ofisin FAJR başlığı altındaki IMSAK sütunu Somers Town imsak başlangıcıyla 31/31 birebir aynı. Tek gölge ikindisiyle iki yayının 186 saatinden 183'ü aynı. Ofiste 13 Mart doğuşu bir dakika erken, 21 ve 22 Mart yatsıları bir dakika geç. Araştırma hesabında ofise göre 185 vakit ±1, 186 vakit ±2 içinde. Bu sonuçlar Londra'daki bölgesel uygulamayı destekliyor. İki kurumun birbirinden bağımsız gözlem yaptığı sonucu çıkarılamaz.

[Özet ve tüm farklar](../site/calendar/review/london54.json) özel arşivle `python3 research/london54.py` ve `node research/london54.mjs` kullanılarak yenilenir. `node --test test/london54.test.mjs` çevrimdışı araştırma hesabını 2025 ve 2026 kütüphane sonuçlarıyla da kontrol eder.
