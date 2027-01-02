# Marl-Hamm’da Temmuz 2026 için bağımsız tarih kontrolü

[Önceki incelemede](marl62.md) 2027 takvimini gördükten sonra seçilen iki noktayı bu kez 4–13 Temmuz 2026 için karşılaştırdık. [Namaz Takvimi’nin Hamm (Marl) sayfasının](https://www.namaztakvimi.com/almanya/hamm-marl--ezan-vakti.html) 5 Temmuz 2026 tarihini gösteren arama dizini kopyasında on tam günlük çizelge bulunuyordu. Sayfa hareketli ve aynı bağlantı bugün başka tarihleri gösterebilir.

Yayıncı Diyanet’i kaynak gösteriyor. Çizelgenin [10200 numaralı resmî takvimden](https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times) alındığını doğrulayacak bir kimlik görünmüyor. [DİTİB rehberi](https://www.ditib.de/default.php/contact/default.php?13=&abc=M&filter=alphabet&id=13&lang=de) Fatih Camii'nin yerini doğruluyor. 2023 veya 2026 yazı için bölgenin resmî aylık ya da yıllık afişini bulamadık. Bu nedenle bu ikincil veriyi resmî doğruluk oranlarına katmadık.

| Vakit | Marl-Hamm birebir | Hamm birebir | Kazanılan | Kaybedilen |
|---|---:|---:|---:|---:|
| İmsak | 1 | 7 | 6 | 0 |
| Doğuş | 8 | 10 | 2 | 0 |
| Öğle | 8 | 9 | 1 | 0 |
| İkindi | 9 | 10 | 1 | 0 |
| Akşam | 8 | 8 | 0 | 0 |
| Yatsı | 0 | 9 | 9 | 0 |
| Toplam | 34 | 53 | 19 | 0 |

Her iki noktada da 60 saatin tamamı bir dakika sınırında. ±3 dakikada kazanç ve kayıp yok. Katalog imsağı dokuz gün bir dakika erken, yatsısı on gün bir dakika geç. İki tahmin en fazla bir dakika farklıysa katalog saatini koruyan önceki deneme bu örnekte hiçbir saati değiştirmiyor.

[DE421 taramasına](../site/calendar/review/marl-solar62.json) göre 2026’da 18° sabah geçişinin ilk kez kaybolduğu gün iki noktada da 22 Mayıs. Geçişin olmadığı son gün ise Marl-Hamm’da 21 Temmuz, Hamm’da 22 Temmuz. On günlük örnek o sınırı kapsamıyor. İlk gün farkını sınamak için özellikle 22 Mayıs 2023 ve izleyen günlerin resmî çizelgesi gerekli. Bu bulgu tek başına koordinat değişikliğini desteklemiyor. U3YA6 ve üretim hesabı korundu.

## Yerel tekrar

Özel CSV’nin SHA-256 özeti `594c6b71ade33067e75b7cb749ecb363a45614ef9a56d995340c98c721bab130`. Derlenmiş kütüphaneyle depo kökünde çalıştırılır.

```sh
node --input-type=module <<'JS'
import {calculateDiyanetEstimate} from "./dist/index.js";
import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const csv = read("test-data/private/swarm/marl80-de/namaztakvimi.csv");
assert.equal(createHash("sha256").update(csv).digest("hex"),"594c6b71ade33067e75b7cb749ecb363a45614ef9a56d995340c98c721bab130");
const {sites} = JSON.parse(read("site/calendar/review/marl-solar62.json"));
const [header,...rows] = csv.toString().trim().split("\n").map(line=>line.split(","));
const minute = t=>parseInt(t)*60+Number(t.slice(-2));
for(const [j,key] of header.slice(1).entries()){
  const errors = rows.map(([date,...truth])=>[sites.marl,sites.hamm].map(([latitude,longitude])=>{
    const v = calculateDiyanetEstimate({date,latitude,longitude,timezone:"Europe/Berlin",countryCode:"DE",diyanetProfile:"world",polar:"seasonal"})[key];
    assert.equal(v.dayOffset,0);
    return minute(v.time)-minute(truth[j]);
  }));
  assert.ok(errors.every(([a,b])=>Math.max(Math.abs(a),Math.abs(b),Math.abs(a-b))<=1));
  console.log(key,...[([a])=>!a,([,b])=>!b,([a,b])=>a&&!b,([a,b])=>!a&&b].map(f=>errors.filter(f).length));
}
JS
```
