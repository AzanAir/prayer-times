# Moonsighting · Kısa gecelerde sabah vakti

[Komitenin yöntem açıklaması](https://www.moonsighting.com/how-we.html) yüksek enlemlerde gecenin yedide birini ele alır. [Takvim formundaki](https://www.moonsighting.com/pray.php) seçenekler için kullanılan tam adresler ve kaynak özetleri [sonuçlarda](../site/calendar/review/moon105.json) yer alır. Aşağıdaki uygulama sınırlarını AzanAir belirledi.

General ve beyaz şafak profillerinde 60° kuzeyin üzerinde, yerel doğuş geçerliyken, en yakın enlem ve açı ayarlarında önceki batışla o sabahki doğuşu kullandık. Enlem ile üç komşu günün en düşük Güneş deklinasyonu toplamı 84° üstünde olmalı. Sveagruva'da dört gün kötüleştiği için bu koşulu ilk veriyi gördükten sonra seçtik. Doğuştan gecenin yedide birini çıkarıp mevsimsel alt sınırı uyguladık. Fark en fazla bir dakikaysa veya doğuşa beş dakika kalmıyorsa eski saati koruduk. Varsayılan profil değişmedi.

| Örneklem | Yayımlanmış sabah | ±1 önce → sonra | ±3 önce → sonra |
|---|---:|---:|---:|
| İlk 8 şehir | 2347 | 1839 → 2039 | 2110 → 2153 |
| Ek 4 şehir | 1236 | 1004 → 1110 | 1128 → 1145 |
| Toplam | 3583 | 2843 → 3149 | 3238 → 3298 |

Her şehir-yıl bir kez sayıldı. İlk grupta seçenek 0, ek grupta indirilen seçenek ve her ikisinde standart ikindi kullanıldı. 4384 günün 801'inde sabah değeri yoktu. Değişen 333 sabahın 331'i ±3 içinde kaldı. Longyearbyen 25 Ağustos 2027'de 20 yerine 8 dakika, Kirkenes 26 Temmuz 2028'de 9 yerine 4 dakika erken. Bu alt örneklem tüm yöntem için başarı göstermiyor.

Dört ek takvimi indirmeden önce [ilk tahmini](../site/calendar/review/moon105-first.json) sabitledik. Rovaniemi, Kiruna ve Norilsk'te iki veya üç dakika kalan üç günü gördükten sonra mevcut beş dakika sınırını uyguladık. Bu nedenle son sürümün değerlendirmesi tamamen kör değil.

29 kuzey konumunda 2025–2029 boyunca değişen 3268 günün tamamı PyEphem ile bağımsız hesaplanan yedide bir saatine ±1 içinde uydu. Bu kontrol takvim uyumunu ölçmez. 15 dakikayı aşan 72 değişimde gece API'sindeki 66 çakışma çözüldü, [altısı açık](../site/calendar/review/moon105-nights.json). 8490 konum için kontrol dört mevsim tarihiyle sınırlı.

## Tekrar çalıştırma

Özel arşiv ve 104. adımın derlenmiş çıktısı gerekir. İlk tahminin özeti ilk sürümle moon105-freeze.mjs üzerinden üretildi. Güncel sürümü derledikten sonra PyEphem 4.2.1 ile research/moon105.py dosyasını önce normal ardından --sweep ile çalıştır. Node ile research dizinindeki moon105.mjs, moon105-control.mjs, moon105-boundary.mjs, moon105-nights.mjs ve moon105-sweep.mjs dosyalarını çalıştır. Arşivsiz regresyon kontrolü için derleme sonrası `node --test test/moon105.test.mjs` yeterli.
