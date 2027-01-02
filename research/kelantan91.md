# Kota Bharu ve Jeli için yatsı bölgesi önerisi

[Kelantan kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) ve [eyalet takvimi](https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf#page=2) bölge ve hesap istasyonunu ayırıyor. [Önceki kontrolde](jakim73.md) yatsı bölgesini kaynaktan okuduk. Bu kez öneri için yalnız tarih, konum, saat dilimi, yöntem ve varsa ülke kodu kullanılıyor. Kullanıcı bölge seçmişse öneri yok. Uygulama `suggestJakimIshaZone` sonucunu kullanıcıya sunabilir. [JAKIM e-Solat](https://www.e-solat.gov.my/) ile doğrulandığında `countryCode: "MY"` ve `jakimIshaZone` verilerek yalnız yatsı değiştirilebilir.

## Coğrafi kapsam

[Malaysia GeoJSON](https://github.com/atifmustaffa/malaysia-geojson) ve [PLANMalaysia ilçe sınırlarında](https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/Data_Sempadan_Daerah/FeatureServer/0) 0302 ve 0311 ilçelerini kontrol ettik. Haritaların aynı kaynaklardan türemiş olması mümkün. İlk 0,02° hücreler ve 0,005° ek pay Jeli’yi buldu, Kota Bharu’yu dışarıda bıraktı. İki noktayı gördükten sonra çözünürlüğü ve payı değiştirdik. Sonuçlar coğrafi açıdan bağımsız doğrulama sayılmaz.

Her 0,005° kareyi dört yönde 0,001° genişlettik. Genişletilmiş alan iki haritada da ilçenin içinde kalmalı. Kota Bharu için 1.107, Jeli için 3.812 kare geçti. İkinci geometri hesabı tüm kareleri yeniden sınadı. Bu pay GPS doğruluğu garantisi vermez. Sınır yakınında yerel takvimi kontrol edin. Gua Musang, Lojing ve diğer ilçelere genelleme yapmadık. Mevcut sınır katmanları geçmiş yıllardaki sınırları kanıtlamıyor.

## Aynı takvimlerle tekrar

[Özet](../site/calendar/review/kelantan91.json) 2026 için 12 noktayı, diğer beş yıl için iki noktayı içeriyor. 2026’da öneriyi kabul eden kullanıcı için yatsıda ±3 uyum 4.177’den 4.380’e, ±1 uyum 2.970’ten 3.687’ye çıktı. 2022–27’de iki kontrol noktasındaki 4.382 yatsının tamamı bir dakika içindeydi. Hiçbir mutlak fark büyümedi. Diğer beş vakit ve hatırlatma değişmedi. Aynı noktaların farklı yılları yeni coğrafi örnek sayılmadı. 8.490 kimlikte yalnız PLL9H öneri aldı. Jeli’ye kimlik atanmadı. Varsayılan puan değişmedi.

Özel arşivle sırasıyla `node research/kelantan-grid91.mjs`, `python3 research/kelantan-check91.py`, `npm run build` ve `node research/kelantan91.mjs` çalıştırılır. Arşivsiz kontroller için siteyi derleyip `node --test test/kelantan91.test.mjs` kullanın.
