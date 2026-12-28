function lastRir(key){for(let i=logs.length-1;i>=0;i--){const l=logs[i];if(l.kind!=="plan"||!Array.isArray(l.ex))continue;const e=l.ex.find(x=>x.key===key&&(x.rir===0||x.rir===1||x.rir===2));if(e)return e.rir;}return 0;}
async function saveLogNow(){
  const tm=$("#lg-time");const T=lg.edited?parseDT(tm.value):Date.now();
  if(!T){$("#lg-msg").textContent="Controlla data e ora.";return;}
  const id="l"+T.toString(36)+Math.random().toString(36).slice(2,6);
  let log,recs=[];
  if(lg.sel==="hiit"){
    const c=carNow(),q=carLog(c);st.car=c;
    log={id,t:T,kind:"hiit",...q,sid:null,name:cardName(q),ex:[],load:cardLoad(q),cal:[]};
    if(cardTough(log)){log.rp={};for(const m in log.load)log.rp[m]=muscleState(m,logs,st.k[m]??K0[m],T).pct;}
  }else{
    const s=plan.sessions.find(x=>x.id===lg.sel);if(!s){$("#lg-msg").textContent="Scegli una seduta.";return;}
    const ticked=lg.ex.some(e=>e.sets.some(x=>x.done));
    const en=lg.ex.map(e=>{const sd=e.sets.filter(x=>!ticked||x.done).map(x=>({kg:num(x.kg),reps:parseInt(x.reps,10)||0,rir:+x.rir||0}));
      const f=sd.find(x=>x.kg>0&&x.reps>0)||sd[0]||{kg:0,reps:0,rir:e.rir||0};
      return{n:e.n,r:e.r,m:e.m,nw:e.nw,mu:e.mu,key:exKey(e.n),sets:sd.length,sd,rir:f.rir,kg:f.kg,reps:f.reps};});
    const before=recordBook(logs.filter(l=>l.t<T)).best;
    for(const e of en){const top=topSet(e.sd),b=before[e.key];if(top&&b&&top.e1>b.e1+1e-6)recs.push({n:e.n,...top});}
    const exp={};for(const e of en){exp[e.n]=st.exp[e.key]||0;e.nv=noveltyAt(e,e.key,logs,T,exp[e.n]);}
    const L=logLoad(en,exp),c=st.check;
    const cal=[];
    for(const e of en){if(!e.sets)continue;st.exp[e.key]=(st.exp[e.key]||0)+1;if(e.kg>0&&e.reps>0&&(!st.last[e.key]||st.last[e.key].t<=T))st.last[e.key]={kg:e.kg,reps:e.reps,rir:e.rir??0,t:T};}
    log={id,t:T,kind:"plan",sid:s.id,name:s.name,pick:s.id===lastPick,ex:en.map(e=>({n:e.n,key:e.key,sets:e.sets,rir:e.rir??0,fail:e.rir===0,kg:e.kg||null,reps:e.reps||null,sd:e.sd,dm:e.mu.filter(m=>m[1]>=1).map(m=>m[0]),sm:e.mu.filter(m=>m[1]<1).map(m=>m[0]),m:!!e.m,nv:e.nv})),load:L,cal,nx:Math.round(NX_F*sysDose({load:logLoad(en.filter(e=>e.m),exp)})*100)/100};
    log.rp={};for(const m of new Set(log.ex.flatMap(e=>e.dm||[])))log.rp[m]=muscleState(m,logs,st.k[m]??K0[m],T).pct;
    if(!lg.edited||Math.abs(T-Date.now())<3*H){chk.prev=prevSleep(T);const M=allMus(T),pr=[...new Set(log.ex.flatMap(e=>e.dm||[]))].filter(m=>M[m]),fr=st.check&&st.check.t&&Date.now()-st.check.t<16*H;
      log.ctx={mu:pr.length?Math.min(...pr.map(m=>M[m].pct)):null};
      if(fr){log.ctx.sc=systemic(chk,logs,T).score;log.ctx.sl=Math.round(((+st.check.sleep||0)+(+st.check.nap||0)/60)*100)/100;log.ctx.st=+st.check.stress||1;}}
  }
  const xb=xpCalc().total;
  /* contro il consiglio dell'app? vale solo per le sedute registrate sul momento */
  if(!lg.edited||Math.abs(T-Date.now())<3*H){const q=recommend(T);log.ad=log.kind==="hiit"?(cardTough(log)&&hiitCheck(T,q).lv===2?1:0):!log.pick&&q.n&&q.pick===-1?1:0;}else log.ad=0;
  if(!pgOf().sz)pgGrow();obNew();
  logs.push(log);sortLogs();
  const md=newMedals();clearLive();const X=xpCalc(),lc=lvCheck(),gr=growItems(log.id);
  await saveLog(log);await saveState();
  const cm=log.cal.length?" Taratura: "+log.cal.map(c=>`${LBL[c.k]} ${nf(c.from)} → ${nf(c.to)}`).join(", ")+".":"";
  $("#lg-msg").textContent=`Salvata: ${log.name}, ${fmtT(log.t)}.${cm}`;
  lg.sel=null;lg.edited=false;lg.ex=[];lg.rb=null;
  const hi=log.kind==="hiit",items=[];
  if(!hi){const sets=log.ex.reduce((a,e)=>a+(e.sets||0),0),fail=log.ex.reduce((a,e)=>a+(e.sd||[]).filter(x=>x.rir===0).length,0);items.push(`<li><b>${sets}</b> serie${fail?`, <b>${fail}</b> a cedimento`:""}</li>`);}
  else{const q=cardCyc(logs,Date.now());items.push(`<li>Vale <b>${cpT(cardPt(log))}</b> · ${esc(cardLine(Date.now()).replace(/\.$/,""))}</li>`);if(q.done.includes(log.t))items.push(`<li class="ko-med"><i aria-hidden="true">★</i> <b>Cardio del ciclo completo:</b> premio di ${q.xp(log.t)} XP</li>`);}
  for(const r of recs)items.push(`<li class="ko-rec">★ Nuovo record: ${esc(r.n)}, ${fk(r.kg)} kg × ${r.reps}${r.rir?` a RIR ${r.rir}`:""}</li>`);
  {const c=cycAll(logs,Date.now()).find(c=>c.full&&!c.leg&&c.got[c.got.length-1]===log.t);if(c)items.push(`<li class="ko-med"><i aria-hidden="true">★</i> <b>Ciclo chiuso al 100%:</b> ${c.done} su ${c.tot}, +${XP.cycle} XP</li>`);}
  items.push(...medalItems(md.nw||[]));
  items.unshift(`<li class="ko-xp"><b>+${Math.max(0,X.total-xb)} XP</b> · livello ${X.lv.L}, ${X.lv.into} su ${X.lv.need}</li>`);
  if(lc.up)items.push(lvItem(lc.up));
  items.push(...gr);
  if(cm)items.push(`<li><small>${esc(cm.trim())}</small></li>`);
  showKO({title:hi?"STAGE CLEAR!":"K.O.!",soft:"Fatto!",head:log.name,items,sound:hi?"clear":"ko",vib:[70,40,150],extra:[...(recs.length?["rec"]:[]),...((md.nw||[]).length?["medal"]:[]),...(lc.up?["lvup"]:[])],after:"oggi"});
}

function muEd(i,j,h,m){
  const id=`${i}-${j}-${h}`;
  return`<div class="mur"><select id="mk-${id}" data-f="mu-k" data-s="${i}" data-e="${j}" data-h="${h}" aria-label="Muscolo">${MU.map(x=>`<option value="${x[0]}"${x[0]===m[0]?" selected":""}>${x[1]}</option>`).join("")}</select><select id="mq-${id}" data-f="mu-q" data-s="${i}" data-e="${j}" data-h="${h}" aria-label="Quota"><option value="1"${m[1]>=1?" selected":""}>1</option><option value="0.5"${m[1]<1?" selected":""}>0,5</option></select><select id="ma-${id}" data-f="mu-a" data-s="${i}" data-e="${j}" data-h="${h}" aria-label="Allungamento">${[1,1.15,1.3].map(a=>`<option value="${a}"${(m[2]||1)===a?" selected":""}>${nf(a,2).replace(",00","")}</option>`).join("")}</select><button class="x" data-a="mu-del" data-s="${i}" data-e="${j}" data-h="${h}" aria-label="Togli muscolo">✕</button></div>`;
}
function exEd(i,j,e){
  return`<div class="exe"><div class="fld"><div class="exl"><label for="en-${i}-${j}">Esercizio</label><button class="lnk" data-a="cat-swap" data-s="${i}" data-e="${j}" aria-label="Scegli dal catalogo un esercizio al posto di ${esc(e.n)}">Scegli dal catalogo ›</button></div><input id="en-${i}-${j}" data-f="ex-n" data-s="${i}" data-e="${j}" value="${esc(e.n)}"></div>
  <div class="row"><div class="fld nar"><label for="es-${i}-${j}">Serie</label><input id="es-${i}-${j}" type="number" min="0" max="20" inputmode="numeric" data-f="ex-sets" data-s="${i}" data-e="${j}" value="${e.sets}"></div><div class="fld nar"><label for="er-${i}-${j}">Ripetizioni</label><input id="er-${i}-${j}" data-f="ex-r" data-s="${i}" data-e="${j}" maxlength="12" placeholder="es. 6-10" value="${esc(e.r||"")}"></div><button class="tog" data-a="tg-m" data-s="${i}" data-e="${j}" aria-pressed="${!!e.m}">Multiarticolare pesante</button><button class="tog" data-a="tg-nw" data-s="${i}" data-e="${j}" aria-pressed="${!!e.nw}">Nuovo per me</button></div>
  <div class="mh"><span>Muscolo</span><span>Quota</span><span>Allung.</span><span></span></div>${e.mu.map((m,h)=>muEd(i,j,h,m)).join("")}
  <div class="row"><button class="btn sm" data-a="mu-add" data-s="${i}" data-e="${j}">+ muscolo</button><button class="btn sm" data-a="ex-up" data-s="${i}" data-e="${j}" aria-label="Sposta su">↑</button><button class="btn sm" data-a="ex-dn" data-s="${i}" data-e="${j}" aria-label="Sposta giù">↓</button><button class="btn sm warn" data-a="ex-del" data-s="${i}" data-e="${j}" data-confirm>Togli esercizio</button></div></div>`;
}
function setDirty(v){dirty=v;const d=$("#pl-dirty");d.textContent=v?"Modifiche non salvate":"Tutto salvato";d.classList.toggle("on",v);}
function renderView(){
  const lw=k=>LBL[k]?LBL[k].toLowerCase():String(k);
  const mus=e=>{const p=e.mu.filter(m=>m[1]>=1).map(m=>lw(m[0])),s=e.mu.filter(m=>m[1]<1).map(m=>lw(m[0]));return[p.join(", "),s.length?"aiutano "+s.join(", "):""].filter(Boolean).join(" · ");};
  const S=plan.sessions,hm=hasHiit(plan)?plan.hiit.mu:[];
  const C=cycOf(plan);
  $("#pl-view").innerHTML=(S.length?`<p class="cyl">Ciclo di <b>${C} giorni</b>: ${S.length} ${S.length===1?"seduta":"sedute"}${hasCard(plan)?` e ${cardN(plan)} cardio`:""}, ogni seduta una volta per ciclo.</p>`:"")+(S.length?S.map((s,i)=>`<div class="sv"><div class="svh"><span class="sn">S${i+1}</span><h3>${esc(s.name)}</h3><span class="ss">${s.ex.length} esercizi<br>${totSets(s)} serie</span></div><ol>${s.ex.map(e=>`<li><span class="en">${esc(e.n)}${e.nw?"<em>nuovo</em>":""}</span><span class="es">${e.sets}×${e.r?` ${esc(repTxt(e.r))}`:""}</span><small>${esc(mus(e))}</small></li>`).join("")}</ol></div>`).join(""):"<p class=\"mut\">La scheda è vuota: apri Modifica la scheda e aggiungi la prima seduta.</p>")
  +(hasCard(plan)?`<div class="sv"><div class="svh"><span class="sn">Cardio</span><h3>${esc(hasHiit(plan)?plan.hiit.name:"LISS o breve")}</h3><span class="ss">${cardN(plan)} a ciclo</span></div><ol>${hasHiit(plan)?`<li><span class="en">HIIT: 4×4 oppure 15/15</span><span class="es"></span><small>${esc("carica "+hm.map(m=>`${lw(m[0])} ${nf(m[1],1).replace(",0","")}`).join(", ")+" (serie equivalenti)")}</small></li>`:""}<li><span class="en">LISS o cardio breve</span><span class="es"></span><small>tapis roulant, corsa, camminata, bici, ellittica o vogatore: contano allo stesso modo</small></li></ol></div>`:"");
}
const hasMag=pl=>pl.sessions.some(x=>x.ex.some(e=>e.mu.some(m=>m[0]==="add_mag")))||((pl.hiit&&pl.hiit.mu)||[]).some(m=>m[0]==="add_mag");
const myRep=n=>{const k=exKey(n);for(const [a,b] of Object.entries(MY_REPS))if(exKey(a)===k)return b;return"";};
function repsMissing(pl){let n=0;for(const s of (pl&&pl.sessions)||[])for(const e of s.ex)if(!String(e.r||"").trim()&&myRep(e.n))n++;return n;}
function fillReps(pl){let n=0;for(const s of (pl&&pl.sessions)||[])for(const e of s.ex)if(!String(e.r||"").trim()){const r=myRep(e.n);if(r){e.r=r;n++;}}return n;}
function addMag(d){
  let n=0;
  for(const x of d.sessions)for(const e of x.ex){
    if(e.mu.some(m=>m[0]==="add_mag"))continue;
    if(/squat|accosciat/i.test(e.n)){e.mu.push(["add_mag",0.5,1]);n++;}
    else if(/stacco|rdl|rumeno|good ?morning/i.test(e.n)){e.mu.push(["add_mag",1,1.15]);n++;}
  }
  if(d.hiit&&!d.hiit.mu.some(m=>m[0]==="add_mag")){d.hiit.mu.push(["add_mag",0.5]);n++;}
  return n;
}
function renderPlan(){
  renderView();
  $("#pl-new").hidden=hasMag(plan)||!plan.sessions.length;
  {let n=st.repsDone?0:repsMissing(plan);
   if(!st.repsDone&&!n&&plan.sessions.length&&store.mode!=="wait"){st.repsDone=true;saveState();}
   $("#pl-reps").hidden=!n;$("#pl-reps-n").textContent=n?`${n} ${n===1?"esercizio non ha":"esercizi non hanno"} ancora le ripetizioni concordate.`:"";}
  if(!draft)draft=clone(plan);
  const S=draft.sessions,C=cycOf(draft),nS=S.length;
  $("#pl-cyc").innerHTML=`<label id="cyc-l">In quanti giorni completi la scheda</label><div class="nap stp" role="group" aria-labelledby="cyc-l"><button data-a="cyc" data-d="-1" aria-label="Un giorno in meno"${C<=CYC_MIN?" disabled":""}>−</button><output aria-live="polite">${C} giorni</output><button data-a="cyc" data-d="1" aria-label="Un giorno in più"${C>=CYC_MAX?" disabled":""}>+</button></div><small class="cyh">${nS>C?`Hai ${nS} sedute in ${C} giorni: in qualche giorno dovresti farne due. Allunga il ciclo o togli una seduta.`:`Ogni seduta si fa una volta ogni ${C} giorni: ${nS} ${nS===1?"giorno":"giorni"} di allenamento coi pesi e ${C-nS} senza${hasCard(draft)?`, dove trovano posto anche ${cardN(draft)} cardio`:""}. Il ciclo parte il giorno in cui fai la seduta 1 e finisce dopo ${C} giorni esatti: una seduta già fatta non viene riproposta prima del ciclo successivo.`}</small>`;
  $("#pl-list").innerHTML=S.map((s,i)=>`<details class="ses" data-s="${i}"${openS.has(i)?" open":""}><summary>S${i+1} ${esc(s.name)}<small>${s.ex.length} esercizi · ${totSets(s)} serie</small></summary>
  <div class="fld"><label for="sn-${i}">Nome della seduta</label><input id="sn-${i}" data-f="ses-name" data-s="${i}" value="${esc(s.name)}"></div>
  ${s.ex.map((e,j)=>exEd(i,j,e)).join("")}
  <div class="row"><button class="btn sm" data-a="cat-open" data-s="${i}">+ dal catalogo</button><button class="btn sm" data-a="ex-add" data-s="${i}">+ a mano</button><button class="btn sm" data-a="ses-up" data-s="${i}" aria-label="Sposta seduta su">↑</button><button class="btn sm" data-a="ses-dn" data-s="${i}" aria-label="Sposta seduta giù">↓</button><button class="btn sm warn" data-a="ses-del" data-s="${i}" data-confirm>Togli seduta</button></div></details>`).join("");
  if(!hasCard(draft)){$("#pl-hiit").innerHTML=`<div class="row"><button class="btn" data-a="card-on">+ cardio</button></div>`;setDirty(dirty);return;}
  const cn=cardN(draft),c2=cardDef(C),head=`<div class="cdm"><span id="cn-l">Sessioni per ciclo</span><div class="nap stp" role="group" aria-labelledby="cn-l"><button data-a="card-n" data-d="-1" aria-label="Una in meno"${cn<=1?" disabled":""}>−</button><output aria-live="polite">${cn}</output><button data-a="card-n" data-d="1" aria-label="Una in più"${cn>=10?" disabled":""}>+</button></div></div><p class="mut">Se le fai tutte, a ogni ciclo ricevi un premio di ${Math.round(XP.card*Math.min(1,cn/c2))} XP. Per portare Resistenza a 100 servono 2 sessioni piene a settimana: in ${C} giorni sono ${c2}${cn<c2?", più di quelle che hai scelto":""}.</p>`;
  if(!hasHiit(draft)){$("#pl-hiit").innerHTML=`<details class="ses"${openS.has("h")?" open":""} data-s="h"><summary>Cardio<small>${cn} a ciclo</small></summary>${head}<div class="row"><button class="btn sm" data-a="hiit-on">+ HIIT</button><button class="btn sm warn" data-a="card-off" data-confirm>Togli il cardio</button></div></details>`;setDirty(dirty);return;}
  const hm=draft.hiit;
  $("#pl-hiit").innerHTML=`<details class="ses"${openS.has("h")?" open":""} data-s="h"><summary>Cardio<small>${cn} a ciclo</small></summary>${head}<h3 class="cdh">HIIT</h3>
  <div class="fld"><label for="hn">Nome</label><input id="hn" data-f="hiit-n" value="${esc(hm.name)}"></div>
  <div class="mh" style="grid-template-columns:minmax(0,1.7fr) minmax(0,1fr) 44px"><span>Muscolo</span><span>Serie equiv.</span><span></span></div>
  ${hm.mu.map((m,h)=>`<div class="mur" style="grid-template-columns:minmax(0,1.7fr) minmax(0,1fr) 44px"><select id="hk-${h}" data-f="hiit-k" data-h="${h}" aria-label="Muscolo">${MU.map(x=>`<option value="${x[0]}"${x[0]===m[0]?" selected":""}>${x[1]}</option>`).join("")}</select><input id="hv-${h}" data-f="hiit-v" data-h="${h}" inputmode="decimal" value="${esc(m[1])}" aria-label="Serie equivalenti"><button class="x" data-a="hiit-del" data-h="${h}" aria-label="Togli muscolo">✕</button></div>`).join("")}
  <div class="row"><button class="btn sm" data-a="hiit-add">+ muscolo</button><button class="btn sm warn" data-a="hiit-off" data-confirm>Togli l'HIIT</button><button class="btn sm warn" data-a="card-off" data-confirm>Togli il cardio</button></div></details>`;
  setDirty(dirty);
}
function validPlan(o){
  if(o&&o.plan)o=o.plan;
  if(!o||!Array.isArray(o.sessions))throw"Manca l'elenco delle sedute.";
  if(!o.sessions.length&&!hasCard(o))throw"Aggiungi almeno una seduta.";
  const ids=new Set();
  const out={v:1,name:String(o.name||"Scheda"),cyc:cycOf(o),sessions:o.sessions.map((s,i)=>{
    if(!s||!Array.isArray(s.ex))throw`Seduta ${i+1}: manca l'elenco degli esercizi.`;
    let id=String(s.id||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40)||("s"+i);while(ids.has(id))id+="x";ids.add(id);
    return{id,name:String(s.name||`Seduta ${i+1}`).slice(0,60),ex:s.ex.map((e,j)=>({n:String(e.n||"Esercizio").slice(0,80),sets:Math.max(0,Math.min(20,parseInt(e.sets,10)||0)),r:String(e.r||"").trim().slice(0,12),m:e.m?1:0,nw:e.nw?1:0,mu:(Array.isArray(e.mu)?e.mu:[]).map(m=>{if(!LBL[m[0]])throw`Seduta ${i+1}, esercizio ${j+1}: muscolo sconosciuto "${String(m[0]).slice(0,30)}".`;const a=Number(m[2]);return[m[0],Number(m[1])>=1?1:0.5,[1,1.15,1.3].includes(a)?a:1];})}))};
  })};
  const hm=o.hiit&&o.hiit.mu;
  if(Array.isArray(hm))out.hiit={name:String(o.hiit.name||"HIIT").slice(0,40),mu:hm.filter(m=>LBL[m[0]]).map(m=>[m[0],Math.max(0,Number(m[1])||0)])};
  if(o.cardio&&+o.cardio.n>0)out.cardio={n:Math.max(1,Math.min(10,Math.round(+o.cardio.n)))};
  return out;
}

