# Moskova · Eylül 2023 ve Eylül 2024 kaynak denetimi

Rusya Müslümanları Dinî İdaresi (DUM RF) kendi kanalında Moskova ve Moskova bölgesi için iki aylık afiş yayımladı. Her iki görselde de ay, yıl, bölge ve yayımlayan kurumun adı yazıyor. Eylül 2024 afişi ayın üçüncü günü yayımlanmış olsa da 1 ve 2 Eylül satırlarını da içeriyor.

| Kurum yayını | Yayın tarihi, Moskova | İlk ve son gün | Gün | Vakit |
|---|---|---|---:|---:|
| [DUM RF · Eylül 2023](https://t.me/DUM_RF/1684) | 1 Eylül 2023, 07.00 | Cuma – Cumartesi | 30 | 180 |
| [DUM RF · Eylül 2024](https://t.me/DUM_RF/3205) | 3 Eylül 2024, 09.17 | Pazar – Pazartesi | 30 | 180 |

Rusça başlıkları izleyerek her gün için sırasıyla imsak (Фаджр), doğuş (Шурук), öğle (Зухр), ikindi (Аср), akşam (Магриб) ve yatsı (Иша) saatlerini aldık. Haftanın günü 2023 afişinde yatsıdan sonra, 2024 afişinde imsaktan önce geliyor. Haftanın gününü ve hicri tarihi vakit sütunlarına katmadık.

İki görseli önce satır satır okuduk. Ardından dakika hanelerini sütun sütun tekrar okuyup 360 değeri ilk aktarımla karşılaştırdık. Uyuşmazlık yoktu. Her satırda altı geçerli saat var ve vakitler artan sırada. Günler arasında aynı sütunun en büyük değişimi dört dakika. Bu denetim aktarımı kontrol eder. Tek başına kurumun kullandığı hesaplama kuralını veya diğer aylardaki uygulamasını belirlemez.

Kanal sayfaları ve kaynak görseller özel arşivde tutuluyor. Her yıl için ayrı düz metin dosyasında 1–30 Eylül sırayla, satır başına altı adet dört haneli yerel saat bulunuyor. Önceki ağustos dosyalarında ayrıca tutulan imsak sütunu bu iki dosyada ilk sütundur.

## Ağustos kuralını değiştirmeden eylülde sınama

Afişleri okumadan kaydedilen [tahminlerin](september72.mjs) SHA-256 özeti `9bc6b595d94ebdd48297044220292a901eafdafc24d82b7921842901233019c3`. İkinci kişi, ilk aktarımı görmeden her iki afişi tarihleriyle birlikte okudu. Tüm tarihler ve 360 saat aynı çıktı. [Karşılaştırma](../site/calendar/review/september72.json) 55,741469° K ve 37,615561° D konumunda standart ikindiyi kullanıyor.

| Vakit | Nokta ±3 dk | Moskova birebir | Moskova ±1 dk | Moskova ±3 dk |
|---|---:|---:|---:|---:|
| İmsak | 0/60 | 37/60 | 60/60 | 60/60 |
| Güneş | 0/60 | 35/60 | 60/60 | 60/60 |
| Öğle | 0/60 | 21/60 | 60/60 | 60/60 |
| İkindi | 60/60 | 45/60 | 60/60 | 60/60 |
| Akşam | 0/60 | 44/60 | 60/60 | 60/60 |
| Yatsı | 60/60 | 25/60 | 60/60 | 60/60 |

İki deneme modu eylülde aynı sonucu üretti. Hiçbir mutlak fark büyümedi. [Ağustos kontrolündeki](aug71.mjs) alternatif yatsı formülü 25 yerine 46 birebir sonuç verse de 2023’te dört, 2024’te on doğru sonucu bir dakika değiştirdi. İki seçenek de 60 günün tamamında bir dakika içindeydi. Nokta yatsısı korundu. Bu deneme iki ayın dışındaki tarihlere veya Rusya geneline taşınmadı.
