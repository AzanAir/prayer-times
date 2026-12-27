let city="ISTANBUL · TR",slot="all",mode="aligned";
mount(()=>{
  const cities=Object.keys(months).sort();
  main.innerHTML=heading(t("Earlier study · 2027","Önceki çalışma · 2027"),t("Monthly differences by city","Şehirlere göre aylık farklar"),t("Choose one of 78 cities. We compared experimental estimates with 365 days of Diyanet records. Each bar shows the average gap in minutes, counting both early and late times as positive.","78 şehirden birini seçin. Deneysel tahminleri Diyanet’in 365 günlük arşiviyle karşılaştırdık. Her çubuk o ayın ortalama farkını dakika olarak gösterir. Erken ve geç vakitlerde farkın mutlak değerini aldık."))+
  `<p><a href="${urlFor("accuracy.html")}#world">${t("See the 750-place comparison","750 konumluk karşılaştırmaya git")} →</a></p><section class="panel"><div class="inputs three">
  <label>${t("City","Şehir")}<select id="city">${cities.map(c=>`<option>${c}</option>`).join("")}</select></label>
  <label>${t("Event","Vakit")}<select id="slot"><option value="all">${t("All six","Altı vakit")}</option>${eventLabels().map((name,i)=>`<option value="${i}">${name}</option>`).join("")}</select></label>
  <label>${t("Clock","Saat farkı")}<select id="mode"><option value="aligned">${t("Aligned","Düzeltilmiş")}</option><option value="raw">${t("Raw archive","Ham arşiv")}</option></select></label></div>
  <div id="series" aria-live="polite"></div></section>
  <p class="note">${t("Only Winnipeg changes between views. The aligned view adds one hour to 762 archived readings. The study includes calibrated locations.","Görünümler arasında yalnızca Winnipeg değişir. Düzeltilmiş görünümde 762 arşiv vaktine bir saat eklenir. Çalışmaya kalibre edilmiş konumlar dahildir.")} <a href="${urlFor("diyanet/index.html")}#winnipeg">${t("Method and sources","Yöntem ve kaynaklar")} →</a></p>`;
  for(const [id,value] of Object.entries({city,slot,mode})){
    byId(id).value=value;byId(id).onchange=draw;
  }
  function draw(){
    city=byId("city").value;slot=byId("slot").value;mode=byId("mode").value;
    const raw=mode==="raw";
    const data=months[city].map((row,i)=>{
      const name=new Date(2027,i,1).toLocaleString(t("en","tr"),{month:"short"});
      const [n,a,r,m]=row.filter((_,k)=>slot==="all"||k===+slot).reduce((sum,v)=>sum.map((x,j)=>x+v[j]),[0,0,0,0]);
      return {name,n,exact:n-(raw?m:a),sum:raw?r:a,mean:(raw?r:a)/n};
    });
    const total=k=>data.reduce((s,d)=>s+d[k],0);
    const max=Math.max(.001,...data.map(d=>d.mean));
    byId("series").innerHTML=`<div class="metrics">${[[t("Readings","Vakit"),fmt(total("n"))],[t("Exact","Birebir"),new Intl.NumberFormat(t("en","tr"),{style:"percent",maximumFractionDigits:2}).format(total("exact")/total("n"))],[t("Mean absolute error","Ort. mutlak fark"),fmt(total("sum")/total("n"))+t(" min"," dk")]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join("")}</div>
    <div class="scroll"><div class="bars">${data.map(d=>`<div><b>${fmt(d.mean)}</b><i style="--share:${d.mean/max}"></i>${d.name}</div>`).join("")}</div></div>
    <details><summary>${t("Monthly values","Aylık değerler")}</summary><div class="scroll"><table><thead><tr><th>${t("Month","Ay")}</th><th>${t("Readings","Vakit")}</th><th>${t("Exact","Birebir")}</th><th>${t("Mean absolute error (min)","Ort. mutlak fark (dk)")}</th></tr></thead><tbody>${data.map(d=>`<tr><th scope="row">${d.name}</th><td>${d.n}</td><td>${d.exact}</td><td>${fmt(d.mean)}</td></tr>`).join("")}</tbody></table></div></details>`;
  }
  draw();
});
