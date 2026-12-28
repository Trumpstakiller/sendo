const DOMS_TXT=["","Livello 1: niente.","Livello 2: lo senti solo se premi o allunghi il muscolo.","Livello 3: lo senti nei movimenti normali.","Livello 4: ti limita nei movimenti.","Livello 5: forte anche da fermo."];
/* stress della settimana: media dei controlli salvati negli ultimi 7 giorni (almeno 3), +10% di ore per ogni punto sopra 1 */
function stressWeek(T){const days=new Set();for(let i=0;i<7;i++)days.add(dayKey(T-i*24*H));const v=(st.checks||[]).filter(c=>days.has(c.d)&&typeof c.stress==="number").map(c=>c.stress);if(v.length<3)return{avg:null,f:1};const avg=v.reduce((a,b)=>a+b,0)/v.length;return{avg,f:Math.round(Math.min(1.2,1+0.1*Math.max(0,avg-1))*100)/100};}
function renderSf(T){const w=stressWeek(T),el=$("#mu-sf");if(!el)return;el.hidden=!(w.f>1);if(w.f>1)el.textContent=`Settimana stressante (media ${nf(w.avg,1)} su 3): recupero dei muscoli più lento del ${Math.round((w.f-1)*100)}%.`;}
const kNow=(m,T)=>(st.k[m]??K0[m])*stressWeek(T).f;
const alP=n=>(n===8||n===11||(n>=80&&n<90)?"all'":"al ")+n+"%"; /* al 52%, all'84% */
function allMus(T){const M={},sf=stressWeek(T).f;for(const [k] of MU){const s=muscleState(k,logs,(st.k[k]??K0[k])*sf,T),d=domsLv(chk.doms&&chk.doms[k]);M[k]={...s,base:s.pct,pct:withDoms(s.pct,d),doms:d,disp:withDoms(recDisp(s.raw==null?1:s.raw),d)};}return M;}
function sessStatus(s,M){
  const pr=primaries(s);let worst=null;
  for(const k of pr){const m=M[k];if(!worst||m.pct<worst.pct)worst={k,...m};}
  const sec=[...new Set(s.ex.flatMap(e=>e.mu.filter(x=>x[1]<1).map(x=>x[0])))].filter(k=>!pr.includes(k)&&M[k].pct<75);
  return{c:worst?color(worst.pct):"ok",worst,sec};
}
function prevSleep(T){const y=dayKey(T-24*H),c=(st.checks||[]).find(x=>x.d===y);return c&&typeof c.sleep==="number"?c.sleep:null;}
function recommend(T){
  chk.prev=prevSleep(T);
  const S=plan.sessions,n=S.length,sys=systemic(chk,logs,T),M=allMus(T),C=cycOf(plan);
  if(!n)return{sys,M,S,n,nx:0,stt:[],pick:-1,C,done:[],ago:[],title:"Nessuna seduta",lines:["Crea la tua scheda nella sezione Scheda."]};
  const lastP=[...logs].reverse().find(l=>l.kind==="plan"&&l.t<=T);
  let nx=0;if(lastP){const i=S.findIndex(s=>s.id===lastP.sid);nx=i<0?0:(i+1)%n;}
  /* ogni seduta una volta per ciclo. Il ciclo parte con la seduta 1 e dura esattamente C giorni:
     dentro il ciclo, chi è già stata fatta aspetta il prossimo; senza un ciclo in corso si riparte dalla seduta 1 */
  const cur=cycNow(T),toEnd=cur?dDiff(T,cur.e):0;
  const lastT={};for(const l of logs)if(l.kind==="plan"&&l.t<=T)lastT[l.sid]=l.t;
  const ago=S.map(s=>lastT[s.id]!=null?dDiff(lastT[s.id],T):null),done=S.map(s=>!!cur&&lastT[s.id]!=null&&lastT[s.id]>=cur.s);
  const stt=S.map(s=>sessStatus(s,M));
  if(!cur)nx=0;
  const rot=[...Array(n)].map((_,i)=>(nx+i)%n),free=cur?rot.filter(j=>!done[j]):[0],back=rot.filter(j=>done[j]);
  const order=cur?[...free,...back]:rot;nx=free.length?free[0]:back[0];
  let pick=free.find(j=>stt[j].c==="ok");if(pick===undefined)pick=free.find(j=>stt[j].c==="mid");if(pick===undefined)pick=-1;
  const nm=j=>S[j].name,low=k=>LBL[k].toLowerCase();
  const why=w=>w.left>0?fmtH(w.left):"ancora indolenzito";
  const lines=[];let title;
  if(!free.length){pick=-1;title="Oggi riposo";nx=0;lines.push(`Hai fatto tutte le sedute del ciclo, che finisce ${toEnd<=1?"oggi":dayTxt(addD(cur.e,-1))}. Il prossimo parte ${inDays(toEnd)} con ${S[0].name}: fino ad allora riposo${hasCard(plan)?" o cardio":""}.${(c=>c>0?` Per chiuderlo al 100% ${c===1?"manca 1":`mancano ${c}`} cardio.`:"")(hasCard(plan)?(q=>q.of-q.in)(cardCyc(logs,T)):0)}`);}
  else if(sys.score<75){
    const ok=free.filter(j=>stt[j].c!=="low").sort((a,b)=>totSets(S[a])-totSets(S[b]));
    if(ok.length){pick=ok[0];title=nm(pick);lines.push("La prontezza generale è sotto 75: fai la seduta più corta tra quelle pronte, oppure riposa.");}
    else{pick=-1;title="Oggi riposo";lines.push("Prontezza sotto 75 e nessuna seduta con i muscoli pronti. Al massimo una camminata.");}
  }else if(pick<0){title="Oggi riposo";const w=stt[nx].worst;lines.push(`Nessuna seduta ha i muscoli principali pronti. La prossima in coda aspetta ${w?low(w.k)+": "+why(w):"il recupero"}.`);}
  else{
    title=nm(pick);
    if(pick!==nx){const w=stt[nx].worst;lines.push(`${S[nx].name} può aspettare: ${low(w.k)} al ${w.disp}%, ${why(w)}. Anticipa questa.`);}
    else if(stt[pick].c==="ok")lines.push("Tocca a lei nella coda e i muscoli principali sono pronti.");
    else lines.push(`Tocca a lei, ma ${low(stt[pick].worst.k)} non è del tutto recuperato (${stt[pick].worst.disp}%).`);
    if(sys.score<85)lines.push("Prontezza tra 75 e 84: stessa seduta, una serie in meno per esercizio, stesso carico.");
  }
  if(!cur&&free.length)lines.push(`${cycList(T).length?"Il ciclo precedente è finito":"Nessun ciclo in corso"}: il prossimo, di ${C} giorni, parte con ${S[0].name}.`);
  if(pick>=0&&stt[pick].sec.length)lines.push(`Occhio a ${stt[pick].sec.map(low).join(", ")}: lavorano da secondari e sono ancora affaticati.`);
  const lh=[...logs].reverse().find(l=>cardTough(l)&&l.t<=T);
  if(pick>=0&&lh&&T-lh.t<3*H)lines.push(`Hai fatto ${isH(lh)?"l'HIIT":"cardio intenso"} da meno di 3 ore: aspetta ancora ${Math.ceil((3*H-(T-lh.t))/60000)} minuti prima dei pesi, soprattutto se sono gambe.`);
  return{sys,M,S,n,nx,stt,pick,title,lines,order,C,done,ago,cur,toEnd};
}
function hiitLoad(){const L={};for(const [k,v] of ((plan.hiit&&plan.hiit.mu)||HIIT_NEW().mu))L[k]=Math.round(((L[k]||0)+(Number(v)||0))*100)/100;return L;}
const cardLine=T=>{const c=cardCyc(logs,T);return`Cardio ${c.cur?"in questo ciclo":`negli ultimi ${cycOf(plan)} giorni`}: ${c.in} su ${c.of}.${!c.cur&&plan.sessions.length&&c.in?" Per il premio si conta dal prossimo ciclo.":""}`;};
function hiitCheck(T,R){
  R=R||recommend(T);
  const M=R.M,sys=R.sys,hl=hiitLoad(),keys=Object.keys(hl).filter(k=>hl[k]>0&&M[k]);
  const low=k=>LBL[k].toLowerCase(),lines=[];let lv=0,worst=null;
  for(const k of keys){const m=M[k];if(!worst||m.pct<worst.pct)worst={k,...m};}
  if(worst&&worst.pct<75){lv=2;lines.push(`${LBL[worst.k]} ${alP(worst.disp)}, ${worst.left>0?fmtH(worst.left):"ancora indolenziti"}: farlo adesso abbassa la qualità delle ripetute e allunga il recupero delle gambe.`);}
  else if(worst&&worst.pct<100){lv=1;lines.push(`${LBL[worst.k]} ${alP(worst.disp)}: si può fare, ma in versione ridotta.`);}
  if(sys.score<75){lv=2;lines.push(`Prontezza generale ${sys.score}: sotto 75 niente cardio intenso.`);}
  else if(sys.score<85){lv=Math.max(lv,1);lines.push(`Prontezza generale ${sys.score}: versione ridotta.`);}
  const lw=[...logs].reverse().find(l=>l.kind==="plan"&&l.t<=T),wait=lw?3*H-(T-lw.t):0;
  if(wait>0&&lv<2){lv=3;lines.push(`Hai finito i pesi da poco: aspetta ancora ${Math.ceil(wait/60000)} minuti, così tra pesi e cardio intenso passano almeno 3 ore.`);}
  if(lv===0)lines.push("Gambe pronte e prontezza alta: via libera.");
  if(lv===0||lv===3)lines.push("Protocollo pieno: 4 ripetute da 4 minuti, oppure 3 blocchi da 8 minuti di 15/15.");
  if(lv===1)lines.push("Versione ridotta: 3 ripetute da 4 minuti, oppure 2 blocchi da 8 minuti di 15/15.");
  if(lv!==2&&R.n){
    const sim=[...logs,{t:T,kind:"hiit",load:hl}];
    const legs=R.order.find(j=>primaries(R.S[j]).some(k=>keys.includes(k)));
    if(legs!==undefined){
      const h=Math.max(0,...primaries(R.S[legs]).map(k=>muscleState(k,sim,kNow(k,T),T).left));
      lines.push(`Se lo fai adesso, ${R.S[legs].name} torna pronta tra circa ${Math.round(h)} ore${legs===R.nx?": è la prossima in coda, quindi niente gambe domani":""}.`);
    }
  }
  if(new Date(T).getHours()>=20&&lv!==2)lines.push("È sera: se finisci a meno di un'ora da quando vai a dormire, rimanda, perché l'HIIT a ridosso del sonno può disturbarlo.");
  if(lv===2)lines.push("Un LISS o un cardio breve a ritmo facile invece va bene: affatica meno le gambe e non toglie Recupero.");
  lines.push(cardLine(T));
  const V=[["Pronto","ok"],["Versione ridotta","mid"],["Non oggi","low"],["Aspetta","mid"]][lv];
  return{lv,label:V[0],c:V[1],lines};
}

const shortH=h=>h<1?"<1 h":h<48?`${Math.round(h)} h`:`${Math.floor(h/24)} g ${Math.round(h%24)} h`;
let chkOpen=null,qOpen=false,muOpen=false,hiitOpen=false;
function renderOggi(){
  const T=Date.now(),R=recommend(T),sys=R.sys;lastPick=R.pick>=0?R.S[R.pick].id:null;
  scoreTo(sys.score);
  const v=sys.score>=85?["Pronto","ok"]:sys.score>=75?["Una serie in meno","mid"]:["Giornata leggera","low"];
  const lf=$("#life");lf.style.width=Math.max(2,Math.min(100,sys.score))+"%";lf.className=v[1];
  const ve=$("#verdict");ve.textContent=v[0];ve.className="verdict "+v[1]+(ve.classList.contains("slam")?" slam":"");
  {const lb=lf.parentElement;lb.style.setProperty("--w",Math.min(96,sys.score));lb.classList.toggle("ch",sys.score<100);}
  /* cosa c'è da fare adesso: è l'unica cosa che lampeggia */
  const lsd=liveHas()&&plan.sessions.find(x=>x.id===lg.sel),dkT=dayKey(T),trT=logs.filter(l=>l.kind==="plan"&&dayKey(l.t)===dkT),hiT=logs.some(l=>l.kind==="hiit"&&dayKey(l.t)===dkT);
  const goOn=R.pick>=0&&!trT.length&&!lsd,litOn=goOn&&sys.score>=75;
  const eta=sysEta(chk,logs,T);
  $("#parts").innerHTML=(sys.parts.length?sys.parts.map(p=>`<span>${(p[1]<0?"+":"−")+nf(Math.abs(p[1]),Number.isInteger(p[1])?0:1)} ${esc(p[0])}</span>`).join(""):"<span>Nessuna penalità</span>")+(eta!==null?`<span class="eta">piena forma tra ${shortH(eta)}</span>`:"");
  const HC=hasHiit(plan)?hiitCheck(T,R):null;
  if(HC&&R.pick<0&&HC.lv===0)R.lines.push("Le gambe però sono pronte: può essere la giornata giusta per l'HIIT.");
  $("#rec-t").textContent=R.title;
  $("#rec-d").innerHTML=R.lines.map(l=>`<p>${esc(l)}</p>`).join("");
  const hv=$("#hiit-v"),hd=$("#hiit-d");hv.hidden=!hasCard(plan);
  if(HC){hv.textContent="Cardio: "+["HIIT sì","HIIT ridotto","solo facile","tra poco"][HC.lv];hv.className="hbox "+HC.c+(HC.lv===0&&R.pick<0&&!trT.length&&!hiT&&!lsd?" now":"");hv.setAttribute("aria-expanded",String(hiitOpen));
    hd.hidden=!hiitOpen;hd.innerHTML=`<p><b>HIIT: ${esc(HC.label.toLowerCase())}</b></p>`+HC.lines.map(l=>`<p>${esc(l)}</p>`).join("");}
  else if(hasCard(plan)){const c=cardCyc(logs,T);hv.textContent=`Cardio: ${c.in} su ${c.of}`;hv.className="hbox ok";hv.setAttribute("aria-expanded",String(hiitOpen));hd.hidden=!hiitOpen;hd.innerHTML=`<p>${esc(cardLine(T))}</p><p>LISS o cardio breve a ritmo facile vanno bene anche nei giorni di riposo. Nei giorni di gambe, meglio dopo i pesi.</p>`;}
  else hd.hidden=true;
  const word={ok:"pronta",mid:"quasi",low:"ferma"},rank={ok:0,mid:1,low:2};
  const sc=sys.score>=85?"ok":sys.score>=75?"mid":"low";
  const dc=s=>rank[sc]>rank[s.c]?sc:s.c;
  const sysTxt=sc==="mid"?`prontezza ${sys.score}: una serie in meno`:`prontezza ${sys.score}: giornata leggera`;
  const qd=s=>{const w=s.worst;if(!w)return"nessun muscolo principale";const mt=s.c==="ok"?"muscoli principali pronti":`${LBL[w.k]} al ${w.disp}%${w.left>0?" · "+fmtH(w.left):""}`;return rank[sc]>rank[s.c]?`${mt} · ${sysTxt}`:mt;};
  const tag=j=>R.done[j]?"":j===R.pick&&j===R.nx?"prossima":j===R.pick?"consigliata":j===R.nx?"in coda":"";
  const show=new Set([R.nx,R.pick].filter(j=>j>=0)),nHid=R.stt.length-show.size;
  $("#queue").innerHTML=(R.order||[]).map(j=>{if(R.done[j])return`<li class="q done${show.has(j)?"":" hid"}"><i></i><span><b>${esc(R.S[j].name)}</b><small>fatta ${agoDays(R.ago[j])} · di nuovo nel prossimo ciclo, ${inDays(R.toEnd)}</small></span><span class="w">fatta</span></li>`;
    const s=R.stt[j],t=tag(j);const c=dc(s);const go=goOn&&j===R.pick;return`<li class="q ${c}${j===R.pick?" nx":""}${go?" go":""}${go&&litOn?" lit":""}${show.has(j)?"":" hid"}"><i></i><span><b>${esc(R.S[j].name)}${t&&!go?`<em>${t}</em>`:""}</b><small>${esc(qd(s))}</small></span>${go?`<button class="stb" data-a="go-start" data-id="${esc(R.S[j].id)}" aria-label="Inizia la seduta ${esc(R.S[j].name)}"><span class="a">START</span><span class="l">Inizia</span></button>`:`<span class="w">${word[c]}</span>`}</li>`}).join("");
  const qm=$("#q-more");qm.hidden=nHid<=0;$("#queue").classList.toggle("all",qOpen);qm.setAttribute("aria-expanded",String(qOpen));
  qm.textContent=qOpen?"Nascondi le altre sedute":`Mostra le altre ${nHid===1?"seduta":nHid+" sedute"}`;
  $("#sleep").textContent=String(+(+chk.sleep).toFixed(2)).replace(".",",");
  $("#nap").textContent=`${+chk.nap||0} min`;
  const wk=$("#wake");if(document.activeElement!==wk)wk.value=chk.wake;
  const bd=$("#bed");if(document.activeElement!==bd)bd.value=chk.bed||"";
  const sh=sleepFrom(chk.bed,chk.wake);
  $("#calc-r").textContent=sh===null?"Metti l'ora di letto: le calcolo da solo.":chk.auto?`${Math.floor(sh)} h ${pad(Math.round((sh%1)*60))} min, dagli orari.`:"Cambiate a mano: tocca un orario per ricalcolarle.";
  $("#stress").innerHTML=[[1,"Normale"],[2,"Stressato"],[3,"Al limite"]].map(([n,t])=>`<button data-a="stress" data-v="${n}" aria-pressed="${chk.stress===n}">${t}</button>`).join("");
  const fresh=st.check.t&&T-st.check.t<12*H;
  const aw=Math.floor(sys.awake);
  const dPend=renderChkDoms(T);
  $("#chk-sum").textContent=(dPend?"DOMS da segnare · ":"")+(fresh?`Salvato alle ${new Date(st.check.t).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}`:st.check.t?"Da aggiornare":"Da compilare")+(aw>=WAKE0?` · sveglio da ${aw} h`:"");
  $("#check").classList.toggle("due",!fresh);
  if(chkOpen===null)chkOpen=!fresh;
  const ck=$("#check");if(ck.open!==chkOpen)ck.open=chkOpen;
  const rows=MU.map(m=>({k:m[0],l:m[1],...R.M[m[0]]})).sort((a,b)=>a.pct-b.pct||a.l.localeCompare(b.l));
  const nFull=rows.filter(r=>r.pct>=100).length;
  $("#mus").classList.toggle("all",muOpen);
  $("#mu-all").hidden=nFull<rows.length;
  const mm=$("#mu-more");mm.hidden=nFull===0;mm.setAttribute("aria-expanded",String(muOpen));
  mm.textContent=muOpen?"Nascondi i muscoli al 100%":nFull===rows.length?"Mostra tutti i muscoli":`Mostra ${nFull===1?"il muscolo":"i "+nFull+" muscoli"} al 100%`;
  renderSf(T);
  $("#mus").innerHTML=rows.map(r=>`<details class="mu${r.pct>=100?" full":""}" data-k="${r.k}"${openMu.has(r.k)?" open":""}><summary><span class="mn"><span class="mnl">${esc(r.l)}</span>${r.doms>1?`<small>DOMS ${r.doms}</small>`:""}</span><span class="bar rb"><i style="width:${Math.max(3,r.disp)}%;--c:hsl(${Math.round(recHue(r.pct))} 78% 46%)"></i><span class="bt">${r.disp}%${r.left>0?` · ${shortH(r.left)}`:""}</span></span></summary><div class="doms" role="group" aria-label="Indolenzimento ${esc(r.l)}"><span>DOMS</span>${[1,2,3,4,5].map(n=>`<button data-a="doms" data-k="${r.k}" data-v="${n}" aria-pressed="${r.doms===n}">${n}</button>`).join("")}</div><p class="dl">${DOMS_TXT[r.doms]}${r.doms>=4?" Allenarlo non fa danni, ma oggi renderesti meno.":""}</p></details>`).join("");
  const ws=$$("#mus .mnl").map(e=>e.scrollWidth).filter(w=>w>0);
  if(ws.length)$("#mus").style.setProperty("--mn",Math.ceil(Math.max(...ws))+2+"px");
  const ls=lsd;
  $("#noplan").hidden=plan.sessions.length>0;
  $("#live-o").innerHTML=ls?`<div class="liveo run"><span>Seduta in corso: ${esc(ls.name)} · ${doneTxt()}</span><button class="btn sm" data-a="go-live">Riprendi</button></div>`:"";
  {const X=xpCalc();$("#lv").textContent="LV "+X.lv.L;$("#xpb-i").style.width=Math.max(1,X.lv.into/X.lv.need*100)+"%";$("#xp-t").textContent=`${X.lv.into} / ${X.lv.need} XP`;
    $("#lv").classList.toggle("near",X.lv.need-X.lv.into<=X.lv.need*.12);
    if(xpSeen!==null&&X.total>xpSeen)reGo($("#xp-t"),"pop");xpSeen=X.total;
    tickSet(tickItems({T,R,X,lsd,trT,hiT,dkT}));}
  if(animBars){animBars=false;refillBars();if(gameReady&&$("#ko").hidden)gameSync();}
  if(checkFull&&store.mode!=="wait"){checkFull=false;const fl=fullCheck(R.M);if(fl.length)showFull(fl);}
}

