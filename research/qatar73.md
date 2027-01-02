# Doha · 25 Şubat ve 17 Mart 2026 akşamları

Sabit 90 günlük örneklemde standart `qatar` hesabı iki gün akşamı dört dakika erken veriyor. Her iki tarafta da yatsı akşamdan tam 90 dakika sonra geldiği için aynı iki sapma yatsıda tekrarlanıyor. Dört saat, iki ayrı gün batımına bağlı. Bu tarihlerde bir saat dilimi düzeltmesi gerekmiyor.

## Yerel kayıtlar

[Katar Takvim Evinin Ramazan imsakiyesi](https://www.qatarch.com/public/uploads/orginal/emsakia/emsakya.pdf) için arşivlenen 1447 tablosunu kullandık. Kurum sonraki yıllarda aynı bağlantının içeriğini değiştirebilir. Doha’da yayımlanan *Gulf Times* gazetesinin iki günlük sayısında akşam, iftar ve yatsı değerleri basılı takvimle uyuşuyor. Öğle ve ikindi ise iki sayıda da birer dakika erken. Bu yüzden gazeteyi yalnızca ilgili saatleri kontrol etmek için kullandık. Gazetenin bağımsız bir hesap yaptığına dair kanıt yok.

| Tarih ve gazetenin ön sayfası | Kurum ve gazete, akşam / yatsı | Standart NPZJS | Mevcut NPZJS katalog kuralı |
|---|---|---|---|
| [25 Şubat](https://www.gulf-times.com/pdf/2026/02/25/main-20260225-1.pdf?ts=003352#page=1) | 17.37 / 19.07 | 17.33 / 19.03 | 17.36 / 19.06 |
| [17 Mart](https://www.gulf-times.com/pdf/2026/03/17/main-20260317-1.pdf?ts=005032#page=1) | 17.47 / 19.17 | 17.43 / 19.13 | 17.46 / 19.16 |

[Kurumun 1447 takvimindeki açıklama](https://www.qatarch.com/public/uploads/orginal/documents/1%29%20ALMOHARAM%20NEW%20BG%20AR%201447%20OK.pdf#page=3) Doha saatlerinin doğu kıyısında El Hor’dan El Vekre’ye kadar ortak referans olduğunu bildiriyor. Bu, tüm kıyıda aynı astronomik gün batımının gerçekleştiği anlamına gelmiyor. Bu iki tarihe özel resmî bir istisna veya sabit üç dakika payını açıkça belirleyen kurum metni doğrulanamadı.

## Hangi noktada yuvarlama değişiyor?

[El-Arab, 15 Kasım 2012](https://alarab.qa/article/15/11/2012/216563-دقيقة-إلى-5-دقائق-فرق-توقيت-بين-الدوحة-وأبو-سمرة-ودخان) 1434 yılı duvar takvimi için referansın büyük cami ile Emirlik Divanı arasında olduğunu aktarıyor. [Eş-Şark, 13 Haziran 2017](https://al-sharq.com/article/13/06/2017/جامع-الشيوخ-منارة-شامخة-مازالت-تصدح-بصوت-الحق) buradaki büyük caminin Şuyûh Camisi adını da taşıdığını bildiriyor. Güncel resmî hesap noktasını doğrulayamadık. Konum etkisini sınamak için [cami](https://mapcarta.com/W220089109) ve [divan](https://mapcarta.com/W25991879) işaretlerinin koordinatlarını ve aritmetik orta noktasını aldık. Bu noktaları vakitlere göre ayarlamadık.

Bağımsız kontrolde Skyfield 1.55 ve [JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile deniz seviyesinde Güneş merkezinin yerel ufkun 50 yay dakikası altına indiği anı hesapladık. İkinci bir kırılma düzeltmesi eklemedik. Aşağıdaki değerler Katar saatiyle saniyeye yuvarlanmıştır.

| Nokta | Enlem, boylam | 25 Şubat | 17 Mart |
|---|---|---|---|
| NPZJS | 25.251557, 51.564826 | 17:33:26 | 17:43:27 |
| Divan | 25.29122, 51.52705 | 17:33:33 | 17:43:36 |
| Cami | 25.28919, 51.52852 | 17:33:33 | 17:43:36 |
| Orta nokta | 25.290205, 51.527785 | 17:33:33 | 17:43:36 |

Yaklaşık yedi ve dokuz saniyelik farklar en yakın dakika sınırını geçiyor. Standart hesapta tarihî merkez iki günü de birer dakika ileri alıyor. Kalan üç dakikanın nedenini bu koordinatlarla açıklayamayız. Merkeze sabit üç dakika eklemek iki tarihi de birebir tutturuyor. Aynı işlem başka tarihlerde uyumu düşürüyor.

## 708 günle sınama

[2025–26 arşivindeki](qatar50.md) 708 tekil tarihi üç kural ve dört konumla yeniden hesapladık. İlk 90 gün bu 708 güne dahildir. Kritik iki gün 90 günlük örneklemdeki tek ±3 dakika aşımıdır. Diğer 618 günün tümü standart NPZJS hesabında zaten ±3 dakika içindedir. Her satır akşam ve yatsı için ayrı ayrı geçerlidir. Sabit +3, en yakın dakikaya yuvarlanmış akşama üç dakika ekler. Katalog kuralı ham batımı tam dakikaya yukarı yuvarlayıp iki dakika ekler.

| Konum ve kural | Birebir / 708 | ±1 / 708 | ±3 / 708 | Mevcut kataloğa göre kaybedilen birebir |
|---|---:|---:|---:|---:|
| NPZJS standart | 0 | 15 | 706 | 428 |
| NPZJS sabit +3 | 160 | 693 | 708 | 306 |
| NPZJS mevcut katalog | 428 | 708 | 708 | 0 |
| Orta nokta standart | 0 | 59 | 708 | 428 |
| Orta nokta sabit +3 | 111 | 649 | 708 | 357 |
| Orta nokta katalog kuralı | 348 | 708 | 708 | 91 |
| Divan katalog kuralı | 349 | 708 | 708 | 91 |
| Cami katalog kuralı | 351 | 708 | 708 | 88 |

**Öneri:** Standart yöntem, manuel seçim, NPZJS koordinatı ve mevcut katalog davranışı korunsun. İki günü birebir yapan orta nokta ve üç dakika denemesi, mevcut kataloğa göre vakit başına 357 birebir ve 59 adet ±1 eşleşme kaybediyor. 90 günlük sabit karşılaştırmada standart hesap akşam ve yatsı için ayrı ayrı 88/90 (%97,78), katalog hesabı ise ayrı ayrı 90/90 (%100) ±3 dakikada kalıyor. Bu iki sonucu ayrı gösterin. Daha geniş arşivde standart hesap 706/708 (%99,72) olduğu için sabit karşılaştırmanın paydasını değiştirmeyin.

Yerel tekrar için özel arşivdeki `qatar73/check.mjs` ve `qatar73/check.py` kullanıldı. İlki çakışan tarihlerde altı saatin eşitliğini ve 90 dakikalık yatsı aralığını denetler. İkincisi iki tarihteki astronomik karşılaştırmayı çevrimdışı yapar. Takvim dosyaları ve test araçları yerelde kalır.
