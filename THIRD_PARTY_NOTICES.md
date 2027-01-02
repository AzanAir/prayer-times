# Third-party notices

The solar engine in `src/vendor/adhan` and its compiled output derive from
[Batoul Apps adhan-js](https://github.com/batoulapps/adhan-js/tree/42f9e64c00b32866485fad369bb74edf4e03674b/src).
The snapshot includes both commits in PR 243. AzanAir changed calendar date
access to UTC to isolate the calculation from the host time zone and checks
the order of adjusted, rounded events before selecting a polar substitute.
The optional Singapore profile applies Adhan JS upward rounding and its one-minute Dhuhr adjustment in the ordering check and output.
The JAKIM and Kemenag profiles also use directional minute rounding in that check.
AzanAir also retries a local day with only Asr substituted in the optional
Moonsighting method 2 profile. Seasonal twilight bounds use the local
calendar date independently of the UTC solar day at the date line.

The 2026 Malaysian zone trial converts candidate coordinates from
[Batoul Apps Adhan](https://github.com/batoulapps/Adhan/blob/3636315555304e133e0c7d110974f2a4156284a3/References/Malaysia/locations.csv)
to decimal degrees. The same MIT license applies.

The MIT License (MIT)

Copyright (c) 2016 Batoul Apps

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

AzanAir also records twilight and polar substitution flags in PrayerTimes
and PrayerTimesCalculation. These flags describe how each estimate was obtained.

## Malaysia GeoJSON

The optional Kelantan Isha suggestion grid uses interior cells from the Kota Bharu and Jeli district maps, cross-checked against PLANMalaysia.

The 2027 Malaysian trial uses east and west vertices from the
[state and district maps](https://github.com/atifmustaffa/malaysia-geojson).

MIT License

Copyright (c) 2026 Atif Mustaffa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Tunisia administrative boundaries

The interior grid in `src/gafsa-grid.ts` was derived from the [Tunisia COD-AB dataset](https://data.humdata.org/dataset/cod-ab-tun), Institut National de la Statistique, Tunisie, distributed through OCHA HDX. AzanAir selected Oued Ailou (TUN.006.001.004.006), excluded boundary cells and restricted coverage to the vicinity of Gafsa. The resulting grid represents our own calculation area. The data providers do not endorse it.
