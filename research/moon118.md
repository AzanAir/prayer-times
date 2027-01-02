# Yerel ufukta çok kısa geceler

[Komite açıklaması](https://www.moonsighting.com/how-we.html) yüksek enlemlerde yedide bir yaklaşımını anlatır. [SSS §1.2](https://www.moonsighting.com/faq_pt.html) doğuş veya batışın olmadığı günler için enlem aramasını ayrıca açıklar. Burada denediğimiz beş dakika alt sınırı AzanAir’in sıralamayı koruma kararıdır. Komitenin veya yerel kurumun bunu kural olarak yayımladığını doğrulamadık.

## Kemi, 17–18 Haziran 2027

[Genel şafak çizelgesi](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Helsinki&lat=65.745001&lon=24.580835&method=0&both=true&time=0) yatsıyı 01.13 ve sonraki sabahı 01.31 veriyor. Yerel hesabımızda 01.11 batışı ve 01.35 doğuşu arasında 24 dakika var. Gecenin yedide biri yaklaşık 3,43 dakika. Beş dakikadan kısa aralığı reddeden eski hesap mevsimsel sınıra dönünce yatsı 02.31’e, sabah önceki gün 23.24’e kayıyordu. Yeni sonuçlar 18 Haziran yerel saatinde sırasıyla 01.14 akşam, 01.16 yatsı, 01.20 hatırlatma, 01.30 sabah ve 01.35 doğuş. Bu kısa aralık için yerel dinî kuruma danışılmalı.

## Sınırlar

- Genel ve beyaz şafakta, standart veya Hanefî ikindisiyle, 60° kuzeyin üzerinde, en yakın enlem ve varsayılan yüksek enlem ayarında çalışır. İki günün de ufku yerel olmalıdır.
- Yuvarlanan batış ve doğuş arasındaki sürenin yedide biri beş dakikadan kısa bir değere yuvarlanmalı. İki uçtaki beşer dakika ve on dakikalık hatırlatma için gecenin 20 dakikadan uzun olması gerekir.
- Yatsı doğuşa ulaşıyorsa batıştan beş dakika sonrasını kullan. Önceki gece kuralının uygulandığı sürekli sivil alacakaranlıkta sabah önceki batışa veya öncesine düşüyorsa doğuştan beş dakika öncesini kullan. Her ucu ayrı kontrol et. Hatırlatma sabahtan on dakika öncedir.
- Yerel ufuktan takdir ufkuna geçişlerde bu yöntem yeterli olmayabilir. Örneğin Kemi’de 18–19 Haziran ayrı bir durum. Gece sırası için `calculateCheckedOvernightEvents` kullanın.

## Ölçümler

[54 takvim, kaynak bağlantıları ve farklar](../site/calendar/review/moon118.json). Standart ikindi ve Hanefî ikindisini iki kez saymadık. Eksik vakitleri dışarıda bıraktık. Yalnız takvim karşılaştırması saat üzerinden, sıra kontrolü UTC dakikaları üzerinden yapıldı.

| Seçenek | Vakit | Mevcut | ±1 önce | ±1 sonra | ±3 önce | ±3 sonra |
|---|---|---:|---:|---:|---:|---:|
| Genel | Sabah | 10659 | 9925 | 9933 | 10464 | 10475 |
| Genel | Yatsı | 10660 | 10270 | 10276 | 10412 | 10428 |
| Beyaz | Sabah | 6722 | 6275 | 6277 | 6612 | 6615 |
| Beyaz | Yatsı | 6720 | 6508 | 6512 | 6596 | 6604 |

[108. turdaki](moon108.md) ilk 28 Genel takvimde yatsı 8952’den 8964/9112’ye çıktı. Daha geniş tablonun paydası farklı. Önceki 50 takvimde değişen 28 kayıt ve tahminler kaydedildikten sonra istenen dört takvimdeki 10 kayıt ±3 içine girdi. Toplam 20 kayıt ±1 içinde. Değişen hiçbir kayıt daha önce ±3 içinde değildi. Son dört takvim Kemi 2028, Boden 2029, Haparanda 2027 Genel ve Kemi 2025 beyaz seçenekleridir. Yılları değişiklik görülen tarihlerden seçtik. Bu takvimler rastgele örneklem değildir.

[Tarama](../site/calendar/review/moon118-sweep.json) 29 konumu 2025–29 boyunca ve 8490 konumu dört mevsim tarihinde altı seçenekle kontrol etti. Her Genel ve beyaz seçenekte 24 yatsı ve 14 sabah değişti. Bu sayı ile çizelgelerdeki 38 kaydın aynı olması tesadüf. Tarama takvim seçeneklerini birleştirmiyor. Önceki PyEphem ufukları üzerine aynı beş dakika aralığı konduğunda sapma en fazla bir dakika. Her değişiklikte yatsı hatırlatmadan önce. Varsayılan ve kızıl şafak sonuçları aynı kaldı.

## Tekrarlama

Özel arşivde 117. tur derlemesi moon118/before altında. Önceki incelemeyi yeniden üretmek için moon108 betikleri bu derlemeyi kullanır. Yeni tahminleri kaydetmek için derlemeden sonra `node research/moon118-plan.mjs` kullanıldı. Dört takvim 18 saniye arayla alındı. Özel arşivle `node research/moon118.mjs` ve `node research/moon118-sweep.mjs` çalıştırılır. Kaynak arşivi olmadan `node --test test/moon118.test.mjs` tahminleri, sayımları ve Kemi örneğini denetler.
