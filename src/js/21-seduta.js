/* seduta dal vivo: resta salvata anche chiudendo l'app */
let liveT=null;
const mkSet=rir=>({kg:"",reps:"",rir:rir||0,done:false,rec:false});
const filled=x=>String(x.kg).trim()!==""||String(x.reps).trim()!=="";
function liveHas(){return!!(lg.sel&&lg.sel!=="hiit"&&lg.ex.some(e=>Array.isArray(e.sets)&&e.sets.some(x=>x.done||filled(x))));}
const doneCount=()=>lg.ex.reduce((a,e)=>a+(Array.isArray(e.sets)?e.sets.filter(x=>x.done).length:0),0);
function liveSave(now){
  if(!liveHas()){const had=!!st.live;delete st.live;try{localStorage.removeItem(LK("kaifuku.live"))}catch(e){}if(had){clearTimeout(liveT);liveT=setTimeout(()=>{liveT=null;saveState();},800);}return;}
  const s={sel:lg.sel,ex:clone(lg.ex),edited:!!lg.edited,time:lg.edited?(lg.time||""):"",at:Date.now()};
  try{localStorage.setItem(LK("kaifuku.live"),JSON.stringify(s))}catch(e){}
  st.live=s;clearTimeout(liveT);
  if(now){liveT=null;saveState();}else liveT=setTimeout(()=>{liveT=null;saveState();},400);
}
function flushLive(){if(liveT){clearTimeout(liveT);liveT=null;saveState();}}
function clearLive(){delete st.live;clearTimeout(liveT);liveT=null;lg.resumed=null;try{localStorage.removeItem(LK("kaifuku.live"))}catch(e){}}
function restoreLive(){
  let a=st.live||null;try{const b=JSON.parse(localStorage.getItem(LK("kaifuku.live"))||"null");if(b&&(!a||b.at>a.at))a=b;}catch(e){}
  if(!a||!a.sel||!Array.isArray(a.ex)||!a.ex.every(e=>e&&Array.isArray(e.sets))||!plan.sessions.some(s=>s.id===a.sel))return false;
  lg.sel=a.sel;lg.ex=a.ex.map(e=>({...e,m:!!e.m,nw:!!e.nw,sets:e.sets.map(x=>({...mkSet(x.rir),...x,rec:!!x.rec,done:!!x.done}))}));
  lg.edited=!!a.edited;lg.time=a.time||"";lg.resumed=a.at;lg.rb=null;
  mergeLive();
  if(!liveHas()){lg.sel=null;lg.ex=[];return false;}
  return true;
}
window.addEventListener("pagehide",flushLive);
document.addEventListener("visibilitychange",()=>{if(document.hidden)flushLive();});

/* schermata K.O. */
function showKO(o){
  const ko=$("#ko"),lil=document.documentElement.dataset.skin==="lilla";
  {const tt=lil?o.soft:o.title;$("#ko-t").textContent=tt;$("#ko-t").classList.toggle("long",tt.length>7);}$("#ko-h").textContent=o.head;$("#ko-l").innerHTML=o.items.join("");
  ko.dataset.after=o.after||"";ko.hidden=false;ko.classList.remove("go");void ko.offsetWidth;ko.classList.add("go");
  play(o.sound);if(o.vib)buzz(o.vib);
  let at=1100;for(const s of (o.extra||[])){setTimeout(()=>play(s),at);at+=500;}
  setTimeout(()=>{const b=$("#ko-ok");if(b&&!ko.hidden)b.focus({preventScroll:true});},950);
}
function closeKO(){const ko=$("#ko");if(ko.hidden)return;ko.hidden=true;ko.classList.remove("go");const a=ko.dataset.after;if(a){setHash(a);go(a);}else render();}
function medalItems(ms){return ms.map(m=>`<li class="ko-med"><i aria-hidden="true">★</i> Medaglia: <b>${esc(m.n)}</b><br><small>${esc(m.d)}</small></li>`);}
function celebrateMedals(ms){if(!ms.length)return;showKO({title:"MEDAGLIA!",soft:"Medaglia!",head:ms.length>1?`${ms.length} nuove medaglie`:"Nuova medaglia",items:medalItems(ms),sound:"medal",after:""});}

/* barre che si ricaricano e lampo FULL */
let animBars=true,checkFull=true;
function fullCheck(M){
  let seen=null;try{seen=JSON.parse(localStorage.getItem(LK("kaifuku.seen"))||"null")}catch(e){}
  const now={};for(const k in M)now[k]=M[k].pct;
  try{localStorage.setItem(LK("kaifuku.seen"),JSON.stringify(now))}catch(e){}
  if(!seen)return[];return Object.keys(now).filter(k=>now[k]>=100&&seen[k]!=null&&seen[k]<100);
}
function showFull(keys){
  const el=$("#full");if(!el||!keys.length)return;
  const names=keys.map(k=>LBL[k]).join(", ");
  el.innerHTML=`<b>FULL!</b> ${esc(names)} ${keys.length>1?"sono tornati":"è tornato"} al 100%.`;
  el.hidden=false;el.classList.remove("go");void el.offsetWidth;el.classList.add("go");play("full");
  clearTimeout(showFull.h);showFull.h=setTimeout(()=>{el.hidden=true;},9000);
}
function refillBars(){
  const els=[$("#life"),...$$("#mus .bar i")].filter(Boolean);
  els.forEach((el,ix)=>{const w=el.style.width;el.style.transition="none";el.style.width="0%";void el.offsetWidth;el.style.transition="";el.style.transitionDelay=Math.min(ix,14)*40+"ms";requestAnimationFrame(()=>{el.style.width=w;});});
}

/* Storico: medaglie e record */
function renderGame(){
  const ms=medalState(),got=ms.filter(m=>m.ok).length;
  $("#md-n").textContent=`${got} su ${ms.length}`;
  const nx=medalNext(ms);
  $("#md-next").innerHTML=nx?(()=>{const v=nf(Math.min(nx.val,nx.t),0);return`<p class="mdn">Più vicina: <b>${esc(nx.n)}</b> · ${esc(nx.d)}</p><div class="xpbar" role="img" aria-label="${v} su ${nx.t}, vale ${nx.xp} XP"><i style="width:${Math.max(2,Math.min(100,nx.val/nx.t*100))}%"></i><span class="xbt" aria-hidden="true">${v} / ${nx.t} · +${nx.xp} XP</span></div>`;})():`<p class="mdn">Le hai sbloccate tutte.</p>`;
  $("#medals").innerHTML=ms.map(m=>`<div class="md${m.ok?"":" off"}"><i aria-hidden="true">${m.ok?"★":"☆"}</i><b>${esc(m.n)}</b><small>${esc(m.d)}</small>${m.ok?`<small class="mdok">Sbloccata · +${m.xp} XP</small>`:`<span class="bar" aria-hidden="true"><i style="width:${Math.max(3,Math.min(100,m.val/m.t*100))}%"></i></span><small>${nf(Math.min(m.val,m.t),0)} su ${m.t} · ${m.xp} XP</small>`}</div>`).join("");
  const rb=recordBook(logs),rows=Object.entries(rb.best).sort((a,b)=>b[1].t-a[1].t),wk=Date.now()-7*24*H;
  $("#hof").innerHTML=rows.length?rows.map(([k,r])=>`<div class="hr"><b>${esc(r.n)}${r.t>=wk&&rb.events.some(e=>e.key===k&&e.t===r.t)?`<em>NEW</em>`:""}</b><span>${fk(r.kg)} kg × ${r.reps}${r.rir?` · RIR ${r.rir}`:""}</span><small>Massimale stimato ${fk(r.e1)} kg · ${fmtT(r.t)}</small></div>`).join(""):"<p class=\"mut\">Ancora nessun record: segna kg e ripetizioni quando registri le serie.</p>";
}

/* scheda cambiata con una seduta in corso: gli esercizi sono quelli della scheda; per quelli rimasti resta tutto quello che hai scritto */
function liveGone(pl){const s=pl.sessions.find(x=>x.id===lg.sel);if(!s)return[];const k=new Set(s.ex.map(e=>exKey(e.n)));return lg.ex.filter(e=>!k.has(exKey(e.n))&&e.sets.some(x=>x.done)).map(e=>e.n);}
function mergeLive(){
  const s=plan.sessions.find(x=>x.id===lg.sel);if(!s)return false;
  const old=lg.ex.slice(),used=new Set(),has=x=>x.done||filled(x);
  const ex=s.ex.map(e=>{const k=exKey(e.n),r=lastRir(k),base={n:e.n,r:String(e.r||""),m:!!e.m,nw:!!e.nw,mu:clone(e.mu)},want=Math.max(0,e.sets||0);
    const oi=old.findIndex((o,q)=>!used.has(q)&&exKey(o.n)===k);
    if(oi<0)return{...base,rir:r,sets:[...Array(want)].map(()=>mkSet(r))};
    used.add(oi);const o=old[oi];let sets=o.sets.slice();
    if(sets.length<want)sets=sets.concat([...Array(want-sets.length)].map(()=>mkSet(o.rir??r)));
    else while(sets.length>want&&!has(sets[sets.length-1]))sets.pop();
    return{...base,rir:o.rir??r,sets};});
  lg.ex=ex;lg.rb=null;return true;
}
function buildLg(){
  lg.rb=null;lg.resumed=null;lg.time="";
  if(lg.sel==="hiit"||!lg.sel){lg.ex=[];return;}
  const s=plan.sessions.find(x=>x.id===lg.sel);
  lg.ex=s?s.ex.map(e=>{const r=lastRir(exKey(e.n));return{n:e.n,r:String(e.r||""),rir:r,sets:[...Array(Math.max(0,e.sets||0))].map(()=>mkSet(r)),m:!!e.m,nw:!!e.nw,mu:clone(e.mu)}}):[];
}
/* progressione: prossimo obiettivo per esercizio (doppia progressione con RIR) */
function parseRange(r){const s=String(r||"");if(/\d\s*(s|sec|min)\b/i.test(s))return null;const m=s.match(/(\d+)\s*[-–]\s*(\d+)/);if(m){const a=+m[1],b=+m[2];return a<=b?[a,b]:[b,a];}const n=s.match(/^\s*(\d+)\s*$/);return n?[+n[1],+n[1]]:null;}
function exHistory(k){
  const out=[];
  for(const l of logs){if(l.kind!=="plan"||!Array.isArray(l.ex))continue;
    for(const e of l.ex){if((e.key||exKey(e.n))!==k)continue;const ss=exSets(e).filter(x=>(parseInt(x.reps,10)||0)>0);if(ss.length){const tp=topSet(ss);out.push({t:l.t,first:ss[0],m:tp?tp.e1:Math.max(...ss.map(x=>(parseInt(x.reps,10)||0)+(+x.rir||0)))});}}}
  return out;
}
const r05=v=>Math.round(v*2)/2;
/* apprendimento del gesto: prime 4 sedute di un esercizio nuovo o ripreso dopo almeno 3 mesi */
const FAM_N=4;
function famSeq(k){
  const planNw=plan.sessions.some(s=>s.ex.some(e=>exKey(e.n)===k&&e.nw));
  const ts=[];let start=-1;const seq=[];
  for(const l of logs){if(l.kind!=="plan"||!Array.isArray(l.ex))continue;const e=l.ex.find(x=>(x.key||exKey(x.n))===k);if(!e)continue;
    const i=ts.length,gap=i?(l.t-ts[i-1])/H/24:Infinity;
    if((i===0&&((e.nv||1)>1||planNw))||(i>0&&gap>=NOV_PART))start=i;
    ts.push(l.t);seq.push({t:l.t,no:start>=0?i-start+1:null});}
  return{ts,seq,start,planNw};
}
function famAt(k,t){const f=famSeq(k),x=f.seq.find(q=>q.t===t);return!!(x&&x.no!==null&&x.no<=FAM_N);}
function famNext(k,T){const f=famSeq(k);if(!f.ts.length)return f.planNw;if((T-f.ts[f.ts.length-1])/H/24>=NOV_PART)return true;return f.start>=0&&f.ts.length-f.start+1<=FAM_N;}
function nextTarget(e){
  const H=exHistory(exKey(e.n));if(!H.length)return null;
  const L=H[H.length-1],kg=num(L.first.kg),reps=parseInt(L.first.reps,10)||0,rir=+L.first.rir||0,cap=reps+rir,R=parseRange(e.r),step=e.m?2.5:1;
  let o;
  const fam=famNext(exKey(e.n),Date.now());
  if(R&&cap>=R[1]){const pct=fam?(cap>=R[1]+3?0.075:0.05):(cap>=R[1]+3?0.05:0.025),inc=Math.max(step,Math.ceil(kg*pct/step)*step);o={kg:r05(kg+inc),reps:R[0],kind:"up",fam,why:kg>0?`hai chiuso ${repTxt(e.r)}${fam?" e stai ancora imparando l'esercizio: aumento più deciso":": più carico"}, riparti da ${R[0]}`:`hai chiuso ${repTxt(e.r)} a corpo libero: aggiungi un peso e riparti da ${R[0]}`};}
  else if(R&&cap<R[0]-1&&kg>0){const dec=Math.max(step,Math.ceil(kg*0.05/step)*step);o={kg:r05(Math.max(0,kg-dec)),reps:R[0],kind:"down",why:`l'ultima volta eri sotto ${repTxt(e.r)}: un po' meno carico`};}
  else o={kg,reps:R?Math.min(R[1],Math.max(R[0],reps+1)):reps+1,kind:"reps",why:"stesso carico, una ripetizione in più"};
  if(H.length>=3&&!fam){const a=H[H.length-3].m,b=H[H.length-2].m,c=L.m;o.stall=a>0&&b<=a*1.005&&c<=a*1.005;}
  return o;
}
function nxLine(nx){
  if(!nx)return"";
  const ar=nx.kind==="up"?"▲":nx.kind==="down"?"▼":"►";
  return`<p class="nxl ${nx.kind}">${ar} Prossimo: ${nx.kg>0?fk(nx.kg)+" kg":"corpo libero"} × ${nx.reps} <small>· ${esc(nx.why)}</small></p>`+(nx.stall?`<p class="nxl st">Fermo da 3 sedute: prova ad aggiungere una serie, a cambiare intervallo di ripetizioni o un drop set sull'ultima serie.</p>`:"");
}
const cpT=v=>nf(v,2).replace(/,?0+$/,"");
function carHtml(){
  const c=carNow(),l={kind:"hiit",...carLog(c)},m=c.ct==="liss"?c.ml:c.mb,b=(k,v,t,on)=>`<button data-a="car" data-k="${k}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  return`<div class="seg cdt" role="group" aria-label="Tipo di cardio">${[...(hasHiit(plan)?[["hiit","HIIT"]]:[]),["breve","Breve"],["liss","LISS"]].map(([k,t])=>b("ct",k,t,c.ct===k)).join("")}</div>
  <p class="mut">${{hiit:"4 ripetute da 4 minuti, oppure 15/15.",breve:"Da 5 a 30 minuti, per esempio sul tapis roulant a fine seduta.",liss:"Ritmo costante e facile, da 30 minuti in su: riesci a parlare senza fermarti."}[c.ct]}</p>`
  +(c.ct==="hiit"?`<div class="seg cd2" role="group" aria-label="Versione">${b("red",0,"Pieno",!c.red)}${b("red",1,"Ridotto",c.red)}</div>`
   :`<div class="cdm"><span id="car-l">Durata</span><div class="nap stp" role="group" aria-labelledby="car-l"><button data-a="car" data-k="min" data-v="-5" aria-label="5 minuti in meno"${m<=(c.ct==="liss"?30:5)?" disabled":""}>−</button><output aria-live="polite">${m} min</output><button data-a="car" data-k="min" data-v="5" aria-label="5 minuti in più"${m>=(c.ct==="liss"?120:30)?" disabled":""}>+</button></div></div>`
   +(c.ct==="breve"?`<div class="seg cd2" role="group" aria-label="Intensità">${b("hard",0,"Riesco a parlare",!c.hard)}${b("hard",1,"Solo poche parole",c.hard)}</div>`:"")
   +`<div class="pgo cde" role="group" aria-label="Attrezzo">${Object.entries(CARD_EQ).map(([k,[t]])=>b("eq",k,t,c.eq===k)).join("")}</div>`)
  +`<p class="cdv">Vale <b>${cpT(cardPt(l))}</b> ${Math.abs(cardPt(l)-1)<.005?"sessione piena":cardPt(l)>1?"sessioni piene":"di una sessione piena"}${cardPt(l)<.3?", troppo poco per il conto del ciclo":""}, +${Math.max(10,Math.round(XP.hiit*cardPt(l)))} XP.</p>`;
}
function renderLog(){
  const S=plan.sessions,RC=S.length?recommend(Date.now()):null;
  if(lastPick===null&&RC)lastPick=RC.pick>=0?RC.S[RC.pick].id:null;
  /* preimpostata: la seduta consigliata oggi; nei giorni di riposo la prossima in coda */
  if(lg.sel===null||(lg.sel==="hiit"&&!hasCard(plan))||(lg.sel!=="hiit"&&!S.some(s=>s.id===lg.sel))){lg.sel=lastPick||(RC&&RC.n?RC.S[RC.nx].id:null)||(S[0]&&S[0].id)||(hasCard(plan)?"hiit":null);buildLg();}
  const busy=liveHas(),hn="Cardio",sj=S.findIndex(s=>s.id===lg.sel);
  $("#lg-head").hidden=!lg.sel;
  {const off=!lg.sel||lg.sel==="hiit";$("#lg-rest").hidden=off;$("#rest-h").hidden=off;$("#rest-v").textContent=mmss(restOf());
   $("[data-a=rest][data-d='-1']").disabled=restOf()<=REST_MIN;$("[data-a=rest][data-d='1']").disabled=restOf()>=REST_MAX;}
  if(lg.sel){
    $("#lg-name").textContent=lg.sel==="hiit"?hn:S[sj].name;
    $("#lg-sub").textContent=lg.sel==="hiit"?cardLine(Date.now()):`S${sj+1} · `+(lg.sel===lastPick?"consigliata per oggi":RC&&!lastPick&&sj===RC.nx?(RC.done[sj]?"oggi è riposo: il prossimo ciclo riparte da qui":"prossima in coda; oggi il consiglio è riposo"):RC&&RC.done[sj]?"già fatta in questo ciclo":"scelta da te");
    const sel=$("#lg-sel");if(document.activeElement!==sel){
      sel.innerHTML=S.map((s,j)=>`<option value="${esc(s.id)}">S${j+1} ${esc(s.name)}${s.id===lastPick?" · consigliata":RC&&RC.done[j]?" · già fatta":""}</option>`).join("")+(hasCard(plan)?`<option value="hiit">${esc(hn)}</option>`:"");
      sel.value=lg.sel;}
  }
  const cfm=$("#lg-conf");if(lgAsk&&busy&&lgAsk!==lg.sel){const to=lgAsk==="hiit"?hn:(S.find(s=>s.id===lgAsk)||{}).name;
    cfm.innerHTML=`Hai una seduta in corso di <b>${esc($("#lg-name").textContent)}</b>: passando a ${esc(to||"")} i dati inseriti si perdono.<div class="row"><button class="btn sm warn" data-a="lg-pick" data-id="${esc(lgAsk)}">Cambia e perdi i dati</button><button class="btn sm" data-a="lg-ask-x">Annulla</button></div>`;cfm.hidden=false;}
  else{lgAsk=null;cfm.hidden=true;cfm.innerHTML="";}
  const tm=$("#lg-time");if(document.activeElement!==tm){if(lg.edited&&lg.time)tm.value=lg.time;else if(!lg.edited)tm.value=dtLocal(Date.now());}
  const T=lg.edited?(parseDT(tm.value)||Date.now()):Date.now();
  if(!lg.sel)$("#lg-cal").textContent="La tua scheda è vuota: aggiungi le sedute in Scheda.";
  else if(lg.sel==="hiit"){const c=carNow();if(c.ct==="hiit"||(c.ct==="breve"&&c.hard)){const HC=hiitCheck(T);$("#lg-cal").textContent=`${c.ct==="hiit"?"HIIT":"Cardio intenso"}: ${HC.label.toLowerCase()}. ${HC.lines[0]}${HC.lv===2&&!lg.edited?` Se lo fai lo stesso, Recupero scende di ${RE.ad}.`:""}`;}
    else $("#lg-cal").textContent="Ritmo facile: non toglie Recupero, anche nei giorni di riposo. Nei giorni di gambe fallo dopo i pesi: prima, toglie un po' di forza.";}
  else $("#lg-cal").textContent=RC&&RC.pick===-1&&!lg.edited&&lg.sel!==lastPick?`Oggi il consiglio è riposo. Se ti alleni lo stesso, Recupero scende di ${RE.ad}.`:"";
  $("#lg-cal").hidden=!$("#lg-cal").textContent;
  $("#lg-car").hidden=lg.sel!=="hiit";$("#lg-prog").hidden=lg.sel==="hiit"||!lg.sel;if(lg.sel==="hiit")$("#lg-car").innerHTML=carHtml();
  const cb=$("#combo");cb.hidden=lg.sel==="hiit"||!lg.sel||view!=="registra";cb.querySelector("b").textContent=doneCount();$("#combo-xp").textContent=`+${liveXP()} XP`;
  $("#lg-live").innerHTML=busy?`<p class="live"><span>${lg.resumed?"Seduta ripresa da dove l'avevi lasciata.":"Seduta in corso: salvata mentre la compili."}</span><button class="btn sm warn" data-a="lg-discard" data-confirm>Scarta</button></p>`:"";
  $("#lg-quick").hidden=lg.sel==="hiit"||!lg.sel;$("#lg-none").hidden=!!lg.sel;$("[data-a=lg-save]").hidden=!lg.sel;
  const rb=lg.rb||(lg.rb=recordBook(logs).best);
  $("#lg-ex").innerHTML=lg.ex.map((e,i)=>{const k=exKey(e.n),r=rb[k],nx=nextTarget(e),p=st.last[k]||(()=>{const h=exHistory(k);if(!h.length)return null;const f=h[h.length-1].first;return{kg:num(f.kg),reps:parseInt(f.reps,10)||0,rir:+f.rir||0};})();
    const hint=[e.r?`obiettivo ${e.sets.length} × ${repTxt(e.r)}`:"",p?`ultima volta ${fk(p.kg)} kg × ${p.reps}${p.rir!=null?` a RIR ${p.rir}`:""}`:"nessun dato precedente",r?`record ${fk(r.kg)} × ${r.reps}${r.rir?` a RIR ${r.rir}`:""}`:""].filter(Boolean).join(" · ");
    return`<div class="ex"><p class="exn">${esc(e.n)}<small>${hint}</small></p>${nxLine(nx)}<div class="sets"><div class="sh" aria-hidden="true"><span>#</span><span>kg</span><span>rip.</span><span>RIR</span><span>fatta</span></div>${e.sets.map((x,j)=>{const pk=j>0&&String(e.sets[j-1].kg).trim()!==""?e.sets[j-1].kg:(nx&&nx.kg>0?fk(nx.kg):p?fk(p.kg):""),pr=j>0&&String(e.sets[j-1].reps).trim()!==""?e.sets[j-1].reps:(nx?nx.reps:p?p.reps:repLow(e.r));
      return`<div class="set${x.done?" done":""}${x.rec?" rec":""}" id="set-${i}-${j}"><span class="sn2">${j+1}</span><input aria-label="Serie ${j+1}, kg" data-g="kg" data-i="${i}" data-j="${j}" inputmode="decimal" placeholder="${esc(pk)}" value="${esc(x.kg)}"><input aria-label="Serie ${j+1}, ripetizioni" data-g="reps" data-i="${i}" data-j="${j}" inputmode="numeric" placeholder="${esc(pr)}" value="${esc(x.reps)}"><button class="tog rirb" data-a="lg-rir" data-i="${i}" data-j="${j}" aria-label="RIR ${x.rir}, tocca per cambiare">${x.rir}</button><button class="tog chk" data-a="lg-done" data-i="${i}" data-j="${j}" aria-pressed="${x.done}" aria-label="Serie ${j+1} fatta">✓</button></div>`}).join("")}
    </div></div>`}).join("");
}
