# JAKIM · Yerel GPS profilinde yatsı istasyonu

[Kelantan’ın yayımlanmış kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) Kota Bharu için Bandar Rantau Panjang, Jeli için Pos Dakoh istasyonunu gösteriyor. [Federal Müftülük](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) Kelantan için yatsıda 17° kullanıldığını belirtiyor. [İki sınır katmanının birlikte kontrolü](kelantan98.md) ve [istasyonların bağımsız astronomi denetimi](kelantan102.md) bu çalışmanın başlangıç noktasıdır.

## Davranış

Geliştirme sürümündeki [katalog hesaplayıcısı](../docs/catalog.tr.md) için koordinatla birlikte açıkça yerel profil istenirse 2022–27 tarihli, MY ve Asia/Kuala_Lumpur bilgili JAKIM çağrılarında yalnız yatsı istasyonu belirlenir. Kapsam doğrulanmış iç hücrelerle sınırlıdır. Ülke kodu eksikse, varsayılan nokta hesabında veya sınırda istasyon seçilmez. Bir bölge veya istasyon zaten seçildiyse o seçim geçerlidir. Kimlik ile yapılan çağrılar aynı kurallarla devam eder. Jeli için yeni kimlik oluşturulmadı. Bu değişiklik henüz uygulamalara dağıtılmadı.

## Sonuçlar

[JAKIM e-Solat](https://www.e-solat.gov.my/) kaynaklı aynı 2026 takvimleri ve aynı 12 koordinat iki kez çalıştırıldı. Ölçümde konumların kodları hesaplayıcıya verilmedi. Türkiye saati veya başka bir saat dilimi düzeltmesi yok. Bölge başına 365 gün, vakit başına 4380 karşılaştırma var.

| Vakit | Standart ±3 | Yerel GPS ±3 |
|---|---:|---:|
| Sabah | 4380 | 4380 |
| Doğuş | 4380 | 4380 |
| Öğle | 4380 | 4380 |
| İkindi | 4380 | 4380 |
| Akşam | 4380 | 4380 |
| Yatsı | 4177 | 4380 |

Yatsıda ±1 uyum 2970’ten 3687’ye çıktı. Sadece iki bölgenin 2022–27 dönemindeki toplam 4382 yatsısı ±1 içinde kaldı. Aynı takvim satırlarını başka noktalarda denemek bağımsız gözlem sayısını artırmıyor. İlk iki koordinat sınır hücrelerinin geliştirilmesinde kullanıldı. Bu nedenle 12 noktalık sonuçlar tek başına coğrafi doğrulama sağlamaz. Elle seçilen yerel 17° hesabı istasyona zorlanırsa iki şehirde toplam 27 birebir sonuç kaybolur. Bu yüzden iki manuel seçeneği de koruduk.

[Sayısal sonuçlar](../site/calendar/review/kelantan109.json) dört tarihte 20.330 hücre merkezini, ayrıca istasyon ile basılı saat bir dakika farklı olduğunda her yatay hücre dizisinin doğu kenarı yakınında iki örnek noktayı kapsar. 81.320 merkez ve 127.816 kenar karşılaştırmasında standart yatsı hesabına göre mutlak hata artmadı. Bunlar sürekli alanın tamamı için ispat sağlamaz. GPS hata yarıçapı ve geçmiş sınırlar bilinmiyor. 21 Haziran 2026’da 8490 katalog kaydı koordinat nesnesi olarak tekrar denendi. Yalnız PLL9H koordinatında yatsı değişti.

Standart nokta karşılaştırması ana tabloda ayrı tutuldu. Özel arşivle derlemeden sonra `node research/kelantan109.mjs`, arşivsiz regresyon için `node --test test/kelantan109.test.mjs` çalıştırılır.
