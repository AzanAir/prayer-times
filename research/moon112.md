# Akra, Quito ve Manila’da iki şafak seçeneği

[Komite açıklaması](https://www.moonsighting.com/how-we.html) ve [hesap formu](https://www.moonsighting.com/pray.php) uyarınca genel şafak için 0, kızıl şafak için 2 seçeneğiyle aynı noktada iki ikindi sütununu birlikte aldık. İki seçenek için yedi sütunun UTC dakikalarını takvimleri istemeden önce kaydettik. [Veri özetleri ve sayımlar](../site/calendar/review/moon112.json) tahmin ve takvimlerin SHA-256 değerlerini içeriyor.

| Şehir | Genel | Kızıl | Yatsı farkı >3 dk | Her seçenekte yedi sütunun her biri ±1 |
|---|---|---|---:|---:|
| Akra | [2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Africa/Accra&lat=5.545935&lon=-0.210089&method=0&both=true&time=0) | [2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Africa/Accra&lat=5.545935&lon=-0.210089&method=2&both=true&time=0) | 365 | 365/365 |
| Quito | [2028](https://www.moonsighting.com/praytable.php?year=2028&tz=America/Guayaquil&lat=-0.22985&lon=-78.52495&method=0&both=true&time=0) | [2028](https://www.moonsighting.com/praytable.php?year=2028&tz=America/Guayaquil&lat=-0.22985&lon=-78.52495&method=2&both=true&time=0) | 366 | 366/366 |
| Manila | [2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Asia/Manila&lat=14.6042&lon=120.9822&method=0&both=true&time=0) | [2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Asia/Manila&lat=14.6042&lon=120.9822&method=2&both=true&time=0) | 365 | 365/365 |

İki seçenek aynı 1.096 konum-gününü kapsıyor. İki ikindi sütunu dahil yatsı dışındaki 6.576 karşılaştırma birebir aynı. Saat dilimi düzeltmesi yok. Genel hesabı kızıl şafak çizelgesiyle karşılaştırırsak yatsıda ±3 uyum 0/1.096. Her seçeneği kendi çizelgesiyle karşılaştırırsak ayrı ayrı 1.096/1.096. Bu ayrım Londra'da şafak seçiminin neden genel varsayılanı değiştirerek çözülemeyeceğini gösteriyor. İleri tarihli çizelgeler kurumun tahminleridir. Üç şehir ekvatora yakın, kutup bölgelerini temsil etmiyor.

## Katalog değişikliği

Yerel katalog profili DRCYF, LUCDZ ve VBB49 kayıtlarının kimlik, ülke, saat dilimi ve koordinatlarını eşleştirirse 2026–30 için öğleye beş dakika, akşama üç dakika ekler. ±1 uyum iki vakitte de 0'dan 1.096'ya çıktı. Genel şafak, ikindi tercihi, açık profiller ve doğrudan koordinat hesabı korundu. 8.490 kayıt için dört mevsim tarihinde başka değişiklik görülmedi.

DE421 efemerisiyle yerel üst geçiş ve geometrik −50′ batışa aynı payları uyguladık. 5.478 konum-gününde 10.956 değerin 10.795'i birebir, 161'i bir dakika farklı. Bu kontrol öğle ve akşamın astronomik hesabını sınar. Yatsı tanımını belirlemez ve basılı örneklemi büyütmez.

## Tekrarlama

Özel arşivdeki ilk tahminleri koruyun. Yeni bir arşiv için `research/moon112-plan.mjs` mevcut dosyaların üzerine yazmaz. `python3 research/moon88.py /path/to/de421.bsp --extra112` ve ardından `node research/moon112.mjs` karşılaştırmayı üretir. `node research/moon112-sweep.mjs` önceki derlemeyi gerektirir. Arşivsiz kontrol için `node --test test/moon112.test.mjs` çalıştırın.
