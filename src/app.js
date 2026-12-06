import {resolveBirthTime} from "./birth-time.js";
import { blueprint } from "./numerology.js";
/** @param {string} id */
function element(id) {
 const node=document.getElementById(id);
 if (!node) throw new Error("Missing required UI element");
 return node;
}
const form=element("birth-form"), result=element("result"), error=element("error");
if (!(form instanceof HTMLFormElement)) throw new Error("Invalid birth form");
form.addEventListener("submit",e=>{
 e.preventDefault(); error.textContent=""; result.hidden=true;
 try {
  const data=new FormData(form);
  /** @param {string} name */
  const field=name=>{const value=data.get(name); return typeof value==="string"?value:"";};
  const chart=blueprint(field("name"),field("date"));
  const birth=resolveBirthTime(field("date"),field("time"),field("zone").trim());
  element("time-result").textContent=birth.status==="resolved"?"Birth instant (UTC): "+birth.candidates[0]:birth.status==="ambiguous"?"Ambiguous local time: "+birth.candidates.join(" or ")+" — confirm which applies before generating an astronomical chart.":birth.status==="nonexistent"?"This local time did not exist in the specified zone. Check the recorded birth time.":"Birth time unknown; time-dependent chart placements unavailable.";
  /** @type {Record<string,string>} */
  const labels={lifePath:"Life path",birthday:"Birthday",destiny:"Destiny",soulUrge:"Soul urge",personality:"Personality"};
  const grid=element("numbers"); grid.replaceChildren();
  for(const [key,value] of Object.entries(chart)) {
   if(value===null) continue;
   const tile=document.createElement("article"), title=document.createElement("h3"), number=document.createElement("strong");
   title.textContent=labels[key]; number.textContent=String(value); tile.append(title,number);grid.append(tile);
  }
  result.hidden=false; element("result-heading").focus();
 } catch(e) {error.textContent=e instanceof Error?e.message:"Unable to generate blueprint.";}
});
