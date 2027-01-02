# Kelantan 2021 · iki tarihsel bölgenin altı vakti

[JAKIM e-Solat KTN01](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN01&period=duration) ve [KTN02](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN02&period=duration) için 1 Ocak–31 Aralık 2021 aralığını ayrı ayrı aldık. İki yanıtta da tarih, gün adı, bölge ve satır sayısı doğrulandı. 4.380 saat önceki CSV arşiviyle birebir aynı. Bu kontrol aktarımın tutarlılığını gösteriyor. İki indirme aynı kurumun takvimine dayanıyor.

## Basılı saatleri değiştirmeden sonuçlar

Her hücrede 365 gün üzerinden birebir, ±1 ve ±3 sayıları yer alıyor. [Özet ve bir dakikayı aşan 24 farkın tarihleri](../site/calendar/review/kelantan87.json) ayrıca incelenebilir.

| Bölge | Sabah | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| KTN01 | 341/363/363 | 345/361/361 | 334/364/364 | 346/364/364 | 339/364/364 | 329/364/364 |
| KTN02 | 318/364/364 | 344/365/365 | 327/360/360 | 336/364/364 | 337/362/362 | 322/361/362 |

KTN01 güneş %98,90 ve KTN02 öğle %98,63 ile hedefin altında. 22 vakitte 719 veya 720 dakika fark ve takvimde sıra ihlali var. Bunlara 12 saat ekleyip çıkarmadık. KTN01’de 10 Ekim sabahı, on dakika önceki hatırlatma ile aynı 05.40 olarak yayımlanmış. İstasyon hesabı 05.50. KTN02’de 18 Mart yatsısı 20.32, hesap 20.30. Bu farklar hiçbir puandan çıkarılmadı.

[TCER yıllık arşivindeki](https://www.tcer.my/waktu-solat-2021/) [KTN01 belgesinin 9. sayfası](https://drive.google.com/file/d/1kSeTxPQ5c1AnijTSHiztHhLO3_VPo9BP/view?usp=sharing) 18 Nisan yatsısında da sabah göstergesi kullanıyor. [Jeli belgesi](https://drive.google.com/file/d/1MQP_5HBGr39o1aSCHrEhk5Ue4SDDi_nX/view?usp=sharing) 5. sayfada 16–17 Şubat için aynı sorunu gösteriyor. Başlığında KTN03 yazıyor. Buradaki KTN02 kodu güncel e-Solat sorgusuna ait. Eski bölge kodundan otomatik eşleştirme yapılmadı. 30 Ağustos için ikinci baskıda bağımsız okuma yok.

## İstasyon ve kapsam

[Kelantan yatsı kuralı](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) için 17°, [2020 geçişi](kelantan84.md) sonrası sabah için 18° kullanıldı. [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ve Skyfield ile görünür Güneş merkezinin yerel yönünü atmosferik kırılma eklemeden hesapladık. Doğuş ve batışta −50 yay dakikası, öğlede meridyen geçişi artı bir dakika, ikindide öğle gölgesine bir cisim boyu ekleme uygulandı. Saniye kesrini attıktan sonra doğuş aşağı, diğerleri yukarı yuvarlandı. 4.335 birebir ve 4.380 bir dakika içinde. Bu, aynı kuralların bağımsız uygulamasıdır. Kurumun arşivini düzeltme yetkisi vermez.

Açıkça seçilen tarihsel bölge hesabında 2021 destekleniyor. Hesaplayıcı arşivdeki sıralama sorununu bildiriyor. Otomatik katalog, KTN02’nin yalnız yatsı kısıtlaması, mevcut şehir hesapları ve ilk 2026 karşılaştırması değişmedi.

Özel arşivle çevrimdışı tekrar için önce Skyfield kurulu ortamda `python3 research/kelantan87.py /path/to/de421.bsp`, sonra derlenmiş paketle `node research/kelantan87.mjs` çalıştırın. Ham takvimler yerelde kalır.

Katalog kontrolünde 8.490 kimliğin tamamı 10 Ekim 2021’de, Malezya’daki 31 kimlik ayrıca yılın geri kalanında sınandı. Her gün için hem varsayılan JAKIM yönlendirmesi hem de standart katalog profili ile Hanefî ikindi seçimi karşılaştırıldı. Önceki derleme ile 39.548 tam çizelgenin vakitleri ve takdir işaretleri aynı kaldı.
