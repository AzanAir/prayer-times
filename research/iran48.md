# Tahran’da ikindi ve yatsı için hangi saatler sınanabilir?

[Tahran Üniversitesi Takvim Merkezi’nin 1405 çizelgesinde](https://calendar.ut.ac.ir/documents/2139738/7098005/Tehran1405.pdf/326ce4fc-cf06-a78d-9d40-e45af83612a4?t=1771052762738) gün batımı, akşam ezanı ve dinî gece yarısı ayrı sütunlardır. Ayrı bir ikindi veya yatsı başlangıcı yayımlanmıyor. Üniversitenin bu iki vakti ayrı verdiği başka bir takvim de doğrulayamadık. Bu nedenle iki resmî puan boş kalıyor.

## Başlangıç ve fazilet vakti

[Sistanî’nin Farsça soru-cevap metni](https://www.sistani.org/persian/qa/0826/) öğle ile ikindiyi ve akşam ile yatsıyı ortak zaman aralıkları içinde ele alıyor. [İkindi için ayrıntılı açıklama](https://www.sistani.org/persian/book/26575/6324/) fazilet aralıklarından birini öğle gölgesine cismin boyunun 2/7 ile 6/7’si kadar eklenmesiyle tanımlıyor. [Yatsı için 969. mesele](https://www.sistani.org/persian/book/26575/6326/) batıdaki kızıllığın kaybolmasından gecenin üçte birine kadar olan dönemi anlatıyor. Bu metinler dinî yorumun kaynağıdır. Üniversitenin sayısal parametrelerini veya belirli günler için iki saat değerini vermezler.

AzanAir standart ikindi için öğle gölgesine bir cisim boyu ekler. [Pray Times’ın hesap açıklaması](https://praytimes.org/docs/calculation) bu geometrik kuralı tarif ediyor. [Yöntem tablosu](https://praytimes.org/docs/methods) Tahran satırında 14° yatsıyı listeliyor ve yöntemin bu açıyı açıkça belirtmediğini ayrıca bildiriyor. Bu yüzden yazılımın 14° hesabını üniversitenin resmî tercihi olarak aktarmıyoruz.

## Ayrı yazılım ve astronomi denetimleri

[AlAdhan 7](https://aladhan.com/calculation-methods) yazılımından her şehir için 2028 yılının 366 gününü aldık. [Hesap denetimi](../site/calendar/review/iran48.json) koordinatları, takvim sırasını, Asia/Tehran saat dilimini, standart ikindiyi, sıfır saat düzeltmelerini ve açıları denetliyor. Üç yazılım tablosunun tamamında altı vakit ayrı ayrı ±1 dakika içinde. Aşağıdaki hücreler 366 tarihte birebir eşleşen gün sayılarını veriyor.

| Yazılım takvimi | İkindi | Yatsı | PyEphem ikindi | PyEphem yatsı |
|---|---:|---:|---:|---:|
| [Tahran](https://api.aladhan.com/v1/calendar/2028?latitude=35.69439&longitude=51.42151&method=7&school=0&timezonestring=Asia%2FTehran) | 133 | 350 | 359 | 359 |
| [Meşhed](https://api.aladhan.com/v1/calendar/2028?latitude=36.29807&longitude=59.60567&method=7&school=0&timezonestring=Asia%2FTehran) | 127 | 349 | 362 | 360 |
| [İsfahan](https://api.aladhan.com/v1/calendar/2028?latitude=32.6538966&longitude=51.6659656&method=7&school=0&timezonestring=Asia%2FTehran) | 159 | 344 | 362 | 357 |

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile basıncı sıfır aldık. Yerel meridyen geçişinde Güneş merkezinin yüksekliğini bulduk. İkindi için bu yüksekliğin kotanjantına bir ekleyip elde edilen gölge oranının verdiği yüksekliği, yatsı için −14° geçişini çözdük. En yakın UTC dakikasına yuvarladık. İki geçişin her biri 1.098/1.098 tarihte kütüphaneye ±1 dakika içinde uydu. Bu denetim algoritmanın seçilen kuralları uyguladığını destekliyor. Sahada gözlemlenmiş şafak veya kurum takvimi doğrulaması sağlamıyor.

Özel arşiv kurulu olduğunda derlemeden sonra `PYTHON=python3 node research/iran48.mjs` ile denetim yeniden oluşturulur. Python ortamı PyEphem 4.2.1 içermelidir. `node --test test/iran48.test.mjs` ham saat tablolarına ihtiyaç duymadan kütüphanenin UTC sonuçlarını ve toplamları denetler.
