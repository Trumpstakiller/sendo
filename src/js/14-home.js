/* ---------- Home viva: punteggio che sale, tabellone, ROUND ---------- */
const doneTxt=()=>{const n=doneCount();return n===1?"1 serie fatta":n+" serie fatte";};
const calm=()=>"still" in document.documentElement.dataset||matchMedia("(prefers-reduced-motion:reduce)").matches;
function reGo(el,c){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);}
let scNow=null,scTo=null,scRaf=0,scHush=false,xpSeen=null;
const bootOn=()=>{const b=$("#boot");return!!b&&!b.hidden;};
function scoreTo(v){
  const el=$("#score"),put=n=>{scNow=n;el.textContent=n;};
  if(bootOn()){el.textContent=v;scTo=v;return;}
  if(scNow!==null&&v===scTo)return;
  const first=scNow===null,from=first?0:scNow,old=scTo;scTo=v;cancelAnimationFrame(scRaf);
  if(calm()||document.hidden||(scHush&&!first)){scHush=false;put(v);return;}
  scHush=false;
  if(first){reGo($("#verdict"),"slam");reGo($("#hero"),"hit");setTimeout(()=>{$("#verdict").classList.remove("slam");$("#hero").classList.remove("hit");},1500);}
  else{const d=$("#sc-d"),k=v-old;d.textContent=(k>0?"+":"−")+Math.abs(k);d.classList.toggle("dn",k<0);reGo(d,"go");}
  const t0=performance.now(),D=first?720:Math.min(600,220+Math.abs(v-from)*25);
  const step=t=>{const q=Math.min(1,Math.max(0,(t-t0)/D));put(Math.round(from+(v-from)*(1-Math.pow(1-q,3))));if(q<1)scRaf=requestAnimationFrame(step);else reGo(el,"hit");};
  put(from);scRaf=requestAnimationFrame(step);
}
function tickItems(o){
  const{T,R,X,lsd,trT,hiT,dkT}=o,a=[],ck=(st.checks||[]).find(c=>c.d===dkT);
  if(!plan.sessions.length)return a;
  if(pgPend()&&!lsd)a.push("Il tuo lottatore può evolversi");
  if(lsd)a.push(`Seduta in corso: ${doneTxt()}`);
  else if(trT.length)a.push(`Round di oggi chiuso: +${trT.reduce((s,l)=>s+(X.per[l.id]||0),0)} XP`);
  else if(R.pick>=0)a.push(`In palio: fino a ${totSets(R.S[R.pick])*XP.set[0]+XP.pick} XP + record`);
  else if(ck&&ck.rest&&!hiT)a.push(`Se oggi riposi: +${XP.restAdv} XP`);
  if(!ck)a.push(`Controllo di oggi: +${XP.check} XP`);
  a.push(`Livello ${X.lv.L+1} tra ${X.lv.need-X.lv.into} XP`);
  const nm=medalNext();if(nm)a.push(`${nm.n}: ${nf(Math.min(nm.val,nm.t),0)} su ${nm.t}`);
  if(R.cur)a.push(`Ciclo: giorno ${dDiff(R.cur.s,T)+1} di ${R.C}, sedute ${R.done.filter(Boolean).length} su ${R.n}`);
  const n30=recordBook(logs).events.filter(e=>T-e.t<30*24*H).length;if(n30)a.push(`Record in 30 giorni: ${n30}`);
  return a;
}
let tkA=[],tkN=0,tkF=null;
function tickSet(a){const cur=tkA[tkN%(tkA.length||1)];tkA=a;const el=$("#tick");if(!a.length){el.innerHTML="";return;}
  const i=a[0]===tkF?a.indexOf(cur):-1;tkF=a[0];tkN=i>=0?i:0;if(i<0||!el.firstChild)el.innerHTML=`<div class="tkw"><span>${esc(a[tkN])}</span></div>`;}
setInterval(()=>{if(view!=="oggi"||document.hidden||tkA.length<2||calm()||bootOn())return;const o=tkA[tkN%tkA.length];tkN=(tkN+1)%tkA.length;$("#tick").innerHTML=`<div class="tkw"><span class="o">${esc(o)}</span><span class="n">${esc(tkA[tkN])}</span></div>`;},3600);
