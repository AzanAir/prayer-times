# Kutup gündüzünde Hanefî ikindi

[Komitenin çift sütunlu formu](https://www.moonsighting.com/pray.php) aynı gün için hem Asr(S) hem Asr(H) yayımlıyor. Kızıl şafak ve Hanefî ikindi seçiliyken yerel doğuş ya da batış bulunamadığında kütüphane başka enlemden alınmış ikindiyi yerel gölgeyle değiştirmeyi deniyordu. Bu adımda tek gölge sabit yazılmıştı. 21 Haziran 2026 Tromsø örneğinde sonuç Asr(S) sütunundaki 17.58 idi. Düzeltme, kullanıcının seçtiği iki gölgeyle Asr(H) sütunundaki 19.30’u veriyor. Yerel gölge yalnızca öğle ve akşamın arasındaysa kabul ediliyor. Hesap açıklaması da aynı katsayıyı bildiriyor.

## Üç tam yıllık tablo

| Yer ve dönem | Önce ±3 | Sonra ±3 | Değişenlerde ±1 | Değişenlerde ±3 | Basılı ikindi ≤ öğle |
|---|---:|---:|---:|---:|---:|
| [Rovaniemi 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Helsinki&lat=66.507491&lon=25.696927&method=2&both=true&time=0) | 314/365 | 345/365 | 31/31 | 31/31 | 20 |
| [Tromsø 2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=true&time=0) | 237/365 | 308/365 | 71/71 | 71/71 | 8 |
| [Longyearbyen 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Arctic/Longyearbyen&lat=78.2186&lon=15.64007&method=2&both=true&time=0) | 121/365 | 250/365 | 102/129 | 129/129 | 4 |

Tüm [ikindi sonuçlarında](../site/calendar/review/moon73.json) ±3 uyum 672/1.095’ten 903/1.095’e çıktı. Birebir, ±1, ±2 ve ±3 eşiklerinin hiçbirinde mevcut eşleşme kaybı yok. Yıllık paydada 32 sıralama uyuşmazlığı dahil tüm günler korundu. 2027 değerleri sağlayıcının projeksiyonu. Bu karşılaştırma Londra’daki standart ikindi örneklemini değiştirmez. Güneşin doğmadığı günlerdeki takdir hâlâ açık.

## Bağımsız gölge denetimi

[JPL DE421](https://ssd.jpl.nasa.gov/doc/de421_announcement.pdf) ile her yerel günün görünür meridyen geçişini çözdük. Öğle yüksekliği h için birim cismin gölgesi cot(h). İki gölge eklendiğinde hedef yükseklik atan(1/(2+cot(h))) olur. [Bağımsız çözücü](shadow73.py) atmosferik kırılma eklemeden öğleden sonraki geçişi buluyor. Hedef 16 yay dakikasının altındaysa veya geçiş yoksa sonuç üretmiyor. Değişen 231 günde geçiş bulundu. 219'u yuvarlanmış dakikada birebir, tamamı bir dakika içinde. Longyearbyen’de 27 basılı ikindiyle iki dakikalık fark kaldı. Bunları sıfırlamak için ek bir pay tanımlamadık.

## Tekrar

- [Dört yıllık tarama](polar73.mjs) için değişiklik öncesi derlemeyle bir kez `node research/polar73.mjs --before` çalıştırılır. Bu işlem yerel başlangıç kayıtlarını oluşturur. Düzeltmeden sonraki derlemede `node research/polar73.mjs` ile karşılaştırılır.
- [2025–28 taraması](../site/calendar/review/polar73.json) mutlak enlemi en az 65° olan 29 katalog noktasında profil başına 42.369 gün içeriyor. Yalnızca red-hanafi seçeneğinde 26 konumun 4.919 ikindisi değişti. Diğer vakitler, standart method-2, Hanefî method-1 ve profilsiz Hanefî hesapları birebir korundu. Bu tarama regresyon kontrolüdür. Her nokta için kurum karşılaştırması yapılmadı.
- Özel arşivle `python3 research/shadow73.py de421.bsp > test-data/private/swarm/moon73/shadow.csv` ve `node research/moon73.mjs` çalıştırılır. Arşivsiz `node --test test/moon73.test.mjs` üç yıllık çizelgenin tüm yeni ikindi hesaplarını tekrar üretip sonuç özetlerini kontrol eder.

Bu deney tarihsel bir karşılaştırmadır. Beyaz şafak düzeltmesinden sonra eski method-1 kontrolünü tekrarlarken POLAR73_ENGINE ile o dönemin derlenmiş index.js dosyasını belirtin. Güncel beyaz şafak taraması polar85.mjs --white ile ayrı tutulur.
