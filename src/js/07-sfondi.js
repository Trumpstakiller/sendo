/* tinte della pelle: contorno, ombra, medio, luce, lampo */
const PG_SKIN=[["#5a2236","#b4543f","#e8915f","#ffc58d","#ffe7bd"],["#4e1c2e","#9a4835","#cf7a48","#f2ab6c","#ffdaa0"],["#3f1628","#7e3a2c","#b3633a","#da8f52","#f6c384"],["#2e1024","#5f2a28","#8c4a30","#b57044","#dba26c"],["#1f0b1e","#432027","#673830","#8d563f","#b98260"]];
/* taglia di una zona, da 1 a 4 */
const PG_SZ=[0,.2,.5,.8],pgSize=v=>PG_SZ.filter(x=>(v||0)>=x).length;
function pgImg(P){const d=new Uint8ClampedArray(P.W*P.H*4);for(let i=0;i<P.c.length;i++){const k=P.c[i];if(!k)continue;const n=parseInt(k.length===4?k[1]+k[1]+k[2]+k[2]+k[3]+k[3]:k.slice(1,7),16);d[i*4]=n>>16;d[i*4+1]=n>>8&255;d[i*4+2]=n&255;d[i*4+3]=255;}return{w:P.W,h:P.H,d};}
/* ---------- Sfondi: stessa griglia di pixel del lottatore, cielo a retino ---------- */
const PG_BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const PG_SC={sera:{sky:["#2b1a5e","#5a2380","#a63182","#e8516b","#ff8a56","#ffc15e"],far:"#7a2a78",near:"#43195c",fl:["#8a3d3f","#6a2a40","#b5574a","#4a1a38"]},
  neve:{sky:["#0e1245","#182364","#24408a","#3568aa","#5a97c6","#93c9dd"],far:"#2b4f8e",near:"#152660",fl:["#c4dcf2","#93b4dc","#f2fbff","#6685bd"]},
  canyon:{sky:["#1f7fc0","#3fa8d8","#79cde0","#bfe6d6","#ffe9b0","#ffd188"],far:"#e08a5a",near:"#b4513f",fl:["#dc8a4a","#b8603c","#f7b765","#8c3d36"]},
  giungla:{sky:["#0b3a4a","#0f5a58","#1b7f62","#46a86a","#93d07a","#e2f0a0"],far:"#1f7a5a",near:"#0c3b45",fl:["#4f9a4a","#2c6f4a","#8ccc5a","#1c4a42"]},
  savana:{sky:["#b8421f","#dc6a24","#f59a30","#ffc24a","#ffe07a","#fff2b0"],far:"#c0702c",near:"#5a2a2a",fl:["#d8a040","#b07a30","#f4cc62","#7a4a28"]},
  palestra:{sky:["#2a3358","#3d4a78","#566698","#7686b4","#98a6cc","#b8c4de"],far:"#c9a26a",near:"#7d4c30",fl:["#9a6a48","#7d5236","#b5835c","#4f2f22"]},
  vulcano:{sky:["#140a24","#2c0f34","#571640","#8e2038","#cf3a2a","#ff7a2e"],far:"#3a1838",near:"#1c0e28",fl:["#33203a","#231430","#4a2c48","#120a1c"]}};
function pgScene(t,W,H){
  const c=new Array(W*H),D=PG_SC[t],hz=Math.round(H*.77),mid=W>>1,set=(x,y,k)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)c[y*W+x]=k;},box=(a,b,y0,y1,k)=>{for(let y=y0;y<y1;y++)for(let x=a;x<b;x++)set(x,y,k);};
  for(let y=0;y<hz;y++)for(let x=0;x<W;x++){const v=y/hz*(D.sky.length-1),i=Math.floor(v),f=v-i,q=(PG_BAY[y&3][x&3]+.5)/16,z=f<.3?0:f>.7?1:(f-.3)/.4;c[y*W+x]=D.sky[Math.min(D.sky.length-1,i+(z>q?1:0))];}
  const disc=(cx,cy,r,k,k2)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)set(cx+x,cy+y,k2&&x+y<-r*.35?k2:k);},N=(x,s)=>Math.sin(x*.11+s)*4+Math.sin(x*.27+s*2)*2,ridge=(h,a,s,sc,k,top)=>{for(let x=0;x<W;x++){const y0=Math.round(hz-h-N(x*sc,s)*a);for(let y=y0;y<hz;y++)set(x,y,top&&y<y0+2?top:k);}};
  if(t==="sera"){disc(mid,hz-27,27,"#ffd35c","#fff0a0");for(let k=0;k<5;k++)for(let x=mid-27;x<mid+28;x++)set(x,hz-22+k*5,D.sky[4]);ridge(13,1.2,1,1,D.far);ridge(6,.8,4,1.3,D.near);
    for(const x of[5,W-6]){box(x-1,x+2,hz-46,hz,"#3a1030");set(x-1,hz-46,"#7a2a48");box(x-4,x+5,hz-47,hz-45,"#3a1030");box(x-2,x+3,hz-42,hz-34,"#e8453a");box(x-1,x+2,hz-41,hz-35,"#ff8a4a");set(x,hz-38,"#ffe08a");set(x,hz-33,"#3a1030");}}
  if(t==="palestra"){ /* fascia Sendō, lampade, lavagna con i nomi, sacco e bancone */
    for(const x of[Math.round(W*.27),Math.round(W*.73)]){for(let y=6;y<64;y++){const w=8+y*.42;for(let k=-Math.round(w);k<=w;k++)if(((x+k+y)&1)&&y<62-(k/w)*(k/w)*7)set(x+k,y,D.sky[Math.min(5,3+(y>>5))]);}box(x-9,x+10,3,6,"#fff6c0");box(x-7,x+8,0,3,"#23283f");}
    box(0,W,hz-66,hz-62,"#1538d6");box(0,W,hz-62,hz-58,"#ffd000");box(0,W,hz-58,hz-54,"#ff2a2a");
    const lx=mid-19,ly=hz-126;box(lx-2,lx+40,ly-2,ly+48,D.near);box(lx,lx+38,ly,ly+46,"#1f3d36");for(let k=0;k<10;k++){const w=12+((k*7)%13);for(let x=0;x<w;x++)if((x*5+k)%7)set(lx+7+x,ly+4+k*4,"#cfe0d4");set(lx+3,ly+4+k*4,"#ffd000");}
    const bx=16;box(bx,bx+1,0,hz-104,"#23283f");box(bx-7,bx+8,hz-104,hz-52,"#8c1f2a");box(bx-7,bx-4,hz-104,hz-52,"#b8323c");box(bx+4,bx+8,hz-104,hz-52,"#5c141c");for(const y of[hz-100,hz-58])box(bx-7,bx+8,y,y+2,"#23283f");
    const dx=W-44;box(dx,W,hz-44,hz,D.near);box(dx-3,W,hz-48,hz-44,D.far);for(let x=dx+10;x<W;x+=11)box(x,x+1,hz-40,hz,"#5f3822");box(W-24,W-8,hz-60,hz-49,"#23283f");box(W-22,W-10,hz-58,hz-51,"#7fd0ff");}
  if(t==="neve"){disc(W-17,17,9,"#e6f4ff","#ffffff");disc(W-14,14,2,"#c2d9ef");disc(W-20,20,1,"#c2d9ef");for(const[x,y]of[[9,8],[22,15],[34,6],[14,27],[46,12],[5,40],[52,24],[28,20]])set(x,y,"#ffffff");ridge(22,2,2,1,D.far,"#bcd9ef");
    for(const[px,h]of[[3,36],[14,26],[W-5,38],[W-16,27],[25,17],[W-27,18]])for(let y=0;y<h;y++){const w=((y%7)+1)*.75+y*.11;for(let x=-Math.round(w);x<=Math.round(w);x++)set(px+x,hz-h+y,y%7<2&&x<=0&&y>2?"#d9ecfa":D.near);}}
  if(t==="canyon"){disc(15,15,8,"#fff6c0","#ffffff");for(const[a,b,h,k,l]of[[0,18,38,D.far,"#f4ab72"],[W-22,W,44,D.far,"#f4ab72"],[-4,9,23,D.near,"#d4704c"],[W-12,W+3,26,D.near,"#d4704c"],[27,42,13,D.far,"#f4ab72"]])for(let y=0;y<h;y++)for(let x=a-Math.floor(y/9);x<b+Math.floor(y/9);x++)set(x,hz-h+y,y<2||x<a+3?l:y%8===0?D.near:k);
    for(const[x,h]of[[W-19,15]]){box(x,x+3,hz-h,hz,"#2f7a4a");box(x-4,x-2,hz-h+3,hz-h+9,"#2f7a4a");box(x-3,x,hz-h+7,hz-h+9,"#2f7a4a");box(x+5,x+7,hz-h+5,hz-h+10,"#2f7a4a");box(x+3,x+6,hz-h+8,hz-h+10,"#2f7a4a");box(x,x+1,hz-h,hz,"#63b45a");}}
  if(t==="giungla"){for(let k=0;k<3;k++)for(let y=0;y<hz;y++)for(let x=0;x<5+k;x++)if((x+y)&1)set(18+k*17+x-y*.28,y,D.sky[Math.min(5,3+(y*3/hz|0))]);ridge(24,1.6,3,1.2,D.far,"#3da06a");ridge(12,1.4,6,1.8,"#145a50","#2a8a5e");
    const leaf=(x,y,dx,dy,n,k,l)=>{for(let i=0;i<n;i++){const w=Math.sin(i/n*Math.PI)*3.2;for(let j=-Math.round(w);j<=Math.round(w);j++)set(x+dx*i+(dy?j*.4:0),y+dy*i+i*i*.03+j,j<0?l:k);}};
    for(const[x,y,dx,dy,n]of[[-2,6,1,.2,22],[-2,14,.8,.7,19],[-2,2,.9,-.1,16],[W+1,4,-1,.25,22],[W+1,13,-.8,.7,20],[W+1,0,-1,0,15],[-2,hz-10,.8,-.5,14],[W+1,hz-12,-.8,-.5,15]])leaf(x,y,dx,dy,n,D.near,"#1c6a55");
    for(const[x,h]of[[29,16],[W-24,22]])for(let y=0;y<h;y++)set(x+Math.sin(y*.5)*.9,y,"#0c3b45");}
  if(t==="savana"){disc(mid+4,hz-20,20,"#fff6c8","#ffffff");ridge(9,.9,2,1,D.far);const tree=(x,h,w)=>{for(let y=0;y<h;y++){set(x+Math.sin(y*.3),hz-y,D.near);set(x+1+Math.sin(y*.3),hz-y,D.near);}for(let k=0;k<3;k++)for(let i=-w+k*3;i<=w-k*3;i++)for(let j=0;j<3;j++)set(x+i+(k%2?2:-1),hz-h-k*3-j+(Math.abs(i)>w-k*3-2?1:0),j===2?"#8a4a30":D.near);};tree(10,30,12);tree(W-11,22,10);
    for(let x=0;x<W;x++){const h=2+((x*7)%5)+((x*13)%3);for(let y=0;y<h;y++)set(x,hz-y,(x%3)?"#a8702c":"#d8a040");}}
  if(t==="vulcano"){const vx=mid-2;for(let y=0;y<44;y++){const w=7+y*.62+N(y*2,3)*.25;for(let x=-Math.round(w);x<=Math.round(w);x++)set(vx+x,hz-44+y,x<-w*.35?"#54244a":D.far);}
    box(vx-7,vx+8,hz-45,hz-43,"#ffd35c");box(vx-6,vx+7,hz-43,hz-41,"#ff7a2e");for(let y=0;y<42;y++){const a=vx-2+Math.sin(y*.28)*2.6+y*.12;set(a,hz-42+y,"#ffd35c");set(a+1,hz-42+y,"#ff7a2e");set(a-1,hz-42+y,"#cf3a2a");if(y>16){set(a-5-(y-16)*.42,hz-42+y,"#ff7a2e");set(a-6-(y-16)*.42,hz-42+y,"#cf3a2a");}}
    for(const[x,y,r]of[[vx-5,hz-52,5],[vx+3,hz-58,7],[vx+12,hz-66,6],[vx-1,hz-68,5]])disc(x,y,r,"#40203e","#5e2f50");ridge(5,.8,5,1.4,D.near);}
  for(let y=hz;y<H;y++)for(let x=0;x<W;x++){const d=y-hz,p=(x-W/2)/(1+d*.055);let k=D.fl[0];if(d===0)k=D.fl[3];else if(d===1)k=D.fl[2];else if(t==="sera"||t==="palestra"){if(((p+500)%11)<.8)k=D.fl[1];else if(d%8===0&&((Math.floor((p+500)/11)+d/8)&1))k=D.fl[1];}
    else if(t==="vulcano"){const q=Math.sin(x*.35+d*.9)+Math.sin(x*.17-d*.6);if(Math.abs(q)<.1)k="#ff7a2e";else if(Math.abs(q)<.24)k="#8e2038";else if((x*7+d*13)%23===0)k=D.fl[2];}
    else if((x*7+d*13)%29===0)k=D.fl[1];else if((x*5+d*11)%37===0)k=D.fl[2];else if((t==="giungla"||t==="savana")&&(x*11+d*5)%31<2)k=D.fl[1];c[y*W+x]=k;}
  return{W,H,c,sh:D.fl[1],sh2:D.fl[3]};}
/* cosa si muove nell'aria: fiocchi, polvere, lucciole, scintille */
const PG_FX={palestra:["#ffffff",5,.25,-.12,1],sera:["#ffe08a",7,.5,-.7,1],neve:["#ffffff",16,-.5,1.3,0],canyon:["#f7dca0",7,1.6,.05,0],giungla:["#e8ff8a",9,.35,-.3,1],savana:["#fff2b0",8,.9,-.15,1],vulcano:["#ffb03c",14,.25,-1.4,0]};
function pgFx(t,f,W,H,set){const[k,n,vx,vy,bl]=PG_FX[t];for(let i=0;i<n;i++){if(bl&&(f+i*3)%9<3)continue;const x=(((i*37+11)+f*vx*(1+(i%3)*.25)+Math.sin(f*.2+i)*2)%W+W)%W,y=(((i*53+7)+f*vy*(1+(i%4)*.2))%H+H)%H;set(Math.round(x),Math.round(y),k);}}

