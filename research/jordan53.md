# Amman’da tek noktalı 1982 takvimi

[Ürdün Vakıflar Bakanlığının 1982 kitabı](https://astronomycenter.net/pdf/jordan.pdf) Uluslararası Astronomi Merkezinin arşivinde taranmış olarak bulunuyor. [Komisyon yazısı, PDF s. 52](https://astronomycenter.net/pdf/jordan.pdf#page=52) Amman’daki Büyük Hüseynî Camii için 32° kuzey ve 36° doğu değerlerini veriyor. Kitapta tam dereceyle yazılı bu noktayı caminin hassas konumu olarak yorumlamadık. [Hesap açıklamasında, PDF s. 31](https://astronomycenter.net/pdf/jordan.pdf#page=31) imsak ve yatsı için 108° zenit uzaklığı, yani ufkun 18° altı belirtiliyor. İkindi öğle gölgesine bir cisim boyu eklenerek tanımlanıyor. Metinde yer alan geometrik 90° ifadesi basılı tablonun hangi kırılma, ufuk veya yuvarlama düzeltmelerini içerdiğini tek başına belirlemiyor.

## Örnek ve ölçüm

[Ocak–aralık tablolarının, PDF s. 55–66](https://astronomycenter.net/pdf/jordan.pdf#page=55) her birinden 1 ve 15. günleri aldık. İki ayrı okumada 144 saat aynı çıktı. Akşam ve yatsı ile öğleden sonraki ikindiyi 24 saate çevirdik. Her gün Asia/Amman yerel saatinin UTC+2 olduğunu denetledik. Her hücre ±1 / ±3 dakikada eşleşen gün sayısını gösterir. Her payda 24.

| Hesap | İmsak | Güneş | Öğle | İkindi | Akşam | Yatsı |
|---|---:|---:|---:|---:|---:|---:|
| Ürdün, önceki Amman karşılaştırma noktası | 10/24 | 16/22 | 24/24 | 23/24 | 0/4 | 13/24 |
| Ürdün, kitap noktası | 13/23 | 18/22 | 24/24 | 24/24 | 0/4 | 13/24 |
| Güncel iki noktalı deneme | 11/23 | 0/0 | 23/24 | 22/24 | 0/0 | 16/24 |
| Kitap noktasında güneş modeli | 13/23 | 18/22 | 24/24 | 24/24 | 19/24 | 13/24 |

Son satırda en yakın dakikayı, doğuş ve batışta −50′ güneş merkezi yüksekliğini, meridyen geçişini, tek gölgeyi ve iki alacakaranlıkta −18° değerini kullandık. Bu bir karşılaştırma varsayımı. Kitaptaki bütün hesap adımlarını yeniden oluşturduğumuz anlamına gelmiyor. Kitap noktasında güncel Ürdün ayarı akşam için beş dakika ekliyor. Bu farkı çıkarmak tarihsel akşam uyumunu 4/24’ten 24/24’e taşıyor. Üç ayrı sapma kaldı. Model eksi baskı olarak 1 Ocak imsak −4, 1 Mart güneş −9 ve 15 Aralık güneş −10 dakika. Basılı değerleri değiştirmedik.

## Hangi yıllarda kullanılabilir?

[2025–26 örnekleminde](jordan48.md) kullanılan yerel deneme, Marka ve Süveylah noktalarına dayanıyor. [Mart 2025’te Husna Radyosu](amman53.md) ile uyumu, 1982’ye de uygulanabileceği anlamına gelmiyor. Aradaki değişikliğin yürürlük tarihini belirleyemedik. Tarihsel veriyi güncel örnekleme katmadık. Varsayılan yöntemi, yerel denemeyi ve konumları koruduk.

[Sonuçlar](../site/calendar/review/jordan53.json) özel arşivle derlemeden sonra `node research/jordan53.mjs` kullanılarak üretilir. `node --test test/jordan53.test.mjs` ham saatleri gerektirmeden dört hesabın tarihlerini, saat dilimini ve üretim özetlerini doğrular.
