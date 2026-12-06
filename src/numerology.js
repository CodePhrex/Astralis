/** @param {number} n */
export function reduce(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError("Expected nonnegative integer");
  while(n>9 && ![11,22,33].includes(n)) n=String(n).split("").reduce((a,b)=>a+Number(b),0);
  return n;
}
/** @param {string} name @param {string} date */
export function blueprint(name,date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Enter a valid birth date");
  const d=new Date(date+"T00:00:00Z");
  if (!Number.isFinite(d.valueOf()) || d.toISOString().slice(0,10)!==date || d>new Date() || date.startsWith("0000")) throw new Error("Enter a valid past or current birth date");
  const letters=String(name).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
  /** @param {string} s */
  const sum=s=>[...s].reduce((a,c)=>a+(c.charCodeAt(0)-65)%9+1,0);
  return {lifePath:reduce([...date.replaceAll("-","")].reduce((a,b)=>a+Number(b),0)), birthday:reduce(Number(date.slice(-2))), destiny:letters?reduce(sum(letters)):null, soulUrge:letters?reduce(sum(letters.replace(/[^AEIOU]/g,""))):null, personality:letters?reduce(sum(letters.replace(/[AEIOU]/g,""))):null};
}
