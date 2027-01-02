# Kelantan’da tarihsel sabah ve yatsı · 2018–19

[Kelantan Müftüsünün açıklamasına](https://www.malaysiakini.com/news/521867) göre 24 Nisan 2020’de sabah için 19° yerine 18° kullanılmaya başlandı. Bu eyalette 2019 sonundaki federal değişikliği geriye uygulamadık. [UTM çalışması, s. 7](https://mabbim.dbp.my/wordpress/wp-content/uploads/2015/04/syariah.pdf#page=7) yatsı için Kelantan’da zenit uzaklığını 107° veriyor. Ufkun altına göre karşılığı 17°. [2002 kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) ve [USIM çalışması, s. 20](https://oarep.usim.edu.my/bitstreams/8575f9bb-f2c5-4689-add6-3f924728bae1/download#page=20) iki istasyonu ayırıyor. KTN01 için Bandar Rantau Panjang, KTN02 için Pos Dakoh kullanıldı. [İkinci istasyonun koordinatı](https://www.al-qanatir.com/aq/article/download/580/352#page=8) 4°57′K ve 101°30′D. Jeli’nin kendi koordinatları değiştirilmedi. Katalogda Jeli kimliği yok.

## Arşiv karşılaştırması

[JAKIM e-Solat](https://www.e-solat.gov.my/) için önceden yalnızca [yatsıda kullanılan](kelantan66.md) dört yıllık bölge dosyasını bu kez altı vakit için inceledik. Her dosyada 365 ayrı tarih var. Tablo birebir eşleşme sayısını gösterir. Her hücre ±1, ±2 ve ±3 dakikada 365/365. Yeniden incelenen yatsılar ek örnek olarak sayılmadı.

| Bölge | Yıl | Sabah | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| KTN01 | 2018 | 340 | 339 | 332 | 352 | 342 | 336 |
| KTN01 | 2019 | 336 | 345 | 338 | 348 | 345 | 339 |
| KTN02 | 2018 | 330 | 343 | 337 | 352 | 337 | 328 |
| KTN02 | 2019 | 342 | 347 | 335 | 353 | 339 | 334 |

Bugünkü 18° hesabı 1.460 sabahın tamamında dört veya beş dakika geç kaldı. Aynı istasyonda 19° ile hesaplayınca 1.348 sabah birebir eşleşti. Toplam 8.760 vaktin 8.169’u birebir. Diğer beş vaktin çıktısı 17° yatsı kullanan istasyon hesabıyla aynı.

[Skyfield](https://rhodesmill.org/skyfield/almanac.html) ve DE421 ile Güneş merkezinin atmosferik kırılmasız sabah −19° ve akşam −17° geçişlerini ayrıca hesapladık. Yerel saatte saniye kesrini attıktan sonra bir sonraki tam dakikaya yuvarladık. Hem kütüphaneye hem kaynağa göre iki sütunun her birinde 1.460/1.460 sonuç ±1 içinde kaldı. Bu astronomik kontrol ikinci bir kurum takvimi sayılmıyor.

## Sınırlar ve yeniden üretim

- 2017 için [KTN01](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN01&period=duration) ve [KTN02](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN02&period=duration) yıllık sorguları ayrı ayrı `NO_RECORD!` döndürdü. Veri yokluğu puana girmiyor. [2020 geçiş incelemesinde](kelantan84.md) KTN02 için 1–23 Nisan hariç destek eklendi. [2021’deki sıra hataları](jakim74.md) korunarak [tam yıl denetimi](kelantan87.md) sonrasında tarihsel bölge desteği eklendi.
- e-Solat’taki imsak hatırlatması 1 Mayıs 2018 KTN01 ile 8 Ağustos, 31 Ağustos ve 9 Aralık 2018 KTN02 satırlarında sabah vaktinden dokuz dakika önce. Diğer 1.456 satırda on dakika önce. Uygulama on dakika kullanıyor. Hatırlatma altı vaktin dışında.
- Yalnız açık `calculateJakimHistoricalZone({zone, date})` seçeneği genişletildi. GPS, katalog, yalnız yatsı seçimi ve sabit 2026 şehir puanı aynı. Yeni yıl desteği 203 şehir farkını kendiliğinden kapatmıyor.
- Arşivle `python3 research/kelantan83.py /path/to/de421.bsp`, ardından derlenmiş paketle `node research/kelantan83.mjs` çalıştırılır. [Özet](../site/calendar/review/kelantan83.json) dosyasında ham vakit yok. `test/kelantan83.test.mjs` yeni dört bölge-yılını ve daha önce desteklenen 3.652 bölge-gününün değişmediğini doğrular.
