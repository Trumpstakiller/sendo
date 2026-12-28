/* ---------- Gioco: suoni, record, medaglie, seduta dal vivo ---------- */
const SFX={ctx:null};
const sfxOn=()=>{try{return localStorage.getItem("kaifuku.sfx")!=="0"}catch(e){return true}};
function sfxCtx(){return sfxOn()?audioCtx():null;}
function audioCtx(){try{if(!SFX.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;SFX.ctx=new A();}if(SFX.ctx.state==="suspended")SFX.ctx.resume().catch(()=>{});return SFX.ctx;}catch(e){return null}}
function tone(f,d,o={}){const c=sfxCtx();if(!c||c.state!=="running")return;const t=c.currentTime+(o.at||0),g=c.createGain(),os=c.createOscillator();os.type=o.type||"square";os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(o.vol??0.05,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);os.connect(g).connect(c.destination);os.start(t);os.stop(t+d+0.03);}
function noise(d,o={}){const c=sfxCtx();if(!c||c.state!=="running")return;const t=c.currentTime+(o.at||0),n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=o.vol??0.12;s.connect(g).connect(c.destination);s.start(t);}
const SND={
  blip:n=>tone(330*Math.pow(2,Math.min(n||0,24)/12),0.08),
  undo:()=>tone(240,0.09,{to:140,vol:0.04}),
  ko:()=>{noise(0.28,{vol:0.16});tone(190,0.5,{to:45,vol:0.07});[523,659,784,1047].forEach((f,i)=>tone(f,0.12,{at:0.6+i*0.1}));},
  clear:()=>[659,784,988,1319].forEach((f,i)=>tone(f,0.13,{at:i*0.09})),
  rec:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,0.1,{at:i*0.07})),
  medal:()=>{[523,659,784].forEach((f,i)=>tone(f,0.12,{at:i*0.11}));tone(1047,0.4,{at:0.36,type:"triangle"});},
  full:()=>{tone(880,0.09,{type:"triangle"});tone(1319,0.2,{at:0.09,type:"triangle"});},
  fight:()=>{tone(160,0.18,{to:620,vol:0.07});noise(0.32,{at:0.17,vol:0.24});tone(110,0.5,{at:0.17,to:52,vol:0.1});[392,587,784].forEach(f=>tone(f,0.42,{at:0.2,vol:0.035}));tone(1175,0.25,{at:0.62,type:"triangle",vol:0.07});},
  evo1:()=>{for(let i=0;i<10;i++)tone(196*Math.pow(2,i/7),0.22,{at:0.45+i*0.24,vol:0.035,type:i%2?"triangle":"square"});},
  evo2:()=>{noise(0.4,{vol:0.2});[523,659,784,1047,1319].forEach((f,i)=>tone(f,0.5,{at:0.05+i*0.05,vol:0.035}));tone(1568,0.7,{at:0.34,type:"triangle",vol:0.06});},
  punch:()=>{tone(300,0.07,{to:520,vol:0.03});noise(0.12,{at:0.13,vol:0.2});tone(150,0.16,{at:0.13,to:60,vol:0.09});},
  coin:()=>{tone(988,0.07);tone(1319,0.32,{at:0.07});},
  lvup:()=>{[392,523,659,784,1047].forEach((f,i)=>tone(f,0.1,{at:i*0.08}));tone(1568,0.45,{at:0.42,type:"triangle"});}
};
function play(n,...a){try{SND[n](...a)}catch(e){}}
function buzz(p){if(!sfxOn())return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
document.addEventListener("pointerdown",()=>{if(sfxOn())audioCtx();},{passive:true});
function syncSfx(){const b=$("#sfx");if(!b)return;const on=sfxOn();b.setAttribute("aria-pressed",String(on));b.textContent=on?"Sì":"No";}

const num=v=>parseFloat(String(v??"").replace(",","."))||0;
const fk=v=>nf(+v||0,1).replace(",0","");
const e1=(kg,reps,rir)=>kg>0&&reps>0?kg*(1+(reps+(rir||0))/30):0;
const dayKey=t=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
function exSets(e){if(Array.isArray(e.sd))return e.sd;return e.kg>0&&e.reps>0?[{kg:e.kg,reps:e.reps,rir:e.rir??0}]:[];}
function topSet(list){let top=null;for(const x of list){const v=e1(num(x.kg),parseInt(x.reps,10)||0,+x.rir||0);if(v>0&&(!top||v>top.e1))top={kg:num(x.kg),reps:parseInt(x.reps,10)||0,rir:+x.rir||0,e1:v};}return top;}
function recordBook(list){
  const best={},events=[];
  for(const l of list){if(l.kind!=="plan"||!Array.isArray(l.ex))continue;
    for(const e of l.ex){const k=e.key||exKey(e.n),top=topSet(exSets(e));if(!top)continue;const b=best[k];
      if(b&&top.e1>b.e1+1e-6)events.push({key:k,n:e.n,t:l.t,...top});
      if(!b||top.e1>b.e1+1e-6)best[k]={...top,t:l.t,n:e.n};}}
  return{best,events};
}

const MEDALS=[
  {id:"r1",n:"Primo round",d:"Registra la prima seduta coi pesi",t:1,xp:50,v:x=>x.plan},
  {id:"b1",n:"Bonus stage",d:"Registra il primo cardio",t:1,xp:50,v:x=>x.hiit},
  {id:"r10",n:"10 round",d:"10 sedute coi pesi",t:10,xp:100,v:x=>x.plan},
  {id:"r50",n:"50 round",d:"50 sedute coi pesi",t:50,xp:300,v:x=>x.plan},
  {id:"f50",n:"Fino in fondo",d:"50 serie a cedimento (RIR 0)",t:50,xp:150,v:x=>x.fail},
  {id:"c15",n:"Combo ×15",d:"15 serie in una seduta",t:15,xp:100,v:x=>x.combo},
  {id:"pr1",n:"Nuovo record",d:"Batti un tuo record",t:1,xp:50,v:x=>x.prs},
  {id:"pr5",n:"Collezionista",d:"Record su 5 esercizi diversi",t:5,xp:150,v:x=>x.prEx},
  {id:"cyc",n:"Ciclo completo",d:"Tutto quello che la scheda prevede, cardio compreso, entro la durata del ciclo",t:1,xp:150,v:x=>x.cycle},
  {id:"chk10",n:"Sempre presente",d:"Controllo di Oggi salvato 10 giorni di fila",t:10,xp:100,v:x=>x.streak},
  {id:"rest3",n:"Saggio guerriero",d:"3 giorni di riposo consigliato rispettati",t:3,xp:100,v:x=>x.rest},
  {id:"pol100",n:"Polpacci di ferro",d:"100 serie dirette di polpacci",t:100,xp:300,v:x=>x.dir.polpacci||0},
  {id:"cen100",n:"Centroschiena d'acciaio",d:"100 serie dirette di centroschiena",t:100,xp:300,v:x=>x.dir.centro||0}
];
function medalStats(){
  const P=logs.filter(l=>l.kind==="plan"),pm={};
  for(const s of plan.sessions)for(const e of s.ex)pm[exKey(e.n)]=e.mu.filter(m=>m[1]>=1).map(m=>m[0]);
  const x={plan:P.length,hiit:logs.filter(l=>l.kind==="hiit").length,fail:0,combo:0,dir:{},cycle:0,streak:0,rest:0};
  for(const l of P){let tot=0;for(const e of (l.ex||[])){const n=e.sets||0;tot+=n;
      x.fail+=Array.isArray(e.sd)?e.sd.filter(y=>(+y.rir||0)===0).length:(e.rir===0||e.fail===true?n:0);
      for(const m of (e.dm||pm[e.key||exKey(e.n)]||[]))x.dir[m]=(x.dir[m]||0)+n;}
    x.combo=Math.max(x.combo,tot);}
  const rb=recordBook(logs);x.prs=rb.events.length;x.prEx=new Set(rb.events.map(r=>r.key)).size;
  const ids=plan.sessions.map(s=>s.id);
  if(cycAll(logs,Date.now()).some(c=>c.full))x.cycle=1;
  const days=[...new Set((st.checks||[]).map(c=>c.d))].sort(),toN=d=>{const[a,b,c]=d.split("-").map(Number);return Date.UTC(a,b-1,c)/864e5;};
  let run=0,prev=null;for(const d of days){const n=toN(d);run=prev!==null&&n-prev===1?run+1:1;prev=n;x.streak=Math.max(x.streak,run);}
  const today=dayKey(Date.now()),trained=new Set(P.map(l=>dayKey(l.t)));
  x.rest=new Set((st.checks||[]).filter(c=>c.rest&&c.d<today&&!trained.has(c.d)).map(c=>c.d)).size+ckOld().ra;
  return x;
}
function medalNext(ms){return(ms||medalState()).filter(m=>!m.ok).sort((a,b)=>b.val/b.t-a.val/a.t||(a.t-a.val)-(b.t-b.val))[0];}
function medalState(){const x=medalStats();return MEDALS.filter(m=>m.id!=="b1"||hasCard(plan)||x.hiit>0).map(m=>{const val=m.v(x);return{...m,val,ok:val>=m.t};});}
/* esperienza e livelli: tutto ricavato dai dati, quindi si aggiorna da solo se elimini una seduta */
const XP={set:[10,7,5],extra:0.5,red:0.5,pick:15,hiit:60,rec:50,check:10,sleep:10,rest:20,restAdv:40,streak7:50,cycle:150,card:100};
const needXP=L=>200+100*(L-1);
function levelOf(x){let L=1,r=Math.max(0,Math.floor(x));while(r>=needXP(L)){r-=needXP(L);L++;}return{L,into:r,need:needXP(L)};}
const setXP=r=>XP.set[Math.max(0,Math.min(2,+r||0))];
let xpMemo=null;
function xpCalc(){
  const sig=[logs.length,logs.length?logs[logs.length-1].id:"",(st.checks||[]).length,JSON.stringify((st.checks||[]).slice(-1)),dayKey(Date.now()),plan.sessions.map(s=>s.id+":"+s.ex.length).join(","),cycOf(plan),cardN(plan),(st.medals||[]).length].join("|");
  if(xpMemo&&xpMemo.sig===sig)return xpMemo;
  const parts={serie:0,consigliata:0,hiit:0,record:0,medaglie:0,controllo:0,sonno:0,riposo:0,costanza:0,cicli:0,premio:0},per={};
  const cap={};for(const s of plan.sessions)for(const e of s.ex)cap[exKey(e.n)]=e.sets||0;
  const P=[];
  logs.forEach((l,idx)=>{
    if(l.kind==="hiit"){const v=Math.max(10,Math.round(XP.hiit*cardPt(l)));parts.hiit+=v;per[l.id]=v;return;}
    if(l.kind!=="plan")return;P.push(l);
    let x=0;
    for(const e of (l.ex||[])){
      const list=Array.isArray(e.sd)?e.sd:[...Array(e.sets||0)].map(()=>({rir:e.rir===0||e.rir===1||e.rir===2?e.rir:(e.fail===false?2:0)}));
      const c=cap[e.key||exKey(e.n)]??list.length;
      list.forEach((y,q)=>{x+=setXP(y.rir)*(q<c?1:XP.extra);});
    }
    const ses=plan.sessions.find(s=>s.id===l.sid);
    if(ses){const prior=logs.slice(0,idx);if(primaries(ses).some(k=>muscleState(k,prior,st.k[k]??K0[k],l.t).pct<75))x*=XP.red;}
    x=Math.round(x);parts.serie+=x;
    if(l.pick){parts.consigliata+=XP.pick;x+=XP.pick;}
    per[l.id]=x;
  });
  const rb=recordBook(logs);parts.record=0;
  for(const ev of rb.events){const v=famAt(ev.key,ev.t)?Math.round(XP.rec/2):XP.rec;parts.record+=v;const l=P.find(q=>q.t===ev.t);if(l)per[l.id]=(per[l.id]||0)+v;}
  parts.medaglie=medalState().filter(m=>m.ok).reduce((a,m)=>a+(m.xp||0),0);
  const byDay={};for(const c of (st.checks||[]))byDay[c.d]=c;
  const days=Object.keys(byDay).sort(),today=dayKey(Date.now()),trained=new Set(logs.filter(l=>l.kind==="plan"||cardTough(l)).map(l=>dayKey(l.t))); /* il cardio facile non toglie il riposo */
  const ck=ckOld();parts.controllo=(days.length+ck.n)*XP.check;
  parts.sonno=(days.filter(d=>(+byDay[d].sleep||0)>=7).length+ck.s)*XP.sleep;
  parts.riposo=days.filter(d=>d<today&&!trained.has(d)).reduce((a,d)=>a+(byDay[d].rest?XP.restAdv:XP.rest),ck.ra*XP.restAdv+ck.ro*XP.rest);
  const toN=d=>{const[a,b,c]=d.split("-").map(Number);return Date.UTC(a,b-1,c)/864e5;};
  let run=0,prev=null;const runs=[];for(const d of days){const n=toN(d);if(prev!==null&&n-prev===1)run++;else{if(run)runs.push(run);run=1;}prev=n;}if(run)runs.push(run);
  parts.costanza=runs.reduce((a,r)=>a+Math.floor(r/7)*XP.streak7,ck.w*XP.streak7);
  const ids=plan.sessions.map(s=>s.id);let cyc=0;
  cyc=cycAll(logs,Date.now()).filter(c=>c.full).length;
  parts.cicli=cyc*XP.cycle;
  if(hasCard(plan)){const cc=cardCyc(logs,Date.now());for(const t of cc.done){const v=cc.xp(t),l=logs.find(q=>q.kind==="hiit"&&q.t===t);parts.premio+=v;if(l)per[l.id]=(per[l.id]||0)+v;}}
  const total=Object.values(parts).reduce((a,b)=>a+b,0);
  xpMemo={sig,total,parts,per,lv:levelOf(total)};return xpMemo;
}
function lvCheck(){
  const X=xpCalc();
  if(typeof st.lv!=="number"){st.lv=X.lv.L;return{init:X};}
  if(X.lv.L>st.lv){const from=st.lv;st.lv=X.lv.L;return{up:[from,X.lv.L]};}
  if(X.lv.L<st.lv)st.lv=X.lv.L;
  return{};
}
let gameReady=false;
function gameSync(){
  pgCalc();if(styNew().length)pgNew=true;if(pgNew){pgNew=false;saveState();} /* prima volta: segna da quando il cardio conta per i cicli e da che massa si parte */
  const md=newMedals(),lc=lvCheck(),nw=md.nw||[];gameReady=true;
  if(md.init||lc.init){saveState();
    const msg=[md.init&&md.init.length?`Hai già ${md.init.length} ${md.init.length===1?"medaglia":"medaglie"}.`:"",lc.init&&lc.init.total>0?`Sei al livello ${lc.init.lv.L} con ${lc.init.total} XP: tocca LV per i dettagli.`:""].filter(Boolean).join(" ");
    if(msg)setTimeout(()=>note(msg),1200);}
  if(nw.length||lc.up){saveState();showKO({title:lc.up?"LEVEL UP!":"MEDAGLIA!",soft:lc.up?"Livello su!":"Medaglia!",head:lc.up?`Livello ${lc.up[1]}`:(nw.length>1?`${nw.length} nuove medaglie`:"Nuova medaglia"),items:[...(lc.up?[lvItem(lc.up)]:[]),...medalItems(nw)],sound:lc.up?"lvup":"medal",extra:lc.up&&nw.length?["medal"]:[],after:""});}
}
const lvItem=up=>`<li class="ko-lv">LEVEL UP! Ora sei al livello <b>${up[1]}</b></li>`;
function liveXP(){let x=0;for(const e of lg.ex){if(!Array.isArray(e.sets))continue;const c=e.sets.length;e.sets.filter(y=>y.done).forEach((y,q)=>{x+=setXP(y.rir)*(q<c?1:XP.extra);});}return Math.round(x);}
const XP_LBL={serie:"Serie",consigliata:"Seduta consigliata",hiit:"Cardio",premio:"Cardio del ciclo completo",record:"Record",medaglie:"Medaglie",controllo:"Controllo di Oggi",sonno:"Sonno di 7 ore o più",riposo:"Riposo",costanza:"Costanza",cicli:"Cicli al 100%"};
function renderXP(){
  const X=xpCalc(),lv=X.lv;
  $("#xp-lv").textContent=`LV ${lv.L}`;
  $("#xp-bi").style.width=Math.max(2,lv.into/lv.need*100)+"%";
  const left=lv.need-lv.into;
  $("#xp-bt").textContent=`${lv.into} / ${lv.need} XP · mancano ${left}`;
  $("#xp-bar").setAttribute("aria-label",`${lv.into} su ${lv.need} XP, ne mancano ${left} al livello ${lv.L+1}`);
  $("#xp-next").textContent=`In totale ${X.total} XP; ne mancano ${left} al livello ${lv.L+1}. Ecco da dove arrivano:`;
  $("#xp-parts").innerHTML=Object.entries(X.parts).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="xr"><span>${XP_LBL[k]}</span><b>${v} XP</b></div>`).join("")||"<p class=\"mut\">Ancora nessuna esperienza: registra una seduta o salva il controllo di Oggi.</p>";
}

function newMedals(){
  const ok=medalState().filter(m=>m.ok);
  if(!Array.isArray(st.medals)){st.medals=ok.map(m=>m.id);return{init:ok,nw:[]};}
  const nw=ok.filter(m=>!st.medals.includes(m.id));st.medals.push(...nw.map(m=>m.id));return{nw};
}

