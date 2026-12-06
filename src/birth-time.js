// Resolve local wall-clock minutes using runtime IANA time-zone data.
// Search all possible UTC minutes in the supported modern offset range.
// Historical sub-minute offsets are deliberately unsupported.
/** @param {string} date @param {string} time @param {string} zone */
export function resolveBirthTime(date,time,zone) {
 if (!time) return {status:"unknown",candidates:[]};
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)) throw new Error("Invalid birth date or time");
 const wall=Date.parse(date+"T"+time+":00Z");
 if (!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,16)!==date+"T"+time||date<"1970-01-01") throw new Error("Time resolution supports valid dates from 1970 onward");
 if (!zone || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+.-]+)+$/.test(zone)) throw new Error("Enter an IANA time zone, for example America/Detroit");
 let f;
 try {f=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});} catch {throw new Error("Unknown IANA time zone");}
 const candidates=[];
 for(let offset=-14*60;offset<=14*60;offset++){
  const utc=wall-offset*60000;
  const p=Object.fromEntries(f.formatToParts(utc).map(x=>[x.type,x.value]));
  if(p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute===date+"T"+time&&p.second==="00") candidates.push(new Date(utc).toISOString());
 }
 candidates.sort();
 return {status:candidates.length===0?"nonexistent":candidates.length===1?"resolved":"ambiguous",candidates};
}
