# Kelantan yatsı önerisi · 209 yeni coğrafi kontrol

[Öneri kuralının](kelantan91.md) hazırlandığı iki nokta dışında, [Malezya yer adları dizinindeki](https://mygeoname.mygeoportal.gov.my/pdf/03.pdf#page=16) ilçe ve konumları kullandık. Statik PDF ve dinamik dizin indirme denemeleri HTTP 503 döndürdü. Arama dizininde satır numarası, ilçe ve iki koordinatı tek satırda okunabilen kayıtları aldık. Tekrarlanan numaraları çıkardık. [Özette](../site/calendar/review/kelantan97.json) sayfa numaraları ve özel aktarımın SHA-256 değeri var. Sayfa görüntüleriyle tam doğrulama yapılmadı. Seçim eyaleti temsil eden rastgele bir örneklem değildir. Haritaların ve dizinin ortak veri kullanması mümkündür.

[PLANMalaysia](https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/Data_Sempadan_Daerah/FeatureServer/0) ve [Malaysia GeoJSON](https://github.com/atifmustaffa/malaysia-geojson) üzerinde 209 merkez noktasını iki ilçe için ayrı ayrı sınadık. Her iki harita da dizindeki sınıflandırmayla uyumlu. [Jeli Sultan Muhammad I Camisi](https://masjid.islam.gov.my/index.php/maklumatDetailMS/1/0310019) için KTN02 önerildi. Kota Bharu’daki 90–96 numaralı yedi caminin beşinde KTN01 önerildi. 94 ve 95 numaralı merkezler ilçe içinde olsa da genişletilmiş karenin tamamı koşulu sağlamıyor. Lojing’deki 86 numaralı camide öneri yok.

| İlçe | Toplam | Önerilen | Öneri yok | Doğrudan hesapta ±3 içinde gün aralığı | Onayla ±1’de %99’a ulaşan nokta |
|---|---:|---:|---:|---:|---:|
| Kota Bharu | 86 | 76 | 10 | 162–359 | 76 |
| Jeli | 81 | 79 | 2 | 210–316 | 79 |
| Diğer ilçeler | 42 | 0 | 42 | ölçülmedi | ölçülmedi |

[JAKIM e-Solat](https://www.e-solat.gov.my/) için mevcut iki 2026 takvimini kullandık. Aynı 730 bölge-gününü tekrarlamak bağımsız veri sayısını artırmaz. 167 noktada 60.955 gün hesabının her birinde diğer vakitleri ve hatırlatmayı koruduk. Öneri onaylandığında hiçbir yatsının mutlak farkı büyümedi. Doğrudan hesapta 362 gün eşiğini ±3 içinde geçen nokta yoktu. Onaylı bölgelerde 365 günün tamamı ±1 içinde kaldı. Öneri verilmeyen noktaları puandan çıkarmadık.

## Hücre boyutu deneyi

İki haritadaki 0,001° güvenlik payını sabit tuttuk. Hücre kenarını art arda yarıya indirince 167 noktadan sırasıyla 155, 161, 163 ve 164 tanesi kapsanıyor. 1809 ve 2120 numaralı noktalarda merkezin etrafındaki 0,001° pay tek başına bile ilçe içinde kalmıyor. Daha küçük kareler aynı örnekleme bakıldıktan sonra denendi. Tüm yeni kareler ayrıca doğrulanmadan ve yeni bir örneklemle sınanmadan öneri alanını genişletmedik.

Özel arşivle paket dizininde önce npm run build, ardından node research/kelantan-map97.mjs ve node research/kelantan97.mjs çalıştırılır. Kaynak dosyaları olmadan node --test test/kelantan97.test.mjs dokuz camiyi ve özet sonuçlarını sınar.
