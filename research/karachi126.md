# Pakistan · daimî öğle hesabının dört yeni şehirde sınanması

[Karaçi ve Ravalpindi–İslamabad incelemesindeki](karachi125.md) en geç meridyen geçişi varsayımını dört yeni noktaya uyguladık. Her çizelgenin 13. sayfasındaki koordinatları, 2010–2035 dönemini ve süreleri iki okuyucu doğruladı. Saat hücrelerini çıkarmadan önce her ay ve gün için PyEphem ve AzanAir tahminlerini kaydettik. 26 yıldaki aynı ay ve günün en geç geçişine kurumun basılı payını ekledik. En geç geçiş seçimi tahmindir.

| Davet-i İslami | Öğle payı | 2028 standart ±60 sn | Deneme ±60 sn | AzanAir yuvarlamadan ±3 sn |
|---|---:|---:|---:|---:|
| [Faysalabad](https://departments.dawateislami.net/toqeet/ppt/sardarabad%28faisalabad%29.pdf#page=13) | 16 sn | 364 | 366 | 365 |
| [Gujranwala](https://departments.dawateislami.net/toqeet/ppt/gujranwala.pdf#page=13) | 20 sn | 351 | 366 | 365 |
| [Lahor](https://departments.dawateislami.net/toqeet/ppt/lahore.pdf#page=13) | 28 sn | 337 | 366 | 365 |
| [Multan](https://departments.dawateislami.net/toqeet/ppt/multan.pdf#page=13) | 20 sn | 357 | 366 | 365 |

Her satırın paydası 366. Standart hesap her dört noktada ±120 saniyede tüm öğle vakitlerini karşılıyor. PyEphem ±1 saniyede ve yuvarlanmamış AzanAir ±3 saniyede yalnız 29 Şubat’ta ayrışıyor. Dört yeni gündeki PyEphem farkı 10,504–11,477 saniye erken. 29 Şubat için yalnız geçerli artık yılları kullandık. Her şehirde bir kez görülen bu fark için özel kural eklemedik.

## Kütüphane

`calculateDawatDhuhrTrial({date, site})` yalnız tahmini öğleyi en yakın dakika olarak döndürür. [Kodlar, dönemler ve kaynaklar](../docs/regional-controls.md#dawat-e-islami-dhuhr) basılı merkezle sınırlıdır. 2028’de altı çizelgenin 2.196 basılı öğlesinin 2.173’ü aynı dakikaya yuvarlandı. En büyük fark 38 saniye. Tam başlangıç gerekli olduğunda kurumun saniyeli çizelgesine bakılmalıdır. Deneme tarihsel yaz saatini yerel saate uygular. Benûrî’nin zeval sütununa veya otomatik konum seçimine uygulanmaz. 8.490 kimlikte dört tarih ve iki ikindi seçimiyle 67.920 karşılaştırmada standart Karaçi sonuçları korundu.

## İkindi ve diğer sütunlar

İlk denemede 18° fecr ve yatsı, −50′ doğuş ve batış, öğle gölgesine iki boy eklenen ikindi kullanıldı. Sabah ve doğuş için en erken, kalan saatler için en geç geçişi seçtik. Basılı erken ve geç payları ile doğuş ve batıştaki yükseklik payları ayrıca uygulandı. Sahur sonu ve iftarı namaz başlangıcı puanına katmadık. Gujranwala 31 Mayıs iftar hücresinde basılı 7:05:49s sonundaki s harfini görsel kontrolden sonra saniye eki olarak okuduk.

Güneş merkezine göre ikindi her satırda en az 65 saniye erken. Bu farkı gördükten sonra 16 yay dakikalık üst kenar, kırılma, öğle gölgesini de değiştirme ve sabit bir dakika ekleme denemeleri yaptık. Üst kenar tek başına 1.464 vakti ±60 saniyede karşılıyor. Bu sonuç bağımsız doğrulama değildir. Altı ikindi denemesi yalnız araştırma dosyasında kaldı.

## Tekrarlama

Yeni bir özel arşivde sırasıyla `node research/karachi126-plan.mjs`, PyEphem 4.2.1 ile `research/karachi126.py`, `node research/karachi126-events.mjs`, pdfplumber ile `research/karachi126-read.py` çalıştırılır. Kaydedilen ilk tahminler üzerine yazılmaz. `node research/karachi126.mjs` [karşılaştırmayı](../site/calendar/review/karachi126.json), önceki derlemeyle `node research/karachi126-sweep.mjs` [regresyon özetini](../site/calendar/review/karachi126-sweep.json) oluşturur. Arşivsiz kontrol için `node --test test/karachi126.test.mjs` kullanılır.
