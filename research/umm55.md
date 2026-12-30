# Ümmü’l-Kurâ hesabı ve Suudi Arabistan’daki iki yayın

## 1448 takviminde dört şehir

[Kral Fahd Kompleksi](https://qurancomplex.gov.sa/) aynı yıl için [Mekke](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf), [Medine](https://qurancomplex.gov.sa/files/prayer-calendar-1448-madinah.pdf), [Riyad](https://qurancomplex.gov.sa/files/prayer-calendar-1448-riyadh.pdf) ve [Dammam](https://qurancomplex.gov.sa/files/prayer-calendar-1448-dammam.pdf) çizelgeleri yayımladı. Her birinde 16 Haziran 2026–5 Haziran 2027 arasında 355 gün var. Şehirlerin katalog noktalarını değiştirmeden aynı 18,5° ve tek gölge hesabını kullandık. [Mekke’deki önceki 355 gün](umm45.md) aynen korundu. İlk beş gözlemden dördü bu takvimde de bulunuyor ve 24 saat kaydı birebir aynı. Cidde yok. Önceden incelenen Mekke ve ilk beş gözlem birlikte dikkate alındığında yeni 1.063 konum-gün var.

PDF sütunlarını yatay konumlarına göre okuduk. Her satırın hicri ve miladi gün numaralarını kontrol ettik. Riyad’da 250 gün, Dammam’da 355 gün öğle 12’den önce. Bu satırlarda 11 ile başlayan saati 24 saatlik gösterimde koruduk. Gece saatine taşımadık.

Her hücrede ±1 / ±3 dakikada eşleşen vakit sayıları var. Şehir başına payda 355. Yatsı için basılı ay seçildi.

| Şehir | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Mekke | 355/355 | 355/355 | 355/355 | 355/355 | 354/355 | 354/355 |
| Medine | 355/355 | 355/355 | 355/355 | 354/355 | 354/355 | 354/355 |
| Riyad | 277/355 | 355/355 | 352/355 | 330/355 | 345/355 | 345/355 |
| Dammam | 343/355 | 353/355 | 355/355 | 355/355 | 352/355 | 352/355 |

8.520 vaktin tamamı ±2 dakika içinde. PyEphem 4.2.1 ile basınç sıfırda −18,5° imsak, −50′ doğuş ve batış, meridyen geçişi ve tek gölgeyi sınadık. Bu hesapta yatsı basılı ay kuralına göre batıştan türetildiği için bağımsız bir yatsı doğrulaması sağlamıyor. Mekke’de denenen doğuşu aşağı, diğer vakitleri yukarı yuvarlama kuralını değiştirmeden üç şehre uyguladık. Dört şehirde 138 yeni ±1 eşleşme kazanırken Riyad’da bir doğuş ve toplamda 509 birebir eşleşme kaybediliyor. Varsayılan yuvarlama korunuyor.

## Ramazan satırı ile akşam tarihi

Her şehirde aynı 29 tarihte (8 Şubat–8 Mart 2027 dahil) basılı akşam ile yatsı arasında 120 dakika, diğer 326 günde 90 dakika var. [Suudi Basın Ajansının 2019 tarihli haberi](https://www.spa.gov.sa/1919850) Ramazan için iki saatlik aralığa ilişkin yerel talimatı aktarıyor. Bu haber 2027’nin kesin tarihlerini belirlemez.

| 1.420 yatsı için seçim | ±1 dk | ±3 dk |
|---|---:|---:|
| Her gün 90 dakika | 1289 | 1304 |
| Öngörülen Ramazan geceleri | 1397 | 1412 |
| Basılı Ramazan sayfaları | 1405 | 1420 |

`isRamadanNight` ilk akşamı dahil eder, bayram arifesinin akşamını dışarıda bırakır. Örnek öngörüde 7 Şubat dahil, 8 Mart hariç. Dört şehirde bu iki akşamın yatsısı basılı satırı esas alan hesaba göre sırasıyla 30 dakika geç ve 30 dakika erken. Basılı takvimi sınarken `ramadanNight` değerini sayfanın ayına göre verdik. Kullanıcıya gösterilecek vakitlerde yerel duyuru ayrıca doğrulanmalı. [Aylık sonuçlar ve farklar](../site/calendar/review/umm55.json) her seçimi ayrı gösteriyor.

## 1444 Ramazan’ında farklı bir yayın

[Sağlık Bakanlığının 2023 çizelgesinde](https://www.moh.gov.sa/Documents/small.pdf) katalogdaki adla eşleşen Riyad, Mekke, Medine, Cidde, Hail ve Tebük sayfalarını kullandık. Bölge başlıklarını tek bir şehre atamadık. [Yüksek Mahkeme kararı](https://www.moj.gov.sa/English/MediaCenter/news/Pages/SupremeCourtNewsDetails.aspx?itemId=22) 1 Ramazan’ı 23 Mart 2023 olarak belirliyor. 29 basılı gün 20 Nisan’a kadar gidiyor. Doğuş sütunu yok.

Bu altı sayfada yatsı 174/174 gün akşamdan 90 dakika sonra. Bu seçimle beş vakitte 870/870 ±1, 706/870 birebir uyum var. 120 dakika seçildiğinde yatsı 0/174 ±3 dakika. Bu sonuç bir sağlık kurumunun yayınıyla uyumu ölçüyor. 1448 ile hem kurum hem yıl farklı olduğundan ülke genelinde kural değişikliği çıkarılamaz. [Altı şehrin sonuçları](../site/calendar/review/moh55.json) ana ölçümden ayrı tutuldu.

## Yeniden üretim

Özel PDF’ler, katalog, PyMuPDF ve PyEphem 4.2.1 ile derleme sonrasında çalıştırılır. Testler PDF’lere gerek duymadan kütüphanenin UTC çıktılarının özetlerini, eksik sütunu ve iki sınır akşamını da denetler.

```sh
node research/umm55.mjs python3
node research/moh55.mjs python3
node --test test/umm45.test.mjs test/umm55.test.mjs
```
