# 18 Nisan 2021’de KTN01 yatsısı neden 719 dakika farklı?

[JAKIM e-Solat](https://www.e-solat.gov.my/) ham yanıtında yatsı 08:27:00, akşam 19:20:00. Aynı satır 0.5.0 arşivine de bu şekilde geçmiş. CSV aktarımında veya yerel saat dilimi dönüşümünde oluşan bir hata bulmadık. Sabah saatine düşen yatsı, 12 saatlik gösterimden 24 saate geçerken öğleden sonra bilgisinin kaybolmasıyla uyumlu. Bunun kurum içindeki hangi aşamada meydana geldiğini doğrulayamadık.

| KTN01 | Akşam | Ham yatsı | Arşiv yatsı | 17° istasyon hesabı | Hesap eksi arşiv |
|---|---|---|---|---|---:|
| 17 Nisan | 19:20 | 20:26 | 20:26 | 20:26 | 0 dk |
| 18 Nisan | 19:20 | 08:27 | 08:27 | 20:26 | +719 dk |
| 19 Nisan | 19:20 | 20:27 | 20:27 | 20:27 | 0 dk |

[Bağımsız PyEphem kontrolünde](kelantan66.md) Bandar Rantau Panjang’daki −17° geçişi 18 Nisan’da yerel saatle yaklaşık 20:26:00,49. Önce saniye kesrini atıp üst dakikaya tamamlama yöntemi 20:26, doğrudan üst dakikaya tamamlama 20:27 verir. Kaynağın 08:27 değerine varsayımsal olarak 12 saat eklenirse fark −1 dakikaya iner. Bu yakınlık kurumun yuvarlama biçimini kanıtlamaz.

## Diğer bölgeyle kontrol

KTN02’de 16 ve 17 Şubat’ta ham yatsı 08:34, 30 Ağustos’ta 08:28. Üçü de akşamdan önce. Hesapla farklar sırasıyla +720, +720 ve +719 dakika. 18 Mart’ta ise akşam 19:26, yatsı 20:32 ve hesap 20:30. Bu son fark aynı saat biçimi varsayımıyla açıklanamıyor. [2021 KTN02 istisnası](jakim73.md) geçerliliğini koruyor.

## Yeniden kontrol ve sınırlar

[JAKIM KTN01](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN01&period=duration) için 17–19 Nisan, [KTN02](https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone=KTN02&period=duration) için 15 Şubat–31 Ağustos 2021 aralıkları `datestart` ve `dateend` form alanlarıyla ayrı ayrı istendi. Kayıtların bölgesi, tarih sırası ve arşiv dosyalarının SHA-256 değerleri doğrulandı. 201 günün 1.206 vakti dakikası dakikasına aynıydı. Yerelde `node test-data/private/swarm/jakim74/check.mjs` bu karşılaştırmayı ağ isteği olmadan tekrarlar.

İki farklı alım aynı kurumun takvimine dayanıyor. PyEphem bağımsız bir astronomik kontrol sağlıyor. İkinci bir kurum takviminde veya resmî bir düzeltmede o günün kesin yatsı dakikasını doğrulayamadık. Bu nedenle dört satır da kaynakta vakit sırası hatası olarak işaretlenebilir. Ham veri ve puanlar korunmalı. Otomatik 12 saat ekleme veya hesap yöntemini değiştirme önermiyoruz.
