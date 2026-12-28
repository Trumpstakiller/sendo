/*MODEL*/
const MU=[["dorsali","Dorsali",1],["centro","Centroschiena",1],["delt_post","Deltoide posteriore",1],["delt_lat","Deltoide laterale",1],["delt_ant","Deltoide anteriore",1],["petto","Petto",1.2],["bicipiti","Bicipiti",1.2],["tricipiti","Tricipiti",1.2],["quad","Quadricipiti",0.9],["femorali","Femorali",1.1],["glutei","Glutei",1],["add_mag","Grande adduttore",1],["polpacci","Polpacci",0.9],["lombari","Lombari",1],["addome","Addome",1]];
const K0=Object.fromEntries(MU.map(m=>[m[0],m[2]]));
const H=3600000;
const novelty=n=>n<=0?1.3:n===1?1.15:1;
/* novità che si rinnova: esercizio ripreso dopo 3 mesi ×1,15; dopo 9 mesi di nuovo ×1,3 e poi ×1,15 */
const NOV_PART=90,NOV_FULL=270;
function noveltyAt(e,key,logs,T,expCount){
  let last=null,lastNv=1;
  for(const l of logs){if(l.t>=T)break;if(!Array.isArray(l.ex))continue;const x=l.ex.find(y=>y.key===key);if(x){last=l.t;lastNv=x.nv||1;}}
  if(last===null)return e.nw?novelty(expCount||0):1;
  const gap=(T-last)/H/24;
  if(gap>=NOV_FULL)return 1.3;
  if(gap>=NOV_PART)return 1.15;
  if(lastNv>=1.3)return 1.15;
  return e.nw?novelty(expCount||0):1;
}
const RIRC=[1,0.9,0.7];
const effC=e=>e.rir===0||e.rir===1||e.rir===2?RIRC[e.rir]:e.fail===false?0.7:1;
/* ripetizioni per serie: a parità di cedimento, più ripetizioni = più fatica */
function repsLow(r){const t=String(r||"");if(/\d\s*(s|sec|min)\b/i.test(t))return -1;const m=t.match(/\d+/);return m?+m[0]:0;}
const repF=n=>!(n>0)||n>40?1:n<=6?0.9:n>=13?1.1:1;
function logLoad(entries,exp){
  const L={};
  for(const e of entries){
    if(!(e.sets>0))continue;
    const rl=repsLow(e.r),rf=n=>rl<0?1:repF(n||rl);
    const CS=Array.isArray(e.sd)&&e.sd.length===e.sets?e.sd.reduce((a,x)=>a+effC(x)*rf(parseInt(x.reps,10)||0),0):e.sets*effC(e)*rf(parseInt(e.reps,10)||0),N=e.nv!=null?e.nv:e.nw?novelty(exp[e.n]||0):1,M=e.m?1.15:1;
    for(const [k,q,a] of e.mu)L[k]=(L[k]||0)+CS*q*(a||1)*N*(q>=1?M:1);
  }
  for(const k in L)L[k]=Math.round(L[k]*100)/100;
  return L;
}
const need=(k,eff)=>k*Math.min(96,24*Math.min(1,eff)+6*eff);
/* ogni seduta ha il suo conteggio; vale quello che finisce più tardi (la fatica rimasta non si somma) */
function muscleState(key,logs,k,T,bf){
  let E=-Infinity,ref=null,last=null,soft=1,sE=0;const act=[];
  for(const l of logs){
    const ld=l.load&&l.load[key];
    if(!ld||l.t>T)continue;
    if(l.ct&&l.ct!=="hiit"){ /* cardio breve o LISS: stanca in proporzione al carico, non porta il muscolo a zero; sotto un quarto di serie non conta */
      if(ld>.25){const hp=need(k,ld),re=hp-(T-l.t)/H;if(re>0){soft=Math.min(soft,1-Math.min(1,ld)*re/hp);sE=Math.max(sE,re);}}
      continue;
    }
    const hp=need(k,ld)*(bf?bf(l,key):1),e=l.t+hp*H;
    last=l.t;act.push({hp,e});if(e>=E){E=e;ref={hp,ld};}
  }
  if(last===null)return{pct:Math.floor(soft*100),raw:sE?soft:null,left:sE,eff:0,need:0,last:null};
  const lh=Math.max(0,(E-T)/H),left=Math.max(lh,sE);
  let raw=lh>0?1-lh/Math.max(...act.filter(a=>a.e>T).map(a=>a.hp)):1+(T-E)/H/ref.hp;if(sE)raw=Math.min(raw,soft);
  return{pct:Math.min(100,Math.max(0,Math.floor(raw*100))),raw,left,eff:ref.ld,need:ref.hp,last};
}
const DOMS_PEN=[0,0,0,10,20,30],DOMS_CAP=[100,100,100,100,84,74];
const domsLv=d=>Math.max(1,Math.min(5,Math.round(+d)||1));
const withDoms=(pct,d)=>{d=domsLv(d);return Math.min(DOMS_CAP[d],Math.max(0,pct-DOMS_PEN[d]));};
/* k personale dai DOMS che durano oltre il previsto: un episodio = dall'ultima seduta in cui il muscolo era principale */
const KL={up:0.05,dn:0.02,max:0.3,minH:72,keep:10};
function domsEpisode(key,logs,k,T){
  let L=null;for(const l of logs){if(l.t>T)break;if(l.kind==="plan"&&Array.isArray(l.ex)&&l.ex.some(e=>(e.dm||[]).includes(key)))L=l;}
  if(!L)return null;
  const novel=L.ex.some(e=>(e.nv||1)>1&&(e.dm||[]).includes(key));
  const ok=!novel&&(T-L.t)/H>=KL.minH&&muscleState(key,logs,k,T).pct>=100;
  return{ep:L.id,ok,novel};
}
function klFold(rec){let a=(rec&&rec.base)||0;for(const e of (rec&&rec.eps)||[]){const v=Object.values(e.days||{});if(v.length)a=Math.min(KL.max,Math.max(0,a+Math.max(...v)));}return Math.round(a*100)/100;}
function klNote(rec,ep,dk,lv){rec=rec&&Array.isArray(rec.eps)?rec:{base:0,eps:[]};let e=rec.eps.find(x=>x.ep===ep);if(!e){e={ep,days:{}};rec.eps.push(e);while(rec.eps.length>KL.keep){const o=rec.eps.shift();rec.base=klFold({base:rec.base,eps:[o]});}}e.days[dk]=lv>=3?KL.up:-KL.dn;return rec;}
const color=p=>p>=100?"ok":p>=75?"mid":"low";
/* barra di recupero: stima della prestazione, veloce all'inizio e lenta alla fine (−1 ripetizione su ~10 a metà del tempo) */
const REC_K=3.2,recDisp=x=>x>=1?100:Math.max(0,Math.floor(100*(1-Math.exp(-REC_K*x))/(1-Math.exp(-REC_K))));
const recHue=p=>p>=100?125:p>=75?35+40*(p-75)/25:35*p/75;
function heavyLeg(l){if(l.kind==="hiit"&&(!l.ct||l.ct==="hiit"||l.hard))return true;const L=l.load||{};return(L.quad||0)+(L.femorali||0)+(L.glutei||0)+(L.add_mag||0)>=3;}
function lastOcc(hhmm,ref){
  const w=String(hhmm||"07:00").split(":").map(Number),d=new Date(ref);
  let t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),w[0]||0,w[1]||0).getTime();
  if(t>ref)t-=24*H;return t;
}
const WAKE0=16,WAKE1=24;
function wakePen(a){if(a<=WAKE0)return 0;const full=4+0.4*a;return a>=WAKE1?full:full*(a-WAKE0)/(WAKE1-WAKE0);}
/* fatica generale da allenamento: dose = carico di ogni muscolo × massa muscolare, si dimezza ogni 12 ore */
const SYS_W={dorsali:1,quad:1,glutei:1,femorali:1,centro:0.7,petto:0.7,add_mag:0.7,lombari:0.7},SYS_W0=0.35,SYS_K=1.7,SYS_HL=12,SYS_MAX=40,HIIT_D=15;
function sysDose(l){if(l.kind==="hiit")return!l.ct||l.ct==="hiit"?HIIT_D*(l.red?.75:1):l.hard?Math.min(HIIT_D,HIIT_D*.6*(+l.min||0)/20):HIIT_D*.25*(+l.min||0)/45;const L=l.load||{};let d=0;for(const k in L)d+=(+L[k]||0)*(SYS_W[k]??SYS_W0);return d;}
function sysEta(c,logs,T){
  const s0=systemic(c,logs,T);if(s0.score>=85||!s0.parts.some(p=>/allenament/.test(p[0])))return null;
  for(let h=0.25;h<=30;h+=0.25)if(systemic(c,logs,T+h*H).score>=85)return h;
  return null;
}
/* quota nervosa dei multiarticolari pesanti: 15% della loro dose, si dimezza ogni 24 ore */
const NX_F=0.15,NX_HL=24;
function trainFat(logs,T){let p=0,n=0;for(const l of logs){if(!(l.t<=T)||T-l.t>96*H)continue;const dt=(T-l.t)/H,v=SYS_K*(sysDose(l)*Math.pow(0.5,dt/SYS_HL)+(+l.nx||0)*Math.pow(0.5,dt/NX_HL));if(v>=0.5){p+=v;n++;}}return{p:Math.min(SYS_MAX,p),n};}
function systemic(c,logs,T){
  const wt=c.wakeT&&c.wakeT<=T?c.wakeT:lastOcc(c.wake,T);
  const awake=Math.max(0,(T-wt)/H);
  const parts=[];let s=100;
  const sl=(+c.sleep||0)+(+c.nap||0)/60,p1=sl<=6?4+0.4*awake:0,p2=wakePen(awake);
  if(p1||p2){const p=Math.max(p1,p2);s-=p;parts.push([p1>=p2?"6 ore di sonno o meno":`sveglio da ${Math.floor(awake)} h`,p]);}
  if(sl<=6&&c.prev!=null&&c.prev<=6){s-=4;parts.push(["poco sonno anche il giorno prima",4]);}
  const sp=[0,0,3,6][Math.max(1,Math.min(3,+c.stress||1))];if(sp){s-=sp;parts.push(["stress",sp]);}
  {const tf=trainFat(logs,T),p=Math.round(tf.p);if(p>=1){s-=p;parts.push([tf.n>1?"fatica degli ultimi allenamenti":"fatica dell'ultimo allenamento",p]);}}
  return{score:Math.round(Math.min(100,s)),awake,parts};
}
function primaries(s){const o=new Set();for(const e of s.ex)for(const m of e.mu)if(m[1]>=1)o.add(m[0]);return[...o];}
/*END MODEL*/
