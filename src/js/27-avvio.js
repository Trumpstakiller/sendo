{let sw=null;
  document.addEventListener("touchstart",e=>{sw=e.target.closest&&e.target.closest("#wk")&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  document.addEventListener("touchend",e=>{if(!sw)return;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;sw=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))wkMove(dx<0?1:-1);},{passive:true});}

const VIEWS={oggi:"Oggi",registra:"Registra",scheda:"Scheda",storico:"Storico",lottatore:"Lottatore"};
function render(){
  $("#sync").textContent=store.mode==="db"?"Profilo salvato nel tuo account Claude: lo ritrovi su ogni dispositivo.":store.mode==="wait"?"Caricamento…":"Profilo salvato su questo telefono.";
  syncProfUI();{const p=curProf(),L=xpCalc().lv.L;if(p.lv!==L){p.lv=L;profSaveAll();}}
  if(view==="oggi")renderOggi();else if(view==="registra")renderLog();else if(view==="scheda")renderPlan();else if(view==="lottatore")renderPg();else{renderHist();renderGame();renderXP();renderAna();renderApp();}
  pgBadge();
}
function go(v){
  if(!VIEWS[v])v="oggi";
  if(v==="storico"&&view!=="storico")wkOff=0;
  if(v==="oggi"&&view!=="oggi"){animBars=true;checkFull=true;}
  if(v!==view){pgSee=null;pgBack=false;pgSpin=[];}
  view=v;$("#combo").hidden=true;
  for(const k in VIEWS)$("#v-"+k).hidden=k!==v;
  $$(".tabs button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v?"page":"false"));
  render();window.scrollTo(0,0);
}

document.addEventListener("click",async ev=>{
  const tb=ev.target.closest(".tabs button");
  if(tb){setHash(tb.dataset.v);go(tb.dataset.v);return;}
  const b=ev.target.closest("[data-a]");if(!b)return;
  if(b.hasAttribute("data-confirm")&&!b.dataset.armed){b.dataset.armed="1";b.dataset.txt=b.textContent;b.textContent="Tocca di nuovo per confermare";setTimeout(()=>{if(b.isConnected&&b.dataset.armed){delete b.dataset.armed;b.textContent=b.dataset.txt;}},4000);return;}
  const a=b.dataset.a,i=+b.dataset.s,j=+b.dataset.e,h=+b.dataset.h,n=+b.dataset.i;
  if(store.mode==="wait"&&(WAITX.has(a)||a.startsWith("pf-"))){note("Un attimo: sto finendo di caricare i dati del tuo account.");return;}
  const S=draft?draft.sessions:null;
  switch(a){
    case"sl-":chk.sleep=Math.max(0,chk.sleep-0.5);chk.auto=false;keepChk();renderOggi();break;
    case"sl+":chk.sleep=Math.min(14,chk.sleep+0.5);chk.auto=false;keepChk();renderOggi();break;
    case"nap-":chk.nap=Math.max(0,(+chk.nap||0)-15);keepChk();renderOggi();break;
    case"nap+":chk.nap=Math.min(240,(+chk.nap||0)+15);keepChk();renderOggi();break;
    case"stress":chk.stress=Math.max(1,Math.min(3,+b.dataset.v||1));chk.sv=2;keepChk();renderOggi();break;
    case"doms":{const m=b.dataset.k,lv=domsLv(b.dataset.v),T=Date.now();chk.doms[m]=lv;chk.dv=2;keepChk();domsNote(m,lv,T);domsLearn(T,m);saveState();renderOggi();break;}
    case"q-more":qOpen=!qOpen;renderOggi();break;
    case"wk":wkMove(+b.dataset.d);break;
    case"wk0":wkOff=0;renderWeek();break;
    case"cyc":{if(!draft)draft=clone(plan);draft.cyc=Math.max(CYC_MIN,Math.min(CYC_MAX,cycOf(draft)+(+b.dataset.d)));setDirty(true);renderPlan();break;}
    case"data-copy":await dataCopy();break;
    case"data-save":await dataSave();break;
    case"imp-open":if(!store.db)impShow();break;
    case"imp-x":impClose();break;
    case"imp-go":impApply();break;
    case"inst-go":if(instEv){const e=instEv;instEv=null;try{await e.prompt();}catch(_){}renderInst();renderApp();}break;
    case"inst-x":try{localStorage.setItem("kaifuku.inst","0")}catch(e){}renderInst();break;
    case"upd-go":if(liveHas())liveSave(true);flushLive();if(tmr)tmrKeep();location.reload();break;
    case"upd-x":updNo=$("#upd").dataset.v||"";$("#upd").hidden=true;break;
    case"ana-ok":st.anaOk=[...new Set([...(st.anaOk||[]),b.dataset.id])].slice(-300);await saveState();renderAna();note("Dato confermato: ora entra nell'analisi.");break;
    case"hiit-more":hiitOpen=!hiitOpen;renderOggi();break;
    case"mu-more":muOpen=!muOpen;renderOggi();break;
    case"chk-save":{chk.wakeT=lastOcc(chk.wake,Date.now());keepChk();domsLearn(Date.now(),null,new Set(domsAsk(Date.now()).filter(a=>a.follow&&!(chk.doms&&chk.doms[a.m]!=null)).map(a=>a.m)));chk.prev=prevSleep(Date.now());const sys=systemic(chk,logs,Date.now());st.check={...clone(chk),t:Date.now(),score:sys.score};chkOpen=false;
      const Rc=recommend(Date.now()),dk=dayKey(Date.now()),re0=pgRecup(logs,Date.now()).v;st.checks=(st.checks||[]).filter(c=>c.d!==dk);const xb=xpCalc().total;st.checks.push({d:dk,rest:Rc.pick===-1,sleep:(+chk.sleep||0)+(+chk.nap||0)/60,stress:+chk.stress||1});ckTrim();
      const md=newMedals(),lc=lvCheck(),dx=xpCalc().total-xb;await saveState();note(`Controllo salvato: prontezza ${sys.score}.${dx>0?` +${dx} XP.`:""}${(d=>Math.abs(d)>=.05?` Recupero ${d>0?"+":"−"}${nd(Math.abs(d))}.`:"")(pgRecup(logs,Date.now()).v-re0)}`);renderOggi();
      if((md.nw||[]).length||lc.up)showKO({title:lc.up?"LEVEL UP!":"MEDAGLIA!",soft:lc.up?"Livello su!":"Medaglia!",head:lc.up?`Livello ${lc.up[1]}`:((md.nw||[]).length>1?`${md.nw.length} nuove medaglie`:"Nuova medaglia"),items:[...(lc.up?[lvItem(lc.up)]:[]),...medalItems(md.nw||[])],sound:lc.up?"lvup":"medal",after:""});
      break;}
    case"lg-pick":lgAsk=null;lg.sel=b.dataset.id;buildLg();liveSave(true);renderLog();break;
    case"rest":{st.restS=Math.max(REST_MIN,Math.min(REST_MAX,restOf()+(+b.dataset.d)*REST_STEP));$("#rest-v").textContent=mmss(restOf());
      $("[data-a=rest][data-d='-1']").disabled=restOf()<=REST_MIN;$("[data-a=rest][data-d='1']").disabled=restOf()>=REST_MAX;clearTimeout(restT);restT=setTimeout(()=>saveState(),700);break;}
    case"tm-go":audioCtx();tmrStart();break;
    case"tm-min":tmrMin(true);break;
    case"tm-max":tmrMin(false);break;
    case"tm-adj":tmrAdj(+b.dataset.d);break;
    case"tm-stop":tmrStop();break;
    case"lg-ask-x":lgAsk=null;renderLog();break;
    case"lg-discard":clearLive();buildLg();await saveState();note("Seduta scartata.");renderLog();break;
    case"ko-close":closeKO();break;
    case"go-live":go("registra");break;
    case"pg-turn":play("blip",6);if(calm())pgBack=!pgBack;else if(!pgSpin.length)pgSpin=[.8,.5,.2,0,.2,.5,.8];pgTick();break;
    case"pg-tap":{if(calm()||pgHit.length)break;play("punch",10);buzz(25);pgHit=[2,3,3,2,1,0,0,1];pgTick();break;}
    case"pg-back":pgSee=null;renderPg();break;
    case"pg-evo":evoGo();break;
    case"fi-go":{if(!AR_OPEN)break;const i=+b.dataset.i;fiOpen(Math.max(0,Math.min(FO.length-1,i)),!!b.dataset.t);break;}
    case"fi-again":if(fi)fiOpen(fi.i,fi.test);break;
    case"fi-x":fiClose();break;
    case"tf-open":case"tf-x":case"tf-p":case"tf-go":case"tf-res":case"tf-menu":case"tf-d":case"tf-lab":case"tf-sl":tfBtn(a,b);break;
    case"ta-go":taOpen();break;
    case"ta-hub":taHub();break;
    case"sa-open":saOpen();break;
    case"sa-x":$("#cb-end").hidden=true;saOpen();break;
    case"sa-go":saGo();break;
    case"sa-o":{const P=pgOf(),ar=P.ar||(P.ar={b:0,n:0,w:0}),k=b.dataset.k,v=b.dataset.v;ar.o={...saOf()};ar.o.t=ar.o.t?1:0;ar.o[k]=k==="t"?+v:v;saveState();play("blip",8);saSet();const x=$(`#cb-s [data-k="${k}"][data-v="${v}"]`);if(x)x.focus({preventScroll:true});break;}
    case"ta-next":taNext();break;
    case"ta-skip":fi?taSkip():(taDone(),renderArena());break;
    case"fi-st":if(fi&&!fi.busy&&fi.me.sty.includes(b.dataset.k)&&taOk(b.dataset.k,true)){fi.sel=b.dataset.k;play("blip",8);fiHud();const x=$("#cb-m .go")||$(`#cb-y [data-k="${fi.sel}"]`);if(x)x.focus({preventScroll:true});}break;
    case"fi-mv":fiMove(b.dataset.k);break;
    case"evo-x":evoEnd();break;
    case"pg-lab":{const n=pgOpt({}).q,g=pgSee||{};if(b.dataset.c)pgSee={z:n,sc:b.dataset.c,s:g.s};else if(b.dataset.s)pgSee={z:n,sc:g.sc,s:+b.dataset.s};else{if(b.dataset.q)for(const k in n)n[k]=+b.dataset.q;else n[b.dataset.z]=n[b.dataset.z]%4+1;pgSee={z:n,sc:g.sc,s:g.s};}renderPg();$("#pg-ar").getBoundingClientRect().bottom<220&&$("#pg-p").scrollIntoView({block:"start",behavior:calm()?"auto":"smooth"});break;}
    case"pg-look":{pgOf().look[b.dataset.k]=+b.dataset.n;saveState();renderPg();break;}
    case"go-start":{const id=b.dataset.id;play("coin");buzz(30);if(!liveHas()&&lg.sel!==id&&plan.sessions.some(s=>s.id===id)){lgAsk=null;lg.sel=id;buildLg();liveSave(true);}
      setHash("registra");go("registra");roundGo(logs.filter(l=>l.kind==="plan").length+1);break;}
    case"pf-open":openPf();break;
    case"go-plan":setHash("scheda");go("scheda");$("#pl-edit").open=true;break;
    case"ob-go":await finishOnboarding();break;
    case"pf-close":closePf();break;
    case"pf-go":await switchProfile(b.dataset.id);break;
    case"pf-ren":pfEdit=b.dataset.id;renderPf();{const i=$("#pf-ed");if(i){i.focus();i.select();}}break;
    case"pf-cancel":pfEdit=null;renderPf();break;
    case"pf-save":{const p=prof.list.find(x=>x.id===b.dataset.id),v=($("#pf-ed").value||"").trim().slice(0,24);if(p&&v){p.name=v;await profSaveAll();note(`Nome salvato: ${v}.`);}pfEdit=null;renderPf();syncProfUI();break;}
    case"pf-del":{const id=b.dataset.id,p=prof.list.find(x=>x.id===id);if(!p||id===prof.active||prof.list.length<2)break;pfBusy=true;try{await wipeProfile(id);prof.list=prof.list.filter(x=>x.id!==id);await profSaveAll();note(`Profilo ${p.name} eliminato.`);}catch(e){note("Non riesco a eliminare il profilo, riprova.");}pfBusy=false;renderPf();syncProfUI();break;}
    case"go-xp":setHash("storico");go("storico");break;
    case"sfx":{const on=!sfxOn();try{localStorage.setItem("kaifuku.sfx",on?"1":"0")}catch(e){}syncSfx();if(on){sfxCtx();setTimeout(()=>play("blip",7),60);}note(on?"Suoni attivi.":"Suoni spenti.");break;}
    case"lg-s-":{const e=lg.ex[n];if(e&&e.sets.length){e.sets.pop();liveSave();renderLog();}break;}
    case"lg-s+":{const e=lg.ex[n];if(e&&e.sets.length<20){const l=e.sets[e.sets.length-1];e.sets.push(mkSet(l?l.rir:e.rir));liveSave();renderLog();}break;}
    case"lg-rir":{const x=lg.ex[n]&&lg.ex[n].sets[+b.dataset.j];if(!x)break;x.rir=((+x.rir||0)+1)%3;if(x.done)x.rec=false;liveSave();renderLog();break;}
    case"lg-done":{const e=lg.ex[n],j=+b.dataset.j,x=e&&e.sets[j];if(!x)break;x.done=!x.done;
      if(x.done){const k=exKey(e.n),p=st.last[k];
        if(String(x.kg).trim()===""){const nx=nextTarget(e),pk=j>0&&String(e.sets[j-1].kg).trim()!==""?e.sets[j-1].kg:(nx&&nx.kg>0?fk(nx.kg):p?fk(p.kg):"");if(pk!=="")x.kg=String(pk);}
        const v=e1(num(x.kg),parseInt(x.reps,10)||0,+x.rir||0),r=(lg.rb||(lg.rb=recordBook(logs).best))[k];
        const sb=Math.max(0,...e.sets.filter((y,q)=>q!==j&&y.done).map(y=>e1(num(y.kg),parseInt(y.reps,10)||0,+y.rir||0)));
        x.rec=!!(r&&v>r.e1+1e-6&&v>sb+1e-6);
        /* recupero solo tra le serie dello stesso esercizio: dopo l'ultima si passa al successivo senza timer */
        if(e.sets.every(y=>y.done)){if(tmr)tmrStop();}else tmrStart(0,`${e.n} · serie ${e.sets.findIndex(y=>!y.done)+1} di ${e.sets.length}`);
      }else x.rec=false;
      liveSave(true);renderLog();
      const cb=$("#combo");cb.classList.remove("pop");void cb.offsetWidth;if(x.done)cb.classList.add("pop");
      if(x.done&&x.rec){const row=$(`#set-${n}-${j}`);if(row){row.classList.add("flash");}play("rec");buzz(60);note(`Nuovo record: ${e.n}!`);}
      else if(x.done)play("blip",doneCount());else play("undo");
      break;}
    case"lg-save":b.disabled=true;try{await saveLogNow();if(tmr&&!liveHas())tmrStop();}finally{b.disabled=false;}break;
    case"ses-add":S.push({id:"s"+Date.now().toString(36),name:`Seduta ${S.length+1}`,ex:[]});openS.add(S.length-1);setDirty(true);renderPlan();break;
    case"ses-del":S.splice(i,1);openS.clear();setDirty(true);renderPlan();break;
    case"ses-up":if(i>0){[S[i-1],S[i]]=[S[i],S[i-1]];openS.clear();openS.add(i-1);setDirty(true);renderPlan();}break;
    case"ses-dn":if(i<S.length-1){[S[i+1],S[i]]=[S[i],S[i+1]];openS.clear();openS.add(i+1);setDirty(true);renderPlan();}break;
    case"cat-open":if(!draft)draft=clone(plan);openCat(i);break;
    case"cat-swap":if(!draft)draft=clone(plan);openCat(i,j);break;
    case"cat-pick":{const x=EXDB[+b.dataset.x],d=draft&&draft.sessions[catS],e=d&&catR!==null&&d.ex[catR];if(!x||!e)break;const old=e.n,si=catS;
      e.n=x[1];e.mu=clone(x[2]);e.m=x[3]?1:0;if(!e.r)e.r=repDef(x);openS.add(si);setDirty(true);closeCat();renderPlan();play("blip",3);note(`Sostituito: ${old} → ${x[1]}. Ricordati di salvare la scheda.`);break;}
    case"cat-close":closeCat();renderPlan();break;
    case"cat-add":{const x=EXDB[+b.dataset.x],d=draft&&draft.sessions[catS];if(!x||!d)break;d.ex.push({n:x[1],sets:2,r:repDef(x),m:x[3]?1:0,nw:0,mu:clone(x[2])});openS.add(catS);setDirty(true);renderPlan();renderCat();play("blip",d.ex.length);note(`Aggiunto: ${x[1]}. Puoi cambiare serie e muscoli nell'esercizio.`);break;}
    case"ex-add":S[i].ex.push({n:"Nuovo esercizio",sets:2,m:0,nw:1,mu:[["dorsali",1,1]]});setDirty(true);renderPlan();break;
    case"ex-del":S[i].ex.splice(j,1);setDirty(true);renderPlan();break;
    case"ex-up":if(j>0){const x=S[i].ex;[x[j-1],x[j]]=[x[j],x[j-1]];setDirty(true);renderPlan();}break;
    case"ex-dn":{const x=S[i].ex;if(j<x.length-1){[x[j+1],x[j]]=[x[j],x[j+1]];setDirty(true);renderPlan();}break;}
    case"tg-m":S[i].ex[j].m=S[i].ex[j].m?0:1;b.setAttribute("aria-pressed",String(!!S[i].ex[j].m));setDirty(true);break;
    case"tg-nw":S[i].ex[j].nw=S[i].ex[j].nw?0:1;b.setAttribute("aria-pressed",String(!!S[i].ex[j].nw));setDirty(true);break;
    case"mu-add":S[i].ex[j].mu.push(["dorsali",0.5,1]);setDirty(true);renderPlan();break;
    case"mu-del":S[i].ex[j].mu.splice(h,1);setDirty(true);renderPlan();break;
    case"hiit-add":draft.hiit.mu.push(["polpacci",1]);setDirty(true);renderPlan();break;
    case"car":{const c=carNow(),k=b.dataset.k,v=b.dataset.v;if(k==="min"){const q=c.ct==="liss"?"ml":"mb";c[q]+=+v;}else c[k]=k==="hard"||k==="red"?v==="1":v;lg.car=carFix(c);play("blip",6);renderLog();const f=document.querySelector(`#lg-car [data-k="${k}"][data-v="${v}"]`);if(f&&!f.disabled)f.focus({preventScroll:true});break;}
    case"card-on":draft.cardio={n:cardDef(cycOf(draft))};openS.add("h");setDirty(true);renderPlan();$("#pl-msg").textContent="Cardio aggiunto: premi Salva la scheda per tenerlo.";break;
    case"card-off":delete draft.cardio;delete draft.hiit;openS.delete("h");setDirty(true);renderPlan();$("#pl-msg").textContent="Cardio tolto: premi Salva la scheda per confermare.";break;
    case"card-n":draft.cardio={n:Math.max(1,Math.min(10,cardN(draft)+(+b.dataset.d)))};setDirty(true);renderPlan();break;
    case"hiit-on":draft.hiit=HIIT_NEW();openS.add("h");setDirty(true);renderPlan();$("#pl-msg").textContent="HIIT aggiunto: premi Salva la scheda per tenerlo.";break;
    case"hiit-off":if(!draft.cardio)draft.cardio={n:cardN(draft)};delete draft.hiit;setDirty(true);renderPlan();$("#pl-msg").textContent="HIIT tolto: premi Salva la scheda per confermare.";break;
    case"hiit-del":draft.hiit.mu.splice(h,1);setDirty(true);renderPlan();break;
    case"plan-save":{let np;try{np=validPlan(clone(draft));}catch(e){$("#pl-msg").textContent=String(e);break;}
      const live=liveHas();
      const gone=live?liveGone(np):[];
      if(gone.length&&planAsk!==gone.join("|")){planAsk=gone.join("|");$("#pl-msg").textContent=`Nella seduta in corso hai già spuntato serie di ${gone.join(", ")}: salvando la scheda ${gone.length>1?"spariscono":"sparisce"} dalla seduta. Premi di nuovo «Salva la scheda» per confermare.`;break;}
      planAsk=null;
      if(live&&!np.sessions.some(x=>x.id===lg.sel)){const nm=(plan.sessions.find(x=>x.id===lg.sel)||{}).name||"questa seduta";$("#pl-msg").textContent=`Stai registrando «${nm}»: salvala o scartala in Registra prima di toglierla dalla scheda.`;break;}
      plan=np;draft=clone(plan);setDirty(false);lastPick=null;
      if(live){mergeLive();liveSave(true);}else lg.sel=null;
      await savePlan();pgMemo=null;xpMemo=null;pgCalc();await saveState();$("#pl-msg").textContent="";renderPlan();$("#pl-edit").open=false;window.scrollTo(0,0);note("Scheda salvata.");break;}
    case"plan-undo":draft=clone(plan);setDirty(false);$("#pl-msg").textContent="Modifiche annullate.";renderPlan();break;
    case"plan-reset":draft=emptyPlan();draft.sessions.push({id:"s"+Date.now().toString(36),name:"Seduta 1",ex:[]});openS.clear();openS.add(0);setDirty(true);$("#pl-msg").textContent="Scheda svuotata: aggiungi sedute ed esercizi, poi premi Salva la scheda.";renderPlan();break;
    case"plan-copy":{const t=JSON.stringify(draft,null,1);$("#pl-json").value=t;try{await navigator.clipboard.writeText(t);note("Scheda copiata.");}catch(e){note("Il testo è nel riquadro: selezionalo e copialo.");}break;}
    case"plan-import":{try{draft=validPlan(JSON.parse($("#pl-json").value));setDirty(true);openS.clear();openS.add(0);renderPlan();$("#pl-msg").textContent="Scheda caricata dal testo: controllala e premi Salva la scheda.";note("Scheda caricata, ricordati di salvarla.");}catch(e){note(typeof e==="string"?e:"Il testo non è una scheda valida.");}break;}
    case"add-reps":{const n=fillReps(plan);if(draft)fillReps(draft);st.repsDone=true;await savePlan();await saveState();renderPlan();note(n?`Ripetizioni aggiunte a ${n} esercizi e scheda salvata.`:"Le ripetizioni c'erano già.");break;}
    case"add-mag":{if(!draft)draft=clone(plan);const c=addMag(draft);openS.clear();setDirty(c>0||dirty);renderPlan();$("#pl-edit").open=true;$("#pl-msg").textContent=c?`Grande adduttore aggiunto in ${c} punti: controlla e premi Salva la scheda.`:"Non ho trovato squat o stacchi: aggiungilo a mano dove serve.";$("#pl-edit").scrollIntoView();break;}
    case"motion":{const still=!("still" in document.documentElement.dataset);if(still)document.documentElement.dataset.still="";else delete document.documentElement.dataset.still;try{localStorage.setItem("kaifuku.still",still?"1":"0")}catch(e){}syncMotion();note(still?"Animazioni ferme.":"Animazioni attive.");break;}
    case"skin":{const t=b.dataset.s;if(!SKINS.includes(t))break;st.theme=t;applySkin(t);await saveState();note(t==="lilla"?"Tema Lilla attivo.":"Tema Arcade attivo.");break;}
    case"k-man":{const m=b.dataset.k;st.km=st.km||{};const v=Math.round(((st.km[m]||0)+0.1*(+b.dataset.v))*10)/10;st.km[m]=Math.max(-0.4,Math.min(0.4,v));if(!st.km[m])delete st.km[m];st.k[m]=kEff(m);await saveState();renderHist();break;}
    case"k-reset":st.k={...K0};st.kl={};st.km={};await saveState();note("Coefficienti riportati ai valori iniziali.");renderHist();break;
    case"log-del":{const id=b.dataset.id,l=logs.find(x=>x.id===id);if(!l)break;for(const c of (l.cal||[]))if(st.k[c.k]===c.to)st.k[c.k]=c.from;for(const e of (l.ex||[])){const k=e.key||exKey(e.n);if(st.exp[k])st.exp[k]--;}logs=logs.filter(x=>x.id!==id);sortLogs();lg.rb=null;await dropLog(id);await saveState();note("Seduta eliminata.");render();break;}
  }
});
const WAITX=new Set(["ana-ok","chk-save","rest","lg-discard","plan-save","add-reps","skin","pg-evo","pg-look","k-man","k-reset","log-del","lg-save"]);
document.addEventListener("change",ev=>{const t=ev.target;
  if(t.id!=="lg-sel")return;const v=t.value;if(v===lg.sel)return;
  if(liveHas()){lgAsk=v;t.value=lg.sel;renderLog();$("#lg-conf").scrollIntoView({block:"nearest",behavior:"smooth"});return;}
  lgAsk=null;lg.sel=v;buildLg();liveSave(true);renderLog();});
document.addEventListener("input",ev=>{
  const t=ev.target;
  if(t.id==="wake"||t.id==="bed"){if(t.id==="wake")chk.wake=t.value||"07:00";else chk.bed=t.value;chk.auto=true;chk.wakeT=lastOcc(chk.wake,Date.now());
    const sh=sleepFrom(chk.bed,chk.wake);if(chk.auto&&sh!==null)chk.sleep=Math.round(sh*4)/4;keepChk();renderOggi();return;}
  if(t.id==="lg-time"){lg.edited=true;lg.time=t.value;liveSave();return;}
  if(t.id==="cat-q"||t.id==="cat-m"){renderCat();return;}
  if(t.dataset.g){const e=lg.ex[+t.dataset.i],x=e&&e.sets[+t.dataset.j];if(x){x[t.dataset.g]=t.value;if(x.done)x.rec=false;liveSave();}return;}
  const f=t.dataset.f;if(!f||!draft)return;
  const i=+t.dataset.s,j=+t.dataset.e,h=+t.dataset.h,S=draft.sessions;
  if(f==="ses-name")S[i].name=t.value;
  else if(f==="ex-n")S[i].ex[j].n=t.value;
  else if(f==="ex-sets")S[i].ex[j].sets=Math.max(0,Math.min(20,parseInt(t.value,10)||0));
  else if(f==="ex-r")S[i].ex[j].r=String(t.value).slice(0,12);
  else if(f==="mu-k")S[i].ex[j].mu[h][0]=t.value;
  else if(f==="mu-q")S[i].ex[j].mu[h][1]=+t.value;
  else if(f==="mu-a")S[i].ex[j].mu[h][2]=+t.value;
  else if(f==="hiit-n")draft.hiit.name=t.value;
  else if(f==="hiit-k")draft.hiit.mu[h][0]=t.value;
  else if(f==="hiit-v")draft.hiit.mu[h][1]=Math.max(0,parseFloat(String(t.value).replace(",","."))||0);
  setDirty(true);
});
document.addEventListener("toggle",ev=>{
  const d=ev.target;if(!(d instanceof HTMLDetailsElement))return;
  if(d.classList.contains("mu")){d.open?openMu.add(d.dataset.k):openMu.delete(d.dataset.k);}
  else if(d.classList.contains("ses")){const k=d.dataset.s==="h"?"h":+d.dataset.s;d.open?openS.add(k):openS.delete(k);}
},true);
let popT=0;
window.addEventListener("hashchange",()=>{if(Date.now()-popT<400){setHash(view);return;}go(location.hash.slice(1));});
/* tasto indietro: chiude la finestra aperta, poi riporta a Oggi; da Oggi serve una seconda pressione per uscire.
   Le sezioni non aggiungono passi alla cronologia: c'è un solo passo "di guardia" sopra la pagina, rimesso dopo ogni indietro. */
function setHash(v){try{if(location.hash!=="#"+v)history.replaceState(history.state,"","#"+v);}catch(e){}}
let backArmed=0;
try{if(!(history.state&&history.state.sendo===1))history.replaceState({sendo:0},"");}catch(e){}
function backGuard(){try{if(!(history.state&&history.state.sendo))history.pushState({sendo:1},"",location.hash||"#oggi");}catch(e){}}
document.addEventListener("pointerdown",backGuard,{capture:true,once:true});
document.addEventListener("keydown",backGuard,{capture:true,once:true});
window.addEventListener("popstate",e=>{
  if(!e.state||e.state.sendo!==0)return;
  popT=Date.now();let home=false;
  if(tmr&&tmr.fired&&!tmr.min)tmrStop();
  else if(tmr&&!tmr.min)tmrMin(true);
  else if(!$("#cat").hidden){closeCat();renderPlan();}
  else if(!$("#pf").hidden)closePf();
  else if(!$("#ko").hidden)closeKO();
  else if(!$("#evo").hidden)evoEnd();
  else if(tf)tfBack();
  else if(fi)fiClose();
  else if(!$("#imp").hidden)impClose();
  else if(!$("#ob").hidden){}
  else if(view!=="oggi"){go("oggi");}
  else if(Date.now()-backArmed<2500){backArmed=0;history.back();return;}
  else{home=true;backArmed=Date.now();note("Premi ancora indietro per uscire da Sendō.");}
  if(!home)backArmed=0;
  setHash(view);backGuard();
});
setInterval(()=>{if(view==="oggi"&&!document.hidden){checkFull=true;renderOggi();}},300000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&view==="oggi"){checkFull=true;renderOggi();}});

window.addEventListener("resize",()=>{if(fi)fiDraw();});
tfInit();
async function init(){
  $("#check").addEventListener("toggle",()=>{chkOpen=$("#check").open;});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(view==="oggi")renderOggi();}).catch(()=>{});
  $("#pf").addEventListener("click",e=>{if(e.target.id==="pf")closePf();});
  $("#cat").addEventListener("click",e=>{if(e.target.id==="cat"){closeCat();renderPlan();}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#cat").hidden){closeCat();renderPlan();return;}if(e.key==="Enter"&&e.target&&e.target.id==="pf-ed"){e.preventDefault();const b=$("#pf-me [data-a=pf-save]");b&&b.click();return;}if(e.key!=="Escape")return;if(!$("#pf").hidden)closePf();else if(!$("#ko").hidden)closeKO();else if(tf)tfBack();else if(fi)fiClose();});
  syncMotion();syncSfx();profLoadLocal();appInit();
  lsLoad();chk=freshChk();if(kMigPending&&!(window.claude&&window.claude.use)){kMigPending=false;lsSave();}applySkin(st.theme||localSkin());restoreLive();
  store.mode=window.claude&&window.claude.use?"wait":"local";
  go(location.hash.slice(1)||"oggi");
  const newLocal=()=>{try{return!localStorage.getItem("kaifuku.v1")&&!localStorage.getItem("kaifuku.profiles")}catch(e){return false}};
  if(store.mode==="local"){bootDone();if(newLocal()){render();showOnboarding();return;}gameSync();render();return;}
  let db=null,user=null;
  try{[db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);}catch(e){}
  let uid=null;try{uid=user?await user.id():null;}catch(e){}
  if(!db||!uid){store.mode="local";bootDone();render();return;}
  store.uid=uid;
  {const C=cacheLoad(uid);if(C){plan=C.plan;st=fixState(clone(C.st));logs=C.logs.filter(l=>l&&typeof l.t==="number");sortLogs();if(st.theme)applySkin(st.theme);resetSession();render();bootDone();}}
  const timer=setTimeout(()=>note("I dati del tuo account non rispondono ancora."),10000);
  try{
    store.db=db;store.base="data/users/"+uid;
    const pr=await userDoc("profiles").get(),pl=cleanList(pr.exists&&pr.data()&&pr.data().list);
    if(!pl.length&&await dbIsNew()){clearTimeout(timer);store.mode="db";bootDone();prof.list=[{id:"p1",name:"Giocatore 1",lv:1}];prof.active="p1";plan=emptyPlan();st=newState();logs=[];resetSession();render();showOnboarding();return;}
    prof.list=pl.length?pl:[{id:"p1",name:(prof.list.find(x=>x.id==="p1")||{}).name||"Giocatore 1",lv:1}];
    if(!prof.list.some(x=>x.id===prof.active))prof.active=prof.list[0].id;
    profSaveLocal();
    await dbLoad();
    clearTimeout(timer);store.mode="db";
    if(store.needPlan){store.needPlan=false;savePlan();}
    if(st.theme)applySkin(st.theme);
    resetSession();
    gameSync();
    render();bootDone();cacheSave();
  }catch(e){clearTimeout(timer);store.db=null;store.mode="local";bootDone();note("Salvataggio nell'account non disponibile: uso la memoria di questo telefono.");render();}
}
init();tmrLoad();
