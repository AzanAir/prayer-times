# Gece yarısı güneşinden önceki son yerel akşam

[Komite açıklaması](https://www.moonsighting.com/how-we.html) yüksek enlemlerde yedide bir yaklaşımını, [SSS §1.2](https://www.moonsighting.com/faq_pt.html) enlem aramasını anlatıyor. Bu kaynaklardan belirli bir akşam için beş dakika kararı çıkarılamaz. Aşağıdaki sınır AzanAir’in takdiridir.

## Hangi yatsı değişti?

Ertesi gün batış olmayınca o günün tamamı başka bir enleme taşınabiliyor. Buna rağmen önceki batışla ertesi doğuşun ikisi de gerçek olabilir. [Önceki kontrolün](moon118.md) Genel ve beyaz şafak, 60° kuzey üzeri, en yakın enlem ve varsayılan yüksek enlem koşullarını koruduk. Geceyi yerel batıştan ertesi yerel doğuşa kadar yuvarlanmış UTC dakikalarıyla ölçüyoruz. Süre 20 dakikayı aşmalı ve yedide biri beş dakikadan kısa bir değere yuvarlanmalı.

Ertesi sabah için başka bir enlem kullanıldığında eski yatsı hem gerçek doğuşa hem de takdir edilen sabaha ulaşırsa batıştan beş dakika sonrasını sınadık. Bu saat sabah hatırlatmasından önce kalmalı. Takdir edilen sabahı değiştirmedik. Gerçek doğuşa göre geç kalan sabahlarla ilgili sınırlama aşağıdadır.

## Takvimler

[Özet, tahmin özetleri ve takvim bağlantıları](../site/calendar/review/moon119.json). İlk 54 takvimden sonra altı tahmini önceden kaydettik. Standart ve Hanefî ikindileri ayrı ayrı denetlendi. Ortak yatsıyı bir kez saydık.

| Örnek | Şafak | Tarih | Eski mutlak fark | Yeni mutlak fark |
|---|---|---|---:|---:|
| Pajala | Beyaz | 30 Mayıs 2025 | 146 | 3 |
| Haparanda | Genel | 14 Haziran 2025 | 77 | 3 |
| Haparanda | Genel | 14 Haziran 2029 | 77 | 3 |
| Murmansk | Genel | 20 Mayıs 2025 | 70 | 6 |
| Tromsø | Genel | 17 Mayıs 2027 | 67 | 5 |
| Posio | Genel | 9 Haziran 2028 | 76 | 3 |
| Kiruna | Genel | 26 Mayıs 2029 | 73 | 6 |
| Tornio | Beyaz | 14 Haziran 2026 | 162 | 3 |
| Harstad | Beyaz | 21 Mayıs 2026 | 138 | 5 |

Son altı satır yeni takvimler. Hepsi iyileşti, ikisi ±3 içinde. Önceki üç satırın üçü de ±3 içine girdi. Genel yatsı 11.671’den 11.674/11.919’a, beyaz 7.255’ten 7.257/7.378’e yükseldi. ±1 kazancı yok. Eksik satırlar paydaya girmedi. Kalan farkları azaltmak için akşam ile yatsıyı aynı dakikaya çekmedik.

## Gerçek doğuş ve gece sırası

[Beş yıllık taramada](../site/calendar/review/moon119-sweep.json) 29 konumu 2025–29 arasında taradık. Genel seçenekte 764 çakışma 738’e, beyazda 765 çakışma 738’e indi. Her profili ayrı saydık. Değişen yatsılar bağımsız PyEphem batışı artı beş dakikaya en çok bir dakika uzak ve doğuştan en az 17 dakika önce. Varsayılan ve kızıl profiller aynı kaldı. 8.490 konumun dört mevsim tarihli kontrolünde değişiklik yok.

[130 yaz geçişinde](../site/calendar/review/moon119-dawn.json) önceki günün akşamı yerelken bugünkü doğuş başka bir enlemden geliyor. Genel seçenekte takdir doğuşu fiziksel doğuştan 28–52 dakika, sabah ise 11–41 dakika sonra. Gece sırası denetimi ayrı bir hesap yolu kullanıyor. 19 tarihi reddetti, 111 tarihte döndürdüğü sabah ise fiziksel doğuştan 15–130 dakika sonra kaldı. Başarılı sıra denetimi fiziksel doğuşu kanıtlamıyor.

Açık profillerde `explainPrayerEvents` ile alınan `details.fajr.localSunriseUtcMinute` varsa takdir sabahı gerçek doğuşa ulaşmış demektir. Hesaplayıcı yerel kuruma başvurulmasını öneriyor. Bu 130 tarih için gerçek doğuştan önceki yedide bir ve en az beş dakika koşulunu ayrıca sınadık. 94 gecede 20 dakikayı aşan aralık, fiziksel doğuş öncesi sabah ve yatsı sonrası hatırlatma birlikte mümkün. Bu sayım bir takvim uyumu ölçüsü değildir. Kalan 36 gecede yatsı zaten fiziksel doğuşa ulaşıyor veya sonrasına kalıyor.

## Tekrarlama

118. tur çıktısı özel arşivde moon119/before altında korundu. Önceki betikler bu çıktıyı okur. Yeni altı tahmin `node research/moon119-plan.mjs` ile kaydedildikten sonra istekler arasında en az 18 saniye beklendi. Özel verilerle sırasıyla moon119.mjs, moon119-sweep.mjs ve moon119-dawn.mjs çalışır. Ham takvimler olmadan `node --test test/moon119.test.mjs` yeni tahminleri, sayımları, uyarıyı ve örnek saatleri denetler.

[Ek sabah denemesi](../site/calendar/review/moon119-trial.json) için `node research/moon119-trial.mjs` kullanılır. Yukarıdaki 94 geceyi 60 takvimle kesiştirince şafak seçenekleri dahil 35 satır var. Dört satırda basılı vakitler eksik. Kalan 31 satırda iki sütun sırasıyla sabah ve doğuştur. Yerel doğuşu ve önceki geceyi kullanınca ±3 içinde sabah 0’dan 18’e, doğuş 0’dan 7’ye çıktı. Hiçbir fark büyümedi. Yine de 13 sabah en az 117 dakika farklı. Bu bir araştırma denemesidir.
