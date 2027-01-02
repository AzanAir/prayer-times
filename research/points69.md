# Sabit koordinatla yerel takvim karşılaştırması

[Sonuçlar ve dosya özetleri](../site/calendar/review/points69.json) ilk arşiv puanlarını değiştirmez. Katalog kimliğini veya konumu taşımadan aynı saatlerin nasıl hesaplandığını sınadık. Her vakit için eşikleri ayrı saydık. Aşağıdaki toplamlar korunan ve kaybedilen eşleşmeleri izlemek içindir.

## Tunus

Sekiz noktada 40 tam gün ve 28 ek akşam var. Başkent dışındaki yedi ilçe için 56 arşiv yanıtında tarih, il, ilçe, koordinatlar ve aktif kayıt durumunu kontrol ettik. [INM vakitleri](https://www.meteo.tn/horaire_gouvernorat/2026-03-20/365/638) ve [güneş çizelgesinin](https://www.meteo.tn/lever_coucher_gouvernorat/2026-03-20/365/638) 168 hücresi de arşivle aynı. Başkent için mevcut arşivi kullandık.

| Seçim | Birebir | ±1 | ±3 | Birebir kayıp |
|---|---:|---:|---:|---:|
| Standart | 144 | 250 | 264 | 0 |
| Yalnız Kafsa | 160 | 266 | 268 | 0 |
| Kafsa, Bizerte, Kayrevan | 168 | 268 | 268 | 0 |

[Kafsa’da](gafsa69.md) kurum noktasının rakım denemesi tek başına üç açık çifti örneklemde hedefe getiriyor. Bizerte’de sabah ve Kayrevan’da akşam birer ek ±1 kazanımı sağlıyor. Bu üç noktadaki kuralın geliştirilmesinde aynı günler kullanıldı. Genelleme için ayrı doğrulama gerekir. İkindi puanı standart tercihe aittir.

## Malezya

2026 için [JAKIM yıllık tablolarının](../site/calendar/review/jakim-direct.json), 2027 için [tarih aralığı kayıtlarının](../site/calendar/review/jakim-2027.json) özetlerini doğruladık. 3,0738° K ve 101,5183° D noktası [ilçe sınırlarında](https://github.com/atifmustaffa/malaysia-geojson/blob/master/malaysia.district.min.geojson) Petaling’e düşüyor. 2027’de [Petaling](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/PETALING.pdf) için SGR03 kullandık. [Hulu Selangor](https://www.muftiselangor.gov.my/wp-content/uploads/2026/11/HULU-SELANGOR.pdf) SGR01’dir. [Eşleştirme kontrolü](../site/calendar/review/selangor-codes.json) ilçe ve JAKIM saatlerini karşılaştırır.

| Yıl ve seçim | Birebir | ±1 | ±3 | Birebir kayıp |
|---|---:|---:|---:|---:|
| 2026 şehir | 6.801 | 20.708 | 26.077 | 0 |
| 2026 yalnız Kelantan yatsı | 7.469 | 21.425 | 26.280 | 0 |
| 2026 tam bölge | 24.178 | 26.280 | 26.280 | 590 |
| 2027 şehir | 7.249 | 21.828 | 26.074 | 0 |
| 2027 yalnız Kelantan yatsı | 7.918 | 22.550 | 26.280 | 0 |
| 2027 tam bölge | 23.001 | 26.280 | 26.280 | 703 |

[Kelantan yatsı seçimi](zone69.md) iki yılda da altı vaktin her birinde 4.380/4.380 sonucu ±3 dakika içine getiriyor. Tam bölge hesabı ±1 hedefini de yakalıyor. Şehir hesabında birebir olan 1.293 vakit bir dakika değişiyor. İki seçenek ayrı kalmalı. Bunlar daha önce incelenen takvimlerin tekrarlarıdır. Bağımsız yeni takvim olarak sayılmadılar.

Derlemeden sonra özel arşivle `node research/points69.mjs`, ham verilere ihtiyaç duymadan `node --test test/points69.test.mjs` çalıştırılır.
