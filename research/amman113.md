# Amman · 2025 kışında 206 ek vakit

[Ürdün Bakanlığının 2025 takvimi](https://awqaf.gov.jo/EBV4.0/Root_Storage/AR/EB_Calendar/تقويم_2025_النسخة_الاخيرة.pdf#page=3) sabah ve doğuş için Marka’yı işaret ediyor. Tablo okumaları arama dizininden geldi. Bakanlık baskısını doğrudan doğrulayamadık. Altı dakikalık payın kurumsal dayanağı açık kalıyor.

1 Ocak–16 Şubat arasında 47 satırı inceledik. 1 Şubat olması beklenen satırda tarih 2 Şubat görünüyor. 6, 7 ve 13 Şubat satırlarında miladi tarih belirsiz. Bu dört satırı ayırdık. Önceki 31 ocak doğuşu ile 13, 18 ve 22 Ocak ve 5 Şubat’ın tam kayıtları kontrol edildi. Toplam 52 tekrar aynı dakikayı verdi. 28 ocak gününe beşer, 11 şubat gününe altışar vakit eklendi.

| Vakit | Yeni ±1, iki nokta | Birleşik ±3, iki nokta | Oran |
|---|---:|---:|---:|
| İmsak | 39/39 | 239/240 | %99,58 |
| Doğuş | 11/11 | 256/263 | %97,34 |
| Öğle | 39/39 | 239/240 | %99,58 |
| İkindi | 38/39 | 238/240 | %99,17 |
| Akşam | 39/39 | 230/240 | %95,83 |
| Yatsı | 39/39 | 240/240 | %100 |

[Önceki bakanlık incelemesi](amman75.md) ile sadece aynı kurumun farklı gün ve vakitlerini birleştirdik. [İftâ örneklemi](amman92.md) ayrı kaldı. Yeni 11 doğuşta şehir hesabı ±3 içinde hiçbir eşleşme vermedi. Marka eksi altı dakika denemesi 10 kez birebir, bir kez bir dakika farkla eşleşti. Bu sonuçlar Ürdün genelinde astronomik doğuşun kaydırılmasını desteklemiyor.

## 12 Ocak ikindisi

[Al-Ghad’ın 7317. sayısının ilk sayfasında](https://legacy.alghad.com/static/newspaper/2025/2025-01/2025-01-12.pdf#page=1) tarih, sayı ve alttaki altı saat görsel olarak kontrol edildi. İkindi 15.33, Bakanlık dizininde 15.24. Şehir ve iki nokta hesapları 15.33 veriyor. İki nokta hesabı diğer beş gazete saatiyle de aynı. Gazete şeridinde şehir adı yok. [13 Ocak’taki](jordan76.md) gibi Bakanlık dizinindeki farkı puanda tuttuk.

[Sayısal sonuçlar](../site/calendar/review/amman113.json) tarihleri, dizin satırlarını, eklenen vakitleri ve SHA-256 özetlerini içeriyor. Özel arşivle `node research/amman113.mjs`, arşivsiz `node --test test/amman113.test.mjs` çalıştırılır.
