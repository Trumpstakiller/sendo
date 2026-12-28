/*FIGHT*/
/* ---------- Incontri a turni ----------
   tre stili in cerchio (Primate > Felino > Canino > Primate) più quello Base, senza vantaggi. Lo stile è quello dell'ultima mossa: vale in attacco e in difesa.
   La potenza viene dalla caratteristica dello stile, la vita dalla massa, l'energia da Recupero. A ogni turno il nemico mostra cosa sta per fare */
const FS={base:{n:"Base",i:"◆"},primate:{n:"Primate",i:"●",s:"forza",w:"felino"},canino:{n:"Canino",i:"▲",s:"resistenza",w:"primate"},felino:{n:"Felino",i:"■",s:"disciplina",w:"canino"}};
/* k: v veloce, p pesante, s speciale, g guardia · d danno, c energia */
const FM={
  pugno:{n:"Pugno",st:"base",k:"v",d:15,c:2},calcio:{n:"Calcio",st:"base",k:"p",d:27,c:4},
  manata:{n:"Manata",st:"primate",k:"v",d:15,c:2},martello:{n:"Martellata",st:"primate",k:"p",d:27,c:4},presa:{n:"Presa",st:"primate",k:"s",d:19,c:3,t:"La guardia non la ferma"},
  jab:{n:"Doppio colpo",st:"canino",k:"v",d:15,c:2},giro:{n:"Calcio girato",st:"canino",k:"p",d:27,c:4},raffica:{n:"Raffica",st:"canino",k:"s",d:18,c:3,t:"Toglie 2 energia"},
  affondo:{n:"Affondo",st:"felino",k:"v",d:15,c:2},balzo:{n:"Balzo",st:"felino",k:"p",d:27,c:4},contro:{n:"Contrattacco",st:"felino",k:"s",d:16,c:3,t:"Colpisce chi attacca"},
  posa:{n:"Posa",st:null,k:"n",d:0,c:0},
  guardia:{n:"Guardia",st:null,k:"g",d:0,c:0,t:"Meno danni, +3 energia"}};
const FQ={adv:1.25,dis:.8,guard:.4,ctr:.6,reg:2,gua:3,rnd:.1,max:30,p0:.55,p1:1.45,h0:60,h1:1.4,fh:1.3};
const fAdv=(a,b)=>FS[a].w===b?FQ.adv:FS[b].w===a?FQ.dis:1,fPow=v=>FQ.p0+FQ.p1*Math.max(1,v)/100;
/* un combattente: st = potenza per stile, hp dalla massa, en da Recupero */
function fMake(o){const hp=Math.round((FQ.h0+FQ.h1*o.massa)*(o.foe?FQ.fh*(o.hk||1):1)),en=5+Math.floor(o.recupero/20);return{hp,max:hp,en,emax:en,cur:o.cur||"base",pw:o.pw,sty:o.sty,g:false,ct:false};}
/* un'azione di a contro b: restituisce cosa succede, colpo per colpo */
function fAct(a,b,id,rnd,out,who){
  const m=FM[id];a.en-=m.c;if(m.st)a.cur=m.st;a.g=m.k==="g";a.ct=id==="contro";
  if(a.g){const e=Math.min(a.emax,a.en+FQ.gua)-a.en;a.en+=e;out.push({who,id,t:"g",e});return;}
  if(a.ct){out.push({who,id,t:"c"});return;}
  const x=fAdv(m.st,b.cur),grab=id==="presa";let d=m.d*fPow(a.pw[m.st])*x*(1-FQ.rnd+2*FQ.rnd*rnd()),ef=x>1?1:x<1?-1:0;
  if(b.g&&!grab)d*=FQ.guard;if(b.g&&grab)d*=1.3;const ctr=b.ct&&!grab;if(ctr)d*=FQ.ctr;d=Math.max(1,Math.round(d));b.hp=Math.max(b.min||0,b.hp-d);
  let dr=0;if(id==="raffica"){dr=Math.min(2,b.en);b.en-=dr;}
  out.push({who,id,t:"h",d,ef,g:b.g&&!grab,br:(b.g||b.ct)&&grab,dr,ko:b.hp<=0});if(b.ct)b.ct=false;
  if(ctr&&b.hp>0){const y=fAdv("felino",a.cur),r=Math.max(1,Math.round(FM.contro.d*fPow(b.pw.felino)*y*(1-FQ.rnd+2*FQ.rnd*rnd())));a.hp=Math.max(a.min||0,a.hp-r);out.push({who:1-who,id:"contro",t:"h",d:r,ef:y>1?1:y<1?-1:0,back:1,ko:a.hp<=0});}
}
/* turno: prima il giocatore, poi il nemico con la mossa che aveva annunciato. Le guardie valgono per tutto il turno */
function fTurn(F,id,rnd){
  const[a,b]=F.p,out=[],nx=F.next,em=FM[nx];
  b.g=em.k==="g";b.ct=nx==="contro"; /* il nemico è già in posizione mentre attacchi */
  if(em.st&&(b.g||b.ct))b.cur=em.st;
  a.g=a.ct=false;fAct(a,b,id,rnd,out,0);
  if(b.hp>0&&a.hp>0){if(b.g||nx==="contro"){b.en=Math.max(0,b.en-em.c);if(b.g){const e=Math.min(b.emax,b.en+FQ.gua)-b.en;b.en+=e;out.push({who:1,id:nx,t:"g",e});}else out.push({who:1,id:nx,t:"c"});b.g=b.ct=false;}
    else if(em.k==="n")out.push({who:1,id:nx,t:"n"});else if(b.en>=em.c)fAct(b,a,nx,rnd,out,1);else out.push({who:1,id:nx,t:"x"});}
  a.g=a.ct=false;for(const q of F.p)q.en=Math.min(q.emax,q.en+FQ.reg);F.n++;
  F.over=a.hp<=0?2:b.hp<=0?1:F.n>=FQ.max?(a.hp/a.max>=b.hp/b.max?1:2):0;if(!F.over)F.next=fPlan(b,F,rnd);
  return out;
}
/* intenzione del nemico: a caso tra quello che può pagare; il campione cambia stile */
function fPlan(b,F,rnd){
  let st=b.sty[0];if(b.sty.length>1){if(!F.cs||F.n%3===0)F.cs=b.sty[Math.floor(rnd()*b.sty.length)];st=F.cs;}
  const M=Object.keys(FM).filter(k=>FM[k].st===st&&FM[k].c<=b.en),w={v:5,p:3.5,s:3.5},q=M.map(k=>[k,w[FM[k].k]]);q.push(["guardia",b.en<=2?9:b.en>=b.emax-1?.6:1.8]);
  let r=rnd()*q.reduce((a,x)=>a+x[1],0);for(const x of q){r-=x[1];if(r<=0)return x[0];}return q[0][0];
}
/*END FIGHT*/
/* avversari: potenza fissa, si battono allenandosi. hk = quota di vita dei primi, q = taglie, ks/kb = tinte di pantaloncini e fascia */
const FO=[
  {n:"Tobia",sty:["base"],r:8,hk:.5,q:1,sk:1,hc:1,ks:["#2a3a2a","#4f7a4a","#7fb06a","#c8e8a8"],kb:["#3a2a1a","#7a5a30","#b08a4a","#e8d0a0"],sc:"sera"},
  {n:"Nando Gong",sty:["base"],r:10,hk:.72,q:1,qz:{braccia:2,petto:2},sk:2,hc:0,ks:["#3a1420","#7a2a3a","#b84a50","#f09a90"],kb:["#1a1a2a","#3a3a5a","#6a6a9a","#b8b8e0"],sc:"canyon"},
  {n:"Berto Macigno",sty:["primate"],r:12,hk:.9,q:2,qz:{spalle:3,braccia:3},sk:0,hc:3,ks:["#3a2410","#6a4420","#9a6a34","#d8b078"],kb:["#0f2a1a","#1f5a34","#3a9a58","#9ae0a8"],sc:"giungla"},
  {n:"Dario Freccia",sty:["canino"],r:29,q:2,qz:{cosce:3,polpacci:3},sk:0,hc:4,ks:["#10203a","#1f4a7a","#3a86c8","#a0d8ff"],kb:["#2a2a3a","#5a5a7a","#9a9ac0","#f0f0ff"],sc:"neve"},
  {n:"Milo Ombra",sty:["felino"],r:30,q:2,qz:{addome:3,spalle:2},sk:3,hc:5,ks:["#160a30","#371a66","#6b38b8","#b084f0"],kb:["#0b0b12","#23233a","#44446a","#8888b8"],sc:"savana"},
  {n:"Bruno Pilone",sty:["primate"],r:48,q:3,qz:{schiena:4,braccia:4},sk:2,hc:0,ks:["#1a1a22","#33333f","#55556a","#a0a0b8"],kb:["#3a2410","#7a4a10","#d08a20","#ffd880"],sc:"canyon"},
  {n:"Enea Raffica",sty:["canino"],r:65,q:3,qz:{cosce:4,polpacci:4},sk:1,hc:2,ks:["#3a0a14","#8a1628","#d83048","#ff9aa8"],kb:["#102a3a","#1f5a7a","#3a9ac8","#a8e8ff"],sc:"neve"},
  {n:"Leandro Attesa",sty:["felino"],r:90,q:3,qz:{addome:4,petto:4},sk:4,hc:4,ks:["#0a2a2a","#14605a","#28a898","#98f0e0"],kb:["#2a0a30","#5a1a68","#9a3ab0","#e098f0"],sc:"sera"},
  {n:"Otto Muraglia",sty:["primate"],r:97,q:4,sk:0,hc:1,ks:["#2a1a0a","#5a3a1a","#8a6030","#d0a870"],kb:["#3a0a0a","#7a1a14","#c03a28","#ff9a80"],sc:"giungla"},
  {n:"Zeno il Campione",sty:["primate","canino","felino"],r:115,q:4,sk:2,hc:6,ks:["#0b0b12","#1f1f2c","#3a3a4e","#9090a8"],kb:["#5a3a00","#a87400","#f0b800","#fff0a0"],sc:"vulcano"}];
const AR_OPEN=false; /* scala dei dieci avversari: pronta ma chiusa finché la storia non arriva lì */
const FC={base:"#ffffff",primate:"#ff8a00",canino:"#35b6ff",felino:"#c07cff"},FTH=[20,35,50],FSN={forza:"Forza",resistenza:"Resistenza",disciplina:"Disciplina"};
/* stili sbloccati: il primo quando una caratteristica tocca 20, il secondo quando un'altra tocca 35, il terzo quando l'ultima tocca 50. Restano per sempre */
function styNew(){const P=pgOf(),S=pgCalc().stat,had=P.sty||(P.sty=[]),up=[];for(;had.length<3;){const q=["primate","canino","felino"].filter(k=>!had.includes(k)).map(k=>[k,(S.find(a=>a.k===FS[k].s)||{v:0}).v]).filter(x=>x[1]>=FTH[had.length]).sort((a,b)=>b[1]-a[1])[0];if(!q)break;had.push(q[0]);up.push(q[0]);}return up;}
const styItems=()=>styNew().map(k=>`<li class="ko-med"><i aria-hidden="true">◆</i> Nuovo stile di combattimento: <b>${FS[k].n}</b></li>`);
function fMe(all){const C=pgCalc(),g=k=>{const a=C.stat.find(x=>x.k===k);return a?a.v:null;},f=g("forza"),r=g("resistenza"),d=g("disciplina"),b=[f,r,d].filter(x=>x!==null),mz=Object.values(C.ms).reduce((a,m)=>a+m.v,0)/Object.keys(C.ms).length;
  return{massa:mz,recupero:g("recupero"),pw:{base:b.reduce((a,x)=>a+x,0)/b.length,primate:f,canino:r||1,felino:d},sty:["base",...(all?["primate","canino","felino"]:pgOf().sty||[])]};}
const fPot=o=>Math.round((Math.max(...o.sty.map(k=>o.pw[k]))+o.massa)/2),fEn=i=>FO[i];
/* ---------- pannello Arena ---------- */
const stChip=k=>`<span class="sch" style="--s:${FC[k]}"><i aria-hidden="true">${FS[k].i}</i>${FS[k].n}</span>`;
function styNeed(k){const P=pgOf(),a=pgCalc().stat.find(x=>x.k===FS[k].s),t=FTH[(P.sty||[]).length];return a?`${FSN[FS[k].s]} a ${t}, ora ${a.v}`:"serve il cardio nella scheda";}
function renderArena(){
  const P=pgOf(),b=(P.ar&&P.ar.b)||0,i=Math.min(b,FO.length-1),o=FO[i],me=fMe(),pv=!!(APP&&APP.ch==="prova"),own=me.sty,wk=o.sty.length<2?Object.keys(FS).find(k=>FS[k].w===o.sty[0]):null;
  const s0=!(P.ar&&P.ar.s);$("#ar-r").hidden=s0;
  const face=(c,im,col,x0,y0)=>{const W=86,H=78;c.width=W;c.height=H;const d=new ImageData(W,H),bg=pbRgb(col);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4,sx=im.width-1-(x+x0),sy=y+y0,q=(sy*im.width+sx)*4,h=sx>=0&&sx<im.width&&sy>=0&&im.data[q+3];for(let k=0;k<3;k++)d.data[p+k]=h?im.data[q+k]:bg[k];d.data[p+3]=255;}c.getContext("2d").putImageData(d,0,0);};
  if(s0){$("#ar-n").innerHTML=`<div class="arc"><canvas id="ar-c" aria-hidden="true"></canvas><div><small>Capitolo 1</small><b>La reception</b><span>Un'insegna accesa a metà, una porta aperta. Entra e impara a combattere.</span></div></div><button class="btn pri" data-a="ta-go">Entra in palestra</button><button class="lnk" data-a="ta-skip">Salta la storia</button>`;face($("#ar-c"),pvSprite(0),PG_SC.palestra.sky[4],-14,-6);}
  else if(!AR_OPEN){$("#ar-n").innerHTML=`<p class="wip"><span>Lavori in corso</span></p><div class="arc"><canvas id="ar-c" aria-hidden="true"></canvas><div><b>La reception</b><span>La palestra è in manutenzione, ma con G puoi fare pratica quanto vuoi.</span></div></div><button class="btn pri" data-a="sa-open">Allenati con G</button>${TF_ON?`<button class="btn arb" data-a="tf-open">Combattimento a gesti <small>prototipo</small></button>${APP.ch==="prova"?`<button class="btn arb" data-a="tf-lab">Banco di prova <small>movimento e segni</small></button>`:""}`:""}<button class="btn arb" data-a="ta-hub">Parla con G</button><button class="lnk" data-a="ta-go">Rivedi il capitolo 1</button>`;face($("#ar-c"),pvSprite(0),PG_SC.palestra.sky[4],-14,-6);}
  else $("#ar-n").innerHTML=(b>=FO.length?`<p><b>Hai battuto tutti.</b> Puoi rifare qualunque incontro.</p>`:"")
    +`<div class="arc"><canvas id="ar-c" aria-hidden="true"></canvas><div><small>${b>=FO.length?"Ultimo avversario":`Avversario ${i+1} di ${FO.length}`}</small><b>${esc(o.n)}</b>${o.sty.length>1?"<span>Usa tutti gli stili</span>":stChip(o.sty[0])}<span>Potenza <b>${o.r}</b> · la tua <b>${fPot(me)}</b></span></div></div>`
    +(wk?`<p class="mut">Punto debole: ${FS[wk].n}${own.includes(wk)?", ce l'hai.":", non ancora sbloccato."}</p>`:"")+`<button class="btn pri" data-a="fi-go" data-i="${i}">Combatti</button>`;
  $("#ar-s").innerHTML=["base","primate","canino","felino"].map(k=>`<li class="${own.includes(k)?"":"no"}">${stChip(k)}<small>${k==="base"?"Nessun vantaggio, nessun punto debole":own.includes(k)?`Usa ${FSN[FS[k].s]}. Forte contro ${FS[FS[k].w].n}`:`Si sblocca con ${styNeed(k)}`}</small></li>`).join("");
  $("#ar-l").innerHTML=`<li class="ok"><span><b>G</b><small>La reception, incontro guidato</small></span><button class="btn sm" data-a="ta-go" aria-label="Rivedi il capitolo 1">Rivedi</button></li>`+FO.map((x,j)=>`<li class="${j<b?"ok":j===b?"now":"no"}"><span>${j+1}. <b>${j<=b?esc(x.n):"???"}</b>${j<=b?`<small>${x.sty.length>1?"Tutti gli stili":FS[x.sty[0]].n} · potenza ${x.r}</small>`:""}</span>${j<b?`<button class="btn sm" data-a="fi-go" data-i="${j}" aria-label="Rivincita con ${esc(x.n)}">Rivincita</button>`:""}</li>`).join("");
  $("#ar-p").hidden=!pv||!AR_OPEN;$("#ar-l").closest("details").hidden=!AR_OPEN;if(pv&&AR_OPEN)$("#ar-p").innerHTML=`<p><b>Solo nella versione di prova.</b> Sfida chiunque con tutti gli stili sbloccati: non conta per la scala.</p><div class="pgo">${FO.map((x,j)=>`<button data-a="fi-go" data-i="${j}" data-t="1" aria-label="Prova contro ${esc(x.n)}">${j+1}</button>`).join("")}</div>`;
  if(!s0&&AR_OPEN)face($("#ar-c"),pgSprite(fLook(o)),PG_SC[o.sc].sky[3],18,0);
}
const fLook=o=>{const q={};for(const k in PG_ZONE)q[k]=o.qz&&o.qz[k]||o.q;return{q,sk:o.sk,hc:o.hc,ks:o.ks,kb:o.kb};};
