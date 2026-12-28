/* ---- riconoscimento dei segni: un tratto è una lista di punti [t in ms, x, y] in pixel dello schermo ---- */
const SG_N=48,SG_T=(()=>{ /* modelli: S, cerchio e V, tracciati in tutti i versi in cui li fa un pollice */
  const T=[],f=(n,g)=>{const a=[];for(let i=0;i<64;i++)a.push(g(i/63));T.push([n,a],[n,a.slice().reverse()]);};
  for(const w of[.8,1,1.25])f("S",u=>{const a=u<.5?-.35-(u*2)*(Math.PI*1.18):0,b=u>=.5?-Math.PI/2+((u-.5)*2)*(Math.PI*1.18):0;return u<.5?[w*Math.cos(a),-1+Math.sin(a)]:[w*Math.cos(b),1+Math.sin(b)];});
  for(let k=0;k<8;k++)for(const g of[.86,1,1.14])f("O",u=>{const a=k*Math.PI/4+u*g*2*Math.PI;return[Math.cos(a),Math.sin(a)];});
  for(const w of[.55,.9])f("V",u=>u<.5?[-w+2*u*w,-1+4*u]:[(2*u-1)*w,1-4*(u-.5)]);
  return T.map(([n,a])=>[n,sgNorm(a)]);
})();
function sgLen(a){let s=0;for(let i=1;i<a.length;i++)s+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return s;}
/* stesso numero di punti a distanza uguale, stesso riquadro, centro a zero */
function sgNorm(a){
  const I=sgLen(a)/(SG_N-1),o=[a[0]];let d=0,p=a[0];
  for(let i=1;i<a.length&&o.length<SG_N;i++){let q=a[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);while(d+l>=I&&l>0&&o.length<SG_N){const k=(I-d)/l;p=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];o.push(p);l=Math.hypot(q[0]-p[0],q[1]-p[1]);d=0;}d+=l;p=q;}
  while(o.length<SG_N)o.push(a[a.length-1]);
  return sgBox(o);
}
function sgBox(o){const X=o.map(p=>p[0]),Y=o.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(1e-6,Math.max(...X)-x0),h=Math.max(1e-6,Math.max(...Y)-y0),m=Math.max(w,h),W=Math.max(w,m*.35),H=Math.max(h,m*.35),r=o.map(p=>[(p[0]-x0)/W,(p[1]-y0)/H]),cx=r.reduce((s,p)=>s+p[0],0)/r.length,cy=r.reduce((s,p)=>s+p[1],0)/r.length;return r.map(p=>[p[0]-cx,p[1]-cy]);}
/* il segno più simile, provando a inclinare il tratto fino a 30 gradi per parte: [nome, somiglianza da 0 a 1, distacco dal secondo] */
function sgCerca(P){
  const R=[-30,-20,-10,0,10,20,30].map(g=>{const a=g*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return sgNorm(P.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c]));}),B={};
  for(const[n,t]of SG_T)for(const q of R){let d=0;for(let i=0;i<SG_N;i++)d+=Math.hypot(q[i][0]-t[i][0],q[i][1]-t[i][1]);const v=Math.max(0,1-d/SG_N/.5);if(!(B[n]>=v))B[n]=v;}
  const L=Object.entries(B).sort((a,b)=>b[1]-a[1]);return[L[0][0],L[0][1],L[0][1]-L[1][1]];
}
/* tratto finito: "→" "←" "↑" "↓" "S" "O" "V" oppure null (non riconosciuto) */
function sgTratto(H){
  const P=H.map(h=>[h[1],h[2]]);if(P.length<2)return null;const L=sgLen(P),a=P[0],b=P[P.length-1],dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy),t=H[H.length-1][0]-H[0][0];
  if(D>=30&&D/L>.88)return t<600?Math.abs(dx)>=Math.abs(dy)?dx>0?"→":"←":dy>0?"↓":"↑":null;
  if(L<90||P.length<5||t>1800)return null;
  const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y);if(Math.max(w,h)<34||Math.min(w,h)<16)return null;
  const[n,v,k]=sgCerca(P);if(n==="O"&&D/Math.max(w,h)>.8)return null; /* un arco non è un cerchio */
  return v>=.66&&k>=.05?n:null;
}
