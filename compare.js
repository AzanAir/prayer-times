const requested = new URLSearchParams(location.search).get("id");
let place=atlas.points.find(p=>p[0]===requested)||atlas.points.find(p=>p[0]==="BJU89");
let date="2027-03-15",left=new URLSearchParams(location.search).get("method");
if (!AzanAir.methods.includes(left)) left="mwl";
let right=left==="isna"?"mwl":"isna";
mount(()=>{
  const options=AzanAir.methods.map(m=>`<option value="${m}">${m.toUpperCase()}</option>`).join("");
  main.innerHTML=heading("Prayer Times · 21 "+t("methods","yöntem"),t("Compare methods","Yöntemleri karşılaştır"),t("Pick two methods for the same place and local date. Both use the same time zone and standard Asr rule. A positive difference means the second time is later.","Aynı yer ve tarih için iki yöntem seçin. Saat dilimi ve standart ikindi kuralı aynıdır. Fark pozitifse ikinci yöntem daha geç bir vakit verir."))+
  `<section class="panel"><div class="inputs">${searchField()}
  <label>${t("Date","Tarih")}<input id="date" type="date" value="${date}"></label>
  <label>${t("First method","İlk yöntem")}<select id="left">${options}</select></label>
  <label>${t("Second method","İkinci yöntem")}<select id="right">${options}</select></label></div>
  <div id="comparison" aria-live="polite"></div></section>
  <p class="note">${t("Difference = second time − first time. ¹ Estimated time. Day offsets are shown in parentheses.","Fark = ikinci vakit − ilk vakit. ¹ Tahmini vakit. Gün farkları parantez içindedir.")} <a href="${urlFor("methods/index.html")}">${t("Read the method guides","Yöntemleri incele")} →</a> · <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</p>`;
  byId("left").value=left;byId("right").value=right;
  function draw(){
    const target=byId("comparison");
    left=byId("left").value;right=byId("right").value;date=byId("date").value;
    try{
      const [a,b]=[left,right].map(method=>AzanAir.calculatePrayerEvents({method,date,latitude:place[3],longitude:place[4],timezone:place[5]}));
      const time=e=>e.time+(e.dayOffset?" ("+(e.dayOffset>0?"+":"")+e.dayOffset+")":"")+(e.estimated?"¹":"");
      target.innerHTML=`<p></p><div class="scroll"><table><thead><tr><th>${t("Event","Vakit")}</th><th>${left.toUpperCase()}</th><th>${right.toUpperCase()}</th><th>${t("Gap (min)","Fark (dk)")}</th></tr></thead>
      <tbody>${eventKeys.map((k,i)=>{
        const delta=b[k].utcMinute-a[k].utcMinute;
        return `<tr><th scope="row">${eventLabels()[i]}</th><td>${time(a[k])}</td><td>${time(b[k])}</td><td><b>${delta>0?"+":""}${delta}</b></td></tr>`;
      }).join("")}</tbody></table></div>`;
      target.firstChild.textContent=place[1]+" · "+place[5];
    }catch{target.textContent=t("No complete schedule. Check the date or select another place.","Vakitler hesaplanamadı. Tarihi kontrol edin veya başka bir konum seçin.")}
  }
  picker(place,p=>{place=p;draw()});
  for(const id of ["left","right","date"])byId(id).onchange=draw;
  draw();
});
