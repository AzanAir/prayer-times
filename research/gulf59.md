# Körfez · 19,5° ve 90 dakika aynı takvimden mi geliyor?

[AlAdhan 8](https://aladhan.com/calculation-methods) yazılım seçeneğinin iki kuralını bir arada benimseyen bir kurum takvimini doğrulayamadık. Arapça kaynaklarda iki sayının da geçmişi var. Aynı metinde geçmeleri bile aynı yönteme ait olduklarını göstermiyor.

## Kaynaklarda hangi kural anlatılıyor?

- [Mısır Darü’l-İftâsı, Şevki İbrahim Allâm, 20 Mart 2017, 4021 sayılı fetva](https://www.dar-alifta.org/ar/Fatwa/Details/13816/فتوى-دار-الإفتاء-المصرية-في-توقيت-الفجر) Kuveytli gökbilimci Sâlih el-Uceyrî'nin geçmişte Körfez’de **güneş doğmadan 90 dakika önce** sabah, battıktan 90 dakika sonra yatsı ezanı okunduğuna dair anlatımını aktarıyor. Bu anlatımda sabah da sabit süreye bağlı. Metindeki 1938 tarihi bir konuşmaya ait. Bir takvim kararının tarihi olarak kullanılamaz.
- Aynı fetva, Vehîb Îsâ en-Nâsır ve Nebîl Şükrî Avadullah'ın Bahreyn emirinin desteğiyle basılan *الحساب الفلكي لمواقيت الصلاة* kitabının 22. sayfasından sabah için 19,5° aktarıyor. Aktarılan bölüm yatsının süresini belirtmiyor. Sonraki incelemede [asıl sayfada](https://archive.org/download/book_tawqit/waq7.pdf#page=22) yatsı için 17,5° yazdığını doğruladık. [İki aylık karşılaştırma](gulf100.md) bunu destekliyor. Bu atıf Bahreyn'in resmî yöntemini veya yazılım seçeneğinin kökenini kanıtlamıyor.
- [Uluslararası Astronomi Merkezi, 5 Temmuz 2015](https://astronomycenter.net/fajer.html) o dönem için Mısır'da 19,5°, Suudi Arabistan'da 18,5°, Kuveyt, Umman, Bahreyn ve Katar'da 18° sabah açısı bildiriyor. BAE'yi bu listeden çıkarımla sınıflandırmadık. Fetva da bu bildiriyi aktarıyor. İkisini bağımsız iki ölçüm saymıyoruz.
- [Muhammed Şevket Avde, Ekim 2001](https://astronomycenter.net/article/2001_salat.html?l=1) Mısır'da sabah 19,5° ile birlikte yatsıda 17,5° kullanıldığını yazıyor. Bu eşleşmeyi ayrıca [Mısır Harita Kurumunun aylık takvimleri](https://www.esa.gov.eg/monthlymwaket.aspx) üzerinden kontrol ettik.

## Körfez dışında aynı sabah açısı yeterli mi?

[İskenderiye ve Asvan çalışmasındaki](egypt55.md) dört tablo, değişmeyen katalog noktaları ve aynı tarihler kullanıldı. [Körfez ayarının karşılaştırmasında](../site/calendar/review/gulf59.json) sabah başlangıcı, güneş, öğle, ikindi ve akşamın **her birinde 122/122** sonuç ±1 dakika içindeydi. Yatsıların **0/122** tanesi ±3 dakika içindeydi. Mısır ayarı aynı tarihlerde 17,5° ile 122 yatsının tamamında ±1 dakikada kaldı.

| Şehir | 2027 | Gün | Kurumun akşam–yatsı aralığı | Körfez ayarıyla yatsı ±3 dk |
|---|---|---:|---:|---:|
| İskenderiye | Ocak | 31 | 81–84 dk | 0 |
| İskenderiye | Haziran | 30 | 94–96 dk | 0 |
| Asvan | Ocak | 31 | 75–79 dk | 0 |
| Asvan | Haziran | 30 | 84–86 dk | 0 |

İskenderiye’de 90 dakika kışın uzun, yazın kısa kalıyor. [Doha'daki kontrolde](gulf48.md) ise 90 dakikalık aralık doğrulanmış, 384 sabahın tamamı ±3 dakika dışında kalmıştı. Ayrı takvimlerden uyuşan vakitleri seçip tek bir başarı oranı oluşturmuyoruz. Mısır örnekleri Körfez yönteminin değerlendirme kapsamı dışında kalıyor. Bu kontrol, yazılım seçeneğinin başka yerde kullanılmadığını kanıtlamaz.

Derlenmiş paket ve yerel arşivle `node research/gulf59.mjs` dört dosyanın özetlerini doğrular ve karşılaştırmayı yineler. `node --test test/gulf59.test.mjs` arşivsiz olarak iki yöntemin yalnız yatsıda ayrıştığını ve paydaların korunmasını sınar.
