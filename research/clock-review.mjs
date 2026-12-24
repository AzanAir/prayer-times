// Retrospective 2027 archive diagnostics only. Never used to schedule an event.
// Sign is archive minus local clock. See profile-trial.md for evidence.
export function reviewedShift(zone,date){
  switch(zone){
    case "Europe/Moscow": return 60;
    case "Asia/Hovd": return 60;
    case "Asia/Ulaanbaatar": return -60;
    case "Australia/Darwin":
    case "Australia/Brisbane":
    case "Australia/Perth":
      return date<"2027-04-04"||date>="2027-10-03"?60:0;
    case "America/Winnipeg":
      return date<"2027-03-14"||date>="2027-11-07"?-60:0;
    default: return 0;
  }
}

// Require every day of the proposed interval and every event to match.
// Unaffected records sharing a zone must never inherit an adjustment.
export function clockReview(zone,rows){
  const adjusted={shifted:0,exact:0,near:0,max:0};
  if(rows.length!==365)return null;
  for(const [i,[date,deltas]] of rows.entries()){
    if(date!==new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)
      ||deltas.length!==6||!deltas.every(Number.isInteger))return null;
    const shift=reviewedShift(zone,date);
    for(const delta of deltas){
      const residual=Math.abs(delta-shift);
      if(residual>1)return null;
      if(shift)adjusted.shifted++;
      if(residual===0)adjusted.exact++;
      adjusted.near++;
      adjusted.max=Math.max(adjusted.max,residual);
    }
  }
  return adjusted.shifted?adjusted:null;
}
