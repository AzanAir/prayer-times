# Moonsighting · 14 şehir-yılında yatsı

[Komite açıklaması](https://www.moonsighting.com/how-we.html) öğleye beş dakika ve akşama üç dakika eklenmesini, kızıl ve beyaz şafağın farklı kullanımlarını anlatıyor. [Yıllık takvimde](https://www.moonsighting.com/pray.php) standart ikindi ve kızıl şafak seçeneğini (2) aynı koordinat ve saat dilimiyle karşılaştırdık. [Her tablonun bağlantısı, özeti ve sonuçları](../site/calendar/review/moon48.json) ayrı kaydedildi. Bu bir yazılım uyum sınaması. Şehirlerin yerel dinî otoritelerinin aynı tercihi yaptığı sonucuna varılamaz.

İlk altı takvim [önceki karşılaştırmadan](msc45.md) geliyor. Stockholm, São Paulo, Nairobi ve Cakarta için 2029’u ekledik. Stockholm’de 4 Mayıs ve 9 Ağustos’ta iki hesap yuvarlandıktan sonra bir dakika farklıydı. Yuvarlama öncesinde farklar 49 ve 81 saniyeydi. Bu bulgudan sonra 60 saniye eşiğini belirledik. Newcastle upon Tyne, Glasgow, Helsinki ve Dublin’in 2030 takvimlerini daha sonra açtık.

| Yatsı hesabı | Birebir | ±1 | ±3 | Varsayılanda birebir olup kaybedilen |
|---|---:|---:|---:|---:|
| Varsayılan genel şafak | 586 | 811 | 907 | 0 |
| Sağlayıcıyla aynı seçenek, method-2 | 4.810 | 5.112 | 5.112 | 22 |
| Yuvarlanmış fark en fazla bir dakika ise varsayılan | 4.657 | 5.107 | 5.112 | 0 |
| Ham fark en fazla 60 saniye ise varsayılan | 4.705 | 5.112 | 5.112 | 1 |

[Newcastle upon Tyne](https://www.moonsighting.com/praytable.php?year=2030&tz=Europe/London&lat=54.989692&lon=-1.627914&method=2&both=false&time=0) için 16 Mayıs 2030’da ham fark 67 saniyeydi. Önceden eşleşen yatsı bir dakika geç kaldı. Eşiği bu tarihe uydurmadık. Yuvarlanmış farkı kullanan seçenek bütün birebir sonuçları korudu ama beş yatsıyı ±1 dışında bıraktı. Mevcut açık `method-2` seçimi 30.672 saatin tamamında ±1 içinde kaldı. Hiçbir otomatik seçim yapılmadı.

Derlemeden sonra özel arşivle `node research/moon48.mjs`, yalnız yayımlanabilir özetlerle `node --test test/moon48.test.mjs` çalıştırılır.
