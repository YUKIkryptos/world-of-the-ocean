// ---------- one picture ----------
let frameN=0,tt3=0;const lastSh={};
const hs3=(s,i)=>{const v=Math.sin(s+i*12.9898)*43758.5453;return v-Math.floor(v)},rgbC=(r,g,b)=>[Math.pow(r/255,2.2),Math.pow(g/255,2.2),Math.pow(b/255,2.2)];
// place on the screen of a point h above the sea: effects are put where the game has them, lifted by h
const up3=(y,h)=>y-h;
// the game fires from a rough place on the ship; the flame belongs at the muzzles of the nearest turret of the model
function atMuz(f){f.q=1;if(f.r<6.5)return;const c=Math.cos(f.a),n=Math.sin(f.a);let b=null,bd=1e9;for(const s of SH){const d=hyp(f.x-c*8-s.x,f.y-n*8-s.y);if(d<bd&&d<s.C.L*.62){bd=d;b=s}}const e=b&&SM3.get(b.key||b.C.key);if(!e||!e.mz||!e.mz.length)return;const C=Math.cos(b.a),S=Math.sin(b.a),u=((f.x-c*8-b.x)*C+(f.y-n*8-b.y)*S)/e.k[0];let m=null;bd=1e9;for(const r of e.mz){const d=Math.abs(r[0]-u);if(d<bd){bd=d;m=r}}if(e.mt.length===e.mz.length){let j=0;e.mt.forEach((t,i)=>{if(Math.abs(t*b.C.L/e.k[0]-u)<Math.abs(e.mt[j]*b.C.L/e.k[0]-u))j=i});m=e.mz[j]}const X=m[0]*e.k[0],Y=m[1]*e.k[2],R=m[2]*e.k[0]*1.04;f.x=b.x+X*C-Y*S+c*R;f.y=b.y+X*S+Y*C+n*R}
function fxOne(f,far){if(f.k==='mz'&&f.a!=null&&!f.q)atMuz(f);const k=f.t/f.T,s0=f._s||(f._s=1+Math.random()*96),r=f.r,x=f.x,y=f.y,h=i=>hs3(s0,i),z0=f.h||0;
 if(f.k==='sm'){const c=f.c?f._c||(f._c=rgbC(...f.c.split(',').map(Number))):[.05,.055,.065],R=r*(1+k*1.6)*1.45;LA.add(x,0,y-z0-k*(f.h?7:3),R,0,Math.min(1,k*9+.25)*(1-k)*Math.min(.95,(f.al||.5)*1.9),h(1),h(2)*6+k*.8,c[0]*1.5,c[1]*1.5,c[2]*1.5)}
 else if(f.k==='fk'){if(k<.22)LA.add(x,0,y,r*.9,7,1-k*4.4,h(1),h(2)*6,6,2.4,.5);LA.add(x,0,y,r*(.75+k*1.1),0,(1-k)*.9,h(3),h(4)*6,.03,.032,.036)}
 else if(f.k==='mz'){const a=1-k,R=r*.62,dx=f.a==null?0:Math.cos(f.a),dy=f.a==null?-.4:Math.sin(f.a),n=far?2:4;LG3.add(x,.2,y+2,R*2.8,9,a*.20,0,0,1.5,.6,.16);
  for(let i=0;i<n;i++){const d=R*(.15+.36*i+.9*k);LA.add(x+dx*d+(h(i)-.5)*R*.35,0,y-2+dy*d+(h(i+5)-.5)*R*.35,R*(.34+.13*i+.55*k),0,a*.62,h(i+9),h(i+3)*6,.30,.24,.18)}
  for(let i=0;i<(far?2:3);i++){const d=R*(.02+.40*i)*(.75+.6*k);LA.add(x+dx*d,0,y-2+dy*d,R*(.62-.13*i)*(.8+.45*k),2,Math.pow(a,.8)*.8,h(i+12),h(i+13)*6,1.9,.48,.05)}
  LA.add(x,0,y-2,R*.55,3,a*.55,0,0,2.6,1.25,.35);LA.add(x+dx*R*.3,0,y-2+dy*R*.3,R*1.7,3,a*.26,0,0,1.2,.42,.09)}
 else if(f.k==='ex'){const a=1-k,n=far?3:7;LG3.add(x,.2,y,r*3.2,9,a*.42,0,0,2.4,.85,.16);if(!far)LG3.add(x,.25,y,r*(.7+1.6*k),6,a*.5,h(3),0,1,1,1);
  for(let i=0;i<n;i++){const q=h(i+20)*TAU3,d=r*(.15+.75*k)*h(i+30),rs=r*(.45+.5*h(i+40))*(.7+.8*k);LA.add(x+Math.cos(q)*d,0,y-4+Math.sin(q)*d-k*r*.35,rs*1.25,0,Math.min(1,k*5)*a*.85,h(i+50),h(i+60)*6,.035,.033,.034)}
  for(let i=0;i<n;i++){const q=h(i)*TAU3,d=r*(.1+.7*k)*h(i+10),rs=r*(.42+.4*h(i+11))*(.6+.7*k);LA.add(x+Math.cos(q)*d,0,y-4+Math.sin(q)*d,rs,2,Math.pow(a,1.3),h(i+12),h(i+13)*6,2.4,.55,.06)}
  if(k<.35)LA.add(x,0,y-4,r*(.95+k),7,1-k*2.8,h(7),h(8)*6,5,1.7,.3);LA.add(x,0,y-4,r*2.1,3,a*.4,0,0,1.3,.42,.08);
  if(!far)for(let i=0;i<16;i++){const q=h(i+70)*TAU3,sp=.4+.8*h(i+80),d=r*(.35+1.9*k*sp),up=Math.sin(Math.min(1,k*1.2)*Math.PI)*r*.5*sp;if(i<10)LA.add(x+Math.cos(q)*d,0,y-4+Math.sin(q)*d-up,Math.min(1.1,r*.028),4,a*.95,0,Math.atan2(Math.sin(q)*d-up*.6,Math.cos(q)*d),6,2.8,.7,7*(1-k*.6));else LA.add(x+Math.cos(q)*d,0,y-4+Math.sin(q)*d-up,Math.min(1.3,r*.035)*(.6+.7*h(i)),8,a*.9,0,q+k*9,.02,.02,.02,1.7)}}
 else if(f.k==='ud'){const a=1-k,u=Math.sin(Math.min(1,k*1.7)*Math.PI),e=Math.min(1,k*5);
  LG3.add(x,.13,y,r*(.9+1.1*e),9,Math.pow(a,2)*.5,0,0,.35,.95,1.05);LG3.add(x,.15,y,r*(.4+.6*Math.sqrt(k)),5,a*.8,h(2),h(3)*6,1,1,1);LG3.add(x,.16,y,r*(.3+1.5*Math.sqrt(k)),6,a*.75,h(1),0,.95,.98,1);if(!far)LG3.add(x,.17,y,r*(.2+.8*Math.sqrt(k)),6,a*.5,h(4),0,1,1,1);
  if(u>0){const H=r*2.3*u,n=far?4:10;for(let i=0;i<n;i++){const q=i/(n-1);LA.add(x+(h(i+15)-.5)*r*(.2+.55*q),0,y-H*q*(.8+.3*h(i+25)),r*(.2+.2*q)*(.8+.5*h(i+5))*(.75+.5*k),1,a*(1-.4*q)*.9,h(i+30),h(i+40)*6,.84,.90,.93)}
   if(!far)for(let i=0;i<10;i++){const q=h(i+60)*TAU3,d=r*(.25+1.15*k*(.5+.7*h(i+70)));LA.add(x+Math.cos(q)*d,0,y+Math.sin(q)*d*.8-H*(.35+.5*h(i+80)),r*.13,1,a,h(i),0,.92,.97,1)}}}
 else if(f.k==='sp'){const a=1-k,u=Math.sin(Math.min(1,k*1.45)*Math.PI);LG3.add(x,.15,y,r*(.35+1.05*k),6,a*.8,h(1),0,.95,.97,1);LG3.add(x,.14,y,r*(.5+.9*k),5,a*.85,h(2),h(3)*6,1,1,1);
  if(u>0){const H=r*2.1*u,n=far?4:9;for(let i=0;i<n;i++){const q=i/(n-1);LA.add(x+(h(i+15)-.5)*r*(.14+.42*q),0,y-H*q*(.85+.25*h(i+25)),r*(.24+.26*q)*(.8+.5*h(i+5))*(.8+.55*k),1,a*(1-.35*q)*.95,h(i+30),h(i+40)*6,.80,.87,.90)}}
  if(!far)for(let i=0;i<8;i++){const q=h(i+20)*TAU3,d=r*(.3+1.1*k*(.4+.8*h(i+40)));LA.add(x+Math.cos(q)*d,0,y+Math.sin(q)*d-r*1.1*Math.max(0,u)*h(i+60),r*.10,1,a,h(i),0,.9,.95,1)}}}
// fire on a burning ship, always in the same places
function fire3(s,e,far){const n=s.dead?0:Math.max(s.fires.length,s.hp<s.max*.3?1:0);if(!n)return;const L=s.C.L,B=s.C.Wd,c=Math.cos(s.a),q=Math.sin(s.a),hh=B*.22,t=G.t;for(let i=0;i<n;i++){const u=((s.id*7.3+i*.37)%1-.5)*L*.7,w=((i%2)-.5)*B*.3,x=s.x+c*u-q*w,y=s.y+q*u+c*w-hh,R=B*.18+1.5;LA.add(x,0,y-R*.4,R*3.2,3,.55+.12*Math.sin(t*17+i*5),0,0,1.7,.62,.12);
  for(let j=0;j<(far?2:5);j++){const ph=t*(.9+.2*(j%3))+j*.21+i*.13+s.id*.31,k=ph%1;LA.add(x+k*R*.9+(hs3(s.id+i,j)-.5)*R,0,y-k*R*2.2,R*(1-.45*k),2,(1-k)*.95,hs3(j,i+Math.floor(ph)),k*2+j,2.6,.62,.07)}
  for(let j=0;j<(far?2:5);j++){const k=(t*.28+j*.2+i*.17+s.id*.11)%1;LA.add(x+k*R*7+(hs3(j,s.id+i)-.5)*R,0,y-R*1.6-k*R*5,R*(.8+2.7*k),0,Math.sin(Math.min(1,k*3)*HPI)*(1-k)*.72,hs3(j,i+9),j+k*1.5,.022,.022,.024)}}}
// the whole battlefield. see(s): may the player see this ship; vis(x,y,m): on the screen
B3.frame=(dt,sx,sy,U,vis,see,bat)=>{if(!B3.on)return;B3.thumbs();const t0=performance.now();frameN++;tt3+=dt;budget=dt>0?5:30;if(B3.mapDirty){mapTex();B3.mapDirty=false}
 const Q=QL[B3.q],pr=Math.min(2,DPR)*pk;if(Math.abs(pr-lastPR)>.001||cvG.__w!==W||cvG.__h!==H){rd.setPixelRatio(pr);rd.setSize(W,H,false);lastPR=pr;cvG.__w=W;cvG.__h=H}
 const hw=W/2/scale,hh=H/2/scale,cx=cam.x-sx/scale,cz=cam.y-sy/scale,px=1/(scale*pr),far=scale*DPR<.95;
 cam3.left=-hw;cam3.right=hw;cam3.top=hh*CT;cam3.bottom=-hh*CT;cam3.near=10;cam3.far=2400;cam3.position.set(cx,CT*1200,cz+ST*1200);cam3.lookAt(cx,0,cz);cam3.updateProjectionMatrix();
 UU.uT.value=tt3;UU.uSpin.value=(tt3*1.1)%TAU3;UU.uPx.value=px;envLight();
 sea.position.set(cx,0,cz);sea.scale.set(hw*2+20,1,hh*2+20);
 {let on=false;if(IS.length){const q=5*GC,mr=v=>v<0?-v:v>WORLD?2*WORLD-v:v,a0=cx-hw-60,a1=cx+hw+60,b0=cz-hh-60,b1=cz+hh+80;for(let y=b0;y<=b1+q&&!on;y+=q)for(let x=a0;x<=a1+q;x+=q)if(gS(SG,mr(x),mr(y))>-45){on=true;break}}land.visible=on;const st=Math.max(4,Math.ceil(Math.max((hw*2+50)/LNX,(hh*2+110)/LNY)/2)*2);LU.uGO.value.set(Math.floor((cx-hw-25)/st)*st,Math.floor((cz-hh-30)/st)*st,st)}
 if(sunL.castShadow){const R=Math.hypot(hw,hh*CT)+30,c=sunL.shadow.camera,tx=2*R/Q.sh;c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=50;c.far=2600;c.updateProjectionMatrix();const s=SUN0;const fx=Math.round(cx/tx)*tx,fz=Math.round(cz/tx)*tx;sunL.target.position.set(fx,0,fz);sunL.position.set(fx+s.x*1200,s.y*1200,fz+s.z*1200);sunL.shadow.normalBias=Math.min(2.2,.12+tx*.55);sunL.shadow.bias=-.0004-tx*.00035}
 else{sunL.target.position.set(cx,0,cz);sunL.position.set(cx+SUN0.x*1200,SUN0.y*1200,cz+SUN0.z*1200)}
 for(const e of SM3.values())e.n[0]=e.n[1]=e.n[2]=e.n[3]=0;trS=0;hullF.n=0;for(const m of meshI.values())m.userData.n=0;
 props(cx,cz,hw,hh,Q.tree);
 // fields of the villages lie on the ground
 const nr=scale*DPR>1.5,own=s=>s.side===1;
 for(const s of SH){if(s.dead>7)continue;const v=vis(s.x,s.y,s.C.L*.8),ok=see(s),e=v&&ok?putShip(s,s.C.L*scale*pr,dt):SM3.get(s.key||s.C.key);if(!v||!ok){const st=ST3.get(s);if(st&&!ok)st.tr=null;if(st&&ok&&e&&vis(s.x,s.y,420))trail(s,st,e,dt,1);continue}
  const st=ST3.get(s);trail(s,st,e,dt,1);if(!s.sub||s.dead)fire3(s,e,far);
  if(e.sp&&s.wing&&!s.dead){const c=Math.cos(s.a),n=Math.sin(s.a),[kx,ky,kz]=e.k;let j=0;for(const q of s.wing)if(q.type!=='hl'&&q.n>0&&(q.state==='deck'||q.state==='rearm'))for(let i=0;i<Math.min(q.n,3)&&j<e.sp.length;i++,j++){const[X,Y,a,Z]=e.sp[j],lx=X*kx,ly=-Y*kz;const k=planeKey(q.type,s.C.nat,s.C.jet);putI(instS(k,()=>planeG(k),260),s.x+lx*c-ly*n,(Z+(k==='jet'?1.25:1.5))*ky,s.y+lx*n+ly*c,s.a-a,0,0,kx*1.16,own(s)?1:0,q.state==='rearm'?.15:0)}}
  else if(s.C.HL&&s.wing&&!s.dead&&e.pad){const q=s.wing[s.wing.length-1];if(q&&q.n>0&&q.state!=='fly'&&q.state!=='rtb'){const c=Math.cos(s.a),n=Math.sin(s.a),lx=e.pad[0]*e.k[0],ly=-e.pad[1]*e.k[2],k=planeKey('hl',s.C.nat);putI(instS(k,()=>planeG(k),60),s.x+lx*c-ly*n,(e.pad[2]+1.5)*e.k[1],s.y+lx*n+ly*c,s.a,0,0,e.k[0]*1.05,own(s)?1:0)}}
  if(ENV.l>.3&&own(s)&&!s.sub)LG3.add(s.x,.3,s.y,s.C.L*.7,9,.16*ENV.l,0,0,1.6,1.1,.5)}
 // squadrons fly high enough to throw a shadow; on the screen they are exactly where the game has them
 for(const q of(bat?[...AWF,...EWF]:AW)){if(!flying(q)||!vis(q.x,q.y,80)||(bat&&q.side!==1&&!G.spec&&!q.vis))continue;const u=Math.max(U,nr?.62:0)*.95,hl=q.type==='hl',k=planeKey(q.type,q.cv&&q.cv.C.nat,q.jet&&!hl),h=hl?11+u*4:20+u*8,M=instS(k,()=>planeG(k),260),sz=u*(hl?1.08:k==='jet'?.86:1.24);let st=ST3.get(q);if(!st){st={a:q.a,r:0};ST3.set(q,st)}const w=dt>0?cl3(wrapA(q.a-st.a)/dt,-1.6,1.6):0;st.a=q.a;st.r+=(w-st.r)*Math.min(1,dt*3);
  for(let i=0;i<q.n;i++){const[x,y]=sqPos(q,i);putI(M,x,h,y+h*TT,q.a,hl?-.05:0,hl?st.r*.15:st.r*.55,sz,q.side===1?1:0);if(!hl&&k!=='jet')LA.add(x+Math.cos(q.a)*3.9*sz,0,y+Math.sin(q.a)*3.9*sz,1.9*sz,10,.5,0,q.a,.5,.52,.54,.28);if(k==='jet'&&nr)LA.add(x-Math.cos(q.a)*8.2*sz,0,y-Math.sin(q.a)*8.2*sz,1.1*sz,3,.8,0,q.a,3,1.3,.4,1.9)}}
 // smoke screens, below everything that flies. Many clouds lie on top of each other, so each one is the fainter the more there are:
 // together they always cover about as much. They are thinner around own ships, and those of the enemy fade in and out at the edge of the view
 {let nS=0;for(const s of SM)if(vis(s.x,s.y,s.r*1.3))nS++;const nP=nS>220?5:nS>110?7:9;let j8=frameN;
  for(const s of SM){j8++;const on=s.side===1||!bat||G.spec||inVis(s.x,s.y,s.r);s._v=s._v==null?(on?1:0):cl3(s._v+(on?1:-1)*dt*2.5,0,1);if(!s._v||!vis(s.x,s.y,s.r*1.3))continue;
   if(s._n==null||j8%8===0){let m=0;for(const o of SM){const d=hyp(o.x-s.x,o.y-s.y)/s.R;if(d<1.3)m+=Math.min(1,(1.3-d)*2.5)*Math.min(1,o.r/o.R)}s._m=Math.max(1,m);if(s._n==null)s._n=s._m;
    let th=.975;if(bat)for(const o of OWA){const d=hyp(o.x-s.x,o.y-s.y)/s.R;if(d<1.3)th=Math.min(th,.70+.275*sst(.35,1.25,d))}s._h=th;if(s._t==null)s._t=th}
   const q=Math.min(1,dt*3);s._n+=(s._m-s._n)*q;s._t+=(s._h-s._t)*q;
   const al=Math.min(1,s.t/1.5)*(s.t>s.T-6?Math.max(0,(s.T-s.t)/6):1)*s._v*(1-Math.pow(1-s._t,1/(s._n*nP*.12))),sd=s._s||(s._s=1+Math.random()*96);LA.add(s.x,0,s.y,s.r*1.12,0,al*.8,hs3(sd,1),tt3*.03,.74,.77,.80);for(let i=0;i<nP;i++){const a=i*2.4+hs3(sd,i),d=s.r*(.28+.5*hs3(sd,i+10));LA.add(s.x+Math.cos(a+tt3*.03)*d,0,s.y+Math.sin(a+tt3*.03)*d-4,s.r*(.42+.24*hs3(sd,i+20)),0,al,hs3(sd,i+30),a+tt3*(.04+.03*hs3(sd,i)),.70+.1*hs3(sd,i+4),.73+.1*hs3(sd,i+4),.77+.1*hs3(sd,i+4))}}}
 // torpedoes, missiles, shells, bombs
 for(const t of TP){if(!vis(t.x,t.y,30)||!(!bat||G.spec||seenP(t,1)))continue;const u=Math.max(U/1.3,nr?.72:0)*1.9;putI(instS('torp',torpG,320,matS,0),t.x,.55*u*.5,t.y,t.a,0,0,u,t.side===1?1:0);const c=Math.cos(t.a),n=Math.sin(t.a);const nW=far?4:9,w1=52*u*.55,sp=w1/nW,al=t.x*c+t.y*n,m0=Math.floor(al/sp),hd=t.as?0:Math.round(t.a*100);for(let i=0;i<nW;i++){const m=m0-i,e=al-m*sp,q=e/w1,d=e+4.4*u;LG3.add(t.x-c*d,.12,t.y-n*d,(1.5+q*3.1)*u*.55,5,.95*(1-q)*Math.min(1,e/sp*1.6),hs3(m%977,hd),m%7,1,1,1)}}
 for(const m of MS){if(!vis(m.x,m.y,30)||!(!bat||G.spec||(m.kind==='sam'?m.side===1||inVis(m.x,m.y,240):seenP(m,1))))continue;const u=Math.max(U/1.3,nr?.8:0)*(m.kind==='sam'?.95:1.75),c=Math.cos(m.a),n=Math.sin(m.a),h=9;putI(instS('miss',missG,260),m.x,h,m.y+h*TT,m.a,0,0,u,m.side===1?1:0);LA.add(m.x-c*6.2*u,0,m.y-n*6.2*u,2.1*u,3,1,0,m.a,5,2.4,.7,1.7);LA.add(m.x-c*5.6*u,0,m.y-n*5.6*u,.9*u,3,1,0,0,9,7,4);LG3.add(m.x,.2,m.y+6,9*u,9,.16+.4*ENV.l,0,0,2,.9,.3);
  for(let i=0;i<(far?3:7);i++){const q=(i/7+tt3*1.7)%1,d=(7+q*30)*u;LA.add(m.x-c*d,0,m.y-n*d-q*1.5,(.9+q*2.6)*u,0,.5*(1-q)*(1-q),hs3(i,3),i*2+q,.72,.73,.74)}}
 for(const b of BL){if(b.t<0)continue;const k=b.t/b.T,x=b.x0+(b.x1-b.x0)*k,y=b.y0+(b.y1-b.y0)*k;if(!vis(x,y,30))continue;const US=Math.max(U,nr?.62:0);
  if(b.bomb){const h=(1-k)*30,a=Math.atan2(b.y1-b.y0,b.x1-b.x0);putI(instS('torp',torpG,320,matS,0),x,2+h,y-h+(h+2)*TT,a,-.9*k-.2,0,US*.62,own(b)?1:0,.5);continue}
  const ar=b.H!=null,H=ar?b.H*TT:Math.min(110,b.T*40),h=ar?4*k*(1-k)*H:Math.sin(Math.PI*k)*H,a=Math.atan2(b.y1-b.y0-(ar?4*(1-2*k):Math.PI*Math.cos(Math.PI*k))*H,b.x1-b.x0),r=(b.big?3.2:2.2)*US,o=own(b),c=o?(b.ap?[2.6,4.2,6]:b.sap?[6,2.7,.9]:[6,4.2,1.5]):[6.5,1.9,1.1],tl=Math.max(.15,Math.min(1,k*9))*r*(b.big?6:4.8);
  LA.add(x-Math.cos(a)*tl*.9,0,y-h-Math.sin(a)*tl*.9,r*.55,4,.95,0,a,c[0],c[1],c[2],tl/(r*.55));LA.add(x,0,y-h,r*1.5,3,1,0,0,c[0]*1.3,c[1]*1.3,c[2]*1.3);LA.add(x,0,y-h,r*.5,3,1,0,0,12,11,9)}
 for(const f of FX){if(f.t<0||!vis(f.x,f.y,60)||!(f.o===1||!bat||inVis(f.x,f.y,200)))continue;fxOne(f,far)}
 for(const w of WK){if(w.w||!vis(w.x,w.y,20)||!(w.o===1||inVis(w.x,w.y)))continue;const k=w.t/w.T;LG3.add(w.x,.13,w.y,w.r*(1.1+k*2.4),5,(1-k)*.8,hs3(w._s||(w._s=1+Math.random()*96),0),w._s%6,1,1,1)}
 for(const v of MAP.vol)if(vis(v.x,v.y,600)){const h=hgt3(v.x,v.y),p=.75+.25*Math.sin(G.t*2.1);LA.add(v.x,0,v.y-h*TT,v.r*.34,3,.55*p,0,0,2.4,.8,.2);if(Math.random()<dt*4)FX.push({k:'sm',o:1,x:v.x+rnd(-14,14),y:v.y-h*TT+rnd(-14,14),vx:8+rnd(-3,3),vy:2.5+rnd(-3,3),t:0,T:rnd(6,9),r:rnd(14,22),c:'86,82,80',al:.32})}
 // harbours
 {let n=0;for(const p of PT){if(!vis(p.qx,p.qy,330))continue;const m=instS('port',()=>{portG=portGeo();return portG},8);putI(m,p.qx,0,p.qy,p.a,0,0,1,1);if(ENV.l>.2)for(const[u,w]of[[20,-128],[20,-30],[20,58],[20,132],[-86,-88],[-86,88],[112,-60],[112,40]]){const x=p.qx+Math.cos(p.a)*u-Math.sin(p.a)*w,y=p.qy+Math.sin(p.a)*u+Math.cos(p.a)*w;LA.add(x,0,y-5,46,3,.34*ENV.l,0,0,1.6,1.0,.4);LA.add(x,0,y-5,5,3,ENV.l,0,0,6,4.5,2.4)}n++}}
 // hand everything over
 for(const e of SM3.values())for(let i=0;i<4;i++){const m=e.m[i];if(!m)continue;m.count=e.n[i];m.visible=e.n[i]>0;if(m.visible){m.instanceMatrix.needsUpdate=true;m.userData.A.needsUpdate=true}}
 for(const m of meshI.values()){const n=m.userData.n;m.count=n;m.visible=n>0;if(n){m.instanceMatrix.needsUpdate=true;m.userData.A.needsUpdate=true}}
 hullF.g.instanceCount=hullF.n;hullF.m.visible=hullF.n>0;hullF.a.needsUpdate=hullF.b.needsUpdate=true;trG.setDrawRange(0,trS*(TRN-1)*6);trM.visible=trS>0;if(trS){trG.attributes.position.needsUpdate=true;trG.attributes.aU.needsUpdate=true}
 LA.done();LG3.done();rd.render(sc,cam3);B3.tri=rd.info.render.triangles;B3.calls=rd.info.render.calls;B3.cost=performance.now()-t0;
 if(frameN%900===0)for(const[k,e]of SM3)if(e.use<frameN-3600){for(const m of e.m)if(m){sc.remove(m);m.geometry.dispose();m.dispose()}for(const g of e.g)if(g)g.dispose();SM3.delete(k)}};
// models that will be needed soon are built ahead of time, a little per call
B3.warm=keys=>{if(!B3.ready)return 0;let n=0;for(const k of new Set(keys)){if(!SHIPS[k]&&!MODELS[k])continue;const e=shipE(k);e.use=frameN;for(const Q of[0,1])if(!e.g[Q]){if(n++)return 1;shipG2(e,Q)}}return n};
B3.show=v=>{if(cvG)cvG.style.display=v?'block':'none'};
B3.pk=v=>{if(v!=null){pk=v;lastPR=0}return pk};
B3.info=()=>({q:B3.q,pk,tri:B3.tri,calls:B3.calls,cost:B3.cost,err:B3.err,npa:LA&&LA.g.instanceCount});
// drawn by the processor instead of a graphics chip: far too slow for a battle
B3.soft=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return true;const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return /swiftshader|llvmpipe|software|basic render/i.test(n)}catch(e){return true}};
