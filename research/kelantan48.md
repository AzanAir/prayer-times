# Jeli için KTN02 bölge noktasının doğrulanması

[Kelantan Müftülüğünün 2025 Ramazan çizelgesi](https://www.islam.gov.my/images/ramadhan%20ALFALAH/jadual%20imsak%202025M/jadual%20imsak%202025M/JADUAL%20IMSAK%20DAN%20BERBUKA%20PUASA%20EDARAN%20MEDIA_KELANTAN.pdf#page=2) Jeli’yi ikinci bölgede gösteriyor. İkinci sayfa Pos Dakoh için 04°57′K 101°30′D, ilk sayfa Bandar Rantau Panjang için 06°01′K 101°59′D veriyor. Bu belge [JUPEM almanak sayfa 188](https://www.jupem.gov.my/storage/upload/almanak/almanak2025-1732247258.pdf#page=188) üzerindeki tekrar eden birinci bölge başlığını açıklığa kavuşturuyor. [Federal Müftülük](https://www.muftiwp.gov.my/en/artikel/bayan-al-falak/5360-bayan-al-falak-siri-ke-8-isu-isu-falak-syarie-di-malaysia) Kelantan yatsısı için 17° bildiriyor.

2–30 Mart 2025 tarihlerinde dizine alınmış PDF tablolarının 58 iftar saati de [JAKIM e-Solat](https://www.e-solat.gov.my/) arşivindeki kendi bölgesinin akşam saati ile aynı. Bölgeler ters eşleştirildiğinde aynı dakika sayısı sıfır, ±1 dakika sayısı dört, ±3 dakika sayısı ise 58. Bu nedenle yalnız ±3 ölçütü yanlış bölgeyi elemek için yeterli değil. PDF'de yatsı yok. İmsak uyarısını sabah vakti saymadık.

## KTN02 için 2022–27 yatsı kontrolü

| Seçim | Aynı dakika | ±1 | ±2 | ±3 |
|---|---:|---:|---:|---:|
| Jeli şehir noktası 18° | 0 | 67 | 981 | 1.482 |
| Jeli şehir noktası 17° | 593 | 1.182 | 1.960 | 2.191 |
| Pos Dakoh 17° | 2.002 | 2.191 | 2.191 | 2.191 |
| Yanlış bölge, Bandar Rantau Panjang 17° | 519 | 944 | 1.355 | 1.954 |

İki bölgedeki ortak saat kaymalarını ayırmak için her gün KTN02 yatsısından KTN01 yatsısını çıkardık. Hesaplanan fark 2.191 günün tamamında yayımlanan farkın ±1 dakika içinde kaldı. Noktaların sırasını ters çevirdiğimizde yalnızca 606 gün uydu. Bu kontrol [aynı yıllık takvimleri](../site/calendar/review/kelantan-years.json) kullanıyor. Payda büyümedi.

Araştırma tablosundaki KTN02 bölge kodu açıkça verildiğinde mevcut bölge işlevi kullanılabilir. 2022–26 için `calculateJakimHistoricalZone`, 2027 için `calculateJakim2027Trial` doğrulandı. [31 Malezya katalog kaydından](malaysia-ids.json) yalnız PLL9H Kelantan’da ve o da KTN01’de. Jeli şehir deneyi (5.7025, 101.8432) bir katalog kimliğine bağlı değil. KTN02 için konum kimliği değiştirmedik, yakınlıkla eşleştirme yapmadık. Bu sonuçlar varsayılan şehir puanına eklenmemelidir.

Özel arşivle `node research/kelantan48.mjs` çalıştırılarak [döküm](../site/calendar/review/kelantan48.json) yeniden üretilir. `node --test test/kelantan48.test.mjs` ham veriler olmadan yatsı tahminlerinin özetini denetler.
