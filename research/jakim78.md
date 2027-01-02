# Kota Bharu’da katalog kimliği ve iki backend hesap yolu

## Sabit örneklemdeki 203 fark

[2026 arşivindeki 12 kodun](jakim73.md) hiçbiri güncel 8.490 kayıtlı konum kataloğunda bir kimlikle eşleşmiyor. KTN01 ve KTN02 birer JAKIM bölge kodu. İki şehir vekilinin koordinatlarında birebir katalog eşleşmesi de bulunmuyor.

- KTN01 için 88 yatsı ±3 dakika dışında. Gerçek Kota Bharu kaydı PLL9H’nin standart koordinat hesabıyla bunların 38’i zaten eşik içine giriyor. Diğer 50 gün, kimlikle yapılan otomatik seçimde düzeliyor. 365 gün boyunca katalog seçimi doğrulanmış KTN01 yatsısını aynen veriyor. 365/365 sonuç ±1 içinde, mutlak farkı büyüyen gün yok. Diğer beş vakit standart katalog hesabıyla aynı.
- KTN02’de kalan 115 fark Jeli vekiline ait. [Sınır denetiminde](kelantan61.md) bu bölgede katalog kaydı bulunmadı. Eldeki katalogdan yeni bir otomatik kimlik ataması çıkaramıyoruz.

`createCatalogCalculator(locations)` ile oluşturulan hesaplayıcıya ilk argüman olarak `"PLL9H"` verilince yerel seçim çalışıyor. Aynı kaydın nesne olarak verilmesi standart koordinat hesabını seçiyor. Arşivde kodu doğrulanmış koordinatlarda `method: "jakim"`, `countryCode: "MY"`, `timezone: "Asia/Kuala_Lumpur"` ile `jakimIshaZone` kullanılabilir. Kodu şehir adına veya en yakın noktaya göre tahmin etmemek gerekir.

## İlk ölçümde v3 doğrulanmış kimliğe rağmen istasyonu atlıyordu

Yerel backend’in kurulu `@azanair/prayer-times@0.6.0` bağımlılığıyla `resolveReviewedPrayerProfile(packAirId("PLL9H"), "auto", "standard", version)` çağrısını iki sürüm için çalıştırdık. İkisinde de yöntem 16 (JAKIM), saat dilimi Asia/Kuala_Lumpur, otorite 15323 ve konum 6.04861° K, 102.273206° D. `prayer_profile_writer.ts` dosyasındaki gibi `airLocation` ve kayıtlı saat dilimi kurallarıyla `localPrayerDay` çağrıldı. Sonuçta `record.y` ile [JAKIM e-Solat](https://www.e-solat.gov.my/) KTN01 arşivi karşılaştırıldı.

| Dönem | Sürüm | Gün | Birebir | ±1 | ±2 | ±3 |
|---|---|---:|---:|---:|---:|---:|
| 3 Haziran–31 Aralık 2026 | v2 | 212 | 195 | 212 | 212 | 212 |
| 3 Haziran–31 Aralık 2026 | v3 | 212 | 0 | 0 | 13 | 176 |
| 2027 | v2 | 365 | 339 | 365 | 365 | 365 |
| 2027 | v3 | 365 | 0 | 0 | 28 | 317 |

Saat dilimi kaydı 1 Haziran 2026 UTC’de başlıyor. Sınırda komşu gün hesaplarını kapsamak için ilk iki gün teste alınmadı. 2026’da `0.5.0/jakim/KTN01.csv`, 2027’de `0.5.0/additional/jakim/KTN01/2027.csv` kullanıldı. Ölçüm yerel kodla yapıldı. Canlı hizmette v3 kullanan istemcilerin kapsamı test edilmedi.

`backend/cloudflare/prayer/src/local_prayer.ts` içindeki `version === 2` dalı doğrulanmış katalog kimliğini kullanıyor. v3 yolu ise `calculateCheckedOvernightEvents` çağrısına yalnızca nokta bilgisi taşıyor. Kimliğin kaybolması iki hesap arasındaki farkı açıklıyor. Bu 36 ve 48 günlük ±3 kayıpları sabit örneklemin 203 farkına eklenmemeli.

## Yerel düzeltme sonrası

V2 ve v3, üç doğrulanmış kimlik için aynı günlük hesaplamayı kullanıyor. Önceki yatsıyla çakışma denetimi de önceki günün kendi katalog kuralını kullanıyor. V3 zaman damgalarını ve kayıtlı saat dilimi denetimini koruduk. Yerel denemede 3 Haziran 2026–31 Aralık 2027 arasında PLL9H, NPZJS ve 26TG9 için standart ve Hanefî ikindiyle toplam 3.462 günlük karşılaştırmada v2 ile v3 saatleri ve tahmin işaretleri aynıydı. Hiçbir ardışık gün çakışmadı.

Kota Bharu’da 2026’nın son 212 gününde 195 yatsı birebir, tamamı ±1 içinde. 2027’de 339 birebir, 365/365 ±1 içinde. Yılın iki kısmı birlikte ±3 dışındaki 84 vakit eşik içine girdi. İkindi tercihini ayrı bir gözlem saymadık. Bu ölçüm canlı sistemde yapılmadı. İncelenen Android, Apple ve web yönlendirme listelerinde bu üç şehir için v3 seçimi görülmedi.

Özel arşivdeki `swarm/jakim78/localAudit.mjs` dosyasını backend Worker dizininde esbuild standart girdisiyle paketleyip Node ile çalıştırdık. Kurum takvimleri ve ölçüm betiği yerel arşivde kaldı.
