# Amman ve Zerka’da 177 günün karşılaştırması

[2025 takvimi](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3) Amman için imsak ve güneş doğuşunda Marka’yı, diğer vakitlerde Süveylah’ı esas alıyor. İki noktayı kullanan yerel denemedeki altı dakikalık marjların resmî kural olduğu doğrulanmadı. Sonuçlar Ürdün geneline taşınamaz. Karşılaştırma [2026 takviminin](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=157) ve 2025 takviminin arama dizinindeki metnine dayanıyor. Basılı sayfa görüntülerini doğrulayamadık.

[Önceki 42 tarihin](years47.md) 4’ü [96 günlük arşivde](../site/calendar/review/amman-month.json) de var. Böylece önceki toplam 134 farklı gün. 27 Şubat–6 Mart 2025, 1–6 Mart 2026 ve 1 Haziran–14 Temmuz 2026 aralıklarından 58 satırı yeniden okuduk. 13 tekrarda altı sütun da kayıtlarla aynıydı. 20 Haziran olması beklenen satırda tarih 2 Haziran olarak okunuyor. 26 Haziran’da aynı bölge etiketi iki kez geçiyor. İkisini ayrı tuttuk. Bu iki satırın ilk değerleri de denemede ±1 dakika içinde. Diğer birleşik satırlarda her sütunun ilk kaydını, 21 Haziran’da ters sütun sırasını kullandık. İlk ezan sütunu ölçüme girmedi.

| ±3 dakika | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Yeni 43 gün, yerel deneme | 43 | 42 | 43 | 43 | 43 | 43 |
| 177 gün, standart Ürdün | 176 | 0 | 176 | 176 | 168 | 177 |
| 177 gün, yerel deneme | 176 | 173 | 176 | 176 | 168 | 177 |
| Yerel deneme yüzdesi | 99,44 | 97,74 | 99,44 | 99,44 | 94,92 | 100 |

Yerel denemede ±1 dakika sayıları da aynı. Yeni 30 yaz gününde 180 vaktin tamamı ±1 dakika içinde kaldı. 177 günde standart yöntemin tam eşleşmelerinden, ±1 ve ±3 dakika içindeki sonuçlarından hiçbiri kaybolmadı.

## Sapmaların kaynağı

[3 Mart 2025 günü](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=144) ilk sekiz bölgenin yedisinde güneş doğuşu, komşu iki günün ortalamasından 50–52 dakika erken. Akabe’de fark sıfır. Bu karşılaştırma hesaplama modelinden bağımsız. Amman’da [3 Mart 2026](https://www.awqaf.gov.jo/ebv4.0/root_storage/ar/eb_list_page/التقويم_2026_كامل_-مضغوط.pdf#page=67) ile 2025’in diğer beş vakti aynı, doğuş 50 dakika farklı. 28 Şubat 2025’te benzer bir kopukluk var.

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/quick.html) ile kırılmayı kapatıp dizindeki dakika başında Güneş merkezinin geometrik yüksekliğini hesapladık. İki şüpheli 2025 doğuşunda Güneş ufkun 12,55° ve 12,68° altında. Denemeyle uyuşan doğuşlarda bu değer 1,85°–2,19°. 15–16 Mayıs 2026 doğuşlarında 3,92° ve 3,79°. Dokuz şüpheli akşamda yükseklik −0,20° ile +0,09° arasında, uyumlu akşamlarda −2,19° ile −1,91° arasında. Bu farklar yerel marjı bütün tarihlerde değiştirmeyi desteklemiyor.

Diğer üç sapmada 13 Ocak 2025 ikindi yüksekliği 24,49° iken bir gölge hesabı 23,07° veriyor. 2 Nisan 2026 öğle satırı meridyen geçişinden 4,79 dakika sonra. 17 Nisan 2026 imsak yüksekliği −20,01°, yöntem açısı −18°. Dizin okuması ile baskı hatasını ayıramadık. 16 sapmanın tamamını hesapta tuttuk. Kütüphane varsayılanı değişmedi.

Özel arşiv ve PyEphem 4.2.1 ile `node research/jordan48.mjs` çalıştırılır. [Özet, giriş özet değerleri ve 16 sapma](../site/calendar/review/jordan48.json) yalnızca sayımları, farkları ve astronomik ölçümleri içerir. Farkın işareti deneme eksi dizin şeklindedir.
