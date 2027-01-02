# Moskova · kışın öğle payı

DUM RF'nin üç aylık afişini iki ayrı okumayla karşılaştırdık. 558 hücrede aktarım farkı yoktu. Ocak 2023 afişi 2 Ocak’ta yayımlanmış olsa da 1 Ocak satırını içeriyor. [Tahminleri](moscow77.mjs) puanlamadan önce, önceki sonbahar ve kış denklemleriyle kaydettik. Hangi ayda hangi kuralın kullanılacağını karşılaştırmadan sonra seçtik. Sonuçlar geriye dönük ve yalnız Moskova 629V5 için geçerli.

| Afiş | Standart ±1 | Deneme birebir | Deneme ±1 | Deneme ±3 |
|---|---:|---:|---:|---:|
| [2023-01](https://t.me/DUM_RF/880) | 62/186 | 114/186 | 186/186 | 186/186 |
| [2023-12](https://t.me/DUM_RF/2161) | 62/186 | 83/186 | 185/186 | 186/186 |
| [2024-12](https://t.me/DUM_RF/3458) | 62/186 | 68/186 | 175/186 | 186/186 |

Aralıkta kasım kuralı, ocakta yakın saatleri koruyan kış kuralı kullanıldı. Ocak 2023’te nokta yatsısı korunmasaydı bir birebir eşleşme kaybolacaktı. Seçilen ayarlarda hiçbir mutlak fark büyümedi. Standart ikindi ile karşılaştırdık. Hanefî seçiminde aynı noktanın iki gölge hesabının korunduğunu ayrıca sınadık.

## Öğle farklarının tamamı

Aşağıdaki sayılar hesap eksi afiş, dakika cinsinden. İkinci hesap [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) meridyen geçişine beş dakika ekliyor. Saniyeleri yuvarlamadan karşılaştırdık.

| Tarih | Deneme | DE421 + 5 dk |
|---|---:|---:|
| 2023-12-31 | -2 | -1.670 |
| 2024-12-03 | -2 | -1.534 |
| 2024-12-10 | -2 | -1.520 |
| 2024-12-12 | -2 | -1.596 |
| 2024-12-14 | -2 | -1.650 |
| 2024-12-16 | -2 | -1.686 |
| 2024-12-20 | -2 | -1.721 |
| 2024-12-22 | -2 | -1.727 |
| 2024-12-24 | -2 | -1.732 |
| 2024-12-26 | -2 | -1.741 |
| 2024-12-28 | -2 | -1.757 |
| 2024-12-30 | -2 | -1.786 |

Aralık 2023 ve 2024’te yuvarlanmış öğle ile bağımsız geçiş artı beş dakika arasında en çok 28,8 saniye var. On iki farkın tümü bağımsız hesapta da aynı yönde. Takvimin payı veya yuvarlama kuralını resmî açıklama olmadan kesinleştiremiyoruz.

Bir dakika ekleme deneyi 12 farkı ±1 içine alıyor. Ancak 2023’te 14, [2025’te 31](https://www.dummo.ru/files/praytime2025.pdf#page=12) ve [2026’da 30](https://new.dumrf.ru/vremia-molitv) birebir eşleşmeyi değiştiriyor. 2024 aralığına özel bir kural eklemedik.

[Altı vakit için kontrol](../site/calendar/review/moscow77.json) 93 günün her birinde bağımsız Güneş konumu hesabıyla denemeyi de karşılaştırıyor. En büyük fark akşamda yaklaşık 72 saniye. Bu ayrı bir geometri kontrolü. Kurum saatiyle deneme arasındaki en büyük fark iki dakika.

Özel arşivle derlemeden sonra `python3 research/moscow76.py /path/to/de421.bsp 77` ve ardından `node research/moscow77.mjs` çalıştırılır.

## Takvim sınırları

[Regresyon taraması](../test/moscow77.test.mjs) 2020–2027 arasındaki 2.922 günün 1.311’inde iki hesap seçeneğinin de standart ve Hanefî ikindiyi sırasıyla ürettiğini, diğer vakitleri aynı tuttuğunu ve vakit sırasını koruduğunu doğrular. Kapsam dışındaki 1.611 gün hata verir. Bu tarama yazılımın tarih sınırlarını ölçer. 1.311 günün hepsinde yeni bir resmî takvim karşılaştırması yapıldığı anlamına gelmez.
