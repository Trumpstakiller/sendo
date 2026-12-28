/* Catalogo esercizi: [gruppo, nome, muscoli [chiave, quota, allungamento], multiarticolare pesante] */
const EXDB=[
["Petto","Panca piana con bilanciere",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca piana con manubri",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca piana al multipower",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca inclinata con bilanciere",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca inclinata con manubri",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca inclinata al multipower",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Panca declinata",[["petto",1,1],["tricipiti",.5,1],["delt_ant",.5,1]],1],
["Petto","Chest press alla macchina",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Chest press inclinata alla macchina",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],1],
["Petto","Piegamenti sulle braccia",[["petto",1,1],["delt_ant",.5,1],["tricipiti",.5,1]],0],
["Petto","Dip alle parallele, busto inclinato",[["petto",1,1.15],["tricipiti",.5,1],["delt_ant",.5,1]],1],
["Petto","Croci con manubri",[["petto",1,1.15],["delt_ant",.5,1]],0],
["Petto","Croci ai cavi",[["petto",1,1.15],["delt_ant",.5,1]],0],
["Petto","Croci ai cavi dal basso",[["petto",1,1.15],["delt_ant",.5,1]],0],
["Petto","Pec deck",[["petto",1,1.15],["delt_ant",.5,1]],0],
["Dorso","Trazioni alla sbarra",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],1],
["Dorso","Trazioni zavorrate",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],1],
["Dorso","Trazioni presa supina",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],1],
["Dorso","Trazioni presa neutra",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],1],
["Dorso","Trazioni alla macchina assistita",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],1],
["Dorso","Lat machine presa larga",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],0],
["Dorso","Lat machine presa neutra",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],0],
["Dorso","Lat machine presa supina",[["dorsali",1,1],["bicipiti",.5,1],["centro",.5,1]],0],
["Dorso","Lat machine a un braccio",[["dorsali",1,1.15],["bicipiti",.5,1],["centro",.5,1]],0],
["Dorso","Pulley basso presa stretta",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1],["delt_post",.5,1]],1],
["Dorso","Pulley basso presa larga",[["centro",1,1],["delt_post",.5,1],["dorsali",.5,1],["bicipiti",.5,1]],1],
["Dorso","Pulley a un braccio",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1]],1],
["Dorso","Rematore con bilanciere",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1],["delt_post",.5,1],["lombari",.5,1]],1],
["Dorso","Rematore con manubrio a un braccio",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1]],1],
["Dorso","Rematore T-bar",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1],["delt_post",.5,1],["lombari",.5,1]],1],
["Dorso","Rematore con appoggio al petto",[["dorsali",1,1],["centro",.5,1],["delt_post",.5,1],["bicipiti",.5,1]],1],
["Dorso","Rematore con busto appoggiato, presa larga",[["centro",1,1],["dorsali",.5,1],["delt_post",.5,1],["bicipiti",.5,1]],1],
["Dorso","Rematore alla macchina",[["dorsali",1,1],["centro",.5,1],["bicipiti",.5,1],["delt_post",.5,1]],1],
["Dorso","Pullover al cavo",[["dorsali",1,1.15],["tricipiti",.5,1]],0],
["Dorso","Pullover con manubrio",[["dorsali",1,1.15],["petto",.5,1.15],["tricipiti",.5,1]],0],
["Dorso","Pulldown a braccia tese",[["dorsali",1,1.15],["tricipiti",.5,1]],0],
["Dorso","Face pull",[["delt_post",1,1],["centro",.5,1]],0],
["Spalle","Military press con bilanciere",[["delt_ant",1,1],["delt_lat",.5,1],["tricipiti",.5,1]],1],
["Spalle","Lento avanti con manubri",[["delt_ant",1,1],["delt_lat",.5,1],["tricipiti",.5,1]],1],
["Spalle","Shoulder press alla macchina",[["delt_ant",1,1],["delt_lat",.5,1],["tricipiti",.5,1]],1],
["Spalle","Arnold press",[["delt_ant",1,1],["delt_lat",.5,1],["tricipiti",.5,1]],1],
["Spalle","Alzate laterali con manubri",[["delt_lat",1,1]],0],
["Spalle","Alzate laterali al cavo",[["delt_lat",1,1.15]],0],
["Spalle","Alzate laterali alla macchina",[["delt_lat",1,1]],0],
["Spalle","Alzate laterali su panca inclinata",[["delt_lat",1,1.15]],0],
["Spalle","Tirate al mento presa larga",[["delt_lat",1,1],["centro",.5,1],["delt_ant",.5,1]],0],
["Spalle","Alzate frontali",[["delt_ant",1,1]],0],
["Spalle","Alzate posteriori a busto flesso",[["delt_post",1,1],["centro",.5,1]],0],
["Spalle","Reverse pec deck",[["delt_post",1,1],["centro",.5,1]],0],
["Spalle","Croci inverse ai cavi",[["delt_post",1,1.15],["centro",.5,1]],0],
["Bicipiti","Curl con bilanciere",[["bicipiti",1,1]],0],
["Bicipiti","Curl con manubri",[["bicipiti",1,1]],0],
["Bicipiti","Curl a martello",[["bicipiti",1,1]],0],
["Bicipiti","Curl su panca inclinata",[["bicipiti",1,1.3]],0],
["Bicipiti","Curl al cavo dietro il corpo",[["bicipiti",1,1.3]],0],
["Bicipiti","Curl alla panca Scott",[["bicipiti",1,1.15]],0],
["Bicipiti","Curl ai cavi",[["bicipiti",1,1]],0],
["Bicipiti","Curl concentrato",[["bicipiti",1,1]],0],
["Bicipiti","Curl alla macchina",[["bicipiti",1,1]],0],
["Bicipiti","Curl inverso",[["bicipiti",1,1]],0],
["Tricipiti","Push down al cavo",[["tricipiti",1,1]],0],
["Tricipiti","Estensioni sopra la testa al cavo",[["tricipiti",1,1.3]],0],
["Tricipiti","Estensioni sopra la testa con manubrio",[["tricipiti",1,1.3]],0],
["Tricipiti","French press con bilanciere",[["tricipiti",1,1.15]],0],
["Tricipiti","Kickback con manubrio",[["tricipiti",1,1]],0],
["Tricipiti","Panca presa stretta",[["tricipiti",1,1],["petto",.5,1],["delt_ant",.5,1]],1],
["Tricipiti","Dip alle parallele, busto eretto",[["tricipiti",1,1],["petto",.5,1],["delt_ant",.5,1]],1],
["Tricipiti","Dip alla panca",[["tricipiti",1,1],["delt_ant",.5,1]],0],
["Tricipiti","Estensioni alla macchina",[["tricipiti",1,1]],0],
["Quadricipiti","Squat con bilanciere, completo",[["quad",1,1],["glutei",1,1.15],["add_mag",1,1.15],["lombari",.5,1]],1],
["Quadricipiti","Squat frontale",[["quad",1,1],["glutei",.5,1],["add_mag",.5,1],["lombari",.5,1]],1],
["Quadricipiti","Squat al multipower",[["quad",1,1],["glutei",.5,1],["add_mag",.5,1],["lombari",.5,1]],1],
["Quadricipiti","Hack squat",[["quad",1,1],["glutei",.5,1],["add_mag",.5,1]],1],
["Quadricipiti","Pendulum squat",[["quad",1,1],["glutei",.5,1],["add_mag",.5,1]],1],
["Quadricipiti","Leg press",[["quad",1,1],["glutei",.5,1],["add_mag",.5,1]],1],
["Quadricipiti","Leg extension",[["quad",1,1]],0],
["Quadricipiti","Leg extension reclinata",[["quad",1,1.15]],0],
["Quadricipiti","Affondi con manubri",[["quad",1,1],["glutei",1,1.15],["add_mag",.5,1.15]],1],
["Quadricipiti","Affondi in camminata",[["quad",1,1],["glutei",1,1.15],["add_mag",.5,1.15]],1],
["Quadricipiti","Squat bulgaro",[["quad",1,1],["glutei",1,1.15],["add_mag",.5,1.15]],1],
["Quadricipiti","Step-up su panca",[["quad",1,1],["glutei",.5,1]],1],
["Quadricipiti","Sissy squat",[["quad",1,1.3]],0],
["Femorali e glutei","Stacco da terra",[["glutei",1,1],["add_mag",1,1],["lombari",1,1],["femorali",.5,1],["quad",.5,1],["centro",.5,1]],1],
["Femorali e glutei","Stacco sumo",[["glutei",1,1],["add_mag",1,1.15],["quad",.5,1],["femorali",.5,1],["lombari",.5,1]],1],
["Femorali e glutei","Stacco rumeno",[["femorali",1,1.3],["glutei",1,1.15],["add_mag",1,1.15],["lombari",.5,1]],1],
["Femorali e glutei","Stacco a gambe tese",[["femorali",1,1.3],["glutei",1,1.15],["add_mag",1,1.15],["lombari",.5,1]],1],
["Femorali e glutei","Good morning",[["femorali",1,1.3],["glutei",1,1.15],["add_mag",.5,1.15],["lombari",.5,1]],1],
["Femorali e glutei","Leg curl seduto",[["femorali",1,1.3]],0],
["Femorali e glutei","Leg curl seduto, prima metà",[["femorali",1,1.3]],0],
["Femorali e glutei","Leg curl sdraiato",[["femorali",1,1]],0],
["Femorali e glutei","Leg curl in piedi",[["femorali",1,1]],0],
["Femorali e glutei","Nordic curl",[["femorali",1,1.15]],0],
["Femorali e glutei","Hip thrust con bilanciere",[["glutei",1,1],["femorali",.5,1],["add_mag",.5,1]],1],
["Femorali e glutei","Ponte glutei",[["glutei",1,1],["femorali",.5,1]],0],
["Femorali e glutei","Pull-through al cavo",[["glutei",1,1.15],["femorali",.5,1.15]],0],
["Femorali e glutei","Slanci al cavo",[["glutei",1,1]],0],
["Femorali e glutei","Abductor machine",[["glutei",1,1]],0],
["Femorali e glutei","Adductor machine",[["add_mag",1,1.15]],0],
["Femorali e glutei","Kettlebell swing",[["glutei",1,1],["femorali",.5,1],["lombari",.5,1]],0],
["Femorali e glutei","Iperestensioni per glutei",[["glutei",1,1],["femorali",.5,1],["lombari",.5,1]],0],
["Polpacci","Calf in piedi alla macchina",[["polpacci",1,1.3]],0],
["Polpacci","Calf alla pressa",[["polpacci",1,1.3]],0],
["Polpacci","Calf al multipower",[["polpacci",1,1.3]],0],
["Polpacci","Calf a una gamba sul gradino",[["polpacci",1,1.3]],0],
["Polpacci","Donkey calf",[["polpacci",1,1.3]],0],
["Polpacci","Calf seduto",[["polpacci",1,1]],0],
["Addome","Crunch",[["addome",1,1]],0],
["Addome","Crunch alla macchina",[["addome",1,1]],0],
["Addome","Crunch ai cavi",[["addome",1,1]],0],
["Addome","Crunch inverso",[["addome",1,1]],0],
["Addome","Sollevamento gambe alla sbarra",[["addome",1,1]],0],
["Addome","Rotella per addominali",[["addome",1,1.15]],0],
["Addome","Plank",[["addome",1,1]],0],
["Addome","Pallof press",[["addome",1,1]],0],
["Lombari","Iperestensioni a 45°",[["lombari",1,1],["glutei",.5,1],["femorali",.5,1]],0],
["Lombari","Back extension alla macchina",[["lombari",1,1]],0]
];
/* catalogo: scegli un esercizio già impostato */
const EXG=[...new Set(EXDB.map(x=>x[0]))];
const normS=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
let catS=null,catR=null;
function catMus(mu){
  const lw=k=>LBL[k]?LBL[k].toLowerCase():k,f=m=>lw(m[0])+(m[2]>=1.3?" (molto allungato)":m[2]>1?" (allungato)":"");
  const p=mu.filter(m=>m[1]>=1).map(f),s=mu.filter(m=>m[1]<1).map(f);
  return p.join(", ")+(s.length?" · aiutano "+s.join(", "):"");
}
function renderCat(){
  const d=draft&&draft.sessions[catS];if(!d){closeCat();return;}
  const rep=catR!==null?d.ex[catR]:null;
  $("#cat-to").textContent=rep?`Sostituisci «${rep.n}» in S${catS+1} ${d.name}: serie e ripetizioni restano quelle di prima.`:`Aggiungi a: S${catS+1} ${d.name}`;
  const q=normS($("#cat-q").value).trim(),mk=$("#cat-m").value,have=new Set(d.ex.map(e=>normS(e.n)));
  const list=EXDB.map((x,i)=>({x,i})).filter(({x})=>(!q||normS(x[1]).includes(q))&&(!mk||x[2].some(m=>m[0]===mk&&m[1]>=1)));
  $("#cat-list").innerHTML=list.length?EXG.map(g=>{const r=list.filter(o=>o.x[0]===g);if(!r.length)return"";
    return`<h3 class="cath">${esc(g)}</h3>`+r.map(({x,i})=>{const got=have.has(normS(x[1]));return`<div class="cr"><span><b>${esc(x[1])}</b><small>${esc(catMus(x[2]))}${x[3]?" · multiarticolare pesante":""} · parte da ${esc(repTxt(repDef(x)))}</small></span>${rep&&normS(x[1])===normS(rep.n)?`<span class="cin">Attuale</span>`:got?`<span class="cin">In seduta</span>`:rep?`<button class="btn sm" data-a="cat-pick" data-x="${i}">Scegli</button>`:`<button class="btn sm" data-a="cat-add" data-x="${i}">Aggiungi</button>`}</div>`;}).join("");}).join(""):`<p class="mut">Nessun esercizio trovato. Puoi aggiungerlo a mano con "+ a mano".</p>`;
}
function openCat(i,j=null){catS=i;catR=j;$("#cat-q").value="";$("#cat-m").value="";
  if(j!==null){const e=draft&&draft.sessions[i]&&draft.sessions[i].ex[j],pm=e&&(e.mu.find(m=>m[1]>=1)||e.mu[0]);if(pm&&[...$("#cat-m").options].some(o=>o.value===pm[0]))$("#cat-m").value=pm[0];}
  renderCat();$("#cat").hidden=false;$("#cat-list").scrollTop=0;}
function closeCat(){$("#cat").hidden=true;catS=null;catR=null;}
const repTxt=r=>String(r||"").trim().replace(/\s*-\s*/g,"–");
const repLow=r=>{const m=String(r||"").match(/\d+/);return m?m[0]:"";};
const repDef=x=>/plank/i.test(x[1])?"30-60 s":x[3]?"6-10":(x[0]==="Polpacci"||x[0]==="Addome")?"10-15":"8-12";
const emptyPlan=()=>({v:1,name:"La mia scheda",cyc:7,sessions:[]});
