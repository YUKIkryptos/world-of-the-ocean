// ---------- the battle in three dimensions: seen from above, tilted a little to the south, never turned ----------
// world: x to the east, y up, z to the south (the y of the game), one unit = one unit of the game
const TILT=22*Math.PI/180,CT=Math.cos(TILT),ST=Math.sin(TILT),TT=ST/CT,HMT=46;// HMT: height of a mountain with elevation 1
const QL={high:{pr:1,sh:2048,tree:1,a2:.95,a1:1},mid:{pr:.85,sh:1024,tree:.75,a2:1.3,a1:1.25},low:{pr:.66,sh:0,tree:.45,a2:1e9,a1:2.2}};
const B3=GL3={on:false,ready:false,q:'mid',err:'',cost:0,mapDirty:true};
let rd,sc,cam3,sunL,UU,matS,matG,depS,NT3,envS,envRT=null,pmg,cvG,pk=1,lastPR=0;
const V3_=(x,y,z)=>new THREE.Vector3(x,y,z),col3=h=>{const c=Array.isArray(h)?h.map(v=>v/255):hexc(h).map(v=>v/255);return new THREE.Color(...c.map(v=>Math.pow(v,2.2)))};
const SUN0=V3_(-.52,.68,.50).normalize(),DAY3={hor:[.62,.74,.82],zen:[.11,.27,.50],cl:[.95,.96,.97],sc:[1,.93,.80]};
B3.init=q=>{if(B3.ready)return B3.on=true;try{cvG=document.createElement('canvas');cvG.id='gl3';cvG.setAttribute('aria-hidden','true');rd=new THREE.WebGLRenderer({canvas:cvG,antialias:true,powerPreference:'high-performance',stencil:false});
  if(rd.capabilities.maxTextures<8||rd.capabilities.maxVertexTextures<1)throw Error('caps')}catch(e){B3.err=String(e&&e.message||e);cvG=null;return false}
 cvG.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;z-index:0;pointer-events:none';cv.parentNode.insertBefore(cvG,cv);
 cvG.addEventListener('webglcontextlost',e=>{e.preventDefault();B3.lost=true;B3.on=false;cvG.style.display='none';if(B3.onlost)B3.onlost()});cvG.addEventListener('webglcontextrestored',()=>{B3.lost=false;B3.mapDirty=true;envK=null;B3.on=true;cvG.style.display='block'});
 rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;rd.autoClear=true;rd.info.autoReset=true;
 NT3=tex3(rd,256,noise3());const WT=tex3(rd,256,waves3());const c=a=>new THREE.Color(...a),v=x=>({value:x});
 UU={uN:v(NT3),uW:v(WT),uT:v(0),uSpin:v(0),uNight:v(0),iA:v(new THREE.Vector4(0,1,0,1)),uSun:v(SUN0.clone()),uHor:v(c(DAY3.hor)),uZen:v(c(DAY3.zen)),uCl:v(c(DAY3.cl)),uSC:v(c(DAY3.sc)),uG:v(null),uK:v(null),uVN:v(null),uWS:v(6000),uGN:v(501),uO:v(new THREE.Vector2()),uSea:v(new THREE.Color()),uShal:v(new THREE.Color()),uShal2:v(new THREE.Color()),uSw:v(new THREE.Vector4(200,.8,8,0)),uRain:v(0),uPx:v(1),uV:v(V3_(0,CT,ST)),uGr:v(new THREE.Color(1,1,1))};
 sc=new THREE.Scene();cam3=new THREE.OrthographicCamera(-1,1,1,-1,1,4000);cam3.up.set(0,ST,-CT);sunL=new THREE.DirectionalLight(0xffffff,4.6);sunL.shadow.bias=-.0008;sunL.shadow.normalBias=.35;sunL.shadow.radius=1.4;sc.add(sunL,sunL.target);
 pmg=new THREE.PMREMGenerator(rd);envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.ShaderMaterial({uniforms:UU,side:THREE.BackSide,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY3+'varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d,0.);c=mix(c,uHor*.10+vec3(.005,.03,.04)*uHor.b,smoothstep(.02,-.06,d.y));gl_FragColor=vec4(c,1.);}'})));
 matS=shipMat(UU);matG=shipMat(UU,{ghost:1});depS=shipDepth(UU);vnTex();mkSea();mkLand();mkFx();mkTrail();mkProps();B3.ready=true;B3.on=true;B3.setQ(q||'mid');return true};
B3.setQ=q=>{B3.q=QL[q]?q:'mid';if(!B3.ready)return;const Q=QL[B3.q],s=Q.sh>0;pk=Q.pr;if(sunL.castShadow!==s||(s&&sunL.shadow.mapSize.x!==Q.sh)){sunL.castShadow=s;if(s)sunL.shadow.mapSize.set(Q.sh,Q.sh);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}lastPR=0;PROPK=''};
// the same value noise as the map painter uses, as a picture that repeats every 256 cells
function vnTex(){const D=new Uint8Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++)D[y*256+x]=Math.round(cl3(NV[NP[x+NP[y]]],0,1)*255);const t=new THREE.DataTexture(D,256,256,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;UU.uVN.value=t}
const GVN=`uniform sampler2D uVN,uG,uK;uniform float uWS,uGN;uniform vec2 uO;uniform vec4 uSw;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uVN,(i+f+.5)/256.).r;}
float fbm2(vec2 p){return (vn(p)+.5*vn(p*2.03+vec2(17.1,5.3)))/1.5;}
vec4 grd(vec2 w){return texture2D(uG,(w/12.+.5)/uGN);}
// painted distance to the shore (positive on land): the grid, bent a little by noise
float shore(vec2 w,vec4 g,out float n1,out float n2){n1=vn(w/42.+uO);n2=vn(w/15.+uO.yx);return g.r+((n1-.5)*20.+(n2-.5)*6.)*g.a;}
`;
// ---------- map data for the graphics card: shore distance, elevation, lava, how far the coast is bent; and the kind of land ----------
let gTex=null,kTex=null,gN=0;
function mapTex(){const n=GW,D=new Uint16Array(n*n*4),K=new Uint8Array(n*n*4),h=THREE.DataUtils.toHalfFloat,ONE=h(1),lava=!!MAP.th.lava,cA=IS.map(b=>h(b.pt?.3:b.k===2?.15:Math.min(1,b.r/160)));
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){const q=k*4,b=IS[KG[k]];D[q]=h(cl3(SG[k],-420,2000));D[q+1]=EG[k]?h(EG[k]*(b&&b.pt?.22:1)):0;D[q+3]=b?cA[KG[k]]:ONE;if(b){K[q]=b.k*20+(b.pt?200:0);if(lava&&b.k===1){const d=hyp(i*GC-b.x,j*GC-b.y),c0=b.r*.14;if(d<c0)D[q+2]=h(cl3((1-d/c0)*1.7,0,1))}}}
 if(gTex){gTex.dispose();kTex.dispose()}gTex=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.HalfFloatType);gTex.minFilter=gTex.magFilter=THREE.LinearFilter;gTex.wrapS=gTex.wrapT=THREE.MirroredRepeatWrapping;gTex.needsUpdate=true;kTex=new THREE.DataTexture(K,n,n,THREE.RGBAFormat);kTex.minFilter=kTex.magFilter=THREE.NearestFilter;kTex.wrapS=kTex.wrapT=THREE.MirroredRepeatWrapping;kTex.needsUpdate=true;gN=n;
 UU.uG.value=gTex;UU.uK.value=kTex;UU.uGN.value=n;UU.uWS.value=WORLD;UU.uO.value.set(MAP.ox%256,MAP.oy%256);const T=MAP.th;UU.uSea.value.copy(col3(T.sea));UU.uShal.value.copy(col3(T.shal));UU.uShal2.value.copy(col3(T.shal2));UU.uSw.value.set(T.sw,T.sa,T.bw,T.snow?1:0);landTheme();PCH.clear();PROPK=''}
B3.map=()=>{B3.mapDirty=true};
// ---------- sea ----------
let sea;
function mkSea(){sea=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-HPI),new THREE.ShaderMaterial({lights:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...UU},
 vertexShader:`#include <common>
#include <shadowmap_pars_vertex>
varying vec2 vW;void main(){vec3 transformed=position;vec3 transformedNormal=vec3(0.,1.,0.);vec4 worldPosition=modelMatrix*vec4(position,1.);vW=worldPosition.xz;transformedNormal=normalMatrix*vec3(0.,1.,0.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
 fragmentShader:`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`+SKY3+GVN+`uniform sampler2D uW;uniform vec3 uSea,uShal,uShal2,uV,uGr;uniform float uRain,uPx,uNight;varying vec2 vW;
const mat2 R1=mat2(.829,.559,-.559,.829),R2=mat2(.454,-.891,.891,.454),R3=mat2(.956,-.292,.292,.956);
void main(){vec2 p=vW*2.1;float px=uPx*2.1;p+=(texture2D(uN,p/1900.).rg-.5)*95.;float st=1.+uRain*.7;
 float kb=smoothstep(60.,14.,px),kc=smoothstep(13.,2.5,px),ke=smoothstep(3.2,.5,px);
 vec3 a=texture2D(uW,R1*p/413.+uT*vec2(.005,.004)).xyz,b=texture2D(uW,R2*p/127.+uT*vec2(-.010,.008)).xyz,c=texture2D(uW,R3*p/33.+uT*vec2(.022,-.016)).xyz*.55+texture2D(uW,R2*p/57.3+uT*vec2(.014,.011)).xyz*.45,e=texture2D(uW,R1*p/9.1+uT*vec2(-.05,.04)).xyz;
 vec2 g=((a.xy-.5)*.40+(b.yx-.5)*.70*kb+(c.xy-.5)*.80*kc+(e.yx-.5)*.60*ke)*st;vec3 n=normalize(vec3(g.x,1.,g.y)),v=uV;
 float nv=max(dot(n,v),.02),F=.02+.98*pow(1.-nv,5.);vec3 r=reflect(-v,n);r.y=abs(r.y)+.015;r=normalize(r);
 float h=.5+((a.z-.45)*.50+(b.z-.45)*.62*kb+(c.z-.45)*.70*kc+(e.z-.45)*.45*ke)*.62;
 vec4 G=grd(vW);float n1,n2,s=shore(vW,G,n1,n2);vec3 dp=uSea*uGr;dp=mix(dp,vec3(dot(dp,vec3(.25,.55,.2))),.16);float big=texture2D(uN,vW/2600.+.2).r,mid=texture2D(uN,vW/620.+.6).g;dp*=.74+.34*big+.24*mid;float li=dot(n,uSun)/uSun.y;vec3 w=mix(dp*.50,dp*1.42,clamp((h-.25)*1.35,0.,1.))*mix(1.,li,.55);
 float ice=step(39.,texture2D(uK,(floor(vW/12.+.5)+.5)/uGN).r*255.)*step(texture2D(uK,(floor(vW/12.+.5)+.5)/uGN).r*255.,41.);float sw=mix(uSw.x,28.,ice),q=clamp(-s/sw,0.,1.);
 float al=pow(1.-q,1.5)*uSw.y*mix(1.,.5,ice);vec3 sh=mix(uShal,uShal2,min(1.,q*1.5))*uGr*(.86+.22*n2+(h-.5)*.55);w=mix(w,sh*.8,al);
 float shd=getShadowMask();w*=mix(.62,1.,shd);
 vec3 col=mix(w,sky(r,0.),F*.85);vec3 hv=normalize(v+uSun);float sp=max(dot(n,hv),0.);col+=uSC*(pow(sp,260.)*2.2*kc+pow(sp,46.)*.085)*shd*(1.-uRain*.7);
 // crests, and surf that runs up the beach
 float cr=b.z*.55*kb+c.z*.5*max(kc,.2)+a.z*.25,pa=texture2D(uN,vW/210.+uT*.0016).g*.6+texture2D(uN,vW/47.).r*.4;
 float cap=smoothstep(.86-.16*uRain,1.04-.14*uRain,cr+(pa-.5)*.8)*smoothstep(.40,.72,texture2D(uN,R3*p*vec2(1.,.45)/15.+uT*.01).g*.6+texture2D(uN,R1*p/5.3).b*.4+(e.z-.45)*.35*ke)*(.42+.45*uRain)*smoothstep(46.,8.,px);
 vec3 fo=vec3(.86,.91,.93)*(uHor*.5+uSC*.35)*mix(.72,1.,shd);col=mix(col,fo,cap);
 float d=-s;if(d<34.&&d>-4.){float fn=texture2D(uN,vW/17.+vec2(uT*.008,0.)).g,f2=texture2D(uN,vW/6.1).b;float ph=fract(d/15.+uT*.075+n1*1.3);float band=smoothstep(.0,.10,ph)*smoothstep(.42,.10,ph);float f=band*smoothstep(30.,4.,d)*smoothstep(.38,.60,fn*.7+f2*.3);f=max(f,smoothstep(3.2+2.6*fn,.2,d)*.95);f*=mix(1.,.35,ice)*mix(.38,1.,smoothstep(.3,.45,G.a));col=mix(col,fo,clamp(f,0.,.92));}
 gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sea.frustumCulled=false;sea.receiveShadow=true;sea.renderOrder=-2;sc.add(sea)}
// ---------- land: one grid that follows the view; height and colour are worked out on the graphics card ----------
let land,landD,LU;const LNX=168,LNY=250;
function mkLand(){const nx=LNX,ny=LNY,P=new Float32Array((nx+1)*(ny+1)*3),I=new Uint32Array(nx*ny*6);let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){P[k++]=i;P[k++]=0;P[k++]=j}k=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array((nx+1)*(ny+1)*4).fill(64),4,true));/* only so that the library shades smoothly */g.setIndex(new THREE.BufferAttribute(I,1));
 const C=()=>({value:new THREE.Color()});LU={uGO:{value:new THREE.Vector3(0,0,12)},uLow:C(),uHigh:C(),uSand:C(),uWet:C(),uTree:C(),uTreeH:C(),uRock:C(),uPeak:C(),uIce:C(),uLP:{value:new THREE.Vector4()},uLF:{value:new THREE.Vector4()},uHM:{value:HMT}};
 const VH=GVN+`uniform vec3 uGO;uniform float uHM;
float hgt(vec2 w){vec4 g=grd(w);if(g.a<.2)return smoothstep(-6.,5.,g.r)*3.6-.6+(vn(w/31.)-.5)*1.6*step(4.,g.r);float s=smoothstep(0.,26.,g.r);vec2 q=vec2(w.x*.8+w.y*.6,w.y*.8-w.x*.6)/96.;float r=(1.-abs(2.*vn(q+7.)-1.))*.62+(1.-abs(2.*vn(q*2.3+31.)-1.))*.28+(1.-abs(2.*vn(q*5.1+3.)-1.))*.10;return g.g*uHM*mix(.35,1.,s)+(g.r>-17.?.5:-1.2)+smoothstep(14.,210.,g.r)*min(1.,g.g*1.5)*(r*r-.30)*52.*smoothstep(.0,.16,g.a-.28);}
vec2 wpos(){return uGO.xy+position.xz*uGO.z;}`;
 const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});m.customProgramCacheKey=()=>'land';m.onBeforeCompile=s=>{Object.assign(s.uniforms,UU,LU);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH+'varying vec2 vW;varying float vH,vNy;').replace('#include <beginnormal_vertex>','vec2 w0=wpos();float e0=uGO.z*.75;vec3 objectNormal=normalize(vec3(hgt(w0-vec2(e0,0.))-hgt(w0+vec2(e0,0.)),2.*e0,hgt(w0-vec2(0.,e0))-hgt(w0+vec2(0.,e0))));vNy=objectNormal.y;')
   .replace('#include <begin_vertex>','vec3 transformed=vec3(w0.x,hgt(w0),w0.y);vW=w0;vH=transformed.y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GVN+`varying vec2 vW;varying float vH,vNy;uniform vec3 uLow,uHigh,uSand,uWet,uTree,uTreeH,uRock,uPeak,uIce;uniform vec4 uLP,uLF;uniform float uPx,uNight,uT;uniform sampler2D uN;float gLv=0.;`)
   .replace('#include <color_fragment>',`vec4 G=grd(vW);float n1,n2,s=shore(vW,G,n1,n2);float nr=smoothstep(1.3,.35,uPx);float h1=mix(.5,vn(vW/4.6+uO),nr),h2=mix(.5,vn(vW/1.35+uO.yx),nr);s+=((h1-.5)*3.4+(h2-.5)*1.1)*min(1.,G.a*1.5);if(s<0.)discard;
 float K=texture2D(uK,(floor(vW/12.+.5)+.5)/uGN).r*255.;float pt=step(199.5,K);K=floor((K-pt*200.)/20.+.5);
 float sl=sqrt(max(0.,1./(vNy*vNy)-1.))*.95;vec2 wr=mat2(.8,-.6,.6,.8)*vW;float t1=texture2D(uN,wr/150.).r,t2=texture2D(uN,wr/37.).g;float e=mix(G.g,vH/46.,.6)+(t1-.5)*.34;vec3 c;
 if(K>1.5&&K<2.5){c=mix(uIce*.92,vec3(1.),.15+n1*.5);c*=.80+.34*texture2D(uN,vW/83.).r;c=mix(c,vec3(.16,.36,.52),.75*clamp(1.-s/4.5,0.,1.));float cr=min(abs(vn(vW/19.+4.)-.5),abs(vn(vW/47.+9.)-.5)*1.6);c=mix(c,vec3(.13,.34,.52),smoothstep(.022,.0,cr)*.7);float pd=smoothstep(.66,.74,fbm2(vW/38.+2.));c=mix(c,vec3(.10,.34,.48),pd*.75);}
 else{float fl=texture2D(uN,wr/410.).g;c=mix(uLow,uHigh,clamp(e*.75+(fl-.5)*.9,0.,1.));c*=.56+.52*t1+.36*t2;c=mix(c,c*vec3(1.16,1.02,.78),smoothstep(.5,.7,fl)*.7);
  float fm=fbm2(vW/170.+uO.yx);if(uLF.x>.5&&(K<2.5||K>3.5)){float t=clamp((fm-.48)*7.,0.,1.)*step(G.g,1.15+n2*.1);float cn=vn(vW/4.2);c=mix(c,mix(uTree,uTreeH,cn),t);}
  float rk=min(1.,clamp((sl-uLP.x*1.05+(t2-.5)*.9)*1.6,0.,1.)+clamp((e-uLP.y+(n1-.5)*.3)*2.,0.,1.)+(K>2.5&&K<3.5?.85:0.));float str=texture2D(uN,vec2(vW.x/46.+vW.y/80.,vH/9.+vW.y/30.)).b;vec3 rc=uRock*(.66+.36*n2+.36*str+.3*nr*abs(2.*h1-1.));c=mix(c,rc*rc*1.15+rc*.12,rk);
  if(uLP.z>0.)c=mix(c,uPeak,clamp((e-uLP.z+.12+(t2-.5)*.5)*3.5,0.,1.)*(1.-.65*smoothstep(.9,1.6,sl)));
  float bw=uSw.z*(.45+n1)+3.;float sd=s<bw?1.:clamp(1.-(s-bw)/6.,0.,1.);vec3 sa=uSand*(.9+.2*h2);sa*=1.+sin(s*1.9+n1*9.+h1*3.)*.04*nr;c=mix(c,sa,sd);c=mix(c,uWet,clamp((6.-s)/4.,0.,1.)*step(.01,sd));
  if(uLF.y>.5&&K<2.5&&rk<.5)c*=1.+sin(vW.x*.42+vW.y*.24+n1*13.+n2*5.)*.06*smoothstep(3.,.8,uPx);
  gLv=G.b*(.55+.45*n2);c*=1.-.5*smoothstep(.1,.5,G.b);}
 c*=mix(1.,.86+.28*(h1*.55+h2*.45),nr);c=mix(c,c*.72,uSw.w<.5?.35*smoothstep(.55,.25,n2):0.);diffuseColor.rgb=c*mix(.52,.78,uSw.w);`)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 wn=inverseTransformDirection(normal,viewMatrix);float fl2=K>1.5&&K<2.5?.3:1.;vec2 wq=mat2(.8,-.6,.6,.8)*vW;float d1=1.3;float a1=texture2D(uN,wq/52.).r,a2=texture2D(uN,(wq+vec2(d1,0.))/52.).r,a3=texture2D(uN,(wq+vec2(0.,d1))/52.).r;vec2 gg=vec2(a1-a2,a1-a3)*6.5;gg=mat2(.8,.6,-.6,.8)*gg;wn.xz+=gg*fl2*mix(.55,1.,nr)*min(1.,s/9.);normal=normalize((viewMatrix*vec4(normalize(wn),0.)).xyz);}')
   .replace('#include <emissivemap_fragment>','{float lc=texture2D(uN,vW/33.+uT*.004).r*.6+texture2D(uN,vW/11.-uT*.003).g*.4;totalEmissiveRadiance+=mix(vec3(.25,.02,.0),vec3(2.3,.5,.04),smoothstep(.42,.60,lc))*smoothstep(.12,.55,gLv+(lc-.5)*.5);}')};
 land=new THREE.Mesh(g,m);land.frustumCulled=false;land.receiveShadow=true;land.castShadow=false;landD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});landD.customProgramCacheKey=()=>'landd';landD.onBeforeCompile=s=>{Object.assign(s.uniforms,UU,LU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH).replace('#include <begin_vertex>','vec2 w0=wpos();vec3 transformed=vec3(w0.x,hgt(w0),w0.y);')};land.customDepthMaterial=landD;land.renderOrder=-1;sc.add(land)}
function landTheme(){const T=MAP.th,S=(k,v)=>LU[k].value.copy(col3(v||[128,128,128]));S('uLow',T.low);S('uHigh',T.high);S('uSand',T.sand);S('uWet',T.wet);S('uTree',T.tree);S('uTreeH',T.treeHi);S('uRock',T.rock);S('uPeak',T.peak);S('uIce',T.ice||[214,230,240]);LU.uLP.value.set(T.rs,T.re,T.peak?T.pe:0,0);LU.uLF.value.set(T.tree?1:0,T===THEMES.desert?1:0,0,0);land.visible=IS.length>0}
// height of the ground for things that stand on it
const hgt3=(x,y)=>{const L=landK(x,y),r=gS(SG,x,y),e=gS(EG,x,y)*(L&&L.pt?.22:1),t=cl3(r/26,0,1),s=t*t*(3-2*t);if(L&&L.k===2)return sst(-6,5,r)*3.6-.6+(r>4?(vn(x/31,y/31)-.5)*1.6:0);const u=(x*.8+y*.6)/96,v=(y*.8-x*.6)/96,f=(a,b)=>1-Math.abs(2*vn(a,b)-1),R=f(u+7,v+7)*.62+f(u*2.3+31,v*2.3+31)*.28+f(u*5.1+3,v*5.1+3)*.10,am=L?L.pt?.3:Math.min(1,L.r/160):1;return e*HMT*(.35+.65*s)+(r>-17?.5:-1.2)+sst(14,210,r)*Math.min(1,e*1.5)*(R*R-.3)*52*sst(0,.16,am-.28)};
// ---------- light follows the time of day and the weather ----------
let envK=null;
function envLight(){const E=ENV,K=[E.cr/255,E.cg/255,E.cb/255].map(v=>Math.pow(v,1.7)),l=E.l,d=[K[0],K[1],K[2]];UU.uGr.value.setRGB(...d);if(envK&&Math.abs(envK[0]-K[0])+Math.abs(envK[1]-K[1])+Math.abs(envK[2]-K[2])+Math.abs(envK[3]-E.r)<.03)return;envK=[...K,E.r];
 const S=(u,a,k=1)=>UU[u].value.setRGB(a[0]*K[0]*k,a[1]*K[1]*k,a[2]*K[2]*k),wet=Math.max(E.r,E.f*.8);const g=lerp(1,.8,wet);S('uHor',DAY3.hor,g);S('uZen',DAY3.zen.map((v,i)=>lerp(v,DAY3.hor[i]*.62,wet*.8)),g);S('uCl',DAY3.cl,g);S('uSC',DAY3.sc,lerp(1,.35,wet));
 sunL.color.setRGB(lerp(1,.93,0)*K[0],.95*K[1],.86*K[2]);sunL.intensity=5.2*lerp(1,.42,wet);UU.uRain.value=E.r;UU.uNight.value=cl3((l-.2)*1.4,0,1);rd.toneMappingExposure=1.12;
 const o=envRT;envRT=pmg.fromScene(envS,.02,1,200);sc.environment=envRT.texture;sc.environmentIntensity=lerp(1.05,1.25,wet)*lerp(1,1.9,l);if(o)o.dispose()}
// ---------- ships ----------
const SM3=new Map(),CAPI=8,ST3=new WeakMap(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Vector3(),s4=new THREE.Vector3(),qx=new THREE.Quaternion(),qz=new THREE.Quaternion(),AX=V3_(1,0,0),AY=V3_(0,1,0),AZ=V3_(0,0,1);
function scaleOf(S,key){const[L,B]=DIM[key]||[S.L*2.2,S.Wd*1.1],k=S.L/L,z=cl3(S.Wd*.94/(B*k),1,{dd:1.34,ca:1.27,bb:1.2,ss:1.3,cv:1.2}[S.c]||1.2);return[k,k*z*(S.c==='cv'?1.1:1.04),k*z]}
const shipE=key=>{let e=SM3.get(key);if(!e){e={key,S:SHIPS[key],g:[null,null,null],m:[null,null,null,null],n:[0,0,0,0],sp:null,use:0,k:scaleOf(SHIPS[key],key)};SM3.set(key,e)}return e};
let budget=0;
function shipG(e,Q){if(e.g[Q])return Q;const t=performance.now();if(budget<=0&&(Q>0||e.g[0]||e.g[1]))return e.g[1]&&Q>1?1:e.g[0]?0:e.g[1]?1:e.g[2]?2:shipG2(e,0);shipG2(e,Q);budget-=performance.now()-t;return Q}
// main turrets of a model: place, and how far the muzzles reach (metres)
function muzz(g){const R=g.piv.map((p,i)=>p[2]===1||p[2]===2?[p[0],p[1],0,i+1]:null),B={};for(const r of R)if(r)B[r[3]]=r;for(let i=0;i<g.nv;i++){const r=B[g.K[i*2+1]];if(r){const d=Math.hypot(g.P[i*3]-r[0],g.P[i*3+1]-r[1]);if(d>r[2])r[2]=d}}return R.filter(r=>r&&r[2]>1)}
function shipG2(e,Q){const g=buildShip(e.key,Q);if(g.spots){e.sp=g.spots;e.fd=g.fd}if(g.pad)e.pad=g.pad;if(!e.mz||Q&&!e.mq){e.mq=Q;const T=(e.S.tur||[]).map(t=>t[0]).sort((a,b)=>b-a),R=muzz(g).sort((a,b)=>b[2]-a[2]);e.mz=(R.length>=T.length?R.slice(0,T.length):R).sort((a,b)=>b[0]-a[0]);e.mt=T}if(Q>2||!e.wlf)e.wlf=g.wlf;e.g[Q]=geoOf(g);e.tri=e.tri||[];e.tri[Q]=g.ni/3|0;return Q}
function instM(e,Q,gh){const i=gh?3:Q;let m=e.m[i];if(m&&(gh?m.userData.Q===Q:true)&&m.userData.cap>e.n[i])return m;const cap=m?Math.max(CAPI,m.userData.cap*(m.userData.cap>e.n[i]?1:2)):CAPI,g=e.g[Q].clone();const A=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);A.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',A);const n=new THREE.InstancedMesh(g,gh?matG:matS,cap);n.instanceMatrix.setUsage(THREE.DynamicDrawUsage);n.frustumCulled=false;n.castShadow=!gh;n.receiveShadow=!gh;n.customDepthMaterial=depS;n.userData={cap,Q,A};if(gh)n.renderOrder=1;if(m){n.instanceMatrix.array.set(m.instanceMatrix.array.subarray(0,Math.min(m.instanceMatrix.array.length,cap*16)));A.array.set(m.userData.A.array.subarray(0,Math.min(m.userData.A.array.length,cap*4)));sc.remove(m);m.dispose()}sc.add(n);e.m[i]=n;return n}
const wrapA=a=>{a%=TAU3;return a>Math.PI?a-TAU3:a<-Math.PI?a+TAU3:a};
// puts one ship into the picture; returns its state for effects
function putShip(s,pxL,dt){const e=shipE(s.key||(s.C.key));e.use=frameN;const[kx,ky,kz]=e.k;let st=ST3.get(s);if(!st){st={a:s.a,r:0,d:s.sub?1:0,ph:(s.id||0)*1.7%6.28,sp:0};ST3.set(s,st)}
 const sink=s.dead?Math.min(1,s.dead/5):0,w=dt>0?cl3(wrapA(s.a-st.a)/dt,-.4,.4):0;st.a=s.a;st.r+=(w-st.r)*Math.min(1,dt*1.2);st.d+=((s.sub?1:0)-st.d)*Math.min(1,dt*1.6);if(s.sub&&st.d>.985)st.d=1;if(!s.sub&&st.d<.015)st.d=0;
 const big=s.C.L/90,sw=(1+ENV.r*1.6)/Math.max(.6,big),t=G.t,roll=Math.sin(t*.55+st.ph)*.014*sw-st.r*.28*(s.C.c==='dd'?1.3:.8),pitch=Math.sin(t*.47+st.ph*1.7)*.0055*sw,gh=st.d>.45&&s.C.c==='ss'&&!s.dead;
 const Q=QL[B3.q],want=pxL>620*Q.a2?2:pxL>150*Q.a1?1:0,q=shipG(e,want),i=gh?3:q,M=instM(e,q,gh),n=e.n[i]++;
 const sd=(s.id|0)%2?1:-1;q4.setFromAxisAngle(AY,-s.a-sink*.25);qx.setFromAxisAngle(AX,roll+sd*sink*sink*.95);qz.setFromAxisAngle(AZ,pitch-sink*sink*.16*sd);q4.multiply(qz).multiply(qx);
 const y=Math.sin(t*.6+st.ph)*.12*sw-sink*sink*DIM[e.key][1]*ky*(s.C.c==='ss'?.9:1.15)+(gh?DIM[e.key][1]*ky*.72:-st.d*2);e4.set(s.x,y,s.y);s4.set(kx,ky,kz);m4.compose(e4,q4,s4);M.setMatrixAt(n,m4);const A=M.userData.A.array;A[n*4]=s.dead?0:wrapA((s.ta==null?s.a:s.ta)-s.a);A[n*4+1]=s.side===1||s.side===undefined?1:0;A[n*4+2]=s.dead?sink:cl3((.45-s.hp/s.max)*.7,0,.35);A[n*4+3]=gh?.62:1;
 e.sm=m4;return e}
// ---------- aircraft, missiles, torpedoes: one small mesh each ----------
const PL3=new Map();
const PNK={'日本':'pgreen','美国':'pnavy','德国':'pgrn2'},planeKey=(type,nat,jet)=>type==='hl'?(nat==='苏联'||nat==='俄罗斯'||nat==='中国'?'hl2':'hl'):jet?'jet':(type==='tb'||type==='db'?'b':'f')+(PNK[nat]||'pgrn2');
function helo3(g,Q){const c='helo',n=nq(Q,10,7,5);g.k=SF.paint;const P=[[-3.2,.35,.9],[-1.2,.95,.35],[1.4,1.1,.1],[3,.8,-.05],[3.7,.2,-.1]];g.col(c);for(let i=0;i<4;i++)g.tube([P[i][0],0,P[i][2]],[P[i+1][0],0,P[i+1][2]],P[i][1],P[i+1][1],n,i===3);g.tube([-3.2,0,.9],[-8.2,0,1.3],.34,.16,6);g.box(.9,.12,2.1,-8.3,0,.7,{bt:1});g.box(1,3,.1,-7.6,0,1.1,{bt:1});g.col('glass').box(1.2,1.5,.7,2.3,0,.15,{bv:.15});g.col('dark').cyl(.28,.22,.9,6,.4,0,1);}
function rotor3(g){g.k=SF.plain;g.col('dark');for(let i=0;i<4;i++)g.at(.4,0,1.95,i*HPI+.3,()=>g.box(7.2,.38,.05,3.6,0,0,{bt:1}));g.at(-8.4,.35,1.9,0,()=>{g.box(1.9,.05,.22,0,0,-.1);g.box(.22,.05,1.9,0,0,-.95)})}
function planeG(k,Q=1){const g=new Geo(palOf({nat:'美国',era:k[0]==='j'||k[0]==='h'?'cw':0},{dk:'steel'}));if(k==='hl'||k==='hl2'){helo3(g,Q);g.turret(.4,0,5,0,()=>g.at(-.4,0,0,0,()=>rotor3(g)))}else if(k==='jet')planeM(g,Q,'jet','美国');else planeM(g,Q,k[0]==='b'?'tb':'ft',{pgreen:'日本',pnavy:'美国',pgrn2:'德国'}[k.slice(1)]);if(k==='hl2')for(let i=0;i<g.nv;i++);return geoOf(g)}
function missG(){const g=new Geo({body:[225,229,232],dark:[38,42,46],red:[190,60,40],bore:[10,10,10]});g.k=SF.paint;g.col('body').tube([-4.2,0,0],[3.3,0,0],.5,.5,8,0);g.tube([3.3,0,0],[4.7,0,0],.5,.12,8);g.col('red').tube([2.5,0,0],[2.8,0,0],.52,.52,8,0);g.col('dark').tube([-4.25,0,0],[-4.9,0,0],.42,.34,8);g.col('body');for(let i=0;i<4;i++)g.at(0,0,0,0,()=>{const a=i*HPI+HPI/2,c=Math.cos(a),s=Math.sin(a),W=(x0,x1,r)=>{g.q([x0,c*.4,s*.4],[x0-1,c*r,s*r],[x0-1.6,c*r,s*r],[x1,c*.4,s*.4]);g.q([x1,c*.4,s*.4],[x0-1.6,c*r,s*r],[x0-1,c*r,s*r],[x0,c*.4,s*.4])};W(.9,-1.6,2.1);W(-2.8,-4.1,1.5)});return geoOf(g)}
function torpG(){const g=new Geo({body:[92,104,112],head:[196,150,60],dark:[40,44,48],brass:[190,140,66]});g.k=SF.paint;g.col('body').tube([-3.4,0,0],[2.2,0,0],.55,.55,8,0);g.tube([-5.2,0,0],[-3.4,0,0],.15,.55,8,0);g.col('head').tube([2.2,0,0],[3.2,0,0],.55,.53,8,0);g.tube([3.2,0,0],[3.9,0,0],.53,.2,8);g.col('dark').box(1.1,2.1,.08,-4.3,0,0,{bt:1});g.box(1.1,.08,2.1,-4.3,0,-1);g.col('brass').cyl(.7,.7,.1,8,0,0,0);return geoOf(g)}
const meshI=new Map();function instS(k,mk,cap,mat=matS,sh=1){let m=meshI.get(k);if(!m){const g=mk(),A=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);A.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',A);m=new THREE.InstancedMesh(g,mat,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=!!sh;m.receiveShadow=false;m.customDepthMaterial=depS;m.userData={cap,A,n:0};sc.add(m);meshI.set(k,m)}return m}
function putI(m,x,y,z,a,pitch,roll,sx,own=1,dim=0){const u=m.userData;if(u.n>=u.cap)return;q4.setFromAxisAngle(AY,-a);if(pitch){qz.setFromAxisAngle(AZ,pitch);q4.multiply(qz)}if(roll){qx.setFromAxisAngle(AX,roll);q4.multiply(qx)}e4.set(x,y,z);s4.set(sx,sx,sx);m4.compose(e4,q4,s4);m.setMatrixAt(u.n,m4);const A=u.A.array,i=u.n*4;A[i]=0;A[i+1]=own;A[i+2]=dim;A[i+3]=1;u.n++}
