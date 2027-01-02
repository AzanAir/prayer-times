# Kafsa · 2022–2026 Ramazan çizelgeleri

[Kafsa’nın 32 tam gününde](gafsa48.md) kullandığımız 314 m modelini değiştirmeden üç eski Ramazan dönemine uyguladık. 2022–24 için mart, nisan ve mayıs tahminlerini hesaplama tarafında karşılaştırma öncesi kaydettik. Kaynakları aktaran çalışma arkadaşı çizelgeleri daha önce bulmuştu. Bu geriye dönük bir sınamadır. [2025–26 satırları](inm89.md) yeniden kullanıldı.

## İki ayrı ölçüm

Aşağıdaki sayılar INM noktasında (34,421° K, 8,787° D) 30 günlük çizelgedeki birebir eşleşmelerdir. İmsak hatırlatması için hesaplanan sabah vaktinden on dakika çıkardık. İftar için hesaplanan akşam saatini kullandık. Kurumun sayfalarında sabah namazının başlangıcı veya yatsı yer almıyor.

| INM | Hatırlatma | İftar | İftar, 26TG9 |
|---|---:|---:|---:|
| [2022](https://www.meteo.tn/sites/default/files/2022-03/imsakia%20gafsa%201443.pdf#page=2) | 27 | 30 | 29 |
| [2023](https://www.meteo.tn/sites/default/files/2023-03/gafsa_2023.pdf#page=1) | 28 | 30 | 30 |
| [2024](https://www.meteo.tn/sites/default/files/2024-03/gafsa_2024.pdf#page=1) | 30 | 30 | 30 |
| [2025](https://www.meteo.tn/sites/default/files/2025-02/imsakia%20Gafsa.pdf#page=1) | 29 | 29 | 29 |
| [2026](https://www.meteo.tn/sites/default/files/2026-02/imsakia%20Gafsa%201447.pdf#page=1) | 30 | 29 | 29 |

İki konumda da 150 hatırlatma ve 150 iftarın tümü bir dakika içinde. İki konumu iki bağımsız takvim saymadık. İlk üç yılda düz ufukta INM noktasındaki 90 iftar zaten üç dakika içinde, ancak hiçbiri bir dakika içinde değildi. Burada 314 m varsayımı daha dar toleransta fark yaratıyor.

## Kaynak ve sınırlar

INM PDF’lerinin arama dizinindeki şehir başlığı ve çizelge satırlarını kullandık. Üç eski çizelgedeki 90 tarih ve 180 saatin iki aktarımı aynı. [2022 ikinci yüklemesi](https://www.meteo.tn/sites/default/files/2022-03/imsakia%20gafsa%201443_0.pdf#page=2) ayrıca sayılmadı. PDF sayfa görüntülerini doğrudan doğrulayamadık. Otuzuncu satırların varlığı ayın fiilen 30 gün sürdüğünü göstermez. Yerel radyonun güncel sayfasında 2027 başlığı altında 2026 dizinindeki tarihler göründüğü için bu sayfayı ayrı kanıt olarak almadık.

[Dernek yıllığındaki 314 m](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf#page=154) yüksekliği [önceki modeldeki](tunisia75.md) gibi ufuk çökmesine çevirdik. [Skyfield ile DE421](gafsa103.py) üzerinden aynı açılarda Güneş merkezinin yerel geçişleri bir dakikayı aşan fark vermedi. Bu hesap gözle görülen ufku ölçmüyor. 2022–24 yıllarının tamamına veya diğer vakitlere ilişkin yeni bir kural etkinleştirmedik. Katalog kimlikleri ve koordinatları korunuyor.

Özel arşiv ve derlenmiş paketle önce `python3 research/gafsa103.py /path/to/de421.bsp`, sonra `node research/gafsa103.mjs` çalıştırılır. [Tahminler](gafsa103-plan.mjs) · [Sayım](../site/calendar/review/gafsa103.json) · [Çevrimdışı test](../test/gafsa103.test.mjs)
