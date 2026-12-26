# Diyanet model rules and sources

[Usage guide](diyanet.md)

The congress announcement confirms publication. For the decisions we cite TRT’s account. The IGMG statement describes the joint calendar. These sources have different scopes.

<a id="solar"></a>

## Türkiye

A Diyanet astronomer described 18° dawn and 17° nightfall, with no added margin for either. We use these angles. Rounding to seconds before minutes is our choice.

[Diyanet proceedings, İlhami Aşıkkaya, pp. 222–223](https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112)

<a id="margins"></a>

## Daytime events

We use a one-length shadow for Asr and add 5 minutes at noon and 4 at Asr. The proceedings describe 7.5–8 minutes around sunrise and sunset. Our fixed −7/+7 minutes and −0.833° horizon are approximations.

[Diyanet proceedings, İlhami Aşıkkaya, pp. 222–223](https://www2.diyanet.gov.tr/dinisleriyuksekkurulu/Documents/G%C3%9CNCEL%20D%C4%B0N%C4%B0%20MESELELER%20V.pdf#page=112) · [TRT report of congress decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html)

<a id="country"></a>

## 16° or 17°

TRT reports 17° for the congress. IGMG specifies 16° for the joint calendar. Selecting by the northernmost catalog point of each country group (45° N cutoff) is our hypothesis.

[TRT report of congress decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html) · [IGMG statement, items 3–6](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/)

<a id="dawn"></a>

## Last dawn

IGMG describes one third of the sunset-to-dawn interval and the last observed dawn when twilight disappears. We transfer that fraction to subsequent nights and scale the dawn interval by 18/16. The reported 17° approach uses a different ratio.

[TRT report of congress decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html) · [IGMG statement, items 3–6](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/)

<a id="limits"></a>

## Day and night limits

TRT reports a five-hour minimum centered on noon and limits based on June 21. We center on adjusted noon and apply June 21 bounds from 60° N. This threshold is an implementation choice. Missing sunrise or sunset can leave dates unresolved.

[2021 congress announcement](https://erzurum.diyanet.gov.tr/askale/sayfalar/contentdetail.aspx?ContentId=840&MenuCategory=Kurumsal) · [TRT report of congress decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html)

<a id="transition"></a>

## Summer transition

AzanAir inferred the 22.18° annual minimum night depth, shortest-night reference and linear 20-minute transition from archived times. Calendar agreement does not establish an official formula.

[Diyanet calendar used for comparison](https://namazvakitleri.diyanet.gov.tr/)

<a id="polar"></a>

## Northern polar estimates

For a year with a missing sunrise or sunset, the northern 16° world model offers two experimental estimates. Both use adjusted noon ±150 minutes on polar nights and ±570 minutes during midnight sun. Estimated Maghrib can precede physical sunset. When Asr is missing or tied with noon, we place it one minute later for scheduling. The June 21 bounds and seasonal direction apply before clock changes.

[TRT report of congress decisions](https://www.trthaber.com/haber/guncel/uluslararasi-namaz-vakitleri-kongresi-sona-erdi-612071.html) · [IGMG statement, items 3–6](https://camiahaber.com/2022/12/08/igmg-din-istisare-kurulundan-ortak-takvim-aciklamasi/)

<a id="horizon"></a>

## Seasonal and horizon options

The seasonal option uses a daily solar approximation and caps the autumn transition at 20 days. The seasonal-horizon option uses event-time solar positions with a horizon of −50 arcminutes, checks rise and set separately and uses the preceding sunset for the last dawn. The transition can exceed 20 days if sunrise exists at the dawn crossover or sunset at the Isha crossover. These are experimental choices. Abrupt changes are possible. The original seasonal model used Longyearbyen 2027 for calibration.

[US Naval Observatory solar definitions](https://aa.usno.navy.mil/faq/RST_defs) · [AMJA on polar estimates](https://www.amjaonline.org/fatwa/en/21730/polar-prayer-times-fasting)
