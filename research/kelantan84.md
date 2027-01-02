# Kelantan 2020 · 1 Nisan ile 24 Nisan arasındaki fark

[Kelantan Müftüsünün açıklamasında](https://www.malaysiakini.com/news/521867) 19°’den 18°’ye geçiş için 24 Nisan 2020, yani 1 Ramazan 1441 belirtiliyor. Değişiklik bütün eyaleti kapsıyor. [Müftülüğün karar listesinde](https://mufti.kelantan.gov.my/index.php/fatwa-kelantan-tidak-warta) dört dakikalık değişiklik yer alıyor. Jeli için erken yürürlük kararı doğrulanamadı.

## Aynı Ramazan için iki baskı

[JAKIM’in önceki çizelgesi](https://www.islam.gov.my/images/documents/JADUAL_WIBP_2020_1441_Kelantan.pdf) ve [21 Nisan güncellemesi](https://www.islam.gov.my/images/documents/JADUAL-WIBP-2020-1441-Kelantan--4-minit.pdf) iki sayfa. Birinci sayfa KTN01, ikinci sayfa Jeli’yi kapsayan KTN02. Her birinde 24 Nisan–23 Mayıs arasında 30 gün var. İki baskıdaki tarihleri ve haftanın günlerini eşleştirdik. Yeni baskıda 60 imsak hatırlatmasının tamamı dört dakika ileri alındı. 60 iftarın tümü korundu. Güncellenmiş baskıdaki 120 değer e-Solat ham verisindeki aynı alanlarla birebir örtüştü. Bu çizelgelerde 1–23 Nisan bulunmuyor. İki baskı aynı günlerin farklı sürümleri olduğu için ayrı gözlem olarak sayılmadı.

İmsak burada sabah vaktinden önceki uyarıdır. Ramazan dönemi için hesaplanan uyarıların 40’ı, akşam vakitlerinin 59’u birebir. Her iki grupta da 60/60 bir dakika içinde. 31 Mart ve 31 Temmuz’da KTN02 ham kaydındaki uyarı ile sabah arasında 9 ve 70 dakika var. Kalan 730 satırda fark 10 dakika. Kütüphane 10 dakika kullanmaya devam ediyor.

## Hangi tarihlerde hangi kural destekleniyor?

Aynı istasyonda iki açıyla, yayımlanan sabah vaktine bir dakika içinde kalan günler aşağıda. Güneş merkezinin atmosferik kırılmasız geçişi ayrıca [Skyfield](https://rhodesmill.org/skyfield/almanac.html) ve DE421 ile sınandı. 732 bölge-gününün tamamında her iki açıdaki kütüphane hesabı bağımsız hesapla bir dakika içinde. Astronomi, hangi tarihte hangi açının dinî otorite tarafından benimsendiğini belirleyemez.

| Dönem | Gün | KTN01 19° | KTN01 18° | KTN02 19° | KTN02 18° |
|---|---:|---:|---:|---:|---:|
| 1 Ocak–31 Mart | 91 | 91 | 0 | 91 | 0 |
| 1–23 Nisan | 23 | 23 | 0 | 0 | 23 |
| 24 Nisan–31 Aralık | 252 | 0 | 252 | 0 | 252 |

`calculateJakimHistoricalZone` seçeneğinde 24 Nisan’dan önce 19°, o günden itibaren 18° uygulanıyor. KTN02’de tartışmalı 23 gün için açıklayıcı hata dönüyor. İki bölgenin [2021 tam yıl denetimi](kelantan87.md) sonrasında açık tarihsel seçenek 2021’e genişletildi. Yalnız yatsıyı seçen API, otomatik katalog ve koordinat hesapları değişmedi.

| 2020 | Desteklenen gün | Altı vakitte birebir | Altı vakitte ±1 | Tüm yıl eyalet kuralıyla sabah ±3 |
|---|---:|---:|---:|---:|
| KTN01 | 366/366 | 2.004/2.196 | 2.196/2.196 | 366/366 |
| KTN02 | 343/366 | 1.892/2.058 | 2.058/2.058 | 345/366 |

KTN02 için tüm yıl sabah uyumu %94,26 ile hedefin altında. Tartışmalı 23 günün ikisi üç dakika içinde, 21’i dışında. Bu tam yıl sınaması API’nin sunmadığı günleri de içeriyor. 2026 şehir örneklemi değişmedi.

## Tekrar

Özel dizin `test-data/private/swarm/kelantan84/` iki yıllık e-Solat yanıtını ve iki baskının karşılaştırması için `ramadan.json` dosyasını içeriyor. İlk PDF’yi doğrudan indirme girişiminde HTTP 403 alındı. Çizelgeleri arama dizininin PDF metninden okuduk. Sıra önce eski baskıdaki KTN01 ve KTN02, ardından güncel baskıdaki KTN01 ve KTN02. Her grubun 30 satırında tarih, imsak uyarısı ve iftar var. Tarihler ISO biçiminde, saatler yerel gece yarısından itibaren dakika cinsinden. Tek satırlık JSON sonunda satır sonu var. Ham satırlar özel arşivde kalır.

`python3 research/kelantan83.py /path/to/de421.bsp` ve derlemeden sonra `node research/kelantan84.mjs` ile [sayım dosyası](../site/calendar/review/kelantan84.json) üretilir. Kaynak özetlerinin yanında 4.392 alanın CSV ile eşitliği de sınanır. `node --test test/kelantan84.test.mjs` ağ veya özel veri gerektirmez.
