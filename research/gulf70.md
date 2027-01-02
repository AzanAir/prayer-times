# Körfez · 19,5° ve 90 dakika için cihaz ayarı ve basılı takvim kontrolü

Kullanıcının iki parametreyi birlikte seçebildiği bir saat kılavuzu bulduk. Bu ikiliyi resmen benimsediğini açıklayan ve denetlenebilir bir takvim yayımlayan kurum doğrulanamadı. Bu nedenle aşağıdaki sonuçlar Körfez yöntemi için bölgesel başarı oranına eklenmedi.

## Saat kılavuzundaki ayrım

[Casio 3448 İngilizce kullanım kılavuzunda](https://www.casio.com/content/dam/casio/global/support/manuals/watches/pdf/34/3448/qw3448_EN.pdf#page=5) kullanıcı tanımlı seçenekte sabah açısı 10° ile 20° arasında yarım derecelik adımlarla ayarlanabiliyor. Yatsı için sabit 90 dakika ile yalnız Ramazan’da 120 dakikaya çıkan seçenek ayrı. Böylece kullanıcı 19,5° ve sabit 90 dakikayı birlikte seçebiliyor. Adlandırılmış Mısır seçeneği 19,5° ve 17,5°, Mekke seçeneği ise 18,5° ve 90/120 dakika. [Fransızca kılavuzun arşiv kopyası](https://www.audentia-gestion.fr/Casio/PDF/qw3448.pdf#page=4) aynı ayrımı içeriyor. İki dil aynı cihazı anlatıyor ve bağımsız takvim kanıtı sağlamıyor. Kılavuzdan bu ayarın [AlAdhan 8](https://aladhan.com/calculation-methods) için kaynak olduğu veya bir şehirde otomatik seçildiği çıkarılamaz.

## Dammam ve Doha’da doğrudan karşılaştırma

Kütüphanenin `gulf` ayarını iki başka yöntem için daha önce okunan altı vakitli takvimlerle karşılaştırdık. Yeni olan bu hesaplama karşılaştırması. Günleri ve kurumları ikinci kez saymadık. Konumu, takvim gününü ve saat dilimini değiştirmedik. Akşamdan sonra her gün 90 dakika uyguladık. Dammam için ayrıca Ramazan ayrımını gösterdik.

- [Kral Fahd Kompleksi, Dammam, 1448](https://qurancomplex.gov.sa/files/prayer-calendar-1448-dammam.pdf). HARGS, 26,43442° K, 50,10326° D, Asia/Riyadh. [Önceki okuma](umm55.md) 16 Haziran 2026–5 Haziran 2027 arasında 355 güne ait. [Basılı Ramazan sayfasında](https://qurancomplex.gov.sa/files/prayer-calendar-1448-dammam.pdf#page=9) 8 Şubat–8 Mart 2027 arasında akşam ve yatsı arası 120 dakika. Diğer 326 günde 90 dakika.
- [Katar Takvim Evi, Doha, Muharrem 1444](https://www.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20Moharram%20Wall%201444.pdf#page=5). NPZJS, 25,251557° K, 51,564826° D, Asia/Qatar. [Dizinlenmiş metin kontrolünde](doha65.md) 30 Temmuz–27 Ağustos 2022 arasındaki 29 günde akşam ve yatsı arası 90 dakika. [El-Arab’ın 4 Eylül 2010 tarihli haberi](https://alarab.qa/pdf/20100904_1283547600-10844.pdf#page=2) yerel imsakiyelerin farklı takvimlere dayanabildiğini bildiriyor. Bu haberden herhangi bir açı veya günlük vakit alınmadı.

Hücrelerde ±1 ve ±3 dakikada eşleşen gün sayıları sırasıyla gösteriliyor. Sabah, namazın başlangıcıdır.

| Takvim | Gün | Sabah | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Dammam, Ramazan dışında | 326 | 0/0 | 324/326 | 326/326 | 326/326 | 323/326 | 323/326 |
| Dammam, Ramazan | 29 | 0/0 | 29/29 | 29/29 | 29/29 | 29/29 | 0/0 |
| Doha, Muharrem | 29 | 0/0 | 29/29 | 29/29 | 29/29 | 0/29 | 0/29 |

19,5° hesabı Dammam’da 4–7, Doha’da 6–7 dakika erken. Yatsının sabit 90 dakika olduğu günlerle sınırlayınca da sabah için ±3 dakika içinde tek bir eşleşme yok. Sabah ile güneş doğuşu arasındaki hesaplanan süre Dammam’da 94, Doha’da 13 günde basılı süreden altı dakikadan fazla uzun. Bu günlerde iki vakti aynı miktarda kaydırmak ikisini birden ±3 dakika içine getiremez.

[Eski Bahreyn takvimi](gulf67.md) ve [Mısır karşılaştırması](gulf59.md) da parametrelerin ayrı ayrı tuttuğu durumlar gösteriyor. Bu örnekler seçili kurum ve tarihler hakkında bilgi veriyor. Başka bir takvimin bu kuralları birlikte kullanma ihtimalini dışlamıyor.

Yerel tekrar için `node test-data/private/swarm/gulf70/replay.mjs` kullanıldı. Dammam PDF’sinin ve Doha satırlarının SHA-256 değerleri önceki çalışmalara göre kontrol edildi. Ham takvimler ve tekrar aracı özel arşivde kalır.
