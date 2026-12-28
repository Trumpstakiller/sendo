/*TFCORE*/
/* Regole pure: misure in pixel della scena, tempi in secondi. Il giocatore è sempre a sinistra. */
const TC={W:1227,H:414,F:336,L:236,R:940,near:104,T:60,DG:.46,U:62};
const TM={
  j1:{s:.06,a:.05,r:.13,d:2.4,st:.48,kb:4,re:132,ad:5,c:4,lu:4},
  j2:{s:.06,a:.05,r:.13,d:2.4,st:.48,kb:4,re:134,ad:5,c:4,lu:5},
  j3:{s:.07,a:.05,r:.18,d:3.4,st:.7,kb:7,re:138,ad:8,c:5,lu:8},
  hv:{s:.15,a:.08,r:.34,d:6,st:.95,kb:38,re:130,ad:0,mv:48,c:15,lu:0},
  up:{s:.2,a:.07,r:.5,d:5.5,st:.6,kb:26,re:154,ad:12,fw:16,c:13,lu:0},   /* montante breve: carica corta, atterra mezzo passo avanti */
  mo:{s:1.11,a:.07,r:.7,d:10,st:9,kb:0,re:999,ad:0,c:0,lu:0},            /* montante caricato: chiude la combo e gira lo schermo */
  gl:{s:.445,a:.05,r:.4,d:6,st:.26,kb:8,bk:13,re:166,lu:0,mi:137},   /* borsettata: è il colpo da lontano, G lo sceglie spesso già da mi */
  gc:{s:.17,a:.07,r:.42,d:6,st:.3,kb:34,re:146,lu:38},
  gh:{s:.7,a:.09,r:.6,d:10,st:.42,kb:30,re:160,lu:50}};
/* quanto è reattiva G: p = para il primo colpo, c = contrattacca dopo la parata, b = si libera a metà combo (sempre meno, più è stanca), w = pausa tra una decisione e l'altra, d = danni */
const TG_D={facile:{n:"Leggera",p:.17,c:.35,b:.42,w:[.7,1.3],d:.7,h:.9},pari:{n:"Normale",p:.36,c:.6,b:.85,w:[.4,.85],d:.96,h:1.18},dura:{n:"Dura",p:.45,c:.75,b:.95,w:[.28,.62],d:1.02,h:1.26}};
const tfK=v=>.84+.32*Math.max(0,Math.min(100,v||0))/100; /* ogni statistica pesa da -16% a +16% */
function tfMake(o,rnd){
  const g=TG_D[o.d]||TG_D.pari,f=(x,hp)=>({x,hp,max:hp,m:null,t:0,stun:0,guard:false,gt:0,gh:0,dg:0,inv:0,row:0,hit:false});
  const p=f(560,Math.round(145*tfK(o.massa))),e=f(710,Math.round(200*g.h));
  Object.assign(p,{fia:100,fw:0,ch:0,cht:0,k:tfK(o.forza),kr:tfK(o.resistenza),kc:tfK(o.recupero),q:[]});Object.assign(e,{wait:1.1,go:0,got:0,gp:0,k:g.d*.95});
  return{p,e,g,rnd,t:0,left:TC.T,timed:!!o.timed,u:1,mv:0,sep:o.sep||176,C:{n:0,t:0,t0:0},used:false,over:0,ev:[],s:{hit:0,thr:0,grd:0,per:0,dod:0,sup:0,ult:0,best:0,got:0,free:0,vary:0,hv:0}};
}
/* a = tap | fwd | back | up; gOn / gOff */
function tfAct(S,a){const p=S.p;if(S.over||S.lab)return;if(a==="gOn"){p.want=true;return;}if(a==="gOff"){p.want=false;return;}p.q.push([a,S.t]);if(p.q.length>3)p.q.shift();}
function tfFree(p){const M=p.m&&TM[p.m];return!p.stun&&!(p.dg>.12)&&(!M||p.t>M.s+M.a+M.r*(p.m[0]==="j"?.4:p.m==="hv"?.55:.72));}
function tfDo(S,a){
  const p=S.p,ev=(t,o)=>S.ev.push({t,...o});let m=a==="fwd"?"hv":a==="up"?"up":null;
  if(a==="back"){if(p.fia<14){ev("tired");return;}p.fia-=14;p.fw=.45;p.dg=TC.DG;p.inv=.3;p.m=null;p.guard=false;ev("dodge");return;}
  if(m==="up"&&S.C.n===4&&!S.used&&S.t-S.C.t<=.9&&S.e.x-p.x<215){m="mo";const e=S.e;e.stun=9;e.sk=0;e.m=null;e.guard=false;e.inv=0;S.C.t=S.t;p.q=[];S.x0=p.x;ev("charge");}
  if(a==="tap"){p.ch=S.t-p.cht<.6?p.ch%3+1:1;p.cht=S.t;m="j"+p.ch;}else p.ch=0;
  const M=TM[m];p.dg=0;p.weak=p.fia<M.c;p.fia=Math.max(0,p.fia-M.c);p.fw=.45;p.m=m;p.t=0;p.hit=false;p.adv=false;p.guard=false;S.s.thr++;
  if(p.weak)ev("tired");ev("swing",{m});
  /* G vede partire il colpo: se è libera può pararlo */
  const e=S.e;if(!e.nob&&!e.stun&&!e.m&&!e.guard&&!S.punish&&e.x-p.x<176&&S.rnd()<S.g.p){e.guard=true;e.gt=0;e.gp=.42+S.rnd()*.3;}
}
function tfHurt(S,w,m){ /* w = 0 colpisce il giocatore, 1 colpisce G */
  const M=TM[m],a=w?S.e:S.p,b=w?S.p:S.e,s=w?-1:1,rm=w?Math.max(0,S.sep-a.x+b.x):99,kb=Math.min(M.kb,rm),ev=o=>S.ev.push({t:"hit",w:1-w,m,kb,...o});let d=M.d*a.k*(a.weak&&!w?.5:1);
  if(m==="mo"){b.hp=Math.max(1,b.hp-d);S.used=true;S.s.sup++;S.s.hit++;S.C.n=5;S.ev.push({t:"hit",w:1,m,d});S.ev.push({t:"super",s:S.t-S.C.t0});return;}
  if(b.inv>0){S.ev.push({t:"miss",w:1-w});if(w){S.s.dod++;S.open=.55;}return;}
  /* a metà combo G prova a liberarsi, ma non se l'hai aperta con una parata perfetta o una schivata */
  if(!w&&!b.nob&&m==="hv"&&S.C.n===3&&!S.C.sure&&S.t-S.C.t<.9&&S.rnd()<S.g.b*(.3+.7*b.hp/b.max)){b.guard=true;b.gt=0;b.gp=.3;b.stun=0;S.s.free++;S.ev.push({t:"free"});}
  if(b.guard){
    const pf=w&&b.gt<.24;if(w){S.s.grd++;if(pf)S.s.per++;b.fia=Math.max(0,b.fia-(pf?0:12));if(b.fia<=0){b.guard=false;b.want=false;b.stun=.5;S.ev.push({t:"broke"});}}
    d*=pf?0:.18;b.hp=Math.max(w?0:1,b.hp-d);const gk=Math.min(rm,!pf&&M.bk||M.kb*.7);b.x+=s*gk;S.ev.push({t:pf?"perfect":"block",w:1-w,d,m,kb:gk});
    if(w){a.m=null;a.sk=0;a.stun=pf?.95:.34;if(pf)S.open=.95;}else{S.C.n=0;a.stun=m[0]==="j"?.12:.3;a.m=null;b.ctr=.7;b.gp=Math.min(b.gp,m[0]==="j"?.2:.1);}
    return;
  }
  const arm=!w&&(b.m==="gh"&&b.t<TM.gh.s||b.m==="gc")&&m[0]==="j"; /* il colpo pesante e il contrattacco di G non si fermano con un pugno */
  b.hp-=d;if(w){S.s.got++;S.C.n=0;}else{S.s.hit++;b.row=S.t-(b.last||-9)<.9?b.row+1:1;b.last=S.t;S.s.best=Math.max(S.s.best,b.row);}
  if(!arm){b.m=null;b.stun=M.st;b.sk=M.st;b.x+=s*kb;b.guard=false;}
  if(!w){const C=S.C;
    if(S.t-C.t>.9)C.n=0;
    if(m[0]==="j"){if(C.n<3){C.n++;C.x=0;}else if(C.n===3)C.x++;else C.n=1;}else if(m==="hv"){S.s.hv++;C.n=C.n===3?4:0;}else C.n=C.n===4?5:0;
    if(C.n===1){C.t0=S.t;C.sure=S.punish;}C.t=S.t;
    if(C.n===5){C.n=0;b.hp-=4;d+=4;S.ev.push({t:"combo"});}
    else if(m==="up")b.inv=.75;
    else if(b.row>=7&&C.n<4){b.row=0;b.stun=0;b.inv=.5;b.x+=26;b.go=1;b.got=.3;b.wait=.35;C.n=0;} /* niente raffica infinita: G si stacca */
  }
  ev({d,arm,weak:a.weak});
}
/* u = ultimate, altrimenti il colpo finale della combo */
function tfSuper(S,u){const d=Math.round((u?TC.U:32)*S.p.k);if(u){S.u=0;S.used=true;S.s.ult++;}S.e.hp=Math.max(0,S.e.hp-d);S.e.stun=0;S.e.m=null;S.e.guard=false;S.e.wait=1;S.e.inv=.9;S.C.n=0;S.p.m=null;S.p.stun=0;S.p.fia=100;S.p.q=[];tfEnd(S);return d;}
function tfEnd(S){if(S.over)return;const p=S.p,e=S.e;if(p.hp<=0||e.hp<=0){S.over=p.hp<=0?2:1;S.ev.push({t:"ko",w:p.hp<=0?0:1});}else if(S.timed&&S.left<=0){const a=p.hp/p.max,b=e.hp/e.max;S.over=a>=b?1:2;S.time=true;S.ev.push({t:"time"});}}
function tfStep(S,dt){
  if(S.over)return;const p=S.p,e=S.e,R=S.rnd;S.t+=dt;const mo=p.m==="mo";if(S.timed&&!mo)S.left=Math.max(0,S.left-dt); /* in verticale non c'è limite: il tempo parte quando la scena è girata */
  if(S.u<1)S.u=Math.min(1,S.u+dt*.05); /* per ora la barra parte piena; dopo un tentativo a vuoto torna piena in 5 secondi */
  for(const f of[p,e]){f.t+=dt;if(f.stun)f.stun=Math.max(0,f.stun-dt);if(f.inv)f.inv=Math.max(0,f.inv-dt);const M=f.m&&TM[f.m];if(M&&f.t>=M.s+M.a+M.r)f.m=null;}
  if(S.open)S.open=Math.max(0,S.open-dt);S.punish=S.open>0;
  if(!mo&&S.C.n&&S.t-S.C.t>.9)S.C.n=0;
  /* giocatore */
  while(p.q.length&&S.t-p.q[0][1]>.6)p.q.shift();
  if(p.dg)p.dg=Math.max(0,p.dg-dt); /* si piega sul posto, i piedi non si spostano */
  if(tfFree(p)&&p.q.length)tfDo(S,p.q.shift()[0]);
  const can=!p.stun&&!p.m&&!p.dg;
  if(mo&&p.t>=1.04)p.x=Math.max(p.x,p.x+(e.x-TC.near-p.x)*Math.min(1,dt/Math.max(dt,TM.mo.s-p.t))); /* lo scatto accorcia la distanza rimasta */
  if(p.m==="up"&&p.t>TM.up.s+TM.up.a&&p.t<.64)p.x=Math.max(p.x,Math.min(e.x-TC.near,p.x+TM.up.fw*dt/.37));
  if(can&&p.want&&p.fia>4){if(!p.guard){p.guard=true;p.gt=0;}else p.gt+=dt;p.fia=Math.max(0,p.fia-9*dt);p.fw=.25;if(p.fia<=4)p.guard=false;}else p.guard=false;
  if(p.m&&TM[p.m].mv&&p.t<=TM[p.m].s)p.x=Math.max(p.x,Math.min(e.x-TC.near,p.x+TM[p.m].mv*dt/TM[p.m].s)); /* calcio: il mezzo passo di carica porta avanti */
  p.v=can&&!p.guard?S.mv*(S.mv>0?104:88):0;p.x+=p.v*dt;
  if(p.fw)p.fw=Math.max(0,p.fw-dt);else p.fia=Math.min(100,p.fia+30*p.kr*dt);
  /* banco di prova: solo avanti e indietro, G resta ferma al suo posto */
  if(S.lab){p.x=Math.max(380,Math.min(e.x-TC.near,p.x));return;}
  /* G */
  const D=e.x-p.x;
  if(e.guard){e.gt+=dt;e.gp-=dt;if(e.gp<=0){e.guard=false;e.wait=.05;if(e.ctr>0&&R()<S.g.c&&D<146){e.m="gc";e.t=0;e.hit=false;S.ev.push({t:"tell",m:"gc"});}}}
  if(e.ctr)e.ctr=Math.max(0,e.ctr-dt);
  if(!e.stun&&!e.m&&!e.guard){
    if(e.got>0){e.got-=dt;e.x+=e.go*66*dt;}else e.go=0;
    e.wait-=dt;
    if(e.wait<=0){const[w0,w1]=S.g.w;e.wait=w0+R()*(w1-w0);const r=R(),B=TM.gl;
      if(D>136){e.go=-1;e.got=Math.min(.6,(D-(D>B.re?148:120))/66);if(D<158&&r<.3)e.m="gh";else if(D>=B.mi&&D<=B.re-2&&r<.72)e.m="gl";}
      else if(r<.42)e.m="gl";else if(r<.66)e.m="gh";else if(r<.8){e.guard=true;e.gt=0;e.gp=.5+R()*.5;}else{e.go=1;e.got=.35;}
      if(e.m){e.t=0;e.hit=false;e.go=0;S.ev.push({t:"tell",m:e.m});}}
  }
  /* colpi a segno: contano una volta sola, quando il colpo è disteso */
  for(const w of[0,1]){const a=w?e:p,b=w?p:e,M=a.m&&TM[a.m];if(!M||a.hit||a.t<M.s)continue;if(a.t>M.s+M.a){a.hit=true;continue;}
    if(!w&&!a.adv){a.adv=true;p.x=Math.max(p.x,Math.min(e.x-TC.near,p.x+M.ad));} /* ogni colpo fa un piccolo passo avanti: la combo non perde il bersaglio */
    if(e.x-p.x<=M.re){a.hit=true;
      if(!w&&!b.guard&&S.C.n===3&&S.C.x>0&&a.m[0]==="j"&&S.t-S.C.t<.9){b.guard=true;b.gt=0;b.gp=.45;b.stun=0;S.s.vary++;S.ev.push({t:"vary"});} /* un pugno di troppo si perdona, al secondo G si copre: la combo va avanti con il colpo pesante */
      tfHurt(S,w,a.m);}
  }
  /* spazio: non ci si attraversa, non si esce dalla sala né dallo schermo */
  p.x=Math.max(TC.L,Math.min(TC.R-TC.near,p.x));e.x=Math.max(TC.L+TC.near,Math.min(TC.R,e.x));
  let g=TC.near-(e.x-p.x);if(g>0){p.x-=g/2;e.x+=g/2;if(p.x<TC.L){p.x=TC.L;e.x=TC.L+TC.near;}if(e.x>TC.R){e.x=TC.R;p.x=TC.R-TC.near;}}
  if(e.x-p.x>S.sep){if(p.dg||p.v<0)p.x=e.x-S.sep;else e.x=p.x+S.sep;}
  tfEnd(S);
}
/*END TFCORE*/
