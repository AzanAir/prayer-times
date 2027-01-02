# Körfez · Bahreyn kitabındaki iki açı ve yerel takvimler

[Mısır fetvasının](https://www.dar-alifta.org/ar/Fatwa/Details/13816/فتوى-دار-الإفتاء-المصرية-في-توقيت-الفجر) sabah açısı için kaynak gösterdiği kitabın [taranmış 22. sayfası](https://archive.org/download/book_tawqit/waq7.pdf#page=22) imsak için 19,5°, yatsı için 17,5° veriyor. Kitapta Bahreyn emirinin baskı talimatının bulunması bu açıların güncel resmî yöntem olduğu anlamına gelmiyor. Kitabın basım yılı için takvim yılını kullanmadık.

[Ocak](https://archive.org/download/book_tawqit/waq7.pdf#page=65) ve [Temmuz](https://archive.org/download/book_tawqit/waq7.pdf#page=71) 1990 tabloları Manama için 26,24° K, 50,58° D veriyor. İki bağımsız aktarımda 372 saatin tamamı uyuştu. Gün sayısını iki kez saymadık. Asia/Bahrain saat diliminde aynı gün ve noktada iki hesap yalnız yatsıda ayrışıyor. 17,5° denemesi için kütüphanedeki egypt açı çifti kullanıldı. Kurum ilişkisi çıkarılmadı.

| Ay | Akşam–yatsı | 90 dakika ile fark | ±3 gün | 17,5° ile fark | ±3 gün |
|---|---:|---:|---:|---:|---:|
| Ocak | 77–80 dk | +10…+13 | 0/31 | 0…+1 | 31/31 |
| Temmuz | 83–88 dk | +2…+7 | 9/31 | 0…+1 | 31/31 |

## Bahreyn’de konum farkının etkisi

[4 Ağustos 2021 komite açıklamasında](https://scia.gov.bh/MediaCenter/pressRelease/4Aug2021.aspx) sabah ve doğuş için Dilmunia’nın doğu ucu, diğer vakitler için Salman'ın batı ucu belirtiliyor. [31 Temmuz açıklaması](https://scia.gov.bh/MediaCenter/pressRelease/31July2021.aspx) yatsı için 18° bildiriyor. Sabah için aynı açıyı kullanmak ayrı bir araştırma varsayımıdır.

[2025 Ramazan kitapçığının](https://www.islam.gov.bh/wp-content/uploads/2025/03/MOIA-Emsakia-Booklet-E-2025.pdf#page=5) 29 gününü WBTPP ve iki yaklaşık noktada tekrar hesapladık. [Bahreyn açık veri dizinindeki Dilmunia](https://www.data.gov.bh/explore/dataset/geographical-locations-of-landmarks/api/?flg=ar-001) ve [Salman harita noktası](https://mapcarta.com/N12999818580) komitenin kesin istasyonları değildir. Körfez seçeneğiyle Manama’da imsak 5–6 dakika erken, yatsı 13–14 dakika geç. İki ayrı noktada imsak 6–7 dakika erken, yatsı 14–15 dakika geç. 18°/18° kontrolünde her iki yerleşimde de tüm vakitler ±3 içinde. İki nokta kullanıldığında öğle ±1 uyumu 26’dan 29 güne yükselirken yatsı 29’dan 17 güne düşüyor. Bu denemeyi otomatik hesaplamaya taşımadık.

## Diğer şehirler

[Önceki çalışmanın](gulf48.md) aynı tarihleri ve takvimlerini kullandık. [Yeni tabloda](../site/calendar/review/gulf100.json) 14 satır var. Aynı satırların farklı ayarlarını ek veri saymadık. Karşılaştırılan beş şehirde 870 ayrı gün vardı. Umman’ın 24 konum-günü ilk çalışmada korunuyor.

- Kuveyt’te kuwait ile 60 günün altı vakti de ±3 içinde. Dubai’de dubai ile 42 günün 40’ında ikindi bu aralıkta. Diğer beş vakitte 42/42.
- [Mekke’nin 1448 takviminde](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9) Ramazan olarak işaretlenen 29 günde 120 dakika kullanmak Ümmü’l-Kurâ yatsısını 326/355’ten 355/355’e çıkarıyor.
- Doha’da aynı 384 günde hem akşam hem yatsı qatar nokta hesabıyla 382/384, NPZJS katalog kuralıyla 384/384. [İki akşamın ayrı incelemesi](qatar73.md) bulunuyor.

Bu sonuçlar [AlAdhan 8](https://aladhan.com/calculation-methods) yazılım seçeneğinin bir ülkede resmen benimsendiğini göstermiyor. Kullanıcının seçimi korunuyor. Gulf bölgesel hedefi açık.

Özel arşivle derlemeden sonra node research/gulf100.mjs ile tekrar üretilebilir. node --test test/gulf100.test.mjs ham takvimleri gerektirmeden tahmin özetlerini, hesaplayıcı açıklamasını ve yöntem ayrımını denetler.
