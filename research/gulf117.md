# Körfez yönteminin yazılım ve astronomi kontrolü

[AlAdhan yöntem 8](https://aladhan.com/calculation-methods) imsak için 19,5° ve yatsı için 90 dakika kullanıyor. [Islamic Network PHP deposunda](https://1x.ax/islamic-network/libraries/prayer-times) incelediğimiz geçmişte bu ikilinin Körfez için birlikte göründüğü ilk değişiklik 6 Ağustos 2017 tarihli `5df2b60d4984668c5f2834dbc997b51ace5cc4cf`. Dosya `src/Meezaan/PrayerTimes/PrayerTimes.php`. 2022 sonunda Dubai ayrı bir yöntem olarak eklenmiş. Mart 2023’te Körfez referans noktasının Abu Dabi’ye taşınması da açı ve süreyi değiştirmemiş. Yazılım geçmişinden 19,5° kararını hangi kurumun verdiğini çıkaramıyoruz.

[Manama 2028 kontrolünden](sources45.md) ayrı olarak Bahreyn, Suudi Arabistan, Katar, Umman, BAE ve Kuveyt’ten ikişer şehir seçtik. 2024, 2025 ve 2026 için dörder şehir var. Her şehri bir tam yıl sınadık. Aynı şehirde yıllar arası istikrar bu tasarımla ölçülemez.

## Karşılaştırma

Katalog koordinatları ve saat dilimiyle önce AzanAir tahminlerini kaydettik. Daha sonra her konum için bir yıllık takvimi tek istekle aldık. İstekler arasında en az 13 saniye bekledik. Her gün tarih, koordinat, saat dilimi, yöntem numarası, açı, süre, standart ikindi, sıfır dakika ayarları ve gün batımıyla akşam eşitliğini denetledik. Her iki hesapta akşam ile yatsı arasında tam 90 dakika var.

[Şehir bağlantıları ve sonuçlar](../site/calendar/review/gulf117.json) her vakit için sırasıyla birebir, ±1, ±2 ve ±3 dakikada eşleşen gün sayılarını içeriyor. `hits` AzanAir ile AlAdhan’ı, `independent` AzanAir ile PyEphem’i, `providerSolar` AlAdhan ile PyEphem’i karşılaştırır. `outliers` bir dakikayı aşan farklarda tarihi, vakti ve AzanAir’den sırasıyla AlAdhan ve PyEphem çıkarılınca kalan dakikaları verir.

PyEphem 4.2.1 ile basınç düzeltmesini kapattık. Güneş merkezinin −19,5° ve −50′ geçişlerini, meridyen geçişini ve öğle gölgesine bir cisim boyu eklenen ikindi kuralını kullandık. Yatsı için batışa 90 dakika ekledik. Bu son işlem, 90 dakikanın dinî veya gözlemsel gerekçesini sınamaz.

## Tekrar üretim

Derlemeden sonra boş özel dizinde `node research/gulf117-plan.mjs` tahminleri ve adresleri oluşturur. İndirilen yanıtları özel dizinde her kimlik için `ID.api.json` olarak sakladık. `python3 research/gulf117.py` ve ardından `node research/gulf117.mjs` çevrimdışı çalışır. Kaynak arşivi olmadan `node --test test/gulf117.test.mjs` sabit tahminleri ve özetleri denetler. Yanıtların kendisini yeniden doğrulamak için özel arşiv gerekir.

## Karar

Her vakitte 4.384 günün tamamı hem AlAdhan hem PyEphem karşısında ±1 dakika içinde. İkindide AlAdhan ile 1.867 dakika değeri birebir aynı. AzanAir 1.274 gün bir dakika erken, 1.243 gün bir dakika geç. PyEphem ile 4.286 gün birebir aynı. Sabit bir dakika eklemek veya çıkarmak diğer yöndeki farkı ikiye çıkarır. Hesaba müdahale etmedik. İki kontrol de [yerel takvimlerin](gulf100.md) yerine geçmiyor ve 132 çiftin puanlamasına girmiyor.
