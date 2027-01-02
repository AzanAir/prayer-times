# Southall, Aralık 2026 · yayımlanan saatler hangi kuralla uyuşuyor?

[Darussalam’ın Aralık 2026 tablosunda](https://www.darussalamcentre.org/prayer-times?month=12&year=2026) imsak ve yatsı için açıklanan 18° ve 17° değerleri, arşivlenen saatleri açıklamıyor. [East London Mosque’un M25 için anlattığı paylar](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained) ile bir önceki yılın ortak Londra takvimindeki alacakaranlık aralıkları ise bu ayın saatlerini bir dakika içinde yeniden veriyor. Southall’ın bu takvimi kullandığını doğrulayan bir kurum beyanına ulaşamadık.

## Açılar ve saatler

[PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile güneş merkezinin geometrik yüksekliğini, atmosfer basıncını sıfıra ayarlayarak hesapladık. UB2 5NS posta kodu merkezinde (51,497428° K, 0,399292° B) yayımlanan 31 imsak anında güneş ufkun 14,63°–15,65°, yatsıda 14,21°–14,66° altındaydı. Bunlar basılı dakikalardan elde edilen değerler. Kurumun belirlediği sabit açılar olarak yorumlanamaz.

Aynı noktada doğrudan 18° ve 17° geçişleriyle kütüphanenin MWL hesabı 62 alacakaranlık vaktinin tamamında aynı dakikayı verdi. Yalnızca [Charing Cross noktasına](https://londonsalahtimes.com/technical/) (51,5073° K, 0,12755° B) geçmek iki vakitte de üç dakika içine tek bir gün getirmedi.

## Başka yılın aralıklarıyla sınama

[Somers Town’ın 2025 çizelgesi](https://www.somerstownmosque.com/wp-content/uploads/2025/01/Somers-Town-Mosque-2025.pdf) ortak Londra takvimini kaynak gösteriyor. Her aralık gününde imsak ile doğuş ve akşam ile yatsı arasındaki süreleri çıkardık. İmsak aralığı 102 dakikadan 97’ye iniyor. Yatsı aralığı 31 gün boyunca 97 dakika. İki dizinin 62 değeri de Southall’ın 2026 tablosuyla ve [2027–32 ortak takvim projeksiyonlarıyla](https://londonsalahtimes.com/downloads/) birebir örtüştü. Aynı diziyi tekrar yayımlamak bağımsız gözlem sayısını artırmıyor.

2026 için Charing Cross’ta doğuş ve batışta güneş merkezini −50′ aldık. Doğuştan üç dakika çıkardık, meridyen geçişine beş ve batışa üç dakika ekledik. İmsak ve yatsıyı 2025’in aynı günündeki aralıklarla bu iki uçtan hesapladık. Bu tahminde 2026 Southall saatleri girdi olarak kullanılmadı. 2025 çizelgesi ayrıca [Londra kütüphane denemesinde](london54.md) incelendiği için bu inceleme bağımsız bir yıl doğrulaması sayılmamalı.

| Aynı 31 tarih | İmsak | Güneş | Öğle | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|
| Southall MWL, ±3 dakika | 0 | 2 | 0 | 31 | 0 |
| PyEphem, Charing Cross, paysız, ±3 dakika | 0 | 31 | 0 | 19 | 0 |
| PyEphem, paylar ve 2025 aralıkları, birebir | 28 | 28 | 29 | 19 | 19 |
| PyEphem, paylar ve 2025 aralıkları, ±1 dakika | 31 | 31 | 31 | 31 | 31 |
| Londra denemesi, ±1 dakika | 31 | 31 | 31 | 31 | 31 |

İkindi bu denemenin dışında. Tam Londra profili [20 birebir ikindi eşleşmesini](north46.md) değiştirdiğinden genel MWL ayarını koruduk. [Aralık 2025](https://www.darussalamcentre.org/prayer-times?month=12&year=2025) ve [Aralık 2027](https://www.darussalamcentre.org/prayer-times?month=12&year=2027) Southall sayfaları kontrolde yalnızca kurulum ekranı döndürdü. Yeni tarihler eklenmedi.

[Toplamlar ve kaynak özetleri](../site/calendar/review/southall59.json) birebir, ±1, ±2 ve ±3 dakikayı sırasıyla gösterir. Özel arşivle derlemeden sonra `python3 research/southall59.py` ve `node research/southall59.mjs` çalıştırılır. Kaynak saatler olmadan `node --test test/southall59.test.mjs` kütüphane tahminlerini ve sayımları kontrol eder.
