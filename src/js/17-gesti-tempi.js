/* ---------- Combattimento a gesti (prototipo) ----------
   Verticale con un pollice; quando la combo si completa la scena gira di 90° e si finisce in orizzontale con due pollici. */
const TF_ON=!!APP; /* versioni installate, ufficiale e di prova: le immagini stanno insieme all'app */
let tf=null,tfA=null;const tfP=new Map();
const TF_SEQ=[[0,0,120],[1,0,80],[2,0,50],[2,4,50],[2,6,60],[3,6,50],[3,3,50],[4,0,90],[5,0,120]],TF_LEN=TF_SEQ.reduce((a,x)=>a+x[2],0),TF_ST=["●","●","●","→","↑"];
function tfLoad(){
  if(tfA&&(!tf||!tf.lab||tfA.H.dd))return Promise.resolve(tfA);const im=n=>new Promise((y,n2)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n2;i.src="lotta/"+n+".webp";});
  const cv=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),c);return c;},wh=c=>cv(c.width,c.height,g=>{g.drawImage(c,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);});
  /* fogli: nome, larghezza di un fotogramma, dove sta il lottatore dentro il fotogramma */
  const F={me:["saltello",126,61],pj:["pugno",176,73],kc:["calcio2",204,101],gu:["guardia",128,63],wa:["camminata",148,71],mo:["montante",162,95],sc:["schivata",150,73],ar:["scia",68,-7],gb:["borsettata",199,145],...(tf&&tf.lab?{cg:["calciogirato",284,112],dd:["diretto",172,64]}:{})},K=Object.keys(F);
  return Promise.all([im("palestra"),im("poltrona"),...K.map(k=>im(F[k][0]))]).then(([bg,fg,...L])=>{
    const H={};K.forEach((k,i)=>H[k]={im:L[i],w:F[k][1],a:F[k][2],h:240});H.gb.c=8;if(H.cg)H.cg.c=12;
    const me=H.me,mw={im:wh(cv(me.im.width,240,g=>g.drawImage(me.im,0,0))),w:me.w,a:me.a,h:240},
    /* G in attesa: il primo disegno della borsettata; nel respiro scende di un punto tutto ciò che sta sopra le ginocchia */
      G=[0,1].map(b=>cv(199,240,g=>{const d=(y,h,q)=>g.drawImage(H.gb.im,0,y,199,h,0,q,199,h);d(0,170-b,b);d(170,70,170);})),sg=c=>({im:c,w:199,a:145,h:240});
    return tfA={bg,fg,H,mw,g:G.map(sg),gw:sg(wh(G[0]))};});
}
/* ---- tempi delle mosse: [da quando in secondi, fotogramma] ---- */
const tfAt=(L,t)=>{let k=L[0][1];for(const x of L){if(x[0]>t)break;k=x[1];}return k;};
const TF_UP=[[0,0],[.04,1],[.08,3],[.125,15],[.158,4],[.18,5],[.2,6],[.31,7],[.37,8],[.43,9],[.5,10],[.56,11],[.63,12],[.7,13]],
TF_MO=[[0,-1],[60,0],[170,1],[300,2],[400,3],[470,14],[540,15],[1040,4],[1071,5],[1097,6],[1200,7],[1265,8],[1325,9],[1410,10],[1500,11],[1575,12],[1665,13],[1785,-1]], /* millesimi: 540-1040 vibra a carica piena, 1110 colpisce */
TF_SC=[[0,-1],[.033,0],[.07,1],[.099,2],[.127,3],[.17,4],[.22,5],[.25,6],[.285,7],[.315,8],[.343,9],[.374,10],[.42,-1]],
TF_KC=[[0,0],[.03,1],[.06,2],[.105,3],[.14,4],[.34,5],[.38,6],[.43,7],[.48,8]],
TF_WK=[0,.041,.082,.1304,.2007,.2785,.3709,.4412,.5116,.5747,.6671,.7375,.8225,.9149],TF_WL=128,TF_GI={7:13,8:14,9:14,10:12,11:5}; /* in volo il disegno è più basso: il salto lo fa il gioco */
/* borsettata di G: gli stessi tempi dell'animazione approvata, a 0,45 la borsetta arriva in faccia */
const TF_GB=[0,2,4,6,7,8,9,10,11,12,13,15,17,19,21,22,23,24,25,26,27,30,32,34,35,36,37,40,41,43,44,46,48,50,51,53,55,57,59].map((q,i)=>[q/60-.004,i]),TF_GE=1.0167,
/* centro della borsetta dal disegno 16 al 20: distanza da G, altezza da terra */
TF_GP=[[14,-159],[38,-170],[67,-180],[96,-190],[134,-188]],
/* c = fin dove arriva: 20 braccio disteso e schiocco; da vicino il viso è già a tiro con la borsetta in mano (19, 18) e la mano rientra senza lasciarla. b = parata: la borsetta si ferma sulle mani e rimbalza */
tfGc=D=>D>=138?20:D>=108?19:18,tfGi=(t,c,b)=>{const k=tfAt(TF_GB,t);if(k<17||k>25)return k;if(c>19)return!b||k<20?k:[22,23,24,25,25,25][k-20];return k<20?Math.min(k,c-1):k<22?c:t<.546?18:t<.579?39:25;}; /* 39 = la mano rientra con la borsetta ancora in pugno */
const tfWi=q=>{const u=((q%TF_WL)+TF_WL)%TF_WL/TF_WL;let k=0;while(k<13&&TF_WK[k+1]<=u)k++;return k;},tfHop=h=>h<=0||h>=1?0:Math.pow(Math.sin(Math.PI*h),.65);
const tfWide=()=>!!tf&&!tf.lab&&(tf.wide||innerWidth>innerHeight*1.12),tfRot=()=>tfWide()&&innerWidth<=innerHeight*1.12;
function tfLay(){
  const f=tf;if(!f)return;const r=$("#gf-r"),w=tfWide(),rot=tfRot(),W=innerWidth,H=innerHeight,lw=rot?H:f.lab?Math.min(W,Math.round(H*.6)):W,lh=rot?W:H;
  $("#gf").classList.toggle("wide",w);Object.assign(r.style,{width:lw+"px",height:lh+"px",left:(W-lw)/2+"px",top:(H-lh)/2+"px",transform:rot?"rotate(90deg)":"none"});
  const c=$("#gf-c"),a=$("#gf-a"),aw=a.clientWidth,ah=a.clientHeight;if(!aw||!ah)return;if(f.lab){tbLay(aw,lh);return;}
  let s=w?Math.max(ah/338,aw/1100):aw/290;let vh=Math.min(404,ah/s),vw=aw/s;if(vh<ah/s-1){s=ah/404;vh=404;vw=aw/s;if(vw<250){s=aw/250;vw=250;vh=Math.min(404,ah/s);}}
  f.vw=Math.round(vw);f.vh=Math.round(vh);f.sc=s;c.width=f.vw;c.height=f.vh;Object.assign(c.style,{width:f.vw*s+"px",height:f.vh*s+"px"});if(f.S){f.S.sep=Math.max(150,Math.min(430,f.vw-90));if(w)f.S.timed=true;} /* il limite di tempo esiste solo con la scena girata */f.cx=null;
}
function tfOpen(){
  if(!TF_ON)return;const d=((pgOf().ar||{}).tf||{}).d;tf={ph:"load",wide:false,o:{d:TG_D[d]?d:"pari"}};pgSee=null;$("#gf").hidden=false;document.documentElement.classList.add("cbo");tfLay();tfHud(true);tfCard("load");tfMt=-1e9;tfMg=null;addEventListener("devicemotion",tfMot);
  tfLoad().then(()=>{if(!tf||tf.ph!=="load")return;tf.ph="menu";tf.S=tfNew();tfLay();tfHud(true);tfCard("menu");tfLoop(performance.now());},()=>{if(tf)tfCard("err");});
}
