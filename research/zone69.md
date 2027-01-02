# JAKIM bölge kodları ve yatsı hesabı

## Arşiv koordinatlarının anlamı

[JAKIM e-Solat](https://www.e-solat.gov.my/) Kelantan için iki ayrı kod sunuyor. Kota Bharu ve Mukim Chiku KTN01, Jeli, Lojing ve Gua Musang’ın Galas ile Bertam kesimleri KTN02 içinde. Gua Musang adına bakarak tek bir bölge seçilemiyor. [18 Ağustos 2002 tarihli Kelantan kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) B(i)–(iii) maddelerinde iki hesap noktasını veriyor ve Jeli’nin referans olarak kullanılmadığını açıklıyor.

| Bölge | 0.5.0 ana arşivinde şehir noktası (K, D) | Resmî hesap noktası | Enlem (K) | Boylam (D) |
|---|---|---|---|---|
| KTN01 | Kota Bharu (6.1254, 102.2381) | Bandar Rantau Panjang | 6°01′00″ | 101°59′00″ |
| KTN02 | Jeli (5.7025, 101.8432) | Pos Dakoh | 4°57′00″ | 101°30′00″ |

Koordinatları JUPEM’in [2021](https://jupem.gov.my/storage/upload/almanak/almanak2021-1732504965.pdf#page=185), [2023](https://www.jupem.gov.my/storage/upload/almanak/alamanak2023-1732247110.pdf#page=186) ve [2025](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=188) yıllıkları destekliyor. [2025 Ramazan çizelgesi](https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf#page=2) de koordinat veriyor. Bu çizelgede yatsı yok. Kelantan’da yatsı için 17°, diğer eyaletlerde 18° bilgisinin kaynağı [JUPEM eğitim sunumu](https://pintu.instun.gov.my/storage/assets/file/attachment/kfd27gUjUJmLgsxJY1XYCbdfU1f8i7vV.pdf#page=8).

## Tekrarları ayırma

Yerel `test-data/private/0.5.0/` altındaki `jakim/manifest.json` ile `additional/manifest.json` kayıtlarını esas aldık. Ana grupta 12, ek grupta 61 JAKIM dosyasının SHA-256 değeri doğrulandı. Ortak 12 bölgenin 2026 verilerinde önce ek düzeltmenin sıfır olduğunu denetledik. Bölge ve yerel tarihe göre eşleştirince 4.380 günün 26.280 vakti birebir aynıydı. Bunların 730 günü ve 4.380 vakti Kelantan’a ait. Arşivde aynı takvimin iki kez bulunması bağımsız doğrulama sağlamıyor. Her bölge ve tarihi bir kez saydık.

## Yatsı sonuçları

| Bölge | Hesap | ±1 dakika içinde | Toplam |
|---|---|---:|---:|
| KTN01, 2020–27 | İstasyonda 17° | 2.921 | 2.922 |
| KTN02, 2020–27 | İstasyonda 17° | 2.918 | 2.922 |
| Diğer 31 bölge | Yılına uygun bölge modeli, 18° | 15.330 | 15.330 |
| KDH03, 2026 | Kontrol noktaları, 18° | 365 | 365 |
| KDH04, 2026 | Kontrol noktaları, 18° | 364 | 365 |
| KDH06, 2026 | Kontrol noktaları, 18° | 365 | 365 |
| **36 bölge** | **Araştırma toplamı** | **22.263** | **22.269** |

Karşılaştırma yerel saat üzerinden hesap eksi takvim farkını kullanıyor. Kelantan’da 2022–27 döneminde her iki bölgede de 2.191/2.191 yatsı bir dakika içinde. 2021’de KTN01 için 18 Nisan (+719), KTN02 için 16 ve 17 Şubat (+720), 18 Mart (−2) ve 30 Ağustos (+719 dakika) farklarını koruduk. [Önceki yılların denetimi](kelantan66.md) 2018–19 için ayrı veri kullanıyor. Bu iki yılı buradaki toplama katmadık.

Diğer bölgelerde 2026’ya kadar `calculateJakimHistoricalZone`, 2027 için `calculateJakim2027Trial` ve ilgili yılın Selangor ilçe eşleştirmelerini kullandık. Üç Kedah kontrolünde [JUPEM noktalarını](kedah-controls.json) `calculateJakimZoneEvents` ile sınadık. KDH04’te 14 Eylül 2026 iki dakika erken çıktı. Aynı kontrol noktalarında 17° ile 1.095 yatsının hiçbirinde bir dakika hedefine ulaşılamadı. Kelantan dışındaki 16.425 yatsıda tek sapma, başka bir eyalete 17° uygulamayı desteklemiyor.

## Mevcut API ile güvenli kapsam

- Arşivdeki KTN01 ve KTN02 alanları bölgeyi açıkça belirtiyor. `jakimIshaZone` çağrısında bu kodlar yalnızca bölgesi doğrulanmış kayıtlar için kullanılabilir. Yöntem `jakim`, ülke `MY`, saat dilimi `Asia/Kuala_Lumpur` olmalı. Yalnız yatsı istasyonda hesaplanır. Diğer vakitler kullanıcının koordinatlarında kalır.
- Geçerli yıllar 2018–27, KTN02 için 2021 hariç. O yıl 18 Mart’ta şehir hesabının sağladığı bir dakikalık uyum kaybediliyor. Tabloda bu yıl da deneme hesabıyla gösteriliyor. Toplamlar mevcut API’nin otomatik kapsama oranı olarak kullanılmamalı.
- `jakimRegion: "kelantan"` verilen noktada açıyı değiştirir. İstasyon seçimiyle birlikte kullanılamaz. Bilinen katalog noktasıyla çelişen kod reddedilir. Serbest koordinatlarda bölge sınırı denetlenmediği için istemcinin bölgeyi doğrulaması gerekir.
- [Katalog denetiminde](kelantan61.md) 8.490 kayıtta yalnız Kota Bharu’nun `PLL9H` kaydı (6.04861, 102.273206) KTN01 için doğrulandı. KTN02’de doğrulanmış bir katalog kimliği bulunmadı. Jeli şehir noktasına kimlik atamadık. Arşivdeki şehir koordinatlarını ve katalog koordinatlarını koruduk.
