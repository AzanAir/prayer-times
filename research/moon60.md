# Moonsighting yatsısında bir dakika farkın anlamı

[Londra 2026 takviminde](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) standart ikindi ve kızıl şafak seçili. Aynı noktada varsayılan genel şafaktan açıkça seçilen `method-2` profiline geçince önceden birebir eşleşen dört yatsı kayıyor. 12 ve 17 Mayıs’ta hesap bir dakika geç, 1 ve 13 Temmuz’da bir dakika erken. Aynı geçiş başka 15 günde bir dakikalık farkı sıfıra indiriyor. Bu 19 günün tamamında varsayılan saati korumak, Londra’daki birebir eşleşmeleri 342’den 331’e düşürüyor.

[Komite açıklaması](https://www.moonsighting.com/how-we.html) farklı şafak tercihlerini tanımlıyor. [Kütüphanedeki mevsimsel eğriler](../src/vendor/adhan/Astronomical.ts) aynı tarihte birbirine yaklaşabiliyor. Yuvarlanmış saatlerin yakınlığı o gün başka bir şafak tercih edildiğine kanıt sağlamıyor. [Toronto 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=America/Toronto&lat=43.64877&lon=-79.38171&method=2&both=false&time=0) iyi bir karşı örnek. 14 ve 25 Mayıs'ta profil değişimi Londra’daki temmuz örnekleri gibi bir dakika erkene götürüyor. Toronto’da varsayılan saati korumak iki dakikalık hatayı sürdürürken profil farkı bir dakikaya indiriyor.

## Ek şehirler

[Önceki 14 şehir-yılına](moon48.md) daha önce başka amaçlarla incelenen dokuz takvimi ekledik. Toronto, Lima ve Auckland ile [55° çevresindeki altı gerçek şehir-yılı](../site/calendar/review/moonsighting-boundary.json) bu kural için ek kontrol sağlıyor. Bunlar yeni indirme veya kör sınama sayılmadı. Sentetik noktaları ve aynı şehir-yılındaki tekrarları dışarıda bıraktık. Yalnız Auckland için [önceki saat incelemesindeki](../site/calendar/review/moonsighting-clocks.json) iki doğrulanmış yerel saat dönüşümünü uyguladık. Diğer yerler için kaydırma yapılmadı.

19 konum ve 23 şehir-yılında 8.398 gün incelendi. Her hücre birebir / ±1 / ±3 dakika sayısını gösteriyor. Deneme, hesaplanan iki UTC dakikası arasındaki mutlak fark en çok birse varsayılan saati koruyor. Seçim sırasında takvim saati kullanılmadı.

| Vakit | Varsayılan | Açık method-2 | Bir dakika kuralı |
|---|---:|---:|---:|
| İmsak | 7623 / 8398 / 8398 | 7623 / 8398 / 8398 | 7623 / 8398 / 8398 |
| Güneş | 7890 / 8398 / 8398 | 7890 / 8398 / 8398 | 7890 / 8398 / 8398 |
| Öğle | 0 / 0 / 0 | 8217 / 8398 / 8398 | 8217 / 8398 / 8398 |
| İkindi | 6867 / 8398 / 8398 | 6867 / 8398 / 8398 | 6867 / 8398 / 8398 |
| Akşam | 0 / 0 / 8139 | 7848 / 8398 / 8398 | 7848 / 8398 / 8398 |
| Yatsı | 874 / 1402 / 1704 | 7863 / 8398 / 8398 | 7473 / 8375 / 8398 |

Yalnız dokuz ek takvimde kural 32 birebir yatsıyı geri getirirken 269 birebir sonucu ve 18 ±1 sonucunu kaybettirdi. Tüm arşivde 54 birebir eşleşme geri geldi, 444 birebir eşleşme ve 23 ±1 eşleşmesi kayboldu. **Kuralı önermiyoruz.** Açık profil seçimi korunmalı. Varsayılan genel şafakla kızıl şafak takviminin uyumu, genel şafağın kendi doğruluk puanı olarak yorumlanmamalı.

[Özet, kaynak bağlantıları ve özet değerleri](../site/calendar/review/moon60.json) ham takvimleri içermiyor. Derleme sonrasında özel arşivle `node research/moon60.mjs /private/tmp/azdeep`, ham verilere ihtiyaç duymayan kontrol için `node --test test/moon60.test.mjs` çalıştırılır.
