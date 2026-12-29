/* ---- banco di prova (solo nella versione di prova): il combattimento verticale ridotto all'osso, le mosse nuove si montano qui una alla volta ---- */
const TF_SL=[[1,"1×"],[.5,"½×"],[.25,"¼×"]],TF_LW=360; /* larghezza della scena: 360 punti sono esattamente 3 o 4 pixel l'uno su uno schermo da 1080 o 1440 */
const SG_NOMI={tap:"Tocco",tap2:"Doppio tocco",hold:"Tieni premuto","→":"Strisciata avanti","←":"Strisciata indietro","↑":"Strisciata in su","↓":"Strisciata in giù",S:"S",O:"Cerchio",V:"V"};
function tfLab(){
  if(!TF_ON)return;tf={ph:"load",lab:true,sl:1,wide:false,o:{d:"pari"}};pgSee=null;$("#gf").hidden=false;$("#gf").classList.add("lab");document.documentElement.classList.add("cbo");
  $("#gf-l").innerHTML=`<div id="gf-pd" class="gfpd"><canvas id="gf-pc" aria-hidden="true"></canvas><b id="gf-pn" role="status"></b><p id="gf-ph"><b>Trascina e tieni</b> per muoverti<br>Tocco, doppio tocco, tieni premuto<br>Strisciata, S, cerchio, V</p></div>`;$("#gf-sl").textContent="Velocità 1×";tbInit($("#gf-pd"));
  tfLay();tfCard("load");tfLoad().then(()=>{if(!tf||tf.ph!=="load")return;const S=tf.S=tfNew();S.lab=true;S.p.x=750;S.e.x=TB_GX;tf.ph="play";tfLay();tfHud(true);tfCard();tfLoop(performance.now());},()=>{if(tf)tfCard("err");});
}
/* scena del banco: ogni punto del disegno è un numero intero di pixel dello schermo; in altezza più di metà va alla scena, il resto al riquadro dei segni */
function tbLay(aw,lh){
  const f=tf,c=$("#gf-c"),a=$("#gf-a"),dp=devicePixelRatio||1,k=Math.max(1,Math.round(aw*dp/TF_LW)),s=k/dp,hd=$("#gf .gfh").offsetHeight;
  f.vw=Math.ceil(aw/s);f.vh=Math.max(260,Math.min(TC.H,Math.floor((lh-hd-Math.max(168,lh*.27))/s)));f.sc=s;a.style.flex=`0 0 ${f.vh*s}px`;c.width=f.vw;c.height=f.vh;Object.assign(c.style,{width:f.vw*s+"px",height:f.vh*s+"px",left:"0",top:"0",bottom:"auto",transform:"none"});
  const r=a.getBoundingClientRect(),q=v=>(Math.round(v*dp)/dp-v)+"px";c.style.left=q(r.left);c.style.top=q(r.top);f.cx=null;
  const p=$("#gf-pc"),b=$("#gf-pd");if(p){p.width=Math.round(b.clientWidth*dp);p.height=Math.round(b.clientHeight*dp);}
}
/* ---- riquadro dei segni ----
   Il dito che trascina e rallenta muove il lottatore; il dito che traccia e si stacca fa un segno. */
let tbP=null,tbT=null;
function tbInit(e){e.addEventListener("pointerdown",tbDown);e.addEventListener("pointermove",tbMove);for(const k of["pointerup","pointercancel"])e.addEventListener(k,tbUp);e.addEventListener("contextmenu",x=>x.preventDefault());e.addEventListener("touchstart",x=>x.preventDefault(),{passive:false});tbP=tbT=null;}
const tbXY=e=>{const r=$("#gf-pd").getBoundingClientRect();return[performance.now(),e.clientX-r.left,e.clientY-r.top];};
function tbDown(e){if(!tf||tf.ph!=="play"||e.button>0||tbP)return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){}const q=tbXY(e);tbP={id:e.pointerId,h:[q],m:null,w:0};$("#gf-ph").classList.add("via");tf.tr={p:tbP.h,t:0};}
/* velocità del dito negli ultimi 80 millesimi, in pixel al millesimo, e spostamento netto */
const tbV=(h,n)=>{let i=h.length-1;while(i>0&&n-h[i-1][0]<=80)i--;const a=h[i],b=h[h.length-1];return{v:sgLen(h.slice(i).map(p=>[p[1],p[2]]))/Math.max(16,n-a[0]),dx:b[1]-a[1],dy:b[2]-a[2]};};
function tbMove(e){
  const p=tbP;if(!p||e.pointerId!==p.id||!tf)return;for(const c of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const q=tbXY(c);q[0]=Math.min(q[0],performance.now());p.h.push(q);}tbSee();
}
/* chiamata a ogni fotogramma: il dito può restare fermo senza mandare eventi */
function tbSee(){
  const p=tbP,f=tf;if(!p||!f||f.ph!=="play")return;const n=performance.now(),a=p.h[0],b=p.h[p.h.length-1],dx=b[1]-a[1],dy=b[2]-a[2],D=Math.hypot(dx,dy),t=n-a[0];
  if(!p.m){
    if(D<12&&t>300&&sgLen(p.h.map(q=>[q[1],q[2]]))<20){p.m="hold";tbDi("hold");return;}
    if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*2&&t>70&&tbV(p.h,n).v<.42){p.m="walk";p.w=n;p.ox=b[1]-Math.sign(dx)*Math.min(40,Math.abs(dx));}
  }
  if(p.m==="hold"&&Math.abs(dx)>20&&Math.abs(dx)>Math.abs(dy)*1.3){p.m="walk";p.w=n;p.ox=b[1]-Math.sign(dx)*12;}
  /* partito come uno spostamento ma il dito scende o sale: è un segno, il lottatore si ferma */
  if(p.m==="walk"&&t<1400&&Math.abs(dy)>34&&Math.abs(dy)>Math.abs(dx)*.6){p.m="segno";f.S.mv=0;tbN("");}
  if(p.m==="walk"){let d=b[1]-p.ox;if(Math.abs(d)>54){p.ox=b[1]-Math.sign(d)*54;d=Math.sign(d)*54;}f.S.mv=Math.abs(d)<7?0:Math.max(-1,Math.min(1,d/40));tbN(f.S.mv>0?"Avanti":f.S.mv<0?"Indietro":"");}
}
function tbUp(e){
  const p=tbP;if(!p||e.pointerId!==p.id)return;tbP=null;if(!tf)return;clearTimeout(tf.nt);tf.nt=setTimeout(()=>{if(tf&&tf.lab&&!tbP){tbN("");$("#gf-ph").classList.remove("via");}},1300);const f=tf,n=performance.now(),h=p.h,a=h[0],b=h[h.length-1],t=n-a[0],w=p.m==="walk";f.S.mv=0;if(f.tr)f.tr.t=.35;if(w)tbN("");
  if(e.type==="pointercancel"||p.m==="hold")return;
  const L=sgLen(h.map(q=>[q[1],q[2]]));
  if(!w&&L<18){if(t<300){const d=tbT&&n-tbT[0]<300&&Math.hypot(b[1]-tbT[1],b[2]-tbT[2])<70;tbT=d?null:[n,b[1],b[2]];tbDi(d?"tap2":"tap");}return;}
  const s=sgTratto(h),Y=h.map(q=>q[2]);
  if(s&&(!w||("SOV".includes(s)?t<1500&&Math.max(...Y)-Math.min(...Y)>44:n-p.w<170&&t<380&&Math.abs(b[1]-a[1])>56))){tbDi(s);return;}
  if(w){const v=tbV(h,n);if(v.v>.8&&Math.hypot(v.dx,v.dy)>=40)tbDi(Math.abs(v.dx)>=Math.abs(v.dy)?v.dx>0?"→":"←":v.dy>0?"↓":"↑");return;} /* scatto deciso alla fine di uno spostamento */
  tbN("Segno non riconosciuto","no");
}
function tbN(t,c){const e=$("#gf-pn");if(e.textContent===t&&!c)return;e.textContent=t;e.className=c||"";}
/* ---- mosse del banco ----
   n nome; at disegni prima del colpo, ok dopo un colpo a segno, vu dopo uno a vuoto: [millesimi da cui parte, disegno]; im quando colpisce; fi quando finisce, a segno e a vuoto;
   ar fin dove arriva; sp dove scoppia la scintilla, avanti e in alto; hs fermo immagine; gi di quanto arretra G; st per quanto resta colpita; om ombra di ogni disegno: spostamento e mezza larghezza; sc disegni con la scia, solo a vuoto; cv quanto la telecamera si riavvicina a lui dopo un colpo a vuoto. */
const TB_GX=900, /* dove sta G */
TB_MO={
  /* 45 disegni, il colpo ripreso da un 4 dan. A segno la gamba si richiude e torna in guardia; a vuoto la gamba attraversa il punto del bersaglio senza rallentare, lui prova a frenarla quando è già oltre e lo slancio lo sbilancia */
  cg:{n:"Calcio girato",im:446,fi:[950,1417],ar:172,sp:[150,186],hs:.16,gi:46,st:.9,cv:.4,
    at:[[0,0],[29,1],[79,2],[113,3],[146,4],[179,5],[213,6],[246,7],[279,8],[313,9],[346,10],[379,11],[396,12],[413,13],[429,14]],
    ok:[[446,15],[529,16],[563,17],[596,18],[629,19],[663,20],[696,21],[729,22],[763,23],[796,24],[829,25],[879,26]],
    vu:[[446,15],[463,17],[479,21],[496,22],[513,23],[529,24],[546,27],[579,28],[613,29],[646,30],[679,45],[729,31],[763,32],[813,33],[846,34],[913,35],[979,36],[1046,37],[1113,38],[1146,39],[1196,40],[1246,41],[1279,42],[1329,43],[1363,44]],
    sc:{"15":46,"17":47,"21":48,"22":49},om:[[0,62],[8,62],[16,52],[16,52],[16,52],[16,52],[12,56],[50,38],[52,38],[55,38],[54,38],[52,38],[50,38],[50,38],[49,38],[48,38],[48,38],[49,38],[50,38],[52,38],[52,38],[52,38],[50,38],[46,38],[34,38],[19,55],[6,62],[24,50],[12,62],[6,62],[4,62],[4,62],[-40,38],[-40,38],[-40,38],[-40,38],[-40,38],[-40,38],[-39,38],[-39,38],[0,60],[6,62],[5,62],[4,62],[0,62],[4,62]]},
  /* 8 disegni: carica, spinta, mezzo colpo, il gomito si apre in due tempi, contatto, rientro. I piedi non si muovono. A vuoto per ora usa gli stessi disegni, senza fermo immagine: manca lo sbilanciamento */
  dd:{n:"Diretto destro",im:182,fi:[449,449],ar:118,sp:[104,157],hs:.12,gi:12,st:.5,
    at:[[0,1],[82,2],[115,3],[149,4],[165,5],[182,6]],
    ok:[[182,6],[232,7],[282,4],[332,3],[382,2]],
    vu:[[182,6],[232,7],[282,4],[332,3],[382,2]],
    sc:{},om:[[0,67],[0,67],[0,67],[0,67],[0,68],[0,68],[-1,69],[-1,69]]}
};
function tbVia(k){const f=tf,p=f.S.p;if(f.mk||p.m)return false;f.mk={k,t:0,h:null};f.S.mv=0;f.wm=false;play("blip",3);return true;}
function tbMossa(dt){
  const f=tf,m=f.mk,S=f.S;if(!m)return;const M=TB_MO[m.k];S.mv=0;if(f.hs>0){f.hs-=dt;return;}m.t+=dt*1000;
  if(m.h===null&&m.t>=M.im){const e=S.e;m.h=e.x-S.p.x<=M.ar;if(m.h){m.t=M.im;f.hs=calm()?0:M.hs;f.sh=calm()?0:7;f.gi=M.gi;e.stun=e.sk=M.st;f.wf=[1,.09];f.sp={x:Math.min(e.x-6,S.p.x+M.sp[0]),y:TC.F-M.sp[1],t:0,b:1};play("punch");buzz([50,30,60]);}else{SND.vento=SND.vento||(()=>{noise(.17,{vol:.08});tone(460,.17,{to:120,vol:.02});});play("vento");buzz(12);}}
  if(m.t>=M.fi[m.h?0:1])f.mk=null;
}
/* G colpita arretra subito dopo il fermo immagine (mezzo corpo per un calcio, un passo corto per un pugno), poi torna piano al suo posto */
function tbG(dt){const f=tf,S=f.S,e=S.e;if(f.hs>0)return;if(e.stun>0)e.x+=(TB_GX+(f.gi||0)-e.x)*(1-Math.exp(-dt*16));else if(e.x>TB_GX)e.x=Math.max(TB_GX,e.x-70*dt);}
/* segno riconosciuto: dice il suo nome e, se c'è già una mossa, la fa partire */
const TB_SG={O:"cg",tap:"dd"}; /* quale segno fa partire quale mossa */
function tbDi(k){const m=TB_SG[k];if(m&&tbVia(m)){tf.segno=k;tbN(TB_MO[m].n,"si");reGo($("#gf-pn"),"go");buzz(k==="tap"?8:16);return;}tf.segno=k;tbN(SG_NOMI[k],"si");reGo($("#gf-pn"),"go");play("blip",k==="tap"?6:12);buzz(k==="tap"?8:16);}
/* scia del dito */
function tbDraw(dt){
  const f=tf,c=$("#gf-pc");if(!c||!f.tr)return;const g=c.getContext("2d"),dp=devicePixelRatio||1;g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,c.width,c.height);
  if(!tbP&&(f.tr.t-=dt)<=0){f.tr=null;return;}
  const P=f.tr.p,w=tbP&&tbP.m==="walk";g.globalAlpha=tbP?1:Math.max(0,f.tr.t/.35);g.lineCap=g.lineJoin="round";
  if(w){const b=P[P.length-1],o=tbP.ox;g.fillStyle="#0b0b12";g.fillRect(o-62,b[2]-9,124,18);g.fillStyle="#ffd000";g.beginPath();g.arc(Math.max(o-54,Math.min(o+54,b[1])),b[2],25,0,7);g.fill();}
  else for(const[l,k]of[[15,"#0b0b12"],[9,"#ffd000"]]){g.strokeStyle=k;g.lineWidth=l;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[1],p[2]):g.moveTo(p[1],p[2]));if(P.length===1)g.lineTo(P[0][1]+.1,P[0][2]);g.stroke();}
  g.globalAlpha=1;
}
