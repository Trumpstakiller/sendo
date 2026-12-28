/* ---------- Dati: backup, ripristino, installazione, aggiornamenti ---------- */
const isoD=t=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;};
function dataOut(){const s=clone(st);delete s.live;const me=prof.list.find(p=>p.id===prof.active)||{};return JSON.stringify({app:"sendo",v:1,t:Date.now(),name:me.name||"",lv:me.lv||1,plan:clone(plan),st:s,logs:clone(logs)});}
function dataIn(txt){let o;try{o=JSON.parse(String(txt).trim())}catch(e){throw"Questi dati non sono completi o non vengono da Sendō."}
  if(!o||o.app!=="sendo"||!o.plan||!Array.isArray(o.plan.sessions)||!o.st||typeof o.st!=="object"||!Array.isArray(o.logs))throw"Questi dati non vengono da Sendō.";
  if(!(o.v<=1))throw"Questo backup viene da una versione più recente: aggiorna l'app e riprova.";
  let pl;if(o.plan.sessions.length||hasCard(o.plan)){try{pl=validPlan(clone(o.plan))}catch(e){throw"La scheda nel backup non è leggibile."}}else pl=emptyPlan();
  const L=o.logs.filter(l=>l&&typeof l==="object"&&Number.isFinite(l.t)&&(l.kind==="plan"||l.kind==="hiit")).map((l,i)=>({...l,id:String(l.id||"r"+l.t+i),name:String(l.name||"Seduta"),ex:Array.isArray(l.ex)?l.ex.filter(e=>e&&typeof e==="object"&&e.n).map(e=>({...e,n:String(e.n)})):[],load:l.load&&typeof l.load==="object"?l.load:{}}));
  return{t:+o.t||0,name:String(o.name||"").slice(0,24)||"Giocatore 1",lv:Math.max(1,parseInt(o.lv,10)||1),plan:pl,st:o.st,logs:L};}
let impD=null;
function impShow(){impD=null;$("#imp-f").value="";$("#imp-t").value="";impCheck("");$("#ob").hidden=true;$("#imp").hidden=false;}
function impClose(){$("#imp").hidden=true;impD=null;if(obNeeded())$("#ob").hidden=false;}
function obNeeded(){try{return!localStorage.getItem("kaifuku.v1")&&!localStorage.getItem("kaifuku.profiles")}catch(e){return false}}
function impCheck(txt){const m=$("#imp-m"),b=$("#imp-go");impD=null;m.classList.remove("bad");
  if(!String(txt).trim()){m.textContent="";b.disabled=true;return;}
  try{impD=dataIn(txt);const n=impD.logs.length,q=impD.plan.sessions.length;m.textContent=`${impD.name}${impD.t?`, dati del ${new Date(impD.t).toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"})}`:""}: ${q} ${q===1?"seduta":"sedute"} in scheda, ${n} ${n===1?"allenamento registrato":"allenamenti registrati"}.${obNeeded()?"":" Sostituiscono tutto quello che c'è ora su questo telefono."}`;b.disabled=false;}
  catch(e){m.textContent=typeof e==="string"?e:"Non riesco a leggere questi dati.";m.classList.add("bad");b.disabled=true;}}
function impApply(){const d=impD;if(!d||store.db)return;clearLive();if(tmr)tmrStop();
  prof.list=[{id:"p1",name:d.name,lv:d.lv}];prof.active="p1";plan=d.plan;st=fixState(clone(d.st));delete st.live;kMigPending=false;logs=d.logs;sortLogs();draft=null;setDirty(false);lastPick=null;chk=freshChk();
  applySkin(st.theme||localSkin());resetSession();profSaveLocal();lsSave();impD=null;$("#imp").hidden=true;$("#ob").hidden=true;keepStore();gameSync();setHash("oggi");go("oggi");note("Dati ripristinati.");}
async function dataCopy(){const t=dataOut();try{await navigator.clipboard.writeText(t);note("Dati copiati: ora incollali nell'altra app.");}catch(e){const x=$("#app-t");if(x){x.hidden=false;x.value=t;x.focus();x.select();}note("Copia automatica non riuscita: seleziona e copia il testo qui sotto.");}}
async function dataSave(){const name=`Sendo backup ${isoD(Date.now())}.json`,f=new File([dataOut()],name,{type:"application/json"}),ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  try{if(ios&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});
    else{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);}
    try{localStorage.setItem("kaifuku.bk",String(Date.now()))}catch(e){}renderApp();note("Backup salvato.");}catch(e){if(!(e&&e.name==="AbortError"))note("Backup non riuscito, riprova.");}}
function keepStore(){try{if(APP&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}}
let instEv=null;
const installed=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent||"");
function renderInst(){const el=$("#inst-o");if(!el)return;let no=false;try{no=localStorage.getItem("kaifuku.inst")==="0"}catch(e){}
  el.innerHTML=APP&&instEv&&!no&&!installed()?`<div class="liveo"><span>Installa Sendō sul telefono</span><button class="btn sm" data-a="inst-go">Installa</button><button class="btn sm" data-a="inst-x" aria-label="Non ora">✕</button></div>`:"";}
function renderApp(){const el=$("#app-b");if(!el)return;
  if(!APP){el.innerHTML=`<p class="mut">Copia scheda, sedute, livelli e impostazioni per tenerne una copia o per portarli nella versione installabile di Sendō.</p><div class="app-r"><button class="btn" data-a="data-copy">Copia i miei dati</button></div><textarea id="app-t" rows="4" readonly hidden aria-label="I tuoi dati"></textarea>`;return;}
  let bk=0;try{bk=+localStorage.getItem("kaifuku.bk")||0}catch(e){}
  const inst=installed()?"":instEv?`<div class="app-r"><button class="btn" data-a="inst-go">Installa sul telefono</button></div>`:isIos()?`<p class="mut">Per installarla: in Safari tocca Condividi, poi «Aggiungi alla schermata Home».</p>`:"";
  el.innerHTML=`<p class="mut">Scheda e sedute stanno solo su questo telefono. Se lo cambi o cancelli i dati del browser le perdi: salva ogni tanto un backup.</p>
    <p class="mdn">Ultimo backup: <b>${bk?new Date(bk).toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}):"mai"}</b></p>
    <div class="app-r"><button class="btn pri" data-a="data-save">Salva un backup</button><button class="btn" data-a="imp-open">Ripristina</button></div>${inst}
    <p class="mut">Versione ${esc(APP.v)}<span class="prv">${APP.ch==="prova"?"prova":"alpha"}</span> · <a href="privacy.html">Privacy</a></p>`;}
/* aggiornamenti: all'apertura il service worker prende sempre l'ultima versione; se l'app resta aperta, qui si controlla ogni tanto */
let updT=0,updNo="";
async function updCheck(force){if(!APP||!navigator.onLine||(!force&&Date.now()-updT<300000))return;updT=Date.now();
  try{const r=await fetch("version.json?t="+updT,{cache:"no-store"});if(!r.ok)return;const o=await r.json();if(!o||!o.v||o.v===APP.v||o.v===updNo)return;
    $("#upd").dataset.v=o.v;$("#upd-t").textContent=liveHas()?"Nuova versione pronta. La seduta in corso resta salvata.":"Nuova versione di Sendō pronta.";$("#upd").hidden=false;}catch(e){}}
function appInit(){if(!APP)return;
  if(APP.ch==="app"){$("#ob-a").textContent="È una versione alpha, gratuita: può avere errori e cambiare spesso. Ogni tanto salva un backup da Storico → I tuoi dati.";$("#ob-a").hidden=false;}
  if(isIos()&&!installed()){$("#ob-i").innerHTML="<b>Su iPhone installala prima di iniziare:</b> in Safari tocca Condividi → «Aggiungi alla schermata Home», poi apri Sendō da lì. Quello che inserisci qui in Safari non passa nell'app.";$("#ob-i").hidden=false;}
  $("#ob-p").textContent="Crea il tuo profilo: parti da zero, con una scheda vuota che costruisci tu.";$("#ob-m").textContent="Scheda, sedute, livelli e medaglie restano su questo telefono: nessun altro li vede.";$("#ob-imp").hidden=false;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();instEv=e;renderInst();if(view==="storico")renderApp();});
  window.addEventListener("appinstalled",()=>{instEv=null;renderInst();renderApp();keepStore();});
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
  setTimeout(()=>updCheck(true),4000);setInterval(()=>{if(!document.hidden)updCheck();},1800000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)updCheck();});}
document.addEventListener("change",async ev=>{if(ev.target.id!=="imp-f")return;const f=ev.target.files&&ev.target.files[0];if(!f)return;if(f.size>2e7){impCheck("x");return;}$("#imp-t").value="";impCheck(await f.text());});
document.addEventListener("input",ev=>{if(ev.target.id==="imp-t")impCheck(ev.target.value);});
