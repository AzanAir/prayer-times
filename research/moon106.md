# Kısa gecelerde yatsı ve ertesi sabah

[Moonsighting Committee](https://www.moonsighting.com/how-we.html) yüksek enlemlerde gecenin yedide biriyle mevsimsel sınıra ilişkin gerekçesini açıklar. Buradaki yuvarlama eşiği AzanAir kararıdır. [22 yıllık takvimin adresleri ve sonuçları](../site/calendar/review/moon106.json) ile [kalan farklar](../site/calendar/review/moon106-residual.json) ayrı dosyalarda. Arşivdeki 20 önceki takvim kontrol grubu olarak tutuldu.

## Sınırın etkisi

[Kemi’de 16 Haziran 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Helsinki&lat=65.745001&lon=24.580835&method=0&both=true&time=0) gecenin yedide biri 4,83 dakikaydı. Eski hesap beş dakikadan kısa aralığı reddedip mevsimsel yatsıyı seçiyordu. Yatsı 02.25’e, ertesi sabah 01.34’ün sonrasına kalıyordu. Yuvarlanan ufuk geçişlerinden bulunan 34 dakikanın yedide biri beş dakikaya yuvarlanıyor. Yerel batışa eklenince 01.10 bulunuyor. Akşam üç dakika pay içerdiği için 01.08. Bu kadar kısa bir aralığı yerel kurumdan doğrulayın.

Bu işlem yalnız açık Genel ve beyaz şafak profillerinde, 60° kuzeyin üzerinde, yerel ufukla, en yakın enlem ve varsayılan yüksek enlem ayarlarında çalışır. Mevcut yatsı ertesi doğuşa ulaşmalı ve yuvarlanan gecenin yedide biri beş dakikaya yuvarlanmalı. Sabahın beş dakika sınırı ve kullanıcı tercihleri korunur. Başlangıçtaki 72 gecenin 66’sı önceki sabah düzeltmesiyle çözüldü. Kalan altısında da yatsı düzeltmesinden sonra gece denetimi geçti.

## Örneklem ve sınırlamalar

| Seçenek | Takvim | Yatsı mevcut | ±1 önce → sonra | ±3 önce → sonra |
|---|---:|---:|---:|---:|
| Genel | 16 | 5507 / 5844 | 5366 → 5378 | 5369 → 5384 |
| Beyaz | 6 | 2128 / 2191 | 2107 → 2113 | 2107 → 2113 |

Altı gece hem Genel hem beyaz seçenekle doğrulandı. Düzeltme bu altı gün incelenirken belirlendi. Diğer on Genel takvim, değişen günler tarandıktan sonra indirildi. Bu seçim nadir bir durumu sınar. Yıllık oranlar bütün kutup şehirlerini temsil etmez. İlk 20 kontrol takvimindeki 5933 mevcut yatsının hiçbirinde değişiklik olmadı. Boş hücreler başarı sayılmadı. Takvim farkları 24 saatlik saat üzerinden hesaplandı. Tarih ve sıralama ayrıca UTC dakikalarıyla kontrol edildi.

Genel seçenekte değişen 16 vaktin 15’i ±3 içinde. [Evenskjer’de 22 Mayıs 2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Oslo&lat=68.58491&lon=16.57546&method=0&both=true&time=0) 69 dakika fark dört dakikaya indi. Takvimdeki 00.35, yerel hesapta 00.37 olan akşamdan bile erken. Koordinatları veya akşamı kaydırmadık.

Kalan 123 Genel yatsı farkının 98’inde akşam için takdir kullanılıyor. Bunların 79’unda akşam ve yatsı sapmaları en fazla bir dakika farklı. Öncelik kutup kışı için takdir enleminin incelenmesi. Ayrıca 11 Genel satırda en kısa saat farkına göre yatsı akşamla aynı veya daha erken. Bunları eşleşme saymadık. Beyaz seçenekte 15 fark kaldı.

## Tekrar çalıştırma

Özel arşivde 105. adımın derlenmiş halini moon106/before altında koru. 105. adımın raporları bu sürüme sabitlendi. Derlemeden sonra sırasıyla research/moon106-sweep.mjs, research/moon106-latitudes.mjs, research/moon106.mjs ve research/moon106-residual.mjs dosyalarını Node ile çalıştır. Üçüncü adımda önceki bağımsız PyEphem taramasındaki ufuk geçişleri kullanılır. 16 gecede bağımsız yedide bir hesabıyla fark en fazla bir dakikaydı.

2025–29 boyunca 65° ve üstü mutlak enlemde 29 konum altı profille tarandı. 60° ile 65° kuzey arasındaki 136 konumda 248336 gece kontrol edildi. En kısa gece 136 dakikaydı. 8490 konum için dört mevsim tarihli ayrı taramada değişiklik olmadı.
