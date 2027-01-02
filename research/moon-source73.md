# Moonsighting · Londra 2026 karşılaştırmasında hangi tercih seçildi?

**Sabit takvim, standart ikindi ve kızıl şafak tercihine karşılık geliyor.** Kütüphanedeki karşılığı `method: "moonsighting"`, `madhab: "standard"` ve `moonsightingProfile: "method-2"`. Londra için bunları otomatik seçmiyoruz. Aynı şehirdeki bir kullanıcı farklı ikindi veya yatsı tercihiyle başka bir takvimi izleyebilir.

## Kaynaktan satıra

[Komite formu](https://www.moonsighting.com/pray.php) ve [formun gönderim kodu](https://www.moonsighting.com/assets/js/apple_map.js) üzerinden seçenek değerlerini kontrol ettik. [Yıllık takvimi](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) aynı açık parametrelerle tekrar aldık.

| Parametre | Formdaki anlamı |
|---|---|
| `year=2026`, `tz=Europe/London` | 2026 yerel takvim yılı |
| `lat=51.521648`, `lon=-0.1067255` | Katalogdaki 5ZFPR karşılaştırma noktası |
| `method=2` | Formda Şafiî, Malikî ve Hanbelî seçeneği. [Komitenin açıklamasına](https://www.moonsighting.com/how-we.html) göre öğle gölgesine bir cisim boyu eklenen ikindi ve kızıllığın kaybolmasıyla yatsı. |
| `both=false` | İki ikindiyi birden yazdırma kapalı. Bu tabloda `Asr(S)` ve `Isha(S)` başlıkları var. |
| `time=0` | 24 saat biçimi |

Yeni HTML dosyasının SHA-256 özeti `1f4436a31739152898b6fcc69085512ce89bf0457365b4fe9d30c39e5c272100`. Önceki dosyayla bayt bayt aynı. Tarih ve haftanın günü kontrolünden sonra 365 × 6 hücrenin tamamı sabit CSV ile birebir uyuştu. Her satırda saat düzeltmesi sıfır. Yeniden indirme aynı örneklemi doğruluyor. Yıllık paydaya yeni tarih eklemedik.

## Aynı takvimle üç hesap

Aşağıdaki her hücrede 365 günden **±1 / ±3 dakika** içinde kalanları gösteriyoruz. Tüm satırlarda standart ikindi seçili.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Varsayılan | 365/365 | 365/365 | 0/0 | 365/365 | 0/354 | 102/109 |
| `general-standard` | 365/365 | 365/365 | 365/365 | 365/365 | 365/365 | 102/109 |
| `method-2` | 365/365 | 365/365 | 365/365 | 365/365 | 365/365 | 365/365 |

[Varsayılan hesapta](../src/methods.ts) öğle ve akşam ek payı sıfır. Her iki açık profilde de komitenin belirttiği beş dakikalık öğle ve üç dakikalık akşam payı var. Londra'da varsayılan öğle takvimden 4–5 dakika, akşam 2–4 dakika önce. Yalnız bu iki payı değiştirmek ±3 dakikada 376 eşleşme kazandırıyor, hiçbir farkı büyütmüyor.

[Profil seçimi](../src/index.ts) `method-2` için kızıl şafağı etkinleştiriyor. Varsayılan ve `general-standard` ise [General eğrisini](../src/vendor/adhan/Astronomical.ts) kullanıyor. Kızıl şafak seçimiyle ±3 dakikada 256 yatsı daha eşleşiyor. Toplam 1.558/2.190’dan 2.190/2.190’a çıkıyor. Birebir yatsı sayısı 81’den 342’ye çıkarken önceden tam eşleşen dört tarih bir dakika uzaklaşıyor. 12 ve 17 Mayıs’ta hesap bir dakika geç, 1 ve 13 Temmuz’da bir dakika erken. [Yakın saatleri koruma denemesinin](moon60.md) 331 birebir yatsı sonucu da tekrarlandı. `method-2-previous-night` ve `method-2-local-asr` bu noktada aynı 2.190 saati veriyor. İlgili deneme koşulları 55° K’den başlıyor.

## Genel şafağın yorumu

Formda ilk sıradaki 0 seçeneği genel şafakla Hanefî ikindisini eşleştiriyor. [İki ikindiyi de gösteren 0 numaralı tabloda](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=0&both=true&time=0) standart ikindi sütunu alınırsa `general-standard` altı vakitte 2.190/2.190 kez ±1 dakika içinde. Bu, kullanıcının genel şafak ve standart ikindi seçimini değerlendirmek için uygun bir ayrı karşılaştırma. Sabit 2 numaralı takvimin yerine kullanmadık.

[Komitenin açıklamasında](https://www.moonsighting.com/how-we.html) genel şafak için yaz ve kış renkleri iki paragrafta ters sırayla anlatılıyor. Bu nedenle yaz boyunca tek bir renge uyulduğu sonucunu çıkarmadık. Aynı Londra noktasında komitenin kendi 0, [1](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=1&both=false&time=0) ve 2 numaralı takvimlerinde yalnızca yatsı sütunlarını saydık. Genel şafak saati kızıl şafakla 83 günde, hepsi mayıs–ağustos arasında, beyaz şafakla 19 günde, hepsi aralıkta, birebir örtüştü. Kalan 263 günde iki saatten de farklıydı. Bunlar basılı dakika karşılaştırmaları. Sunucudaki formülün tamamı bunlardan elde edilemez.

[Diğer şehirlerde iki ikindi sütunu](moon65.md) ve [diğer şafak seçenekleri](moon70.md) ayrı incelendi. Varsayılan hesap, takvim puanı ve kullanıcının tercihi değişmedi.
