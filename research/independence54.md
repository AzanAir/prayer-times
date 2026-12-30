# Diyanet ve Moonsighting puanları neyi doğruluyor?

[Ana hedef tablosu](../site/calendar/review/goal-matrix.csv) satır 2–7 ve 80–85 ile [konum dökümünü](../site/calendar/review/scope54.json) karşılaştırdık. [Hesap betiği](scope54.mjs#L22-L36) Diyanet’te Türkiye ve Almanya’yı, Moonsighting’de varsayılan hesabı kullanıyor. Her hücrede ilk sayı ±1, ikincisi ±3 dakika içinde kalan gün sayısıdır. Payda her vakit için aynıdır.

| Ana örneklem | Gün | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Diyanet 2027, 49 konum | 17.885 | 17.758 / 17.760 | 17.885 / 17.885 | 17.885 / 17.885 | 17.885 / 17.885 | 17.885 / 17.885 | 17.766 / 17.780 |
| Moonsighting 2026, Londra | 365 | 365 / 365 | 365 / 365 | 0 / 0 | 365 / 365 | 0 / 354 | 102 / 109 |

## Diyanet

[Ülke sayımlarında](../site/calendar/review/tolerance.csv) Türkiye 10, Almanya 39 konum. Her vakit toplamda ±3 dakikada %99’u geçiyor. [Marl-Hamm](../site/calendar/review/places.json) tek başına imsakta 240/365, yatsıda 260/365. Dünya için [750 konumun saat düzeltmeli ayrı tablosu](../site/calendar/review/verified-clocks.csv) kullanılıyor.

[İlk 78 şehirlik çalışmada](annual-2027.md#winnipeg) geliştirme verileri ve kış saatleriyle ayarlanmış 28 nokta var. [Şehir listesinde](../site/annual.js) aynı yılın Berlin ve yedi Türkiye şehri ana örneklemle örtüşüyor. Bunların sekizinin de ayarlandığını gösteren bir kayıt yok. [22,18° eşiği](profile-trial.md#threshold-replay) 2027 verisinden seçildi. Sonradan sınanan Pierrelatte, Saint-André-de-Rosans ve Pierre’de altı vaktin her biri 1.095/1.095 gün ±1 dakika içinde. Bu kontrol eşiğe özgü.

[Ayrı şafak kontrolünde](last-dawn.md#new-calendars-and-years) saatler görülmeden seçilen dört şehirde her vakit 1.460/1.460 gün ±1 dakika içinde. Aschaffenburg (7KQC6) ana örnekleme de dahil. Bu nedenle 365 günü ikinci kez saymıyoruz. Aynı kontrol için ikinci bir yaz takvimi doğrulanmadı.

## Moonsighting

[Londra geliştirme örnekleminde](moonsighting.md#calendar-replay) komitenin 2 numaralı seçeneği standart ikindi, kızıl şafak ve öğle ile akşam paylarını kullanıyor. [Aynı seçenekle](../site/calendar/moonsighting-2.csv) altı vakit de 365/365 gün ±1 dakika içinde. Bu dönüşüm aynı tarihlerdeki yöntem seçiminin etkisini gösteriyor. Ayrı Sydney denemesinde her vakit [ham saatte](../site/calendar/moonsighting-sydney.csv) 363/365, [iki yaz saati geçişi düzeltildiğinde](../site/calendar/moonsighting-sydney-local.csv) 365/365.

[2030’da sonradan açılan dört şehir](moon48.md) için [şehir ve yıl kayıtlarını](../site/calendar/review/moon48.json) topladık. Newcastle, Glasgow, Helsinki ve Dublin’de varsayılan hesabın ±3 dakika sonuçları sırasıyla imsak 1.460, güneş 1.460, öğle 0, ikindi 1.460, akşam 1.375, yatsı 449. Payda 1.460. Açık 2 numaralı seçenekte her vakit 1.460/1.460 gün ±1 dakika içinde. Bu dört takvim 2029 Stockholm incelemesinde belirlenen 60 saniye eşiğinden sonra okundu. Eşikli deneme Newcastle’da bir birebir eşleşmeyi kaybetti.

Diyanet’in ana örneklemi daha geniş, fakat geliştirme dönemini içeriyor. Moonsighting’de en güçlü ek kanıt, komitenin aynı seçenekle ürettiği saatlerin farklı şehir ve yıllarda tekrarlanabilmesi. Bu sonuçlar [kutup bölgelerine](moonsighting.md#polar-night) veya yerel kurumların tercihine genellenemez.
