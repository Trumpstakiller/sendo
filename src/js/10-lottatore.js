const pbT={};
function pbLoad(back){
  const kv=back?"r":"d";if(pbT[kv])return pbT[kv];const PD=back?PB_R:PB_D,C="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/~",N="!#%&()*,-.:;=?@[]^_{|}",n=PB_W*PB_H;
  const dec=(t,b)=>{const o=new Uint8Array(n);let i=0,p=0;while(p<t.length){const c=C.indexOf(t[p++]);let k=0,q;while(p<t.length&&(q=N.indexOf(t[p]))>=0){k=k*22+q;p++;}k=k||1;if(c===64)for(;k--;i++)o[i]=b[i];else{o.fill(c,i,i+k);i+=k;}}return o;};
  const b=dec(PD[2]);const S=PD.map((t,i)=>i===2?b:dec(t,b));
  /* zona di ogni pixel; vicino alla spalla la taglia passa per quelle intermedie, così il contorno resta continuo */
  const Z=new Int8Array(n).fill(-1),V=new Int8Array(n);
  for(let y=0;y<PB_H;y++)for(let x=0;x<PB_W;x++){const X=x+36,Y=y+24,i=y*PB_W+x;let z=-1,v=9;
    if(back){const M=X<=95?X:191-X; /* di schiena petto e addome non si vedono */
      if(Y>=181){z=5;v=1+Math.floor((Y-181)/4);}else if(Y>=126)z=4;else if(Y>=62){z=M>73?0:Y<87?2:3;if(z===3)v=1+Math.floor((Y-87)/5);else if(z===0&&Y<80)v=Math.floor((M-74)/4);}
    }else if(Y>=124)z=X<=85?(Y>=181?5:4):(Y>=179?5:4);
    else if(Y>62){z=Y>=100?6:Y<76?0:1;if(X>=105&&Y>=93||X<=78&&Y>=106)z=0;if(X<=74&&Y<86||X>=112&&Y<87)z=2;if(X<=73&&Y>=86||X>=116&&Y>=87)z=3;
      if(X>=74&&X<=99&&Y>=80&&Y<=108&&X-74<(110-Y)*1.6&&X>=150-Y*.75)z=3;
      if(z===3&&(X<=73||X>=116))v=1+Math.floor((Y-86)/5);else if(z===0&&Y<76)v=X<=88?Math.floor((X-74)/5):X>=104?Math.floor((112-X)/4):9;}
    Z[i]=z;V[i]=Math.min(9,v);}
  return pbT[kv]={S,Z,V};
}
const pbRgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];};
function pbTone(sk){ /* pelle: stessa luce, altra tinta */
  if(!sk)return null;const L=c=>c[0]*.3+c[1]*.59+c[2]*.11,A=["#3c1e18","#ae6854","#d88d67","#f6c192","#fbcaa1"].map(h=>L(pbRgb(h))),B=PG_SKIN[sk].map(pbRgb);
  return c=>{const l=L(c);let i=0;while(i<3&&l>A[i+1])i++;const t=Math.max(0,Math.min(1,(l-A[i])/(A[i+1]-A[i])));return[0,1,2].map(j=>Math.round(B[i][j]+(B[i+1][j]-B[i][j])*t));};
}
function pbDraw(o){
  const {S,Z,V}=pbLoad(o.back),n=PB_W*PB_H,t=new Uint8Array(n),q=PB_ZN.map(k=>o.q[k]||1),sh=q[2],OUT=PB_PAL.indexOf("#6a2f23");
  for(let i=0;i<n;i++){const z=Z[i];let e=3;if(z>=0){e=q[z];const v=V[i];if(v<9){const g=z===5?q[4]:sh;e=Math.max(g-v,Math.min(g+v,e));}}t[i]=S[e-1][i];}
  const f=(x,y)=>x>=0&&y>=0&&x<PB_W&&y<PB_H&&t[y*PB_W+x]>0;
  /* via i dentini isolati, poi bordo scuro dove la giunta lascia pelle a contatto con lo sfondo */
  const nb=(x,y)=>{let k=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&f(x+i,y+j))k++;return k;};
  if(o.back)for(let r=0;r<4;r++){const c=[];for(let y=66;y<84;y++)for(const x of[34,35,36,37,38,39,85,84,83,82,81,80])if(f(x,y)&&nb(x,y)<=4&&!(f(x-1,y)&&f(x+1,y)))c.push(y*PB_W+x);for(let y=40;y<52;y++)for(let x=26;x<94;x++)if((x<53||x>66)&&f(x,y)&&!f(x,y-1)&&nb(x,y)<=3)c.push(y*PB_W+x);if(!c.length)break;for(const i of c)t[i]=0;} /* ascelle e trapezio: via i dentini */
  const cut=[];for(let y=40;y<96;y++)for(let x=0;x<PB_W;x++)if(f(x,y)&&nb(x,y)<=2)cut.push(y*PB_W+x);for(const i of cut)t[i]=0;
  const sk=new Set(PB_SKIN),lum=PB_PAL.map(c=>c[1]==="h"||!c?0:pbRgb(c).reduce((a,b)=>a+b,0)),ed=[];
  for(let y=39;y<157;y++)for(let x=0;x<PB_W;x++){const i=y*PB_W+x,z=Z[i];if(z<0||z===4||!sk.has(t[i])||lum[t[i]]<=430)continue;if(!f(x+1,y)||!f(x-1,y)||!f(x,y+1)||!f(x,y-1))ed.push(i);}for(const i of ed)t[i]=OUT;
  if(o.back){const c=[];for(let y=39;y<54;y++)for(let x=28;x<92;x++){const i=y*PB_W+x;if(sk.has(t[i])&&lum[t[i]]<300&&nb(x,y)===8)c.push(i);}const l=PB_PAL.indexOf("#f6c192");for(const i of c)t[i]=l;} /* contorni rimasti dentro il trapezio */
  if(o.shut&&!o.back)for(const[a,b,y]of[[98,103,54],[110,111,55]])for(let X=a;X<=b;X++){const g=i=>(i-24)*PB_W+X-36;t[g(y)]=t[g(y+1)]=PB_PAL.indexOf("#f6c192");t[g(y+2)]=OUT;}
  if(o.bob){ /* respiro: il busto scende, gli addominali si comprimono, i gomiti scendono interi */
    const d=o.bob,a=t.slice();for(let y=0;y<(o.back?126:98)+d;y++)for(let x=0;x<PB_W;x++){const L=o.back?x<30||x>89:x<35;if(!L&&y>93)continue;t[y*PB_W+x]=y<d?0:a[(y-d)*PB_W+x];}}
  /* avversari: pantaloncini e fascia con altre tinte, e niente ciocche di Sendō */
  if(o.ks){const Y=["#ffe98a","#ffd000","#b07406","#6b3a08","#b06a08","#dc9a04","#f0b800","#a86a08","#e6a800"],D=["#8c0f1c","#ff6a5a","#ff2a2a","#b0121f","#5c0a16","#ff5a4a"],A=["#1538d6","#4a72ff","#0a1f8a"],hk=new Set([...Y,...D,...A].map(c=>PB_PAL.indexOf(c)));
    for(let y=0;y<56;y++)for(let x=0;x<PB_W;x++){const i=y*PB_W+x;if(hk.has(t[i])){const l=lum[t[i]];t[i]=l>520?4:l>330?3:l>200?2:1;}}
    o.pk={};for(const[F,k]of[[Y,o.ks],[D,o.kb]])for(const c of F){const j=PB_PAL.indexOf(c),l=lum[j];o.pk[j]=k[l>560?3:l>380?2:l>210?1:0];}}
  const tn=pbTone(o.sk),hc=PB_HC[o.hc]||PB_HC[0],pal=PB_PAL.map((c,i)=>!c?null:c[1]==="h"?pbRgb(hc[+c[2]]):tn&&sk.has(i)?tn(pbRgb(c)):pbRgb(o.pk&&o.pk[i]||c)),d=new Uint8ClampedArray(n*4);
  for(let i=0;i<n;i++){const c=pal[t[i]];if(c){d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255;}}
  return new ImageData(d,PB_W,PB_H);
}
/* ---------- Lottatore: disegno e sezione ---------- */
let pgSee=null,pgBack=false,pgT=0,pgF=0,pgQ=0;const pgCache=new Map();
function pgSprite(o){const k=JSON.stringify(o);let r=pgCache.get(k);if(!r){r=pbDraw(o);if(pgCache.size>60)pgCache.delete(pgCache.keys().next().value);pgCache.set(k,r);}return r;}
function pgShade(im,c){const d=new Uint8ClampedArray(im.data.length);for(let i=0;i<d.length;i+=4)if(im.data[i+3]){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255;}return new ImageData(d,im.width,im.height);}
function pgPut(c,im,w,hh){const r=window.devicePixelRatio||1,IW=im.width,IH=im.height,k=Math.max(1,Math.floor((hh?hh/IH:w/IW)*r));if(c.width!==IW||c.height!==IH){c.width=IW;c.height=IH;}c.style.width=IW*k/r+"px";c.style.height=IH*k/r+"px";c.getContext("2d").putImageData(im,0,0);}
function pgOpt(x){const P=pgOf(),C=pgCalc(),Q=zqOf(),q={};for(const k in C.z)q[k]=pgSee&&pgSee.z&&pgSee.z[k]||Q[k];return{q,sk:P.look.sk,hc:P.look.hc,...x};}
const pgBack0=()=>{const v=pgCalc().top;return pgSee&&pgSee.sc||(xpCalc().lv.L>=10&&v?PG_BK[v][0]:"sera");};
/* scena, ombra, aura, lottatore e aria: tutto su un'unica griglia di pixel */
const pgBg=new Map();let pgHit=[],pgSpin=[];
function pgStageDraw(c,im,t,f,sx){
  const ar=$("#pg-ar"),r=window.devicePixelRatio||1,aw=ar.clientWidth,ah=ar.clientHeight,k=Math.max(1,Math.floor(ah*r/232)),W=Math.ceil(aw*r/k),H=Math.ceil(ah*r/k),key=t+W+"x"+H;
  let bg=pgBg.get(key);if(!bg){const q=pgScene(t,W,H);bg={d:pgImg(q).d,sh:q.sh};if(pgBg.size>4)pgBg.clear();pgBg.set(key,bg);}
  const d=new Uint8ClampedArray(bg.d),set=(x,y,q)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255;};
  const cx=Math.round(W/2),oy=H-PB_H-9,sh=pbRgb(bg.sh);
  for(let y=-5;y<=5;y++)for(let x=-62;x<=62;x++)if(x*x/3844+y*y/27<1)set(cx+x,oy+PB_H-5+y,sh);
  pgFx(t,f,W,H,(x,y,q)=>set(x,y,pbRgb(q)));
  const hw=Math.max(1,Math.round(60*(sx||1)));for(let y=0;y<PB_H;y++)for(let u=-hw;u<hw;u++){const x=sx?Math.min(PB_W-1,Math.floor(60+(u+.5)*60/hw)):u+60,i=(y*PB_W+x)*4;if(im.data[i+3])set(cx+u,oy+y,[im.data[i],im.data[i+1],im.data[i+2]]);}
  if((pgSee&&pgSee.s||pgOf().s)>=2&&!sx){const o=(x,y)=>x>=0&&y>=0&&x<PB_W&&y<PB_H&&im.data[(y*PB_W+x)*4+3]>0; /* Sfidante: contorno di luce che scorre */
    for(let y=-1;y<PB_H-4;y++)for(let x=-1;x<=PB_W;x++)if(!o(x,y)&&(o(x+1,y)||o(x-1,y)||o(x,y+1)||o(x,y-1))){const q=(y+x+PB_H*4-f*5)%36;set(cx-60+x,oy+y,q<5?[255,255,255]:[255,208,0]);}}
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;}c.style.width=W*k/r+"px";c.style.height=H*k/r+"px";c.getContext("2d").putImageData(new ImageData(d,W,H),0,0);
}
function pgTick(){
  clearTimeout(pgT);const c=$("#pg-c");if(view!=="lottatore"||!c)return;
  const still=calm(),hit=still?undefined:pgHit.shift(),shut=!still&&hit===undefined&&pgF%26===25,x={bob:hit!==undefined?hit:still?0:[0,0,0,1,1,2,2,2,1,1][pgF%10]};if(shut)x.shut=1;const sp=still?undefined:pgSpin.shift();if(sp===0){pgBack=!pgBack;pgTick();return;}if(pgBack)x.back=1;
  pgStageDraw(c,pgSprite(pgOpt(x)),pgBack0(),still?0:pgF,sp);if(sp){pgT=setTimeout(pgTick,40);return;}
  if(still)return;if(hit===undefined)pgF++;pgT=setTimeout(()=>{if(document.hidden){pgT=setTimeout(pgTick,1200);return;}pgTick();},hit!==undefined?60:pgTir?230:130);
}
let pgTir=false;
function renderPg(){
  const P=pgOf(),X=xpCalc(),C=pgCalc(),L=X.lv.L,sc=recommend(Date.now()).sys.score,now=pgOpt({}).q;
  pgTir=!pgSee&&sc<75;
  $("#pg-lv").textContent="LV "+L;$("#pg-pv").hidden=!pgSee;
  $("#pg-n").textContent=curProf().name;$("#pg-c").setAttribute("aria-label","Il tuo lottatore. "+Object.keys(PG_ZONE).map(k=>`${PG_ZONE[k][0]} taglia ${now[k]}`).join(", "));
  $("#pg-m").textContent=(pgSee?"":pgName(P.s)+". ")+(pgSee?"È un'anteprima: tocca ✕ per tornare al tuo.":sc>=85?"Oggi è carico, come te.":sc>=75?"Oggi è un po' provato, come te.":"Oggi è stanco, come te: si riprende con il riposo.");
  $("#pg-ev").hidden=!pgPend()||!!pgSee;
  /* zona per zona, dalla taglia più alta; la barra sotto il lottatore mostra la prossima a crescere */
  const QZ=zqOf(),zq=Object.keys(PG_ZONE).map(k=>{const q=QZ[k],a=PG_SZ[q-1],b=PG_SZ[q]||1;return{k,q,z:C.z[k],pc:Math.max(0,Math.min(100,Math.round((C.z[k]-a)/(b-a)*100)))};}),
    nx=zq.filter(o=>o.q<4&&o.pc>0).sort((a,b)=>b.pc-a.pc)[0];
  $("#pg-nx").innerHTML=pgSee?"":nx?`<div class="xpbar" role="img" aria-label="Prossima crescita, ${PG_ZONE[nx.k][0]}: ${nx.pc}%"><i style="width:${Math.max(2,nx.pc)}%"></i></div><p>Prossima crescita: <b>${PG_ZONE[nx.k][0]}</b>, verso la taglia ${nx.q+1}.</p>`:zq.every(o=>o.q>3)?"<p>Tutte le zone sono alla taglia massima.</p>":"<p>Registra una seduta: cresce la zona che alleni.</p>";
  $("#pg-st").innerHTML=C.stat.map(a=>{const w=pgStNote(a);return`<div class="pgr"><b>${a.n}</b><output>${a.v}</output><div class="bar" aria-hidden="true">${a.v<a.max?`<s style="left:${a.v}%;width:${a.max-a.v}%"></s>`:""}<i style="width:${Math.max(2,a.v)}%;--c:var(--blue)"></i></div><small>${esc(a.t)}</small>${w?`<small class="pgw">${esc(w)}</small>`:""}</div>`;}).join("");
  /* prossima evoluzione: obiettivi uno per uno */
  {const n=P.s+1,q=evoReq(n),ok=q.filter(o=>o.ok).length;
    $("#pg-obl").innerHTML=!q.length?`<p><b>${esc(pgName(P.s))}</b>: per ora è lo stadio più alto. Caratteristiche e massa continuano a crescere.</p>`:`<p class="obh"><span>Prossimo stadio: <b>${esc(pgName(n))}</b></span><output>${ok} su ${q.length}</output></p><ul class="obl">${q.map(o=>`<li class="${o.ok?"ok":""}"><i aria-hidden="true">${o.ok?"✓":""}</i><b>${esc(o.t)}${o.ok?'<span class="vh"> (raggiunto)</span>':""}</b>${o.ok?"":`<output>${o.val} su ${o.to}</output><span class="obb" aria-hidden="true"><u style="width:${Math.max(3,Math.round(o.val/o.to*100))}%"></u></span>${o.d?`<small>${esc(o.d)}</small>`:""}`}</li>`).join("")}</ul>${ok===q.length?"<p><b>Tutto fatto:</b> premi Evolvi sotto il tuo lottatore.</p>":""}`;}
  $("#pg-how").innerHTML=`<b>Forza</b> sale con le serie a cedimento: RIR 0 vale 1, RIR 1 vale 0,6, RIR 2 vale 0,3. Se il muscolo non è recuperato, la serie vale meno, fino a zero. Un record aggiunge un piccolo bonus. Per restare in alto serve un ciclo pieno dopo l'altro: più sei in alto, prima comincia a calare.`;
  $("#pg-how2").innerHTML=`<b>Recupero</b> parte da 85. Sale nei giorni fatti bene: controllo di Oggi salvato, almeno 7 ore di sonno e consiglio seguito. Per superare 90 servono almeno 8 controlli ogni 10 giorni. Scende con le notti sotto le 6 ore, gli allenamenti quando l'app consiglia riposo e più di 3 giorni senza controllo. Lo stress alto non ti toglie niente se segui il consiglio.`;
  $("#pg-how3").innerHTML=`${hasCard(plan)?`<b>Resistenza</b> sale con il cardio, qualunque sia. Una sessione piena è un HIIT, 45 minuti a ritmo facile o circa 22 minuti intensi: ne servono 2 a settimana per arrivare a 100. L'intenso con le gambe stanche vale meno. Se fai tutto il cardio previsto nel ciclo, l'ultima sessione vale doppio e prendi fino a ${XP.card} XP.`:""}`;$("#pg-how3").hidden=!hasCard(plan);
  $("#pg-how4").innerHTML=`<b>Disciplina</b> misura quanto rispetti il piano: chiudere un ciclo al 100%, ${hasCard(plan)?"sedute e cardio previsti":"con tutte le sedute previste"}, la fa salire di un passo intero. Un ciclo incompleto dà un piccolo aumento, meno di un terzo di quel passo, in proporzione a quello che hai fatto. Non supera la media di quanto completi negli ultimi 4 cicli e, se resti sotto, comincia a calare dopo 2-6 settimane, mai sotto il 70% del tuo massimo. Un ciclo al 100% ferma il calo.`;
  /* sotto ogni zona: se è ferma da troppo, se è in risalita, o qual è il muscolo che la tiene indietro */
  const zNote=k=>{const m=C.ms[k],v=Math.max(1,Math.round(m.v)),pk=Math.max(v,Math.round(m.peak)),mu=Object.entries(m.mu),one=mu.length<2,nm=q=>one?"S":LBL[q]+" s",tr=mu.filter(([,r])=>r.idle!==null).sort((x,y)=>y[1].idle-x[1].idle);
    if(!tr.length)return"";const[q,r]=tr[0],d=Math.floor(r.idle);
    if(r.idle>MS.idle)return`${nm(q)}enza allenamento da ${d} giorni: ${r.v>PS_MIN*r.peak+.5?"la massa cala piano":"la massa è scesa al minimo"}.`;
    if(r.idle>=MS.idle-7)return`${nm(q)}enza allenamento da ${d} giorni: comincia a calare ${inDays(Math.max(1,Math.ceil(MS.idle-r.idle)))}.`;
    if(v<pk)return`In risalita verso il tuo massimo, ${pk}.`;
    if(one)return"";const o=mu.slice().sort((x,y)=>x[1].v-y[1].v),lo=o[0],hi=o[o.length-1];return hi[1].v-lo[1].v>=8&&lo[1].v<.7*hi[1].v?`Più indietro: ${LBL[lo[0]].toLowerCase()}, ${Math.max(1,Math.round(lo[1].v))}. Più avanti: ${LBL[hi[0]].toLowerCase()}, ${Math.round(hi[1].v)}.`:"";};
  $("#pg-z").innerHTML=zq.slice().sort((a,b)=>b.z-a.z).map(({k,q,pc})=>{const w=zNote(k);return`<div class="pgr"><b>${PG_ZONE[k][0]}</b><output class="sm">${Math.max(1,Math.round(C.z[k]*100))} · taglia ${q}</output><div class="bar tg" aria-hidden="true">${[1,2,3,4].map(i=>`<u style="--q:${i<q?100:i===q?Math.max(6,pc):0}%"></u>`).join("")}</div>${w?`<small>${esc(w)}</small>`:""}</div>`;}).join("");
  /* solo nella versione di prova: ogni zona a ogni taglia */
  const lab=$("#pg-lab"),pv=!!(APP&&APP.ch==="prova");lab.hidden=!pv;$("#pg-evp").hidden=!pv;
  if(pv){const al=[1,2,3,4].find(q=>pgSee&&Object.keys(PG_ZONE).every(k=>now[k]===q)),cs=pgBack0();lab.innerHTML=`<p><b>Solo nella versione di prova.</b> Tocca una zona per farla crescere, il tuo lottatore vero non cambia.</p><div class="pgo">${Object.keys(PG_ZONE).map(k=>`<button data-a="pg-lab" data-z="${k}" aria-label="${PG_ZONE[k][0]}, taglia ${now[k]}: passa alla successiva">${PG_ZONE[k][0].split(" ")[0]} <b>${now[k]}</b></button>`).join("")}</div><div class="pgo" role="group" aria-label="Tutto il corpo">${[1,2,3,4].map(q=>`<button data-a="pg-lab" data-q="${q}" aria-pressed="${al===q}">Tutto ${q}</button>`).join("")}</div><div class="pgo" role="group" aria-label="Stadio">${PG_ST.map((n,i)=>`<button data-a="pg-lab" data-s="${i+1}" aria-pressed="${(pgSee&&pgSee.s||P.s)===i+1}">${n}</button>`).join("")}</div><div class="pgo" role="group" aria-label="Sfondo">${Object.keys(PG_SC).map(k=>`<button data-a="pg-lab" data-c="${k}" aria-pressed="${cs===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join("")}</div>`;}
  const l=P.look,op=(k,t,arr)=>`<h3>${t}</h3><div class="pgo" role="group" aria-label="${t}">${arr.map(([n,c],i)=>`<button data-a="pg-look" data-k="${k}" data-n="${i}" aria-pressed="${l[k]===i}" class="sw2" style="--k:${c}" aria-label="${n}"></button>`).join("")}</div>`;
  $("#pg-lkb").innerHTML=op("sk","Pelle",PG_SKIN.map((x,i)=>["Pelle "+(i+1),i?x[3]:"#f6c192"]))+op("hc","Colore dei capelli",PB_HC.map(x=>[x[0],x[3]]))+`<p class="mut">Le tre ciocche blu, rossa e gialla sono il segno di Sendō e non cambiano.</p>`;
  renderArena();pgTick();
}
function pgBadge(){const b=$('.tabs button[data-v="lottatore"]');if(b)b.classList.toggle("nw",pgPend()&&store.mode!=="wait");}
