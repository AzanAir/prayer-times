# Southall, Mart 2025 · basılı çizelge ve Londra karşılaştırması

Darussalam’ın Mart 2025 çizelgesi, [2026 sonuçlarında](london51.md) gördüğümüz ortak Londra takvimiyle yakınlığı bir önceki yılda da gösteriyor. Mart 2025’te MWL Londra ofisiyle karşılaştırılabilen 180 vaktin 179’u, Somers Town ile 186 vaktin 184’ü aynı dakika. Geri kalanların tamamı bir dakika farklı. Bu benzerlik hangi kurumun hangi veriyi kullandığını göstermiyor.

## Kaynağın kapsamı

[Darussalam iletişim sayfası](https://www.darussalamcentre.org/contact) UB2 5NS adresini, 020 8616 0047 telefonunu ve darussalamcentre.com alan adındaki kurumsal e-postayı veriyor. Aynı telefonun bulunduğu Mart 2025 belgesinin [ilk kopyası](https://darussalamcentre.com/wp-content/uploads/2025/02/Ramadan-Timetable-2025.pdf) ve [ikinci kopyası](https://darussalamcentre.com/wp-content/uploads/2025/02/Ramadan-Timetable-2025-1.pdf) arama dizininde okunabildi. 1 Ocak 2027’de doğrudan dosya istekleri iki bağlantıda da 404 döndürdü. Çalışma iki belgenin dizinlenmiş metinlerine dayanıyor. Güncel sayfa veya özgün PDF görüntüsü doğrulanamadı.

Her iki metinde de Gregoryen ayın 31 günü, haftanın günleri ve altı başlangıç saati aynı. Her günü bir kez saydık. Cemaat vakitlerini ve hicri gün sütununu dışarıda bıraktık. 30 Mart’taki yaz saati geçişini Europe/London ile işledik. Özel arşivdeki iki metinden alınan alanların birlikte SHA-256 özeti `0742e0fcc0aaaa5c34a5acf9d02f1578d20eb9603eeec9e75fef5d5d314b45f0`.

## Sonuçlar

| Karşılaştırma | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Somers Town, birebir | 31 | 31 | 31 | 31 | 31 | 31 | 29 |
| MWL Londra ofisi, birebir | 30 | 30 | 29 | 30 | 30 | 30 | 30 |
| Southall MWL, ±3 dakika | 31 | 0 | 2 | 0 | 31 | 31 | 0 |
| Londra denemesi, birebir | 31 | 23 | 26 | 25 | 24 | 25 | 16 |
| Londra denemesi, ±1 dakika | 31 | 31 | 31 | 31 | 31 | 31 | 31 |

[Somers Town Mart 2025](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf#page=3) ortak Londra çizelgesini kaynak gösteriyor. Darussalam, 21 ve 22 Mart yatsılarında bir dakika daha geç. Bu iki yatsı [MWL Londra ofisinin çizelgesinde](https://www.mwllo.org.uk/wp-content/uploads/Ramadan-2025-Updated-1.pdf) Darussalam ile aynı. Ofisin 1–30 Mart arasında tek farkı, 13 Mart doğuşunun bir dakika erken olması. Ofisin imsak sütununu ve Somers Town’ın tek gölge ikindisini [önceki incelemedeki](london54.md) gibi aldık. İki kurumun takvimleri daha önce test edildiği için bu tarihler bölgesel örnekleme tekrar eklenmemeli.

Southall posta kodu merkezinde (51,497428° K, 0,399292° B) standart MWL hesabını ve mevcut Londra denemesini ayrı çalıştırdık. Yerel denemede 1, 4, 5, 10 ve 11 Mart ikindileri önceki birebir sonuçtan bir dakika erkene kayıyor. Diğer 24 ikindi birebir eşleşmeye geçiyor. Altı vakitte de ±1, ±2 veya ±3 içindeki hiçbir eşleşme kaybolmuyor. Çizelgede hesaplama yöntemi belirtilmediğinden bu ayı genel 18°/17° başarısına katmadık. Otomatik seçim veya genel MWL ayarı için değişiklik önermiyoruz.

## Yerel ikindiyi koruma denemesi

İkindi için Southall noktasını, diğer vakitler için ortak Londra hesabını koruyunca Mart 2025 ve Aralık 2026’da altı vakit de her gün ±1 dakika içinde. İki ayda da nokta hesabına göre hiçbir mutlak fark artmadı. 2026 yılının tamamına aynı kural uygulandığında ise üç dakika sınırındaki sonuçlar 354, 352, 359, 358, 352 ve 352. Hiçbiri %99’a ulaşmıyor. Aralık ayını yıl toplamına ikinci kez eklemedik.

[63 sapmanın tamamı](../site/calendar/review/southall71.json) 13 tarihte toplandı. Bu 63 vakitte MWL Londra ofisi ve East London Mosque, denemeyle bir dakika içinde uyuşuyor. İki birebir kayıp 3 Haziran akşamı (+2) ve 19 Eylül sabahı (+21). [Önceki kontrolde](london60.md) 3 Haziran’ın altı vakti 1 Haziran’la, 19 Eylül’ün altı vakti 7 Eylül’le aynıydı. Hatanın hangi aşamada oluştuğu belirsiz. Satırları değiştirmedik. Aynı satırlar paydada kaldı.

Özel arşivle `node research/southall71.mjs`, ham verilere ihtiyaç duymadan `node --test test/southall71.test.mjs` çalıştırılır.
