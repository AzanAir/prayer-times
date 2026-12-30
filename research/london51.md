# Londra'da 2026 takvimlerinin kaynağı

[Darussalam Southall](https://www.darussalamcentre.org/prayer-times?month=6&year=2026) kendi konumunda MWL 18°/17° kullandığını belirtiyor. [MWL Londra ofisi](https://www.mwllo.org.uk/prayer-times-2/) aylık tablolar yayımlıyor. [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) M25 içinde ortak saatler, güneş için erken, akşam için geç vakit ve Hizbul Ulama gözlemlerine dayalı imsak ile yatsıyı açıklıyor. [London Unified Prayer Timetable](https://londonsalahtimes.com/technical/) bu bölgesel takvimin teknik esaslarını veriyor.

**Southall’ı yerel yayın karşılaştırması olarak tutuyoruz.** 2026 saatleri, genel MWL açı hesabının doğruluğunu ölçmek için güvenilir bir referans oluşturmuyor. Southall'ın veya ofisin veriyi hangi kuruluştan aldığını gösteren bir beyan doğrulayamadık.

## Üç yayında 365 gün

Ofisin açık ay menüsünden Ocak–Kasım tablolarını ve Southall'da eksik yedi ayı okuduk. Önceki [Aralık](mwl48.md) ve [dört aylık](north46.md) kayıtları yeniden kullandık. Tabloların tarih ve haftanın günü sütunlarını doğruladık. Cemaat saatleri dışarıda. [East London Mosque](https://www.eastlondonmosque.org.uk/prayer-times) 2026 için tek gölge ikindisini kullandık. [Önceki çalışmada](calendar-audit.md#london-unified-prayer-timetable) 2027 için ELM ve LUPT birebir örtüştü. Bu nedenle bu iki yayını bağımsız gözlemler olarak toplamadık.

| ELM ile birebir, 365 gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Londra ofisi | 362 | 363 | 361 | 364 | 364 | 365 |
| Southall | 350 | 350 | 352 | 351 | 350 | 350 |

Ofiste 2.179/2.190 saat aynı. Yalnız 7 Nisan imsak üç dakikayı aşıyor ve on dakika geç. Southall'da 350 günün altı vakti de aynı. Kalan 15 günde 87 fark var. [28 ve 29 Kasım](https://www.darussalamcentre.org/prayer-times?month=11&year=2026) akşamı 148 dakika geç görünüyor. Bu satırlar da ölçüme dahil. Ofis ile Southall doğrudan karşılaştırıldığında 2.092/2.190 aynı.

## İki farklı hesap, aynı tarih ve yayın

| ±3 dakika, 365 gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Ofis, MWL | 0 | 364 | 0 | 365 | 326 | 0 |
| Ofis, Londra denemesi | 364 | 365 | 365 | 365 | 365 | 365 |
| Southall, MWL | 3 | 27 | 0 | 358 | 351 | 0 |
| Southall, Londra denemesi | 354 | 352 | 359 | 357 | 352 | 352 |

Londra denemesi 2026 ELM saatleri kullanılarak geliştirildi. Yayınlar bu kadar örtüştüğü için bu kontrol bağımsız bir yıl doğrulaması sağlamıyor. Ofisin yerel saatleri ile [Minhaj portalının aynı tarihteki farkı](mwl48.md) ayrıca korunuyor. Genel MWL ayarını değiştirmedik.

[Özet ve farklı tarihler](../site/calendar/review/london51.json) için `node research/london51.mjs` özel arşivi gerektirir. `node --test test/london51.test.mjs` özel saatler olmadan hesapları ve sayımları kontrol eder.
