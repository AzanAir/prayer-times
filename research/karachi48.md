# Pakistan’da öğle başlangıcı ve zeval sütunları

## Benûrî’nin Urduca çizelgesi

[Benûrî’nin vakit sayfasında](https://www.banuri.edu.pk/namaz-times) kurumun kendi yöntemi ve Hanefî ikindisi seçildi. Sayfanın aylık tablosunda üçüncü saat sütunu زوال (zeval). Kurumun [17 Nisan 2020 açıklaması](https://www.banuri.edu.pk/readquestion/144108201557/17-04-2020) öğlenin meridyen geçişinden sonra başladığını ve ihtiyat için geçişin iki yanında beşer dakika beklenmesini anlatıyor. [21 Haziran 2021 cevabı](https://www.banuri.edu.pk/readquestion/144211200497/21-06-2021) çizelgedeki zeval anında namaz kılınmaması gerektiğini belirtiyor. Bu nedenle sütundan doğrudan ya da üzerine beş dakika ekleyerek öğle başlangıcı üretmedik.

[5 Temmuz 2021 cevabı](https://www.banuri.edu.pk/readquestion/144211201276/05-07-2021) istivadan beş dakika sonra namaza başlanabileceğini söyler. [13 Şubat 2023](https://www.banuri.edu.pk/readquestion/144407101726/13-02-2023) ve [6 Kasım 2023](https://www.banuri.edu.pk/readquestion/144504102060/06-11-2023) cevapları zeval sonrasını ve ihtiyaten beklemeyi ayrı açıklar. Son iki cevap aynı eseri aktardığı için bunları bağımsız iki ölçüm saymadık.

30 Aralık 2026’da alınan aylık tablolarda gün ve ay yazıyor. Hesap için sayfada görüntülenen güncel yılı (2026) kullandık. Kurumun kesin noktası açıklanmadığı için AzanAir şehir kaydı esas alındı. Her şehirde yalnız bir ay incelendi. Beş sütun için sayılan saatler imsak, güneş, Hanefî ikindi, gün batımı ve yatsı. Zeval ile kütüphanenin öğle dakikası arasındaki farkı yalnızca ayrı bir kontrol olarak gösteriyoruz.

| Kaynak | Tarih sayısı | Beş sütunda birebir | ±1 dakika | Zeval karşılaştırması ±1 |
|---|---:|---:|---:|---:|
| [Karaçi · Aralık](https://www.banuri.edu.pk/namaz-times?_chk=1&country=110-Pakistan&city=7487-Karachi+-+&month=12-دسمبر&method=1&time_method=1) | 31 | 129 | 155/155 | 31/31 |
| [Lahor · Mart](https://www.banuri.edu.pk/namaz-times?_chk=1&country=110-Pakistan&city=7488-Lahore+-+&month=3-مارچ&method=1&time_method=1) | 31 | 143 | 155/155 | 31/31 |
| [İslamabad · Haziran](https://www.banuri.edu.pk/namaz-times?_chk=1&country=110-Pakistan&city=7496-Islamabad+-+&month=6-جون&method=1&time_method=1) | 30 | 100 | 150/150 | 30/30 |
| [Ketta · Eylül](https://www.banuri.edu.pk/namaz-times?_chk=1&country=110-Pakistan&city=7495-Quetta+-+&month=9-ستمبر&method=1&time_method=1) | 30 | 141 | 150/150 | 30/30 |

Karaçi’de incelenen aralık günleri önceki daimî takvimle çakışıyor. Yeni gözlemleri [ana karşılaştırmaya](../site/methods/karachi.html) eklemedik.

## Islamic Academy’nin ayrı öğle kontrolü

[Islamic Academy’nin Pakistan listesi](https://islamicacademy.org/html/Times/Times_PK.htm) üzerinden iki Hanefî çizelgesi aldık. İkisinde de “Zawal Begins” ve “Zuhr” ayrı basılıyor. Sonuçları basılı “Zuhr” ile karşılaştırdık. Dipnotta namaza başlamak için ayrıca önerilen beş dakikayı saate eklemedik. Tablolar yıl belirtmiyor ve UTC+5 kullanıyor. İki kurumun aynı algoritmayı kullandığı doğrulanamadı. Bu sonuçlar Benûrî örneklemindeki eksik sütuna aktarılmadı.

| Şehir ve çizelge | Basılı koordinat | Birebir | 1 dakika erken | ±3 dakika |
|---|---|---:|---:|---:|
| [Karaçi](https://islamicacademy.org/html/Times/Karachi_PK.htm) · [görsel](https://islamicacademy.org/images/Times/Karachi_PK.gif) | 24°52′ K, 67°02′ D | 167 | 198 | 365/365 |
| [Lahor](https://islamicacademy.org/html/Times/Lahore_PK.htm) · [görsel](https://islamicacademy.org/images/Times/Lahore_PK.gif) | 31°32′ K, 74°20′ D | 195 | 170 | 365/365 |

2026 güneş konumlarıyla 730 öğle vaktinin 362’si birebir, kalan 368’i bir dakika erkendi. Aynı satırları 2025, 2027 ve 2028’e uygularken her yıl 730 sonuç bir dakika içinde kaldı. Bunlar aynı iki çizelgenin duyarlılık kontrolleri. Yeni kaynak yılı sayılmadı. 29 Şubat çizelgede yok.

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/quick.html) ile aynı koordinatlarda basıncı sıfır alarak Güneş merkezinin yerel meridyen geçişini kontrol ettik. Basılı saatler geçişten yaklaşık 21 saniye öncesi ile 79 saniye sonrası arasında. 26 Karaçi ve 50 Lahor satırı geçişten önceye düşüyor. Bir dakikalık uyum, öğle namazının bu dakikanın başlangıcında kılınabileceği anlamına gelmez. Yerel kurumun ihtiyat açıklamasına bakılmalıdır.

## Yeniden üretim

İki görselin öğle sütununda 11 ayrı karakter kalıbı var. Her hücre beş karakterle eşleştirildi. [Özetler](../site/calendar/review/karachi48.json) görsel, tablo ve hesap özetiyle birlikte her ayın sayımlarını içeriyor. Yerel arşivde `read.py` görselleri, `solar.py` meridyen zamanlarını okur. Derlenmiş kütüphaneyle depo kökünden `node research/karachi48.mjs`, ardından `node --test test/karachi48.test.mjs` çalıştırılır. Testler ham takvimleri gerektirmez.
