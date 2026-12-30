// fx.js — how the picture is made: real (PBR) surfaces, soft shading in corners (SSAO), bloom, film colours, moon beams.
// The game draws once into a floating-point picture; everything after that is a few cheap full-screen passes.

// Bump pictures keep x and y in red and green; z is worked out, so blue is free to carry ROUGHNESS.
THREE.ShaderChunk.normal_fragment_maps=THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;','vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0; mapN.z = sqrt( max( 1.0 - dot( mapN.xy, mapN.xy ), 0.04 ) );');

// ---------- surfaces: [roughness, metalness, dust on top] ----------
const PBR={ceil:[1,0],facade:[.95,0],aspt:[.32,0],asplas:[.9,0],jung:[.62,.45],tiles:[.56,0],stone:[.78,0],white:[.34,0],wood:[.7,0,1],darkwood:[.78,0,1],plank:[.8,0,0],cloth:[1,0],quilt:[1,0],sheet:[1,0],hosTop:[.9,0],hosLow:[.46,0],terrazzo:[.36,0],concrete:[.9,0],brick:[.95,0],mud:[.72,0],grass:[1,0],road:[.7,0],pale:[.55,0],burnt:[.8,0],steel:[.4,.55,1],green:[.52,.2,1],brass:[.36,.6,1],iron:[.52,.45,1],balua:[.95,0,1],ret:[.95,0,1],nakkashi:[.92,0,1],sangmarmar:[.62,0,1],ghatst:[.55,0],kaishila:[.76,0],yantra:[.74,0],mosaic:[.5,0],oilgreen:[.74,0],istil:[.27,.9],kaai:[.86,0],seelan:[.95,0],raakh:[1,0],makhmal:[1,0]};
// how strong the fine grain is, and how far it is drawn out along the wood
const GRAIN={aspt:[.12,1],asplas:[.35,1],jung:[.4,1],wood:[.4,.1],darkwood:[.4,.1],plank:[.45,.12],tiles:[.22,1],white:[.12,1],terrazzo:[.15,1],stone:[.5,1],cloth:[.3,1],quilt:[.3,1],sheet:[.25,1],steel:[.2,1],brass:[.2,1],green:[.25,1],iron:[.45,1],hosLow:[.3,1],hosTop:[.4,1],pale:[.3,1],balua:[.6,1],ret:[.6,1],nakkashi:[.35,1],sangmarmar:[.2,1],ghatst:[.35,1],kaishila:[.28,1],yantra:[.22,1],mosaic:[.12,1],oilgreen:[.25,1],istil:[.05,.08],kaai:[.4,1],makhmal:[.3,1]};
// extra habits of a surface: wy = wet below this height and dry above it (river steps); saans = cloth that breathes
const HABIT=(s,o,ph)=>{if(o.wy){s.uniforms.wy=WY(o.wy);s.vertexShader='varying float vWy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWy=(modelMatrix*vec4(position,1.)).y;');s.fragmentShader='varying float vWy;uniform vec2 wy;\n'+s.fragmentShader;
    if(ph)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat wk=1.-smoothstep(wy.x,wy.y,vWy+sin(vUv.x*7.)*.05);diffuseColor.rgb*=mix(vec3(1.3,1.18,1.),vec3(.5,.56,.6),wk);').replace('#include <specularmap_fragment>','float specularStrength=.15+3.4*wk;')}
  if(o.saans){s.uniforms.sT=SAANS.t;s.uniforms.sA=SAANS.a;s.vertexShader='uniform float sT,sA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float sp=modelMatrix[3].x*3.1+modelMatrix[3].z*1.7,sb=sin(sT*(1.5+.3*sin(sp))+sp),ce=exp(-pow((position.z+.33)*3.,2.))*step(.02,position.y),ed=smoothstep(.02,-.24,position.y);
    transformed.y+=sA*(ce*.017*sb+.0045*sin(position.z*12.+sT*1.3+sp)*sin(position.x*15.-sT*.9));transformed.x+=sA*ed*.016*sin(position.z*8.+sT*1.7+sp);transformed.z+=sA*ed*.009*sin(position.x*13.-sT*1.2+sp);`)}};
const pbrPatch=(s,k,o={})=>{s.uniforms.dtm={value:Tex.detail()};s.uniforms.dts={value:new THREE.Vector2(...(GRAIN[k]||[.6,1]))};s.fragmentShader='uniform sampler2D dtm;uniform vec2 dts;\n'+s.fragmentShader
  // the same picture read again at a much larger size breaks up the tiling: old walls are never even
  .replace('#include <map_fragment>','#include <map_fragment>\n vec4 nt=texture2D(normalMap,vUv);float big=texture2D(map,vUv*.137+.31).g/(texture2D(map,vUv,9.).g+.02);diffuseColor.rgb*=clamp(.42+.6*big,.72,1.28);vec3 dq=texture2D(dtm,vUv*vec2(7.3,7.3*dts.y)).xyz;diffuseColor.rgb*=1.+(dq.z-.5)*.9*min(1.,dts.x*1.7);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*(WETB+(1.24-WETB)*nt.b),.1,1.);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-smoothstep(.62,.9,nt.b));')
  .replace('#include <normal_fragment_maps>','#ifdef DUST\n float du=smoothstep(.55,.95,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz))*(.2+.28*min(big,1.6));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.115,.095),du);roughnessFactor=mix(roughnessFactor,1.,du);\n#endif\n'+THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy = mapN.xy*normalScale+(dq.xy*2.-1.)*vec2(1.,mix(.2,1.,step(.5,dts.y)))*dts.x;'));
  if(o.gl){ // rain has been falling on it: everything damp, water standing in the hollows, rings where drops land
    s.uniforms.sT=SAANS.t;s.fragmentShader='uniform float sT;\nvec2 rp(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;float h=fract(sin(dot(c,vec2(12.9,78.2)))*437.5),k=fract(t*.9+h),d=length(f);return f/max(d,.02)*sin((d-k*.5)*55.)*smoothstep(.07,0.,abs(d-k*.5))*(1.-k);}\n'+s.fragmentShader
      .replace('float roughnessFactor=','float pd=smoothstep(.56,.7,.5+.27*sin(vUv.x*1.9+1.9*sin(vUv.y*1.13))*sin(vUv.y*2.3+1.6*sin(vUv.x*.87))+.12*sin(vUv.x*4.7+vUv.y*3.1)+(.5-nt.b)*.1+(big-1.)*.1);diffuseColor.rgb*=mix(.74,.4,pd);float roughnessFactor=').replace('float metalnessFactor=','roughnessFactor=mix(min(roughnessFactor,.5),.1,pd);float metalnessFactor=')
      .replace('mapN.xy = mapN.xy*normalScale+(dq.xy*2.-1.)*vec2(1.,mix(.2,1.,step(.5,dts.y)))*dts.x;','mapN.xy = (mapN.xy*normalScale+(dq.xy*2.-1.)*dts.x)*(1.-.94*pd)+pd*.3*(rp(vUv*7.,sT)+rp(vUv*4.6+.4,sT*.8+.3));')}
  if(o.wy)s.fragmentShader=s.fragmentShader.replace('float roughnessFactor=','float wk=1.-smoothstep(wy.x,wy.y,vWy+(dq.z-.5)*.5+(nt.b-.5)*.24);diffuseColor.rgb*=mix(vec3(1.34,1.2,1.),vec3(.46,.53,.58),wk);float roughnessFactor=').replace('float metalnessFactor=','roughnessFactor=mix(max(roughnessFactor,.84),min(roughnessFactor,.2),wk);float metalnessFactor=');if(o.wy)s.fragmentShader=s.fragmentShader.replace('mapN.xy = mapN.xy*normalScale+(dq.xy*2.-1.)','mapN.xy = mapN.xy*normalScale*(1.-.78*wk)+(1.-.94*wk)*(dq.xy*2.-1.)');HABIT(s,o)};
// One surface = a rich material and, for weak phones, a light twin that shares the same pictures.
function surf(k,t,o){const p=PBR[k]||[.95,0],m=new THREE.MeshStandardMaterial({map:t.map,normalMap:t.nm,color:o.c??0xffffff,side:o.two?THREE.DoubleSide:THREE.FrontSide,vertexColors:!!o.vc,roughness:o.r||clamp(p[0]*(o.sh?1.12-o.sh/160:1),.12,1),metalness:p[1]});
  m.defines={...m.defines,WETB:/^(balua|ret|nakkashi|sangmarmar|ghatst|kaishila|yantra|mosaic|oilgreen|seelan|raakh|kaai)$/.test(k)?'0.12':'0.62'};if(p[2])m.defines.DUST=1;{const n=(o.b??1)*1.4;m.normalScale.set(n,n)}m.onBeforeCompile=s=>pbrPatch(s,k,o);{const id='pbr'+(o.gl?'g':'')+(o.wy?'w':'')+(o.saans?'s':'');m.customProgramCacheKey=()=>id}if(k==='istil')m.envMapIntensity=3.4;if(o.r)m.envMapIntensity=1.35;if(o.gl)m.envMapIntensity=1.9;
  m.userData.twin=()=>{const l=new THREE.MeshPhongMaterial({map:t.map,normalMap:t.nm,shininess:o.gl?46:o.sh??8,specular:o.gl?0x4a5258:o.sp??(['cloth','quilt','sheet','mud','grass','brick'].includes(k)?0:0x1a1a1a),color:o.c??0xffffff,side:m.side,vertexColors:!!o.vc});l.normalScale.set(o.b??1,o.b??1);l.userData.rich=m;if(o.wy||o.saans){l.onBeforeCompile=s=>HABIT(s,o,1);l.customProgramCacheKey=()=>'ph'+(o.wy?'w':'')+(o.saans?'s':'')}return l};return m}
const Twins=new Map();
function useLite(root,on){root.traverse(o=>{const m=o.material;if(!m||!m.userData)return;if(on&&m.userData.twin){let l=Twins.get(m);if(!l)Twins.set(m,l=m.userData.twin());o.material=l}else if(!on&&m.userData.rich)o.material=m.userData.rich})}

// ---------- the passes ----------
const FX=(()=>{
  let R,main,ao,ao2,vo,b=[],w=0,h=0,ok=false,level=0;const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const tri=new THREE.Mesh(g);tri.frustumCulled=false;sc.add(tri);
  const mk=(u,f,o={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,toneMapped:false,...o});
  const U=v=>({value:v});
  // SSAO at half size: eight looks around each point; how much solid stuff leans over it. Alpha of the answer = distance, for clean edges later.
  const AO=mk({d:U(null),p:U(new THREE.Vector4()),nf:U(new THREE.Vector2()),px:U(new THREE.Vector2())},`uniform sampler2D d;uniform vec4 p;uniform vec2 nf,px;
    float lin(vec2 u){float z=texture2D(d,u).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
    vec3 pos(vec2 u){float z=lin(u);return vec3((u*2.-1.)*p.xy*z,-z);}
    void main(){vec3 c=pos(v);float z=-c.z;if(z>16.){gl_FragColor=vec4(1.,z,0.,1.);return;}
      vec3 r=pos(v+vec2(px.x,0.))-c,l=c-pos(v-vec2(px.x,0.)),u=pos(v+vec2(0.,px.y))-c,e=c-pos(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(e.z)?u:e));
      vec2 q=mod(gl_FragCoord.xy,4.);float a=fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))*6.2832,o=0.;float rad=clamp(.42/(z*p.y),.012,.24);
      for(int i=0;i<8;i++){float f=(float(i)+.5)/8.;float t=a+float(i)*2.4;vec2 s=v+vec2(cos(t)*p.y/p.x,sin(t))*rad*sqrt(f)*.5;vec3 k=pos(s)-c;float m=dot(k,k);o+=max(0.,dot(k,n)-.012*z-.008)/(m+.012)*step(m,.36);}
      gl_FragColor=vec4(clamp(1.-o*.085,0.,1.),z,0.,1.);}`);
  // the noise of the AO repeats every 4x4 dots, so averaging 4x4 of them (never across an edge) removes it completely
  const BL=mk({t:U(null),px:U(new THREE.Vector2())},`uniform sampler2D t;uniform vec2 px;void main(){float z=texture2D(t,v).g,s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 k=texture2D(t,v+(vec2(float(i),float(j))-1.5)*px).rg;float q=exp(-abs(k.g-z)*8./(z+.3))+.0001;s+=k.r*q;w+=q;}gl_FragColor=vec4(s/w,z,0.,1.);}`);
  const BR=mk({t:U(null),px:U(new THREE.Vector2())},`uniform sampler2D t;uniform vec2 px;vec3 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(.5,1.5,l);}void main(){gl_FragColor=vec4((s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.)))*.25,1.);}`);
  const DN=mk({t:U(null),px:U(new THREE.Vector2())},`uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=(texture2D(t,v+px*vec2(-1.))+texture2D(t,v+px*vec2(1.,-1.))+texture2D(t,v+px*vec2(-1.,1.))+texture2D(t,v+px))*.25;}`);
  const UP=mk({t:U(null),px:U(new THREE.Vector2())},`uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,v)*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(t,v+px*1.6*vec2(cos(a),sin(a)))*2.;c+=texture2D(t,v+px*1.6*vec2(cos(a+.785),sin(a+.785)));}gl_FragColor=c/16.;}`,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  // Last pass: corners darkened, glow added, ACES film curve, cold shadows and warm lights, lens falloff, grain.
  const OUT=mk({t:U(null),a:U(null),bl:U(null),apx:U(new THREE.Vector2()),ex:U(1),vg:U(1),nv:U(0),as:U(1),px:U(new THREE.Vector2()),tm:U(0),sh:U(.8),hurt:U(0),aoOn:U(1),vl:U(null),vOn:U(0)},`uniform sampler2D t,a,bl;uniform vec2 apx;uniform sampler2D vl;uniform vec2 px;uniform float ex,vg,nv,as,tm,hurt,aoOn,vOn,sh;
    vec3 fit(vec3 x){vec3 p=x*(x+.0245786),q=x*(.983729*x+.4329510)+.238081;return p/q;}
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    // smooth edges (FXAA): find which way an edge runs, then mix along it. Bright values are squeezed first so a lamp cannot leak.
    vec3 sq(vec2 u){vec3 c=max(texture2D(t,u).rgb,0.);return c/(1.+max(c.r,max(c.g,c.b)));}
    float lu(vec3 c){return sqrt(dot(c,vec3(.3,.59,.11)));}
    vec3 aa(){vec3 m=sq(v);float a=lu(sq(v-px)),b=lu(sq(v+vec2(px.x,-px.y))),d=lu(sq(v+vec2(-px.x,px.y))),e=lu(sq(v+px)),k=lu(m),lo=min(k,min(min(a,b),min(d,e))),hi=max(k,max(max(a,b),max(d,e)));
      if(hi-lo>max(.02,hi*.1)){vec2 r=vec2(-((a+b)-(d+e)),(a+d)-(b+e));r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+d+e)*.03,.004)),-8.,8.)*px;vec3 A=.5*(sq(v-r*.1667)+sq(v+r*.1667)),B=A*.5+.25*(sq(v-r*.5)+sq(v+r*.5));float q=lu(B);m=q<lo||q>hi?A:B;}
      // sharpening for free: the four neighbours are already read. Fine grain comes forward, hard edges are left alone.
      else{float s=(k-(a+b+d+e)*.25)/(k+.06);m*=clamp(1.+s*sh,.8,1.28);}
      return m/max(1.-max(m.r,max(m.g,m.b)),.004);}
    void main(){vec3 c=aa();
      if(aoOn>.5){float z=texture2D(a,v).g,s=0.,w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*apx;vec2 k=texture2D(a,v+o).rg;float q=exp(-abs(k.g-z)*9./(z+.4))+.0001;s+=k.r*q;w+=q;}float l=dot(c,vec3(.3,.59,.11));c*=mix(1.,s/w,.95-.4*clamp(l*1.6,0.,1.));}
      if(vOn>.5)c+=texture2D(vl,v).rgb;c+=texture2D(bl,v).rgb*.55;c=max(c*ex*1.08/.6,0.);
      c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
      c=mix(c*12.92,pow(max(c,1e-5),vec3(.41666))*1.055-.055,step(.0031308,c));
      float l=dot(c,vec3(.3,.59,.11));c=pow(max(c,0.),vec3(.9));l=pow(l,.9);
      // cool blue-green shadows, amber lights, and a little more bite in the middle
      c=mix(vec3(l),c,1.);c=max(c,0.)*mix(vec3(.84,1.005,1.1),vec3(1.075,1.,.885),smoothstep(.05,.52,l));c+=vec3(.0,.0055,.0085)*(1.-smoothstep(0.,.25,l));c=mix(c,c*c*(3.-2.*c),.22);
      vec2 q=(v-.5)*vec2(1.12,1.);float r=dot(q,q);c*=mix(1.,1.-smoothstep(.14,.62,r)*.58,vg);
      c+=(h(gl_FragCoord.xy+fract(tm)*vec2(311.,173.))-.5)*(.02+.03*(1.-l))*.8;
      // the camera's night vision: phosphor green pulled half way to grey, fine lines, high-ISO snow, and the round edge of the tube
      if(nv>.01){float g=pow(max(dot(c,vec3(.36,.5,.14)),0.),.84)*1.16;g=mix(g,smoothstep(0.,.92,g),.45);
        float n1=h(floor(gl_FragCoord.xy*.5)+fract(tm*1.7)*vec2(97.,211.)),n2=h(gl_FragCoord.xy+fract(tm*2.3)*vec2(173.,59.));
        vec3 k=mix(vec3(.2235,1.,.0784),vec3(.6,.82,.62),.4)*g+vec3(.5,.42,.5)*smoothstep(.62,1.1,g);
        k+=((n1-.5)*.1+(n2-.5)*.06)*(1.-.55*g)*vec3(.5,1.,.5);k*=.945+.055*sin(gl_FragCoord.y*2.0944);k*=1.-.05*smoothstep(.985,1.,sin(v.y*2.4+tm*.6283*2.));
        float rr=length((v-.5)*vec2(as,1.));k*=1.-smoothstep(.4,.84,rr)*.93;c=mix(c,max(k,0.),nv*.95);}
      gl_FragColor=vec4(c,1.);}`);
  // Torch light seen in the air, the cheap way: one look per dot. Is this line of sight inside the beam, and how much air lies in front of the wall?
  // (It used to walk along the line in 9 to 16 steps; now nothing in the game marches rays.)
  const VOL=mk({d:U(null),p:U(new THREE.Vector4()),nf:U(new THREE.Vector2()),cw:U(null),ld:U(new THREE.Vector3()),lc:U(new THREE.Vector3()),cone:U(new THREE.Vector2()),tm:U(0)},`uniform sampler2D d;uniform vec4 p;uniform vec2 nf,cone;uniform mat4 cw;uniform vec3 ld,lc;uniform float tm;
    void main(){float q=texture2D(d,v).x*2.-1.,z=2.*nf.x*nf.y/(nf.y+nf.x-q*(nf.y-nf.x));vec3 r=mat3(cw)*vec3((v*2.-1.)*p.xy,-1.);float len=length(r),F=min(z,9.)*len;vec3 rd=r/len;float c=dot(rd,ld),a=smoothstep(cone.x,cone.y,c)*(.55+.45*smoothstep(cone.y,1.,c));
      vec3 w=cw[3].xyz+rd*min(F,2.4);w.y-=tm*.05;w.x+=tm*.07;float n=.72+.28*sin(w.x*1.9+sin(w.z*1.3+tm*.2)*1.4)*sin(w.z*2.3+w.y*1.7);gl_FragColor=vec4(lc*a*n*(1.-exp(-max(F-.35,0.)*.42))*1.5,z);}`);
  const VD=new THREE.Vector3(),VP=new THREE.Vector3();
  const pass=(m,t)=>{tri.material=m;R.setRenderTarget(t);R.render(sc,cam)};
  const rt=(a,c,o={})=>new THREE.WebGLRenderTarget(Math.max(2,a|0),Math.max(2,c|0),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false,...o});
  const free=()=>{[main,ao,ao2,vo,...b].forEach(t=>t&&t.dispose());if(main&&main.depthTexture)main.depthTexture.dispose();main=ao=ao2=vo=null;b=[]};
  return{
    get on(){return ok&&level>0},get level(){return ok?level:0},get target(){return main},vg:1,light:null,mist:1,fine:false,
    init(r){R=r;ok=r.capabilities.isWebGL2&&!!r.extensions.get('EXT_color_buffer_float');r.info.autoReset=false},
    // 2 = everything, 1 = glow and colour only, 0 = off
    set(l){level=l;R.toneMapping=this.on?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;free();w=h=0},
    size(){const s=R.getDrawingBufferSize(new THREE.Vector2());if(!this.on||(s.x===w&&s.y===h))return;free();w=s.x;h=s.y;main=rt(w,h,{depthBuffer:true});main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);if(level>1){const N={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter};ao=rt(w/2,h/2,N);ao2=rt(w/2,h/2);vo=rt(w/4,h/4)}b=[rt(w/4,h/4),rt(w/8,h/8),rt(w/16,h/16)]},
    render(scene,c,t){R.info.reset();if(!this.on){R.setRenderTarget(null);R.render(scene,c);return}this.size();
      R.setRenderTarget(main);R.render(scene,c);const auto=R.shadowMap.autoUpdate,ac=R.autoClear;R.shadowMap.autoUpdate=false;
      if(ao){const u=AO.uniforms,f=Math.tan(c.fov*Math.PI/360);u.d.value=main.depthTexture;u.p.value.set(f*c.aspect,f,0,0);u.nf.value.set(c.near,c.far);u.px.value.set(1/w,1/h);pass(AO,ao);BL.uniforms.t.value=ao.texture;BL.uniforms.px.value.set(1/ao.width,1/ao.height);pass(BL,ao2)}
      const l=this.light,vv=vo&&l&&l.intensity>.02&&this.mist>0;if(vv){const u=VOL.uniforms,f=Math.tan(c.fov*Math.PI/360);u.d.value=main.depthTexture;u.p.value.set(f*c.aspect,f,0,0);u.nf.value.set(c.near,c.far);u.cw.value=c.matrixWorld;l.getWorldPosition(VP);l.target.getWorldPosition(VD);u.ld.value.copy(VD.sub(VP).normalize());const e=l.intensity*.05*this.mist;u.lc.value.set(l.color.r*e,l.color.g*e,l.color.b*e);u.cone.value.set(Math.cos(l.angle),Math.cos(l.angle*.45));u.tm.value=t%1000;pass(VOL,vo)}
      BR.uniforms.t.value=main.texture;BR.uniforms.px.value.set(1/w,1/h);pass(BR,b[0]);for(let i=1;i<3;i++){DN.uniforms.t.value=b[i-1].texture;DN.uniforms.px.value.set(1/b[i-1].width,1/b[i-1].height);pass(DN,b[i])}
      R.autoClear=false;for(let i=2;i>0;i--){UP.uniforms.t.value=b[i].texture;UP.uniforms.px.value.set(1/b[i].width,1/b[i].height);pass(UP,b[i-1])}R.autoClear=ac;
      const o=OUT.uniforms;o.t.value=main.texture;o.bl.value=b[0].texture;o.aoOn.value=ao?1:0;o.vOn.value=vv?1:0;if(vv)o.vl.value=vo.texture;if(ao){o.a.value=ao2.texture;o.apx.value.set(.5/ao.width,.5/ao.height)}o.vg.value=this.vg;o.nv.value=this.nv||0;o.tm.value=t%10;o.as.value=Math.min(w/h,1.5);o.px.value.set(1/w,1/h);o.ex.value=R.toneMappingExposure;pass(OUT,null);R.shadowMap.autoUpdate=auto}
  }})();

// ---------- moonlight falling in through the windows ----------
// Thin glowing sheets from each window down to the floor, and the pale patch with the shadow of the bars. No light is computed: it only looks so.
function moonBeams(W,scene){const by=[[],[],[],[]],D=1.05,S=.32;for(const[x,z,ry]of W.wins||[]){const n=[Math.sin(ry),Math.cos(ry)],t=[Math.cos(ry),-Math.sin(ry)],y0=W.hy(x+n[0]*.3,z+n[1]*.3),L=W.su||W.sd?W.zone(x,z):0;
    const at=(u,y,s)=>[x+t[0]*(u+s*S)+n[0]*(s*D+.06),y0+Math.max(.014,y-s),z+t[1]*(u+s*S)+n[1]*(s*D+.06)],q=(a,b,c,d,k)=>by[L].push([a,b,c,d,k]);
    for(let i=0;i<6;i++){const u=-.4+i*.16;q(at(u,1.18,0),at(u,2.22,0),at(u,2.22,2.2),at(u,1.18,1.165),0)}for(let i=0;i<3;i++){const y=1.3+i*.38;q(at(-.44,y,0),at(.44,y,0),at(.44,y,y-.015),at(-.44,y,y-.015),0)}
    q(at(-.45,1.16,1.147),at(.45,1.16,1.147),at(.45,2.24,2.227),at(-.45,2.24,2.227),1)}
  const u={k:{value:0},c:{value:new THREE.Color(.42,.56,.82)}},m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 q;varying vec3 v;varying float d;void main(){v=q;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float k;uniform vec3 c;varying vec3 v;varying float d;void main(){float a;if(v.z<.5){a=.05*pow(1.-v.y,1.3)*smoothstep(0.,.5,d-.25)*smoothstep(0.,.35,v.x)*smoothstep(0.,.35,1.-v.x);}else{float b=smoothstep(.03,.06,abs(fract(v.x*4.5+.5)-.5));vec2 e=smoothstep(vec2(0.),vec2(.12),v.xy)*smoothstep(vec2(0.),vec2(.12),1.-v.xy);a=.2*mix(.35,1.,b)*e.x*e.y;}gl_FragColor=vec4(c*a*k*exp(-d*.07),1.);}'});
  by.forEach((l,L)=>{if(!l.length)return;const p=[],q=[];for(const[a,b,c,d,k]of l){p.push(...a,...b,...c,...a,...c,...d);q.push(0,0,k,1,0,k,1,1,k,0,0,k,1,1,k,0,1,k)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(q),3));const o=new THREE.Mesh(g,m);o.userData.nl=1;o.renderOrder=4;if(L)o.layers.set(L);scene.add(o)});return u}
