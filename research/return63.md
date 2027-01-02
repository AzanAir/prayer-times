# Sonbaharda imsağın geri dönüşü · 2027

[Diyanet](https://namazvakitleri.diyanet.gov.tr/) yıllık arşivinde 750 konumu ve altı vakti inceledik. [İlçe eşleşmeleri](calendar-audit.md) ve doğrulanmış yerel saat düzeltmeleri bütün sütunlarda aynı. Inuvik için 33338, Kirovsk için 16010 esas alındı. Nuuk ve Inuvik’te okunamayan 163 akşam vaktine değer atamadık. Kalan 1.642.337 hücrenin 273.750’si imsak. Ana yöntem tablosunun örneklemi [ayrı](world62.md).

## Kural

Kuzeydeki mevsimsel takdirden astronomik imsağa geçerken iki adayın yuvarlanmış UTC dakikalarını karşılaştırıyoruz. Fark en fazla bir dakika olduğunda hareketli Güneş önceliğini koruyoruz. Fark daha büyükse uzatılmış geçişi kullanıyoruz. Çalışma anında takvime, şehir adına veya geçmiş günlerin yayımlanmış saatlerine bakılmıyor. Daha önceki 22 kaybı gördükten sonra seçtiğimiz bu kuralı bağımsız doğrulamadan varsayılan yapmıyoruz.

| İmsak | Birebir | ±1 dk | ±2 dk | ±3 dk |
|---|---:|---:|---:|---:|
| moving-sun-first | 247.153 | 271.389 | 272.085 | 272.320 |
| autumn-dawn | 247.436 | 271.567 | 272.159 | 272.363 |
| autumn-retain-close | 247.291 | 271.552 | 272.159 | 272.363 |

Yeni deneme 21 konumda 181 imsağı değiştiriyor. Hareketli Güneş önceliğine kıyasla hiçbir mutlak fark büyümedi. Diğer beş vakit aynı kaldı. Uzatılmış geçişe kıyasla 22 eski birebir eşleşmeyi korumanın karşılığında toplam 145 birebir ve 15 adet ±1 dakika eşleşmesi kaybediliyor. Tromsø’da ±1 dakika sonucu 362’den 357’ye iniyor. Bu yüzden iki adaydan birinin bütün ölçütlerde üstün olduğu söylenemez.

4.498 tam şehir-vakit çiftinde ±3 dakikada %99’un altında kalan çift sayısı 26’dan 23’e indi. Inuvik, Pajala ve Novy Urengoy imsakları 365/365 oldu. ±1 dakikada sırasıyla 71, 56 ve 57 çift hedefin altında. İki eksik akşam serisi ayrıca raporlanıyor.

## Tarih ve sıra kontrolü

2025–2036 aralığında 65° K ve üzerindeki 29 katalog noktasında 127.107 konum-günü hesapladık. İki adayın ayrıldığı günlere değen ardışık UTC imsaklarında en büyük günlük değişim sırasıyla 21, 4 ve 5 dakika. Yeni seçenek 2.745 imsağı değiştirdi. Geçiş çevresinde önceki yatsıyla imsak arasındaki en kısa süre 343 dakika. Bu test diğer yıllarda takvime uyumu ölçmez.

## Tekrarlama

Özel arşivle depo kökünde önce `npm run build`, ardından `node research/return63.mjs` çalıştırılır. Araç üç kaynağın SHA-256 değerini, tarih sırasını ve önceki iki hesabın toplamlarını doğrular. Arşiv olmadan `node --test test/return63.test.mjs` ile değişen 21 konumda tüm yılı yeniden hesaplamak mümkün. [Sonuçlar ve 22 kontrol tarihi](../site/calendar/review/return63.json) · [Inuvik örneği](../site/calculator.html?lang=tr&autumn=ETBMX) · [Saat dilimi](altai63.md) · [Hargeysa](hargeisa63.md) · [Rusya kontrol şehirleri](russia64.md)
