# Kelantan’da yatsı için 2020–21 arşiv kontrolü

[JAKIM e-Solat](https://www.e-solat.gov.my/) arşivindeki KTN01 ve KTN02 kayıtlarını yeniden okuduk. Dört yıllık dosyada toplam 1.462 bölge-gün var. Her dosyanın tarih sırasını ve altı vaktin tamamını [önceki karşılaştırmanın dosya özetleriyle](../site/calendar/review/kelantan-years.json) doğruladık. Kayıtları düzeltmedik. Buradaki sonuçlar yalnız yatsı içindir. [2020’de sabah açısı değiştiği](calendar-audit.md) için bu incelemeden tam takvim desteği çıkarılamaz.

[JUPEM almanak tablosundaki](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=188) iki istasyonda [Kelantan için açıklanan 17°](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) yatsı açısını kullandık. Bu konumları [2002 kararı ve istasyon çalışmasıyla](kelantan58.md) karşılaştırdık. Tablodaki standart hesap 18° ile yerleşim noktasında, istasyon hesabı 17° ile bölgenin referans noktasında çalışır.

| Yerleşim ve yıl | Gün | Standart ±1 | İstasyon ±1 | Standart ±3 | İstasyon ±3 | İstasyon birebir | Kaybedilen ±1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kota Bharu · PLL9H · KTN01 · 2020 | 366 | 0 | 366 | 308 | 366 | 335 | 0 |
| Kota Bharu · PLL9H · KTN01 · 2021 | 365 | 0 | 364 | 308 | 364 | 329 | 0 |
| Jeli · KTN02 · 2020 | 366 | 9 | 366 | 245 | 366 | 347 | 0 |
| Jeli · KTN02 · 2021 | 365 | 20 | 361 | 245 | 362 | 322 | 1 |

Kota Bharu katalog noktasında 731 günün hiçbirinde yatsının mutlak farkı büyümedi. ±3 dakikada 616 eşleşme 730’a çıktı. [Katalog denetimindeki](kelantan61.md) 31 Malezya kaydının yalnızca PLL9H kimliği KTN01’e bağlıdır. Jeli bir araştırma noktasıdır. KTN02 ile eşleşen bir katalog kaydı yoktur.

## Bir dakikayı aşan beş tarih

Dakika farkı hesaplanan saatten arşiv saati çıkarılarak bulunur. Pozitif değer geç, negatif değer erken anlamına gelir. [Önceki bağımsız PyEphem kontrolünü](../site/calendar/review/kelantan-years.json) aynı arşiv özeti ve tarihle eşleştirdik.

| Tarih | Bölge | Şehir 18° | İstasyon 17° | PyEphem |
|---|---|---:|---:|---:|
| 16 Şubat 2021 | KTN02 | +722 | +720 | +720 |
| 17 Şubat 2021 | KTN02 | +722 | +720 | +720 |
| 18 Mart 2021 | KTN02 | +1 | −2 | −2 |
| 18 Nisan 2021 | KTN01 | +723 | +719 | +719 |
| 30 Ağustos 2021 | KTN02 | +723 | +719 | +719 |

Dört kayıt yaklaşık 12 saat farklı. Farkların kaynağını doğrulayamadığımız için hepsini paydada tuttuk. Jeli’de 18 Mart 2021 günü şehir hesaplaması ±1 aralığındayken istasyon sonucu iki dakika erken. Bu nedenle KTN01 için bulunan kayıpsız geçişi KTN02’ye genellemiyoruz.

## Seçeneklerin ayrımı

`jakimRegion: "kelantan"` verilen koordinatta 17° kullanır. `jakimIshaZone` seçimi ise yalnızca yatsı için ilgili istasyona geçer. İlki bilinçli seçilmişse otomatik istasyona çevrilmemeli. Örneğin KTN01’i ikinci bir araştırma noktasında (6,1254° K, 102,2381° D) karşılaştırdığımızda şehirdeki 17° sonucuyla tam eşleşen yedi tarih istasyonda bir dakika geç kaldı. Bunlar 7, 12 ve 20 Mayıs ile 3 Haziran 2020 ve 24 Mayıs, 10 ve 22 Haziran 2021 tarihleridir. Bu kontrol aynı KTN01 takviminin yeniden hesaplanmasıdır. Toplama yeni gün eklemez.

[Sonuçlar](../site/calendar/review/jakim66.json) her başlangıç seçeneği için birebir, ±1, ±2 ve ±3 sayaçlarını ve farkı büyüyen bütün tarihleri içerir. Özel arşivle `node research/jakim66.mjs` kullanılır. `node --test test/jakim66.test.mjs` dört bölge-yılın sonuçlarını ve hesaplama özetlerini özel takvim olmadan doğrular. Test ayrıca 31 kimlikte manuel bölge seçimini, çelişkili bölge kodlarını ve Hanefi ikindi seçimini denetler.
