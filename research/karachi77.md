# Karaçi · En kısa gölge ile meridyen geçişi

[Benûrî’nin 2 Ağustos 2018 tarihli cevabının ikinci maddesi](https://www.banuri.edu.pk/readquestion/143909201663/02-08-2018), gölgenin kısalmasının durduğu sıradaki uzunluğu asıl gölge olarak tanımlıyor. Gölgenin yeniden uzamaya başlamasını zeval ve öğle vaktinin başlangıcı olarak anlatıyor. [17 Kasım 2020 cevabında](https://www.banuri.edu.pk/readquestion/144204200034/17-11-2020) asıl gölgeye cismin iki boyunun eklenmesi ise öğlenin bitişini tarif ediyor. Dolayısıyla bu ikinci eşik başlangıcı ölçmekte kullanılamaz.

[Davet-i İslami’nin Urduca öğle bölümü](https://www.dawateislami.net/women-magazine/ur/faizan-dawat-e-islami/namaz-ke-auqat) aynı gözlem işaretini kullanıyor. İki kurumun anlatımları birbirine çok yakın. Bunları iki bağımsız gözlem dizisi saymadık. [Daimî çizelgedeki](karachi65.md) zeval sütununun hangi tanımla, hangi saniye kuralıyla basıldığı açıklanmıyor.

## 2026 için geometri kontrolü

Karaçi VSUY9 noktasında (24,8608° K ve 67,0104° D, UTC+5) dik bir cismin yatay düzlemdeki en kısa gölgesini Güneş merkezinin en yüksek konumuyla modelledik. Güneş’in deklinasyonu gün içinde değiştiğinden bu an meridyen geçişinden birkaç saniye ayrılabilir. [Önceki meridyen kontrolündeki](karachi-transit.py) 365 tarihi, aynı basınçsız PyEphem 4.2.1 ayarını ve aynı çizelge aktarımını kullandık. Daimî çizelgeyi 2026 tarihlerine uygulamak, kurumun 2026’da ayrı bir yıllık gözlem yaptığı anlamına gelmiyor.

Yerel meridyen geçişi çevresinde en kısa gölge anı **8,9 saniye önce ile 9,0 saniye sonra** arasındaydı. İki anı en yakın dakikaya yuvarlayınca 329 tarihte aynı dakika çıktı. Gölgeye göre 23 tarih bir dakika erken, 13 tarih bir dakika geç oldu.

| 2026 karşılaştırması | Aynı dakika | ±1 dakika |
|---|---:|---:|
| [Meridyen geçişi ve basılı zeval](../site/calendar/review/karachi-transit.json) | 305/365 | 365/365 |
| Gölge minimumu ve basılı zeval | 313/365 | 365/365 |
| Gölge minimumu ve AzanAir öğle saati | 330/365 | 365/365 |

Hesabı tekrarlamak için meridyen geçişi anı ile 60 saniye öncesi ve sonrasında gözlemciye göre Güneş’in dik açıklığını δ, saat açısını H, yerel enlemi φ alıp yükseklik sinüsünü hesapladık. H değerini yerel yıldız zamanından görünür sağ açıklığı çıkararak bulduk.

```text
y = sin(φ) sin(δ) + cos(φ) cos(δ) cos(H)
a, b, c = y(t − h), y(t), y(t + h)
tepe zamanı ≈ t + (h / 2) × (a − c) / (a − 2b + c)
```

h değerini 30 ve 90 saniyeye değiştirince yuvarlanmış sonuçlar değişmedi. Kütüphanenin mevcut Karaçi ve Hanefî ayarı, önceki 365 öğle hesabının tümünü yeniden üretti. Gösterilen dakikayı sıfırıncı saniyeden başlatırsak 179 gün modeldeki en kısa gölgeden önceye denk geliyor. Yakın bir dakika eşleşmesi, namaza o dakikanın başında başlanabileceğini doğrulamıyor.

**Karar.** Sekiz ek birebir eşleşme, basılı zevalin hangi algoritmayla üretildiğini belirlemeye yetmiyor. Geometri kontrolünü resmî öğle başlangıcı karşılaştırmasına eklemedik. Kurumun doğrudan yayımladığı ayrı bir başlangıç saati bulamadık.
