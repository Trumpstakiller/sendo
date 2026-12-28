/* ---------- incontro ---------- */
let fi=null,fiT=0;
function fiOpen(i,test){
  const o=FO[i],me=fMe(test),f={i,test:!!test,o,F:{p:[fMake(me),fMake({foe:1,hk:o.hk,massa:o.r,recupero:80,pw:{base:o.r,primate:o.r,canino:o.r,felino:o.r},sty:o.sty,cur:o.sty[0]})],n:0,over:0},me,sel:"base",busy:false,used:new Set(),fr:0,off:[0,0],fl:[0,0],sh:0,gd:[0,0],down:[0,0],fx:null,msg:`${o.n} ti sfida.`};
  f.F.next=fPlan(f.F.p[1],f.F,Math.random);fi=f;taHide();pgSee=null;$("#cbt").hidden=false;$("#cb-end").hidden=true;document.documentElement.classList.add("cbo");play("fight");buzz([30,40,60]);fiHud();fiLoop();const b=$("#cb-m button");if(b)b.focus({preventScroll:true});
}
function fiClose(){if(!fi)return;taHide();fi=null;clearTimeout(fiT);$("#cbt").hidden=true;document.documentElement.classList.remove("cbo");if(view==="lottatore"){renderPg();const b=$("#ar-n .pri");if(b)b.focus({preventScroll:true});}}
const FIW={n:"Ti guarda e aspetta",v:"Attacco veloce",p:"Sta caricando un colpo pesante",g:"Si mette in guardia"};
function fiIntent(){const m=FM[fi.F.next];return m.k==="s"?({presa:"Vuole afferrarti: la guardia non basta",raffica:"Prepara una raffica: ti toglie energia",contro:"Aspetta il tuo colpo per contrattaccare"})[fi.F.next]:FIW[m.k];}
/* danno previsto contro quello che il nemico sta per fare */
function fiEst(id){const[a,b]=fi.F.p,m=FM[id],nx=fi.F.next,g=nx==="guardia",c=nx==="contro",est=FM[nx].st&&(g||c)?FM[nx].st:b.cur;let d=m.d*fPow(a.pw[m.st])*fAdv(m.st,est);if(id==="presa"){if(g)d*=1.3;}else if(g)d*=FQ.guard;else if(c)d*=FQ.ctr;return Math.max(1,Math.round(d));}
function fiHud(){
  const f=fi,[a,b]=f.F.p,o=f.o,side=(p,n,k)=>`<div class="cbs"><b>${esc(n)}</b>${stChip(p.cur)}<div class="cbl" role="img" aria-label="Vita ${p.hp} su ${p.max}"><i style="width:${p.hp/p.max*100}%"></i></div><small>${p.hp} / ${p.max}</small><div class="cbe" role="img" aria-label="Energia ${p.en} su ${p.emax}">${Array.from({length:p.emax},(_,i)=>`<u class="${i<p.en?"on":""}"></u>`).join("")}</div></div>`;
  $("#cb-h").innerHTML=side(a,curProf().name)+side(b,o.n.split(" ")[0]);$("#cb-n").textContent=f.F.over?"Fine":"Turno "+(f.F.n+1);
  $("#cb-i").innerHTML=f.F.over||f.tale?"":f.tut!==undefined&&!f.free?`<b>${esc(o.n)}:</b> ${esc(TU[f.tut].t)}`:`<b>${esc(o.n.split(" ")[0])}:</b> ${esc(fiIntent())}.${f.hint&&!f.busy?`<span class="cbt-h">Consiglio: ${esc(saHint())}</span>`:""}`;$("#cb-g").textContent=f.msg;
  $("#cb-y").innerHTML=Object.keys(FS).map(k=>{const own=f.me.sty.includes(k),x=fAdv(k,b.cur);return`<button data-a="fi-st" data-k="${k}" aria-pressed="${f.sel===k}"${f.tut!==undefined&&!f.busy&&f.sel!==k&&TU[f.tut].st===k?' class="go"':""} style="--s:${FC[k]}"${own&&!f.busy&&taOk(k,true)?"":" disabled"}><i aria-hidden="true">${own?FS[k].i:'<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor"><path d="M3 5V4a3 3 0 0 1 6 0v1h1v6H2V5h1zm1.6 0h2.8V4a1.4 1.4 0 0 0-2.8 0z"/></svg>'}</i>${FS[k].n}<small>${!own?`${FSN[FS[k].s]}`:x>1?"+25%":x<1?"−20%":"="}</small></button>`;}).join("");
  $("#cb-m").innerHTML=[...Object.keys(FM).filter(k=>FM[k].st===f.sel),"guardia"].map(k=>{const m=FM[k],no=m.c>a.en;return`<button data-a="fi-mv" data-k="${k}"${f.tut!==undefined&&!f.busy&&TU[f.tut].ok&&taOk(k)?' class="go"':""}${no||f.busy||f.F.over||!taOk(k)?" disabled":""}><b>${m.n}</b><small>${m.d?`danno ${k==="contro"?Math.round(m.d*fPow(a.pw.felino)*fAdv("felino",FM[f.F.next].st||b.cur)):fiEst(k)}`:"danni ridotti"} · energia ${m.c||"+3"}</small>${m.t&&k!=="guardia"?`<small>${m.t}</small>`:""}</button>`;}).join("");
}
/* scena: i due lottatori sulla stessa griglia di pixel; il nemico è specchiato */
function fiDraw(){
  const f=fi,ar=$("#cb-a"),c=$("#cb-c");if(!f||!ar.clientWidth)return;const r=window.devicePixelRatio||1,aw=ar.clientWidth,ah=ar.clientHeight,k=Math.max(1,Math.floor(Math.min(aw*r/212,ah*r/224))),W=Math.ceil(aw*r/k),H=Math.ceil(ah*r/k),key="f"+f.o.sc+W+"x"+H;
  let bg=pgBg.get(key);if(!bg){const q=pgScene(f.o.sc,W,H);bg={d:pgImg(q).d,sh:q.sh};if(pgBg.size>4)pgBg.clear();pgBg.set(key,bg);}
  const d=new Uint8ClampedArray(bg.d),set=(x,y,q)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255;},sh=pbRgb(bg.sh),oy=H-PB_H-6,g=Math.max(-18,Math.min(8,W-2*PB_W)),X=[Math.round((W-g)/2)-PB_W,Math.round((W+g)/2)],still=calm();
  if(!still)pgFx(f.o.sc,f.fr,W,H,(x,y,q)=>set(x,y,pbRgb(q)));const bob=i=>still||f.down[i]?0:[0,0,0,1,1,2,2,2,1,1][(f.fr+i*4)%10];
  const im=[pgSprite(pgOpt({bob:bob(0)})),f.o.im?f.o.im(bob(1)):pgSprite({...fLook(f.o),bob:bob(1)})];
  [1,0].forEach(w=>{if(f.hid&&f.hid[w])return;const S=im[w],SW=S.width,SH=S.height,oy=H-SH-6,ox=X[w]+(w?60-(SW>>1):0)+Math.round(f.off[w])*(w?-1:1),dn=f.down[w],dy=dn?Math.round(dn*26):0,oc=pbRgb(FC[f.F.p[w].cur]),fl=f.fl[w],gd=f.gd[w];
    for(let y=-4;y<=4;y++)for(let x=-52;x<=52;x++)if(x*x/2704+y*y/18<1)set(ox+(w?SW>>1:60)+x,oy+SH-5+y,sh);
    const at=(x,y)=>x>=0&&y>=0&&x<SW&&y<SH?S.data[(y*SW+x)*4+3]:0;
    if(dn>=1||(dn>.2&&f.fr%2&&!still))return; /* chi perde lampeggia e sparisce */
    for(let y=-1;y<SH-dy;y++)for(let x=-1;x<=SW;x++){const sx=w?SW-1-x:x,i=(y*SW+sx)*4;if(at(sx,y)){set(ox+x,oy+y+dy,fl?[255,255,255]:[S.data[i],S.data[i+1],S.data[i+2]]);}
      else if(!dn&&!f.tale&&y<SH-4&&(at(sx+1,y)||at(sx-1,y)||at(sx,y+1)||at(sx,y-1))){const m=(y+x+SH*4-f.fr*5)%36;if(gd)set(ox+x,oy+y,[120,210,255]);else if(m<16)set(ox+x,oy+y,oc);}}});
  if(f.fx){const{x,y,t,c:cl}=f.fx,cx=x?X[1]+40:X[0]+80,cy=oy+y,q=pbRgb(cl);for(let a=0;a<8;a++){const an=a*Math.PI/4+(t%2)*.3,r0=3+t*3,r1=r0+7+(a%2)*5;for(let z=r0;z<r1;z++){const px=Math.round(cx+Math.cos(an)*z),py=Math.round(cy+Math.sin(an)*z);for(const[i,j]of[[0,0],[1,0],[0,1]])set(px+i,py+j,z<r1-3?[255,255,255]:q);}}}
  const sx=f.sh&&!still?(f.fr%2?2:-2):0;if(c.width!==W||c.height!==H){c.width=W;c.height=H;}c.style.width=W*k/r+"px";c.style.height=H*k/r+"px";c.style.transform=`translateX(calc(-50% + ${sx*k/r}px))`;c.getContext("2d").putImageData(new ImageData(d,W,H),0,0);
}
function fiLoop(){clearTimeout(fiT);if(!fi)return;if(!fi.busy)fiDraw();if(calm())return;fi.fr++;fiT=setTimeout(fiLoop,document.hidden?800:130);}
const fiW=ms=>new Promise(r=>setTimeout(r,ms));
function fiPop(w,t,cl){const e=document.createElement("span");e.className="cbp "+(cl||"");e.style.left=w?"72%":"28%";e.textContent=t;$("#cb-a").append(e);setTimeout(()=>e.remove(),1000);}
async function fiMove(id){
  const f=fi;if(!f||f.busy||f.F.over||FM[id].c>f.F.p[0].en||f.tale||!taOk(id))return;f.busy=true;if(FM[id].st)f.used.add(FM[id].st);
  const pre=f.F.next,hp=f.F.p.map(p=>p.hp),out=(f.gd=[id==="guardia"||id==="contro"?1:0,pre==="guardia"||pre==="contro"?1:0],fTurn(f.F,id,Math.random)),q=calm(),me=curProf().name,nm=f.o.n.split(" ")[0];
  /* la barra scende colpo per colpo: si riparte da prima del turno */
  const bar=()=>{$$("#cb-h .cbl i").forEach((e,w)=>e.style.width=Math.max(0,hp[w])/f.F.p[w].max*100+"%");$$("#cb-h .cbs>small").forEach((e,w)=>e.textContent=`${Math.max(0,hp[w])} / ${f.F.p[w].max}`);};
  $$("#cb-m button,#cb-y button").forEach(b=>b.disabled=true);let ln=[];if(f.rp)for(const e of out)if(e.t==="h"){if(!e.who&&!e.back){f.rp.at++;if(e.ef>0)f.rp.ad++;}if(e.who&&FM[e.id].k==="p"){f.rp.hv++;if(!e.g&&id!=="contro")f.rp.hu++;}}
  const say=t=>{ln.push(t);f.msg=ln.slice(-3).join("\n");$("#cb-g").textContent=f.msg;};
  for(const e of out){if(fi!==f)return;const w=e.who,m=FM[e.id],chi=w?nm:"Tu",mn=w&&f.o.nm&&f.o.nm[e.id]||m.n;
    if(e.t==="n"){say(`${nm} ti guarda e sorride.`);await fiW(q?200:380);continue;}
    if(e.t==="g"){say(w?`${nm} resta in guardia e riprende fiato.`:"Resti in guardia e riprendi energia.");if(!w){play("blip",4);fiPop(0,"+"+(e.e||0)+" energia","en");}await fiW(q?250:420);continue;}
    if(e.t==="c"){say(w?`${nm} aspettava il tuo colpo: niente da contrattaccare.`:"Aspetti il suo colpo…");await fiW(q?250:420);continue;}
    if(e.t==="x"){say(`${nm} non ha più energia: il colpo salta!`);fiPop(1,"a vuoto","lo");await fiW(600);continue;}
    const hits=e.id==="raffica"?3:1,t=1-w;
    if(!q)for(const x of[5,13,20]){f.off[w]=x;fiDraw();await fiW(38);if(fi!==f)return;}
    for(let h=0;h<hits;h++){const part=h===hits-1?e.d-Math.floor(e.d/hits)*(hits-1):Math.floor(e.d/hits);play("punch",10);buzz(m.k==="p"?40:18);f.sh=1;f.fl[t]=1;hp[t]-=part;bar();fiPop(t,"−"+part,e.ef>0?"hi":e.ef<0?"lo":"");
      for(let s=0;s<(q?1:4);s++){f.fx={x:t,y:62+(h*9)%22,t:s,c:FC[m.st]};if(s===1)f.fl[t]=0;f.off[t]=q?0:-[4,7,4,2][s];f.fr++;fiDraw();await fiW(q?60:55);if(fi!==f)return;}
      f.fx=null;f.fl[t]=0;f.sh=0;}
    say(`${e.back?(w?`${nm} contrattacca`:"Contrattacchi"):`${chi}: ${mn}`}, ${e.d} danni.${e.ef>0?" Stile in vantaggio!":e.ef<0?" Stile in svantaggio.":""}${e.g?" La guardia ha retto.":""}${e.br?" Guardia rotta!":""}${e.dr?` ${w?"Perdi":"Toglie"} ${e.dr} energia.`:""}`);
    if(!q)for(const x of[12,5,0]){f.off[w]=x;f.off[t]=0;fiDraw();await fiW(38);if(fi!==f)return;}else fiDraw();
    if(e.ko&&(f.tut!==undefined||f.soft)){await fiW(300);break;}if(e.ko){play("ko");buzz([60,40,160]);for(let s=1;s<=(q?1:8);s++){f.down[t]=q?1:s/8;f.fr++;fiDraw();await fiW(60);if(fi!==f)return;}break;}
    await fiW(q?350:520);
  }
  if(fi!==f)return;f.off=[0,0];f.gd=[0,0];f.busy=false;if(f.tut!==undefined){taStep();if(f.tale){fiHud();return;}}fiHud();fiDraw();if(f.F.over)fiEnd();else{const b=$("#cb-y .go")||$("#cb-m .go")||$(`#cb-m button[data-k="${id}"]:not(:disabled)`)||$("#cb-m button:not(:disabled)");if(b)b.focus({preventScroll:true});}
}
function fiEnd(){
  if(fi.soft){saEnd();return;}
  const f=fi,w=f.F.over===1,P=pgOf(),ar=P.ar||(P.ar={b:0,n:0,w:0}),o=f.o;let tip="",nx=null;
  if(!f.test){ar.n++;if(w){ar.w++;if(f.i===ar.b){ar.b++;nx=FO[ar.b];}}saveState();}
  if(w)tip=f.test?"Era una prova: la scala non cambia.":nx?`Prossimo avversario: ${nx.n}.`:ar.b>=FO.length?"Hai battuto il Campione: nessuno è rimasto in piedi.":"";
  else{const bs=o.sty.length<2?Object.keys(FS).find(k=>FS[k].w===o.sty[0]):null;tip=bs&&!f.me.sty.includes(bs)?`Il suo punto debole è lo stile ${FS[bs].n}: si sblocca con ${styNeed(bs)}.`:bs&&!f.used.has(bs)?`Prova lo stile ${FS[bs].n}: contro ${FS[o.sty[0]].n} fa il 25% di danni in più.`:fPot(f.me)<o.r-5?`Lui ha potenza ${o.r}, tu ${fPot(f.me)}: con altri allenamenti ci arrivi.`:"Ci sei vicino: guarda cosa sta per fare prima di scegliere la mossa.";}
  $("#cb-et").textContent=w?"Vittoria!":"Sconfitta";$("#cb-ed").textContent=`${w?`Hai battuto ${o.n}`:`${o.n} ti ha battuto`} in ${f.F.n} turni. ${tip}`;$("#cb-end").classList.toggle("lose",!w);
  $("#cb-eb").innerHTML=`<button class="btn pri" data-a="${nx?"fi-go":"fi-again"}" data-i="${f.i+1}">${nx?"Affronta "+esc(nx.n):"Rivincita"}</button><button class="btn" data-a="fi-x">Torna al lottatore</button>`;
  $("#cb-end").hidden=false;setTimeout(()=>{if(fi===f){w?play("lvup"):play("undo");const b=$("#cb-eb button");b&&b.focus({preventScroll:true});}},w?500:200);
}
let evoT=[];
function evoGo(){
  if(!pgPend())return;const P=pgOf();P.s++;pgSee=null;pgBack=false;saveState();pgBadge();
  const e=$("#evo"),c=$("#evo-c"),w=Math.min(300,innerWidth-40,(innerHeight-250)*PB_W/PB_H),A=pgSprite(pgOpt({})),B=A,wh=[255,255,255];
  e.style.setProperty("--e1","#2f60d6");e.style.setProperty("--e0","#12296e");
  $("#evo-t").textContent=pgName(P.s);$("#evo-d").textContent="Hai dimostrato di fare sul serio: da oggi combatti da Sfidante.";
  evoT.forEach(clearTimeout);evoT=[];e.className="evo";e.hidden=false;pgPut(c,A,w);
  const fin=()=>{e.className="evo fin";pgPut(c,B,w);e.dataset.ok="1";play("evo2");buzz([60,40,140]);};
  delete e.dataset.ok;if(calm()){fin();return;}
  play("evo1");
  /* alternanza lenta: mai più di 3 cambi al secondo */
  [[500,A],[950,B],[1350,A],[1720,B],[2080,A],[2430,B]].forEach(([t,im],i)=>evoT.push(setTimeout(()=>{if(!i)e.className="evo run";pgPut(c,pgShade(im,wh),w);},t)));
  evoT.push(setTimeout(fin,2850));
}
function evoEnd(){const e=$("#evo");if(e.hidden||!e.dataset.ok)return false;e.hidden=true;evoT.forEach(clearTimeout);if(view==="lottatore")renderPg();return true;}

