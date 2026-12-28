/* Analisi: descrive i dati inseriti e non cambia i calcoli. Una situazione diventa tendenza quando ricorre più di 6 volte. */
const ANA={tr:7,win:10,ref:3,drop:0.05,dropReps:2,susHi:0.15,susHiFam:0.3,susLo:0.3};
const TCRIT=[0,12.71,4.3,3.18,2.78,2.57,2.45,2.36,2.31,2.26,2.23];
const aMean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const aSd=a=>{if(a.length<2)return 0;const m=aMean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1));};
function anaMetric(e){const ss=exSets(e).filter(x=>(parseInt(x.reps,10)||0)>0);if(!ss.length)return null;const tp=topSet(ss),f=ss[0];
  const br=Math.max(...ss.map(x=>(parseInt(x.reps,10)||0)+(+x.rir||0)));
  return{m:tp?tp.e1:br,kg:num(f.kg),cap:(parseInt(f.reps,10)||0)+(+f.rir||0),show:tp?`${fk(tp.kg)} kg × ${tp.reps}`:`${br} rip.`};}
function anaChk(T){const h=new Date(T).getHours(),d=dayKey(h<5?T-24*H:T);return(st.checks||[]).find(c=>c.d===d)||null;}
function linFit(pts){const n=pts.length,mx=aMean(pts.map(p=>p.x)),my=aMean(pts.map(p=>p.y));let sxx=0,sxy=0;for(const p of pts){sxx+=(p.x-mx)**2;sxy+=(p.x-mx)*(p.y-my);}
  if(sxx<=0||my<=0)return null;const b=sxy/sxx,a=my-b*mx;let r=0;for(const p of pts)r+=(p.y-a-b*p.x)**2;return{b,se:n>2?Math.sqrt(r/(n-2)/sxx):Infinity,my,n};}
function anaCtx(l,allT){const c=l.ctx||{},k=anaChk(l.t),prev=allT.filter(t=>t<l.t),last=prev.length?prev[prev.length-1]:null;
  let mu=c.mu;if(mu==null){const pr=[...new Set(l.ex.flatMap(e=>e.dm||[]))].filter(m=>LBL[m]),B=logs.filter(x=>x.t<l.t);if(pr.length)mu=Math.min(...pr.map(m=>muscleState(m,B,kNow(m,l.t),l.t).pct));}
  return{sl:c.sl??(k&&typeof k.sleep==="number"?k.sleep:null),st:c.st??(k&&typeof k.stress==="number"?k.stress:null),sc:c.sc??null,mu:mu??null,h:new Date(l.t).getHours(),gap:last===null?null:(l.t-last)/H/24,n7:prev.filter(t=>t>l.t-7*24*H).length};}
function analyze(){
  const ok=new Set(st.anaOk||[]),P=logs.filter(l=>l.kind==="plan"&&Array.isArray(l.ex)),EX={},byId={},sus=[];
  for(const l of P)for(const e of l.ex){const k=e.key||exKey(e.n),x=anaMetric(e);if(!x)continue;(EX[k]=EX[k]||{key:k,n:e.n,it:[]}).it.push({l,t:l.t,...x});}
  for(const k in EX){const E=EX[k],F=famSeq(k),V=[];let pt=null;
    for(const it of E.it){
      const gap=pt===null?Infinity:(it.t-pt)/H/24,q=F.seq.find(z=>z.t===it.t);pt=it.t;
      it.fam=!!(q&&q.no!==null&&q.no<=FAM_N);it.id=it.l.id+"|"+k;byId[it.id]=it;
      const prev=V[V.length-1],r3=V.slice(-ANA.ref),ref=r3.length?aMean(r3.map(x=>x.m)):0;
      if(prev&&gap<NOV_PART&&!ok.has(it.id)){
        if(it.m>ref*(1+(it.fam?ANA.susHiFam:ANA.susHi)))it.sus={up:true,vs:prev,ref};
        else if(it.m<ref*(1-ANA.susLo))it.sus={up:false,vs:prev,ref};}
      if(it.sus){sus.push({...it,n:E.n});continue;}
      if(r3.length>=ANA.ref&&!it.fam&&gap<NOV_PART){it.rel=it.m/ref-1;it.drop=it.rel<=-ANA.drop||(prev.kg>0&&it.kg===prev.kg&&it.cap<=prev.cap-ANA.dropReps);}
      V.push(it);}
    E.V=V;E.bw=V.every(x=>!(x.kg>0));
    E.inc=V.filter((x,j)=>j>0&&x.kg>0&&x.kg>V[j-1].kg).length;E.drops=V.filter(x=>x.drop).length;
    if(V.length>=ANA.tr){const W=V.slice(-ANA.win),t0=W[0].t,f=linFit(W.map(x=>({x:(x.t-t0)/H/24,y:x.m})));
      if(f){const tc=TCRIT[f.n-2]||2.2;E.pm=f.b*30/f.my;E.dir=f.b-tc*f.se>0?1:f.b+tc*f.se<0?-1:0;}}}
  const allT=logs.filter(l=>l.kind==="plan"||l.kind==="hiit").map(l=>l.t).sort((a,b)=>a-b),S=[];
  for(const l of P){const its=l.ex.map(e=>byId[l.id+"|"+(e.key||exKey(e.n))]).filter(x=>x&&!x.sus&&x.rel!=null);if(!its.length)continue;
    const d=its.filter(x=>x.drop).length;S.push({l,t:l.t,rel:aMean(its.map(x=>x.rel)),drop:d>0&&d*2>=its.length,c:anaCtx(l,allT)});}
  const n7s=S.map(s=>s.c.n7).sort((a,b)=>a-b),med7=n7s.length?n7s[Math.floor(n7s.length/2)]:0;
  const CONDS=[["Sonno di 6 ore o meno",c=>c.sl==null?null:c.sl<=6],["Prontezza sotto 85",c=>c.sc==null?null:c.sc<85],["Muscoli principali sotto il 100%",c=>c.mu==null?null:c.mu<100],["Muscoli principali sotto il 75%",c=>c.mu==null?null:c.mu<75],["Stressato o al limite",c=>c.st==null?null:c.st>=2],
    ["Di notte, da mezzanotte alle 5",c=>c.h<5],["Di mattina, dalle 5 alle 12",c=>c.h>=5&&c.h<12],["Di pomeriggio, dalle 12 alle 18",c=>c.h>=12&&c.h<18],["Di sera, dalle 18 a mezzanotte",c=>c.h>=18],
    ["Più di 7 giorni dalla seduta prima",c=>c.gap==null?null:c.gap>7],["Più sedute del solito nei 7 giorni prima",c=>c.n7>med7]];
  const ctx=CONDS.map(([lab,f])=>{const A=[],B=[];for(const s of S){const v=f(s.c);if(v===true)A.push(s);else if(v===false)B.push(s);}
    const o={lab,nA:A.length,dA:A.filter(s=>s.drop).length,nB:B.length,dB:B.filter(s=>s.drop).length};
    if(A.length>=ANA.tr&&B.length>=ANA.tr){const ra=A.map(s=>s.rel),rb=B.map(s=>s.rel);o.diff=aMean(ra)-aMean(rb);o.clear=Math.abs(o.diff)>2*Math.sqrt(aSd(ra)**2/ra.length+aSd(rb)**2/rb.length);}
    return o;}).filter(o=>o.nA>0&&o.nB>0).sort((a,b)=>(b.clear?1:0)-(a.clear?1:0)||b.nA-a.nA);
  const now=Date.now(),D=24*H,first=P.length?P[0].t:now,span=Math.min(30,Math.max(1,(now-first)/D)),r30=P.filter(l=>l.t>now-30*D);
  const per=plan.sessions.map(s=>({n:s.name,done:r30.filter(l=>l.sid===s.id).length}));
  const quota={};for(const s of plan.sessions)for(const e of s.ex)quota[exKey(e.n)]=e.mu;
  const wspan=Math.max(7,Math.min(28,(now-first)/D))/7,sets={};
  for(const l of P){if(l.t<=now-28*D)continue;for(const e of l.ex){const mu=quota[e.key||exKey(e.n)]||(e.dm||[]).map(m=>[m,1]);for(const [m,q] of mu){if(!LBL[m])continue;sets[m]=(sets[m]||0)+(+e.sets||0)*Math.min(1,+q||0);}}}
  const c14=(st.checks||[]).filter(c=>c.d>=dayKey(now-13*D)&&typeof c.sleep==="number");
  return{EX:Object.values(EX).filter(e=>e.V.length),sus,nS:S.length,dS:S.filter(s=>s.drop).length,last:S.filter(s=>s.drop).slice(-5).reverse(),ctx,
    cons:{done:r30.length,exp:plan.sessions.length*span/cycOf(plan),per,perExp:span/cycOf(plan),span,hi:logs.filter(l=>l.kind==="hiit"&&l.t>now-30*D).length,
      wk:Object.entries(sets).map(([m,v])=>[m,v/wspan]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),slp:{n:c14.length,avg:c14.length?aMean(c14.map(c=>c.sleep)):null,short:c14.filter(c=>c.sleep<=6).length}}};
}
/* sezione nascosta finché non è matura: i calcoli restano e ogni seduta continua a salvare il suo contesto. Per mostrarla: true */
const SHOW_ANA=false;
function renderAna(){$("#ana-p").hidden=!SHOW_ANA;if(!SHOW_ANA)return;
  const el=$("#ana");if(!el)return;const open=new Set([...el.querySelectorAll("details[open]")].map(d=>d.dataset.k));
  const A=analyze(),pc=v=>(v>0?"+":v<0?"−":"")+nf(Math.abs(v*100),1)+"%",pl=(n,a,b)=>`${n} ${n===1?a:b}`,dt=t=>fmtT(t).split(",")[0];
  const box=(k,title,sub,body)=>`<details class="ana" data-k="${k}"${open.has(k)?" open":""}><summary><b>${title}</b><small>${sub}</small></summary>${body}</details>`;
  if(!logs.some(l=>l.kind==="plan")){el.innerHTML=`<p class="ap">Ancora nessuna seduta: l'analisi parte dalla prima che salvi.</p>`;return;}
  // progressione
  const ord=new Map();plan.sessions.forEach(s=>s.ex.forEach(e=>{const k=exKey(e.n);if(!ord.has(k))ord.set(k,ord.size);}));
  const E=[...A.EX].sort((a,b)=>(ord.get(a.key)??999)-(ord.get(b.key)??999)),cnt=[0,0,0,0];
  const pr=E.map(e=>{const n=e.V.length;let tag;
    if(e.dir===1){cnt[0]++;tag=`<span class="tg up">${pc(e.pm)} al mese</span>`;}else if(e.dir===-1){cnt[2]++;tag=`<span class="tg dn">${pc(e.pm)} al mese</span>`;}else if(e.dir===0){cnt[1]++;tag=`<span class="tg">stabile</span>`;}else{cnt[3]++;tag=`<span class="tg few">${n} su ${ANA.tr}</span>`;}
    const sub=[pl(n,"seduta","sedute"),e.dir===0?`andamento ${pc(e.pm)} al mese, dentro la variabilità`:"",
      !e.bw&&n>1?(e.inc?`carico su ${pl(e.inc,"volta","volte")}${e.inc>=2?`, in media ogni ${nf((n-1)/e.inc,1).replace(",0","")} sedute`:""}`:"carico ancora uguale"):"",
      e.drops?pl(e.drops,"calo","cali"):""].filter(Boolean).join(" · ");
    return`<div class="ar"><b>${esc(e.n)}</b>${tag}<small>${sub}</small></div>`;}).join("");
  const ps=[[cnt[0],"in crescita"],[cnt[1],cnt[1]===1?"stabile":"stabili"],[cnt[2],"in calo"],[cnt[3],"con meno di 7 sedute"]].filter(x=>x[0]).map(x=>x.join(" ")).join(" · ");
  let h=box("prog","Progressione",ps,`<p class="ap">L'andamento compare dalla settima seduta di ogni esercizio.</p>${pr}`);
  // cali
  const C=A.ctx.map(o=>`<div class="ar"><b>${o.lab}</b>${o.clear?`<span class="tg ${o.diff<0?"dn":"up"}">tendenza</span>`:""}<small>calo in ${o.dA} su ${o.nA} · altrimenti ${o.dB} su ${o.nB}${o.diff!=null?` · rendimento ${pc(o.diff)} rispetto alle altre sedute${o.clear?"":", dentro la variabilità normale"}`:" · per confrontare il rendimento servono più di 6 sedute per parte"}</small></div>`).join("");
  const LD=A.last.map(s=>{const w=[s.c.sl!=null&&s.c.sl<=6?`sonno ${nf(s.c.sl,1).replace(",0","")} h`:"",s.c.sc!=null&&s.c.sc<85?`prontezza ${s.c.sc}`:"",s.c.mu!=null&&s.c.mu<100?`muscoli al ${s.c.mu}%`:"",s.c.st>=2?"stress":""].filter(Boolean).join(", ");
    return`<div class="ar"><b>${esc(s.l.name)}</b><span class="tg dn">${pc(s.rel)}</span><small>${dt(s.t)}${w?` · ${w}`:""}</small></div>`;}).join("");
  h+=box("cali","Cali",A.nS?`${pl(A.dS,"seduta","sedute")} in calo su ${A.nS} confrontabili`:"nessuna seduta ancora confrontabile",
    A.nS?`${A.dS?`<p class="ap">Un calo ogni ${nf(A.nS/A.dS,1).replace(",0","")} sedute${A.dS>=ANA.tr?" (tendenza)":", ancora troppo pochi per una tendenza"}.</p>`:`<p class="ap">Nessun calo oltre la variabilità normale.</p>`}${C?`<p class="ah">Cosa c'era intorno</p>${C}`:""}${LD?`<p class="ah">Ultimi cali</p>${LD}`:""}`
      :`<p class="ap">Un esercizio diventa confrontabile dalla quarta seduta: le prime 3 fanno da riferimento.</p>`);
  // costanza
  const K=A.cons,days=Math.round(K.span),pe=Math.max(1,Math.round(K.perExp));
  const kb=`${K.per.map(s=>`<div class="ar"><b>${esc(s.n)}</b><span class="tg${s.done>=pe?" up":s.done?"":" dn"}">${s.done} su ${pe}</span></div>`).join("")}
    ${hasHiit(plan)?`<p class="ap">HIIT: ${K.hi} negli ultimi ${days} giorni.</p>`:""}
    ${K.wk.length?`<p class="ah">Serie a settimana</p><div class="mw">${K.wk.map(([m,v])=>`<span>${LBL[m]}<b>${nf(v,1).replace(",0","")}</b></span>`).join("")}</div>`:""}
    <p class="ah">Sonno</p><p class="ap">${K.slp.n?`Media ${nf(K.slp.avg,1)} h nelle ultime 2 settimane (${pl(K.slp.n,"controllo","controlli")}), ${pl(K.slp.short,"notte","notti")} da 6 ore o meno.`:"Nessun controllo con il sonno nelle ultime 2 settimane."}</p>`;
  h+=box("cost","Costanza",`ultimi ${days} giorni: ${K.done} sedute su circa ${Math.round(K.exp)} previste`,kb);
  // dati da ricontrollare
  if(A.sus.length)h+=box("sus","Dati da ricontrollare",pl(A.sus.length,"seduta","sedute"),`<p class="ap">Finché non confermi, restano fuori dall'analisi. Se è un errore di battitura, elimina la seduta da Sedute registrate e registrala di nuovo.</p>${A.sus.slice().sort((a,b)=>b.t-a.t).map(x=>`<div class="ar"><b>${esc(x.n)}</b><span class="tg dn">${pc(x.m/x.sus.ref-1)}</span><small>${dt(x.t)}: ${x.show} · la volta prima ${x.sus.vs.show}</small><button class="btn sm" data-a="ana-ok" data-id="${esc(x.id)}">È giusto</button></div>`).join("")}`);
  el.innerHTML=h;
}
