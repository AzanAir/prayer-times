# Tahran’da namaz vaktinin başlangıcı ve fazilet aralığı

[Tahran Üniversitesi Takvim Merkezinin](https://calendar.ut.ac.ir/) ikindi ve yatsı için ayrı başlangıç sütunu yayımlamama gerekçesini kendi sözleriyle açıkladığı bir metin bulamadık. [Üç şehirde iki yılın çizelgeleri](tehran65.md) hangi saatlerin verildiğini gösteriyor. Aşağıdaki birincil dinî kaynaklar, fazilet saatlerini başlangıç yerine kullanmanın neden güvenilir olmayacağını açıklıyor. Üniversitenin kararını bu kaynaklara dayandırdığını doğrulayamadık.

## Aynı eserde farklı tanımlar

Sistanî’nin ofisinin yayımladığı [1403 baskısı Farsça ilmihal](https://www.sistani.org/persian/book/26575/) günlük namazların vakitlerini ve fazilet aralıklarını ayrı bölümlerde ele alıyor. [964. mesele](https://www.sistani.org/persian/book/26575/6322/) fazilet aralığında namaz kılmayı müstehap olarak tanımlıyor.

| Namazlar | Genel vakit ve sıra | Fazilet aralığı |
|---|---|---|
| Öğle ve ikindi | [953 ve 956. meseleler](https://www.sistani.org/persian/book/26575/6319/) iki namazın vaktini zevalden başlatıyor. Normal koşullarda önce öğle kılınıyor. | [966 ve 967. meseleler](https://www.sistani.org/persian/book/26575/6324/) aşırı sıcak istisnası dışında ikindinin fazilet aralığı için öğle gölgesine çubuk boyunun 2/7’sinden 6/7’sine kadar artış tarif ediyor. |
| Akşam ve yatsı | [957 ve 958. meseleler](https://www.sistani.org/persian/book/26575/6320/) akşamın başlangıcında doğudaki kızıllığı ele alıyor. Olağan durumda önce akşam, sonra yatsı kılınıyor ve süre gece yarısına kadar devam ediyor. | [969. mesele](https://www.sistani.org/persian/book/26575/6326/) yatsının fazilet aralığını batıdaki kızıllığın kaybolmasından gecenin üçte birine kadar tanımlıyor. Sayısal bir Güneş açısı vermiyor. |

[Feyyaz’ın ofisinin Farsça yanıtlarında](https://fa.alfayadh.org/questions_category/مسائل-نماز/اوقات-نماز/) 234. soru farklı bir ikindi tarifi içeriyor. Fazilet süresi zevalden başlayarak yaklaşık iki saat olarak anlatılıyor. Aynı cevapta ilk bölümün öğle namazını kılacak süre boyunca öğleye ayrıldığı belirtiliyor. Dolayısıyla bir tabloda yalnız “fazilet” yazması hangi sayısal kuralın kullanıldığını belirlemeye yetmiyor.

## Âfâk’taki ikindi sütununun sayısal denetimi

[Âfâk’ın Farsça günlük sayfası](https://tebmulti.ir/Paik/Afagh.aspx?day=1&month=1&year=2027) ikindiyi *فضیلت عصر* diye adlandırıyor. [Önceki çalışmadaki aynı 31 kış gününde](iran70.md) bu sütunu bir de 966. meseledeki gölge sınırlarıyla karşılaştırdık. Yeni gün eklemedik. Pozitif fark, Âfâk’taki saatin hesaplanan geçişten sonra olduğunu gösteriyor.

| Öğle gölgesine eklenen çubuk boyu | Âfâk eksi hesap (dakika) | ±3 dakika içinde |
|---|---:|---:|
| 2/7, fazilet başlangıcı | +63 ila +67 | 0/31 |
| 4/7, daha fazla geciktirmeme tavsiyesi | +30 ila +32 | 0/31 |
| 6/7, fazilet sonu | +8 ila +9 | 0/31 |
| 1, yazılımın standart ikindi hesabı | −1 ila 0 | 31/31 |

Tekrar için 22 Aralık 2026–21 Ocak 2027 arasındaki her UTC takvim günü, 35,666° K ve 51,383° D koordinatlarıyla [SolarTime.afternoon](../src/vendor/adhan/SolarTime.ts) işlevine sırayla 2/7, 4/7, 6/7 ve 1 katsayılarıyla verilir. UTC saat sonucu 60 ile çarpılıp 210 dakika eklenir ve en yakın dakikaya yuvarlanır. Bu değer, aynı tarihin dördüncü saat sütunundan çıkarılır.

Bu örneklemde Âfâk’ın ikindi saati 966. meseledeki fazilet aralığının her gün sonrasına düşüyor. Âfâk’ın hangi dinî görüşü uyguladığını veya üniversitenin bu hesabı onayladığını sayısal benzerlikten çıkaramayız. İkindi ve yatsı için resmî başlangıç puanları boş kalıyor.
