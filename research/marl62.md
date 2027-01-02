# Marl-Hamm ve Hamm’da 18° eşiği

[Diyanet’in 10200 numaralı takvimi](https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times) Hamm (Marl) adıyla yayımlanıyor. [DİTİB rehberinde](https://www.ditib.de/default.php/contact/default.php?13=&abc=M&filter=alphabet&id=13&lang=de) Fatih Camii’nin adresi Marl-Hamm olarak geçiyor. [Marl-Hamm](https://www.geonames.org/11611460/) katalogdaki U3YA6 noktası. [GeoNames’in 2911239 numaralı Hamm kaydı](https://www.geonames.org/2911239/hamm.html) ise komşu Haltern am See sınırları içinde. İki nokta arasındaki küresel mesafe 5,21 km. [Belediye sınırlarını düzenleyen yasa](https://recht.nrw.de/system/files/BH/4050-562.htm) iki yer adının tarihsel ilişkisini açıklıyor. Kaynakların hiçbiri Diyanet’in kullandığı koordinatı vermiyor.

## Güneş neden farklı bir gün gösteriyor?

[JPL DE421](https://ssd.jpl.nasa.gov/doc/de421_announcement.pdf) ile her yerel öğleden önce Güneş merkezinin atmosfer kırılması olmadan ulaştığı en düşük yüksekliği aradık. 22 Mayıs 2027’de ufkun altındaki derinlik katalogda 18,025795°, diğer noktada 17,986038° çıktı. İlkinde sabah 18° geçişi var. İkincisinde o gün takdir gerekiyor. Yaz oranı son geçişin olduğu geceden türetildiği için fark izleyen günlerde de sürüyor. 2022–2032 yıllarının yalnız 2023, 2027 ve 2031’inde ilk eksik geçiş günü farklı. Bu yıllar için yapılan astronomi kontrolü yalnız 2027’de takvimle karşılaştırıldı.

## Aynı 365 günde sonuç

| Hesap | İmsak ±1 | Yatsı ±1 | Altı vakit birebir | Önceki birebir kayıp |
|---|---:|---:|---:|---:|
| Katalog | 238 | 246 | 1.525 | 0 |
| Hamm, tüm vakitler | 365 | 365 | 2.077 | 1 |
| Yalnız imsak ve yatsı için Hamm | 365 | 365 | 1.811 | 0 |
| İki tahmin en fazla bir dakika farklıysa katalog saatini koru | 365 | 365 | 1.723 | 0 |

Tüm vakitlerin noktasını değiştirmek 6 Ağustos akşamındaki birebir eşleşmeyi bozuyor. Son iki deneme, 125 imsak ve 105 yatsıyı üç dakikalık sınır içine taşıyor. Bu kontrol, önceki sonuçları gördükten sonra yapıldı. Özellikle sadece iki vakitte başka noktaya geçmenin bağımsız kurumsal dayanağı bulunmuyor.

Aynı enlem ve boylam farkını diğer 38 Alman konumuna ekleyip yalnız bir dakikadan fazla değişen imsak ve yatsıları taşıdık. Bu noktalar yalnız duyarlılık ölçümü için üretildi. 12 konumda ilk eksik gün değişti. Bu grupta 1.143 imsak ve 858 yatsı üç dakika sınırını aştı. Diğer 26 konumda üç dakika dışına çıkan olmadı ama 1.206 birebir eşleşme bozuldu. Konum kimliğini, noktayı ve genel kuralı koruduk.

[Geçiş günleri](../site/calendar/review/marl-solar62.json) ve [hesap sonuçları](../site/calendar/review/marl62.json) yerel arşivle aşağıdaki sırada üretilebilir. Koordinatlar GeoNames, CC BY 4.0.

```sh
python3 research/marl62.py de421.bsp > site/calendar/review/marl-solar62.json
node research/marl62.mjs
node --test test/marl62.test.mjs
```
