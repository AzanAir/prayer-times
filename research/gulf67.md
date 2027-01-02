# Körfez · Bahreyn’in eski takvimi 19,5° ve 90 dakika kullanıyor muydu?

[Bahreyn Yüksek İslami İşler Konseyinin 31 Temmuz 2021 tarihli açıklaması](https://scia.gov.bh/MediaCenter/pressRelease/31July2021.aspx) 1443 öncesinde yatsının yıl boyunca akşamdan 90 dakika sonra olduğunu, yeni takvimin yatsı için 18° kullandığını bildiriyor. Açıklamadaki 18° yatsıya ait. Bu yüzden [2025’te görülen kısa yatsı aralıkları](gulf48.md) eski takvimi sınamak için kullanılamaz. [Önceki kaynak araştırmasında](gulf59.md) Bahreyn’de basılan bir kitapta sabah için 19,5° ifadesi bulunmuştu. Eski resmî saatlerle bu olasılığı doğrudan kontrol ettik.

## Arşiv ve yöntem

- [2020 Ramazan imsakiyesi](https://www.islam.gov.bh/files/emsakia2020e.pdf#page=3) 24 Nisan–23 Mayıs. 30 tarihte Miladi gün, haftanın günü ve Ramazan sıra numarası karşılaştırıldı. Sabah başlangıcı olarak Fajer kullanıldı. Gecenin son üçte birine ait sütun dahil edilmedi.
- [1442 Bahreyn takvimi](https://www.islam.gov.bh/wp-content/uploads/2020/09/1442pdf.pdf#page=62) 14–28 Ocak 2021. Cemaziyelahir ayının ilk 15 gününün sabah, güneş, öğle satırları izleyen tablodaki ikindi, akşam, yatsı satırlarıyla aynı sırada birleştirildi. Akşam tablosunda Süheyl sütunundaki 144–158 dizisiyle satırların kesintisiz olduğu kontrol edildi. Bu kesit tüm yılı temsil etmiyor.

İki bakanlık PDF’sinin dizinlenmiş metinleri okundu. Orijinal görsellerle ikinci okuma yapılmadı. 45 tarihin her birinde vakit sırası ve akşam–yatsı arasındaki 90 dakika doğrulandı. Konseyin açıklaması kurumun kesin hesap koordinatını vermediği için önceki Manama kontrolüyle aynı WBTPP noktası kullanıldı (26,219616° K, 50,581836° D, Asia/Bahrain). Saatlere düzeltme eklenmedi.

## Bulgular

| Dönem | Gün | 19,5° sabah ±3 dk | Güneş ±1 dk | Öğle ±1 dk | İkindi ±1 dk | Akşam ±1 dk | Yatsı ±1 dk | 18° sabah kontrolü ±1 dk |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Nisan–Mayıs 2020 | 30 | 0 | 30 | 30 | 30 | 30 | 30 | 30 |
| Ocak 2021 | 15 | 0 | 15 | 15 | 15 | 15 | 15 | 15 |

Körfez ayarında sabah 2020 örnekleminde 7–9, 2021 örnekleminde 6–7 dakika erken. Hesaplanan sabah–güneş aralığı 42 günde basılı aralıktan altı dakikadan fazla uzun. Bu günlerde iki vakti ortak bir saat kaydırmasıyla aynı anda ±3 dakikaya getirmek mümkün değil. Saat dilimi farkı bu aralığı değiştiremez.

Karşılaştırma için [Uluslararası Astronomi Merkezinin 2015’te Bahreyn için bildirdiği](https://astronomycenter.net/fajer.html) 18° sabah açısını aynı noktada kütüphanenin standart `qatar` ayarındaki sabah hesabıyla kontrol ettik. Uyum kurumun kesin algoritmasını kanıtlamıyor. Katar’a da bu tarihlerden puan vermedik. Bu taramada 19,5° ve 90 dakikayı birlikte kullandığını açıkça belirten bir kurum takvimi doğrulanamadı. Mevcut Körfez kapsamı ve hesap kuralları korundu.

[Karşılaştırma özeti](../site/calendar/review/gulf67.json) basılı saatleri içermez. `node research/gulf67.mjs` standart girdiden tarih sırasıyla 45 satırlık bir JSON dizisi bekler. Her öğe ISO tarihi ve sabah başlangıcından yatsıya kadar, tek boşlukla ayrılmış altı 12 saatlik yerel saati içeren bir ikilidir. Saatin başına sıfır eklenmez. `node --test test/gulf67.test.mjs` arşivsiz olarak hesap imzasını, kapsamı ve sayımları kontrol eder.
