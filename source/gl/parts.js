// ---------- parts: guns, masts, funnels, bridges, launchers ... each drawn around its own origin, facing forward. Q: 2 near, 1 middle, 0 far ----------
const nq=(Q,a,b,c)=>Q>2?(Number.isInteger(a)?Math.round(a*1.5):a/1.5):Q>1?a:Q?b:c,sgn=Math.sign,rad=d=>d*Math.PI/180;
// outline of a gun house: front at f, rear at -r, half width w; nf, nr share of the width kept at front and rear; cf, cr length of the cut corners
const ghO=(f,r,w,nf,cf,nr,cr)=>[[f,-w*nf],[f,w*nf],[f-cf,w],[-r+cr,w],[-r,w*nr],[-r,-w*nr],[-r+cr,-w],[f-cf,-w]];
function gunTube(g,Q,cal,len,o={}){const c=cal/1000,n=nq(Q,12,7,4),r=c*.95;if(!Q){g.barrel([[0,r*1.15],[len,r*.75]],4);return}
 g.col('gun').barrel(o.sl?[[0,r*1.5],[len*.34,r*1.45],[len*.345,r*1.15],[len*.985,r*.78],[len*.987,r*.98],[len,r*.98]]:cal>200?[[0,r*1.55],[len*.16,r*1.5],[len*.165,r*1.34],[len*.45,r*1.2],[len*.455,r*1.08],[len*.975,r*.82],[len*.98,r*.95],[len,r*.95]]:[[0,r*1.5],[len*.14,r*1.45],[len*.15,r*1.2],[len,r*.86]],n,.62);
 if(o.boot&&Q){const b=c*1.75;g.col('canvas').barrel([[-.1,b*1.08],[b*.35,b*1.16],[b*.6,b],[b*.95,b*1.06],[b*1.25,b*.86]],n)}
 if(o.brake){g.at(len,0,0,0,()=>g.col('gun').barrel([[0,r*1.3],[r*4,r*1.3]],n,.5))}}
// big and middle calibre turrets
const TST={jp:{nf:.66,cf:.16,nr:.56,cr:.14,sl:.22,tp:.92,h:1,rs:.12,ears:1},us:{nf:.72,cf:.1,nr:.9,cr:.05,sl:.20,tp:.93,h:.95,rs:.08,ears:1},uk:{nf:.8,cf:.1,nr:.78,cr:.1,sl:.13,tp:.95,h:1,rs:.05,ears:0},de:{nf:.62,cf:.2,nr:.62,cr:.16,sl:.24,tp:.72,h:1.02,rs:.1,ears:1},fr:{nf:.7,cf:.18,nr:.7,cr:.14,sl:.2,tp:.84,h:1,rs:.07,ears:1},it:{nf:.64,cf:.16,nr:.66,cr:.14,sl:.18,tp:.86,h:.95,rs:.08,ears:1},ru:{nf:.74,cf:.14,nr:.74,cr:.12,sl:.15,tp:.9,h:1.02,rs:.05,ears:1}};
function turretM(g,Q,o){const{cal,n}=o,s=TST[o.st]||TST.us,w=(n===1?1.5+cal*.0125:n===2?1.5+cal*.0207:n===3?1.7+cal*.0275:1.8+cal*.0335)/2*(o.k||1),L=(1.9+cal*.031)*(o.k||1)*(n>2?1.06:1),H=(1.35+cal*.0088)*s.h,f=L*.42,r=L*.58,bl=o.bl||cal*.001*(cal>300?37:cal>190?36:cal>140?38:36);
 const a=ghO(f,r,w,s.nf,L*s.cf,s.nr,L*s.cr),t=ghO(f-L*s.sl,r*.97,w*s.tp,s.nf*1.02,L*s.cf*.8,s.nr,L*s.cr),zt=t.map(([x])=>H*(1-s.rs*.9*cl3((x+r)/(L),0,1)));
 if(Q)g.col('dark').cyl(w*.9,w*.9,.5,nq(Q,26,14,6),-.06*L,0,-.45,{nt:1});
 g.k=SF.paint;g.col('tur').prism(a,0,t,Q?zt:H*.95,{top:'roof',bv:nq(Q,.16,.1,0)*(cal>250?1:.5)});
 const sp=n===1?0:n===2?w*.84:n===3?w*.72:w*.47,y0=i=>(i-(n-1)/2)*sp,zg=H*.46,el=rad(o.el==null?(cal>300?2.5:4):o.el);
 if(s.ears&&Q&&n>1&&cal>=150&&!o.noear)g.both(()=>{g.col('tur').box(L*.13,w*.3,H*.3,-r*.62,w*(s.tp+.14),H*.56,{bt:1,bv:.08});if(Q>1)g.col('glass').box(L*.06,.08,H*.16,-r*.60,w*(s.tp+.29),H*.63)});
 for(let i=0;i<n;i++)g.at(f-L*.14,y0(i),zg,0,()=>gunTube(g,Q,cal,bl+L*.1,{boot:cal>190&&o.boot!==0&&L}),el);
 if(Q>1){g.col('dark');for(let i=0;i<n;i++)g.box(.3,cal*.0036,H*.5,f-L*s.sl*.52,y0(i),H*.24);
  if(cal>190){for(const y of[-w*.5,0,w*.5])g.col('tur').box(.9,.7,.42,f-L*.34,y,H*.93,{bv:.08});for(const[x,y]of[[-r*.35,w*.4],[-r*.35,-w*.4],[-r*.75,0]])g.col('dark').cyl(.38,.34,.28,8,x,y,H*.97);
   const R=[[f-L*.34,-w*s.tp*.96,H*.94],[-r*.8,-w*s.tp*.93,H*.98],[-r*.94,-w*s.nr*.9,H*.98],[-r*.94,w*s.nr*.9,H*.98],[-r*.8,w*s.tp*.93,H*.98],[f-L*.34,w*s.tp*.96,H*.94]];g.rail(R,0,.85)}
  if(o.st==='uk'&&cal>250)g.col('tur').box(1.6,w*1.5,.5,-r*.75,0,H*.97);if(Q>2)turD3(g,{f,r,w,H,L,s,cal,n,sp,tp:s.tp,st:o.st,zr:x=>H*(1-s.rs*.9*cl3((x+r)/L,0,1))})}
 if(o.rf&&Q&&!s.ears)g.both(()=>g.col('tur').box(L*.1,w*.26,H*.28,-r*.7,w*1.08,H*.58,{bt:1}));
 if(o.aa)for(const y of(w>4?[-w*.42,w*.42]:[0]))g.at(-r*.38,y,H*.97,0,()=>aaGun(g,Q,o.aa));return{L,w,H}}
// dual purpose mounts and secondary turrets
function dpGun(g,Q,o){const{cal,n,st}=o,c=cal/1000;
 if(!Q){g.col('tur').box(cal*.03+1,cal*(n>1?.026:.017)+.9,cal*.012+1,0,0,0);g.at(1,0,cal*.008+.6,0,()=>{g.k=SF.paint;gunTube(g,0,cal*1.6,cal*.032)},.3);return}
 const el=o.el==null?.32:o.el;
 if(o.open){// shield open at the back
  const w=(n>1?1.9:1.35)*(.6+cal/260),l=1+cal*.0075,h=1.5+cal*.0052;g.col('dark').cyl(w*.8,w*.72,.5,nq(Q,14,8));g.k=SF.paint;g.col('tur').prism([[l*.8,-w*.8],[l*.8,w*.8],[l*.25,w],[-l*.9,w],[-l*.9,-w],[l*.25,-w]],.35,[[l*.25,-w*.66],[l*.25,w*.66],[-.1*l,w*.84],[-l*.8,w*.84],[-l*.8,-w*.84],[-.1*l,-w*.84]],h,{top:'roof',bv:.06});
  g.k=SF.plain;g.col('bore').box(.12,w*1.5,h*.66,-l*.84,0,.5);g.k=SF.paint;for(let i=0;i<n;i++)g.at(l*.25,(i-(n-1)/2)*w*.84,h*.6,0,()=>gunTube(g,Q,cal,cal*.036,{}),el);if(Q>2)dpD3(g,{w,l,h,n,open:1,cal});return}
 if(st==='us'){const w=n>1?2.2:1.72,l=n>1?4.9:4.3,h=3;g.col('dark').cyl(w*.92,w*.92,.35,nq(Q,18,9),0,0,-.3);g.k=SF.paint;const o1=rrect(-l*.5,l*.5,w,n>1?.5:.9,.5,nq(Q,3,1)),o2=rrect(-l*.48,l*.34,w*.95,n>1?.4:.8,.45,nq(Q,3,1));g.col('tur').prism(o1,0,o2,h,{top:'roof',bv:.12});
  if(Q>1){g.k=SF.plain;g.col('bore');for(let i=0;i<n;i++)g.box(.12,.7,1.5,l*.43,(i-(n-1)/2)*1.96,1,{ta:.05});g.k=SF.paint;g.col('tur').cyl(.45,.4,.35,8,-l*.2,w*.5,h);if(n>1)g.cyl(.45,.4,.35,8,-l*.2,-w*.5,h)}
  for(let i=0;i<n;i++)g.at(l*.18,(i-(n-1)/2)*1.96,1.75,0,()=>gunTube(g,Q,127,cal*.0305,{}),el);if(Q>2)dpD3(g,{w,l,h,n,cal});return}
 if(st==='jp'){const u=1;g.col('dark').cyl(1.5,1.35,.7,nq(Q,16,9));g.k=SF.paint;g.col('tur').box(2.7,2.9,.25,-.2,0,.7);for(const y of n>1?[-.45,.45]:[0]){g.at(-.3,y,1.95,0,()=>gunTube(g,Q,cal,cal*.038,{}),el+.1)}
  if(o.sh!==0){g.prism([[1.75,-1.5],[1.75,1.5],[1,1.95],[-1.7,1.95],[-1.7,-1.95],[1,-1.95]],.85,[[1,-1.15],[1,1.15],[.5,1.5],[-1.4,1.5],[-1.4,-1.5],[.5,-1.5]],3.1,{top:'roof',bv:.1});g.k=SF.plain;g.col('bore').box(.3,1.5,1.3,1.35,0,1.55,{ta:.1});g.k=SF.paint}else if(Q>1){g.box(.12,2.8,1.3,1.25,0,.9);g.both(()=>g.col('dark').box(.6,.5,.8,-.9,1.35,.95))}return}
 if(st==='dome'){const r=1+cal*.0085;g.col('tur').lathe([[r*.95,0],[r,r*.5],[r*.86,r*1.0],[r*.5,r*1.32],[.05,r*1.42]],nq(Q,16,9,6));for(let i=0;i<n;i++)g.at(r*.4,(i-(n-1)/2)*c*5,r*.75,0,()=>gunTube(g,Q,cal,cal*.042,{}),el);return}
 // closed turret of middle calibre
 turretM(g,Q,{cal,n,st,el:o.el==null?8:o.el,k:o.k||1,noear:1,boot:0})}
// ---------- light anti-aircraft guns ----------
const ring=(g,Q,r,h)=>{const n=nq(Q,14,8,6);g.lathe([[r,0],[r,h]],n,0,0,0,{nt:1});if(Q>1)g.lathe([[r-.08,h],[r-.08,0.02]],n,0,0,0,{nt:1})};
function aaGun(g,Q,t){aaGun2(g,Q,t);if(Q>2)aaD3(g,t)}
function aaGun2(g,Q,t){const B=(y,z,l,r,e,x=0)=>{g.tube([x-.3*Math.cos(e),y,z-.3*Math.sin(e)],[x+l*Math.cos(e),y,z+l*Math.sin(e)],r,r*.65,nq(Q,5,4,3))};g.k=SF.paint;
 if(!Q){g.col('tur').box(t[1]==='4'||t==='pom8'?2.6:1.7,1.7,1.5);return}const e=.5;
 switch(t){
 case'jp3':case'jp2':case'jp1':{const n=+t[2];if(n>1){g.col('sup');ring(g,Q,1.75,.9)}g.col('dark').cyl(.6,.45,.5,nq(Q,9,6));g.col('sup').box(.85,n*.45,.2,0,0,.5);g.col('gun');for(let i=0;i<n;i++)B((i-(n-1)/2)*.36,1.15,1.75,.055,e);if(Q>1&&n>1){g.both(()=>{g.col('sup').box(.7,.1,.7,0,.66,.6)});g.col('dark').box(.3,n*.34,.42,-.1,0,1.2)}break}
 case'us4':{g.col('sup');ring(g,Q,2.55,1.05);g.col('dark').cyl(1.3,1.2,.45,nq(Q,12,7));g.col('tur').box(1.5,2.5,.7,-.1,0,.45,{bv:.08});g.col('gun');for(const y of[-.95,-.65,.65,.95])B(y,1.55,2.35,.07,e,.1);if(Q>1){g.both(()=>{g.col('tur').box(.08,.8,1.1,.75,.8,.9);g.col('dark').box(.5,.45,.7,-.5,1.1,1.15)})}break}
 case'us2':{g.col('sup');ring(g,Q,2,1);g.col('dark').cyl(1,.9,.45,nq(Q,10,6));g.col('tur').box(1.1,1.2,.7,0,0,.45);g.col('gun');for(const y of[-.17,.17])B(y,1.5,2.3,.07,e);if(Q>1)g.col('tur').box(.08,1.5,.9,.7,0,.9);break}
 case'us1':case'uk1':{g.col('dark').cyl(.38,.2,1.05,nq(Q,8,5));g.col('gun');B(0,1.45,1.5,.05,e);g.col('tur').q([.35,-.75,.95],[.35,.75,.95],[.25,.75,2],[.25,-.75,2]).q([.33,.75,.95],[.33,-.75,.95],[.23,-.75,2],[.23,.75,2]);break}
 case'pom8':case'pom4':{g.col('sup');ring(g,Q,2.3,.95);g.col('dark').cyl(1.3,1.2,.5,nq(Q,12,7));g.col('tur').box(1.7,1.9,1,-.2,0,.5,{bv:.08});g.col('gun');const m=t==='pom8'?[-.66,-.22,.22,.66]:[-.3,.3];for(const y of m)for(const z of[1.35,1.75]){B(y,z,1.3,.07,.35,.3);if(Q>1)g.at(.3+1.3*Math.cos(.35),y,z+1.3*Math.sin(.35),0,()=>g.barrel([[0,.06],[.35,.13]],6),.35)}break}
 case'de4':{g.col('sup');if(Q>1)ring(g,Q,1.9,.8);g.col('dark').cyl(.9,.8,.5,nq(Q,10,6));g.col('gun');for(const y of[-.42,.42])for(const z of[1.1,1.45])B(y,z,1.55,.045,e);g.col('tur');for(const y of[-.72,.72])g.box(.08,.75,1.2,.5,y,.6);break}
 case'de2':case'it2':case'ru2':case'fr2':{g.col('dark').cyl(.9,.8,.5,nq(Q,10,6));g.col('tur').box(1.3,1.5,.5,-.1,0,.5);g.col('gun');for(const y of[-.16,.16])B(y,1.4,2.1,.055,e);g.col('tur').box(.08,1.7,1.0,.65,0,.7);break}
 case'ru1':case'de1':case'it1':case'fr1':{g.col('dark').cyl(.5,.35,.9,nq(Q,8,5));g.col('gun');B(0,1.3,1.7,.055,e);g.col('tur').box(.07,1.1,.85,.4,0,.85);break}
 // ---- modern close-in weapons ----
 case'phx':{g.col('tur').cyl(.95,.9,.7,nq(Q,12,8));g.col('sup').box(1,1.3,1.1,0,0,.7,{bv:.1});g.col('white');g.cyl(.52,.52,1.5,nq(Q,12,8),-.05,0,1.5,{nt:1});g.dome(.52,nq(Q,12,8),-.05,0,3,.5);g.col('black');g.tube([.4,0,1.45],[1.9,0,1.6],.13,.11,6);break}
 case'gk':{g.col('tur').cyl(1.2,1.1,.6,nq(Q,12,8));g.col('sup').box(1.9,1.7,1.5,-.1,0,.6,{bv:.15});g.col('black');g.tube([.8,0,1.2],[3,0,1.35],.17,.15,7);g.col('white').dome(.55,nq(Q,10,7),.2,0,2.1,.55);break}
 case'ak630':{g.col('tur').lathe([[1.1,0],[1.1,.5],[.95,1.15],[.6,1.6],[.1,1.72]],nq(Q,14,8));g.col('black');g.tube([.7,0,.95],[2.2,0,1.1],.14,.13,7);break}
 case'kash':{g.col('tur').cyl(1.3,1.2,.9,nq(Q,12,8));g.col('sup').box(1.5,1.1,1.9,-.1,0,.9,{bv:.12});g.both(()=>{g.col('tur').tube([-.9,1.15,2.2],[1.2,1.15,2.35],.42,.42,nq(Q,8,6));g.col('black').tube([.4,1.1,1.35],[2.5,1.1,1.45],.13,.12,6)});g.col('white').dome(.5,8,0,0,2.8,.4);break}
 case't730':{g.col('tur').cyl(1.2,1.1,.7,nq(Q,12,8));g.col('sup').box(1.9,2,1.5,-.1,0,.7,{bv:.2});g.col('black');g.tube([.8,0,1.3],[3.2,0,1.45],.18,.16,7);g.col('white').cyl(.45,.45,.5,8,-.3,.45,2.2);g.dome(.35,8,-.3,-.5,2.2,.4);break}
 case'ram':{g.col('tur').cyl(.9,.75,1,nq(Q,12,8));g.at(0,0,1.9,0,()=>{g.col('sup').box(2.6,1.5,1.2,-.1,0,-.6,{bt:1,bv:.06});g.k=SF.vls;g.col('dark').q([1.22,-.7,-.55],[1.22,.7,-.55],[1.22,.7,.55],[1.22,-.7,.55],[0,0,1,0,1,1,0,1]);g.k=SF.paint},.35);break}
 case'sad':{g.col('tur').cyl(.6,.5,1,nq(Q,10,6));g.at(0,0,1.5,0,()=>{for(const y of[-.55,.55])g.col('sup').tube([-.9,y,0],[1,y,0],.38,.38,nq(Q,8,6))},.3);break}
 case'b57':{turMod(g,Q,'b57');break}
 case'mk25':default:{g.col('dark').cyl(.5,.4,.8,nq(Q,8,5));g.col('sup').box(.9,.8,.6,-.1,0,.8,{bv:.06});g.col('gun').tube([.2,0,1.2],[2,0,1.35],.06,.04,5)}}}
// guns of the missile age
function turMod(g,Q,t){const n=nq(Q,3,1,0),T=(len,r,z,x,e=.12,y=0)=>g.at(x,y,z,0,()=>{g.col('gun').barrel(Q?[[0,r*1.7],[len*.3,r*1.6],[len*.31,r*1.15],[len,r*.9]]:[[0,r*1.6],[len,r]],nq(Q,9,6,4),Q>1?.6:0)},e);g.k=SF.paint;
 const body=(a,b,w,h,f0,f1,rc,r1=.3)=>{if(Q>2)modD3(g,t,a,b,w,h);g.col('dark').cyl(w*.96,w*.96,.3,nq(Q,16,9,6),0,0,-.28);g.col('tur').prism(rrect(-a,b,w,rc,r1,n),0,rrect(-a*.9,b-f0,w-f1,rc*.8,r1,n),h,{top:'roof',bv:Q?.14:0})};
 switch(t){
 case'mk45':body(2,2.3,1.9,3,1.6,.45,.9);T(6,.1,1.6,1);break;
 case'mk45s':case'sa155':{g.col('tur').prism([[3,-.9],[3,.9],[1.4,2.3],[-2.6,2.1],[-2.6,-2.1],[1.4,-2.3]],0,[[.5,-.5],[.5,.5],[.2,.9],[-1.9,1.1],[-1.9,-1.1],[.2,-.9]],t==='sa155'?3.9:3.4,{top:'roof'});T(t==='sa155'?7.5:6.3,t==='sa155'?.12:.1,1.7,1);break}
 case'mk42':body(2.6,2.1,2.3,3.1,1,.3,1.3,1);if(Q)g.both(()=>g.col('tur').dome(.5,8,.5,1.1,3));T(6,.1,1.6,1.2);break;
 case'oto76':g.col('dark').cyl(1.7,1.7,.3,nq(Q,16,9,6),0,0,-.28);g.col('tur').lathe([[1.75,0],[1.75,1.0],[1.55,1.9],[1.0,2.55],[.3,2.8]],nq(Q,18,10,6));T(4.6,.07,1.5,.9,.16);break;
 case'oto127':body(2.6,2.2,2,3.1,1.5,.7,1.2,.9);T(6.4,.1,1.6,1.2);break;
 case'fr100':body(2.4,2.1,1.75,3,1.1,.5,1.1,.9);T(5.3,.085,1.6,1.3);break;
 case'mk8':body(2.5,2.2,2,3.1,1.7,.55,.7);T(5.8,.095,1.5,1.1);break;
 case'ak130':body(3.1,2.5,2.6,3.5,1.2,.6,.8,.6);if(Q)g.col('sup').cyl(.5,.45,.5,8,-1,.9,3.4);for(const y of[-.33,.33])T(7.5,.1,1.9,1.5,.12,y);break;
 case'ak100':body(2.5,2.2,1.9,3.1,1.2,.5,.8,.5);T(5.9,.085,1.6,1.2);break;
 case'a192':body(2.4,2.5,1.9,2.9,2.2,.8,.5);T(7.2,.1,1.5,1);break;
 case'ak726':body(2.1,1.8,1.9,2.7,.7,.4,1.1,1);for(const y of[-.3,.3])T(3.9,.07,1.5,1.2,.2,y);break;
 case'pj38':body(2.7,2.7,2.1,3.2,1.9,.9,.6);T(8,.105,1.7,1.2);break;
 case'pj33':body(2.5,2.1,2.05,2.9,1,.4,.9,.6);for(const y of[-.4,.4])T(4.8,.085,1.5,1.2,.15,y);break;
 case'b57':body(1.8,1.8,1.5,2.4,1.5,.7,.5);T(3.6,.06,1.2,.9,.16);break;
 case'b120':body(3.1,2.4,2.4,3.5,1.1,.4,1.4,1.1);for(const y of[-.45,.45])T(5.6,.1,1.9,1.5,.15,y);break;
 case'usn76':body(1.9,1.5,1.6,2.5,.7,.3,.7,.7);for(const y of[-.35,.35])T(3.6,.065,1.5,.9,.3,y);break;
 default:body(2.3,2.1,1.9,3,1.2,.5,.9);T(5.6,.1,1.6,1.1)}}
// ---------- directors, rangefinders, radars ----------
const armZ=(g,Q,w,r,x,z)=>{g.tube([x,-w/2,z],[x,w/2,z],r,r,nq(Q,8,5,4))};
function director(g,Q,t){if(Q>2)dirD3(g,t);g.k=SF.paint;const n=nq(Q,14,8,6);switch(t){
 case'mk37':g.col('tur').cyl(1.4,1.25,.9,n);g.box(3.1,2.7,1.9,-.1,0,.9,{bv:.14,top:'roof'});armZ(g,Q,4.9,.24,.2,2.0);if(Q){g.k=SF.grid;g.col('dark').at(.6,0,3.9,0,()=>{g.q([0,-1,-.9],[0,1,-.9],[0,1,.9],[0,-1,.9]).q([0,1,-.9],[0,-1,-.9],[0,-1,.9],[0,1,.9])},.2);g.k=SF.paint;g.col('dark').tube([.1,0,2.8],[.4,0,3.6],.18,.14,5)}break;
 case'mk38':g.col('tur').cyl(1.7,1.6,1.3,n);g.box(3.4,3,1.7,0,0,1.3,{bv:.14,top:'roof'});armZ(g,Q,8,.34,0,2.2);if(Q){g.col('dark').tube([.3,-1.6,3.8],[.3,1.6,3.8],.62,.62,nq(Q,8,6));g.box(.6,.5,.9,0,0,2.9)}break;
 case'jp94':g.col('tur').lathe([[1.4,0],[1.4,1.1],[1.8,1.3],[1.8,2.6],[1.45,3.1],[.5,3.3]],n);armZ(g,Q,4.8,.28,0,2.1);break;
 case'jprf':g.col('tur').cyl(1.5,1.4,1,n);g.box(1.7,8,1.3,0,0,1,{bv:.12,top:'roof',bt:1});if(Q)g.both(()=>g.col('glass').box(.1,.45,.5,.9,3.7,1.4));break;
 case'dcta':g.col('tur').cyl(1.5,1.4,.8,n);g.box(3.6,3.2,2,-.2,0,.8,{bv:.12,top:'roof'});armZ(g,Q,5.4,.28,.2,2.1);break;
 case'hacs':g.col('tur').cyl(1.3,1.2,.8,n);g.box(2.7,2.7,1.5,0,0,.8,{bv:.1,nt:0,top:'roof'});armZ(g,Q,4.8,.22,.2,1.8);if(Q)for(const y of[-.7,.7])g.col('dark').tube([.3,y,2.5],[1.8,y,2.9],.05,.04,4);break;
 case'derf':g.col('tur').cyl(2.2,2.1,1.4,n);g.box(2,10,1.5,0,0,1.3,{bv:.14,top:'roof',bt:1});if(Q){g.both(()=>g.col('glass').box(.1,.5,.6,1.05,4.6,1.7));g.k=SF.grid;g.col('dark').q([1.4,-3,2.9],[1.4,3,2.9],[1.4,3,4.9],[1.4,-3,4.9]).q([1.4,3,2.9],[1.4,-3,2.9],[1.4,-3,4.9],[1.4,3,4.9]);g.k=SF.paint}break;
 case'deball':g.col('sup').cyl(1.3,1.5,1.5,n);g.col('tur').dome(1.9,n,0,0,2.6,1.9,1);armZ(g,Q,4.6,.22,0,2.8);break;
 case'itd':g.col('tur').cyl(1.7,1.5,2.1,n);g.lathe([[1.5,2.1],[1.9,2.3],[1.9,3.4],[1.2,3.9],[.2,4]],n);armZ(g,Q,7,.3,0,2.9);break;
 case'frd':g.col('tur').lathe([[1.7,0],[1.7,1.6],[1.3,2.1],[.2,2.3]],n);armZ(g,Q,6.5,.28,0,1.3);break;
 case'rud':g.col('tur').box(3.2,2.8,2,0,0,0,{bv:.14,top:'roof'});armZ(g,Q,7,.3,0,1.2);break;
 default:g.col('tur').cyl(1.3,1.2,1.6,n);armZ(g,Q,3.6,.2,0,1.1)}}
// antennas and domes of later ships; turning ones are put into their own turret by the caller
function radar(g,Q,t,s=1){g.k=SF.paint;const n=nq(Q,14,8,6),two=(x,w,z0,z1,c='dark',k=SF.grid)=>{g.k=k;g.col(c).q([x,-w/2,z0],[x,w/2,z0],[x,w/2,z1],[x,-w/2,z1],[0,0,w,0,w,z1-z0,0,z1-z0]).q([x-.06,w/2,z0],[x-.06,-w/2,z0],[x-.06,-w/2,z1],[x-.06,w/2,z1],[0,0,w,0,w,z1-z0,0,z1-z0]);g.k=SF.paint};
 g.at(0,0,0,0,()=>{switch(t){
 case'sps49':g.col('dark').cyl(.35,.3,1.2,nq(Q,8,5,4));if(Q)for(let i=0;i<5;i++){const z=1.1+i*.5,x=.55-.9*((i-2)/2.6)**2*.5;g.tube([x-.1,-3.5,z],[x-.1,3.5,z],.045,.045,3)}two(.5,7.2,1.1,3.1);break;
 case'sps48':g.col('dark').cyl(.5,.4,1,nq(Q,8,5,4));g.at(0,0,2.9,0,()=>{g.col('sup').box(.35,4.6,4.4,0,0,-2,{bt:1});two(.2,4.4,-1.9,2.3,'dark',SF.vls)},.15);break;
 case'sps40':case'bed':g.col('dark').cyl(.35,.3,1,nq(Q,8,5,4));two(.4,5.6,1,3.4);if(Q)g.col('dark').tube([.1,-2.6,2.2],[.1,2.6,2.2],.07,.07,4);break;
 case'top':g.col('dark').cyl(.45,.4,1,nq(Q,8,5,4));g.at(0,0,2.7,0,()=>{g.col('sup').box(.3,4,3.2,.3,0,-1.6,{bt:1});two(.48,3.9,-1.5,1.5);g.at(0,0,0,Math.PI,()=>{g.col('sup').box(.3,4,2.6,.3,0,-1.3,{bt:1});two(.48,3.9,-1.2,1.2)})},.1);break;
 case'nav':g.col('dark').cyl(.2,.2,.5,5);g.col('white').box(.3,2.6,.25,0,0,.5,{bt:1});break;
 case'dish':g.col('sup').cyl(.55,.5,1,n);g.at(0,0,1.6,0,()=>{g.col('tur').box(.9,1.1,1,-.3,0,-.5,{bt:1});g.at(.2,0,0,0,()=>g.col('white').barrel([[0,.25],[.35,1.15],[.42,1.2],[.44,1.05],[.2,.3]],n))},.12);break;
 case'spg62':g.col('sup').cyl(.5,.45,.8,n);g.at(.1,0,1.5,0,()=>{g.col('tur').box(.7,.8,.9,-.35,0,-.45,{bt:1});g.at(.1,0,0,0,()=>g.col('white').barrel([[0,.3],[.3,1.1],[.36,1.15],[.3,.9],[.1,.2]],n))},.2);break;
 case'smpl':g.col('sup').cyl(1,.9,.8,n);g.col('dome').dome(2.1,n,0,0,2.4,2.1,1);break;
 case's1850':g.col('sup').cyl(.8,.7,1,n);g.col('black').tube([0,-4.1,1.9],[0,4.1,1.9],.75,.75,nq(Q,9,6,4));break;
 case'dome':g.col('dome').cyl(.7,.7,.3,n);g.dome(1,n,0,0,1,1,1);break;
 case'big':g.col('dome').cyl(.62,.62,.35,n,0,0,0);g.dome(1,n,0,0,1,1,1);break;
 case'cheese':g.col('dark').cyl(.25,.2,.6,5);two(.1,2.2,.6,1.5);break;
 case'eye':g.col('dark').cyl(.4,.35,1.4,nq(Q,8,5,4));two(.4,6.5,1.3,3.7);if(Q)g.col('dark').tube([.2,-3.1,2.5],[.2,3.1,2.5],.09,.09,4);break;
 case'fr':g.col('sup').lathe([[.7,0],[1.1,1],[1.15,2.6],[.8,3.4],[.1,3.6]],n);break}},0,s)}
const panel=(g,Q,x,y,z,a,w,h,tilt=.2)=>g.at(x,y,z,a,()=>{const c=.28,o=[[-w/2+w*c,-h/2],[w/2-w*c,-h/2],[w/2,-h/2+h*c],[w/2,h/2-h*c],[w/2-w*c,h/2],[-w/2+w*c,h/2],[-w/2,h/2-h*c],[-w/2,-h/2+h*c]],b=g.nv,k=g.k;g.k=SF.plain;g.col('panel');for(const[u,v]of o)g.v(.06,u,v,1,0,0);for(let i=1;i<7;i++)g.f(b,b+i,b+i+1);g.k=k},tilt);
// ---------- funnels ----------
// rx, ry half axes, h height, rk rake (metres aft at the top), t style
function funnel(g,Q,rx,ry,h,rk,t){const n=nq(Q,26,14,8),R=[],P=(k,a,b,z,x)=>R.push([x,z,a,b,k]);g.k=SF.paint;
 const c0=t==='jp'||t==='us'||t==='usb'?1:0,m=Math.max(2,nq(Q,6,3,2));for(let j=0;j<=m;j++){const k=j/m,w=1-.06*k;P(t==='uk'||t==='jp'?(k>.8?'black':'fun'):t==='mod'?'fun':k>.86?'black':'fun',rx*w,ry*w,h*k,-rk*k)}
 const top=h,ex=t==='us'||t==='usb'?1.07:t==='de'?1.16:1;P('black',rx*.95*ex,ry*.95*ex,top+.02,-rk);P('black',rx*.95*ex,ry*.95*ex,top+(t==='de'?1.3:.55),-rk-(t==='de'?.25:0));P('black',rx*.84*ex,ry*.84*ex,top+(t==='de'?1.3:.55),-rk-(t==='de'?.25:0));P('bore',rx*.8,ry*.8,top-1.1,-rk);
 const sl=rk/h*.55;for(let j=0;j<R.length-1;j++){const A=R[j],B=R[j+1],b=g.nv;g.col(B[4]==='bore'?'bore':A[4]);const dr=(A[2]+A[3]-B[2]-B[3])/2,dz=B[1]-A[1],l=Math.hypot(dr,dz)||1;for(let i=0;i<=n;i++){const a=TAU3*i/n,c=Math.cos(a),s=Math.sin(a),e=c/A[2],f=s/A[3],q=Math.hypot(e,f),nx=e/q*dz/l,ny=f/q*dz/l,nz=dr/l;g.v(A[0]+A[2]*c,A[3]*s,A[1]-sl*A[2]*c,nx,ny,nz,a*A[2],A[1]);g.v(B[0]+B[2]*c,B[3]*s,B[1]-sl*B[2]*c,nx,ny,nz,a*A[2],B[1])}for(let i=0;i<n;i++){const q=b+i*2;g.f(q,q+2,q+3);g.f(q,q+3,q+1)}}
 {const E=R[R.length-1];g.col('bore');g.k=SF.plain;const o=[];for(let i=0;i<n;i++){const a=TAU3*i/n;o.push([E[0]+E[2]*Math.cos(a),E[3]*Math.sin(a)])}const s=g.nv;for(const[x,y]of o)g.v(x,y,E[1],0,0,1);for(let i=1;i<n-1;i++)g.f(s,s+i,s+i+1);g.k=SF.paint}
 if(Q>1&&t!=='mod'){g.col('black');const x0=-rk,z0=top+.5;for(let i=-2;i<=2;i++){const y=i*ry*.34,L=rx*.95*Math.sqrt(1-(y/ry)**2*.98),H=Math.min(1.3,rx*.3)*Math.sqrt(1-(y/ry)**2*.9);let p=null;for(let j=0;j<=6;j++){const a=Math.PI*j/6,q=[x0+L*Math.cos(a),y,z0+H*Math.sin(a)];if(p)g.tube(p,q,.05,.05,3,0);p=q}}g.tube([x0+rx*.95,0,z0],[x0,0,z0+Math.min(1.3,rx*.3)],.05,.05,3,0);g.tube([x0-rx*.95,0,z0],[x0,0,z0+Math.min(1.3,rx*.3)],.05,.05,3,0);
  g.col('fun');for(const[a,y]of[[1,0],[-1,-.35],[-1,.35]])g.tube([a*(rx+.16),y*ry,h*.1],[-rk*.96+a*(rx*.95+.16),y*ry,h+(a<0?.9:-.4)],.14,.14,5);
  g.both(()=>{g.col('fun').box(rx*.9,.7,.12,-rk*.55,ry+.3,h*.56,{bt:1});g.rail([[-rk*.55-rx*.45,ry+.62,h*.56+.1],[-rk*.55+rx*.45,ry+.62,h*.56+.1]],0,.9)})}
 if(Q>2)funD3(g,rx,ry,h,rk,t,top);if(Q&&t==='usb')g.both(()=>g.col('fun').box(rx*1.1,.25,h*.5,-rk*.4,ry*.96,h*.3))}
// stack of a modern ship: a slanted box with exhausts
function stackM(g,Q,l,w,h,o={}){g.k=SF.paint;const t=o.t||.14,ta=[[l/2-h*t*1.1,-w/2+h*t*.6],[l/2-h*t*1.1,w/2-h*t*.6],[-l/2+h*t*.5,w/2-h*t*.6],[-l/2+h*t*.5,-w/2+h*t*.6]];g.col('fun').prism([[l/2,-w/2],[l/2,w/2],[-l/2,w/2],[-l/2,-w/2]],0,ta,h,{top:'roof',bv:Q?.12:0,wall:Q===2?SF.wall:SF.paint});if(Q>2)walls3(g,[[l/2,-w/2],[l/2,w/2],[-l/2,w/2],[-l/2,-w/2]],0,h,{m:1,top:ta,sp:1.7});if(Q){g.col('black');const x1=ta[0][0],x0=ta[2][0],m=o.n||2,d=(x1-x0)/m,yy=Math.abs(ta[0][1]);for(let i=0;i<m;i++)for(const s of yy>1.5?[-1,1]:[0]){g.k=SF.paint;g.col('black').cyl(Math.min(.75,d*.28),Math.min(.75,d*.28),1.1,nq(Q,10,6),x0+d*(i+.5),s*yy*.45,h,{nt:1});g.k=SF.plain;g.col('bore').cyl(.02,.02,.01,3,0,0,0);g.plate(ring3(Math.min(.7,d*.26),8,x0+d*(i+.5),s*yy*.45),h+.9)}g.k=SF.paint;if(Q>1)g.both(()=>{g.k=SF.vls;g.col('dark').at(0,w/2-h*t*.32,h*.5,HPI,()=>g.q([.06,-l*.28,-h*.16],[.06,l*.28,-h*.16],[.06,l*.28,h*.16],[.06,-l*.28,h*.16],[0,0,l*.56/1.2,0,l*.56/1.2,h*.32/1.2,0,h*.32/1.2]),h?.1:0);g.k=SF.paint})}}
// ---------- masts ----------
function mast(g,Q,t,h,o={}){if(Q>2)mastD3(g,t,h,o);g.k=SF.paint;const c=o.c||'sup',n=nq(Q,8,5,3),yd=(z,w,x=0)=>{g.tube([x,-w/2,z],[x,w/2,z],.09,.09,nq(Q,5,4,3))};g.col(c);switch(t){
 case'pole':g.tube([0,0,0],[-h*.05,0,h*.62],.26,.18,n);g.tube([-h*.05,0,h*.6],[-h*.08,0,h],.15,.05,n);yd(h*.62,Math.min(9,h*.5),-h*.05);if(Q){yd(h*.8,Math.min(5,h*.3),-h*.065);g.tube([-h*.07,0,h*.55],[-h*.2,0,h*.68],.08,.04,4)}break;
 case'tri':{const b=h*.09,f=h*.17;g.tube([0,0,0],[-h*.04,0,h*.64],.36,.25,n);g.both(()=>g.tube([-f,b,0],[-h*.04-.1,.25,h*.58],.26,.19,n));g.tube([-h*.04,0,h*.62],[-h*.07,0,h],.17,.05,n);yd(h*.66,Math.min(11,h*.5),-h*.04);if(Q){g.box(2.2,2,.12,-h*.04,0,h*.6,{bt:1});yd(h*.82,Math.min(6,h*.28),-h*.055);if(o.r)g.at(-h*.04+.9,0,h*.66,0,()=>radar(g,Q,o.r,.62))}break}
 case'lat':{const w=o.w||2.6;if(Q){g.lattice([0,0,0],[-h*.02,0,h*.72],w,w*.42)}else g.box(w*.6,w*.6,h*.7);g.tube([-h*.02,0,h*.7],[-h*.03,0,h],.12,.05,4);yd(h*.5,Math.min(9,h*.42),0);yd(h*.7,Math.min(6,h*.3),-h*.02);if(Q){g.box(2,2,.12,-.1,0,h*.5,{bt:1});g.box(1.5,1.5,.12,-.2,0,h*.72,{bt:1})}break}
 case'pyr':{const w=o.w||3.4;g.prism([[w*.6,-w/2],[w*.6,w/2],[-w*.6,w/2],[-w*.6,-w/2]],0,[[w*.14,-w*.14],[w*.14,w*.14],[-w*.3,w*.14],[-w*.3,-w*.14]],h*.72,{top:'roof',wall:Q>1?SF.wall:SF.paint});g.tube([-w*.1,0,h*.7],[-w*.14,0,h],.13,.05,5);yd(h*.55,Math.min(8,h*.45));yd(h*.72,Math.min(5,h*.28));break}
 case'us':{// raked tripod mast of American escorts
  g.tube([0,0,0],[-h*.2,0,h*.8],.38,.24,n);g.both(()=>g.tube([-h*.02,h*.13,0],[-h*.17,.2,h*.66],.22,.16,n));g.tube([-h*.2,0,h*.78],[-h*.23,0,h],.14,.05,n);yd(h*.5,Math.min(9,h*.45),-h*.12);yd(h*.68,Math.min(7,h*.36),-h*.17);if(Q)g.box(2,1.8,.12,-h*.19,0,h*.76,{bt:1});break}
 case'oct':{const w=o.w||3.6;g.prism(ring3(w*.62,8,0,0,Math.PI/8),0,ring3(w*.3,8,0,0,Math.PI/8),h*.8,{top:'roof'});g.tube([0,0,h*.78],[0,0,h],.1,.04,4);break}
 case'mack':g.lathe([[1.5,0],[1.4,h*.55],[1.6,h*.58],[1.5,h*.7]],nq(Q,14,8,6),0,0,0,{sx:1.4});g.col('black').lathe([[1.5,h*.7],[1.3,h*.76]],nq(Q,14,8,6),0,0,0,{sx:1.4});g.col(c).tube([.8,0,h*.7],[.8,0,h],.12,.05,4);yd(h*.66,7,.5);break}
 if(Q&&o.top)g.at(t==='us'?-h*.2:t==='lat'?-h*.02:0,0,h*(t==='us'?.77:t==='pyr'||t==='lat'?.73:.66),0,()=>radar(g,Q,o.top,.8))}
// ---------- boats, aircraft gear, launchers ----------
function boat(g,Q,l,t){g.k=SF.paint;const w=l*.15,h=l*.13;g.col(t==='rhib'?'black':'boat').prism([[l*.36,-w*.25],[l*.36,w*.25],[l*.12,w*.8],[-l*.42,w*.75],[-l*.42,-w*.75],[l*.12,-w*.8]],0,[[l*.5,-.1],[l*.5,.1],[l*.18,w],[-l*.48,w*.9],[-l*.48,-w*.9],[l*.18,-w]],h,{top:t==='rhib'?'dark':t==='cover'?'canvas':'wood'});if(Q){if(t==='rhib')g.col('sup').box(l*.16,w*.9,h*.9,-l*.1,0,h);else if(t!=='cover')g.col('sup').box(l*.24,w*1.2,h*.75,-l*.12,0,h,{bv:.06});g.col('dark');for(const x of[-l*.28,l*.22])g.box(.25,w*1.9,.35,x,0,-.3);if(Q>2)boatD3(g,l,t)}}
function davit(g,Q,l){boat(g,Q,l,'cover');if(Q){g.col('sup');for(const x of[-l*.3,l*.3]){g.tube([x,-l*.16,-1.4],[x,-l*.15,1.6],.12,.1,5);g.tube([x,-l*.15,1.6],[x,l*.05,2.3],.1,.07,5)}}}
function seaplane(g,Q,t){const c=t==='jp'?'green':t==='us'?'pblue':t==='uk'?'pgrey':'pgrey',bi=t!=='us'&&t!=='de',cf=t!=='de'&&t!=='uk';g.k=SF.paint;const n=nq(Q,9,6,4),W=t==='uk'?13:11;g.col('dark').tube([3.9,0,0],[2.2,0,0],.6,.66,n);g.col(c).tube([2.2,0,0],[-.6,0,0],.66,.54,n,0);g.tube([-.6,0,0],[-5,0,.3],.54,.12,n,0);
 for(const[z,x,w]of bi?[[1.35,1.6,W],[-.25,1,W*.88]]:[[-.15,1.1,W]])g.prism([[x+.85,-w/2],[x+.85,w/2],[x-.75,w/2],[x-.75,-w/2]],z,[[x+.7,-w/2],[x+.7,w/2],[x-.75,w/2],[x-.75,-w/2]],z+.14,{bt:1});
 if(Q)g.both(()=>{if(bi)g.col('dark').tube([1.3,W*.36,-.15],[1.6,W*.36,1.36],.05,.05,3);if(cf){g.col('pale').tube([1.3,W*.38,-1.4],[-.7,W*.38,-1.3],.18,.07,5);g.col('dark').tube([.8,W*.38,-1.3],[.9,W*.38,-.2],.04,.04,3)}else{g.col('pale').tube([3.4,1.5,-1.9],[1.2,1.5,-1.8],.15,.38,6);g.tube([1.2,1.5,-1.8],[-2.6,1.5,-1.6],.38,.1,6);g.col('dark').tube([1.6,1.5,-1.6],[1.3,.5,-.3],.06,.06,3)}});
 if(cf){g.col('pale').tube([3.7,0,-1.75],[1.2,0,-1.75],.16,.42,6);g.tube([1.2,0,-1.75],[-3.3,0,-1.6],.42,.1,6);if(Q)g.col('dark').tube([1,0,-1.5],[1,0,-.3],.08,.08,4)}
 g.col(c).box(1.1,3.6,.08,-4.6,0,.3,{bt:1});g.prism([[-3.9,-.05],[-3.9,.05],[-5.3,.05],[-5.3,-.05]],.3,[[-4.5,-.04],[-4.5,.04],[-5.3,.04],[-5.3,-.04]],1.7);if(Q)g.col('glass').box(1.3,.5,.34,.1,0,.52)}
function catapult(g,Q,L,pl){g.k=SF.paint;g.col('dark').cyl(1.4,1.25,1.1,nq(Q,12,7,5));if(Q){g.col('sup').lattice([-L/2,0,1.7],[L/2,0,1.7],1.1);g.both(()=>g.box(L,.16,.14,0,.5,2.25,{bt:1}))}else g.col('sup').box(L,1.1,.8,0,0,1.3);if(pl)g.at(-L*.12,0,4.5,0,()=>seaplane(g,Q,pl))}
function crane(g,Q,L,h){g.k=SF.paint;g.col('sup').cyl(.9,.75,h*.3,nq(Q,10,6,4));if(Q)g.lattice([0,0,h*.3],[L,0,h],1,.6);else g.tube([0,0,h*.3],[L,0,h],.3,.2,4);g.tube([0,0,h*.3],[-.8,0,h*.85],.15,.12,5);if(Q)g.col('dark').tube([-.8,0,h*.85],[L*.97,0,h],.04,.04,3,0)}
function tubesT(g,Q,n,o={}){const d=.55,L=o.l||8.6,w=n*.32+.2;g.k=SF.paint;g.col('dark').cyl(Math.min(1.5,w),Math.min(1.5,w),.5,nq(Q,14,8,5));if(!Q){g.col('tur').box(L,n*.62,.7,0,0,.5);return}for(let i=0;i<n;i++){const y=(i-(n-1)/2)*.64;g.col('tur').tube([-L*.5,y,.85],[L*.5,y,.85],.29,.29,nq(Q,8,6));if(Q>1)g.col('dark').box(.5,.5,.12,-L*.3,y,1.1)}
 if(o.sh)g.col('tur').prism(rrect(-L*.28,L*.16,w+.25,.5,.3,nq(Q,2,1)),.5,rrect(-L*.24,L*.08,w*.9,.5,.3,nq(Q,2,1)),2.3,{top:'roof',bv:.08});else if(Q>1)g.col('tur').box(1.1,1,.8,-L*.1,0,1.1,{bv:.08});if(Q>2)tubeD3(g,n,L)}
// launchers of missiles: quad of canisters, long tubes, rails on a turning base, box with cells
function launch(g,Q,t,n=2){g.k=SF.paint;const m=nq(Q,8,6,4);switch(t){
 case'harp':g.at(0,0,.9,0,()=>{for(const z of[0,.72])for(let i=0;i<n;i++)g.col('sup').tube([-2.2,(i-(n-1)/2)*.74,z],[2.2,(i-(n-1)/2)*.74,z],.33,.33,m);if(Q)for(const x of[-1.5,1.5])g.col('dark').box(.16,n*.78,1.5,x,0,-.35,{bt:1})},.26);g.col('dark');for(const x of[-1.1,1.4])g.box(.2,n*.7,x>0?1:.45,x,0,0);break;
 case'exo':g.at(0,0,.9,0,()=>{for(let i=0;i<n;i++)g.col('sup').box(5.4,1.1,1.1,0,(i-(n-1)/2)*1.3,-.3,{bt:1,bv:.05})},.18);g.col('dark').box(3,n*1,.7);break;
 case'yj':for(let i=0;i<n;i++)g.col('sup').at(0,(i-(n-1)/2)*1.35,1.1,0,()=>{g.box(6.4,1.1,1.1,0,0,-.3,{bt:1,bv:.05});if(Q>1)for(const x of[-2,0,2])g.col('dark').box(.1,1.16,1.16,x,0,-.33)},.13);g.col('dark').box(3.4,n*1,.9);break;
 case'big':g.at(0,0,1.6,0,()=>{for(const z of[0,1.55])for(let i=0;i<n;i++){const y=(i-(n-1)/2)*1.6;g.col('sup').tube([-4.9,y,z],[4.9,y,z],.74,.74,nq(Q,12,8,5));if(Q>1){g.col('dark');for(const x of[-3,0,3])g.tube([x-.1,y,z],[x+.1,y,z],.8,.8,12)}}if(Q)for(const x of[-3,2.6])g.col('sup').box(.3,n*1.65,3.4,x,0,-1,{bt:1})},.2);g.col('dark');for(const x of[-2.6,2.4])g.box(.4,n*1.5,x>0?2:1.1,x,0,0);break;
 case'slava':g.at(0,0,2,0,()=>{for(let i=0;i<n;i++)for(const z of[0,1.9])g.col('sup').tube([-6,(i-(n-1)/2)*1.95,z],[6,(i-(n-1)/2)*1.95,z],.92,.92,nq(Q,12,8,5));if(Q)for(const x of[-4,0,4])g.col('dark').box(.35,n*2,4,x,0,-1,{bt:1})},.16);g.col('sup');for(const x of[-3,3])g.box(.7,n*1.7,x>0?2.2:1,x,0,0);break;
 case'cell8':g.col('dark').cyl(1.1,1,.9,nq(Q,12,7,5));g.at(0,0,2.1,0,()=>{g.col('sup').box(4.2,3.2,2.3,-.2,0,-1.1,{bt:1,bv:.06});g.k=SF.vls;g.col('dark').q([1.92,-1.5,-1.05],[1.92,1.5,-1.05],[1.92,1.5,1.1],[1.92,-1.5,1.1],[0,0,4,0,4,2,0,2]);g.k=SF.paint},.22);break;
 case'arm1':g.col('tur').cyl(1.3,1.2,.9,nq(Q,14,8,5));g.box(.9,.8,1.6,-.1,0,.9,{bv:.08});g.at(0,.55,2.1,0,()=>{g.col('tur').box(3.4,.3,.35,.5,0,-.15,{bt:1});g.col('white').tube([-1.6,0,-.4],[2.6,0,-.4],.17,.17,m);g.tube([2.6,0,-.4],[3.1,0,-.4],.17,.02,m)},.35);break;
 case'arm2':g.col('tur').cyl(1.5,1.35,1,nq(Q,14,8,5));g.box(1,1.1,1.7,-.1,0,1,{bv:.08});for(const y of[-.95,.95])g.at(0,y,2.3,0,()=>{g.col('tur').box(3.8,.32,.35,.5,0,-.15,{bt:1});g.col('white').tube([-1.9,0,-.42],[3,0,-.42],.2,.2,m);g.tube([3,0,-.42],[3.7,0,-.42],.2,.02,m);if(Q)for(const x of[-1.5,.2]){g.box(.5,.04,.9,x,0,-.87,{bt:1});g.box(.5,.9,.04,x,0,-.44,{bt:1})}},.35);break;
 case'rbu':g.col('tur').cyl(1,.9,.7,nq(Q,10,6,5));g.at(0,0,1.4,0,()=>{g.k=SF.paint;for(let i=0;i<(Q>1?10:6);i++){const a=(i+.5)/(Q>1?10:6)*Math.PI*1.5-Math.PI*.25;g.col('dark').tube([-.8,Math.cos(a)*.75,Math.sin(a)*.75],[.9,Math.cos(a)*.75,Math.sin(a)*.75],.16,.16,5)}},.4);break;
 case'tt3':for(const[y,z]of[[-.36,.75],[.36,.75],[0,1.35]])g.col('tur').tube([-1.7,y,z],[1.7,y,z],.28,.28,m);g.col('dark').cyl(.5,.45,.6,6);break;
 case'abl':g.at(0,0,.6,0,()=>{g.col('sup').box(7,2.1,1.6,0,0,0,{bv:.1,bt:1})},.06);g.col('dark').box(5,1.6,.6);break;
 case'osa':g.col('tur').cyl(1.5,1.5,1,nq(Q,14,8,5));g.box(.6,.7,1.2,0,0,1);g.both(()=>g.col('white').tube([-1.3,.7,2],[1.9,.7,2.4],.14,.03,5));break}}
function vls(g,Q,l,w,h=.5){g.k=SF.paint;g.col('sup').box(l,w,h,0,0,0,{top:'deck'});g.k=SF.vls;g.col('hatch');const a=l/2-.25,b=w/2-.25;g.q([-a,-b,h+.03],[a,-b,h+.03],[a,b,h+.03],[-a,b,h+.03],[0,0,Math.max(1,Math.round(l/1.15)),0,Math.max(1,Math.round(l/1.15)),Math.max(1,Math.round(w/1.05)),0,Math.max(1,Math.round(w/1.05))]);g.k=SF.paint}
// flat ring, straight and dashed lines painted on a deck
const ringP=(g,Q,r,w,x,y,z)=>{const n=nq(Q,36,20,12),b=g.nv,k=g.k;g.k=SF.plain;for(let i=0;i<=n;i++){const a=TAU3*i/n,c=Math.cos(a),s=Math.sin(a);g.v(x+c*(r-w),y+s*(r-w),z,0,0,1);g.v(x+c*r,y+s*r,z,0,0,1)}for(let i=0;i<n;i++){const q=b+i*2;g.f(q,q+1,q+3);g.f(q,q+3,q+2)}g.k=k};
const lineP=(g,a,b,w,z,d)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy*w/2,ny=ux*w/2,Z=typeof z==='number'?()=>z:z,k=g.k;g.k=SF.plain;for(let s=0;s<L;s+=d?d[0]+d[1]:L){const e=Math.min(L,s+(d?d[0]:L)),x0=a[0]+ux*s,y0=a[1]+uy*s,x1=a[0]+ux*e,y1=a[1]+uy*e;g.q([x0-nx,y0-ny,Z(x0,y0)],[x1-nx,y1-ny,Z(x1,y1)],[x1+nx,y1+ny,Z(x1,y1)],[x0+nx,y0+ny,Z(x0,y0)])}g.k=k};
function helipad(g,Q,r,x,z){g.col('mark');ringP(g,Q,r*.86,Math.max(.2,r*.05),x,0,z);if(Q){lineP(g,[x-r*.3,r*.24],[x+r*.3,r*.24],r*.09,z);lineP(g,[x-r*.3,-r*.24],[x+r*.3,-r*.24],r*.09,z);lineP(g,[x,-r*.24],[x,r*.24],r*.09,z)}}
// hull numbers: strokes on a 3 by 5 grid
const DIG={0:[[0,0,2,0],[2,0,2,4],[2,4,0,4],[0,4,0,0]],1:[[1,0,1,4],[.3,3.2,1,4]],2:[[0,4,2,4],[2,4,2,2],[2,2,0,2],[0,2,0,0],[0,0,2,0]],3:[[0,4,2,4],[2,4,2,0],[2,0,0,0],[.5,2,2,2]],4:[[0,4,0,2],[0,2,2,2],[2,4,2,0]],5:[[2,4,0,4],[0,4,0,2],[0,2,2,2],[2,2,2,0],[2,0,0,0]],6:[[2,4,0,4],[0,4,0,0],[0,0,2,0],[2,0,2,2],[2,2,0,2]],7:[[0,4,2,4],[2,4,1,0]],8:[[0,0,2,0],[2,0,2,4],[2,4,0,4],[0,4,0,0],[0,2,2,2]],9:[[2,2,0,2],[0,2,0,4],[0,4,2,4],[2,4,2,0],[2,0,0,0]]};
// text on a deck; a: direction in which the top of the digits points
function digits(g,t,x,y,z,h,a){const u=h/4,W=u*2.9;g.at(x,y,z,a-HPI,()=>{const n=t.length;[...t].forEach((c,i)=>{const ox=(i-(n-1)/2)*W-u;for(const[a0,b0,a1,b1]of DIG[c]||[]){const dx=Math.sign(a1-a0)*.26,dy=Math.sign(b1-b0)*.26;lineP(g,[ox+(a0-dx)*u,(b0-2-dy)*u],[ox+(a1+dx)*u,(b1-2+dy)*u],u*.62,0)}})})}
// ---------- aircraft ----------
function planeM(g,Q,t,nat){g.k=SF.paint;const n=nq(Q,9,6,4),wing=(o,z,h=.14)=>{const p=o.map(([x,y])=>[x,y]),c=p.length;const cw=p.reduce((a,[x,y],i)=>a+x*p[(i+1)%c][1]-p[(i+1)%c][0]*y,0)>0?p:p.slice().reverse();g.prism(cw,z,inset3(cw,.08),z+h,{bt:1})};
 if(t==='hl'){const c=nat==='苏联'||nat==='俄罗斯'||nat==='中国'?'helo2':'helo';g.col(c).lathe([[.05,-3.4],[.9,-2.6],[1.15,-1],[1.15,1],[.7,2.2],[.3,2.8]].map(([r,z])=>[r,z]),n,0,0,0,{});return}
 const fus=(P,c)=>{g.col(c);for(let i=0;i<P.length-1;i++)g.tube([P[i][0],0,P[i][2]||0],[P[i+1][0],0,P[i+1][2]||0],P[i][1],P[i+1][1],n,i===P.length-2)};
 if(t==='jet'||t==='jetf'||t==='jeta'){const c='jet';fus([[8.4,.05,.05],[6.3,.5,0],[3.2,.85,.05],[-3.5,1.0,0],[-7.2,.75,0]],c);g.col(c).both(()=>{wing([[2.2,.7],[-1.9,5.9],[-3.9,5.9],[-4.1,.7]],-.1,.16);wing([[-5.2,.6],[-7.2,3.1],[-8.4,3.1],[-8.2,.6]],0,.12);g.at(0,.75,.2,0,()=>g.prism([[-4.1,-.07],[-4.1,.07],[-7.2,.07],[-7.2,-.07]],0,[[-6,.45],[-6,.55],[-7.6,.55],[-7.6,.45]],2.5));if(Q)g.box(3.6,.6,.9,-.2,1.1,-.55,{bv:.1})});g.col('glass').lathe([[.5,0],[.42,.35],[.1,.6]],n,4,0,.55,{sx:2.6});if(Q){g.k=SF.plain;g.col('bore');g.both(()=>g.at(-7.22,.38,0,Math.PI,()=>g.barrel([[0,.36],[.05,.34]],n)));if(Q>2)jetD3(g)}return}
 const C=nat==='日本'?'pgreen':nat==='美国'?'pnavy':nat==='德国'?'pgrn2':nat==='英国'?'pgrn2':'pgrn2',big=t==='tb'||t==='db',W=big?7.4:5.9;fus([[4.5,.25],[4.1,.72],[2.6,.78],[0,.72,.02],[-5,.2,.18]],C);g.col(C);wing([[2.2,-.3],[2.2,.3],[1.4,W],[-.4,W],[-.9,.3],[-.9,-.3],[-.4,-W],[1.4,-W]],-.45,.18);wing([[-3.9,-.1],[-3.9,.1],[-4.4,2.3],[-5.2,2.3],[-5.4,0],[-5.2,-2.3],[-4.4,-2.3]],.15,.1);g.prism([[-3.7,-.06],[-3.7,.06],[-5.4,.06],[-5.4,-.06]],.3,[[-4.5,-.05],[-4.5,.05],[-5.4,.05],[-5.4,-.05]],1.7);g.col('glass').lathe([[.42,0],[.36,.3],[.1,.48]],n,.2,0,.55,{sx:big?3.6:1.9});if(Q){g.col('dark');g.both(()=>{g.tube([1.5,1.7,-.5],[1.6,1.7,-1.5],.07,.07,4);g.tube([1.6,1.62,-1.6],[1.6,1.78,-1.6],.33,.33,7)});if(Q>2)propD3(g,C,big,W)}}
