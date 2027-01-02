# Tahran’da ikindi ve yatsı için yayımlanan iki fazilet saati

[Farsça Âfâk günlük çizelgesi](https://tebmulti.ir/Paik/Afagh.aspx?day=1&month=1&year=2027) yöntem referansı olarak Tahran Üniversitesi Jeofizik Enstitüsünü, fıkhî tercih olarak Caferîliği gösteriyor. İkindi ve yatsının İngilizce etiketleri *asr* ve *isha*. Farsça başlıkları **فضیلت عصر** ve **فضیلت عشاء**, yani ikindi ve yatsının fazilet vakitleri. Sabah, öğle ve akşam ise ezan başlığıyla yayımlanıyor. Bu ayrım İngilizce etiketlerden anlaşılmıyor.

## Aynı noktada yazılım karşılaştırması

[Günlük sayfadan açılan aylık çizelgede](https://tebmulti.ir/Paik/Afagh30.aspx?P&Lat=35.666&Lon=51.383&URL=Afagh30&Year=2027&Month=1&Day=1&TD=-1&MethId=7&TzId=0&HiLatId=1&TFId=0&JurId=2&GhariId=4) 22 Aralık 2026–21 Ocak 2027 arasında art arda 31 gün var. Son satır bir sonraki İran ayının ilk günü. Günlük sayfa ikinci kez sayılmadı. Kaynağın verdiği 35,666° K ve 51,383° D koordinatlarında, UTC+03.30 ile uyumlu Asia/Tehran saat diliminde AzanAir’in standart ikindili Tahran profilini çalıştırdık. Katalog koordinatlarını değiştirmedik. Gün batımı ve gece yarısı karşılaştırmaya girmedi.

| Vakit | Birebir | ±1 dakika | ±3 dakika |
|---|---:|---:|---:|
| İmsak | 31 | 31 | 31 |
| Güneş | 31 | 31 | 31 |
| Öğle | 31 | 31 | 31 |
| İkindi fazilet saati | 28 | 31 | 31 |
| Akşam | 31 | 31 | 31 |
| Yatsı fazilet saati | 31 | 31 | 31 |

24 Aralık, 11 Ocak ve 19 Ocak’ta AzanAir’in ikindi hesabı bir dakika geç. Öğle gölgesine iki cisim boyu ekleyen Hanefî hesabı 31 günün hiçbirinde ±3 dakika içinde kalmadı. Aynı Güneş modeliyle ufkun 14° altındaki akşam geçişi 31 günün tamamında yatsı sütunuyla aynı dakikaya yuvarlandı. 13° ve 15° geçişleri hiçbir gün ±3 dakika içinde kalmadı.

Sonuçlar standart ikindi ve 14° yatsı hesabıyla uyumlu. Tek kış örneğindeki benzerlik, kullanılan formülü tekil olarak belirlemiyor. Âfâk'ın hesap motorunun diğer yazılımlardan bağımsızlığı da doğrulanmadı. Bu sonuçlar üniversitenin resmî başlangıç saatleri olarak puana eklenmedi.

## Kurumsal kaynak kontrolü

[Kendi tanıtımına göre](https://farsi.nojumi.org/aboutus) Ayetullah Sistanî’nin ofisine bağlı astronomi merkezinin [Farsça takvim aracında](https://farsi.nojumi.org/WebPages/prayertimes.aspx) günlük ve dönemlik tablolarda dinî ve astronomik gece yarısı ayrı gösteriliyor. İkindi ve yatsı başlangıcı sütunu yok. Merkez, konumu haritadan seçilen noktanın belirlediğini ve şehir adının elle yazıldığını da açıklıyor.

[Tahran Üniversitesi tarafından yayımlanan altı çizelgeye ilişkin karar](tehran65.md) değişmedi. İki vakit için resmî uyum puanı hesaplanamıyor. Özel arşiv kurulu olduğunda derlemeden sonra `node test-data/private/swarm/iran70/check.mjs` ile karşılaştırma tekrarlanabilir. Aylık sayfanın SHA-256 özeti `54e0a6c76b511fbc1cbae51a980a00d11b12a79d8ce6b8987fe1c4e9c0b6ae3d`.
