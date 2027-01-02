# Moskova’da 2022 yazından kışa imsak geçişi

[DUM RF'nin haziran ve temmuz çizelgelerinden](moscow90.md) sonra aynı şehir noktasını (629V5, 55.741469° K, 37.615561° D, Europe/Moscow) koruduk. [Ağustos](https://t.me/DUM_RF/424) afişi 4 Ağustos’ta yayımlanmış olsa da 1–3 Ağustos satırları var. Beş afişteki 918 hücreyi iki ayrı okumayla karşılaştırdık. Aktarım farkı yoktu.

## İki tahmini ayıran kanıt

2023–24 kuralını değiştirmeden önce beş ayın tahminini kaydettik. 27 Temmuz doğuşundan 115 dakika geriye gidip her gün bir dakika ekliyoruz. Bu saat ile sabahın 18° geçişinden geç olanı alıyoruz. Ağustosta 11 imsak standart hesaptan uzaklaştı. [Eylülde](https://t.me/DUM_RF/479) imsak her gün 15–20 dakika erken çıktı. Aynı geçişi 16° ile tekrar sınadık. Bu seçim için ağustos ve eylülü kullandık. Kalan üç afişi okumadan önce yeni tahminleri kaydettik.

| DUM RF | 18° imsak ±3 | 16° imsak ±3 | Altı vakit ±1 | Altı vakit ±3 |
|---|---:|---:|---:|---:|
| [Ağustos](https://t.me/DUM_RF/424) | 21/31 | 31/31 | 186/186 | 186/186 |
| [Eylül](https://t.me/DUM_RF/479) | 0/30 | 30/30 | 180/180 | 180/180 |
| [Ekim](https://t.me/DUM_RF/583) | 0/31 | 31/31 | 186/186 | 186/186 |
| [Kasım](https://t.me/DUM_RF/627) | 0/30 | 30/30 | 180/180 | 180/180 |
| [Aralık](https://t.me/DUM_RF/759) | 0/31 | 31/31 | 184/186 | 186/186 |

Son iki sütun 16° ve retain-close için. Standart nokta saatini denemeden en fazla bir dakika uzaktaysa koruyoruz. Beş ayda ±3 eşleşme 446’dan 918’e, birebir eşleşme 250’den 461’e çıktı. Mutlak farkı büyüyen vakit yok. Ayrı tuttuğumuz ekim–aralıkta ±3 eşleşme 276’dan 552’ye çıktı. Bu, aynı şehir ve kurumun farklı aylarındaki doğrulamadır.

## Bağımsız gökyüzü kontrolü

[PyEphem 4.2.1](moscow101.py) ile basınç sıfır, Güneş merkezi ve aynı koordinatlarda sabah geçişini çözdük. 19 Ağustos’ta 16° geçişi 02.46, afiş 02.47. Ertesi gün geçiş 02.50, afiş 02.49. Eylül–aralıkta 122 günün hepsinde 16° geçişi afişle aynı dakika veya bir dakika sonrasında. 18° ise 13–20 dakika önce. Açıları veriden çıkardık. Kurumun bu açıları ilan ettiğini varsaymıyoruz.

27 ve 31 Aralık’ta afişte 08.53, denemede 08.55 var. Bağımsız −50′ geçişi sırasıyla 08.59.22 ve 08.59.19. Aynı beş dakika payla 08.54 bulunuyor. İki gün için doğuş kuralını değiştirmedik.

31 Aralık ve [1 Ocak](https://t.me/DUM_RF/880) afişlerinde imsak 06.53’ten 06.39’a geliyor. Deneme 06.54 ve 06.39 üretiyor. Bu süreksizlik nedeniyle başka yıllara veya tüm Rusya’ya otomatik uygulamıyoruz. Kullanıcının ikindi seçimi korunuyor.

[Hesap](moscow101-plan.mjs) · [Girdi ve tahmin doğrulaması](moscow101.mjs) · [Vakit başına sayılar](../site/calendar/review/moscow101.json) · [Regresyon testi](../test/moscow101.test.mjs)
