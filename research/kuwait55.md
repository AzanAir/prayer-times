# Kuveyt'te Ramazan dışındaki tarihler

[Önceki çalışmada](gulf48.md) Kuveyt Ulusal Muhafızlarının 2020 ve 2023 Ramazan çizelgeleri vardı. Yeni kontrol aynı BEZZB noktasında (29,329477° K, 47,945901° D, Asia/Kuwait) standart Kuveyt hesabını kullanıyor. İlçe düzeltmesi uygulamadık.

## Tarihli kurum yayınları

[Al-Ojeiri Bilim Merkezi'nin takvimi](https://alojeiri.com/ar/ojeiri-calendar) 30 Aralık 2026 Çarşamba için altı vakit yayımladı. [Kuveyt Sivil Havacılık Meteoroloji İdaresi](https://met.gov.kw/Forecasts/kuwait.php?lang=arb) ile [Arapça PDF bülteninin](https://met.gov.kw/Forecasts/pdf/ID03PBLP010R12IA0.pdf) saatleri aynı. 30 Aralık 2026 saat 13.48 UTC tarihli bültende sağ alt tablo **ertesi günün** vakitlerini veriyor. 31 Aralık olarak değerlendirdik. Bağlantılar güncellendiğinden her açılışta aynı gün görüntülenmeyebilir.

| Hesap eksi yayın, dakika | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| 30 Aralık, Al-Ojeiri | 0 | 0 | +1 | 0 | 0 | +1 |
| 31 Aralık, Sivil Havacılık | +1 | 0 | 0 | 0 | 0 | 0 |

12 saatin 9'u birebir, tamamı ±1 dakika içinde. İki tarih yıllık uyumu kanıtlamıyor. Aynı meteoroloji bağlantısının arama dizinindeki 3 Şubat 2026 tarihli eski bülten ertesi gün için akşam ve yatsıda hesaptan bir dakika erken, diğer dört vakitte aynı. Bu üçüncü tarihi doğrudan doğruladığımız iki güne eklemedik.

## Aralık çizelgesinin ayrı kontrolü

[Üçüncü taraf yayını](https://awgatalsalat.com/calendar.php) takvimi 2026 başlığıyla sunuyor. [Aralık görselinde](https://awgatalsalat.com/calendar/12.jpg) Kuveyt Evkaf ve İslami İşler Bakanlığı Camiler Sektörü başlığı, Kuveyt şehri ve çevresi için sürekli vakitler ve bölge düzeltmeleri var. Görselin üzerinde yıl yok. Başkent için 30 ve 31 Aralık satırlarında yukarıdaki 12 saat de aynı.

| 2026 hesabıyla 31 günlük kontrol | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Birebir | 19 | 18 | 20 | 28 | 23 | 25 |
| ±1 dakika | 31 | 31 | 31 | 31 | 31 | 31 |

Doğrudan kurumda barındırılan yıllık yayını doğrulayamadık. Yılsız çizelgeyi tarihli resmî örnekleme katmadık. Körfez yönteminin sonuçlarını değiştirmedik.

[Özet ve kaynak dosyalarının özet değerleri](../site/calendar/review/kuwait55.json) yerel arşivle `node research/kuwait55.mjs` kullanılarak yenilenir. `node --test test/kuwait55.test.mjs` hesaplamaları çevrimdışı kontrol eder.
