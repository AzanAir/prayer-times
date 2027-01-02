# Kışın yalnız ikindiye takdir uygulamak

[Komitenin SSS sayfası §1.2](https://www.moonsighting.com/faq_pt.html) aynı boylamda, batış bulunana kadar 0,1° adımlarla enlemi azaltmayı açıklar. Bu tarif bütün vakitleri birden değiştirme gerekçesi sağlamaz. [Mevsimsel hesap açıklaması](https://www.moonsighting.com/how-we.html) sabah ve yatsı için ayrıca sınırlar verir. Aşağıdaki kış koşulları AzanAir’in temkinli uygulama seçimleridir.

## Sorun ve karşılaştırma

Kutup gecesinin hemen yanında Güneş doğup batabilir ama ikindi gölgesi kullanılamayabilir. Örneğin Kirovsk’ta 1 Ocak 2028 için eski Genel hesap 11.17 doğuş, 14.24 akşam ve 16.03 yatsı veriyordu. Yerel ufukla 12.17, 13.24 ve 15.04 bulunuyor. Standart ikindi 12.57, Hanefî ikindisi 13.00 olarak korunuyor. Her ikisi de tahmini.

[42 takvimdeki denemeler](../site/calendar/review/moon107-variants.json) kasım–şubat döneminde önceki akşam hesabının başka enleme taşındığı günleri kapsar. İki şafak seçeneği aynı şehir ve tarihi tekrarlayabilir.

- Mevcut tam gün aramasının adımını 0,1° yapmak standart ikindide 135 yeni ±3 eşleşme kazandırdı ancak 54 eşleşmeyi kaybettirdi. Hanefî ikindisinde karşılıkları 112 ve 47. Bu deneme kurumun yalnız batışı arayan kuralının birebir uygulaması değildir.
- İkindi tahminini alıp yerel günü sınır koymadan tekrar denemek standart ikindili iki sabahı ±3 dışına çıkardı.
- Seçilen çözüm 60° kuzeyin üzerinde, Güneş dik açıklığı −18° altında ve ardışık üç günün her birinde doğuş ve batış varsa yerel güne tahmini ikindiyi eklemeyi dener. Mevcut aralık ve sıralama kontrolleri başarısız olursa önceki sonuç korunur. Bu koşullar ilk arşiv incelenerek seçildi. Açık Genel ve beyaz şafak, varsayılan yüksek enlem ve en yakın enlem ayarları gerekir.

## Dört ek takvimle kontrol

Standart ikindi sonuçlarının özetleri yeni takvimler alınmadan önce kaydedildi. Dört takvimdeki 1461 günün 110’unda standart ikindi, 99’unda Hanefî ikindisi seçiliyken ufuk değişti. Her iki grupta da değişen tüm sabah, doğuş, akşam ve yatsı saatleri ±3 içine girdi. İkindi saati değişmedi. Aynı günler iki gruba da girebilir.

| Standart ikindi | Sabah | Doğuş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| 4 ek takvim | 1301/1310 | 1288/1296 | 1461/1461 | 1367/1461 | 1291/1299 | 1303/1312 |
| Genel, 28 takvim | 8970/9110 | 8425/8516 | 10229/10229 | 9501/10229 | 8418/8518 | 8946/9112 |
| Beyaz, 18 takvim | 5668/5770 | 5295/5358 | 6574/6574 | 6012/6574 | 5291/5353 | 5654/5768 |

[Adresler, özetler ve vakit bazında sonuçlar](../site/calendar/review/moon107.json). İlk satır diğer iki grubun içinde. Boş hücreleri o vaktin paydasından çıkardık. Takvim farkları 24 saatlik saat üzerinden ölçüldü. Tarih ve sıralamayı UTC dakikalarında ayrıca denetledik. Önceki 16 Genel takvimde yatsı 5384 yerine 5456/5507 ile %99,07’ye ulaştı. Geniş Genel örnekleminde %98,18. Kalan 166 farkın 41’i Longyearbyen, 37’si Sveagruva. Ana yöntem matrisine yeni başarı eklemedik.

## Bağımsız doğrulama ve yeniden çalıştırma

[2025–29 taraması](../site/calendar/review/moon107-sweep.json) 29 konumu kapsadı. Değişen standart ikindili 1916 ve Hanefî ikindili 1615 konum-günde iki ufuk geçişi de bağımsız PyEphem hesabıyla ±1 içinde kaldı. Akşamın üç dakika payı çıkarıldı. Üst üste binen yeni bir gece bulunmadı. 8490 konumu dört mevsim tarihinde ayrıca sınadık. Varsayılan ve kırmızı profillerin çıktıları iki taramada da aynı kaldı.

Özel arşivde moon107/before sürümü 106. adımdır. retain yerel ufku yeniden denemeyi tüm açık profillere genişletir. fine yalnız enlem adımını 0,1° yapar. both bu iki denemeyi birleştirir. solar.json, moon105 PyEphem taramasında aynı güne ait doğuşla ertesi kaydın önceki batışını eşler. Son batış aynı −50′ geometrik merkez ve sıfır basınçla ayrıca hesaplandı. Derlemeden sonra research dizinindeki moon107-variants.mjs, moon107.mjs ve moon107-sweep.mjs dosyalarını Node ile çalıştır. Önceden kaydedilen dört özeti moon107-freeze.mjs ile karşılaştır. Arşivsiz kontrol için derlenmiş paketle `node --test test/moon107.test.mjs` çalıştırılabilir.
