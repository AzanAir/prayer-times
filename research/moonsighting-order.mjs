// The reference exposes clocks, not dates for individual events. Anchor the
// evening at noon and handle a midnight wrap before testing adjacent pairs.
export function classifyReference(row) {
  const [fajr,rise,noon,asr,set,isha] = row;
  if (!Number.isInteger(noon) || !Number.isInteger(asr)) throw Error("Missing noon or Asr");
  const early = t => t===null ? null : t-noon>360 ? t-1440 : t;
  const late = t => t===null ? null : noon-t>360 ? t+1440 : t;
  const times = [early(fajr),early(rise),noon,asr,late(set),late(isha)];
  const conflicts = [];
  let ordered = true;
  for(let i=0;i<times.length;i++){
    if(times[i]===null) continue;
    for(let j=i+1;j<times.length;j++){
      if(times[j]===null) continue;
      // Every intermediate slot (even an unpublished one) needs one minute.
      const deficit = (j-i) - (times[j]-times[i]);
      if (deficit>0) ordered=false;
      if (deficit>2) conflicts.push([i,j]);
    }
  }
  return {ordered, conflicts};
}
