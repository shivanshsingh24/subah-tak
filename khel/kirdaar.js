// kirdaar.js — the people of parts 2 to 5: Meera the bride, Champa with her pot, the covered dead, Munna, Deepak and Sonu.
// Each figure is one smooth sculpted skin (see Sc and sculpt in killer.js); every point also knows which cloth or skin it belongs to, so one mesh carries all its colours.
let kD=9,kC=0,kM=9,kH=0; // kH: 0 = everything, 1 = body only, 2 = head only (heads are sculpted twice as fine)
const kA=(d,c,k)=>{if(d<kM){kM=d;kC=c}kD=kD>8?d:Sc.sm(kD,d,k||.008)};
// a quiet face: brow, closed eyes, nose, lips, ears. Centre of the neck is at 0.
const chehra=(x,y,z,sk,lp,ink=-1)=>{const S=Sc,A=Math.abs(x);let d=S.ell(x,y,z,0,.115,-.008,.077,.098,.088);d=S.sm(d,S.ell(x,y,z,0,.056,.026,.048,.048,.052),.04);d=S.sm(d,S.bone(x,y,z,0,.0,-.01,0,-.07,-.014,.037,.042),.03);
  d=S.sm(d,S.bone(x,y,z,0,.118,.074,0,.086,.092,.0085,.0112),.013);d=S.cut(d,S.ell(A,y,z,.032,.113,.094,.022,.0125,.02),.012);d=S.sm(d,S.ell(A,y,z,.032,.112,.07,.017,.0095,.0125),.004);d=S.sm(d,S.ell(A,y,z,.079,.1,-.006,.011,.027,.017),.008);d=S.sm(d,S.ell(x,y,z,0,.026,.064,.017,.014,.014),.012);
  const l=S.sm(S.ell(x,y,z,0,.058,.076,.021,.006,.0095),S.ell(x,y,z,0,.048,.075,.0165,.0062,.0095),.004);kA(d,sk,.01);kA(l-.0006,lp,.004);
  // lashes and brows: a thin dark line, only on the fine heads
  if(kH===2&&ink>=0){kA(S.bone(A,y,z,.0155,.1085,.0845,.0325,.1045,.0835,.0011,.0019)-.0002,ink,.002);kA(S.bone(A,y,z,.0325,.1045,.0835,.053,.111,.069,.0019,.0012)-.0002,ink,.002);kA(S.bone(A,y,z,.013,.1365,.0815,.034,.1435,.0755,.0032,.0036),ink,.003);kA(S.bone(A,y,z,.034,.1435,.0755,.058,.135,.0585,.0036,.0018),ink,.003)}};
const KRD={
  // Meera: lehenga, folded hands with the varmala, veil thrown back
  dulhan:{b:[-.47,-.02,-.44,.47,1.62,.44],c:.0142,h:[-.15,1.39,-.19,.15,1.72,.15],hc:.0068,p:['#a86a4c','#0c4a34','#0f5c40','#c9992f','#0b0807','#c8741a','#c0601a','#8a2c26'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z),R=Math.hypot(x,z*1.12);
    if(kH!==2){const u=clamp(y/1.0,0,1),w=.42-.285*Math.pow(u,.72),pl=Math.cos(a*17+Math.sin(y*5)*.5),sk=clamp((1-u)*2.2,0,1);let sd=(R-w-.017*pl*sk)*.82;sd=Math.max(sd,y-1.0,-y);kA(sd,Math.abs(y-.07)<.045||Math.abs(y-.2)<.012?3:1,.02);
    kA(S.bone(x,y,z,0,.98,0,0,1.09,0,.112,.096),0,.05);kA(S.ell(x,y,z,0,1.2,.004,.122,.12,.09),2,.05);for(const s of[-1,1])kA(S.ell(x,y,z,s*.05,1.195,.064,.05,.048,.042),2,.03);kA(S.bone(A,y,z,0,1.31,-.012,.14,1.3,-.012,.044,.044),0,.05);
    // arms: elbows out, palms together
    const el=S.bone(A,y,z,.155,1.295,-.01,.225,1.075,.05,.042,.034);kA(el,y>1.17?2:0,.02);kA(S.bone(A,y,z,.225,1.075,.05,.035,1.13,.215,.033,.022),0,.02);kA(S.bone(A,y,z,.016,1.125,.215,.01,1.255,.222,.021,.01),0,.012);for(let i=0;i<5;i++){const t=.3+i*.075,X=lerp(.225,.035,t),Y=lerp(1.075,1.13,t),Z=lerp(.05,.215,t),q=Math.abs((A-X)*-.72+(y-Y)*.21+(z-Z)*.62),r=Math.hypot(A-X,y-Y,z-Z);kA(Math.hypot(r-.032,q)-.006,i%2?3:6,.003)}
    if(kH===1)kA(S.bone(x,y,z,0,1.42,-.006,0,1.32,-.01,.037,.042),0,.03)}
    if(kH!==1){chehra(x,y-1.435,z-.004,0,7,4);kA(S.ell(x,y-1.435,z,0,.143,.0795,.0062,.0062,.004),2,.002)}
    // hair, parting, tikka, nath
    const Y=y-1.435;if(kH!==1){kA(Math.max(S.ell(x,Y,z,0,.138,-.022,.084,.093,.09),z-.05-(Y-.15)*.4),4,.004);kA(S.ell(x,Y,z,0,.172,.079,.009,.012,.006),3,.003);kA(S.bone(x,Y,z,0,.18,.074,0,.225,.03,.003,.003),3,.002);kA(S.ell(x,Y,z,-.0165,.0835,.0855,.0042,.0042,.0036),3,.001);kA(S.ell(A,Y,z,.087,.055,0,.012,.02,.012),3,.003)}
    if(kH!==2){
    // necklace and garland of marigold
    const n=Math.hypot(x/.085,(y-1.3)/.075);if(z>0&&y<1.32)kA(Math.hypot((n-1)*.08,z-.082+.25*(1.3-y))-.009,3,.004);
    const g=Math.hypot(x/.105,(y-1.26)/.21);if(z>0&&y<1.33)kA(Math.hypot((g-1)*.12,z-.108-.02*clamp((1.2-y)*6,0,1))-.024-.006*Math.sin(Math.atan2(x,y-1.24)*26),5,.004);
    }
    // veil: over the crown, open at the face, down the back in long folds
    if(kH!==1){const vh=S.ell(x,Y,z,0,.118,-.03,.112,.134,.12);kA(Math.max(vh,z-.046-(Y-.1)*.3,-(Y+.03)),(z>.028+(Y-.1)*.3)?3:6,.008)}if(kH!==2){const vb=clamp((1.45-y)/1.25,0,1),vw=.12+.16*vb;kA(Math.max(Math.abs(z+.125+.17*vb-.35*x*x-.01*Math.cos(x*48+y*2))-.017,A-vw,.13-y,y-1.52)*.8,Math.abs(A-vw)<.03||y<.2?3:6,.02)}}},
  // Champa from behind: a pot on her head, wet hair that hangs down on every side
  champa:{b:[-.46,-.02,-.4,.42,2.02,.4],c:.0148,p:['#7a4a34','#27406e','#b07a22','#0a0908','#9a4f2c','#c9b072'],f(x,y,z){const S=Sc,a=Math.atan2(x,z),R=Math.hypot(x,z*1.1);
    const u=clamp(y/.98,0,1),w=.36-.225*Math.pow(u,.7),sk=clamp((1-u)*2.2,0,1);let sd=Math.max((R-w-.02*Math.cos(a*13+Math.sin(y*6)*.6)*sk)*.8,y-.98,-y);kA(sd,Math.abs(y-.08)<.05?5:1,.02);
    kA(S.bone(x,y,z,0,.96,0,0,1.08,0,.108,.092),0,.05);kA(S.ell(x,y,z,0,1.19,0,.118,.118,.088),2,.05);kA(S.bone(Math.abs(x),y,z,0,1.3,-.012,.135,1.29,-.012,.043,.043),0,.05);
    let r=S.bone(x,y,z,.15,1.29,-.01,.29,1.47,.02,.04,.032);kA(r,x<.21?2:0,.02);kA(S.bone(x,y,z,.29,1.47,.02,.115,1.79,.03,.031,.02),0,.02);kA(S.ell(x,y,z,.1,1.83,.035,.02,.045,.032),0,.012);let e=S.bone(x,y,z,-.155,1.285,-.01,-.29,1.07,-.01,.04,.032);kA(e,x>-.21?2:0,.02);kA(S.bone(x,y,z,-.29,1.07,-.01,-.13,.93,.08,.031,.021),0,.02);
    const Y=y-1.43;kA(S.ell(x,Y,z,0,.105,-.006,.078,.1,.088),0,.02);kA(S.bone(x,Y,z,0,.02,-.01,0,-.09,-.012,.036,.04),0,.03);
    // hair: a heavy curtain, front and back
    const hw=.1+.03*clamp((1.55-y)*2,0,1),hh=Math.max(Math.abs(Math.hypot(x/1,z/1.08)-hw+.006*Math.cos(a*24+y*7)+.012*Math.sin(y*11))-.011,1.02+.09*Math.sin(a*7)+.05*Math.sin(a*17)-y,y-1.52)*.8;kA(hh,3,.012);kA(S.ell(x,Y,z,0,.125,-.004,.1,.092,.106),3,.02);
    // ring of cloth, then the pot
    kA(Math.hypot(Math.hypot(x,z)-.058,y-1.665)-.022,5,.006);let p=S.ell(x,y,z,0,1.815,0,.145,.13,.145);p=S.sm(p,S.bone(x,y,z,0,1.92,0,0,1.965,0,.062,.06),.03);p=S.sm(p,Math.hypot(Math.hypot(x,z)-.074,y-1.975)-.013,.012);p=S.cut(p,S.bone(x,y,z,0,1.95,0,0,2.1,0,.052,.056),.01);kA(p,4,.004);kA(Math.max(p-.003,Math.abs(y-1.85)-.007),5,.002)}},
  // somebody sits up under the sheet
  baitha:{b:[-.42,-.02,-.36,.42,1.0,1.06],c:.0165,p:['#c9c6b6','#6d6a60'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z+.12);let d=S.ell(x,y,z,0,.17,-.12,.23,.2,.2);d=S.sm(d,S.bone(x,y,z,0,.2,-.13,.0,.54,-.06,.17,.125),.1);d=S.sm(d,S.bone(A,y,z,.0,.56,-.07,.17,.53,-.06,.07,.075),.07);d=S.sm(d,S.ell(x,y,z,0,.8,-.025,.098,.122,.112),.1);d=S.sm(d,S.bone(A,y,z,.19,.5,-.05,.2,.25,.1,.062,.05),.07);d=S.sm(d,S.bone(A,y,z,.2,.25,.1,.06,.2,.3,.05,.045),.06);d=S.sm(d,S.bone(A,y,z,.1,.12,0,.1,.09,.86,.095,.05),.09);d=S.sm(d,S.bone(A,y,z,.1,.1,.88,.1,.19,.9,.045,.03),.07);
    // cloth between the shapes, hanging in folds to the table
    d=S.sm(d,S.ell(x,y,z,0,.0,.32,.36,.13,.68),.16);d-=.011*Math.sin(a*11+y*9+Math.sin(y*6)*1.5)*clamp(1-Math.abs(y-.36)*2.4,0,1);d-=.005*Math.sin(x*34+z*13)*clamp((.3-y)*4,0,1);
    // where the eyes and the open mouth draw the wet cloth in
    let h=d;h=S.cut(h,S.ell(A,y,z,.034,.825,.1,.022,.018,.03),.022);h=S.cut(h,S.ell(x,y,z,0,.738,.09,.026,.034,.034),.024);h=S.sm(h,S.ell(x,y,z,0,.785,.088,.012,.026,.018),.02);kA(Math.max(h,-y-.015),h>d+.004?1:0,.001)}},
  // Munna, five years old, holding his ball
  munna:{b:[-.24,-.02,-.2,.24,1.08,.24],c:.0105,p:['#8a5a40','#c9b98a','#3a3026','#0d0a08','#8a1512','#6a3a2c'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z);
    kA(S.bone(A,y,z,.055,.42,0,.06,.06,-.005,.05,.03),y>.3?2:0,.02);kA(S.bone(A,y,z,.06,.035,-.01,.068,.025,.075,.03,.022),0,.02);let k=S.sm(S.ell(x,y,z,0,.62,0,.12,.17,.085),S.ell(x,y,z,0,.45,0,.135,.12,.098),.09);k-=.004*Math.sin(a*12+y*20);k=Math.max(k,.36-y);kA(k,1,.02);
    kA(S.bone(A,y,z,.1,.735,0,.155,.57,.03,.036,.028),1,.03);kA(S.bone(A,y,z,.155,.57,.03,.07,.56,.135,.025,.018),0,.015);kA(S.ell(x,y,z,0,.56,.155,.078,.078,.078),4,.004);const q=1.12;chehra(x*q/1.02,(y-.815)*q,z*q,0,5);kA(Math.max(S.ell(x,y-.815,z,0,.128,-.014,.078,.082,.084),z-.044-(y-.95)*.5)-.0015*Math.sin(a*30),3,.004)}},
  // Deepak, in the coat of a ward boy, with a clipboard
  deepak:{b:[-.34,-.02,-.24,.34,1.76,.3],c:.0145,p:['#80513a','#b9c2ba','#2c3230','#0c0a08','#6a5232','#6a3a2c','#d8d4c0'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z);kA(S.bone(A,y,z,.085,.86,0,.095,.08,-.01,.085,.052),2,.03);kA(S.bone(A,y,z,.095,.045,-.02,.11,.035,.12,.045,.034),3,.02);
    let k=S.sm(S.ell(x,y,z,0,1.2,0,.175,.26,.115),S.ell(x,y,z,0,.86,.005,.18,.24,.125),.12);k-=.006*Math.sin(a*9+y*7)*clamp((1-y)*2,0,1);k=Math.max(k,.62-y);kA(k,1,.02);kA(S.bone(A,y,z,.02,1.4,-.015,.17,1.385,-.012,.06,.062),1,.05);kA(S.bone(A,y,z,.195,1.37,-.01,.235,1.09,.03,.056,.044),1,.03);kA(S.bone(A,y,z,.235,1.09,.03,.13,1.08,.215,.04,.028),1,.02);kA(S.ell(A,y,z,.115,1.085,.235,.03,.022,.035),0,.012);
    kA(Math.max(Math.abs(x)-.12,Math.abs((y-1.12)*.9+(z-.235)*.44)-.14,Math.abs((y-1.12)*-.44+(z-.235)*.9)-.0135),4,.003);chehra(x/1.08,(y-1.5)/1.08,z/1.08,0,5);const Y=(y-1.5)/1.08;kA(Math.max(S.ell(x/1.08,Y,z/1.08,0,.135,-.018,.084,.09,.091),z-.05-(Y-.15)*.5,.06-Y)-.002*Math.sin(a*26+Y*40),3,.004)}},
  // Kabir as he sees himself in the glass: navy kurta, sleeves rolled, the torch held up in one hand, eyes open
  kabir:{b:[-.42,-.02,-.24,.36,1.62,.42],c:.0135,h:[-.13,1.43,-.14,.13,1.8,.16],hc:.0066,p:['#9a6848','#2b3a4e','#4a4438','#0b0908','#b8ae9e','#8a4c3c','#4a3420','#8d7a52','#100c0a'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z);
    if(kH!==2){kA(S.bone(A,y,z,.085,.86,0,.1,.08,-.01,.084,.052),2,.03);kA(S.bone(A,y,z,.1,.045,-.02,.118,.035,.12,.045,.034),6,.02);
    let k=S.sm(S.ell(x,y,z,0,1.2,0,.178,.26,.115),S.ell(x,y,z,0,.84,.005,.178,.25,.122),.12);k-=.006*Math.sin(a*8+y*9)*clamp((1.02-y)*3,0,1);k=Math.max(k,.6-y);kA(k,1,.02);kA(S.bone(A,y,z,.02,1.4,-.015,.17,1.385,-.012,.06,.062),1,.05);
    // front placket, buttons, collar
    if(z>0&&y>1.08&&y<1.42){kA(Math.max(Math.abs(x)-.011,k-.003),7,.002);}kA(Math.hypot(Math.hypot(x,(z+.008)*1.05)-.058,y-1.432+z*.25)-.015,1,.008);
    // left arm hangs, right arm lifts the torch
    kA(S.bone(x,y,z,.195,1.365,-.01,.245,1.1,.0,.055,.044),1,.03);kA(S.bone(x,y,z,.245,1.1,.0,.235,.88,.06,.037,.026),0,.012);kA(S.ell(x,y,z,.232,.82,.075,.026,.05,.03),0,.02);
    kA(S.bone(x,y,z,-.195,1.365,-.01,-.262,1.12,.05,.055,.044),1,.03);kA(S.bone(x,y,z,-.262,1.12,.05,-.27,1.24,.24,.037,.027),0,.012);kA(S.ell(x,y,z,-.27,1.262,.262,.032,.04,.034),0,.02);kA(S.bone(x,y,z,-.268,1.1,.285,-.275,1.52,.262,.013,.018),6,.004);kA(S.bone(x,y,z,-.275,1.5,.263,-.277,1.57,.26,.032,.036),8,.006);
    if(kH===1)kA(S.bone(x,y,z,0,1.53,-.008,0,1.4,-.012,.043,.052),0,.03)}
    if(kH===1)return;const X=x/1.06,Y=(y-1.49)/1.06,Z=z/1.06;chehra(X,Y,Z,0,5,3);
    kA(S.ell(Math.abs(X),Y,Z,.032,.1125,.0742,.0135,.0056,.0104),4,.0015);kA(S.ell(Math.abs(X),Y,Z,.0315,.1125,.0822,.0056,.006,.0042),8,.0008);
    kA(S.bone(Math.abs(X),Y,Z,.014,.1285,.083,.05,.131,.068,.0045,.003),3,.001);
    // thick hair, parted, a little over the forehead
    kA(Math.max(S.ell(X,Y,Z,.004,.146,-.016,.09,.094,.097),Z-.052-(Y-.155)*.75,.062-Y+Math.max(0,Z)*.9)-.0026*Math.sin(Math.atan2(X,Z)*19+Y*46+X*30),3,.004)}},
  // Sonu on the rim of the well: his back is to you and his face is not
  sonu:{b:[-.34,-.62,-.24,.34,.62,.44],c:.0142,h:[-.13,.47,-.13,.13,.85,.17],hc:.0072,p:['#6a4a3a','#3a4a3e','#1e2836','#0b0908','#e8e2d0','#4a241e','#15181c'],f(x,y,z){const S=Sc,A=Math.abs(x),a=Math.atan2(x,z);if(kH!==2){let k=S.sm(S.ell(x,y,z,0,.12,-.02,.17,.15,.13),S.bone(x,y,z,0,.14,-.02,0,.38,.03,.155,.15),.08);k-=.006*Math.sin(a*10+y*16);kA(k,1,.02);kA(S.bone(A,y,z,.03,.47,.02,.155,.45,.02,.062,.06),1,.05);kA(S.bone(A,y,z,.185,.43,.02,.215,.2,.06,.052,.045),1,.03);kA(S.bone(A,y,z,.215,.2,.06,.1,.14,.25,.042,.034),1,.02);kA(S.ell(A,y,z,.075,.14,.27,.035,.024,.034),0,.012);
    kA(Math.hypot(Math.hypot(x,(z+.02)*.8)-.082,(y-.505)+z*.4)-.034,1,.02);kA(S.bone(A,y,z,.09,.05,.02,.11,.05,.33,.085,.066),2,.04);kA(S.bone(A,y,z,.11,.05,.33,.115,-.38,.31,.062,.045),2,.03);kA(S.bone(A,y,z,.115,-.43,.28,.12,-.47,.38,.045,.036),4,.02);kA(Math.max(Math.abs(x)-.04,Math.abs(y-.165)-.07,Math.abs(z-.292)-.006),6,.002);
    if(kH===1)kA(S.bone(x,y,z,0,.56,.03,0,.47,.03,.038,.045),0,.03)}
    // turned right round on the neck
    if(kH===1)return;const X=-x/1.06,Y=(y-.55)/1.06,Z=-(z-.03)/1.06;chehra(X,Y,Z,0,5,3);kA(Math.max(S.ell(X,Y,Z,0,.137,-.018,.086,.092,.092),Z-.045-(Y-.15)*.5,.055-Y)-.002*Math.sin(Math.atan2(X,Z)*22+Y*30),3,.004);kA(S.ell(Math.abs(X),Y,Z,.084,.1,.004,.008,.011,.009),4,.002)}}
};
const kf=(k,h)=>(x,y,z)=>{kD=kM=9;kH=h;KRD[k].f(x,y,z);return kD};
const ktint=(g,K,h)=>{const p=g.attributes.position,t=new Float32Array(p.count*3),C=K.p.map(c=>new THREE.Color(c).convertSRGBToLinear());kH=h;for(let i=0;i<p.count;i++){kD=kM=9;K.f(p.getX(i),p.getY(i),p.getZ(i));const c=C[kC];t[i*3]=c.r;t[i*3+1]=c.g;t[i*3+2]=c.b}g.setAttribute('tint',new THREE.BufferAttribute(t,3));return g};
const kirdaar=k=>{const id='k_'+k+(FINE?'':HIPOLY?'m':'l');if(Parts[id])return Parts[id];const K=KRD[k],q=FINE?1:HIPOLY?1.25:1.5,h=K.h?1:0,g=ktint(sculpt(kf(k,h),K.b,K.c*q,2.4),K,h);if(!K.h)return Parts[id]=g;
  // body and head are two skins with a hidden seam inside the neck; they are joined into one mesh
  const e=ktint(sculpt(kf(k,2),K.h,K.hc*(FINE?1:HIPOLY?1.15:1.6),2.4),K,2),o=new THREE.BufferGeometry();for(const n in g.attributes){const a=g.attributes[n],b=e.attributes[n],T=new Float32Array(a.array.length+b.array.length);T.set(a.array);T.set(b.array,a.array.length);o.setAttribute(n,new THREE.BufferAttribute(T,a.itemSize))}return Parts[id]=o};
// one material for all of them. pat: stone creeps up to this height (metres); ruh: a soul, only light
function kirdaarMat(o={}){const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:o.r||.72,metalness:0,envMapIntensity:.7}),U={pat:{value:-9},wet:{value:o.wet||0},sil:{value:Tex.has('ret')||1?Tex.get('ret').map:null}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 tint;varying vec3 vT;varying vec3 vO;varying vec3 vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tint;vO=position;vN2=normal;');
    s.fragmentShader='varying vec3 vT;varying vec3 vO;varying vec3 vN2;uniform float pat,wet;uniform sampler2D sil;float sB=0.,kr=0.;\nfloat krk(vec3 p){vec3 q=p*9.+vec3(sin(p.y*23.+p.x*7.),sin(p.z*19.+p.y*11.),sin(p.x*21.-p.z*5.))*.55;float a=abs(sin(q.x+1.9*sin(q.y*.7+q.z*.5))),b=abs(sin(q.y*.8+2.1*sin(q.x*.6-q.z*.9))),m=smoothstep(-.35,.5,sin(p.x*13.+p.y*5.)+sin(p.z*11.-p.y*7.));return max(smoothstep(.042,.0,a),smoothstep(.034,.0,b))*m;}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 kw=abs(vN2);kw/=kw.x+kw.y+kw.z;vec3 st=texture2D(sil,vO.zy*1.6).rgb*kw.x+texture2D(sil,vO.xz*1.6).rgb*kw.y+texture2D(sil,vO.xy*1.6).rgb*kw.z;st*=st;
      float nz=sin(vO.x*31.+vO.y*17.)*sin(vO.z*29.-vO.y*23.)*.05+sin(vO.x*9.+vO.z*13.)*.07,e=pat-vO.y+nz;sB=smoothstep(0.,.035,e);
      float gr=.95+.1*fract(sin(dot(floor(vO*420.),vec3(12.98,78.2,37.7)))*43758.5);
      vec3 cl=vT*gr*(1.-wet*.5);kr=sB>.0?krk(vO):0.;cl=mix(cl,vec3(.012,.011,.011),smoothstep(.05,0.,abs(e))*step(-.05,e)*.85);diffuseColor.rgb*=mix(cl,(vec3(dot(st,vec3(.3,.5,.2)))*vec3(.8,.86,.95)*.95+st*.12)*(.86+.28*sin(vO.x*41.+sin(vO.y*37.))*sin(vO.z*43.))*(1.-.85*kr),sB);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness-wet*.4,.9,sB);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // the stone is not smooth: cracks and grain push the light about (bump .05)
      if(sB>.01){float hh=(dot(st,vec3(.9))-kr*1.6)*.05*sB;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float dt=dot(X,R1);vec3 gd=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);normal=normalize(abs(dt)*normal-gd*.6);}`)};m.customProgramCacheKey=()=>'kir';m.userData.U=U;return m}
// a soul: the same body made of cold or golden light, brightest at its edges
function ruhMat(c=0x9fd0ff){const u={c:{value:new THREE.Color(c)},k:{value:0},t:{value:0}},m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,e,o;void main(){o=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float k,t;varying vec3 n,e,o;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));float w=.75+.25*sin(o.y*26.-t*3.+sin(o.x*14.));gl_FragColor=vec4(c*k*(.1+pow(f,2.2)*1.1)*w*smoothstep(-.05,.35,o.y),1.);}'});m.userData.u=u;return m}
// the shadow of a detailed figure is thrown by a simple turned shape that is itself never drawn
const CHH={dulhan:[[.42,0],[.3,.45],[.15,.98],[.17,1.2],[.17,1.32],[.07,1.4],[.1,1.55],[.06,1.68],[0,1.69]],champa:[[.36,0],[.26,.45],[.14,.97],[.16,1.2],[.13,1.35],[.11,1.6],[.06,1.68],[.145,1.8],[.12,1.92],[.08,1.98],[0,1.98]]};
const insaan=(k,m)=>{const o=M(kirdaar(k),m||kirdaarMat());o.userData.nl=1;if(CHH[k]&&!(m&&m.isShaderMaterial)){o.castShadow=false;const c=lathe(CHH[k],Mats.chhaya||(Mats.chhaya=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false})),0,0,0,18);c.castShadow=true;c.receiveShadow=false;o.add(c)}return o};

// ---------- the covered dead: a sheet laid over a body, as cloth really lies (a height map with folds) ----------
const chaadar=()=>Parts.chaadar||(Parts.chaadar=(()=>{const nx=HIPOLY?30:20,nz=HIPOLY?66:42,g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,B=(d,r)=>Math.exp(-(d*d)/(r*r));
  const H=(x,z)=>{let h=0;const mx=(v)=>{h=Math.max(h,v)+Math.max(0,.03-Math.abs(h-v))*.35};mx(.2*Math.sqrt(Math.max(0,1-(x/.115)**2-((z+.76)/.135)**2)));mx(.045*B(x,.02)*B(z+.755,.03)+.17*B(x,.09)*B(z+.76,.1));mx(.2*Math.sqrt(Math.max(0,1-(x/.27)**2))*B(z+.33,.36));mx(.215*B(x,.13)*B(z+.12,.12));mx(.15*Math.sqrt(Math.max(0,1-(x/.23)**2))*B(z-.18,.45));for(const s of[-1,1]){mx(.14*B(x-s*.095,.09)*B(z-.45,.36));mx(.23*B(x-s*.085,.055)*B(z-.87,.07))}return h};
  for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)*2,x0=u*.5,z=v*1.06,e=Math.max(0,Math.abs(x0)-.33),x=Math.sign(x0)*(Math.min(Math.abs(x0),.33)+e*.12),f=Math.max(0,Math.abs(z)-.98);let y=.0;
      // the cloth is pulled smooth over the high points and sags between them
      let h=0,w=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const k=1/(1+a*a+b*b);h+=Math.max(H(x+a*.02,z+b*.025),0)*k;w+=k}y=Math.max(h/w,H(x,z)*.96);y+=.006*Math.sin(x*28+z*9+Math.sin(z*7)*2)+.004*Math.sin(z*41+x*16);y-=e*2.1;y+=e*.35*Math.sin(z*24+Math.sin(z*9)*2)*.5;const zz=Math.sign(z)*(Math.min(Math.abs(z),.98)+f*.3);p.setXYZ(i,x+e*.24*Math.sin(z*19)*Math.sign(x0||1),y-f*1.4,zz)}
  g.computeVertexNormals();const q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*1.6,q.getY(i)*3.2);return g})());
const kafan=(c=0xc4c3b4)=>mat('sheet',{c,two:1,b:1.3,saans:1});
// the steel table they lie on, with a gutter, a drain and a number at the head
Object.assign(Fur,{
  laashtable(o={}){const s=mat('istil',{sh:60,sp:0x666666}),g=G3(box(.86,.035,2.08,s,0,.8,0),box(.86,.07,.03,s,0,.835,-1.03),box(.86,.07,.03,s,0,.835,1.03),box(.03,.07,2.08,s,-.42,.835,0),box(.03,.07,2.08,s,.42,.835,0),cyl(.03,.03,.3,s,0,.66,.86,10));for(const x of[-.36,.36])for(const z of[-.92,.92])g.add(cyl(.02,.02,.8,s,x,.4,z,8),M(new THREE.TorusGeometry(.045,.016,6,12),mat('iron'),x,.06,z,0,Math.PI/2));
    if(o.n!==undefined)g.add(decal(textTex('tn'+o.n,[''+o.n],o.n===13?'#a99a78':'#d0ccb8','#1c1a16',72,52,'700 38px sans-serif'),.17,.12,0,.92,1.06,0));return[g,.88,2.1]},
  // an autopsy lamp: a wide enamel shade on an arm
  lamp_pm(){const s=mat('steel',{sh:40});return[G3(cyl(.02,.02,1,s,0,2.6,0,8),lathe([[.3,0],[.27,.07],[.13,.16],[.05,.2],[0,.2]],mat('green'),0,1.98,0,24),M(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:0xcfe8d8}),0,2.02,0)),.1,.1]},
  tarazu(){const s=mat('steel',{sh:60}),i=mat('iron');return[G3(cyl(.03,.05,1.5,i,0,.75,0,10),box(.7,.03,.03,s,0,1.48,0),lathe([[0,0],[.12,.01],[.16,.06]],s,-.32,1.02,0,20),lathe([[0,0],[.12,.01],[.16,.06]],s,.32,1.12,0,20),cyl(.004,.004,.42,s,-.32,1.27,0,4),cyl(.004,.004,.34,s,.32,1.31,0,4)),.7,.3]}
});
LOWS.push('laashtable');
// toe tag: a paper label on a string
const parchi=(L)=>{const g=new THREE.Group(),t=textTex('tag'+L.join(''),L,'#c9b88c','#2a120c',150,84,'700 24px sans-serif'),p=new THREE.Mesh(new THREE.PlaneGeometry(.12,.067),new THREE.MeshPhongMaterial({map:t,side:2}));p.position.y=-.09;g.add(p,cyl(.0015,.0015,.06,flatMat(0x3a2a1c),0,-.028,0,4));return g};
