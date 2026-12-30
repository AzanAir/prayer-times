# Körfez · 19,5° ve 90 dakika için kurum taraması

[AlAdhan yöntem listesi](https://aladhan.com/calculation-methods) ve [parametreleri](https://api.aladhan.com/v1/methods) 8 numaralı yazılım seçeneğinin kaynağı. Altı Körfez İşbirliği Konseyi ülkesinin 19,5° imsak ve akşamdan 90 dakika sonra yatsı kurallarını birlikte benimsediğini doğrulayan bir kurum kararı veya bu ikiliyle yayımlanan bir takvim bulamadık. Bir ülkenin bu kurallardan birini kullanması ikisini birlikte benimsediğini göstermiyor.

Aşağıdaki [karşılaştırma](../site/calendar/review/gulf48.json) yalnızca kapsamı sınar. Her satırda aynı altı vakit ve yerel gün kullanıldı. Kurum takvimlerini birbirinden ayrı tuttuk. Hiçbirini Körfez yönteminin başarı oranına eklemedik. İmsak sütununda sabah başlangıcı karşılaştırılıyor. On dakika önceki hatırlatma kullanılmadı.

| Şehir | Gün | İmsak ±3 | Güneş ±3 | Öğle ±3 | İkindi ±3 | Akşam ±3 | Yatsı ±3 | Yatsı aralığı (dk) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Manama | 29 | 0 | 29 | 29 | 29 | 29 | 0 | 75–76 |
| Kuveyt | 60 | 0 | 60 | 60 | 60 | 60 | 7 | 77–89 |
| Dubai | 42 | 0 | 26 | 42 | 40 | 26 | 0 | 73–79 |
| Mekke | 355 | 0 | 355 | 355 | 355 | 355 | 326 | 90 veya 120 |
| Doha | 384 | 0 | 384 | 384 | 384 | 382 | 382 | 90 |
| Umman, altı şehir | 24 | 0 | 24 | 0 | 0 | 0 | 4 | 66–84 |

## Bulgular

11 katalog noktasındaki 894 imsak hesabı da yerel takvimden üç dakikadan fazla erken. Aynı koordinatlarda basıncı sıfır alarak Güneş merkezinin −19,5° geçişini [PyEphem 4.2.1](https://rhodesmill.org/pyephem/rise-set.html) ile bağımsız hesapladık. Her sonuç kütüphaneye bir dakika içinde uydu. Umman’da yazın imsak önceki UTC gününe düşebildiğinden her gün saat 08.00 UTC’den geriye doğru arandı.

- 162 günde yayımlanan akşam ve yatsı aralığı 90 dakikadan altı dakikayı aşan miktarda farklı. İki vakit de ±3 dakika içinde olsaydı aralık hatası en fazla altı dakika olurdu. Bu günlerde koordinat değişse bile 90 dakikayı koruyarak ikisini birden tutturamayız.
- 322 günde hesaplanan imsak–güneş aralığı da yayımlanan aralıktan altı dakikadan fazla farklı. Aynı dakika düzeltmesini tüm vakitlere eklemek bu farkı gideremez. Bu inceleme kurumun hesap noktasını belirlemiyor.
- Doha’da akşam ve yatsı arasında 90 dakika var. Yine de 384 imsağın hiçbiri üç dakika içinde kalmadı. Açıyı değiştirerek başka bir yerel yöntemin sonuçlarını Körfez adına puanlamadık.

## Kaynaklar ve tarihler

- Bahreyn için [Bakanlık, Ramazan 2025](https://www.islam.gov.bh/wp-content/uploads/2025/03/MOIA-Emsakia-Booklet-E-2025.pdf#page=5) ve [Yüksek İslami İşler Konseyi açıklaması](https://scia.gov.bh/MediaCenter/pressRelease/4Aug2021.aspx).
- Kuveyt Ulusal Muhafızlarının [2020](https://www.kng.gov.kw/uploads_info/magpdf/2212_40.pdf#page=26) ve [2023](https://www.kng.gov.kw/uploads_info/magpdf/2910_3246.pdf#page=50) başkent tabloları.
- Dubai için IACAD’ın [2026 Ramazan takvimi](https://iacad.gov.ae/assets/b4d53ecb/ramadan-in-dubai-2026-ad-1447-ah.aspx#page=3) ve [1445 takvimindeki](https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf#page=171) Eylül 2023 ve Ocak 2024’ten arama dizininde görülen 12 şehir kaydı. İkindi farkı olan satırlar korundu.
- [Kral Fahd Kompleksi’nin 1448 takviminde](https://qurancomplex.gov.sa/files/prayer-calendar-1448-makkah.pdf#page=9) Mekke için 29 Ramazan gününde 120 dakikalık yatsı aralığı var. [Önceki incelemenin](umm45.md) örtüşen tarihleri tekrar eklenmedi.
- [Katar Takvim Evi](https://mail.qatarch.com/dar-releases) için [2025–26 tarihleri ve kış ekleri](local47.md). Çakışan 30 günün altı vakti de aynıydı. Her tarih bir kez sayıldı.
- [Umman Vakıflar ve Din İşleri Bakanlığının günlük formundan](https://www.mara.gov.om/arabic/calendar_page4.asp) 20 Mart, 21 Haziran, 22 Eylül ve 30 Aralık 2026 için Maskat, Salâle, Mirbat, Sohar, Nizva ve Sur. Formun altındaki tarih erişim gününde kaldı. Sorguyu her yanıtta seçili yıl, ay ve gün alanlarından doğruladık. Aylar arasında vakitler değişti. Altı konumda da güneş doğuşu dört tarihte üç dakika içinde kaldı. Öğleden sonraki saatleri 24 saate dönüştürdük.

Derlenmiş paket ve özel yerel arşivle `node research/gulf48.mjs python3` çalıştırılır. Python ortamında PyEphem 4.2.1 gerekir. `node --test test/gulf48.test.mjs` arşive ve ağa gerek duymadan 5.364 hesap değerinin özetlerini, tarihlerin tekilliğini ve aralık sınırlarını denetler.
