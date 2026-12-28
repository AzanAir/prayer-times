// Print diagnostics only. Errors are published minus calculated minutes,
// newest first. The caller must stop at the first missing date.
export function priorFajrShift(errors, days=5) {
  if (!Number.isInteger(days) || days < 1 || days > 30) throw new RangeError("Invalid history window");
  const h=errors.slice(0,days);
  if (h.length !== days || !h.every(v=>Number.isInteger(v) && Math.abs(v)<=3 && v*h[0]>0) ||
      !h.some(v=>Math.abs(v)>1)) return 0;
  h.sort((a,b)=>a-b);
  // For even windows take the middle value nearer zero.
  const median=h[Math.floor((days-(h[0]>0?1:0))/2)];
  return Math.max(-2,Math.min(2,median));
}
