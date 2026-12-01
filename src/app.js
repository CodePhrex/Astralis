import { blueprint } from "./numerology.js";
const form=document.querySelector("#birth-form"), result=document.querySelector("#result"), error=document.querySelector("#error");
form.addEventListener("submit",e=>{
 e.preventDefault(); error.textContent=""; result.hidden=true;
 try {
  const data=new FormData(form);
  const chart=blueprint(data.get("name"),data.get("date"));
  const labels={lifePath:"Life path",birthday:"Birthday",destiny:"Destiny",soulUrge:"Soul urge",personality:"Personality"};
  const grid=document.querySelector("#numbers"); grid.replaceChildren();
  for(const [key,value] of Object.entries(chart)) {
   if(value===null) continue;
   const tile=document.createElement("article"), title=document.createElement("h3"), number=document.createElement("strong");
   title.textContent=labels[key]; number.textContent=String(value); tile.append(title,number);grid.append(tile);
  }
  result.hidden=false; document.querySelector("#result-heading").focus();
 } catch(e) {error.textContent=e.message;}
});
