# Kelantan yatsı bölgesi önerisi · daha küçük hücreler

[İlk 209 konumda](kelantan97.md) inceleme yaptıktan sonra hücre kenarını bir kez yarıya indirmeyi seçtik. Bu, önceki hücreleri dört eş parçaya ayıran en küçük değişikliktir. 0,0025° kenarlı her karenin dört yönünde 0,001° ek alanın da [PLANMalaysia](https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/Data_Sempadan_Daerah/FeatureServer/0) ve [Malaysia GeoJSON](https://github.com/atifmustaffa/malaysia-geojson) sınırlarının içinde kalmasını şart koştuk. Ayrı bir Python denetimi sınır kesişimlerini ve içeride kalmayı kontrol etti. Eski 4.919 hücrenin tüm alt hücreleri korundu. 654 yeni hücreyle toplam 20.330 hücre doğrulandı. Bu sınır payı GPS konum doğruluğu garantisi vermez.

## Ayrı coğrafi örneklem

Yeni 295 nokta için [MyGeoName Kelantan dizininin](https://mygeoname.mygeoportal.gov.my/pdf/03.pdf#page=119) arama dizinine alınmış tam satırlarını kullandık. Statik PDF’deki yer numarası ve derece, dakika, saniye üçlüleri ilk ve yeni grupta tekildir. PDF’nin bütün sayfaları doğrudan doğrulanamadı. Bu ikinci grup aynı dizindendir ve rastgele örneklem değildir. Bölgeyi puanlamak için dizindeki ilçe adı ve [Kelantan bölge kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) kullanıldı. İlçe haritaları ve dizin ortak kaynaklara dayanabilir.

| Grup | İlçe | Eski öneri | Yeni öneri | Yeni kapsanan noktalarda ±3 içinde yatsı, doğrudan → onaylı |
|---|---|---:|---:|---:|
| İlk | Jeli | 79/81 | 80/81 | 253 → 365 |
| İlk | Kota Bharu | 76/86 | 81/86 | 1.373 → 1.825 |
| Ayrı | Jeli | 24/28 | 25/28 | 252 → 365 |
| Ayrı | Kota Bharu | 79/92 | 86/92 | 2.063 → 2.555 |

İlk gruptaki 42 ve yeni gruptaki 175 diğer ilçe noktasına kod önerilmedi. Toplam 287 ilçe noktasında 272 öneri, 15 çekimser sonuç var. Hiçbir öneri dizindeki ilçeyle çelişmedi. Yeni kapsanan 14 noktada 2026 için [JAKIM e-Solat](https://www.e-solat.gov.my/) yatsılarıyla karşılaştırılan 5.110 sonucun tamamı kullanıcı öneriyi doğruladığında bir dakika içindeydi. Diğer beş vakit ve hatırlatma değişmedi. Aynı 730 bölge-günü tekrar kullanıldı. Sabit puana yeni gün eklenmedi. 8.490 katalog noktasında yalnız PLL9H öneri aldı.

Öneri kullanıcının açık bölge seçimini değiştirmez. Nokta hesabı kendi başına aynı kalır. Öneriyi kullanmadan önce JAKIM’de doğrulayın. 2026 deneyi başka yılların idari sınırlarını doğrulamaz.

## Tekrar üretim

Özel arşivle paket dizininde aşağıdaki sırayı izleyin. Önceki hücreler research/kelantan-grid91.json içinde saklanır. [Özet](../site/calendar/review/kelantan98.json) sayfa numaralarını ve girdi özetlerini içerir.

```sh
node research/kelantan-grid98.mjs
python3 research/kelantan-check98.py
npm run build
node research/kelantan91.mjs
node research/kelantan98.mjs
node --test test/kelantan9*.test.mjs
```
