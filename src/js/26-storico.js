function renderHist(){
  {const pers=MU.filter(m=>klFold(st.kl&&st.kl[m[0]])||(st.km&&st.km[m[0]])).map(m=>`${m[1].toLowerCase()} ${nf(st.k[m[0]]??m[2])}`);
   $("#k-sum").innerHTML=pers.length?`<b>${pers.length} ${pers.length===1?"muscolo personalizzato":"muscoli personalizzati"}</b>: ${esc(pers.slice(0,3).join(" · "))}${pers.length>3?` e altri ${pers.length-3}`:""}. Gli altri seguono gli studi.`:"Tutti i muscoli seguono i valori degli studi.";}
  $("#k-list").innerHTML=MU.map(m=>{const key=m[0],k=st.k[key]??m[2],a=klFold(st.kl&&st.kl[key]),man=(st.km&&st.km[key])||0;
    const sub=[a?`DOMS +${nf(a)}`:"",man?`a mano ${man>0?"+":"−"}${nf(Math.abs(man),1)}`:""].filter(Boolean).join(" · ")||`studi ${nf(K0[key]??1)}`;
    return`<div class="kr"><span>${m[1]}<small>${sub}</small></span><b>${nf(k)}</b><button class="btn sm" data-a="k-man" data-k="${key}" data-v="-1" aria-label="${m[1]}: recupero più rapido">−</button><button class="btn sm" data-a="k-man" data-k="${key}" data-v="1" aria-label="${m[1]}: recupero più lento">+</button></div>`}).join("");
  renderWeek();
}
/* sedute registrate: una settimana alla volta, da lunedì a domenica */
let wkOff=0;const wkOpen=new Set();
const WD=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],MO=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];
function wkStart(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d;}
const hhmm=t=>{const d=new Date(t);return pad(d.getHours())+":"+pad(d.getMinutes());};
function setsTxt(e){return exSets(e).filter(x=>(parseInt(x.reps,10)||0)>0).map(x=>num(x.kg)>0?`${fk(num(x.kg))}×${parseInt(x.reps,10)}`:`${parseInt(x.reps,10)} rip.`).join(", ");}
function wkCanPrev(){const now=Date.now(),ws=wkStart(now);ws.setDate(ws.getDate()+7*wkOff);return ws.getTime()>Math.min(wkStart(logs.length?logs[0].t:now).getTime(),wkStart(now).getTime());}
function wkMove(d){if(d<0&&!wkCanPrev())return;wkOff+=d;renderWeek();}
function renderWeek(){
  const el=$("#wk");if(!el)return;
  el.querySelectorAll("details.ws").forEach(d=>{if(d.open)wkOpen.add(d.dataset.id);else wkOpen.delete(d.dataset.id);});
  const now=Date.now(),ws=wkStart(now);ws.setDate(ws.getDate()+7*wkOff);
  const days=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return d;}),we=new Date(ws);we.setDate(we.getDate()+7);
  const L=logs.filter(l=>l.t>=ws.getTime()&&l.t<we.getTime()),per=xpCalc().per,tk=dayKey(now),fk0=logs.length?dayKey(logs[0].t):tk;
  const C=cycOf(plan),CY=cycList(now),cur=cycNow(now);
  const a=days[0],b=days[6],y=b.getFullYear()!==new Date(now).getFullYear()?` ${b.getFullYear()}`:"";
  const lab=a.getMonth()===b.getMonth()?`${a.getDate()}–${b.getDate()} ${MO[b.getMonth()]}${y}`:`${a.getDate()} ${MO[a.getMonth()]} – ${b.getDate()} ${MO[b.getMonth()]}${y}`;
  const rel=wkOff===0?"Questa settimana":wkOff===-1?"Settimana scorsa":wkOff===1?"Settimana prossima":wkOff<0?`${-wkOff} settimane fa`:`Tra ${wkOff} settimane`;
  const nP=L.filter(l=>l.kind==="plan").length,nH=L.filter(l=>l.kind==="hiit").length,nS=L.reduce((t,l)=>t+(l.ex||[]).reduce((u,e)=>u+(+e.sets||0),0),0);
  const sum=nP||nH?[nP?`${nP} ${nP===1?"seduta":"sedute"}`:"",nH?`${nH} cardio`:"",nS?`${nS} serie`:""].filter(Boolean).join(" · "):wkOff>0?"Settimana ancora da allenare":"Nessun allenamento";
  const rows=days.map((d,i)=>{const k=dayKey(d.getTime()),fut=k>tk,ls=L.filter(l=>dayKey(l.t)===k),dt=d.getTime();
    const cy=CY.find(c=>dt>=c.s&&dt<c.e),cn=cy?dDiff(cy.s,dt)+1:0;
    const pills=cy&&(cn===1||cn===C)?`<span class="cyp">${cn===1?"Inizio ciclo":`Fine ciclo · ${C}° giorno`}</span>`:"";
    const items=ls.map(l=>{const hi=l.kind==="hiit",xl=per[l.id],n=(l.ex||[]).reduce((u,e)=>u+(+e.sets||0),0);
      const meta=[hhmm(l.t),n?`${n} serie`:"",xl?`+${xl} XP`:""].filter(Boolean).join(" · ");
      const top=Object.entries(l.load||{}).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([m,v])=>`${LBL[m]?LBL[m].toLowerCase():esc(m)} ${nf(v,1)}`).join(" · ");
      const ex=(l.ex||[]).map(e=>`<div class="er"><b>${esc(e.n)}</b><span>${setsTxt(e)||"—"}</span></div>`).join("");
      return`<details class="ws${hi?" hi":""}" data-id="${esc(l.id)}"${wkOpen.has(l.id)?" open":""}><summary><b>${esc(l.name)}</b><small>${meta}</small></summary><div class="wsx">${ex}<p>Carico: ${top||"nessuno"}</p>${l.cal&&l.cal.length?`<p>Taratura: ${l.cal.map(c=>`${LBL[c.k]} ${nf(c.from)} → ${nf(c.to)}`).join(" · ")}</p>`:""}<button class="btn sm warn" data-a="log-del" data-id="${esc(l.id)}" data-confirm>Elimina seduta</button></div></details>`;}).join("");
    return`<div class="wd${k===tk?" now":""}${fut?" fut":""}${cy?` cy cy${cy.i%2}${cn===1?" cs":""}${cn===C?" ce":""}`:""}"><div class="wdd" aria-label="${WD[i]} ${d.getDate()} ${MO[d.getMonth()]}${cy?`, giorno ${cn} del ciclo`:""}"><small>${WD[i]}</small><b>${d.getDate()}</b></div><div class="wds">${pills}${items||`<span class="wdn">${[fut||k<fk0?"":"riposo",cy&&cn!==1&&cn!==C?`${cn}° giorno del ciclo`:""].filter(Boolean).join(" · ")}</span>`}</div></div>`;}).join("");
  const cyl=wkOff!==0?"":cur?`Ciclo: ${dDiff(cur.s,now)+1}° giorno su ${C} · finisce ${dDiff(now,cur.e)<=1?"oggi":dayTxt(addD(cur.e,-1))}`:plan.sessions.length?`Nessun ciclo in corso: il prossimo parte quando fai ${plan.sessions[0].name}`:"";
  el.innerHTML=`<div class="wkn"><button class="btn wkb" data-a="wk" data-d="-1" aria-label="Settimana precedente"${wkCanPrev()?"":" disabled"}>‹</button><div class="wkl" aria-live="polite"><b>${lab}</b><small>${rel}</small></div><button class="btn wkb" data-a="wk" data-d="1" aria-label="Settimana successiva">›</button></div><p class="wks">${sum}</p>${cyl?`<p class="cyx">${esc(cyl)}</p>`:""}${wkOff?`<button class="btn sm wk0" data-a="wk0">Torna a questa settimana</button>`:""}<div>${rows}</div>`;
}
