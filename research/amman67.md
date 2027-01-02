# Ürdün’de üç ocak sabahı için basılı gazete kontrolü

**Al-Ghad’ın üç sayısında da doğuş 07.03’ten 26–27 dakika sonra.** Gazetenin her sayısında birinci sayfanın üstündeki miladi tarihi ve sayı numarasını, ardından alt şeritteki **الشروق** (doğuş) hücresini PDF görüntüsünden okuduk. Bitişiğindeki **الفجر** (imsak) hücresini ayrı kontrol ettik. Alt şerit bankanın reklamında yer alıyor. Şehir adı ve veriyi sağlayan kurum görünmüyor. Bu yüzden gazete ayrı bir basılı tanık sağlıyor fakat doğrudan Amman için ikinci bir resmî kaynak sayılamıyor.

| Al-Ghad, 2026, sayfa 1 | Gazetede doğuş | 2026 Bakanlık dizini | 2025 Bakanlık dizini, aynı gün | Amman şehir hesabı | Marka eksi 6 dk |
|---|---:|---:|---:|---:|---:|
| [1 Ocak, sayı 7660](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-01.pdf#page=1) | 07.30 | 07.03 | 07.30 | 07.37 | 07.31 |
| [18 Ocak, sayı 7677](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-18.pdf#page=1) | 07.30 | 07.03 | 07.30 | 07.36 | 07.30 |
| [19 Ocak, sayı 7678](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-19.pdf#page=1) | 07.29 | 07.03 | 07.29 | 07.36 | 07.30 |

Gazete doğuşları üç günde de [2025 kurum dizinindeki](jordan60.md) saatlerle aynı. Önceden belirlenmiş [yerel deneme](amman62.md) gazete karşısında bir kez birebir, üç kez ±1 dakika içinde. Standart Amman hesabı ise gazeteden 6–7 dakika geç. Karşılaştırmada yalnızca miladi tarih kullanıldı. Örneğin 1 Ocak gazetede 11 Recep, bakanlık dizininde 12 Recep olarak görünüyor.

07.03 okumasını destekleyen ikinci bir kayıt elde edemedik. İlk iki günde 07.30’un dakika basamaklarının ters okunması olası bir açıklama. 19 Ocak’taki 07.29 bu açıklamaya uymuyor. Basılı bakanlık sayfasını görmeden kaynak hatasıyla metin çıkarma hatasını ayıramıyoruz. Üç eski kaydı da yerinde bıraktık. [Ocak 2026 kurum karşılaştırması](../site/calendar/review/jordan60.json) yerel denemede ±3 dakika için 27/30 olarak kaldı. Gazete günleri bu paydaya eklenmedi.

## 2–4 Ocak kontrolü

Aynı bankanın [2 Ocak, sayı 7661](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-02.pdf#page=1), [3 Ocak, sayı 7662](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-03.pdf#page=1) ve [4 Ocak, sayı 7663](https://legacy.alghad.com/static/newspaper/2026/2026-01/2026-01-04.pdf#page=1) şeritlerindeki altı vakti, bakanlığın Amman ve Zerka örneklemiyle karşılaştırdık. 18 vaktin 14’ü birebir, tamamı ±1 dakika içinde. Gazetede 2 Ocak akşamı bir dakika erken, 3 Ocak doğuşu bir dakika geç ve ikindisi bir dakika erken, 4 Ocak öğlesi bir dakika erken. Bu yakınlık şeridin Amman için makul bir kontrol olduğunu destekliyor. Üç günle tam kaynak veya şehir tespiti yapılamaz.

## Tekrar kontrol

Özel arşivdeki altı PDF’nin SHA-256 değerleri aşağıda. İlk sayfalar Ghostscript ile 144 dpi çözünürlükte görüntülendi. Derlenmiş kütüphanedeki `calculatePrayerEvents` ve `calculateAmmanTimetableTrial` hesaplarını [mevcut Amman incelemesindeki](jordan60.mjs) konum ve saat dilimiyle yeniden çalıştırdık.

| Sayı | SHA-256 |
|---|---|
| 7660 | `d8955dfd33610636812f27ac3439e0b00ec33a6c258daa7b56a7224f131e00d6` |
| 7661 | `f058b06dc8e0781ce6e2f2a42aca980fa8427b008f4b7034fa28c47849cf33ef` |
| 7662 | `418db12ccc23b3944738f7e5c377329aec07ba2b9a0170b02f6471982e01dbfc` |
| 7663 | `da22954dac03ed134953e227b731773920083a882afb7ebca759d3d2eeb790a5` |
| 7677 | `f35018705719ccd0bea46da55333c042db80c0923f7514c2c11d27cabc862833` |
| 7678 | `1d38ffdc31096b020695fefbafec7e8c95ab8549218668a45f9f16a306a35b32` |
