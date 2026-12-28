/* copia locale degli ultimi dati dell'account: all'apertura si vedono subito, poi arrivano quelli aggiornati */
const CK="kaifuku.cache";let cacheT=null;
function cacheSave(){if(store.mode!=="db"||!store.uid)return;clearTimeout(cacheT);cacheT=setTimeout(()=>{try{localStorage.setItem(CK,JSON.stringify({v:1,uid:store.uid,p:prof.active,t:Date.now(),plan,st,logs}));}catch(e){try{localStorage.removeItem(CK)}catch(_){}}},800);}
function cacheLoad(uid){try{const c=JSON.parse(localStorage.getItem(CK)||"null");if(c&&c.v===1&&c.uid===uid&&c.p===prof.active&&c.plan&&Array.isArray(c.plan.sessions)&&c.st&&Array.isArray(c.logs))return c;if(c&&c.uid!==uid)localStorage.removeItem(CK);}catch(e){}return null;}
function bootDone(){const b=$("#boot");if(b)b.hidden=true;setTimeout(()=>{if(scNow===null&&scTo!==null&&view==="oggi"){const v=scTo;scTo=null;scoreTo(v);}},0);}

function note(msg){const t=$("#toast");t.textContent=msg;clearTimeout(note.h);note.h=setTimeout(()=>{t.textContent=""},4200);}
function nxOf(l){
  if(l.kind!=="plan"||!Array.isArray(l.ex))return 0;
  const find=n=>{for(const s of plan.sessions)for(const e of s.ex)if(e.n===n)return e;const x=EXDB.find(r=>r[1]===n);return x?{n:x[1],mu:x[2],m:x[3]}:null;};
  const en=[];for(const e of l.ex){const p=find(e.n);if(!p||!p.m||!(e.sets>0))continue;en.push({n:e.n,sets:e.sets,sd:e.sd,rir:e.rir,fail:e.fail,m:1,nw:0,mu:p.mu});}
  return en.length?Math.round(NX_F*sysDose({load:logLoad(en,{})})*100)/100:0;
}
function sortLogs(){for(const l of logs)if(l.nx==null&&l.kind==="plan")l.nx=nxOf(l);for(let i=logs.length-1;i>=0;i--)if(logs[i].kind==="boost")logs.splice(i,1);logs.sort((a,b)=>a.t-b.t);}
function freshChk(){const c=clone(st.check);if(!c.t||Date.now()-c.t>16*H){c.doms={};c.nap=0;}try{const d=JSON.parse(localStorage.getItem(LK("kaifuku.chk"))||"null");if(d&&d.at&&Date.now()-d.at<16*H)Object.assign(c,d.c);}catch(e){}if(c.sv!==2){const v=+c.stress||1;c.stress=v>=5?3:v>=3?2:1;c.sv=2;}c.doms=c.doms||{};if(c.dv!==2){for(const m in c.doms){const v=+c.doms[m];c.doms[m]=v>=3?5:v>=2?3:1;}c.dv=2;}if(!c.wakeT)c.wakeT=lastOcc(c.wake,c.t||Date.now());return c;}
function keepChk(){try{localStorage.setItem(LK("kaifuku.chk"),JSON.stringify({at:Date.now(),c:chk}))}catch(e){}}
function lsLoad(){try{const o=JSON.parse(localStorage.getItem(LK("kaifuku.v1"))||"null");if(o){if(o.plan)plan=o.plan;st=fixState(o.st);logs=Array.isArray(o.logs)?o.logs:[];sortLogs();}}catch(e){}}
function lsSave(){try{localStorage.setItem(LK("kaifuku.v1"),JSON.stringify({plan,st,logs}))}catch(e){note("Non riesco a salvare su questo telefono.");}}
function queue(key,fn){const p=(store.q[key]||Promise.resolve()).then(fn).catch(e=>{note("Salvataggio non riuscito"+(e&&e.code==="quota_exceeded"?": spazio esaurito, elimina qualche seduta vecchia.":", riprova."));});store.q[key]=p;return p;}
const userDoc=p=>store.db.doc(store.base+"/"+p);
const logCol=()=>store.db.doc(store.base+"/"+dn("profile")).collection("logs");
function savePlan(){if(store.mode==="wait")return Promise.resolve();cacheSave();if(store.db){const r=userDoc(dn("plan")),d={v:1,plan:clone(plan)};return queue(prof.active+"plan",()=>r.set(d));}lsSave();return Promise.resolve();}
function saveState(){if(store.mode==="wait")return Promise.resolve();cacheSave();if(store.db){const r=userDoc(dn("state")),d=clone(st);return queue(prof.active+"state",()=>r.set(d));}lsSave();return Promise.resolve();}
function saveLog(l){if(store.mode==="wait")return Promise.resolve();cacheSave();if(store.db){const r=logCol().doc(l.id),d=clone(l);return queue(prof.active+"log"+l.id,()=>r.set(d));}lsSave();return Promise.resolve();}
function dropLog(id){if(store.mode==="wait")return Promise.resolve();cacheSave();if(store.db){const r=logCol().doc(id);return queue(prof.active+"log"+id,()=>r.delete());}lsSave();return Promise.resolve();}
/* profili: ognuno con scheda, dati, livelli e medaglie suoi */
const prof={list:[{id:"p1",name:"Giocatore 1",lv:1}],active:"p1"};
const LK=(k,id=prof.active)=>id==="p1"?k:k+"@"+id;
const dn=(n,id=prof.active)=>id==="p1"?n:n+"-"+id;
const curProf=()=>prof.list.find(p=>p.id===prof.active)||prof.list[0];
const profNum=(id=prof.active)=>Math.max(0,prof.list.findIndex(p=>p.id===id))+1;
const cleanList=l=>(Array.isArray(l)?l:[]).filter(p=>p&&typeof p.id==="string"&&/^p[0-9a-z]+$/.test(p.id)).map(p=>({id:p.id,name:String(p.name||"Giocatore").slice(0,24),lv:Math.max(1,+p.lv||1)}));
function profLoadLocal(){
  try{const o=JSON.parse(localStorage.getItem("kaifuku.profiles")||"null");const l=cleanList(o&&o.list);if(l.length)prof.list=l;const a=localStorage.getItem("kaifuku.active");if(a)prof.active=a;}catch(e){}
  if(!prof.list.some(p=>p.id===prof.active))prof.active=prof.list[0].id;
}
function profSaveLocal(){try{localStorage.setItem("kaifuku.profiles",JSON.stringify({list:prof.list}));localStorage.setItem("kaifuku.active",prof.active);}catch(e){}}
function profSaveAll(){profSaveLocal();if(store.db){const r=userDoc("profiles"),d={list:clone(prof.list)};return queue("profiles",()=>r.set(d));}return Promise.resolve();}
async function dbLoad(){
  const [p,s,q]=await Promise.all([userDoc(dn("plan")).get(),userDoc(dn("state")).get(),logCol().orderBy("t","desc").limit(400).get()]);
  const pd=p.exists&&p.data(),legacy=prof.active==="p1"&&(s.exists||q.docs.length>0);
  plan=pd&&pd.plan?clone(pd.plan):legacy?clone(DEF_PLAN):emptyPlan();
  st=s.exists?fixState(clone(s.data())):newState();
  logs=q.docs.map(d=>clone(d.data())).filter(l=>l&&typeof l.t==="number");sortLogs();
  if(!(pd&&pd.plan)&&legacy&&!(p.metadata&&p.metadata.fromCache)){if(store.mode==="wait")store.needPlan=true;else savePlan();}
}
async function dbIsNew(){
  const [p,s,q]=await Promise.all([userDoc("plan").get(),userDoc("state").get(),store.db.doc(store.base+"/profile").collection("logs").limit(1).get()]);
  const cached=[p,s,q].some(x=>x&&x.metadata&&x.metadata.fromCache);
  return!cached&&!p.exists&&!s.exists&&!q.docs.length;
}
function kEff(m){const a=klFold(st.kl&&st.kl[m]),man=(st.km&&st.km[m])||0;return Math.round(Math.min(1.6,Math.max(0.6,(K0[m]??1)+a+man))*100)/100;}
function domsLearn(T,only,skip){
  const dk=dayKey(T);let ch=false;st.kl=st.kl||{};
  for(const [m] of MU){
    if(only&&m!==only)continue;
    if(skip&&skip.has(m))continue;
    const E=domsEpisode(m,logs,kNow(m,T),T);if(!E)continue;
    const rec=st.kl[m],had=!!(rec&&Array.isArray(rec.eps)&&rec.eps.some(x=>x.ep===E.ep&&x.days&&dk in x.days));
    if(!E.ok&&!(had&&!E.novel))continue;
    st.kl[m]=klNote(rec,E.ep,dk,domsLv(chk.doms&&chk.doms[m]));st.k[m]=kEff(m);ch=true;
  }
  return ch;
}
/* domande DOMS nel controllo: muscoli principali delle sedute fino a 2 giorni fa (almeno 8 ore prima),
   più i muscoli ancora indolenziti (3 o più) della loro ultima seduta, fino a 7 giorni */
function primOf(l){if(l.kind==="plan"&&Array.isArray(l.ex)&&l.ex.some(e=>Array.isArray(e.dm)))return[...new Set(l.ex.flatMap(e=>e.dm||[]))];return Object.entries(l.load||{}).filter(([,v])=>v>=1).map(([k])=>k);}
function lastPrim(m,T){let L=null;for(const l of logs){if(l.t>T)break;if(primOf(l).includes(m))L=l;}return L;}
const midnight=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();};
const daysAgo=(t,T)=>Math.round((midnight(T)-midnight(t))/864e5);
function domsAsk(T){
  const out=new Map();
  for(const l of logs){if(l.t>T-8*H)continue;if(daysAgo(l.t,T)>2)continue;for(const m of primOf(l))if(LBL[m])out.set(m,{m,name:l.name,t:l.t,follow:false});}
  for(const [m] of MU){if(out.has(m))continue;const h=st.dh&&st.dh[m];if(!h||h.last<3)continue;const L=lastPrim(m,T);if(!L||L.id!==h.ep||T-L.t>7*24*H)continue;out.set(m,{m,name:L.name,t:L.t,follow:true,prev:h.last});}
  return MU.map(x=>out.get(x[0])).filter(Boolean);
}
function domsNote(m,lv,T){const L=lastPrim(m,T);if(!L)return;st.dh=st.dh||{};const h=st.dh[m];st.dh[m]={ep:L.id,last:lv,max:Math.max(lv,(h&&h.ep===L.id&&h.max)||0)};}
function renderChkDoms(T){
  const A=domsAsk(T),box=$("#chk-doms");box.hidden=!A.length;
  const ago=t=>{const d=daysAgo(t,T);return d===0?"oggi":d===1?"ieri":`${d} giorni fa`;};
  $("#chk-dl").innerHTML=A.map(a=>{const v=chk.doms&&chk.doms[a.m];return`<div class="cdr"><p><b>${LBL[a.m]}</b><small>${esc(a.name)} · ${ago(a.t)}${a.follow?` · l'ultima volta era ${a.prev}: ancora indolenzito?`:""}</small></p><div class="doms c5" role="group" aria-label="DOMS ${LBL[a.m]}">${[1,2,3,4,5].map(n=>`<button data-a="doms" data-k="${a.m}" data-v="${n}" aria-pressed="${v===n}">${n}</button>`).join("")}</div></div>`;}).join("");
  return A.filter(a=>!(chk.doms&&chk.doms[a.m]!=null)).length;
}
function resetSession(){
  if(kMigPending&&store.mode!=="wait"){kMigPending=false;saveState();}
  chk=freshChk();draft=null;dirty=false;lastPick=null;xpMemo=null;
  lg.sel=null;lg.ex=[];lg.edited=false;lg.time="";lg.rb=null;lg.resumed=null;
  chkOpen=null;qOpen=false;muOpen=false;hiitOpen=false;animBars=true;checkFull=true;scHush=true;xpSeen=null;pgMemo=null;pgSee=null;
  restoreLive();
}
let pfBusy=false;
async function openProfile(id,fresh){
  flushLive();if(chk)keepChk();
  prof.active=id;profSaveLocal();
  plan=fresh&&fresh.plan?clone(fresh.plan):emptyPlan();st=newState();logs=[];if(fresh)st.repsDone=true;
  if(fresh){if(store.db){await savePlan();await saveState();}else lsSave();}
  else if(store.db)await dbLoad();
  else lsLoad();
  applySkin(st.theme||localSkin());
  resetSession();gameSync();render();
}
async function switchProfile(id){
  if(pfBusy||id===prof.active||!prof.list.some(p=>p.id===id))return;
  pfBusy=true;closePf();
  try{await openProfile(id);const p=curProf();note(`Ora gioca ${p.name} (${profNum()}P).`);play("full");}
  catch(e){note("Non riesco a caricare quel profilo, riprova.");}
  pfBusy=false;
}
async function createProfile(name,copy){
  if(pfBusy)return;pfBusy=true;
  const id="p"+Date.now().toString(36),nm=(name||"").trim().slice(0,24)||`Giocatore ${prof.list.length+1}`,base=copy?clone(plan):null;
  prof.list.push({id,name:nm,lv:1});await profSaveAll();closePf();
  try{await openProfile(id,{plan:base});
    showKO({title:"NUOVO SFIDANTE!",soft:"Nuovo profilo",head:`${nm} · ${profNum()}P`,items:[`<li>Parte dal livello 1, con scheda, sedute, medaglie e taratura tutte sue.</li>`,`<li>${copy?"La scheda è copiata dal profilo di prima: puoi cambiarla in Scheda.":"Ha la scheda di partenza: puoi cambiarla in Scheda."}</li>`,`<li>Per cambiare giocatore tocca il nome in alto.</li>`],sound:"lvup",after:"oggi"});}
  catch(e){note("Profilo creato, ma non riesco a salvarlo: riprova.");}
  pfBusy=false;
}
async function wipeProfile(id){
  if(store.db){
    for(const n of ["plan","state"])await queue(id+n,()=>userDoc(dn(n,id)).delete());
    const col=store.db.doc(store.base+"/"+dn("profile",id)).collection("logs");
    for(let k=0;k<20;k++){const q=await col.limit(200).get();if(!q.docs.length)break;for(const d of q.docs)await col.doc(d.id).delete();}
  }
  for(const k of ["kaifuku.v1","kaifuku.chk","kaifuku.live","kaifuku.seen"])try{localStorage.removeItem(LK(k,id))}catch(e){}
}
let pfEdit=null;
function showOnboarding(){$("#ob").hidden=false;setTimeout(()=>{const i=$("#ob-name");i&&i.focus();},60);}
async function finishOnboarding(){
  const nm=($("#ob-name").value||"").trim().slice(0,24)||"Giocatore 1";
  prof.list=[{id:"p1",name:nm,lv:1}];prof.active="p1";
  plan=emptyPlan();st=newState();st.repsDone=true;logs=[];
  try{await profSaveAll();await savePlan();await saveState();}catch(e){}
  $("#ob").hidden=true;resetSession();gameSync();
  draft=emptyPlan();draft.sessions.push({id:"s"+Date.now().toString(36),name:"Seduta 1",ex:[]});openS.clear();openS.add(0);dirty=true;
  setHash("scheda");
  go("scheda");$("#pl-edit").open=true;
  $("#pl-msg").textContent="Dai un nome alla seduta e aggiungi gli esercizi con \"+ dal catalogo\", poi premi Salva la scheda.";
  note(`Benvenuto, ${nm}! Costruisci la tua scheda.`);play("lvup");
}
function renderPf(){
  const me=curProf(),others=prof.list.filter(p=>p.id!==prof.active);
  $("#pf-me").innerHTML=pfEdit===me.id
    ?`<div class="fld"><label for="pf-ed">Il tuo nome</label><input id="pf-ed" maxlength="24" autocomplete="nickname" value="${esc(me.name)}"></div><div class="pfb"><button class="btn" data-a="pf-save" data-id="${esc(me.id)}">Salva</button><button class="btn" data-a="pf-cancel">Annulla</button></div>`
    :`<div class="pr on"><span class="pn">${profNum()}P</span><span class="pi"><b>${esc(me.name)}</b><small>Livello ${me.lv}</small></span><button class="btn sm" data-a="pf-ren" data-id="${esc(me.id)}">Cambia nome</button></div>`;
  $("#pf-others").hidden=!others.length;
  $("#pf-list").innerHTML=others.map(p=>`<div class="pr"><span class="pn">${profNum(p.id)}P</span><span class="pi"><b>${esc(p.name)}</b><small>Livello ${p.lv}</small></span><button class="btn sm" data-a="pf-go" data-id="${esc(p.id)}">Passa</button><button class="btn sm warn" data-a="pf-del" data-id="${esc(p.id)}" data-confirm aria-label="Elimina ${esc(p.name)}">Elimina</button></div>`).join("");
}
function openPf(){pfEdit=null;renderPf();$("#pf").hidden=false;setTimeout(()=>{const b=$("#pf [data-a=pf-close]");b&&b.focus({preventScroll:true});},30);}
function closePf(){$("#pf").hidden=true;pfEdit=null;}
function syncProfUI(){
  const p=curProf();$("#pname").textContent=p.name;$("#pnum").textContent=profNum()+"P";$(".p1").textContent=profNum()+"P";
}


