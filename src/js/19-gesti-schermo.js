function tfNew(){const C=pgCalc(),g=k=>{const a=C.stat.find(x=>x.k===k);return a?a.v:0;},ms=Object.values(C.ms);return tfMake({d:tf.o.d,forza:g("forza"),resistenza:g("resistenza"),recupero:g("recupero"),massa:ms.reduce((a,m)=>a+m.v,0)/ms.length,sep:Math.max(150,(tf.vw||290)-104)},Math.random);}
function tfClose(){if(!tf)return;if(tf.lab){$("#gf").classList.remove("lab");$("#gf-l").textContent="";$("#gf-a").style.flex="";$("#gf-c").style.cssText="";tbP=null;}cancelAnimationFrame(tf.raf);removeEventListener("devicemotion",tfMot);tf=null;tfP.clear();$("#gf").hidden=true;$("#gf-f").textContent="";document.documentElement.classList.remove("cbo");if(view==="lottatore"){renderPg();const b=$("#ar-n [data-a=tf-open]");if(b)b.focus({preventScroll:true});}}
function tfBack(){if(!tf)return;if(tf.lab){tfClose();return;}if(tf.ph==="ult"){tf.ph="play";$("#gf-b").hidden=true;}if(tf.ph==="play"||tf.ph==="turn"){tf.was=tf.ph;tf.ph="pause";tfP.clear();tf.S.mv=0;tfAct(tf.S,"gOff");tfCard("pause");}else tfClose();}
function tfStart(){tf.wide=false;tfP.clear();$("#gf-f").textContent="";tf.S=tfNew();tfLay();tf.ph="intro";tf.pt=0;tf.hs=0;tf.sh=0;tf.tip="";tf.turn=0;tf.shk=0;tf.cu=false;tf.gv=null;tf.gp=tf.pe=0;tfCard();tfHud(true);play("fight");buzz([30,40,60]);tfBig("Fight!",900);}
function tfCard(k){
  const c=$("#gf-m");c.hidden=!k;c.className="gfm "+(k||"");if(!k)return;const o=tf.o,b=(a,t,p)=>`<button class="btn${p?" pri":""}" data-a="${a}">${t}</button>`;
  if(k==="load")c.innerHTML=`<p>Apro la palestra…</p>`;
  else if(k==="err")c.innerHTML=`<h2>Serve la connessione</h2><p>La prima volta la palestra va scaricata. Poi resta sul telefono.</p>${b("tf-open","Riprova",1)}${b("tf-x","Chiudi")}`;
  else if(k==="menu")c.innerHTML=`<h2>Tu contro G</h2><ul class="gfl"><li><i>↔</i><span><b>Trascina</b> per muoverti</span></li><li><i>●</i><span><b>Tocca</b> per un pugno</span></li><li><i>→</i><span><b>Striscia verso G</b>: calcio</span></li><li><i>↑</i><span><b>Striscia in su</b>: montante</span></li><li><i>←</i><span><b>Striscia indietro</b>: schivata</span></li><li><i>■</i><span><b>Tieni premuto</b>: guardia</span></li><li><i>!</i><span><b>Ultimate</b>: tieni premuto il pulsante e scuoti</span></li></ul><p class="gfk"><b>La combo</b><span>${TF_ST.map(x=>`<i>${x}</i>`).join("")}</span>Cinque colpi a segno di fila girano la scena. La gira anche l'ultimate.</p><div class="gfd" role="group" aria-label="Quanto è forte G">${Object.entries(TG_D).map(([q,v])=>`<button data-a="tf-d" data-k="${q}" aria-pressed="${o.d===q}">${v.n}</button>`).join("")}</div>${b("tf-go","Comincia",1)}${b("tf-x","Esci")}`;
  else if(k==="pause")c.innerHTML=`<h2>In pausa</h2>${b("tf-res","Riprendi",1)}${b("tf-x","Esci dall'incontro")}`;
  else{const S=tf.S,q=S.s,w=S.over===1;c.innerHTML=`<h2 class="${w?"":"lose"}">${w?"Vittoria":"Sconfitta"}</h2><p>${S.time?"Tempo scaduto: "+(w?"avevi più vita tu.":"G aveva più vita."):w?(q.ult?"G si rialza piano: «E quella dove la tenevi nascosta?»":q.sup?"G si massaggia la guancia: «Quella combo dove l'hai imparata?»":"G: «Bravo. Ma la combo intera non me l'hai ancora fatta vedere.»"):"G: «Guarda il punto esclamativo: quando appare, tieni premuto.»"}</p><ul class="gfs"><li><b>${q.hit}</b> colpi a segno su ${q.thr}</li><li><b>${q.grd}</b> parate, <b>${q.per}</b> perfette</li><li><b>${q.dod}</b> schivate</li>${tf.shk&&APP.ch==="prova"?`<li>Scossa: <b>${nf(tf.shk,1)}</b>, ne bastava ${nf(tf.sth,1)}</li>`:""}</ul>${b("tf-go","Rivincita",1)}${b("tf-menu","Cambia difficoltà")}${b("tf-x","Esci")}`;}
  const f=c.querySelector(".pri");if(f)f.focus({preventScroll:true});
}
function tfBig(t,ms,cl){const e=$("#gf-b");e.className="gfb"+(cl?" "+cl:"");e.textContent=t;e.hidden=false;reGo(e,"go");clearTimeout(tf.bt);tf.bt=setTimeout(()=>{e.hidden=true;},ms);}
/* quanto resta fuori in alto: sugli schermi bassi si taglia il pavimento, non la testa di G */
const tfCy=()=>tf.lab?Math.max(0,Math.min(TC.H-tf.vh,58)):Math.min(410-tf.vh,58);
function tfPop(w,t,cl){const f=tf,up=!tfWide()&&TC.F-264-tfCy()>8,x=(w?f.S.e.x+(up?0:62):f.S.p.x)-f.cx,e=document.createElement("span");e.className="gfp "+(cl||"");e.style.left=Math.max(8,Math.min(92,x/f.vw*100))+"%";e.style.top=(TC.F-(w&&up?264:190)-tfCy())/f.vh*100+"%";e.textContent=t;$("#gf-f").append(e);setTimeout(()=>e.remove(),900);}
function tfHud(all){
  const f=tf,S=f.S,put=(id,k,v,fn)=>{if(!all&&f[k]===v)return;f[k]=v;fn($(id),v);},wd=(e,v)=>e.style.transform=`scaleX(${v})`;
  if(all){$("#gf-n0").textContent=curProf().name;$("#gf-k").innerHTML=TF_ST.map(x=>`<i>${x}</i>`).join("");}
  put("#gf-h0","_a",S?Math.max(0,S.p.hp/S.p.max).toFixed(3):1,wd);put("#gf-h1","_b",S?Math.max(0,S.e.hp/S.e.max).toFixed(3):1,wd);put("#gf-e0","_c",S?(S.p.fia/100).toFixed(2):1,wd);
  put("#gf-t","_d",S&&S.timed?Math.ceil(S.left):"",(e,v)=>e.textContent=v);
  const us=!S||f.wide?"no":f.ph==="cine"||f.ph==="turn"||f.ph==="over"?"us":f.ph==="ult"?(performance.now()-tfMt<700?"su":"sw"):S.u>=1?"ok":"ca";
  put("#gf-u","_u",us,(e,v)=>{e.className="gfu u-"+v;e.querySelector("b").textContent=v==="su"?"Scuoti!":v==="sw"?"Striscia in su!":"Ultimate";e.querySelector("span").textContent=v==="su"||v==="sw"?"Non staccare il pollice":v==="ok"?"Tieni premuto":v==="ca"?"Si ricarica":f.cu?"Lanciata!":"";});
  put("#gf-u i","_v",(f.ph==="ult"?f.uk:S?S.u:1).toFixed(3),wd);
  put("#gf-k","_e",f.ph==="turn"?5:S?S.C.n+(S.used?10:0):0,(e,v)=>{e.classList.toggle("off",v>=10);[...e.children].forEach((x,i)=>x.classList.toggle("on",i<v%10));});
}
/* ---- eventi delle regole: suoni, vibrazione, scritte ---- */
function tfEv(){
  const f=tf,S=f.S,q=calm();
  for(const e of S.ev.splice(0)){
    if(e.t==="hit"){play("punch");buzz(e.w?(e.m[0]==="j"?18:38):55);const J=e.m[0]==="j",hv=e.m==="hv";f.hs=q?0:J?.045:hv?.15:.1;f.sh=q?0:J?2:hv?7:4;f.wf=[e.w,J?.05:.09];if(e.w)f.gv=null;if(e.w&&!J&&!q&&TM[e.m].kb)f.ek=TM[e.m].kb;if(hv)buzz([70,30,30]);f.sp={x:e.w?(e.m!=="up"&&e.m!=="mo"?Math.min(S.e.x+6,S.p.x+(e.m==="hv"?97:99)):S.p.x+84):S.p.x+26,y:TC.F-(e.m==="up"||e.m==="mo"?170:e.m==="hv"?118:e.w?157:142),t:0,b:e.m[0]!=="j"};if(e.m==="gl"){tfGh(e.kb);f.wf=[0,.03,.6];f.sh=q?0:2;}tfPop(e.w,"−"+Math.max(1,Math.round(e.d)),e.w?(e.m[0]==="j"?"":"hi"):"lo");}
    else if(e.t==="block"){play("blip",2);buzz(12);f.sp={x:e.w?S.e.x-30:S.p.x+40,y:TC.F-130,t:0,g:1};if(e.m==="gl"){f.hs=q?0:.1;tfGh(e.kb,1);}tfPop(e.w,"parato","gd");if(e.w&&!f.tp){f.tp=1;f.tip="G ha parato e sta per rispondere: tieni premuto.";f.tt=2.6;}}
    else if(e.t==="perfect"){play("coin");buzz([20,30,20]);f.hs=q?0:.1;f.sp={x:S.p.x+40,y:TC.F-130,t:0,g:1,b:1};if(e.m==="gl"){tfGh(e.kb,1);f.gp=1;}tfPop(0,"Parata perfetta!","gd");f.tip="G è scoperta: attacca!";f.tt=1.4;}
    else if(e.t==="vary"){f.tip="Dopo tre pugni si copre: striscia verso di lei.";f.tt=2.6;f.tp=1;}
    else if(e.t==="free"){f.tip="G si è liberata. Dopo una parata perfetta o una schivata non ci riesce.";f.tt=3.2;f.tp=1;}
    else if(e.t==="broke"){play("undo");tfPop(0,"Guardia rotta","lo");}
    else if(e.t==="miss"){if(!e.w){play("blip",14);tfPop(0,"Schivato!","gd");f.tip="G è scoperta: attacca!";f.tt=1.2;}}
    else if(e.t==="tired"){f.tip="Sei senza fiato: aspetta un attimo.";f.tt=1.3;}
    else if(e.t==="charge"){f.cg=0;f.tip="";play("blip",4);if(!q)setTimeout(()=>{if(tf===f&&f.ph==="play"&&f.S.p.m==="mo")buzz([14,16,18,14,22,14,26,12,30,12,34,12,38,10,44,10,50,10,54]);},540);}
    else if(e.t==="tell"){f.al={m:e.m,t:0};play("blip",e.m==="gh"?16:10);}
    else if(e.t==="combo")tfPop(1,"Combo!","hi");
    else if(e.t==="super")tfTurn();
    else if(e.t==="ko"){play("ko");buzz([60,40,160]);f.ph="over";f.pt=0;f.dn=e.w;tfBig("K.O.",1400);}
    else if(e.t==="time"){play("ko");f.ph="over";f.pt=0;f.dn=-1;tfBig("Tempo!",1400);}
  }
}
/* la borsetta è arrivata: la scintilla sta dov'è lei e la spinta si vede solo dopo il fermo immagine */
function tfGh(kb,b){const f=tf,S=f.S,P=TF_GP[f.gc-16],X=S.e.x-P[0];f.gv=.45;f.gb=b;f.go=calm()?0:.05;f.pe=calm()?0:b?Math.max(0,kb-4):kb+Math.max(-6,Math.min(6,X-17-S.p.x-kb));f.sp={...f.sp,x:b?S.p.x+f.pe+26:X-8,y:TC.F+(b?-186:P[1])};} /* go: il gioco aggiunge un fermo immagine, il ritorno ne recupera metà */
/* orologio del disegno: segue la mossa e, se il colpo è andato o è stato parato, finisce il gesto con calma */
function tfGv(dt){
  const f=tf,S=f.S,e=S.e;if(e.m==="gl"&&f.ph==="play"){if(!e.hit)f.gc=tfGc(e.x-S.p.x);if(f.gv==null||e.t<f.gv-.1)f.gp=f.go=f.gb=0;f.gv=e.t;return;}
  if(f.gv==null)return;if(e.m&&e.m!=="gl"||e.guard||!["play","over","ult"].includes(f.ph)||f.ph==="over"&&f.dn===1||(f.gv+=dt)>=TF_GE-(f.go||0))f.gv=null;
}
/* ---- combo completa: tutto si ferma, la scena gira, il colpo finale lo lancia il giocatore ---- */
function tfTurn(){
  const f=tf,had=tfWide();f.ph="turn";f.rdy=f.ask=false;f.pt=0;f.mn=1110;f.x0=f.S.p.x;f.ex=f.S.e.x;f.hs=calm()?0:.13;f.sh=calm()?0:8;f.fl=calm()?0:.09;f.t0=performance.now();f.S.mv=0;f.S.p.q=[];f.S.p.want=false;tfP.clear();f.tip="";play("fight");buzz([40,40,40,40,140]);
  tfBig("Combo!",900);
  setTimeout(()=>{if(tf!==f||f.ph!=="turn"&&f.ph!=="pause")return;tfSpin(had);f.rdy=true;},150);
}
function tfSpin(had){
  const f=tf;f.wide=true;tfLay();tfHud();const r=$("#gf-r");
  if(tfRot()&&!had&&!calm()&&r.animate){const k=innerWidth/innerHeight;r.animate([{transform:`rotate(0deg) scale(${k})`},{transform:"rotate(90deg) scale(1)"}],{duration:620,easing:"cubic-bezier(.3,.9,.3,1)"});}
}
function tfLaunch(){const f=tf;if(f.ph!=="turn"||!f.ask)return;f.turn=(performance.now()-f.t0)/1000;f.ask=false;$("#gf-q").hidden=true;f.S.p.m=null;f.ph="cine";f.cu=false;f.pt=0;f.cd=0;f.ex=f.S.e.x;f.px=f.S.p.x;play("blip",6);buzz(30);}
/* ---- ultimate: si tiene premuto il pulsante, il tempo si ferma, una piccola scossa la lancia ---- */
let tfMt=-1e9,tfMg=null;
function tfMot(e){
  const a=e.acceleration,b=e.accelerationIncludingGravity;let m=null;
  if(a&&typeof a.x==="number")m=Math.hypot(a.x,a.y||0,a.z||0);
  else if(b&&typeof b.x==="number"){const v=[b.x,b.y||0,b.z||0];if(!tfMg)tfMg=v;tfMg=tfMg.map((g,i)=>g*.85+v[i]*.15);m=Math.hypot(...v.map((x,i)=>x-tfMg[i]));} /* telefoni che danno solo il dato con la gravità */
  if(m===null)return;tfMt=performance.now();if(tf&&tf.ph==="ult")tfShake(m);
}
function tfAsk(){try{const D=window.DeviceMotionEvent;if(D&&typeof D.requestPermission==="function")Promise.resolve(D.requestPermission()).catch(()=>{});}catch(_){}} /* iPhone chiede il permesso, e solo dentro un tocco */
const tfCan=()=>{const f=tf;return!f.lab&&f.ph==="play"&&!f.wide&&f.S.u>=1&&!f.S.used&&f.S.p.m!=="mo";};
function tfArm(p){
  const f=tf,S=f.S;if(!tfCan())return;p.m="ult";p.uy=p.cy;f.ph="ult";f.ut=performance.now();f.un=0;f.uc=0;f.pk=0;f.ug=0;f.uk=1;f.sth=3.5;S.mv=0;S.p.q=[];tfAct(S,"gOff");
  try{navigator.vibrate&&navigator.vibrate(0);}catch(_){} /* il motorino acceso sembrerebbe una scossa */
  play("blip",2);tfHud();clearTimeout(f.bt);const b=$("#gf-b");const su=performance.now()-tfMt<700;b.className="gfb ut"+(su?"":" u-sw");b.textContent=su?"Scuoti!":"Striscia in su!";b.hidden=false;reGo(b,"go");
}
/* m = quanto si muove il telefono, tolta la gravità (m/s²). Il primo quarto di secondo serve a ignorare la pressione del pollice */
function tfShake(m){
  const f=tf,T=(performance.now()-f.ut)/1000;if(T<.25){if(T>.12)f.un=Math.max(f.un,m);return;}
  f.sth=Math.max(3.5,Math.min(7,f.un*1.3));f.pk=Math.max(f.pk,m);if(m>f.sth){if(++f.uc>=2)tfFire();}else f.uc=Math.max(0,f.uc-.34);
}
function tfHeld(){const f=tf,n=performance.now(),T=(n-f.ut)/1000;f.uk=Math.max(0,Math.min(1,1-(T-.25)/3));if(T>3.25||f.ug&&n>f.ug)tfMiss();}
function tfMiss(){const f=tf;f.ph="play";f.S.u=Math.max(0,f.S.u-.25);$("#gf-b").hidden=true;for(const p of tfP.values())if(p.m==="ult")p.m="done";f.tip="Ultimate: tieni premuto e muovi il telefono.";f.tt=2.4;play("undo");}
function tfFire(){
  const f=tf,S=f.S,p=S.p,e=S.e;if(f.ph!=="ult")return;for(const q of tfP.values())if(q.m==="ult")q.m="done";
  f.shk=f.pk;f.ph="cine";f.cu=true;f.spun=false;f.pt=0;f.cd=0;f.ex=e.x;f.px=p.x;f.ek=0;f.wf=null;f.sp=null;f.al=null;Object.assign(p,{m:null,stun:0,dg:0,guard:false});Object.assign(e,{m:null,stun:0,guard:false});f.tip="";
  f.fl=calm()?0:.09;play("fight");buzz([60,30,120]);tfBig("Ultimate!",800);
}
/* il montante continua da solo: volo a metà velocità mentre la scena gira, poi atterra mezzo passo avanti */
function tfFly(dt){
  const f=tf,S=f.S;if(f.hs>0){f.hs-=dt;return;}
  if(f.mn<1815){f.mn+=dt*1000*(f.mn<1595?.55:1);const k=Math.min(1,(f.mn-1110)/485);S.e.x=Math.min(TC.R,f.ex+64*(1-Math.pow(1-k,2)));S.p.x=f.x0+28*Math.min(1,k);}
  if(!f.ask&&f.rdy&&f.mn>=1700){f.ask=true;$("#gf-q").hidden=false;$("#gf-q").classList.toggle("nr",!tfRot());}
}
/* ---- gesti ---- */
function tfXY(e){const r=tfRot();return r?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];}
function tfFlick(dx,dy){const f=tf;if(f.lab)return;const h=Math.abs(dx)>=Math.abs(dy)*.9;if(f.ph==="turn"){if(f.ask&&(h&&dx>0||performance.now()-f.t0>2500))tfLaunch();return;}if(f.ph!=="play")return;if(h)tfAct(f.S,dx>0?"fwd":"back");else if(dy<0)tfAct(f.S,"up");}
function tfDown(e){if(!tf||tf.lab||e.button>0)return;
  const ub=!tf.wide&&(r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)($("#gf-u").getBoundingClientRect());
  if(tf.ph==="ult"&&tf.ug&&ub){tf.ug=0;tfP.set(e.pointerId,{x:0,y:0,t:0,cx:e.clientX,cy:e.clientY,uy:e.clientY,h:[],m:"ult"});try{$("#gf-g").setPointerCapture(e.pointerId);}catch(_){}return;} /* scuotendo il pollice può staccarsi un istante */
  if(!["play","turn"].includes(tf.ph))return;e.preventDefault();const[x,y]=tfXY(e),t=performance.now();try{$("#gf-g").setPointerCapture(e.pointerId);}catch(_){}tfP.set(e.pointerId,{x,y,t,ox:x,cx:x,cy:y,h:[[t,x,y]],m:null,u:ub,L:tfWide()&&x<$("#gf-r").clientWidth*.44});}
function tfMv(p,v){tf.S.mv=v;}
function tfMove(e){
  const p=tfP.get(e.pointerId);if(!p||!tf)return;const[x,y]=tfXY(e),t=performance.now();p.cx=x;p.cy=y;if(p.m==="ult"){if(t-tfMt>700&&p.uy-y>40)tfFire();return;}p.h.push([t,x,y]);while(p.h.length>2&&t-p.h[0][0]>80)p.h.shift();if(p.m==="done")return;
  const dx=x-p.x,dy=y-p.y,D=Math.hypot(dx,dy),dt=Math.max(1,t-p.t);
  /* strisciata: veloce e decisa, anche se il dito stava già trascinando o parando */
  const a=p.h[0],qx=x-a[1],qy=y-a[2],Q=Math.hypot(qx,qy),qt=Math.max(1,t-a[0]);
  if(p.m===null&&D>=30&&D/dt>=.36||p.m!==null&&Q>=40&&Q/qt>=.7){const u=p.m===null?[dx,dy]:[qx,qy];if(p.m==="walk")tfMv(p,0);if(p.m==="hold")tfAct(tf.S,"gOff");p.m="done";tfFlick(...u);return;}
  /* in su non ci si può spostare: verso l'alto è sempre un montante, anche se il dito va piano */
  if(p.m===null&&dy<=-32&&-dy>Math.abs(dx)*1.1&&dt<800){p.m="done";tfFlick(0,-60);return;}
  const two=tfWide();
  const X=Math.abs(dx);if((p.m===null&&X>(p.u&&tfCan()?26:12)&&X>Math.abs(dy)&&dt>85||p.m==="hold"&&X>26)&&(!two||p.L)){if(p.m==="hold")tfAct(tf.S,"gOff");p.m="walk";p.ox=x-Math.sign(dx)*10;}
  if(p.m==="walk"&&tf.ph==="play"){let d=x-p.ox;if(Math.abs(d)>54){p.ox=x-Math.sign(d)*54;d=Math.sign(d)*54;}tfMv(p,Math.abs(d)<7?0:Math.max(-1,Math.min(1,d/40)));}
}
function tfUp(e){const p=tfP.get(e.pointerId);if(!p||!tf)return;tfP.delete(e.pointerId);if(p.m==="ult"){if(tf.ph==="ult")tf.ug=performance.now()+140;return;}if(p.m==="walk"){tfMv(p,0);const dx=p.cx-p.x,dy=p.cy-p.y;if(performance.now()-p.t<290&&Math.hypot(dx,dy)>=42)tfFlick(dx,dy);return;}if(p.m==="hold"){tfAct(tf.S,"gOff");return;}if(p.m==="done"||e.type==="pointercancel")return;
  const dx=p.cx-p.x,dy=p.cy-p.y,D=Math.hypot(dx,dy),dt=performance.now()-p.t;if(D>=22&&dt<320)tfFlick(dx,dy);else if(D<=16&&dt<280){if(tf.ph==="play")tfAct(tf.S,"tap");}}
function tfHold(t){if(tf.lab)return;for(const p of tfP.values())if(p.u&&p.m===null&&tfCan()){if(t-p.t>250)tfArm(p);}else if(p.m===null&&t-p.t>150&&Math.hypot(p.cx-p.x,p.cy-p.y)<=12){p.m="hold";tfAct(tf.S,"gOn");}}
const TF_K={arrowleft:"L",arrowright:"R",a:"L",d:"R"};
function tfKey(e,dn){if(!tf||!["play","turn","ult"].includes(tf.ph))return;const k=e.key.toLowerCase(),S=tf.S;if(tf.lab&&!TF_K[k])return;if(k==="u"&&!e.repeat){if(dn)tfArm({cy:0});else if(tf.ph==="ult")tf.ug=performance.now()+1;return;}if(tf.ph==="ult"){if(dn&&k==="k")tfFire();return;}if(TF_K[k]){e.preventDefault();S.mv=dn?(TF_K[k]==="R"?1:-1):0;return;}if(k==="s"||k==="arrowdown"){e.preventDefault();if(!e.repeat)tfAct(S,dn?"gOn":"gOff");return;}if(!dn||e.repeat)return;const a={j:"tap",k:"fwd",l:"up",i:"back"}[k];if(!a)return;e.preventDefault();if(tf.ph==="turn"){if(a==="fwd")tfLaunch();}else tfAct(S,a);}
/* ---- ciclo ---- */
function tfLoop(t){
  const f=tf;if(!f)return;f.raf=requestAnimationFrame(tfLoop);let dt=Math.min(.05,Math.max(0,(t-(f.lt||t))/1000));f.lt=t;if(f.lab){f.dr=dt;dt*=f.sl;if(document.hidden&&f.S&&tbP){f.S.mv=0;tbP=null;}tbSee();tbDraw(f.dr);}if(f.ph!=="ult")f.at=(f.at||0)+dt;
  if(document.hidden&&!f.lab&&(f.ph==="play"||f.ph==="ult")){tfBack();return;}
  if(f.ph==="ult"){tfHeld();tfHud();}
  else if(f.ph!=="pause"){f.pt=(f.pt||0)+dt;const S=f.S;
    if(f.ph==="intro"&&f.pt>.8)f.ph="play";
    if(f.lab){tbMossa(dt);tbG(dt);tfStep(S,f.hs>0?0:dt);}else if(f.ph==="play"){tfHold(performance.now());if(f.hs>0)f.hs-=dt;else{f.ac=(f.ac||0)+dt;while(f.ac>=1/60&&f.ph==="play"){f.ac-=1/60;tfStep(S,1/60);if(S.ev.length)tfEv();if(f.hs>0){f.ac=0;break;}}}}
    else if(f.ph==="turn")tfFly(dt);
    else if(f.ph==="cine")tfCine(dt);
    else if(f.ph==="over"&&f.hs>0)f.hs-=dt; /* il colpo del K.O. finisce il suo gesto */
    else if(f.ph==="over"&&f.pt>1.7&&$("#gf-m").hidden){tfSave();tfCard("end");}
    if(f.sp&&(f.sp.t+=dt)>.22)f.sp=null;if(f.al&&(f.al.t+=dt)>.7)f.al=null;if(f.wf&&(f.wf[1]-=dt)<=0)f.wf=null;if(f.sh)f.sh=Math.max(0,f.sh-dt*22);if(f.fl>0)f.fl-=dt;if(f.ek&&!(f.hs>0)){f.ek*=Math.exp(-dt*13);if(Math.abs(f.ek)<.6)f.ek=0;}
    if(f.pe&&!(f.hs>0)){f.pe*=Math.exp(-dt*13);if(f.pe<.6)f.pe=0;}
    tfGv(f.hs>0?0:dt);if(!(f.hs>0))tfWalk(dt);
    if(f.tt>0&&(f.tt-=dt)<=0)f.tip="";
    const tp=f.ph==="play"?f.tip:"";if(tp!==f._tip){f._tip=tp;$("#gf-i").textContent=tp||"";}
    tfHud();}
  tfDraw();
}
/* passi: le gambe seguono la strada fatta davvero; da fermo chiude il passo e torna in guardia */
function tfWalk(dt){
  const f=tf,p=f.S.p,d=p.x-(f.lx===undefined?p.x:f.lx);f.lx=p.x;const free=f.ph==="play"&&!p.m&&!p.dg&&!p.guard&&!p.stun;
  if(!free){f.wm=false;return;}
  if(p.v&&Math.abs(d)>.002)f.wq=f.at; /* sugli schermi a 120 Hz non tutti i fotogrammi spostano il giocatore: finché cammina le gambe non si fermano */
  if(p.v&&f.at-(f.wq===undefined?-9:f.wq)<.05){if(!f.wm){f.wm=true;f.wk=TF_WK[3]*TF_WL+1;}f.wk+=d;if(d)f.wd=Math.sign(d);}
  else if(f.wm){const k=tfWi(f.wk);if(k>=2&&k<=4)f.wm=false;else f.wk+=(f.wd||1)*dt*330;}
}
function tfSave(){const P=pgOf(),ar=P.ar||(P.ar={b:0,n:0,w:0}),o=ar.tn||(ar.tn={n:0,w:0,s:0});o.n++;if(tf.S.over===1)o.w++;o.s+=tf.S.s.sup;saveState();}
/* colpo finale: 0-0,45 carica, poi scatto, impatto, volo e ripresa */
function tfCine(){
  const f=tf,S=f.S,t=f.pt;
  if(!f.cd&&t>=.66){f.cd=tfSuper(S,f.cu);S.ev=S.ev.filter(e=>e.t!=="ko");play("punch");play("ko");buzz([90,30,160]);f.sh=calm()?0:9;tfPop(1,"−"+f.cd,"mx");}
  if(t<.5)S.p.x=f.px;else if(t<.66)S.p.x=f.px+(f.ex-114-f.px)*((t-.5)/.16);else{S.p.x=f.ex-114;const k=Math.min(1,(t-.8)/.55),to=Math.min(TC.R,f.ex+190);if(t>.8)S.e.x=f.ex+(to-f.ex)*(1-Math.pow(1-k,2));}
  if(f.cu&&!S.over&&!f.spun&&t>=1.45){f.spun=true;f.cx=null;tfSpin(tfWide());} /* l'ultimate finisce con la scena che gira */
  if(t>(S.over?1.7:2.35)){f.cu=false;if(S.over){play("ko");f.ph="over";f.pt=0;f.dn=1;tfBig("K.O.",1400);}else{f.ph="play";S.t+=1;f.tip=tfRot()||tfWide()?"Pollice sinistro: muovi. Pollice destro: colpisci.":"";f.tt=3.6;}}
}
function tfDraw(){
  const f=tf,A=tfA,c=$("#gf-c");if(!A||!f.S||!c.width||!f.vw)return;const g=c.getContext("2d"),S=f.S,p=S.p,e=S.e,W=f.vw,H=f.vh,q=calm(),cine=f.ph==="cine",t=f.pt;
  const mid=f.ph==="play"&&p.m==="mo"?p.x+(p.t<1.04?32:44):(p.x+(f.pe||0)+e.x-(f.ek||0))/2-(f.gv>.44||p.stun?10:4)-(p.m==="hv"?12:0),want=Math.max(0,Math.min(TC.W-W,mid-W/2));f.cx=f.cx===null||f.cx===undefined?want:f.hs>0&&f.ph==="play"?f.cx:f.cx+(want-f.cx)*(cine?.12:.16);
  /* al banco la telecamera segue solo il giocatore: lo scarto cambia piano, così lui sullo schermo non trema */
  if(f.lab){const o=p.x-Math.max(0,Math.min(TC.W-W,p.x+((D,M)=>Math.min(D/2,Math.max(16,M-Math.max(0,D-2*M-24)*.35)))(e.x-p.x,W/2-66)*(f.mk&&f.mk.h===false&&f.mk.t>TB_MO[f.mk.k].im+20?TB_MO[f.mk.k].cv||1:1)-W/2));f.co=f.co===undefined?o:f.co+(o-f.co)*(1-Math.exp(-(f.dr||0)*7));f.cx=Math.max(0,Math.min(TC.W-W,Math.round(p.x)-Math.round(f.co)));}
  const cx=Math.round(f.cx),cy=tfCy();
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  const sx=f.sh?Math.round((Math.floor(f.at*30)%2?1:-1)*f.sh):0;let z=1;
  if(cine&&!q){z=t<.5?1+.16*Math.min(1,t/.3):t<.95?1.16:Math.max(1,1.16-(t-.95)*.4);const fx=(t<.5?p.x+30:e.x-20)-cx,fy=TC.F-150-cy;g.translate(fx,fy);g.scale(z,z);g.translate(-fx,-fy);}
  g.translate(-cx+sx,-cy);g.drawImage(A.bg,0,0);
  const ch=f.ph==="ult"?.6:f.ph==="play"&&p.m==="mo"?Math.min(.42,p.t*.6):0;
  if(ch||f.ph==="turn"||cine&&t<1.2){g.fillStyle=`rgba(8,8,20,${ch||(f.ph==="turn"?Math.min(.55,.42+t*.4):0)||t<.95?.62:.62*(1.2-t)/.25})`;g.fillRect(cx-60,cy-60,W+120,H+120);}
  /* linee di velocità */
  if(cine&&t<.95){g.fillStyle="#fff";for(let i=0;i<26;i++){const y=cy+((i*53)%H),L=60+(i*37)%150,v=q?0:(f.at*(900+i*60))%(W+260);g.globalAlpha=.16+(i%4)*.1;g.fillRect(cx+W+60-v,y,L,1+(i%3===0?2:0));}g.globalAlpha=1;}
  /* posa del giocatore: foglio, fotogramma, spostamento, vibrazione, scia */
  const Y=A.H,mine=()=>{
    const m=p.m,T=p.t,o={s:Y.me,i:0,x:0,y:0,l:0,r:0,v:0,ar:-1,gh:0};
    if(f.mk&&Y[f.mk.k]){const k=f.mk,M=TB_MO[k.k];o.s=Y[k.k];o.i=tfAt(M.at.concat(k.h===null?[]:k.h?M.ok:M.vu),k.t);o.om=M.om[o.i];if(k.h===false)o.sc=M.sc[o.i];return o;}
    if(cine){if(t>=.5&&t<1.05){o.s=Y.pj;o.i=t<.64?0:1;o.gh=t<.9;}else if(t<.5)o.r=-.07;return o;}
    if(f.ph==="turn"||m==="mo"){ /* montante caricato */
      const n=f.ph==="turn"?f.mn:T*1000,k=tfAt(TF_MO,n),u=Math.max(0,Math.min(1,(n-1110)/485)),L=24*Math.max(0,Math.min(1,(n-1040)/57));
      o.x=L*(1-u);if(k<0)return o;o.s=Y.mo;o.i=k;o.l=36*tfHop((n-1195)/415);o.y=Math.min(TF_GI[k]||0,o.l);if(n>=540&&n<1040&&!q)o.v=(Math.floor((n-540)/22)%2?1:-1)*(1.7+1.6*(n-540)/500);
      o.ar=n>=1093&&n<1140?0:n>=1200&&n<1255?1:-1;return o;}
    if(m==="up"){const M=TM.up,k=tfAt(TF_UP,T),h=(T-.31)/.33,D=Math.max(0,Math.min(44,e.x-(f.ek||0)-p.x-80));o.s=Y.mo;o.i=k;o.l=28*tfHop(h);o.y=Math.min(TF_GI[k]||0,o.l);o.x=D*Math.max(0,Math.min(1,(T-.155)/.045))*(1-Math.max(0,Math.min(1,h)));o.ar=T>=.185&&T<.25?0:T>=.31&&T<.355?1:-1;return o;}
    if(m==="hv"){const M=TM.hv,k=tfAt(TF_KC,T);o.s=Y.kc;o.i=k;o.x=48-48*Math.min(1,T/M.s);o.gh=T>=M.s&&T<M.s+.05;return o;} /* il corpo avanza di mezzo passo mentre carica */
    if(m){const M=TM[m],k=T<M.s?-.2*Math.min(1,T/M.s*1.4):T<M.s+M.a?1:Math.max(0,1-(T-M.s-M.a)/M.r);o.s=Y.pj;o.i=T<.02?2:T<M.s?0:T<M.s+M.a+M.r*.5?1:2;o.x=M.lu*k;return o;}
    if(p.stun){const h=f.hs>0;o.x=h?0:-3;o.r=-(p.sk?.1*Math.min(1,p.stun/p.sk+.2):.06)*(h?.25:1);o.i=4;return o;} /* nel fermo immagine la testa resta contro il colpo, poi scatta indietro */
    if(p.dg){const k=tfAt(TF_SC,TC.DG-p.dg);if(k>=0){o.s=Y.sc;o.i=k;}return o;}
    if(p.guard){o.s=Y.gu;o.i=p.gt<.05?0:1;f.gu=f.at;return o;}
    if(f.at-(f.gu||-9)<.055){o.s=Y.gu;return o;}
    if(f.wm&&!q){o.s=Y.wa;o.i=tfWi(f.wk);return o;}
    f.idl=true;let ms=(f.at-f.i0)*1000%TF_LEN,k=0;if(q||S.over)k=0;else while(ms>=TF_SEQ[k][2]){ms-=TF_SEQ[k][2];k++;}o.i=TF_SEQ[k][0];o.l=TF_SEQ[k][1];return o;};
  /* G: la borsettata è quella vera, le altre mosse usano ancora la posa d'attesa */
  const hers=()=>{const a=e,M=a.m&&TM[a.m],o={s:A.g[0],x:0,y:0,l:0,r:0,gh:0};
    if(f.ph==="turn"){const n=Math.max(0,(f.mn-1110)/485);if(n<1&&n>0){o.l=54*Math.sin(Math.PI*n);o.r=.34*Math.sin(Math.PI*n);}else if(!n)o.r=.12;else o.r=.03*Math.sin(f.at*5);return o;}
    if(f.gv!=null){o.s=Y.gb;o.i=tfGi(f.gv+(f.hs>0?0:f.go||0),f.gc,f.gb);if(f.gp)o.r=.06*Math.min(1,Math.max(0,f.gv-.45)/.12);return o;}
    if(M&&a.m!=="gl"){const k=a.t<M.s?-.16*Math.min(1,a.t/M.s*1.4):a.t<M.s+M.a?1:Math.max(0,1-(a.t-M.s-M.a)/M.r);o.x=-M.lu*k;o.r=-(k>0?.09:.06)*k;o.gh=k>.6;}
    else if(a.stun){const b=f.ek>4?1.9:1;o.x=3*b;o.r=a.sk?.1*b*Math.min(1,a.stun/a.sk+.2):.06;if(a.stun>1)o.r=.03*Math.sin(f.at*5);else if(f.hs>0)o.r*=.3;}
    else if(a.guard)o.x=4;
    else{o.s=A.g[q?0:Math.floor(f.at/1.3)%2];if(Math.abs(a.go)&&a.got>0&&!q)o.l=Math.abs(Math.sin(f.at*11))*3;}
    return o;};
  const sh=(x,rx,l)=>{g.fillStyle="rgba(10,12,28,.34)";rx=Math.max(rx*.55,rx-l*.8);const a=Math.max(2.5,5-l*.12);g.beginPath();g.ellipse(x,TC.F-1,rx,a,0,0,7);g.fill();g.beginPath();g.ellipse(x,TC.F-1,rx*.8,a*.6,0,0,7);g.fill();};
  const cel=(s,i,x,y,r,al)=>{i=i||0;const C=s.c||99;g.save();if(al)g.globalAlpha=al;g.translate(Math.round(x),Math.round(y));if(r)g.rotate(r);g.drawImage(s.im,s.w*(i%C),s.h*Math.floor(i/C),s.w,s.h,-s.a,-s.h,s.w,s.h);g.restore();};
  /* a carica piena trema tutto tranne i piedi: fasce di righe, sempre meno verso terra */
  const trema=(s,i,x,y,v)=>{x=Math.round(x)-s.a;y=Math.round(y)-s.h;for(const[a,b,w]of[[0,172,1],[172,184,.9],[184,196,.65],[196,208,.4],[208,220,.15],[220,240,0]])g.drawImage(s.im,s.w*i,a,s.w,b-a,x+Math.round(v*w),y+a,s.w,b-a);};
  /* il saltello riparte sempre da terra quando torna in guardia */
  const io=()=>{f.idl=false;f.i0=f.i0||0;const o=mine();if(!f.idl)f.i0=f.at;return o;};
  const one=w=>{
    const a=w?e:p,P=w?hers():io(),by=w?TC.F+1:TC.F+6;let x=a.x+P.x-(w?f.ek||0:-(f.pe||0)),y=by+P.y-P.l,r=P.r;
    if(cine&&w&&t>=.8){const k=Math.min(1,(t-.8)/.55);y-=Math.sin(k*Math.PI)*46;const L=t<2||S.over?1:Math.max(0,1-(t-2)/.3);r=1.45*k*L;x-=92*k*L;}
    if(f.ph==="over"&&f.dn===w){const k=q?1:Math.min(1,f.pt/.5);r=(w?1:-1)*1.5*k;x-=(w?1:-1)*92*k;y-=Math.sin(k*Math.PI)*20;}
    if(!w){const t=P.om||[0,62],o=f.om||(f.om=[0,62]),k=1-Math.exp(-(f.lab?f.dr*f.sl:.017)*45);o[0]+=(t[0]-o[0])*k;o[1]+=(t[1]-o[1])*k;} /* l'ombra segue i piedi senza saltare */
    sh(a.x+P.x*.9+(w?0:f.om[0])-(w?f.ek||0:1-(f.pe||0)),w?42:f.om[1],P.l);
    /* scia della borsetta mentre schiocca */
    if(w&&P.s===Y.gb&&P.i>16&&P.i<21&&f.gv<.46&&!q){const L=TF_GP.slice(Math.max(0,P.i-18),P.i-15).map(c=>[x-c[0],by+c[1]]),n=12,up=[],dn=[];for(let j=0;j<=n;j++){const u=j/n*(L.length-1),k=Math.min(L.length-2,Math.floor(u)),v=u-k,A0=L[k],B0=L[k+1],X=A0[0]+(B0[0]-A0[0])*v,Z=A0[1]+(B0[1]-A0[1])*v,dx=B0[0]-A0[0],dy=B0[1]-A0[1],h=Math.hypot(dx,dy)||1,W2=1+10*j/n;up.push([X-dy/h*W2,Z+dx/h*W2]);dn.unshift([X+dy/h*W2,Z-dx/h*W2]);}
      g.fillStyle="rgba(226,232,246,.34)";g.beginPath();[...up,...dn].forEach((c,j)=>j?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]));g.fill();}
    if(P.ar>=0&&!q)cel(Y.ar,P.ar,x,y,0);if(P.sc&&!q)cel(Y.cg,P.sc,x,y,0); /* scia della gamba che passa oltre il bersaglio */
    if(P.gh&&!q)for(let i=3;i>0;i--)cel(P.s,P.i,x-(w?-1:1)*i*(cine?26:9),y,r,.13*(4-i));
    if(P.v)trema(P.s,P.i,x,y,P.v);else cel(P.s,P.i,x,y,r);
    if(f.wf&&f.wf[0]===w&&!q){if(w)cel(A.gw,0,x,y,r,.75);else if(P.s===Y.me)cel(A.mw,P.i,x,y,r,f.wf[2]||.75);}
    if(a.guard){const s=w?-1:1;g.strokeStyle="rgba(120,215,255,.9)";g.lineWidth=3;g.beginPath();g.arc(a.x+s*14,TC.F-112,58,w?Math.PI-.75:-.75,w?Math.PI+.75:.75);g.stroke();g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=1;g.stroke();}
    if(w&&(e.stun>1&&!cine&&f.ph!=="over")&&p.m!=="mo"&&!(f.ph==="turn"&&f.mn<1595))for(let i=0;i<4;i++){const an=f.at*3+i*1.57;g.fillStyle="#ffd000";g.fillRect(Math.round(e.x+Math.cos(an)*26)-2,Math.round(TC.F-246+Math.sin(an)*7)-2,5,5);}
  };
  const av=f.gv!=null&&f.gv>.3;one(av?0:1);one(av?1:0); /* la borsetta passa davanti a chi la prende */
  /* poltrona in primo piano, più trasparente se ci passi dietro */
  g.globalAlpha=p.x<372&&f.ph!=="menu"?.55:1;g.drawImage(A.fg,208,228);g.globalAlpha=1;
  /* avviso prima del colpo di G */
  if(f.al&&e.m&&!e.hit){const h=f.al.m==="gh",hi=TC.F-288>cy,x=Math.round(e.x)-(hi?4:h?68:58),y=TC.F-(hi?284:226);g.fillStyle="#0b0b12";g.fillRect(x-3,y-3,h?25:14,33);g.fillStyle=h?"#ff2a2a":"#ffd000";for(const d of h?[0,11]:[0]){g.fillRect(x+d,y,8,17);g.fillRect(x+d,y+20,8,7);}}
  /* scintille */
  if(f.sp){const s=f.sp,k=s.t/.22,n=s.b?10:7;for(let i=0;i<n;i++){const an=i/n*6.28+.3,r0=4+k*(s.b?34:20),L=(s.b?13:8)*(1-k)+2;g.strokeStyle=s.g?"#8fe0ff":i%2?"#fff":"#ffd000";g.lineWidth=s.b?4:3;g.beginPath();g.moveTo(s.x+Math.cos(an)*r0,s.y+Math.sin(an)*r0);g.lineTo(s.x+Math.cos(an)*(r0+L),s.y+Math.sin(an)*(r0+L));g.stroke();}}
  if(cine&&t>=.66&&t<.95){const k=(t-.66)/.29,x=f.ex-18,y=TC.F-157;g.lineWidth=7*(1-k)+1;for(const[r,cl]of[[20+90*k,"#fff"],[8+60*k,"#ffd000"],[40*k,"#ff2a2a"]]){g.strokeStyle=cl;g.beginPath();g.arc(x,y,r,0,7);g.stroke();}}
  g.setTransform(1,0,0,1,0,0);if(f.fl>0){g.fillStyle=`rgba(255,255,255,${.7*f.fl/.09})`;g.fillRect(0,0,W,H);}if(cine&&t>=.66&&t<.82&&!q){g.fillStyle=`rgba(255,255,255,${.6*(1-(t-.66)/.16)})`;g.fillRect(0,0,W,H);}
}
function tfBtn(a,b){
  if(a==="tf-open"&&tf&&tf.lab)a="tf-lab"; /* Riprova, se le immagini non si sono scaricate */
  if(a==="tf-open"||a==="tf-lab"){if(tf)tfClose();a==="tf-lab"?tfLab():tfOpen();}else if(a==="tf-x")tfClose();else if(!tf)return;
  else if(a==="tf-p")tfBack();else if(a==="tf-go"){tfAsk();tfStart();}
  else if(a==="tf-sl"){const i=(TF_SL.findIndex(x=>x[0]===tf.sl)+1)%3;tf.sl=TF_SL[i][0];b.textContent="Velocità "+TF_SL[i][1];play("blip",8);}
  else if(a==="tf-res"){tf.ph=tf.was;tfCard();}
  else if(a==="tf-menu"){tf.wide=false;tf.ph="menu";tf.S=tfNew();tfLay();tfHud(true);tfCard("menu");}
  else if(a==="tf-d"){tf.o.d=b.dataset.k;const P=pgOf(),ar=P.ar||(P.ar={b:0,n:0,w:0});ar.tf={d:tf.o.d};saveState();play("blip",8);tf.S=tfNew();tfHud(true);tfCard("menu");const x=$(`#gf-m [data-k="${tf.o.d}"]`);if(x)x.focus({preventScroll:true});}
}
function tfInit(){if(!TF_ON)return;const g=$("#gf-g");g.addEventListener("pointerdown",tfDown);g.addEventListener("pointermove",tfMove);for(const k of["pointerup","pointercancel"])g.addEventListener(k,tfUp);g.addEventListener("contextmenu",e=>e.preventDefault());g.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
  addEventListener("keydown",e=>tfKey(e,true));addEventListener("keyup",e=>tfKey(e,false));addEventListener("resize",()=>{if(tf){tfLay();$("#gf-q").classList.toggle("nr",!tfRot());}});}
function tfDbg(o){const f=tf;if(o&&f&&f.S)Object.assign(f.S.e,o);return f&&{ph:f.ph,wide:f.wide,rot:tfRot(),ask:!!f.ask,vw:f.vw,vh:f.vh,sc:f.sc,turn:f.turn,uc:f.uc,sth:f.sth,pk:f.pk,shk:f.shk,sens:performance.now()-tfMt<700,S:f.S&&{px:f.S.p.x,ex:f.S.e.x,php:f.S.p.hp,ehp:f.S.e.hp,n:f.S.C.n,pm:f.S.p.m,used:f.S.used,over:f.S.over,left:f.S.left,g:f.S.p.guard,mv:f.S.mv,mn:f.mn,wm:!!f.wm,pt:f.S.p.t,dg:f.S.p.dg,u:f.S.u,timed:f.S.timed,est:f.S.e.stun,gv:f.gv,gc:f.gc,em:f.S.e.m,eg:f.S.e.guard,s:f.S.s,fia:f.S.p.fia}};}
let rndT=0;
function roundGo(n){if(calm())return;const r=$("#rnd");r.firstChild.textContent="ROUND "+n;r.hidden=true;void r.offsetWidth;r.hidden=false;clearTimeout(rndT);rndT=setTimeout(()=>{r.hidden=true;},1080);}

