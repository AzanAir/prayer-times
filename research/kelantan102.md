# Kelantan yatsısı · açı, istasyon ve bölge seçimi

[Federal Müftülüğün açıklamasında](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) Kelantan için yatsı açısı 17°. [Bölge kararı](https://ciri.islam.gov.my/view/get_content.php?id=10773&ty=1) ve [eyalet takviminde](https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf#page=2) Kota Bharu için Bandar Rantau Panjang, Jeli için Pos Dakoh kullanılıyor. [JAKIM e-Solat](https://www.e-solat.gov.my/) arşivinde KTN01 ve KTN02 için 2022–27 dönemini gün gün karşılaştırdık.

## Açı değişimi yeterli mi?

[504 coğrafi kaydın](kelantan98.md) 217’si iki ilçenin dışında. 15 noktada sınır denetimi öneri vermedi. Kalan 272 noktada aynı 4.382 bölge-günü tekrar kullanıldı. 595.952 karşılaştırma bağımsız takvim sayısını artırmıyor. Güncel sınırlar geçmiş yıllardaki sınırları doğrulamıyor.

| İlçe | Nokta | Standart ±3 | Yerel 17° ±3 | Yerel 17° ±1 | İstasyon 17° ±1 |
|---|---:|---:|---:|---:|---:|
| Kota Bharu | 167 | 292.881 | 365.897 | 310.397 | 365.897 |
| Jeli | 105 | 159.514 | 230.055 | 123.569 | 230.055 |

Her yıl, her konumda 17° kullanmak üç dakika sınırını sağladı. İstasyon saatinde aynı noktanın standart JAKIM hesabına göre hiçbir mutlak fark büyümedi. Bu kıyas, elle seçilmiş yerel 17° saatinin her birebir eşleşmesini koruma garantisi vermiyor. Manuel seçimleri değiştirmiyoruz. Hesaplayıcı iki haritanın birlikte desteklediği bir kod ile seçilen yatsı kodu çelişirse bunu bildiriyor.

## İstasyonların yerini değiştirince

| Hedef | Doğru kod birebir | Doğru kod ±1 | Ters kod ±1 | Ters kod ±3 |
|---|---:|---:|---:|---:|
| KTN01 | 2.022 | 2.191 | 1.037 | 1.856 |
| KTN02 | 2.002 | 2.191 | 944 | 1.954 |

Diğer istasyonda 572 sonuç üç dakikayı aştı. 50 saatin mutlak farkı azaldı, 3.162’sinin arttı. Tek günün iyi eşleşmesi bölgeyi belirlemeye yetmiyor.

## Bağımsız astronomi denetimi

[JPL DE421](https://ssd.jpl.nasa.gov/planets/eph_export.html) ile Skyfield ve [PyEphem](https://rhodesmill.org/pyephem/) kullanarak iki istasyonda kırılmasız Güneş merkezinin −17° ve −18° akşam geçişlerini hesapladık. Tam saniyeye kesip sonraki dakikaya yukarı yuvarladık. 17° için motorlar arası en büyük fark 0,237 saniyenin altında. Her iki hesap 4.382 vaktin tamamında bir dakika içindeydi. 18° ile hiçbir sonuç bu aralığa girmedi. DE421’de saniye kesmeden yukarı yuvarlamak 41 yeni birebir eşleşme kazandırırken 35’ini kaybettirdi. Yuvarlama değişmedi.

Özel arşivle derlemeden sonra `node research/kelantan102.mjs`, `node research/kelantan-swap102.mjs` ve `python3 research/kelantan102.py /path/to/de421.bsp` çalıştırılır. İstasyon hesabı tarih ve bölge başına bir kez üretilir. Her noktanın her ay başında açık bölge seçiminin aynı yatsıyı ürettiği, diğer vakitleri ve hatırlatmayı koruduğu sınanır.

[Konum özeti](../site/calendar/review/kelantan102.json) · [Ters istasyon](../site/calendar/review/kelantan-swap102.json) · [Astronomi özeti](../site/calendar/review/kelantan-solar102.json)
