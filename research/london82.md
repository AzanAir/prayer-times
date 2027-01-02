# Londra M25 · 2024 artık yıl sınaması

[East London Mosque’un 2024 takvimi](https://www.eastlondonmosque.org.uk/news/elm-calendar-2024-now-available) için [başka bir sunucuda arşivlenen çizelgeyi](https://storage.googleapis.com/wp-static/wp-orphansinneed/2024/09/cc89bb3e-elmprayertimetable2024.pdf) inceledik. Her ayın başlığında East London Mosque ve London Muslim Centre yazıyor. Şubat sayfasında Londra ortak takvimi kaynak gösteriliyor. PDF’nin bütün sayfalarının caminin kendi sunucusundaki asılla aynı olduğunu doğrulayamadık.

[Caminin Ramazan sayfası](https://www.eastlondonmosque.org.uk/News/ramadan-timetable-2024) sahur bitişi ve iftarı London Unified Prayer Timetable’a dayandırıyor. 10 Mart–10 Nisan arasındaki 32 tarihte bu iki sütun PDF’deki imsak ve akşamla aynı. İki sınır tarihinin de bulunduğu bu kontrol 64 değeri doğruluyor. Aynı satırları tekrar saymadık.

## Yöntem

Her tarihte gün adını, sütun sayısını ve sıralamayı denetledik. Cemaat saatleri dışarıda. İmsak için Fajr Begins, ikindi için 1 Mithl ve 2 Mithl kullanıldı. Charing Cross ve Europe/London ile çalışan [yerel denemenin](../docs/regional-controls.md#london-inside-the-m25) 2025 kuralını, 2026’dan elde edilen süreleri değiştirmeden bir yıl geriye uyguladık. 29 Şubat’ın alacakaranlık süreleri 28 Şubat ile 1 Mart arasındaki orta değerlerden hesaplandı. Bu bir yerel takvim sınamasıdır. 18°/17° MWL yönteminin veya Southall kaynağının puanına katılmadı.

| 366 gün | Birebir | ±1 | ±2 | ±3 |
|---|---:|---:|---:|---:|
| İmsak | 236 | 364 | 366 | 366 |
| Güneş | 300 | 366 | 366 | 366 |
| Öğle | 317 | 366 | 366 | 366 |
| Tek gölge ikindi | 193 | 366 | 366 | 366 |
| Çift gölge ikindi | 158 | 365 | 366 | 366 |
| Akşam | 317 | 366 | 366 | 366 |
| Yatsı | 214 | 364 | 366 | 366 |

29 Şubat, 31 Mart ve 27 Ekim’de yedi değer de bir dakika içinde. İki dakikayı bulan beş farkı basılı satırlarla görsel olarak denetledik. 30 Ocak ve 9 Mayıs’ta hesaplanan akşam bir dakika erken ve yatsıya kadar geçen süre bir dakika kısa. 3 Nisan ve 11 Haziran’da doğuş bir dakika erken ve imsak ile doğuş arası bir dakika uzun. 16 Aralık’ta çift gölge ikindisi iki dakika erken. Bu son fark standart MWL hesabında da aynı. Tarih bazlı müdahale yapmadık.

## Tekrar

Özel dizin `test-data/private/swarm/london82/` içinde arşiv kopyası `elm.pdf` olarak saklandı. `python3 research/london82.py` pdfplumber ile başlangıçları çıkarır. Kurumun Ramazan sayfasında haftanın gününü ve tarihi denetleyerek 10 Mart–10 Nisan arasındaki 32 satırı `[ISO tarih, sahur bitişi, iftar]` biçiminde yerel gece yarısından itibaren dakika cinsinden kaydedin. `elm-web.json` boşluksuz tek JSON dizisi ve satır sonu içerir. Derlemeden sonra `node research/london82.mjs` dosya özetlerini denetleyip [sayımları](../site/calendar/review/london82.json) üretir. `test/london-unified.test.mjs` önceki 5.844 günlük hesap çıktısının özetini ve iki ikindi kuralında tarayıcı eşitliğini sınar.
