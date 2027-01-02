# Marl-Hamm ve 38 Alman konumu · 2027

[Diyanet 10200](https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times) ve diğer 38 Alman konumu için yerel arşivdeki aynı yılı kullandık. Bu çalışma önceki [konum karşılaştırmasını](../site/calendar/review/routes147.json) aylara ayırıyor. Bağımsız bir doğrulama yılı eklemiyor.

Marl-Hamm’da imsak 22 Nisan–24 Ağustos arasında 125 gün boyunca 4–6 dakika geç. Bu dönemde 105 yatsı 4–5 dakika erken. En uzun kesintisiz yatsı dizisi 11 Mayıs–14 Ağustos arasında 96 gün. Dört gündüz vaktinin 1.460 karşılaştırması ve diğer 38 konumun 83.220 karşılaştırması ±3 dakika içinde.

Aynı gün imsak ve yatsı ters yönlerde saptığı için ortak bir saat kaydırması ikisini birden düzeltemez. [Enlem deneyi](marl80-polar.md) ilk takdir gününün etkisini gösteriyor. [Yer adı incelemesi](marl80.md) ise yakındaki başka bir Hamm kaydına geçmek için yeterli kanıt sunmuyor. Koordinat, yöntem ve kimlik aynı kaldı.

Derlemeden sonra özel arşiv mevcutken `node research/marl148.mjs` çalıştırılır. Betik dosya özetlerini, tarih sırasını, katalog girdilerini ve konum başına yıllık sonuçları kontrol eder. [Aylık sayılarda](../site/calendar/review/marl148.json) counts sırasıyla ±1, ±2 ve ±3 dakikayı gösterir. spans yalnız ±3 dışındaki kesintisiz dizilerdir. Pozitif değer hesaplamanın takvimden geç olduğunu gösterir.
