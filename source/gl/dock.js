// ---------- the dock: one ship seen from all sides, and the small pictures in the list ----------
let V3=null;const VWW=()=>V3||(V3=mkView());
function mkView(){const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,1,9000),sun=new THREE.DirectionalLight(0xfff1d8,5.0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.07;s.add(sun,sun.target);
 const U=UU,c=(r,g,b)=>({value:new THREE.Color(r,g,b)}),X={uDeep:c(.006,.036,.058),uShal2b:c(.014,.092,.112),uFog:{value:new THREE.Vector2(1400,5600)},uAl:{value:1}};
 const sky=new THREE.Mesh(new THREE.SphereGeometry(6000,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY3+'varying vec3 vD;void main(){gl_FragColor=vec4(sky(normalize(vD),14.),1.);'+TM3+'}'}));sky.frustumCulled=false;sky.renderOrder=-3;s.add(sky);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000).rotateX(-HPI),new THREE.ShaderMaterial({lights:true,transparent:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...U,...X},vertexShader:`#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vP;void main(){vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);vec4 worldPosition=modelMatrix*vec4(position,1.);vP=worldPosition.xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,fragmentShader:`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`+SKY3+`uniform sampler2D uW;uniform vec3 uDeep,uShal2b;uniform vec2 uFog;uniform float uAl;varying vec3 vP;
const mat2 R1=mat2(.829,.559,-.559,.829),R2=mat2(.454,-.891,.891,.454),R3=mat2(.956,-.292,.292,.956);
void main(){vec2 p=vP.xz;float D=distance(cameraPosition,vP);p+=(texture2D(uN,p/1900.).rg-.5)*95.;
 vec3 a=texture2D(uW,R1*p/413.+uT*vec2(.005,.004)).xyz,b=texture2D(uW,R2*p/127.+uT*vec2(-.010,.008)).xyz,c=texture2D(uW,R3*p/33.+uT*vec2(.022,-.016)).xyz*.55+texture2D(uW,R2*p/57.3+uT*vec2(.014,.011)).xyz*.45,e=texture2D(uW,R1*p/9.1+uT*vec2(-.05,.04)).xyz;float kc=smoothstep(1500.,350.,D),ke=smoothstep(620.,60.,D);
 vec2 g=(a.xy-.5)*.20+(b.yx-.5)*.32+(c.xy-.5)*.55*kc+(e.yx-.5)*.38*ke;vec3 n=normalize(vec3(g.x,1.,g.y)),v=normalize(cameraPosition-vP);n=normalize(mix(vec3(0.,1.,0.),n,mix(1.,.30,smoothstep(500.,4200.,D))));
 float nv=max(dot(n,v),.02),F=.02+.98*pow(1.-nv,5.);vec3 r=reflect(-v,n);r.y=abs(r.y)+.015;r=normalize(r);
 float h=.5+((a.z-.45)*.30+(b.z-.45)*.50+(c.z-.45)*.70*kc+(e.z-.45)*.45*ke)*.6;vec3 w=mix(uDeep,uShal2b,clamp((h-.30)*1.15+.25*pow(1.-nv,2.),0.,1.));float shd=getShadowMask();w*=mix(.55,1.,shd);
 vec3 col=mix(w,sky(r,0.),F*.92);vec3 hv=normalize(v+uSun);float s=max(dot(n,hv),0.);col+=uSC*(pow(s,420.)*3.2+pow(s,50.)*.07)*shd;col=mix(col,uHor,smoothstep(uFog.x,uFog.y,D));gl_FragColor=vec4(col,mix(uAl,1.,clamp(F*1.6+smoothstep(.55,.2,v.y),0.,1.)));`+TM3+'}'}));sea.receiveShadow=true;sea.frustumCulled=false;s.add(sea);
 return{s,cam,sun,sky,sea,X,k:null,root:new THREE.Group(),yaw:.6,pit:.4,d:300,ty:10,tx:0,tz:0,vy:0,vp:0,auto:1,tw:null,o:new THREE.OrthographicCamera(-1,1,1,-1,1,4000)}}
// distance from which the whole ship fits on the screen, whichever way it is turned
function fitD(v,yaw,pit){const a=innerWidth/innerHeight,t=Math.tan((a<1?46:34)*Math.PI/360),s=Math.abs(Math.sin(yaw)),c=Math.abs(Math.cos(yaw)),L=v.L,B=v.B;return Math.max((L*.5*s+B*.5*c)/(t*a)*1.04+L*.42*c*Math.cos(pit),(L*.5*c*Math.sin(pit)+L*.1+8)/(t*.62)+L*.2*c)+6}
function viewShip(v,key,Q){const S=SHIPS[key],e=shipE(key);e.use=frameN;if(!e.g[Q])shipG2(e,Q);const m=new THREE.Mesh(e.g[Q],matS);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=depS;m.frustumCulled=false;const G=new THREE.Group();G.add(m);
 const put=(k,L)=>{if(!L.length)return;const M=planeG(k,Q),A=new THREE.InstancedBufferAttribute(new Float32Array(L.length*4),4);M.setAttribute('iA',A);const I=new THREE.InstancedMesh(M,matS,L.length);I.castShadow=I.receiveShadow=true;I.customDepthMaterial=depS;I.frustumCulled=false;L.forEach(([x,y,a,z],i)=>{q4.setFromAxisAngle(AY,a);e4.set(x,z,-y);s4.set(1.05,1.05,1.05);m4.compose(e4,q4,s4);I.setMatrixAt(i,m4);A.array.set([0,1,0,1],i*4)});I.userData.own=1;G.add(I)};
 if(e.sp&&S.slots){const w=defWing(S.slots),T=[];WT.forEach((t,j)=>{for(let n=0;n<w[j];n++)for(let i=0;i<3;i++)T.push(t)});const by={};T.slice(0,e.sp.length).forEach((t,i)=>{const k=planeKey(t,S.nat,S.jet);(by[k]=by[k]||[]).push([e.sp[i][0],e.sp[i][1],e.sp[i][2],e.sp[i][3]+(k==='jet'?1.25:1.5)])});for(const k in by)put(k,by[k])}
 else if(S.HL&&e.pad)put(planeKey('hl',S.nat),[[e.pad[0],e.pad[1],0,e.pad[2]+1.5]]);return{G,e}}
function lightView(v,L){const c=v.sun.shadow.camera,r=L*.62;c.left=-r;c.right=r;c.top=r*.8;c.bottom=-r*.8;c.near=100;c.far=1600;c.updateProjectionMatrix();v.sun.position.copy(SUN0).multiplyScalar(800);v.sun.target.position.set(0,0,0);v.s.environment=sc.environment;v.s.environmentIntensity=1.05}
function dayLight(f){const K=envK,E={...ENV};Object.assign(ENV,{l:0,r:0,f:0,cr:255,cg:255,cb:255});envLight();f();Object.assign(ENV,E)}
// full-screen viewer: open, draw, move, close
B3.open=key=>{const v=VWW();B3.shut(1);const{G,e}=viewShip(v,key,2);v.k=key;v.G=G;v.s.add(G);const[L,B]=DIM[key],p=innerWidth<innerHeight;v.L=L;v.B=B;const sub=SHIPS[key].c==='ss';v.X.uAl.value=sub?.66:1;v.h=sub?2:SHIPS[key].c==='cv'?12:L*.045+2;v.home={yaw:p?.62:.72,pit:p?.46:.32,d:0};v.home.d=fitD(v,v.home.yaw,v.home.pit);if(!v.keep){v.yaw=v.home.yaw+.5;v.pit=v.home.pit+.12;v.d=v.home.d*1.35}v.tx=v.tz=0;v.ty=v.h;v.goal={...v.home};v.auto=1;v.idle=0;lightView(v,L);cvG.style.display='block';cvG.style.zIndex='60';B3.viewing=true;return[L,B,e.tri?e.tri[2]:0]};
B3.shut=k=>{const v=V3;if(v&&v.G){v.s.remove(v.G);v.G.traverse(o=>{if(o.userData&&o.userData.own){o.geometry.dispose();o.dispose()}});v.G=null}if(!k){B3.viewing=false;cvG.style.zIndex='0';cvG.style.display=B3.on?'block':'none';lastPR=0}};
B3.turn=(dx,dy)=>{const v=V3;if(!v)return;v.goal=null;v.auto=0;v.yaw-=dx*.0062;v.pit=cl3(v.pit+dy*.0052,.035,1.5);v.vy=-dx*.0062;v.vp=dy*.0052;v.hold=1};
B3.let=()=>{if(V3)V3.hold=0};
B3.zoomV=f=>{const v=V3;if(!v)return;v.goal=null;v.auto=0;v.d=cl3(v.d/f,Math.max(14,v.B*1.1),v.L*3.6+120)};
B3.pan=(dx,dy)=>{const v=V3;if(!v)return;v.goal=null;v.auto=0;const k=v.d*2*Math.tan(v.cam.fov*Math.PI/360)/innerHeight,c=Math.cos(v.yaw),s=Math.sin(v.yaw),up=Math.sin(v.pit);v.tx=cl3(v.tx+(-dx*s-dy*c*up)*k*1,-v.L*.52,v.L*.52);v.tz=cl3(v.tz+(dx*c-dy*s*up)*k,-v.B,v.B);v.ty=cl3(v.ty+dy*Math.cos(v.pit)*k,0,v.L*.16+6)};
B3.home=()=>{const v=V3;if(v){v.goal={...v.home};v.auto=1;v.tx=v.tz=0;v.ty=v.h}};
B3.viewFrame=dt=>{const v=V3;if(!v||!v.G)return;tt3+=dt;frameN++;const t0=performance.now();let pr=Math.min(2,devicePixelRatio||1)*Math.max(.75,pk);if(lastPR!==-pr||cvG.__w!==innerWidth||cvG.__h!==innerHeight){rd.setPixelRatio(pr);rd.setSize(innerWidth,innerHeight,false);lastPR=-pr;cvG.__w=innerWidth;cvG.__h=innerHeight}
 if(v.goal){const k=1-Math.exp(-dt*2.6),g=v.goal;if(v.auto){g.yaw+=dt*.10;g.d=fitD(v,g.yaw,g.pit)}v.yaw+=(g.yaw-v.yaw)*k;v.pit+=(g.pit-v.pit)*k;v.d+=(g.d-v.d)*k}else if(!v.hold){v.yaw+=v.vy;v.pit=cl3(v.pit+v.vp,.035,1.5);const k=Math.exp(-dt*4.2);v.vy*=k;v.vp*=k}
 const c=v.cam,cp=Math.cos(v.pit);c.aspect=innerWidth/innerHeight;c.fov=c.aspect<1?46:34;c.position.set(v.tx+Math.cos(v.yaw)*cp*v.d,Math.max(1.6,v.ty+Math.sin(v.pit)*v.d),v.tz+Math.sin(v.yaw)*cp*v.d);c.near=cl3(v.d*.05,.5,60);c.lookAt(v.tx,v.ty,v.tz);c.updateProjectionMatrix();v.sky.position.copy(c.position);v.X.uFog.value.set(1400*Math.max(1,v.d/620),5600*Math.max(1,v.d/620));
 dayLight(()=>{UU.uT.value=tt3;UU.uSpin.value=(tt3*.9)%TAU3;UU.uNight.value=0;UU.iA.value.set(0,1,0,1);v.s.environment=sc.environment;v.G.position.y=Math.sin(tt3*.55)*.18;v.G.rotation.x=Math.sin(tt3*.42)*.006;rd.render(v.s,c)});B3.tri=rd.info.render.triangles;B3.cost=performance.now()-t0};
// small pictures: drawn on the hidden corner of the big canvas just before the next picture, then copied
const TQ=[],TC=new Map();let TOB=null;
function thumbNow(el){const k=el.dataset.k;if(!el.isConnected||!SHIPS[k])return false;const w=el.width,h=el.height;if(!w||!h)return false;const wide=el.classList.contains('th'),key=k+'|'+w+'x'+h;let c=TC.get(key);if(!c){const v=VWW();B3.viewing||0;const{G}=viewShip(v,k,wide?0:1),[L,B]=DIM[k],sub=SHIPS[k].c==='ss',old=v.G;if(old)v.s.remove(old);v.s.add(G);v.X.uAl.value=sub?.66:1;lightView(v,L);const pr=rd.getPixelRatio();if(cvG.width<w||cvG.height<h){rd.setPixelRatio(1);rd.setSize(Math.max(w,cvG.width),Math.max(h,cvG.height),false);lastPR=0;cvG.__w=0}
  const as=w/h;let cam;if(wide){cam=v.o;const W=Math.max(L*1.06,B*2.1*as);cam.left=-W/2;cam.right=W/2;cam.top=W/2/as;cam.bottom=-W/2/as;cam.position.set(0,1000*.92,1000*.39);cam.up.set(0,1,0);cam.lookAt(0,sub?0:4,0);cam.updateProjectionMatrix()}else{cam=v.cam;cam.aspect=as;cam.fov=22;cam.near=5;const d=L*(as>4.4?.80:as>2.2?.98:1.5)+B*1.1;cam.position.set(Math.cos(1.02)*.93*d,d*.36,Math.sin(1.02)*.93*d);cam.lookAt(0,SHIPS[k].c==='cv'?8:L*.02,0);cam.updateProjectionMatrix();v.sky.position.copy(cam.position)}
  const P=rd.getPixelRatio();dayLight(()=>{UU.uNight.value=0;UU.iA.value.set(0,1,0,1);rd.setViewport(0,0,w/P,h/P);rd.setScissor(0,0,w/P,h/P);rd.setScissorTest(true);rd.render(v.s,cam);rd.setScissorTest(false);rd.setViewport(0,0,cvG.width/P,cvG.height/P)});c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cvG,0,cvG.height-h,w,h,0,0,w,h);v.s.remove(G);G.traverse(o=>{if(o.userData&&o.userData.own){o.geometry.dispose();o.dispose()}});if(old)v.s.add(old);TC.set(key,c);if(TC.size>320)TC.delete(TC.keys().next().value)}
 const x=el.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(c,0,0);el.dataset.d3=k;return true}
// true: the picture is there already; otherwise it follows when the card comes into view
B3.thumb=el=>{if(!B3.ready||B3.lost)return false;if(TC.has(el.dataset.k+'|'+el.width+'x'+el.height))return thumbNow(el);if(!TOB&&window.IntersectionObserver)TOB=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){TOB.unobserve(e.target);TQ.push(e.target)}},{rootMargin:'120px'});if(TOB)TOB.observe(el);else TQ.push(el);return false};
B3.thumbs=()=>{if(!TQ.length||B3.viewing||!B3.ready||B3.lost)return;const t=performance.now();let n=0;while(TQ.length&&performance.now()-t<(n?7:99)&&n<4){const el=TQ.shift();try{if(thumbNow(el))n++}catch(e){console.error(e);TQ.length=0}}};
B3._v=()=>V3;
