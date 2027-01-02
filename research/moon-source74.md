# Moonsighting · 192 Hanefî ikindi farkının bağımsız incelemesi

[Önceki üç takvimde](moon73.md) çift gölge düzeltmesinden sonra kalan **192 farkın hiçbirinde**, hem mevcut tam disk ölçütünü sağlayan hem de basılı öğleden sonraya düşen bağımsız bir yerel ikindi bulamadık. Bu 192 günü yıllık paydada tutuyoruz. Komite takvimiyle ±3 uyum 903/1.095 (%82,47). Bu oran takdir günlerini de içeriyor.

## Komitenin yayımladığı kuralın kapsamı

[Hesap açıklaması](https://www.moonsighting.com/how-we.html) Hanefî ikindisi için öğle gölgesine iki cisim boyu ekliyor. 60° enlemine taşıma ve gecenin yedide biriyle ilgili açıklama imsak ve yatsı için veriliyor. [Sık sorulan soruların 1.2 maddesi](https://www.moonsighting.com/faq_pt.html) enlemi 0,1° adımlarla küçültmeyi akşam, yatsı ve imsak için anlatıyor. Aynı metin öğle ve ikindinin her yerde hesaplanabileceğini söylerken kutup kışında Güneş’in en yüksek konumunun dahi ufkun altında kaldığını da belirtiyor. Bu iki sayfada, Güneş görünmediğinde **Hanefî ikindisinin** hangi noktadan ve hangi sıralama kuralıyla alınacağını belirleyen bir algoritma bulamadık.

Bu denetimde [Rovaniemi 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Helsinki&lat=66.507491&lon=25.696927&method=2&both=true&time=0), [Tromsø 2026](https://www.moonsighting.com/praytable.php?year=2026&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=true&time=0) ve [Longyearbyen 2027](https://www.moonsighting.com/praytable.php?year=2027&tz=Arctic/Longyearbyen&lat=78.2186&lon=15.64007&method=2&both=true&time=0) için arşivlenmiş aynı HTML dosyalarını kullandık. `both=true` iki farklı ikindi sütunu verir. Hanefî karşılaştırması `Asr(H)`, kontrol sütunu `Asr(S)`. Yatsı sütunu bu tablolarda `Isha(S)`. Yeni tarih indirmedik.

## Hangi günlerde yerel gölge mümkün?

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/quick.html) ile her tarihte yerel üst meridyen geçişini çözdük. Basıncı sıfır aldık. Güneş merkezinin bu andaki geometrik yüksekliği h. İki gölge için hedef açı a = arctan(sin h / (cos h + 2 sin h)). Pozitif h için bu, arctan(1 / (2 + cot h)) ile aynı. Tablodaki üç sınıf birbirini dışlıyor.

| Şehir | ±3 dışı | Merkez ufukta veya altında | Pozitif hedef ≤16′ | Tam disk ölçütünü geçen ama basılı öğleden sonra olmayan |
|---|---:|---:|---:|---:|
| Rovaniemi | 20 | 0 | 15 | 5 |
| Tromsø | 57 | 53 | 3 | 1 |
| Longyearbyen | 115 | 113 | 2 | 0 |
| Toplam | 192 | 166 | 20 | 6 |

- **166 gün** boyunca geçişteki merkez yüksekliği sıfırın altında. Bunların 161’inde merkez −50′’nin de altında. [ABD Deniz Gözlemevi](https://aa.usno.navy.mil/faq/RST_defs) düz ufukta standart doğuş ve batış için ortalama 16′ yarıçap ve 34′ kırılmadan oluşan 50′ ölçüsünü açıklıyor. Kalan beş günde kırılmayla üst kenar görülebilir. Hepsini kesin olarak güneşsiz gün sayamayız.
- **20 günde** merkez için matematiksel geçiş var ama hedef [kütüphanenin tam disk eşiğini](../src/vendor/adhan/SolarTime.ts) geçmiyor. 16′ sınırı uygulamanın geometrik güvenlik seçimi. Komitenin bu eşiği ikindiye uyguladığını doğrulamadık.
- **Altı günde** PyEphem ile Güneş’i hareketli izleyip öğleden sonraki alçalan geçişi ayrıca çözdük. Yuvarlanmış altı dakika [DE421 hesabıyla](shadow73.py) aynı. Rovaniemi’de 12, 13, 14, 30 ve 31 Aralık 2027, Tromsø’de 21 Kasım 2026. Fiziksel geçiş basılı öğleyle aynı dakika veya ondan bir ya da iki dakika önce. Meridyen geçişi ile beş dakika paylı öğle arasındaki fark önem taşıyor.

## Çizelgenin sayısal izi

Ayrı bir tanı denemesinde h negatif olsa bile açı formülünü cebirsel olarak sürdürdük. Meridyen anındaki deklinasyonu δ, enlemi φ alıp gün boyunca sabit tuttuk. Saat açısı H = arccos((sin a − sin φ sin δ) / (cos φ cos δ)). Meridyen saatine H’nin derece başına dört dakikalık karşılığını ekledik, en yakın dakikaya yuvarladık. Standart ikindi için aynı işlemi 2 yerine 1 ile yaptık. Bu hesap yalnızca basılı sayıları açıklamak için kullanıldı. Negatif a fiziksel ikindi gölgesi sağlamaz.

| Kapsam | Hanefî birebir | Hanefî ±1 | Standart birebir | Standart ±1 |
|---|---:|---:|---:|---:|
| Kalan 192 tarih | 163 | 192 | 177 | 192 |
| Üç tablonun tamamı | 964 | 1.095 | 986 | 1.095 |

Bu sonuç basılı saatlerin sabit deklinasyonlu geometrik uzatmayla açıklanabildiğini gösteriyor. Sağlayıcının sunucu kodunu veya bilinçli bir dinî tercihini kanıtlamıyor. Örneğin Longyearbyen’de 22 Aralık 2027’de meridyen yüksekliği −11,66°, iki gölge için cebirsel hedef −19,35°. Basılı Hanefî ikindisi aynı satırdaki yatsıdan 30 dakika sonra. O saatte yerel, aydınlık bir cisim gölgesi olamaz.

## Sıralamadan doğan sınır

192 sapmanın 31’inde basılı Hanefî ikindisi öğleyle aynı dakika veya daha erken. Tüm yıl sayımındaki 32. örnek Longyearbyen 17 Şubat 2027. Bu gün zaten ±3 dakika içinde. Öğle saatini sabit tuttuğumuzda 17 satırda ikindiyi hem öğleden sonraya yerleştirip hem de ±3 dakika içinde tutmak mümkün değil.

Longyearbyen’de 22 kış satırında Hanefî ikindisi aynı akşamki yatsıdan sonra, akşam hücresi boş. Bu karşılaştırmada gece yarısını aşan yaz yatsılarını kullanmadık. **11–31 Aralık 2027 arasındaki 21 satırda** fark en az beş dakika. Dakika çözünürlüğünde ikindi < akşam < yatsı için ikindi ile yatsı arasında en az iki dakika olmalı. İkindiyi üç dakika erkene ve yatsıyı üç dakika geçe almak bile beş dakikalık ters sırada yalnızca bir dakika bırakır. Bu nedenle iki vaktin de aynı 365 günlük takvimde ayrı ayrı %99’a ulaşması, basılı iki sütunu ve bu sıralamayı birlikte korurken mümkün değil. İki vakitte toplam en fazla altı kayıp kabul edilebilirken yalnızca bu dönem en az 21 kayıp gerektiriyor.

## Sonraki yıllar

Önce kuralı sabit tutarak Tromsø’de 2027–28, Rovaniemi ve Longyearbyen’de 2026 ve 2028 çift sütunlu takvimlerini incelemek uygun. Bunlar bu raporda ölçülmedi. Aynı koordinat ve saat diliminde `method=2&both=true` serisini sürdürmek, ayrıca Hanefî yatsı tercihini sınamak için `method=1&both=true` sonuçlarını ayrı tutmak gerekir. 29 Şubat, kutup gecesinin ilk ve son günleri, meridyen yüksekliğinin −50′ ve 0° çevresi, hedefin 16′ sınırını geçtiği günler ve öğleden sonraki ilk geçerli dakika ayrı raporlanmalı. Olası değişiklikler için gölge gözlemi, takdir, sıralama ve basılı takvim uyumu ayrı ölçülmeli. Negatif hedefi ibadet saati olarak kullanmayı veya 192 satırı ana paydadan çıkarmayı önermiyoruz.
