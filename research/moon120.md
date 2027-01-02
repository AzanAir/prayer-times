# Gece yarısı güneşinden önceki son doğuş

[Komite açıklaması](https://www.moonsighting.com/how-we.html) yüksek enlemlerde yedide bir yaklaşımını, [SSS §1.2](https://www.moonsighting.com/faq_pt.html) enlem aramasını anlatıyor. Buradaki geçiş koşulları ve beş dakika sınırı AzanAir’e aittir. Güneş doğup aynı gün batmadığında doğuşu başka bir enleme taşımak, sabah namazının başlangıcını yerel doğuştan sonraya bırakabiliyordu.

## Geçiş kararı

[Önceki taramadaki](moon119.md) 130 yaz geçişinde Genel sabah yerel doğuştan 11–41 dakika sonraydı. 2025–29 döneminin 94 geçişinde yerel geceye hem yatsı hem hatırlatma hem sabah sığıyor. Örneğin 18 Mayıs 2027 Tromsø’da önceki yatsı 00.30, hatırlatma 00.40, sabah 00.50 ve yerel doğuş 00.55. Bu kadar kısa aralıkları yerel kurumdan doğrulayın.

- 60° kuzeyin üzerinde Genel ve beyaz şafakta en yakın enlem ve varsayılan yüksek enlem ayarları gerekir. Önceki, bugünkü ve sonraki Güneş dik açıklıklarının en küçüğü ile enlem toplamı 84° üstünde olmalı.
- Takdir sabahı gerçek doğuşa ulaşmışsa ve önceki akşam yerelse, akşamın üç dakika payını çıkar. O batış ile yerel doğuş arasındaki yuvarlanmış UTC dakika farkını kullan.
- Gece 20 dakikadan uzun olmalı. Doğuştan gecenin yedide birini, en az beş dakika geriye git. Sabahın on dakika önündeki hatırlatma önceki yatsıdan kesinlikle sonra kalmalı. Üç sabah kaydını birlikte değiştir. Takdir akşamı, öğle ve ikindi aynı kalır.
- Açıklamada `restoredLocalSunrise` bu kararı gösterir. Doğuş yerel, sabah ve hatırlatma takdirdir. Genel seçenekte kalan 36 gecede yatsı zaten gerçek doğuşa ulaşmıştı. Sabah değişmedi. Bunlarda `localSunriseUtcMinute` uyarısını ve yerel kurumun takvimini dikkate alın.

## Sonuçlar

[Beş yıllık tarama](../site/calendar/review/moon120-sweep.json) 29 kutup konumunda Genel için 94, beyaz için 95 sabah değiştirdi. İkindi tercihlerinin ikisinde de aynı sonuç alındı. Değişen vakitlerde hem doğuş hem de aynı kuralla bulunan sabah bağımsız PyEphem ufuklarıyla en fazla bir dakika farklı. Genel profilde doğuş 54, sabah 58 kez birebir. Her değişiklikte gece sırası denetimi ve günlük hesap aynı üç sabah kaydını veriyor. Bu kontrol yedide birin dinî gerekçesini doğrulamaz. Eski 738 yatsı–sabah çakışması ayrı kaldı. Varsayılan ve kızıl profiller değişmedi. Dört mevsim tarihinde 8.490 konumda altı seçeneğin hiçbirinde fark çıkmadı.

[66 yıllık takvim ve kaynak bağlantıları](../site/calendar/review/moon120.json). Değişen 41 sabah kaydının dördünde vakitler basılmamış. Geri kalan 37 kayıtta iki sütundaki 74 fark da azaldı. Önceden ±3 içindeki hiçbir saati kaybetmedik. İki ikindi seçeneğini iki kez saymadık. Genel ve beyaz aynı tarihleri içerebilir.

| Şafak | Vakit | Mevcut | ±1 önce | ±1 sonra | ±3 önce | ±3 sonra |
|---|---|---:|---:|---:|---:|---:|
| Genel | Sabah | 13174 | 12287 | 12300 | 12966 | 12980 |
| Genel | Doğuş | 12149 | 11551 | 11552 | 11999 | 12005 |
| Beyaz | Sabah | 8040 | 7514 | 7521 | 7920 | 7927 |
| Beyaz | Doğuş | 7471 | 7099 | 7099 | 7383 | 7386 |

Tahminler kaydedildikten sonra altı ayrı takvim alındı. Apatitı, Tromsø, Rovaniemi, Evenskjer, Kiruna ve Novıy Urengoy’da her iki fark da azaldı. Yeni altı imsağın üçü, doğuşun ikisi ±3 içinde. Bütün örneklemde değişen 16 imsak hâlâ 117–128 dakika farklı. Kayıp vermemek, hedefi tutturmak için yeterli değil. Çalışma Londra’daki sabit karşılaştırmayı değiştirmiyor.

## Tekrarlama

119. tur derlemesi özel arşivde moon120/before altında tutulur. Derlemeden sonra `node research/moon120-plan.mjs` altı tahmini kaydetti. Takvim istekleri arasında en az 18 saniye beklendi. Özel verilerle `node research/moon120.mjs` ve `node research/moon120-sweep.mjs` raporları üretir. `node --test test/moon120.test.mjs` ham veri olmadan da tahminleri, gece sırasını ve eski takvim özetlerini doğrular. Önceki tam yıl kontrollerinde yalnızca belgelenmiş üç sabah kaydının farklarını geri alarak eski özetlerin de tutmasını şart koştuk.
