# Kafsa’da katalog noktası ve ufuk alçalması

[Tunus Astronomi Derneğinin yıllığında](https://www.sat.tn/wp-content/uploads/2014/12/ezzij-Tn-2016.pdf) Kafsa (قفصة) için verilen 314 metreyi kullandık. [INM namaz vakitlerini](https://www.meteo.tn/horaire_gouvernorat/2027-01-15/365/638) aynı günün [güneş doğuşu](https://www.meteo.tn/lever_coucher_gouvernorat/2027-01-15/365/638) ile eşleştirdik. Her ikisinde de il 365, ilçe 638, tarih ve nokta aynı olmalı. Kurum noktası 34,421° K ve 8,787° D. Katalog kimliği 26TG9 için 34,425° K ve 8,78417° D korunuyor.

Önceki 16 günün dördü 2025, on ikisi 2026 yılına ait. 2027 için dört mevsim tarihiyle her ayın 15’ini kullandık. Bu son 12 tarihi almadan önce yükseklik ve [dört vakte uygulanan formül](atlas46.md) belirlenmişti. Aynı tarihi iki konumda ölçmek örneklem sayısını artırmıyor.

| 26TG9 | Nokta ±3 | Yerel ±3 | Yerel ±1 | Yerel birebir |
|---|---:|---:|---:|---:|
| İmsak | 24 | 32 | 32 | 30 |
| Güneş | 32 | 32 | 32 | 31 |
| Öğle | 32 | 32 | 32 | 30 |
| İkindi | 32 | 32 | 32 | 18 |
| Akşam | 28 | 32 | 32 | 30 |
| Yatsı | 24 | 32 | 32 | 31 |

Ufuk alçalmasını arccos(6371000 / (6371000 + 314)) ile hesapladık. İmsak ve yatsı için 18°, doğuş ve batış için 50 yay dakikasına bu açıyı ekledik. Akşam payı iki dakika. Hatırlatma imsaktan on dakika önce. Öğle ve ikindi aynı kaldı. İki noktada da birebir, ±1, ±2 ve ±3 düzeylerinin hiçbirinde eşleşme kaybı olmadı.

Bu model, yerel ufkun ölçümü veya INM’nin formülünün teyidi anlamına gelmiyor. 1.095 günün 32’sinde takvimle karşılaştırma yaptık. Diğer 1.063 günde vakit sırasını ve tarihleri sınadık. Sonucu diğer şehirlere veya yıllara taşımıyoruz. Hesap yalnızca [kimlikle çağrıda](../docs/catalog.tr.md#kimliğe-bağlı-yerel-vakitler) kullanılır. Açık bölge seçimi, koordinat çağrısı ve standart profil korunur. Ana araştırma puanı özgün nokta sonuçlarını göstermeyi sürdürür.

[Sayım ve kaynak özetleri](../site/calendar/review/gafsa48.json) özel arşivden derlemenin ardından `node research/gafsa48.mjs` ile üretilebilir. `node --test test/gafsa48.test.mjs` ham veri gerektirmez.
