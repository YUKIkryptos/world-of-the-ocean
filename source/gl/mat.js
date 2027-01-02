// ---------- textures, sky and paint shared by the battle and the dock ----------
const noise3=(()=>{let c=null;return()=>{if(c)return c;const n=256,px=new Uint8Array(n*n*4),layer=(seed,base,oct)=>{const o=new Float32Array(n*n);let amp=1,sum=0;for(let k=0;k<oct;k++){const c=base<<k,r=rng3(seed+k),g=new Float32Array(c*c).map(()=>r());sum+=amp;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*c,v=y/n*c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),G=(p,q)=>g[(q%c)*c+p%c];o[y*n+x]+=amp*((G(i,j)*(1-s)+G(i+1,j)*s)*(1-t)+(G(i,j+1)*(1-s)+G(i+1,j+1)*s)*t)}amp*=.5}return o.map(v=>v/sum)};
  const A=layer(3,4,6),B=layer(91,8,5),C=layer(57,32,3);for(let i=0;i<n*n;i++){px[i*4]=A[i]*255;px[i*4+1]=B[i]*255;px[i*4+2]=C[i]*255;px[i*4+3]=255}return c=px}})();
// a patch of open sea: many small waves that mostly run with the wind, repeating without a seam
const waves3=()=>{const n=256,r=rng3(12),W=[];for(let i=0;i<110;i++){const k=1.4*Math.pow(30,Math.pow((i+r())/110,.92)),a=.5+(r()+r()+r()-1.5)*1.5,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k);if(kx||ky)W.push([kx,ky,r()*6.283,1/Math.pow(Math.hypot(kx,ky),1.42)])}
 const H=new Float32Array(n*n),sn=new Float32Array(1024).map((_,i)=>Math.sin(i/1024*TAU3));for(const[a,b,p,m]of W){const q0=Math.round(p*162.97);for(let y=0;y<n;y++){let q=q0+b*y*4,o=y*n;for(let x=0;x<n;x++,q+=a*4)H[o+x]+=sn[q&1023]*m}}
 // sharpen the crests, then slopes from neighbours
 let mn=1e9,mx=-1e9;for(let i=0;i<n*n;i++){if(H[i]<mn)mn=H[i];if(H[i]>mx)mx=H[i]}for(let i=0;i<n*n;i++){const t=(H[i]-mn)/(mx-mn);H[i]=Math.pow(t,1.35)}
 const px=new Uint8Array(n*n*4),K=7;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(H[y*n+(x+1&255)]-H[y*n+(x-1&255)])*K,dy=(H[(y+1&255)*n+x]-H[(y-1&255)*n+x])*K,l=Math.hypot(dx,dy,1);px[i*4]=(-dx/l*.5+.5)*255;px[i*4+1]=(-dy/l*.5+.5)*255;px[i*4+2]=H[i]*255;px[i*4+3]=255}return px};
function tex3(rd,n,px){const t=new THREE.DataTexture(px,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,rd.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
const SKY3=`uniform sampler2D uN;uniform vec3 uSun,uHor,uZen,uCl,uSC;uniform float uT;
vec3 sky(vec3 d,float disc){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.52));float s=max(dot(d,uSun),0.);c+=uSC*(pow(s,6.)*.16+pow(s,60.)*.25+smoothstep(.99955,.9998,s)*disc);
 vec2 p=d.xz/(d.y+.16);float n=texture2D(uN,p*.055+uT*.0006).r*.6+texture2D(uN,p*.17+uT*.0011).g*.4;float k=smoothstep(.50,.68,n)*smoothstep(.0,.16,d.y);return mix(c,uCl*(.72+.5*n)+uSC*pow(s,5.)*.35,k*.62);}`;
const TM3=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
// turning parts: aP = pivot x, pivot z, mode; iA = aim relative to the ship, side (1 own, 0 enemy, 2 neutral), damage/fade, seed
const VTURN=`attribute vec3 aP;attribute vec2 aK;
#ifdef USE_INSTANCING
attribute vec4 iA;
#else
uniform vec4 iA;
#endif
uniform float uSpin;
mat2 turnM(){float m=floor(aP.z+.5);if(m<.5)return mat2(1.,0.,0.,1.);float b=iA.x,ab=abs(b),sg=b<0.?-1.:1.,a=0.,r=0.;const float P=3.14159265;
 if(m<1.5){a=mix(0.,b,1.-smoothstep(2.0,2.6,ab));}else if(m<2.5){a=sg*mix(P,ab,smoothstep(.55,1.15,ab));r=P;}else if(m<4.5){float sd=m<3.5?-1.:1.;r=aP.x>=0.?sd*.35:P-sd*.35;float s=sin(b)*sd;float w=smoothstep(-.3,-.05,s);float bb=b*sd<-P*.5+.0?b+sd*6.2831853:b;a=mix(r,bb,w);}else{a=uSpin;}
 a-=r;float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`;
function shipMat(u,o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.14,alphaToCoverage:o.a2c!==false});
 m.customProgramCacheKey=()=>'ship'+(o.lo?1:0)+(o.ghost?2:0);if(o.ghost){m.transparent=true;m.alphaToCoverage=false;m.depthWrite=true}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VTURN+'varying vec3 vO;varying vec3 vNo;varying vec2 vUv3;flat varying float vK;varying vec4 vI;mat2 gT;')
   .replace('#include <color_vertex>','vColor=color;vColor.rgb=pow(color.rgb,vec3(2.2));vO=position;vNo=normal;vUv3=uv;vK=aK.x;vI=iA;')
   .replace('#include <beginnormal_vertex>','gT=turnM();vec3 objectNormal=normal;objectNormal.xz=gT*objectNormal.xz;')
   .replace('#include <begin_vertex>','vec3 transformed=position;if(aP.z>.5){transformed.xz=aP.xy+gT*(position.xz-aP.xy);}');
  if(!/attribute vec2 uv/.test(s.vertexShader)){/* uv is declared by the library itself */}
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;varying vec3 vNo;varying vec2 vUv3;flat varying float vK;varying vec4 vI;uniform sampler2D uN;uniform float uNight;float gR=0.;float gE=0.;
float ln(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.2,d))*clamp(1.-f*3.,0.,1.);}
float bar(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return clamp((w-d)/max(f,1e-4)+.5,0.,1.);}`)
  .replace('#include <color_fragment>',`float AO=.10+.90*pow(clamp(vColor.a,0.,1.),.88);diffuseColor.rgb=vColor.rgb;float lum=dot(vColor.rgb,vec3(.3,.6,.1));vec3 an=abs(normalize(vNo));vec2 w=vUv3;float K=floor(vK+.5);
 if(K>3.5&&K<4.5){float a=max(max(bar(w.x/1.7,.022),step(.93,w.y)),max(1.-smoothstep(.03,.05,abs(w.y-.62)),1.-smoothstep(.03,.05,abs(w.y-.32))));float f=fwidth(w.x);float cov=mix(a,.17,smoothstep(.15,.6,f));if(f>1.6)discard;diffuseColor.a=cov;if(cov<.06)discard;}
 else if(K>4.5&&K<5.5){float fy=fract(w.y),e=fwidth(w.y)+fwidth(w.x);float a=max(max(step(w.x,.13),step(.87,w.x)),max(1.-smoothstep(.07,.10+e,abs(fy-w.x)),1.-smoothstep(.07,.10+e,abs(1.-fy-w.x))));a=max(a,step(fy,.1));diffuseColor.a=mix(a,.5,smoothstep(.2,.9,e));if(diffuseColor.a<.1)discard;}
 else if(K>11.5&&K<12.5){float e=fwidth(w.x)+fwidth(w.y);float a=max(bar(w.x/.42,.13),bar(w.y/.42,.13));diffuseColor.a=mix(a,.5,smoothstep(.15,.5,e));if(diffuseColor.a<.1)discard;}
 else diffuseColor.a=1.;
 if(K>.5&&K<1.5){float pz=vO.z/.34,id=floor(pz),h1=fract(sin(id*12.9898)*43758.5453),px=vO.x/7.+h1*3.,bi=floor(px),h2=fract(sin(id*78.233+bi*37.719)*43758.5453);float fine=clamp(1.-fwidth(pz)*1.1,0.,1.);float sh=.78+.26*mix(.5,h2,fine)+.14*(texture2D(uN,vec2(vO.x*.30,vO.z*2.3)).b-.5)*fine;
  float big=texture2D(uN,vO.xz*.021).r,dirt=texture2D(uN,vO.xz*vec2(.05,.12)).g;diffuseColor.rgb*=sh*(.80+.42*big);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.74,.76),.6*smoothstep(.45,.75,dirt));diffuseColor.rgb*=1.-.5*ln(pz,.07)-.4*ln(px,.008);gR=.2;}
 else if(K>10.5&&K<11.5){float big=texture2D(uN,vO.xz*.011).r,sm=texture2D(uN,vO.xz*.19).b,st=texture2D(uN,vO.xz*vec2(.004,.05)+.3).g;diffuseColor.rgb*=(.78+.44*big)*(.9+.2*sm);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.66,smoothstep(.5,.72,st)*.7);diffuseColor.rgb*=1.-.22*ln(vO.x/15.,.004)-.22*ln(vO.z/7.5,.008);gR=.28;}
 else if(K<9.5||K>12.5){bool plainK=K>2.5&&K<3.5;float vert=smoothstep(.75,.35,an.y);vec2 uv2=an.x>an.z?vO.zy:vO.xy;float big=texture2D(uN,vO.xz*.045+vO.y*.03).r,sm=texture2D(uN,uv2*.33+vO.y*.07).b,st=texture2D(uN,vec2(uv2.x*.17,uv2.y*.012+.37)).g,gr=texture2D(uN,vO.xz*.16+vO.y*.11).g;float keep=plainK?0.:smoothstep(.018,.05,lum);
  diffuseColor.rgb*=mix(1.,.82+.36*big,keep)*mix(1.,.94+.12*sm,keep);diffuseColor.rgb*=1.-.14*keep*vert*smoothstep(.48,.80,st);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.0,.84)*.86,keep*vert*smoothstep(.64,.82,texture2D(uN,vec2(uv2.x*.13+.5,uv2.y*.011)).b)*.5);diffuseColor.rgb*=mix(1.,.86+.28*gr,keep*(1.-vert));gR=(big-.5)*.3+(gr-.5)*.2;
  if(K>1.5&&K<2.5){diffuseColor.rgb*=1.-.2*ln(vO.x/3.4,.008)-.2*ln(vO.z/2.1,.012);gR+=.14;}
  if(K>5.5&&K<6.5&&vert>.5){float f=fwidth(w.x);float fl=w.y/2.65,fy=fract(fl)*2.65,c=floor(w.x/2.1)+floor(fl)*7.;float h=fract(sin(c*91.7)*4375.5);vec2 q=vec2(fract(w.x/2.1)*2.1-1.05,fy-1.55);float near=clamp(1.3-f*5.,0.,1.);
   float port=(1.-smoothstep(.17,.17+f*1.5,length(q)))*step(.36,h)*near;float door=step(.9,h)*(1.-smoothstep(.34,.34+f,abs(q.x)))*(1.-smoothstep(.85,.85+f,abs(fy-.98)))*near;port*=step(h,.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.018,.024),port*.92);diffuseColor.rgb*=1.-.3*door*smoothstep(.20,.34,abs(q.x))-.22*door;diffuseColor.rgb*=1.-.2*(1.-smoothstep(.05,.05+f,abs(fy-2.6)))*near;gE=max(gE,port*step(.6,h));gR-=port*.4;}
  if(K>6.5&&K<7.5){float f=fwidth(w.x);float mu=max(bar(w.x/.95,.09),max(step(w.y,.1),step(.9,w.y)));diffuseColor.rgb=mix(vec3(.012,.02,.028),vec3(.16,.18,.19),mu*clamp(1.2-f,.25,1.));gR=-.42*(1.-mu);gE=max(gE,(1.-mu)*.8);}
  if(K>7.5&&K<8.5){vec2 q=abs(fract(w)-.5);float e=fwidth(w.x)+fwidth(w.y);float l=smoothstep(.43-e,.46,max(q.x,q.y));diffuseColor.rgb*=mix(1.15-.75*l,.8,clamp(e*1.2,0.,1.));}
  if(K>13.5){float a=clamp(1.-lum*9.,0.,1.);diffuseColor.rgb*=1.-(.16+.24*a)*ln(vO.x/2.4,.012)-(.12+.22*a)*ln(atan(vO.y+4.,abs(vO.z))*5.,.02);diffuseColor.rgb*=.9+.2*big;gR+=.12;}
  else if(K>8.5&&K<9.5||K>12.5){float a=step(.35,vO.y),row=floor(vO.y/2.05);diffuseColor.rgb*=1.-a*(.16*ln(vO.y/2.05,.010)+.14*ln(vO.x/8.6+row*.37,.0024));float ph=fract(sin(row*17.1+floor(vO.x/8.6+row*.37)*53.7)*9871.3);diffuseColor.rgb*=1.+a*(ph-.5)*.10;
   if(K>12.5){float f=fwidth(w.x);for(int i=0;i<2;i++){float d0=w.y-(1.5+float(i)*2.6);vec2 q=vec2(fract(w.x/2.3+float(i)*.5)*2.3-1.15,d0);float p=(1.-smoothstep(.19,.19+f*1.5,length(q)))*a*clamp(1.3-f*5.,0.,1.)*step(1.2,vO.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.016,.02),p*.9);}}
   float salt=smoothstep(2.6,.2,vO.y+(big-.5)*2.4)*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.215,.215),salt*.42*smoothstep(.35,.65,st));}
  if(plainK)gR=-.5;}
 {float side=vI.y;float en=1.-smoothstep(.2,.8,side);diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.60,.56),en);diffuseColor.rgb*=1.-.75*vI.z;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+gR,.08,1.);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.72,.38)*gE*uNight;')
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=AO;reflectedLight.indirectSpecular*=AO*AO;reflectedLight.directDiffuse*=mix(.45,1.,smoothstep(0.,.55,AO));reflectedLight.directSpecular*=smoothstep(.1,.7,AO);');
  if(o.ghost)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vI.w;\n#include <opaque_fragment>')};return m}
function shipDepth(u){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.customProgramCacheKey=()=>'shipd';m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VTURN).replace('#include <begin_vertex>','vec3 transformed=position;if(aP.z>.5){transformed.xz=aP.xy+turnM()*(position.xz-aP.xy);}').replace('#include <project_vertex>','#include <project_vertex>\n if(aK.x>3.5&&aK.x<5.5||aK.x>11.5&&aK.x<12.5)gl_Position=vec4(2.,2.,2.,1.);')};return m}
// finished mesh data as a geometry on the graphics card
function geoOf(g){const n=g.nv,G=new THREE.BufferGeometry(),N=new Int8Array(n*4),V=new Float32Array(n*3),P=g.P.slice(0,n*3);for(let i=0;i<n;i++){for(let j=0;j<3;j++)N[i*4+j]=Math.round(g.N[i*3+j]*127);const t=g.K[i*2+1];if(t){const p=g.piv[t-1];V[i*3]=p[0];V[i*3+1]=-p[1];V[i*3+2]=p[2]}}
 G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,4,true));G.setAttribute('color',new THREE.BufferAttribute(g.C.slice(0,n*4),4,true));G.setAttribute('uv',new THREE.BufferAttribute(g.U.slice(0,n*2),2));const K=new Uint8Array(n*2);for(let i=0;i<n;i++)K[i*2]=g.K[i*2];G.setAttribute('aK',new THREE.BufferAttribute(K,2));G.setAttribute('aP',new THREE.BufferAttribute(V,3));G.setIndex(new THREE.BufferAttribute(n>65535?g.I.slice(0,g.ni):new Uint16Array(g.I.subarray(0,g.ni)),1));return G}
