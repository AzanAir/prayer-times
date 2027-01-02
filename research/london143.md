# Londra M25 · 2023 takvimi

[East London Mosque’un 2023 çizelgesinin arşiv kopyası](https://oin.storage.googleapis.com/upload/www.orphansinneed.org.uk/other/elm_prayer_timetable_2023.pdf) 12 ayı, 365 günü ve iki ikindi kuralını kapsıyor. [Şubat sayfasında](https://oin.storage.googleapis.com/upload/www.orphansinneed.org.uk/other/elm_prayer_timetable_2023.pdf#page=2) Londra ortak takvimi kaynak gösteriliyor. PDF başka bir sunucuda. Caminin [Ramazan sayfası](https://www.eastlondonmosque.org.uk/news/ramadan-timetable-2023) 21 Mart–21 Nisan arasındaki 32 günün imsak ve iftarını doğruluyor. 26 Mart yaz saati geçişi dahil bu 64 değeri ikinci kez saymadık. Diğer sütunların tamamını caminin kendi sunucusundan doğrulayamadık.

pdfplumber ve pypdf ile çıkarılan 2.555 başlangıç dakikası aynı. Ay başlıkları, tarihler ve vakit sırası kontrol edildi. Cemaat saatleri dışarıda. [2024 denemesinde](london82.md) olduğu gibi hesap noktası Charing Cross, saat dilimi Europe/London. Mevsimsel sürelerin 2026 verilerinden hesaplanan 21 dayanak noktası değişmedi.

| Vakit | M25 birebir | M25 ±1 | M25 ±2 | Genel MWL ±3 |
|---|---:|---:|---:|---:|
| İmsak | 255 | 358 | 365 | 0 |
| Doğuş | 318 | 365 | 365 | 365 |
| Öğle | 314 | 365 | 365 | 0 |
| İkindi tek gölge | 199 | 365 | 365 | 365 |
| İkindi çift gölge | 162 | 365 | 365 | 365 |
| Akşam | 312 | 365 | 365 | 312 |
| Yatsı | 212 | 358 | 365 | 0 |

Yedi imsak ve yedi yatsı tahmini iki dakika erken. Diğer 2.541 vakit en fazla bir dakika farklı. 26 Mart ve 29 Ekim’de yedi değer de bir dakika içinde. Yerel denemeye yalnız 2023 tarih desteği eklendi. Genel MWL yönteminin veya Southall karşılaştırmasının puanı değişmedi.

[Toplu sonuçlarda](../site/calendar/review/london143.json) tarihli farklar ve kaynak dosyası özetleri var. Özel arşivle research/london143.py ve derlemeden sonra node research/london143.mjs kullanılır. İkinci kontrol için kurum sayfasındaki 32 tarihi yerel gün başlangıcından itibaren dakika cinsinden imsak ve iftarla birlikte elm-web.json dosyasında sakladık. Ham veriler pakete dahil edilmez.
