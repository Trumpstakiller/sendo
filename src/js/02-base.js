
const P=(n,sets,mu,o={})=>({n,sets,m:o.m?1:0,nw:o.nw?1:0,mu});
const DEF_PLAN={v:1,name:"La mia scheda",cyc:7,sessions:[]},MY_REPS={};
const LBL=Object.fromEntries(MU.map(m=>[m[0],m[1]]));
/* APP: c'è solo nella versione installabile (la inserisce lo script di costruzione): {v:versione, ch:"app"|"prova"} */
const APP=window.SENDO_APP||null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SKINS=["arcade","lilla"];
function syncMotion(){const b=$("#motion");if(!b)return;const on=!("still" in document.documentElement.dataset);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Sì":"No";}
const localSkin=()=>{try{return localStorage.getItem("kaifuku.skin")||"arcade"}catch(e){return"arcade"}};
function applySkin(t){t=SKINS.includes(t)?t:"arcade";const r=document.documentElement;if(t==="arcade")delete r.dataset.skin;else r.dataset.skin=t;try{localStorage.setItem("kaifuku.skin",t)}catch(e){}{const m=APP&&document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="lilla"?"#f6f2fc":"#1538d6";}$$('[data-a="skin"]').forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===t?"true":"false"));}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const exKey=n=>String(n).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"x";
const nf=(v,d=2)=>Number(v).toFixed(d).replace(".",",");
const fmtT=t=>new Date(t).toLocaleString("it-IT",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const fmtH=h=>h<1?"meno di un'ora":h<48?`mancano ${Math.round(h)} h`:`mancano ${Math.floor(h/24)} g ${Math.round(h%24)} h`;
const pad=n=>String(n).padStart(2,"0");
const dtLocal=t=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const parseDT=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(v||"");return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime():null};
const sleepFrom=(b,w)=>{const m=/^(\d\d):(\d\d)/,x=m.exec(b||""),y=m.exec(w||"");if(!x||!y)return null;const d=((+y[1]*60+ +y[2])-(+x[1]*60+ +x[2])+1440)%1440;return d?d/60:null;};
const totSets=s=>s.ex.reduce((a,e)=>a+(e.sets||0),0);
let kMigPending=false;
const newState=()=>({kMig:2,k:{...K0},exp:{},last:{},check:{t:0,sleep:7,wake:"07:00",bed:"",auto:false,stress:1,nap:0,doms:{},score:null}});
function pgFix(p){p=p||{};const n=(v,m)=>Math.max(0,Math.min(m,Math.round(+v)||0)),l=p.look||{};
  if(+p.rv!==2)p={...p,s:1};
  return{rv:2,s:Math.max(1,n(p.s,PG_ST.length)),...(p.ob&&Array.isArray(p.ob.k)?{ob:{n:n(p.ob.n,6),k:p.ob.k.map(String).slice(0,12)}}:{}),look:{b:n(l.b,1),sk:n(l.sk,4),h:n(l.h,4),hc:n(l.hc,6),cl:n(l.cl,4)},rn:n(p.rn,9999),tg:(Array.isArray(p.tg)?p.tg:[]).filter(x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite)&&x[1]>0&&x[2]>0).slice(-40),cg:(Array.isArray(p.cg)?p.cg:[]).filter(x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[1]>0&&x[2]>0).slice(-40),...(PG_BK[p.bk]?{bk:p.bk}:{}),...(Array.isArray(p.sty)?{sty:[...new Set(p.sty)].filter(k=>["primate","canino","felino"].includes(k))}:{}),...(p.ar&&typeof p.ar==="object"?{ar:{...(p.ar.o&&typeof p.ar.o==="object"?{o:{s:String(p.ar.o.s||""),d:String(p.ar.o.d||""),t:p.ar.o.t===0?0:1}}:{}),s:n(p.ar.s,99),g:n(p.ar.g,99),b:n(p.ar.b,10),n:n(p.ar.n,1e6),w:n(p.ar.w,1e6),...(p.ar.tf?{tf:{d:String(p.ar.tf.d||"")}}:{}),...(p.ar.tn?{tn:{n:n(p.ar.tn.n,1e6),w:n(p.ar.tn.w,1e6),s:n(p.ar.tn.s,1e6)}}:{})}}:{}),...(+p.dt>0?{dt:+p.dt}:{}),...(p.mz&&+p.mz.t>0?{mz:{t:+p.mz.t,v:Object.fromEntries(Object.entries(p.mz.v&&typeof p.mz.v==="object"?p.mz.v:{}).filter(([k,v])=>["schiena","petto","spalle","braccia","cosce","polpacci","addome"].includes(k)&&+v>0&&+v<=100).map(([k,v])=>[k,+v]))}}:{}),ph:(Array.isArray(p.ph)?p.ph:[]).filter(x=>Array.isArray(x)&&x.length===4&&Number.isFinite(x[0])&&x[1]>0&&Array.isArray(x[2])&&x[3]>=0).map(x=>[x[0],+x[1],x[2].map(String).slice(0,30),+x[3]]).slice(-40),cc:(Array.isArray(p.cc)?p.cc:[]).map(Number).filter(t=>t>0).slice(-400),cy:(Array.isArray(p.cy)?p.cy:[]).map(Number).filter(t=>t>0).slice(-400),...(p.sz&&typeof p.sz==="object"?{sz:Object.fromEntries(["schiena","petto","spalle","braccia","cosce","polpacci","addome"].filter(k=>p.sz[k]).map(k=>[k,Math.max(1,n(p.sz[k],4))]))}:{})};}
const fixState=s=>{const n=newState();s=s||{};const o={k:{...n.k,...(s.k||{})},exp:{...(s.exp||{})},last:{...(s.last||{})},check:{...n.check,...(s.check||{}),doms:{...((s.check&&s.check.doms)||{})}},...(s.theme==="arcade"||s.theme==="lilla"?{theme:s.theme}:{}),...(s.live&&typeof s.live==="object"?{live:s.live}:{}),...(Array.isArray(s.checks)?{checks:s.checks.slice(-600)}:{}),...(Array.isArray(s.medals)?{medals:s.medals}:{}),...(typeof s.lv==="number"?{lv:s.lv}:{}),...(s.repsDone?{repsDone:true}:{}),...(s.pg&&typeof s.pg==="object"?{pg:pgFix(s.pg)}:{}),...(s.kl&&typeof s.kl==="object"?{kl:s.kl}:{}),...(s.km&&typeof s.km==="object"?{km:s.km}:{}),...(s.dh&&typeof s.dh==="object"?{dh:s.dh}:{}),...(s.car&&typeof s.car==="object"?{car:carFix(s.car)}:{}),...(s.ckOld&&typeof s.ckOld==="object"?{ckOld:{...Object.fromEntries(["n","s","ra","ro","w"].map(k=>[k,Math.max(0,Math.round(+s.ckOld[k])||0)])),...(s.ckOld.rc&&/^\d{4}-\d\d-\d\d$/.test(s.ckOld.rc.d)&&Number.isFinite(+s.ckOld.rc.v)?{rc:{d:s.ckOld.rc.d,v:Math.max(1,Math.min(100,+s.ckOld.rc.v)),nb:Math.min(3,Math.max(0,+s.ckOld.rc.nb||0)),hs:Math.max(0,+s.ckOld.rc.hs||0)}}:{})}}:{}),...(Array.isArray(s.anaOk)?{anaOk:s.anaOk.slice(-300)}:{}),...(s.restS?{restS:Math.max(30,Math.min(300,parseInt(s.restS,10)||120))}:{}),kMig:2};if(s.kMig!==2){o.k={...K0};delete o.kl;delete o.km;kMigPending=true;}return o;};

