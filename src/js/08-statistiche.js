/* ---------- Lottatore: cosa lo fa crescere ---------- */
/* stadi: nome e livello minimo. Le specializzazioni verranno dopo */
const PG_ST=["Recluta","Sfidante"],PG_LV=[1,10];
const PG_ZONE={schiena:["Schiena",["dorsali","centro","lombari"]],petto:["Petto",["petto"]],spalle:["Spalle",["delt_ant","delt_lat","delt_post"]],braccia:["Braccia",["bicipiti","tricipiti"]],cosce:["Cosce e glutei",["quad","femorali","glutei","add_mag"]],polpacci:["Polpacci",["polpacci"]],addome:["Addome",["addome"]]};
/* sfondo dal livello 10: segue ciò che alleni di più */
const PG_BK={schiena:["giungla",["dorsali","centro","delt_post","bicipiti"]],gambe:["canyon",["quad","femorali","glutei","add_mag","polpacci"]],spinta:["savana",["petto","delt_ant","delt_lat","tricipiti"]],cardio:["neve"],tutto:["vulcano"]};
const pgOf=()=>{if(!st.pg)st.pg=pgFix({});return st.pg;};
let pgMemo=null,pgNew=false; /* pgNew: c'è un punto di partenza appena fissato, da salvare */
/* ---------- Statistiche: salgono con gli allenamenti, calano piano dopo una lunga pausa ----------
   PS_MIN = sotto questa quota del massimo non si scende mai */
const nd=d=>nf(d,Math.abs(d-Math.round(d))<.05?0:1);
const PS_MIN=.7;
/* i controlli più vecchi di circa un anno escono dal registro, ma restano contati: esperienza, medaglie e Recupero non tornano indietro */
const CK_MAX=400,ckOld=()=>({n:0,s:0,ra:0,ro:0,w:0,...(st.ckOld||{})});
function ckTrim(){
  const a=(st.checks||[]).slice().sort((x,y)=>x.d<y.d?-1:1);if(a.length<=CK_MAX)return;const cut=a.slice(0,a.length-CK_MAX+70),o=ckOld(),tr=new Set(logs.filter(l=>!cardEasy(l)).map(l=>dayKey(l.t))),N=d=>{const[x,y,z]=d.split("-").map(Number);return Date.UTC(x,y-1,z)/864e5;};
  let run=0,pv=null;for(const c of cut){o.n++;if((+c.sleep||0)>=7)o.s++;if(!tr.has(c.d))c.rest?o.ra++:o.ro++;const n=N(c.d);if(pv!==null&&n-pv===1)run++;else{o.w+=Math.floor(run/7);run=1;}pv=n;}o.w+=Math.floor(run/7);
  {const k=cut[cut.length-1].d,[x,y,q]=k.split("-").map(Number),z=pgRecup(logs,new Date(x,y-1,q,23,59).getTime());o.rc={d:k,v:Math.round(z.v*100)/100,nb:z.nb,hs:z.hs};}
  st.ckOld=o;st.checks=a.slice(cut.length);
}
/* ---------- Forza (1-100): premia le serie a cedimento fatte con costanza e con i muscoli riposati ----------
   serie valida = peso per RIR × riposo del muscolo; obiettivo del ciclo dalla scheda, con un minimo e un massimo per non premiare né schede vuote né volume inutile */
const FZ={w:[1,.6,.3],tau:300,top:110,ok:.95,up:3,fall:.0025,g0:42,g1:14,gap:10};
const fzRir=r=>r>=3?.15:FZ.w[Math.max(0,Math.round(+r||0))],fzRest=p=>p>=75?1:Math.max(0,(p-35)/40);
function fzTarget(){const C=cycOf(plan),n=plan.sessions.reduce((a,x)=>a+x.ex.reduce((b,e)=>b+(+e.sets||0),0),0);return[Math.max(3*C,Math.min(6*C,.9*n)),C];}
const fzMemo=new Map();
function fzPct(l,L,i){ /* recupero dei muscoli all'inizio della seduta: salvato con la seduta, altrimenti ricalcolato */
  if(l.rp)return l.rp;const key=l.id+"|"+i;let r=fzMemo.get(key);if(r)return r;r={};const pr=L.slice(0,i);
  if(l.kind==="hiit"){for(const m in (l.load||{}))r[m]=muscleState(m,pr,st.k[m]??K0[m],l.t).pct;}
  for(const e of (l.ex||[]))for(const m of (e.dm||[]))if(!(m in r))r[m]=muscleState(m,pr,st.k[m]??K0[m],l.t).pct;if(fzMemo.size>3000)fzMemo.clear();fzMemo.set(key,r);return r;
}
function fzSession(l,L,i){ /* serie valide e serie perse per riposo non rispettato */
  const rp=fzPct(l,L,i);let v=0,lost=0;
  for(const e of (l.ex||[])){const q=(e.dm||[]).length?Math.min(...e.dm.map(m=>rp[m]??100)):100,f=fzRest(q),a=Array.isArray(e.sd)?e.sd:[...Array(e.sets||0)].map(()=>({rir:e.rir??(e.fail===false?2:0)}));
    for(const x of a){const w=fzRir(x.rir);v+=w*f;lost+=w*(1-f);}}
  return{v,lost};
}
/* obiettivi nel tempo: se la scheda cambia, il passato resta misurato con quello di allora */
function tgHist(h,T,v){h=(h||[]).slice();const lt=h[h.length-1];if(!lt)return[[0,...v]];if(v.some((x,i)=>Math.abs(lt[i+1]-x)>.01)){if(lt[0]&&T-lt[0]<24*H)h.pop();h.push([T,...v]);}return h.slice(-40);}
/* motore comune a Forza e Resistenza. S = sessioni {t, v = quanto valgono, lost = quanto è andato perso, mul = bonus sul guadagno}; wn = cicli su cui si misura il ritmo, ok = quota che basta per il 100 */
function fzRun(S,T,tg,wn=2,ok=FZ.ok){
  const D=24*H,[,tv,tc]=tg[tg.length-1];if(!S.length)return{F:1,peak:1,sum:0,lost:0,tv,tc,off:false,left:null,n:0};
  const t0=d0(S[0].t),N=Math.max(0,Math.round((d0(T)-t0)/D)),by={};for(const x of S){const k=Math.round((d0(x.t)-t0)/D);(by[k]=by[k]||[]).push(x);}
  const a=new Array(N+1).fill(0),lo=new Array(N+1).fill(0),sum=(z,i,n)=>{let r=0;for(let j=Math.max(0,i-n+1);j<=i;j++)r+=z[j];return r;};
  let F=1,peak=1,u=0,b=0,ls=0,under=false,G=FZ.g0,ti=0;
  for(let i=0;i<=N;i++){
    while(ti+1<tg.length&&tg[ti+1][0]<=t0+i*D+D-1)ti++;const V=tg[ti][1],C=tg[ti][2];
    if(by[i]&&i-ls>=FZ.gap)b=i; /* rientro dopo una pausa: il ritmo si misura da qui */
    const M=()=>{const w=Math.max(5,Math.min(wn*C,i-b+1));return 100*Math.min(1,sum(a,i,w)/(V*w/C)/ok);};
    for(const q of by[i]||[]){
      const c=Math.min(q.v,Math.max(0,1.1*V-sum(a,i,C)));a[i]+=c;lo[i]+=q.lost;ls=i;
      const g=(FZ.top-F)*C/FZ.tau*(c/V)*q.mul,m=M();
      if(F<peak-.05)F=Math.min(peak,Math.max(F,Math.min(F+g*FZ.up,m)));else F=Math.min(100,Math.max(F,Math.min(F+g,m)));
      peak=Math.max(peak,F);
    }
    under=F>M()+.01&&F>1.5;if(!(under&&b&&i-b<5))u=under?u+1:Math.max(0,u-2); /* primi 5 giorni dopo una pausa: il conto resta fermo */
    G=FZ.g0-(FZ.g0-FZ.g1)*Math.max(0,F-50)/50;
    if(under&&u>G)F=Math.min(F,Math.max(M(),PS_MIN*peak,F*(1-FZ.fall)));
  }
  return{F,peak,sum:sum(a,N,tc),lost:sum(lo,N,tc),tv,tc,off:under&&u>G,left:under?Math.max(0,Math.ceil(G-u)):null,n:S.length};
}
function pgForza(L,T,keep){
  const P=pgOf(),tg=tgHist(P.tg,T,fzTarget()),S=[],rec={};if(keep)P.tg=tg;
  for(const e of recordBook(L).events)rec[e.t]=(rec[e.t]||0)+1;
  L.forEach((l,i)=>{if(l.kind==="plan"&&l.t<=T)S.push({t:l.t,...fzSession(l,L,i),mul:1+.1*Math.min(3,rec[l.t]||0)});});
  return fzRun(S,T,tg);
}
/* Resistenza (1-100): 2 sessioni piene a settimana; l'intenso con le gambe stanche vale meno; il cardio del ciclo completato raddoppia l'ultima sessione */
function pgCardio(L,T,keep){
  const P=pgOf(),C=cycOf(plan),cg=tgHist(P.cg,T,[2*C/7,C,cardN(plan)]),cc=cardCyc(L,T),win=new Set(cc.done),S=[];if(keep){P.cg=cg;P.cc=cc.done.slice(-400);}
  L.forEach((l,i)=>{if(l.kind!=="hiit"||l.t>T)return;const v=cardPt(l),q=cardTough(l)?Object.values(fzPct(l,L,i)):[],f=q.length?fzRest(Math.min(...q)):1;S.push({t:l.t,v:v*f,lost:v*(1-f),mul:win.has(l.t)?2:1});});
  /* le sessioni sono poche: si misura su 3 cicli, così non conta in che giorno cadono */
  const z=fzRun(S,T,cg,3,.9),fr=addD(d0(T),1-C);return{...z,raw:S.filter(x=>x.t>=fr).reduce((a,x)=>a+x.v,0),cc};
}
/* ---------- Massa (1-100) di ogni zona: quanto stimolo utile ha ricevuto ----------
   serie dirette 1, di aiuto 0,5; vicinanza al cedimento più morbida che in Forza; muscolo non recuperato = la serie vale meno, mai sotto metà.
   Rendimento decrescente: la velocità segue la radice delle serie a settimana (10 = velocità piena); oltre 11 serie per muscolo nella stessa seduta non si conta.
   La zona è la media dei suoi muscoli. Dopo 28 giorni senza lavorarlo un muscolo perde lo 0,25% al giorno, mai sotto il 70% del massimo (una taglia); poi risale tre volte più in fretta */
const MS={tau:300,rir:[1,.9,.8,.6],cap:11,ref:10,idle:28,fall:.0025,up:3},MS_Z={schiena:["dorsali","centro"],petto:["petto"],spalle:["delt_ant","delt_lat","delt_post"],braccia:["bicipiti","tricipiti"],cosce:["quad","femorali","glutei"],polpacci:["polpacci"],addome:["addome"]};
function pgMassa(L,T){
  const P=pgOf(),D=24*H,ph=P.ph&&P.ph.length?P.ph:[[0,cycOf(plan)]],mz=P.mz||{t:0,v:{}},pm={},S={},out={};
  for(const x of plan.sessions)for(const e of x.ex)pm[exKey(e.n)]=[e.mu.filter(m=>m[1]>=1).map(m=>m[0]),e.mu.filter(m=>m[1]<1).map(m=>m[0])];
  L.forEach((l,i)=>{if(l.kind!=="plan"||l.t>T)return;const rp=fzPct(l,L,i),m={};
    for(const e of (l.ex||[])){const q=pm[e.key||exKey(e.n)]||[[],[]],a=Array.isArray(e.sd)?e.sd:[...Array(e.sets||0)].map(()=>({rir:e.rir??(e.fail===false?2:0)})),w=a.reduce((r,x)=>r+MS.rir[Math.max(0,Math.min(3,Math.round(+x.rir||0)))],0),dm=e.dm||q[0];
      for(const k of dm)m[k]=(m[k]||0)+w*(.5+.5*fzRest(rp[k]??100));for(const k of e.sm||q[1])if(!dm.includes(k))m[k]=(m[k]||0)+w*.5;}
    for(const k in m)(S[k]=S[k]||[]).push([l.t,Math.min(MS.cap,m[k])]);});
  const run=(q,b)=>{let F=1,peak=1,last=null,gd=0,E=0,a=0,ti=0,bd=!(b>0)||mz.t>T;const ev=q||[];
    const giu=t=>{if(last===null)return;const d=(t-Math.max(gd,last+MS.idle*D))/D;gd=t;if(d>0)F=Math.max(PS_MIN*peak,Math.min(F,F*(1-MS.fall)**d));},boost=()=>{bd=true;giu(mz.t);if(F<b)F=b;peak=Math.max(peak,F);last=Math.max(last||0,mz.t);};
    for(let i=0;i<ev.length;i++){const[t,e]=ev[i];if(!bd&&t>mz.t)boost();giu(t);
      while(ti+1<ph.length&&ph[ti+1][0]<=t)ti++;const C=ph[ti][1],fr=addD(d0(t),1-C);E+=e;while(ev[a][0]<fr)E-=ev[a++][1];
      const g=(FZ.top-F)*C/MS.tau*Math.sqrt(E*7/C/MS.ref)/E*e;F=F<peak-.05?Math.min(peak,F+g*MS.up):Math.min(100,F+g);peak=Math.max(peak,F);if(e>=1||last===null)last=Math.max(last||0,t);}
    if(!bd)boost();giu(T);return{v:F,peak,idle:last===null?null:(T-last)/D};};
  for(const z in MS_Z){const mu={};let v=0,pk=0;for(const k of MS_Z[z]){const r=run(S[k],mz.v[z]);mu[k]=r;v+=r.v;pk+=r.peak;}const n=MS_Z[z].length;out[z]={v:v/n,peak:pk/n,mu};}
  return out;
}
/* passaggio dalla regola di prima: le taglie già raggiunte restano, come punto di partenza della massa */
function msInit(T){
  const P=pgOf();if(P.mz)return;const pt={},pm={},v={};for(const x of plan.sessions)for(const e of x.ex)pm[exKey(e.n)]=e.mu.filter(m=>m[1]>=1).map(m=>m[0]);
  for(const l of logs){if(l.kind!=="plan")continue;const m={};for(const e of (l.ex||[]))for(const k of e.dm||pm[e.key||exKey(e.n)]||[])m[k]=(m[k]||0)+(e.sets||0);
    for(const k in PG_ZONE){const n=Math.max(0,...PG_ZONE[k][1].map(x=>m[x]||0));if(n)pt[k]=(pt[k]||0)+Math.sqrt(Math.min(12,n));}}
  const M=pgMassa(logs,T);for(const k in PG_ZONE){const z=1-Math.exp(-(pt[k]||0)/45),q=Math.max(P.sz&&P.sz[k]||1,[0,.08,.3,.62].filter(x=>z>=x).length);if(q>pgSize(M[k].v/100))v[k]=PG_SZ[q-1]*100;}
  P.mz={t:T,v};pgNew=true;
}
/* ---------- Disciplina (1-100): quanto rispetti il piano ----------
   chiudere un ciclo al 100%, pesi e cardio, dà un passo intero; ogni pezzo fatto dà subito una piccola parte (part), che resta anche se il ciclo rimane incompleto.
   Non sale oltre la media di quanto hai completato negli ultimi 4 cicli; un ciclo saltato vale zero. Cala come Forza: tolleranza da 42 a 14 giorni, poi 0,25% al giorno */
const DI={tau:250,part:.3,n:4,ok:.95};
function pgDisc(L,T,keep){
  const P=pgOf(),D=24*H;if(keep){if(!P.dt){P.dt=T;pgNew=true;}P.ph=planHist(T);}
  const cs=cycAll(L,T),cur=cs.length&&T<cs[cs.length-1].e&&!cs[cs.length-1].leg?cs[cs.length-1]:null,full=cs.filter(c=>c.full).length;
  if(!cs.length)return{F:1,peak:1,off:false,left:null,cur:null,last:null,full:0,cap:100};
  const t0=d0(cs[0].s),N=Math.max(0,Math.round((d0(T)-t0)/D)),day=t=>Math.round((d0(t)-t0)/D),ev={},put=(k,f)=>(ev[k]=ev[k]||[]).push(f);
  let F=1,peak=1,u=0,q=[],G=FZ.g0,under=false,end=0,emp=0,busy=false;const C0=cycOf(plan);
  const M=a=>{const w=a.slice(-DI.n);return w.length?100*Math.min(1,w.reduce((x,y)=>x+y,0)/w.length/DI.ok):100;};
  for(const c of cs){const C=c.leg?C0:Math.round((c.e-c.s)/D);
    put(day(c.s),()=>{busy=true;if(emp)q=[];emp=0;}); /* si riparte dopo una pausa: la media si misura da qui */
    c.got.forEach((t,i)=>put(day(t),()=>{const last=c.full&&i===c.got.length-1,g=(FZ.top-F)*C/DI.tau*(DI.part/c.tot+(last?1-DI.part:0)),m=last?M([...q,1]):M(q);
      if(F<peak-.05)F=Math.min(peak,Math.max(F,Math.min(F+g*FZ.up,m)));else F=Math.min(100,Math.max(F,Math.min(F+g,m)));peak=Math.max(peak,F);if(last)u=0;})); /* un ciclo chiuso azzera il conto della tolleranza */
    if(c.leg||c.e<=T)put(c.leg?day(c.e):day(c.e)-1,k=>{q.push(c.done/c.tot);busy=false;end=k;});
  }
  for(let i=0;i<=N;i++){
    for(const f of ev[i]||[])f(i);
    if(busy)end=i;else if(i-end>=C0*(emp+1)){emp++;q.push(0);}
    under=F>M(q)+.01&&F>1.5;u=under?u+1:Math.max(0,u-2);G=Math.max(C0+4,FZ.g0-(FZ.g0-FZ.g1)*Math.max(0,F-50)/50);
    if(under&&u>G)F=Math.min(F,Math.max(M(q),PS_MIN*peak,F*(1-FZ.fall)));
  }
  const last=[...cs].reverse().find(c=>c!==cur&&!c.leg)||null;
  return{F,peak,off:under&&u>G,left:under?Math.max(0,Math.ceil(G-u)):null,cur,last,full,cap:M(q),emp};
}
function diTxt(z,v,m){
  const det=c=>[c.wn?`${c.w} ${c.w===1?"seduta":"sedute"} su ${c.wn}`:"",c.cn?`${Math.min(c.c,c.cn)} cardio su ${c.cn}`:""].filter(Boolean).join(", "),c=z.cur||z.last;
  return{t:c||z.full?[c?`${z.cur?"Ciclo in corso":"Ultimo ciclo"}: ${c.full?"100%, ":""}${det(c)}`:"",`${z.full} ${z.full===1?"ciclo":"cicli"} al 100%`].filter(Boolean).join(". "):`Sale quando segui la scheda${hasCard(plan)?", cardio compreso":""}`,
    w:z.off&&v<m?`In calo, eri a ${m}. Un ciclo al 100% ferma il calo.`:z.left!==null&&z.left<=14&&(z.emp||!(z.last&&z.last.full))?`${z.emp?"Fermo da un ciclo o più":"Ultimi cicli incompleti"}: ${z.left?`comincia a calare ${inDays(z.left)}`:"sta per calare"}.`:v<m?`In risalita verso il tuo massimo, ${m}.`:!z.emp&&z.cap<99.5&&z.F>=z.cap-.5&&z.F<99.5?`Con gli ultimi cicli incompleti non sale oltre ${Math.max(v,Math.round(z.cap))}.`:""};
}
/* ---------- Recupero (1-100): parte da 85 e si difende ----------
   sale nei giorni fatti bene (controllo, 7 ore, consiglio seguito); scende per notti corte, allenamenti contro il consiglio, stress alto ignorato, assenza dei controlli */
const RE={s:85,lo:1,mid:.5,hi:.3,ad:4,miss:1,gm:3,fl:50,str:1,run:3,hiC:8};
function pgRecup(L,T){
  const ck={},old=ckOld().rc,ad={},td=dayKey(T),W=cycOf(plan),dn=k=>{const[a,b,c]=k.split("-").map(Number);return new Date(a,b-1,c,12);};
  for(const c of (st.checks||[]))ck[c.d]=c;
  let f0=null;for(const l of L){if(l.t>T)continue;const k=dayKey(l.t);if(!f0||k<f0)f0=k;
    if(l.ad!==undefined?l.ad:l.kind==="plan"&&ck[k]&&ck[k].rest)ad[k]=(ad[k]||0)+1;}
  const start=old?old.d:[...Object.keys(ck),f0].filter(Boolean).sort()[0],z={v:RE.s,nb:0,hs:0,ms:0,days:0,chk:0,ok:0,n6:0,p6:0,na:0,str:0,miss:0};
  if(!start)return z;if(old){z.v=old.v;z.nb=old.nb;z.hs=old.hs;}
  const d=dn(start);if(old)d.setDate(d.getDate()+1);const end=dn(td),N=Math.round((end-d)/(24*H));let la=-99;
  for(let i=0;i<=N;i++){
    const k=dayKey(d.getTime()),c=ck[k],w=i>N-W;let x=0;d.setDate(d.getDate()+1);
    if(w)z.days++;
    if(ad[k]){la=i;x-=RE.ad*ad[k];if(w)z.na+=ad[k];}
    if(c){
      z.ms=0;const h=+c.sleep||0;if(w)z.chk++;
      if(h>0&&h<6){z.nb=Math.min(3,z.nb+1);x-=z.nb;if(w){z.n6++;z.p6+=z.nb;}}else z.nb=0;
      z.hs=+c.stress>=3?z.hs+1:0;if(z.hs>RE.run&&i-la<=RE.run){x-=RE.str;if(w)z.str++;}
      /* sopra 90 serve costanza: 8 controlli negli ultimi 10 giorni */
      let cn=0;if(z.v>=90){const q=dn(k);for(let j=0;j<10;j++){if(ck[dayKey(q.getTime())])cn++;q.setDate(q.getDate()-1);}}
      if(h>=7&&!ad[k]){x+=z.v<RE.s?RE.lo:z.v<90?Math.min(RE.mid,90-z.v+RE.hi):cn>=RE.hiC?RE.hi:0;if(w)z.ok++;}
    }else if(k!==td&&++z.ms>RE.gm&&z.v>RE.fl){x-=RE.miss;if(w)z.miss++;}
    z.v=Math.max(1,Math.min(100,z.v+x));
  }
  return z;
}
function reTxt(z){
  const n=(a,o,m)=>`${a} ${a===1?o:m}`,q=[];
  if(z.na)q.push(`${n(z.na,"allenamento","allenamenti")} contro il consiglio (−${z.na*RE.ad})`);if(z.n6)q.push(`${n(z.n6,"notte","notti")} sotto le 6 ore (−${z.p6})`);
  if(z.ms>RE.gm)q.push(`${z.ms} giorni di fila senza controllo`);else if(z.miss)q.push(`troppi giorni senza controllo (−${z.miss})`);if(z.str)q.push(`stress alto ignorato (−${z.str})`);
  const g=Math.ceil(Math.max(0,RE.s-z.v)/RE.lo+Math.max(0,90-Math.max(RE.s,z.v))/RE.mid+Math.max(0,100-Math.max(90,z.v))/RE.hi);
  return{t:z.days?`Ultimi ${n(z.days,"giorno","giorni")}: ${n(z.chk,"controllo","controlli")}, ${n(z.ok,"giornata fatta bene","giornate fatte bene")}`:"Si parte da 85. Salva il controllo di Oggi per farlo salire",
    w:q.length?`${z.v<RE.s?"Sotto il tuo livello normale, 85. ":""}Ha pesato: ${q.join(", ")}.`:z.v>=99.5?"Al massimo: continua così.":z.v>=90&&z.chk<RE.hiC&&z.days>=10?"Per superare 90 servono almeno 8 controlli ogni 10 giorni.":z.days?`Con ${n(g,"giorno fatto bene","giorni fatti bene")} arrivi a 100.`:""};
}
function pgStat(L,T,keep){
  const z=pgForza(L,T,keep),zv=Math.max(1,Math.round(z.F)),zm=Math.max(zv,Math.round(z.peak)),zl=Math.round(z.lost),zn=Math.ceil(z.tv*FZ.ok);
  const out=[{k:"forza",n:"Forza",v:zv,x:z.F,max:zm,off:z.off,left:z.left,t:z.n?`${Math.round(z.sum)} serie a cedimento su ${Math.round(z.tv)} negli ultimi ${z.tc} giorni${zl>=1?`, ${zl} ${zl===1?"persa":"perse"} per riposo non rispettato`:""}`:"Sale con le serie a cedimento, a muscoli riposati",
    w:z.off&&zv<zm?`In calo, eri a ${zm}. Torna ad almeno ${zn} serie a cedimento per ciclo.`:zv<zm?`In risalita verso il tuo massimo, ${zm}.`:z.left!==null&&z.left<=14?`Sotto ritmo per restare a ${zv}: ${z.left?`comincia a calare ${inDays(z.left)}`:"sta per calare"}.`:""}];
  if(hasCard(plan)){const c=pgCardio(L,T,keep),v=Math.max(1,Math.round(c.F)),m=Math.max(v,Math.round(c.peak));
    out.push({k:"resistenza",n:"Resistenza",v,x:c.F,max:m,off:c.off,left:c.left,t:c.n?`${nf(c.raw,1)} sessioni piene negli ultimi ${c.tc} giorni; con 2 a settimana sono ${nf(c.tv,1)}. ${c.cc.cur?`Nel ciclo: ${c.cc.in} su ${c.cc.of}`:`In programma ${c.cc.of} a ciclo`}${c.lost>=.1?`. ${nf(c.lost,1)} ${c.lost<1.05?"persa":"perse"} per gambe stanche`:""}`:"Sale con il cardio: HIIT, sessioni brevi o LISS",
      w:c.off&&v<m?`In calo, eri a ${m}. Torna a 2 sessioni di cardio a settimana.`:v<m?`In risalita verso il tuo massimo, ${m}.`:c.left!==null&&c.left<=14?`Sotto ritmo per restare a ${v}: ${c.left?`comincia a calare ${inDays(c.left)}`:"sta per calare"}.`:""});}
  const rz=pgRecup(L,T),rx=reTxt(rz),rv=Math.max(1,Math.round(rz.v)),dz=pgDisc(L,T,keep),dv=Math.max(1,Math.round(dz.F)),dm=Math.max(dv,Math.round(dz.peak)),dx=diTxt(dz,dv,dm);
  out.push({k:"recupero",n:"Recupero",v:rv,x:rz.v,max:Math.max(RE.s,rv),off:rv<RE.s,left:null,t:rx.t,w:rx.w},
    {k:"disciplina",n:"Disciplina",v:dv,x:dz.F,max:dm,off:dz.off,left:dz.left,t:dx.t,w:dx.w,n_:dz.full});
  return out;
}
const pgStNote=a=>a.w||"";
function pgCalc(){
  const sig=xpCalc().sig;if(pgMemo&&pgMemo.sig===sig)return pgMemo;
  const T=Date.now(),z={},pm={};for(const s of plan.sessions)for(const e of s.ex)pm[exKey(e.n)]=e.mu.filter(m=>m[1]>=1).map(m=>m[0]);const dmOf=e=>e.dm||pm[e.key||exKey(e.n)]||[];
  const stat=pgStat(logs,T,true);msInit(T);const ms=pgMassa(logs,T);for(const k in ms)z[k]=Math.round(ms[k].v*1e4)/1e6;
  /* ultimi 60 giorni: serie di ogni gruppo rispetto a una divisione in tre parti uguali; cardio rispetto a circa 3 sessioni ogni 5 sedute coi pesi (2 a settimana) */
  const G=["schiena","gambe","spinta"],rec=logs.filter(l=>T-l.t<60*24*H&&l.t<=T),pl=rec.filter(l=>l.kind==="plan"),nH=rec.reduce((a,l)=>a+cardPt(l),0),ss={};let tot=0;
  for(const v of G){ss[v]=pl.reduce((a,l)=>a+(l.ex||[]).reduce((b,e)=>b+(dmOf(e).some(k=>PG_BK[v][1].includes(k))?(e.sets||0):0),0),0);tot+=ss[v];}
  const r={};for(const v of G)r[v]=tot?ss[v]/tot*3:0;r.cardio=pl.length?nH/pl.length/.65:nH?2:0;
  const w=G.map(v=>r[v]),bal=tot>0&&Math.max(...w)<=1.3*Math.min(...w)&&(!hasCard(plan)||r.cardio>=.6)&&r.cardio<=1.3*Math.max(...w),P=pgOf();
  let top=!(tot>0||nH>0)?null:bal?"tutto":Object.keys(r).sort((a,b)=>r[b]-r[a])[0];
  if(top&&top!=="tutto"&&r[P.bk]>0&&r[top]<1.1*r[P.bk])top=P.bk; /* cambia solo con un distacco del 10% */
  if(top)P.bk=top;
  pgMemo={sig,z,ms,top,stat};return pgMemo;
}
/* zone che hanno preso una taglia dall'ultima volta */
function pgGrow(){const P=pgOf(),had=P.sz,now=zqOf(),up=[];for(const k in now)if(had&&now[k]>(had[k]||1))up.push([k,now[k]]);P.sz=now;return up;}
/* a fine seduta: statistiche salite grazie a questa registrazione, poi le zone cresciute */
function statItems(id){
  const T=Date.now(),a=pgStat(logs.filter(l=>l.id!==id),T),b=pgStat(logs,T),al=b.map(x=>{const y=a.find(q=>q.k===x.k);return[x.n,Math.round((x.x-(y?y.x:0))*10)/10,x.k];}),dn=b_=>b_.filter(x=>x[1]<0),up=al.filter(x=>x[1]>0);
  return[...(up.length?[`<li class="ko-med"><i aria-hidden="true">▲</i> ${up.map(([n,d])=>`<b>${n}</b> +${nd(d)}`).join(" · ")}</li>`]:[]),...dn(al).map(([n,d,k])=>`<li class="ko-rst">▼ ${n} −${nd(-d)}${k==="recupero"?": contro il consiglio di oggi":""}</li>`)];
}
/* a fine seduta: muscoli allenati senza il riposo giusto */
const restItems=l=>{const a=l&&l.rp?Object.entries(l.rp).filter(([,p])=>p<75).sort((x,y)=>x[1]-y[1]):[];return a.length?[`<li class="ko-rst">Riposo non rispettato: ${a.map(([m,p])=>`${esc(LBL[m].toLowerCase())} ${alP(recDisp(p/100))}`).join(", ")}. ${l.kind==="hiit"?"Per la Resistenza questa sessione vale":"Per la Forza queste serie valgono"} ${a[0][1]<=35?"zero o quasi":"meno"}.</li>`]:[];};
const growItems=id=>[...restItems(logs.find(l=>l.id===id)),...statItems(id),...pgZoneItems(id),...styItems(),...obItems()];
const pgZoneItems=id=>{const T=Date.now(),a=pgMassa(logs.filter(l=>l.id!==id),T),b=pgMassa(logs,T),d=Object.keys(b).map(k=>[PG_ZONE[k][0].split(" ")[0],Math.round((b[k].v-a[k].v)*10)/10]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,4);
  return[...(d.length?[`<li class="ko-med"><i aria-hidden="true">▲</i> Massa: ${d.map(([n,x])=>`<b>${n}</b> +${nd(x)}`).join(" · ")}</li>`]:[]),...pgGrow().map(([k,q])=>`<li class="ko-med"><i aria-hidden="true">▲</i> Il tuo lottatore cresce: <b>${PG_ZONE[k][0]}</b>, taglia ${q}</li>`)];};
const pgName=s=>PG_ST[s-1]||"";
/* ---------- Obiettivi: il livello da solo non basta ---------- */
/* taglia disegnata: sale alla soglia, scende solo 5 punti sotto, così non va avanti e indietro */
const zqOf=()=>{const P=pgOf(),C=pgCalc(),o={};for(const k in C.z){const q=pgSize(C.z[k]),h=P.sz&&P.sz[k]||1;o[k]=h>q&&C.z[k]>=PG_SZ[h-1]-.05?h:q;}return o;};
function evoReq(n){ /* cosa serve per lo stadio n */
  if(n!==2)return[];const out=[],add=(k,t,val,to)=>out.push({k,t,val:Math.min(val,to),to,ok:val>=to,d:""});
  add("livello",`Livello ${PG_LV[1]}`,xpCalc().lv.L,PG_LV[1]);add("cicli","1 ciclo al 100%",pgCalc().stat.find(a=>a.k==="disciplina").n_,1);add("record","5 record battuti",recordBook(logs).events.length,5);
  return out;
}
const pgPend=()=>{const n=pgOf().s+1;return n<=PG_ST.length&&evoReq(n).every(o=>o.ok);};
/* obiettivi raggiunti da una registrazione all'altra */
function obNew(){const P=pgOf(),n=P.s+1,k=evoReq(n).filter(o=>o.ok),had=P.ob&&P.ob.n===n?P.ob.k:null;P.ob={n,k:k.map(o=>o.k)};return had?k.filter(o=>!had.includes(o.k)):[];}
const obItems=()=>{const a=obNew().map(o=>`<li class="ko-med"><i aria-hidden="true">◆</i> Obiettivo raggiunto: <b>${esc(o.t)}</b></li>`);if(a.length&&pgPend())a.push(`<li class="ko-lv">Il tuo lottatore può evolversi: aprilo dal menu</li>`);return a;};
