# Svalbard’da gece sırası ve kutup gecesinin sınırları

[Komite açıklaması](https://www.moonsighting.com/how-we.html) yüksek enlemlerde yedide bir ve mevsimsel hesapları, [SSS §1.2](https://www.moonsighting.com/faq_pt.html) enlem aramasını anlatır. Aşağıdaki testler komitenin yazılımının nasıl çalıştığını kanıtlamaz. [Tüm takvim adresleri, özetler ve günlük farklar](../site/calendar/review/moon108.json) ile [bağımsız denetim sonuçları](../site/calendar/review/moon108-sweep.json) yerel Research sayfasında da bağlantılıdır.

## 78 yatsı farkı

İlk örneklem Longyearbyen 2027 ve Sveagruva 2028 Genel takvimlerinde üç dakikayı aşan 41 ve 37 yatsıdan oluşur. Her iki şehir için yılları değiştirip aynı incelemeyi tekrarladık. Basılı yatsı öğleden önce görünen bir saatse onu ertesi güne taşıdık. İncelenen gün ile ertesi günün saat dilimi farkının aynı olduğunu kontrol ettik. Yatsı ile onu izleyen sabahı UTC dakikalarında karşılaştırdık. Eksik satırları başarı saymadık.

| Kontrol | İlk 78 | Diğer yıllardaki 78 |
|---|---:|---:|
| Basılı yatsı ertesi sabahla aynı | 14 | 14 |
| Basılı yatsı ertesi sabahtan geç | 5 | 4 |
| AzanAir’de aynı veya ters sıra | 0 | 0 |
| Basılı yatsı alt meridyen geçişine ±3 yakın | 22 | 21 |
| Yerel −18° akşam geçişine ±3 yakın | 3 | 3 |
| Basılı gündüzden türetilen yedide bire ±3 yakın | 50 | 50 |
| Değişiklikten sonra ±3 içine giren yatsı | 1 | 1 |

Bu kontroller birbirini dışlamaz. Örneğin 19 Nisan 2027 Sveagruva’da hem alt geçiş hem de yedide bir saatle uyuşuyor. 4 Mart 2027 Longyearbyen’de ikisi de uymuyor. Basılı takvimde çakışma görülmesi iki saatin de ±3 içinde farklı dakikalara yerleştirilemeyeceği anlamına gelmez. Ancak bağımsız dayanak olmadan vakitleri oynatmadık.

Yedide bir denemesinde akşamdan üç dakikalık payı çıkarıp basılı doğuş ve aynı akşam arasındaki sürenin 24 saatten farkını aldık. Bu farkın yedide birini batışa ekledik. Bu yalnızca basılı değerleri kullanan bir tanı denemesidir. Her grupta üç saatin de basılı olduğu 254 gün vardı. Her iki grupta da 50 kazanım, 99 kayıp çıktı. Yıllık eşleşme 179’dan 130’a indi. Bu kuralı kütüphaneye almadık.

## Kabul edilen düzeltme

Genel ve beyaz şafak açıkça seçildiğinde, en yakın enlem ve varsayılan yüksek enlem ayarlarında kutup gecesinin başında ve sonunda her iki vakti ayrı sınadık. Yerel doğuş ve batış yoksa iki −18° geçişinin tahmini gündüzü çevrelemesi gerekiyor. Kuzey enlemi ile Güneş dik açıklığı arasındaki farkın 90°50′ değerini üst geçişte ve yalnız bir uçta aşması durumunda o uçtaki vakti düzeltiyoruz. Başlangıç sabaha, bitiş yatsıya karşılık geliyor. Sabah değiştiğinde hatırlatmayı da on dakika öncesinde tutuyoruz. İki ucun da sağlandığı eski kural aynı kaldı.

27 Kasım 2026 Tromsø’da takvimde doğuş bulunuyor ama batış eksik. İki vakti aynı anda değiştirmek sabah hatasını 75 dakikadan 218 dakikaya çıkarırdı. Yalnız yatsıyı değiştirince 151 dakika fark sıfıra indi. 15 Şubat 2027 Longyearbyen’de ise sabah düzeldi ve yatsı farkı kaldı. 27 Ekim 2028 Sveagruva’da yatsı farkı 264 dakikadan bir dakikaya indi.

50 takvimde 21 farklı konum-günde 15 sabah ve 12 yatsı kaydı değişti. Genel ve beyaz seçenekler aynı tarihleri içerebilir. Her iki ikindi seçeneğinde değişen 27 kaydın hepsi ±1 içinde kaldı. Dört ek takvimin standart ikindi tahminleri indirmeden önce kaydedildi. Bu takvimlerde yedi değişiklik vardı. Önceki 28 Genel takvimde yatsı 8946’dan 8952/9112’ye çıktı. Alt kümedeki 16 takvim için sonuç 5458/5507. Bu karşılaştırmalar ana hedef matrisine yeni yöntem eklemez.

## Tekrarlama

Özel arşivde moon108/before dizini 107. adımdaki çıktıdır. PyEphem 4.2.1 ile research/moon108.py, sonra Node ile research/moon108.mjs ve research/moon108-sweep.mjs çalışır. İlk betik yerel öğleden sonraki alt geçişi ve geometrik Güneş merkezi −18° batışını sıfır basınçla hesaplar. Tarama, 104. adımın bağımsız kutup gecesi arşivini kullanır. 29 konum ve 1826 gün boyunca açık profillerin her birinde 65 değişen vakit bağımsız hesaba en fazla bir dakika uzaktı. 8490 konum için dört mevsim tarihli ayrı taramada değişiklik olmadı. Varsayılan ve kırmızı profillerde iki tarama da aynı sonuçları verdi.
