# MWL'nin 2010 Finlandiya çizelgelerinde yüksek enlemler

[Uluslararası Astronomi Merkezi’nin Arapça açıklaması](https://astronomycenter.net/latitude.html?l=ar) 1 Ağustos 2009 tarihli toplantının kararını ve hesabı yapan ekibi tanımlıyor. [İslam Fıkıh Konseyi Finlandiya takvimi](https://astronomycenter.net/Finland.pdf) 228 sayfada 19 şehri kapsıyor. Şehir adlarını aksanları kaldırarak mevcut 18 Finlandiya kimliğiyle ve Åland’daki Mariehamn (3A2X2) ile eşleştirdik. Takvimde kesin konum noktaları belirtilmiyor. Karşılaştırma 2010 yılındaki bu yayına özgü.

[Kajaani haziran sayfasında](https://astronomycenter.net/Finland.pdf#page=174) güneş doğuyor ve batıyor. Kokkola ve Kajaani'deki dört akşam hücresinde saat yerine altı kare işareti veya dört kısa çizgi basılmış. Bu hücrelere değer atamadık. 00.00 olarak yazılan diğer saatleri koruduk. Finlandiya çizelgelerinde güneşin hiç doğmadığı veya batmadığı günler için uygulanacak kural doğrulanamıyor.

## Standart MWL hesabı

| Vakit | Takvimde saat | Birebir | ±1 | ±3 |
|---|---:|---:|---:|---:|
| İmsak | 6.935 | 3.567 | 4.042 | 4.086 |
| Güneş | 6.935 | 0 | 1 | 3.943 |
| Öğle | 6.935 | 6.181 | 6.935 | 6.935 |
| İkindi | 6.935 | 2.693 | 4.938 | 5.761 |
| Akşam | 6.931 | 0 | 137 | 3.967 |
| Yatsı | 6.935 | 3 | 15 | 46 |

Saatleri yerel gün içinde en kısa dakika farkıyla karşılaştırdık. Bu test gece yarısından sonraki vaktin hangi ibadet gününe ait olduğunu kanıtlamıyor. Kütüphanenin varsayılan hesabına müdahale etmedik.

## Tahmin işareti bulunmayan vakitler

Kütüphanenin yüksek enlem sınırlamasından önceki geometrik 18° geçişinde 4.343 sabahın tamamı ±3 dakika içinde. 17° yatsıda 4.339 örneğin hiçbiri bu eşiği karşılamıyor. 18° yatsıda 4.239 örnek ±3 dakika içinde. Gece yarısından önceki 4.229 yatsının tamamı ±1 dakika içinde. Gece yarısından sonraki 110 kayıtta aynı tarihin akşam hesabı ±3 dakikada 10, önceki tarihin akşam hesabı 99 eşleşme veriyor. Saat diliminde çizelgenin yıldızla gösterdiği yaz saatini kullandık. Bu ayrı gün deneyi puanı değiştirmiyor.

Güneş merkezi için −66 yay dakikası denemesi doğuşta 6.851, akşamda 6.847 eşleşme verdi. İkindi için bir gölge boyu kuralında yalnız öğleden sonraki geçişe kırılma eklenince 6.926, öğle yüksekliğine de eklenince 5.932 sonuç ±3 dakika içinde. Bunlar sayısal denemeler. Belge bunları resmî parametre olarak tanımlamıyor.

## İşaretlerin içerik kontrolü

[Kajaani nisan örneğinde](https://astronomycenter.net/Finland.pdf#page=172) tarih sütunundaki yıldız yaz saatini, saat sütunundaki yıldız ve kare birlikte kademeli geçişi, tek kare yerel oranı gösterir. Kurul, komşu günle fark 10 dakikayı aştığında veya astronomik işaret kaybolduğunda alternatif hesaba geçilmesini tarif ediyor. Birinci geçişte son normal vakitten başlayarak imsak her gün beş dakika ileri, yatsı beş dakika geri taşınıyor. İkinci geçişte aynı işlem sonraki normal günden geriye doğru uygulanıyor. Basılı 582 imsak ve 567 yatsı geçişinin tamamı bu adımla birebir tutarlı.

Her şehir için işaretsiz yatsılarda akşamdan yatsıya sürenin gece uzunluğuna oranını ortaladık. Gece uzunluğunu aynı satırdaki akşamdan güneş doğuşuna, 24 saat üzerinden hesapladık. Ortalamayı tek kareli günlerin gece uzunluğuyla çarpıp doğuştan çıkardık veya akşama ekledik. Doğrulanabilen 2.006 imsak ve 2.025 yatsının tamamı ±3 dakika içinde. Dört eksik akşam hücresi nedeniyle sekiz oran hesabı yapılamadı. Bu deney basılı verileri girdi olarak kullandığından bağımsız başarı ölçüsü oluşturmuyor.

[Sayım dökümü](../site/calendar/review/finland51.json) için özel Finland.pdf kopyası ve pypdf ile proje kökünde `python3 research/finland51.py`, ardından `node research/finland51.mjs` çalıştırılır. `node --test test/finland51.test.mjs` özel arşiv olmadan tahminlerin ve raporun tutarlılığını kontrol eder.
