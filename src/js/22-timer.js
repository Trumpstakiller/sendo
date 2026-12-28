/* timer di recupero: da 30 secondi a 5 minuti, a passi di 15; parte da solo quando spunti una serie */
const REST_MIN=30,REST_MAX=300,REST_STEP=15,TK="kaifuku.tmr";
const restOf=()=>Math.max(REST_MIN,Math.min(REST_MAX,parseInt(st.restS,10)||120));
const mmss=x=>{x=Math.max(0,Math.ceil(x));return`${Math.floor(x/60)}:${String(x%60).padStart(2,"0")}`;};
let tmr=null,tmrI=null,tmrDoneT=null,wLock=null,restT=null;
function tmrKeep(){try{tmr?localStorage.setItem(TK,JSON.stringify(tmr)):localStorage.removeItem(TK);}catch(e){}}
function tmrLoad(){try{const o=JSON.parse(localStorage.getItem(TK)||"null");tmr=o&&o.end>Date.now()-60e3&&!o.fired?o:null;}catch(e){tmr=null}tmrRun();}
/* Il recupero è un "brano": silenzio lungo quanto la pausa e poi la sveglia. Il telefono lo mostra tra le notifiche con il conto alla rovescia
   e lo suona anche se l'app non è in primo piano. Con i suoni dell'app spenti il brano resta muto. */
const RING_S=30;
function ringAt(t){const u=t%1;for(let b=0;b<4;b++){const d=u-b*0.16;if(d>=0&&d<0.1){const a=Math.min(1,d/0.004,(0.1-d)/0.012);return a*(0.72*Math.sin(2*Math.PI*1760*t)+0.24*Math.sin(2*Math.PI*3520*t));}}return 0;}
const ring={src:null,gain:null,buf:null};
function ringStart(sec=RING_S){const c=audioCtx();if(!c)return;ringStop();const go=()=>{try{
    if(!ring.buf){const n=c.sampleRate,b=c.createBuffer(1,n,n),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=ringAt(i/n);ring.buf=b;}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=ring.buf;s.loop=true;g.gain.value=0.7;s.connect(g).connect(c.destination);s.start();s.stop(c.currentTime+sec);ring.src=s;ring.gain=g;}catch(e){}};
  if(c.state==="running")go();else c.resume().then(()=>{if(tmr&&tmr.fired)go();}).catch(()=>{});}
function ringStop(){if(ring.src){try{ring.src.stop()}catch(e){}ring.src=null;}}
/* brano per la notifica */
const med={el:null,url:null,quiet:0,want:false,last:""};
function medWav(quiet){const sr=8000,nq=Math.round(quiet*sr),nr=(sfxOn()?RING_S:1)*sr,n=nq+nr,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  const one=new Int16Array(sr);if(sfxOn())for(let i=0;i<sr;i++)one[i]=Math.round(32000*ringAt(i/sr));
  for(let i=0;i<nr;i++){const x=one[i%sr];if(x)v.setInt16(44+(nq+i)*2,x,true);}
  /* 30 Hz a −58 dB: non si sente, ma il browser considera la pagina "in riproduzione" e non ne rallenta gli orologi a schermo spento */
  const lo=new Int16Array(sr);for(let i=0;i<sr;i++)lo[i]=Math.round(41*Math.sin(2*Math.PI*30*i/sr));for(let i=0;i<nq;i++)v.setInt16(44+i*2,lo[i%sr],true);
  return new Blob([b],{type:"audio/wav"});}
function medOn(){return!!(med.el&&!med.el.paused&&!med.el.ended);}
function medStart(left){try{medFree();if(!med.el){med.el=new Audio();med.el.preload="auto";med.el.addEventListener("timeupdate",()=>{if(tmr&&med.want)tmrTick();});}
    med.quiet=left;med.url=URL.createObjectURL(medWav(left));med.want=true;med.el.src=med.url;const p=med.el.play();if(p&&p.catch)p.catch(()=>{});medInfo(true);}catch(e){med.want=false;}}
function medSync(force){if(!med.want||!med.el||!tmr||tmr.fired)return;const left=(tmr.end-Date.now())/1000,pos=med.quiet-left;
  if(pos<-0.05){medStart(left);return;}
  if(force||Math.abs(med.el.currentTime-pos)>0.6){try{med.el.currentTime=Math.max(0,pos);}catch(e){}}medInfo(true);}
function medFree(){if(med.el){try{med.el.pause();med.el.removeAttribute("src");med.el.load();}catch(e){}}if(med.url){try{URL.revokeObjectURL(med.url)}catch(e){}med.url=null;}}
function medStop(){if(!med.want)return;med.want=false;med.last="";medFree();try{if(navigator.mediaSession){navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState="none";}}catch(e){}}
let medArt=null;
function medPic(){if(medArt!==null)return medArt;try{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#2447e8";g.fillRect(0,0,256,256);g.strokeStyle="#fff";g.lineWidth=18;g.lineCap="round";g.beginPath();g.arc(128,142,72,0,7);g.stroke();g.beginPath();g.moveTo(128,142);g.lineTo(128,98);g.moveTo(128,142);g.lineTo(160,158);g.moveTo(108,44);g.lineTo(148,44);g.stroke();medArt=c.toDataURL("image/png");}catch(e){medArt="";}return medArt;}
function medInfo(force){const ms=navigator.mediaSession;if(!ms||!med.want||!tmr)return;const left=Math.max(0,(tmr.end-Date.now())/1000),t=tmr.fired?"Recupero finito":"Recupero "+mmss(left);
  if(!force&&t===med.last)return;med.last=t;
  try{if(window.MediaMetadata)ms.metadata=new MediaMetadata({title:t,artist:tmr.lab||"Prossima serie",album:"Sendō",artwork:medPic()?[{src:medPic(),sizes:"256x256",type:"image/png"}]:[]});ms.playbackState="playing";
    if(ms.setPositionState&&!tmr.fired)ms.setPositionState({duration:tmr.dur,playbackRate:1,position:Math.max(0,Math.min(tmr.dur,tmr.dur-left))});}catch(e){}}
function tmrAdj(d){if(!tmr||tmr.fired)return;tmr.end=Math.max(Date.now()+1000,tmr.end+d*1000);tmr.dur=Math.max(tmr.dur,(tmr.end-Date.now())/1000);tmrKeep();medSync(true);tmrTick();}
try{if(navigator.mediaSession){const h=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};
  h("play",()=>{if(med.want&&med.el)med.el.play().catch(()=>{});});h("pause",()=>tmrStop());h("stop",()=>tmrStop());h("seekbackward",()=>tmrAdj(-15));h("seekforward",()=>tmrAdj(15));
  h("seekto",d=>{if(tmr&&!tmr.fired&&d&&d.seekTime>=0)tmrAdj(tmr.dur-d.seekTime-(tmr.end-Date.now())/1000);});}}catch(e){}
function alarmOff(){ringStop();if(tmr&&tmr.fired){medStop();try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}}}
/* a sveglia partita, il primo tocco ovunque nell'app la zittisce */
document.addEventListener("pointerdown",()=>{if(tmr&&tmr.fired){tmr.seen=true;alarmOff();}},{capture:true,passive:true});
/* riaperta l'app a metà recupero, il browser fa ripartire il brano solo dopo un tocco */
document.addEventListener("click",()=>{if(tmr&&!tmr.fired&&!med.want)medStart(Math.max(1,(tmr.end-Date.now())/1000));});
let ringT=null,liteT=null;
function tmrStart(sec,lab){sec=sec||restOf();clearTimeout(tmrDoneT);clearTimeout(ringT);ringStop();medStop();tmr={end:Date.now()+sec*1000,dur:sec,fired:false,lab:lab||"",min:false};tmrKeep();medStart(sec);tmrRun();}
function tmrStop(){clearTimeout(tmrDoneT);clearTimeout(ringT);ringStop();medStop();tmr=null;tmrKeep();tmrRun();}
function tmrMin(on){if(!tmr||tmr.fired)return;tmr.min=on;tmrKeep();tmrTick();}
/* fine recupero sullo schermo: colpo e FIGHT!, poi la sveglia finché non tocchi */
function tmrFight(){if(document.hidden){if(!medOn()){medStop();if(sfxOn())ringStart();}return;}
  medStop();play("fight");if(sfxOn())ringT=setTimeout(()=>{if(tmr&&tmr.fired&&!tmr.seen)ringStart(RING_S-1);},1500);}
function tmrRun(){clearInterval(tmrI);tmrI=null;if(tmr&&!tmr.fired)tmrI=setInterval(tmrTick,250);wakeSet(!!tmr&&!tmr.fired);tmrTick();}
async function wakeSet(on){try{if(on&&!wLock&&navigator.wakeLock&&!document.hidden){wLock=await navigator.wakeLock.request("screen");wLock.addEventListener("release",()=>{wLock=null;});}else if(!on&&wLock){const w=wLock;wLock=null;await w.release();}}catch(e){wLock=null;}}
function tmrTick(){const el=$("#tbar"),big=$("#tfs"),fg=$("#fgt"),B=document.body.classList;if(!el)return;
  if(!tmr){el.hidden=big.hidden=true;if(!fg.classList.contains("lite"))fg.hidden=true;B.remove("tmr-on","tfs-on");return;}
  const left=(tmr.end-Date.now())/1000;
  if(left<-60){tmrStop();return;}
  if(left<=0&&!tmr.fired){tmr.fired=true;tmrKeep();clearInterval(tmrI);tmrI=null;wakeSet(false);
    tmrFight();medInfo(true);if(sfxOn())try{navigator.vibrate&&navigator.vibrate(Array(8).fill([400,600]).flat())}catch(e){}
    if(tmr.min){fg.classList.add("lite");fg.hidden=false;clearTimeout(liteT);liteT=setTimeout(()=>{fg.hidden=true;fg.classList.remove("lite");},1700);}
    tmrDoneT=setTimeout(()=>{if(tmr&&tmr.fired)tmrStop();},RING_S*1000);}
  else if(!tmr.fired)medInfo(false);
  const w=Math.max(0,Math.min(100,(1-left/tmr.dur)*100))+"%";
  el.hidden=!tmr.min;B.toggle("tmr-on",!!tmr.min);B.toggle("tfs-on",!tmr.min);
  big.hidden=tmr.min||tmr.fired;
  if(tmr.fired&&!tmr.min){fg.classList.remove("lite");$("#fg-l").textContent=tmr.lab||"Prossima serie";fg.hidden=false;}
  if(!big.hidden){$("#tf-t").textContent=mmss(left);$("#tf-i").style.width=w;big.classList.toggle("low",left<=10);$("#tf-n").hidden=!tmr.lab;$("#tf-l").textContent=tmr.lab||"";}
  $("#tb-x").textContent=tmr.fired?"Ferma":"✕";el.classList.toggle("end",!!tmr.fired);
  $("#tb-l").textContent=tmr.fired?"Recupero finito":"Recupero";
  $("#tb-t").textContent=tmr.fired?"Prossima serie!":mmss(left);
  $("#tb-i").style.width=w;}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&tmr){if(!tmr.fired)medSync(false);tmrRun();}});
