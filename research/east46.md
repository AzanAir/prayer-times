# Doha, Amman ve Kelantan’da yerel takvim seçimi

Aynı tarihleri ve referans saatlerini koruduk. İlk iki sayı ±3 dakikadaki eşleşmeleri, son iki sütun eşik dışına çıkan eski eşleşmeleri ve değişen eski birebir eşleşmeleri gösteriyor. Denemeler yalnız belirtilen vakitleri değerlendiriyor.

| Vakit | Varsayılan | Yerel seçenek | ±3 kaybı | Birebir kaybı |
|---|---:|---:|---:|---:|
| Doha akşam | 88/90 | 90/90 | 0 | 0 |
| Doha yatsı | 88/90 | 90/90 | 0 | 0 |
| Amman güneş | 0/3 | 3/3 | 0 | 0 |
| JAKIM yatsı, yalnız Kelantan için bölge hesabı | 4.177/4.380 | 4.380/4.380 | 0 | 0 |
| JAKIM yatsı, 12 bölgenin tamamında bölge hesabı | 4.177/4.380 | 4.380/4.380 | 0 | 100 |

## Katar

[Katar Takvim Evi 1447 Zilhicce duyurusu](https://mail.qatarch.com/public/uploads/orginal/documents/12%29%20DHUL%20HIJJA%20NEW%20BG%20AR%201447%20OK_compressed.pdf#page=1), doğu kıyısında kuzeyde El Hor ile güneyde El Vekre arasındaki şehirlerde tüm vakitler için Doha saatlerine başvurulabileceğini belirtiyor. [1446 duyurusu](https://www.qatarch.com/public/uploads/orginal/documents/12%29%20Dhul%20Hijja%201446%20H.pdf#page=1) ayrıca Mesaieed'i sayıyor. Belirli bir yıldaki ifadeyi ülke geneline taşımadık.

Bu açıklama Doha’nın takvimini ortak referans olarak kullanmaya izin veriyor. Her şehrin kendi koordinatına üç dakika ekleme kuralını doğrulamıyor. NPZJS'de `regionalProfile: "doha-evening"` ilk dört vakti korudu ve iki akşam vaktini de 90/90 gün bir dakikanın içine getirdi. [59 ek günde](regions45.md) her iki vakit ±3 dakika içinde zaten 59/59 iken ±1 dakika içinde 0/59'dan 59/59'a çıktı. Aynı tabloyu komşu şehirlerin bağımsız gözlemi olarak tekrar saymadık.

## Ürdün

[2026 bakanlık takvimindeki](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/%D8%A7%D9%84%D8%AA%D9%82%D9%88%D9%8A%D9%85_2026_%D9%83%D8%A7%D9%85%D9%84_-%D9%85%D8%B6%D8%BA%D9%88%D8%B7.pdf) 2–4 Ocak günleri için `calculateAmmanTimetableTrial` Marka noktasındaki güneş doğuşundan altı dakika çıkarıyor. Bu deneysel seçim [mayıs kontrolünde](sources45.md) ±3 dakikada 0/31'den 29/31'e ulaştı. 15 ve 16 Mayıs'ta arama dizinindeki saatten sırasıyla 10 ve 9 dakika geç kaldı. Takvim sayfasının görüntüsüne ulaşılamadığı için iki gün de sonuçta kaldı.

[Bakanlığın günlük çizelgesinin](https://awqaf.gov.jo/ar/Pages/PrayerTime) arama dizinindeki 9–18 Aralık 2026 satırlarında aynı deneme 10/10 güneş saatine bir dakika içinde uydu. Şehir seçimi görünmediğinden bunları ayrı bir kontrol olarak tuttuk. Ülke genelinde otomatik düzeltme için yeterli kanıt yok.

## Malezya

[Federal Müftülüğün açıklaması](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) Kelantan için 17° yatsı tanımını veriyor. [Bölge listesi](https://www.kelantanlibrary.gov.my/v4/images/download/aktiviti/20240311/imsakiyah.pdf#page=1) ve [JAKIM e-Solat](https://www.e-solat.gov.my/) takvimlerinde bölge kodu ayrıca önemli.

2026'daki 203 farkın 88'i KTN01, 115'i KTN02'de. Yalnız açı değişince 203 fark kapandı ancak ±1 dakikada 13, ±2 dakikada 41 eski eşleşme bozuldu. Bu iki bölgenin kesin kodu bilindiğinde yatsı için `calculateJakimHistoricalZone` sonucunu seçmek 668 ek birebir ve 717 ek ±1 dakika eşleşmesi verdi. Bu karşılaştırmada diğer on bölgenin şehir hesabına dokunmadık. Bu seçim kayıpları gördükten sonra yapıldığı için sonuçları diğer bölgelere genellemiyoruz.

[Diğer yılların mevcut karşılaştırmasında](../site/calendar/review/jakim-region-replay.json) 2022–25 ve 2027 için KTN01 ve KTN02'de ±3 dakikada 2.604/3.652’den 3.652/3.652’ye ulaşıldı. Eski birebir veya tolerans içindeki eşleşmelerde kayıp yok. 2027 verisi ayrı `calculateJakim2027Trial` yolunu kullanıyor. Bu ek kontrol aynı iki bölgeye ait. Diğer iller ve başka vakitler için otomatik geçişi doğrulamıyor.

[Sonuçlar](../site/calendar/review/east46.json) dizilerinde sırayla birebir, ±1, ±2 ve ±3 dakika sayıları var. `baseline` bölümünde JAKIM için tüm bölgeler, `kelantanZone` bölümünde iki bölge, `kelantanOnly` bölümünde yalnız açı değişikliği karşılaştırılıyor. Yerel arşivle derlemeden sonra `node research/east46.mjs`, doğrulama için `node --test test/east46.test.mjs` çalıştırılabilir.
