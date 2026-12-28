/* durata del ciclo: in quanti giorni si fanno tutte le sedute della scheda una volta (da 5 a 28; le schede salvate prima valgono 10) */
const CYC_MIN=5,CYC_MAX=28,cycOf=pl=>Math.max(CYC_MIN,Math.min(CYC_MAX,parseInt(pl&&pl.cyc,10)||10));
const dDiff=(a,b)=>Math.round((new Date(b).setHours(0,0,0,0)-new Date(a).setHours(0,0,0,0))/864e5);
const d0=t=>new Date(t).setHours(0,0,0,0),addD=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return d.getTime();};
/* cicli: ognuno parte dal giorno in cui fai la seduta 1 e dura esattamente C giorni; una seduta 1 dentro un ciclo in corso non lo fa ripartire */
function cycList(T=Infinity,logs_=logs){const C=cycOf(plan),s1=plan.sessions[0]&&plan.sessions[0].id,out=[];if(!s1)return out;let end=-Infinity;
  for(const l of logs_){if(l.kind!=="plan"||l.sid!==s1||l.t>T)continue;const s=d0(l.t);if(s>=end){end=addD(s,C);out.push({s,e:end,i:out.length});}}return out;}
function cycNow(T){const cy=cycList(T),c=cy[cy.length-1];return c&&d0(T)<c.e?c:null;}
const DAYW=["dom","lun","mar","mer","gio","ven","sab"],dayTxt=t=>{const d=new Date(t);return`${DAYW[d.getDay()]} ${d.getDate()} ${["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"][d.getMonth()]}`;};
const inDays=d=>d<=0?"oggi":d===1?"domani":`tra ${d} giorni`;
const agoDays=d=>d<=0?"oggi":d===1?"ieri":`${d} giorni fa`;
const HIIT_NEW=()=>({name:"HIIT",mu:[["polpacci",2],["quad",1],["femorali",1],["glutei",1],["add_mag",0.5]]});
const hasHiit=pl=>!!(pl&&pl.hiit&&Array.isArray(pl.hiit.mu));
/* ---------- Cardio: HIIT, breve o LISS. Nel registro resta kind "hiit", con ct = tipo (assente = HIIT) ----------
   una sessione piena = un HIIT 4×4 = 45 minuti a ritmo facile; un minuto intenso ne vale due facili, come nelle linee guida OMS */
const CARD_EQ={tapis:["Tapis roulant",.8],corsa:["Corsa",1],cammino:["Camminata",.35],bici:["Bici",.5],elli:["Ellittica",.5],rower:["Vogatore",.6]};
const cardDef=C=>Math.max(1,Math.round(2*C/7)); /* 2 a settimana, riportate alla durata del ciclo */
const cardN=pl=>pl&&pl.cardio&&pl.cardio.n>0?pl.cardio.n:hasHiit(pl)?cardDef(cycOf(pl)):0;
const hasCard=pl=>hasHiit(pl)||cardN(pl)>0;
const isH=l=>l.kind==="hiit"&&(!l.ct||l.ct==="hiit"),cardTough=l=>isH(l)||(l.kind==="hiit"&&!!l.hard),cardEasy=l=>l.kind==="hiit"&&!cardTough(l);
const cardPt=l=>l.kind!=="hiit"?0:isH(l)?(l.red?.75:1):Math.min(l.ct==="liss"?4/3:1,(+l.min||0)*(l.hard?2:1)/45);
const cardName=l=>l.ct==="hiit"?`${(plan.hiit&&plan.hiit.name)||"HIIT"}${l.red?", versione ridotta":""}`:`${l.ct==="liss"?"LISS":"Cardio breve"} ${l.min} min, ${CARD_EQ[l.eq][0].toLowerCase()}`;
/* affaticamento di gambe: l'HIIT usa le serie equivalenti della scheda, gli altri una quota stimata per durata, intensità e attrezzo */
function cardLoad(l){const f=l.ct==="hiit"?(l.red?.75:1):CARD_EQ[l.eq][1]*(l.hard?.5*l.min/20:l.ct==="liss"?.3*l.min/45:.15*l.min/20),L={},h=hiitLoad();for(const k in h){const v=Math.round(h[k]*f*100)/100;if(v>0)L[k]=v;}return L;}
const carFix=c=>{c=c&&typeof c==="object"?c:{};const n=(v,a,b,d)=>{v=Math.round((+v||d)/5)*5;return Math.max(a,Math.min(b,v));};return{ct:["hiit","breve","liss"].includes(c.ct)?c.ct:"hiit",eq:CARD_EQ[c.eq]?c.eq:"tapis",hard:!!c.hard,red:!!c.red,mb:n(c.mb,5,30,15),ml:n(c.ml,30,120,45)};};
const carNow=()=>{const c=carFix(lg.car||st.car);if(c.ct==="hiit"&&!hasHiit(plan))c.ct="liss";return lg.car=c;};
const carLog=c=>({ct:c.ct,...(c.ct==="hiit"?{red:c.red?1:0}:{eq:c.eq,min:c.ct==="liss"?c.ml:c.mb,...(c.ct==="breve"&&c.hard?{hard:1}:{})})});
/* ---------- Cicli: quanto hai fatto di ciò che la scheda prevede, pesi e cardio ----------
   P.ph = schede nel tempo [da quando, giorni, sedute, cardio]: i cicli passati restano misurati con la scheda di allora.
   P.dt = da quando il cardio conta per chiudere un ciclo; i cicli finiti prima, e quelli già chiusi (P.cy), restano validi coi soli pesi */
function planHist(T){const h=(pgOf().ph||[]).slice(),v=[cycOf(plan),plan.sessions.map(x=>x.id),cardN(plan)],lt=h[h.length-1],k=x=>[x[0],[...x[1]].sort().join(),x[2],x[1][0]].join("|");
  if(!lt)return[[0,...v]];if(k(lt.slice(1))!==k(v)){if(lt[0]&&T-lt[0]<24*H)h.pop();h.push([T,...v]);}return h.slice(-40);}
function cycAll(L,T,ph){
  const P=pgOf(),D=24*H,dt=P.dt||T,out=[];ph=ph||planHist(T);const wl=L.filter(l=>l.kind==="plan"&&l.t<=T),cl=L.filter(l=>l.kind==="hiit"&&l.t<=T&&cardPt(l)>=.3);
  const has=new Set(wl.map(l=>l.t)),cy=(P.cy||[]).filter(t=>has.has(t));
  const mis=(s,C,ids,n)=>{const e=addD(s,C),got=[];let w=0;for(const i of ids){const l=wl.find(q=>q.sid===i&&q.t>=s&&q.t<e);if(l){got.push(l.t);w++;}}
    const cw=cl.filter(l=>l.t>=s&&l.t<e).slice(0,n),old=ids.length>0&&e<=dt,full0=ids.length>0&&w===ids.length&&(old||cy.some(t=>t>=s&&t<e));
    if(!old)for(const l of cw)got.push(l.t);got.sort((a,b)=>a-b);const tot=full0?w:ids.length+(old?0:n),done=got.length;
    return{s,e,w,wn:ids.length,c:cw.length,cn:old?0:n,done:full0?w:done,tot,full:full0||(tot>0&&done>=tot),got:full0?got.slice(0,w):got};};
  let end=-Infinity;
  ph.forEach(([t0,C,ids,n],k)=>{
    const to=k+1<ph.length?ph[k+1][0]:Infinity,src=ids.length?wl.filter(l=>l.sid===ids[0]):n?cl:[];
    for(const l of src){const s=d0(l.t);if(s<end||l.t>=to||(k&&addD(s,C)<=t0))continue;
      const c=mis(s,C,ids,n);if(c.e>to&&!(c.full&&c.got[c.got.length-1]<to))continue; /* a cavallo di un cambio scheda: vale la scheda nuova, se non era già chiuso */
      end=c.e;out.push(c);}
  });
  for(const t of cy)if(!out.some(c=>c.full?Math.abs(c.got[c.got.length-1]-t)<(c.e-c.s)*.6:t>=c.s&&t<c.e))out.push({s:t-1,e:t+1,w:1,wn:1,c:0,cn:0,done:1,tot:1,full:true,got:[t],leg:1});
  return out.sort((a,b)=>a.s-b.s);
}
/* cicli in cui hai fatto tutto il cardio previsto: valgono un premio. Senza sedute coi pesi, i cicli partono dal primo cardio */
function cardCyc(L,T){
  const P=pgOf(),C=cycOf(plan),D=24*H,c=L.filter(l=>l.kind==="hiit"&&l.t<=T&&cardPt(l)>=.3),has=new Set(c.map(l=>l.t)),done=(P.cc||[]).filter(t=>has.has(t)),cg=P.cg||[],now=cardN(plan);
  let W=[];if(plan.sessions.length)W=cycList(T,L);else{let e=-1;for(const l of c){const s=d0(l.t);if(s>=e){e=addD(s,C);W.push({s,e});}}}
  const need=t=>{let n=null;for(const x of cg)if(x[0]<=t)n=x[3];return n===null?now:n;};
  for(const w of W){const n=w.e>T?now:need(w.e),q=c.filter(l=>l.t>=w.s&&l.t<w.e);if(n>0&&q.length>=n){const t=q[n-1].t;if(!done.some(x=>Math.abs(x-t)<C*.6*D))done.push(t);}}
  const xp=t=>{let n=now,d=cardDef(C);for(const x of cg)if(x[0]<=t){n=x[3];d=Math.max(1,Math.round(x[1]));}return Math.round(XP.card*Math.min(1,Math.max(1,n)/d));};
  const w=W[W.length-1],in_=w&&T<w.e?c.filter(l=>l.t>=w.s).length:c.filter(l=>dDiff(l.t,T)<C).length;
  return{done:done.sort((a,b)=>a-b),xp,in:in_,of:now,cur:!!(w&&T<w.e)};
}
let plan=emptyPlan(),st=newState(),logs=[],chk=null,draft=null,dirty=false,view="oggi",lastPick=null,lgAsk=null,planAsk=null;
const openS=new Set([0]),openMu=new Set();
const lg={sel:null,ex:[],edited:false};
const store={db:null,base:null,mode:"local",q:{},uid:null,needPlan:false};
