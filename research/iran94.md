# Tahran Üniversitesi · 1404 ve 1405 yıllarının günlük karşılaştırması

[Üniversitenin Takvim Merkezi](https://calendar.ut.ac.ir/اوقات-شرعي-مراکز-استانها) her şehir için ayrı bir yıllık PDF yayımlıyor. [Önceki sütun incelemesindeki](tehran65.md) altı PDF’nin metnini web okuyucusunda açtık. Doğrudan indirme bir HTML sayfası döndürdü. Ham PDF yerine günlük sayısal aktarımları özel arşivde sakladık.

| Şehir | Katalog | Üniversite noktası (K, D) | 21 Mart 2025 – 20 Mart 2026 | 21 Mart 2026 – 20 Mart 2027 |
|---|---|---|---|---|
| Tahran | 2MY67 | 35,70° ve 51,42° | [1404](https://calendar.ut.ac.ir/documents/2139738/46899016/Tehran1404.pdf/7e6f68c1-40fb-00a1-e45c-52a6a06b7b55?t=1738732909038) | [1405](https://calendar.ut.ac.ir/documents/2139738/7098005/Tehran1405.pdf/326ce4fc-cf06-a78d-9d40-e45af83612a4?t=1771052762738) |
| Meşhed | 9TEVV | 36,29° ve 59,62° | [1404](https://calendar.ut.ac.ir/documents/2139738/46899016/Mashhad1404.pdf/793eb773-d94f-a43b-ccf0-cb29bb824f5f?t=1738732901341) | [1405](https://calendar.ut.ac.ir/documents/2139738/7098005/Mashhad1405.pdf/0a7ea80c-ad03-5496-a983-3d55bd66b911?t=1771052758861) |
| İsfahan | J63MY | 32,65° ve 51,67° | [1404](https://calendar.ut.ac.ir/documents/2139738/46899016/Isfahan1404.pdf/714c8350-2c78-43ba-48c3-b51227703f99?t=1738732898013) | [1405](https://calendar.ut.ac.ir/documents/2139738/7098005/Isfahan1405.pdf/58eb35a1-928a-d23c-fb32-d9dc544dca8c?t=1771052768157) |

Altı belgedeki 72 başlıkta aynı saat sıralaması görüldü. Sağdan sola yazılan saatleri kronolojik sıraya aldık. Her belgede sayfa başlığına bitişen 11 ay başını koruduk. Aktarımda gün adları miladi tarihlerle uyumluydu. Tekrar çalıştırma sırasında yıl, ayın günü ve saat sırası denetleniyor. Tahran 1405 aktarımının SHA-256 değeri önceki arşivle aynı.

## Vakit başına 2.190 karşılaştırma

| Vakit | Üniversite noktasında birebir | Katalogda birebir | İki hesapta da ±1 dk | Üniversite noktasına geçince kaybolan birebir |
|---|---:|---:|---:|---:|
| İmsak | 2.165 | 2.124 | 2.190 | 7 |
| Güneş | 2.158 | 2.103 | 2.190 | 8 |
| Öğle | 2.167 | 2.124 | 2.190 | 3 |
| Akşam | 2.163 | 2.105 | 2.190 | 4 |

Üniversite noktasında 8.653, katalogda 8.456 birebir eşleşme var. Noktayı değiştirince 219 vakit birebir eşleşmeye giriyor, 22 vakit bir dakika uzaklaşıyor. Katalog kimliklerini ve koordinatlarını koruduk. Önceki [Persian Calendar](https://www.persian-calendar.com/prayer-times/tehran) örneklemindeki 90 konum-günde iki yayın arasında 336 birebir eşleşme ve 24 bir dakikalık fark var. Ortak günler toplanmadı. 1405 Tahran da önceki yıllık karşılaştırmayla aynı tarihlerden oluşuyor.

## İkindi ve yatsı

Gün batımı ile şerî gece yarısı bu iki namazın karşılaştırmasında kullanılamaz. [Fazilet saatleri de farklı bir tanım](iran77.md). PyEphem 4.2.1 ile basınç sıfırken, üniversite noktalarında öğle gölgesine bir cisim boyu ekleyip ikindiyi, Güneş merkezinin −14° geçişinden yatsıyı hesapladık. AzanAir ile birebir eşleşme ikindide 2.147, yatsıda 2.144. Her ikisinde de 2.190 sonuç bir dakika içinde. Bu kontrol, üniversitenin o kuralları benimsediğini kanıtlamaz. İki resmî oran boş kaldı.

[Toplu sonuçlar](../site/calendar/review/iran94.json) için derlemeden sonra özel arşivle `python3 research/iran94.py` ve `node research/iran94.mjs` çalıştırılır. `node --test test/iran94.test.mjs` iki noktanın her günkü hesaplarını ve boş sütunları arşiv olmadan kontrol eder.
