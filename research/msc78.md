# Londra 2026 yatsısında dört birebir kayıp

[Kurul takvimi](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/London&lat=51.521648&lon=-0.1067255&method=2&both=false&time=0) için [profil doğrulamasını](moon-source73.md) yerel arşivden tekrarladık. 5ZFPR noktasında (51.521648°, −0.1067255°, Europe/London) genel şafaktan takvimde seçili kızıl şafağa geçince 265 yeni birebir eşleşme kazanılıyor, dört eski eşleşme kayboluyor. Toplam 81'den 342'ye yükseliyor. Kızıl şafakta 365 günün tamamı ±1 dakika içinde. Bu karşılaştırma genel şafağı kendi takvimine karşı puanlamıyor.

## Hangi saniyeler fark yaratıyor?

Saatler Londra yaz saatidir. Batış, akşam vaktine eklenen üç dakikadan önceki değerdir. İki yatsı sütunu dakika yuvarlamasından önceki yerel saati gösterir. Son fark, yuvarlanan kızıl şafak eksi takvimdir.

| 2026 | Batış | Genel | Kızıl | Takvim | Fark |
|---|---:|---:|---:|---:|---:|
| 12 Mayıs | 20:41:20 | 21:49:16 | 21:49:35 | 21:49 | +1 dk |
| 17 Mayıs | 20:48:52 | 21:58:22 | 21:58:35 | 21:58 | +1 dk |
| 1 Temmuz | 21:20:54 | 22:38:50 | 22:38:29 | 22:39 | −1 dk |
| 13 Temmuz | 21:13:21 | 22:27:32 | 22:27:26 | 22:28 | −1 dk |

Dört günde de iki profilde mevsimsel sınır devrede. [Şafak eğrileri](../src/vendor/adhan/Astronomical.ts) aynı batışa farklı süreler ekliyor. Süre farkları sırasıyla +19, +13, −21 ve −6 saniye. Her defasında iki sonuç yarım dakika eşiğinin karşı taraflarında kalıyor. Bu, uygulamadaki dakika değişimini açıklıyor. Kurulun hangi saniyede hangi ara işlemi yuvarladığı [yöntem açıklamasından](https://www.moonsighting.com/how-we.html) veya basılı dakika değerlerinden çıkarılamıyor.

## Batış hesabını değiştirmek işe yarıyor mu?

Özel arşivdeki aynı 365 satırda yalnızca batış anını değiştirdik. Kızıl şafağın mevcut mevsimsel süresini saniye cinsinden koruduk. Bu, astronomi bileşeninin duyarlılık testi. İki aday da kurulun algoritmasına ilişkin bir iddia taşımıyor.

| Batış hesabı | Dört günden kurtarılan | Yıllık birebir kazanım | Yıllık birebir kayıp | Birebir | ±1 dk |
|---|---:|---:|---:|---:|---:|
| Mevcut method-2 | 0 | 0 | 0 | 342 | 365 |
| PyEphem, hareketli Güneş | 0 | 3 | 8 | 337 | 365 |
| PyEphem, deklinasyon öğlede sabit | 4 | 16 | 130 | 228 | 365 |

Tekrar için özel arşivde `node test-data/private/swarm/moon-source73/replay.mjs` ile temel sonuçlar alınır. Her tarih için `explainPrayerEvents` çıktısında yatsının `baseUtcMs` değerinden akşamın `baseUtcMs` değeri çıkarılır. Bu arşivde 365 günün tamamında yatsı mevsimsel sınırdadır. Her iki deneyde deniz seviyesinde atmosferik kırılma hesabı kapatılır ve Güneş merkezine −50′ ufuk uygulanır. İlk deneyde PyEphem ile yerel geçişten sonraki `next_setting(use_center=True)` kullanılır. İkincide geçişteki deklinasyon δ ve enlem φ için saat açısı `acos((sin(−50′) − sin φ sin δ) / (cos φ cos δ))` dereceye dönüştürülür ve derece başına dört dakika olarak geçişe eklenir. Yeni batışa korunmuş süre eklenir, sonuç en yakın dakikaya yuvarlanıp aynı tarihin takvimiyle karşılaştırılır.

**Karar** — Dört tarihi düzelten yaklaşım yılın geri kalanında daha fazla sonucu bozuyor. [Önceki bir dakika denemesi](moon60.md) de benzer bir risk gösterdi. Profil seçimini ve batış hesabını koruyoruz. Dört satır birebir kayıp olarak raporda kalmalı.
