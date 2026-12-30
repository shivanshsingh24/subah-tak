// killer.js — the two hunters: sculpted bodies, walk, and how they think.
// ---------- sculpting: a body is described by smooth formulas and turned into one skin, so there are no joints of blocks ----------
const Sc={sm:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},cut:(a,b,k)=>-Sc.sm(-a,b,k),
  ell:(x,y,z,cx,cy,cz,a,b,c)=>{const X=(x-cx)/a,Y=(y-cy)/b,Z=(z-cz)/c,l=Math.sqrt(X*X+Y*Y+Z*Z);if(l<1e-4)return-Math.min(a,b,c);const u=X/a,v=Y/b,w=Z/c;return l*(l-1)/Math.sqrt(u*u+v*v+w*w)},
  bone:(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const ux=bx-ax,uy=by-ay,uz=bz-az,t=clamp(((x-ax)*ux+(y-ay)*uy+(z-az)*uz)/(ux*ux+uy*uy+uz*uz),0,1),X=x-ax-ux*t,Y=y-ay-uy*t,Z=z-az-uz*t;return Math.sqrt(X*X+Y*Y+Z*Z)-(r0+(r1-r0)*t)},
  rough:(x,y,z)=>Math.sin(x*1.7+Math.sin(y*2.3+z)*1.3)*Math.sin(y*1.9+Math.sin(z*2.1+x)*1.2)*Math.sin(z*1.6+Math.sin(x*2.2+y)*1.4)};
function sculpt(f,b,c,us=2.2){ // surface nets: field on a grid → smooth skin with baked soft shading in the creases
  const nx=Math.ceil((b[3]-b[0])/c)+1,ny=Math.ceil((b[4]-b[1])/c)+1,nz=Math.ceil((b[5]-b[2])/c)+1,F=new Float32Array(nx*ny*nz),id=new Int32Array(nx*ny*nz).fill(-1),V=[],Q=[];
  let n=0;for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[n++]=f(b[0]+i*c,b[1]+j*c,b[2]+k*c);
  const X=1,Y=nx,Z=nx*ny,co=[0,X,Y,X+Y,Z,X+Z,Y+Z,X+Y+Z],ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=i+j*Y+k*Z;let m=0;for(let q=0;q<8;q++)if(F[o+co[q]]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,h=0;for(const[p,r]of ed){if(((m>>p)&1)===((m>>r)&1))continue;const u=F[o+co[p]],v=F[o+co[r]],t=u/(u-v);x+=(p&1)+((r&1)-(p&1))*t;y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;z+=(p>>2)+((r>>2)-(p>>2))*t;h++}id[o]=V.length/3;V.push(b[0]+(i+x/h)*c,b[1]+(j+y/h)*c,b[2]+(k+z/h)*c)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+j*Y+k*Z,s=F[o]<0;for(const[a,p,q]of[[X,Y,Z],[Y,Z,X],[Z,X,Y]]){if((F[o+a]<0)===s)continue;const A=id[o],B=id[o-p],C=id[o-p-q],D=id[o-q];if(A<0||B<0||C<0||D<0)continue;s?Q.push(A,B,C,A,C,D):Q.push(A,C,B,A,D,C)}}
  const N=V.length/3,nr=new Float32Array(N*3),ao=new Float32Array(N),e=c*.7;for(let i=0;i<N;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2];let a=f(x+e,y,z)-f(x-e,y,z),d=f(x,y+e,z)-f(x,y-e,z),g=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,d,g)||1;nr[i*3]=a/=l;nr[i*3+1]=d/=l;nr[i*3+2]=g/=l;ao[i]=clamp(.25+.75*f(x+a*.035,y+d*.035,z+g*.035)/.035,.16,1)}
  const L=Q.length,P=new Float32Array(L*3),M_=new Float32Array(L*3),U=new Float32Array(L*2),K=new Float32Array(L*3);
  for(let t=0;t<L;t+=3){let ax=0,ay=0,az=0;for(let q=0;q<3;q++){const v=Q[t+q];ax+=Math.abs(nr[v*3]);ay+=Math.abs(nr[v*3+1]);az+=Math.abs(nr[v*3+2])}for(let q=0;q<3;q++){const v=Q[t+q],i=t+q,x=V[v*3],y=V[v*3+1],z=V[v*3+2];P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;M_[i*3]=nr[v*3];M_[i*3+1]=nr[v*3+1];M_[i*3+2]=nr[v*3+2];const m=Math.max(ax,ay,az);U[i*2]=(m===ax?z:x)*us;U[i*2+1]=(m===ay?z:y)*us;K[i*3]=K[i*3+1]=K[i*3+2]=ao[v]}}
  const g=new THREE.BufferGeometry();for(const[k,a,w]of[['position',P,3],['normal',M_,3],['uv',U,2],['color',K,3]])g.setAttribute(k,new THREE.BufferAttribute(a,w));return g}
const Parts={};
const fingers=(x,y,z,d,s,curl)=>{for(let i=0;i<4;i++){const X=(-.03+i*.02)*1.05,l=[.8,.98,1,.84][i],a=Sc.bone(x,y,z,X,-.415,.004,X*1.12,-.415-.05*l*(1-curl*.55),.004+.036*curl,.0105,.0095),b=Sc.bone(x,y,z,X*1.12,-.415-.05*l*(1-curl*.55),.004+.036*curl,X*1.15,-.415-.05*l*(1-curl*.55)-.055*l*(1-curl*1.35),.012+.05*curl+.012*(1-curl),.0095,.0055);d=Sc.sm(d,Math.min(a,b),.014)}return Sc.sm(d,Sc.bone(x,y,z,s*.03,-.375,.01,s*.052,-.43,.032,.012,.007),.016)};
const BAKE={ // name: [formula, box, cell]
  torso:[(x,y,z)=>{const S=Sc;let d=S.ell(x,y,z,0,.33,-.03,.2,.2,.145);d=S.sm(d,S.ell(x,y,z,0,.02,0,.168,.16,.13),.12);d=S.sm(d,S.ell(x,y,z,.02,.5,-.1,.17,.11,.105),.09);d=S.sm(d,S.bone(x,y,z,-.235,.455,0,.235,.47,.0,.066,.064),.07);d=S.sm(d,S.bone(x,y,z,0,.5,0,0,.62,.125,.075,.056),.06);
    const a=Math.atan2(x,z+.02),lo=clamp((.42-y)*1.8,0,1);d-=.0095*Math.sin(a*9+y*7+Math.sin(y*11+x*8)*1.4)*(.35+lo);d-=.009*Math.sin((x*1.2+y)*34+Math.sin(x*21)*1.5)*Math.exp(-((y-.3)**2)/.03);return d-.004*S.rough(x*42,y*42,z*42)},[-.36,-.2,-.27,.36,.72,.24],.021],
  headB:[(x,y,z)=>{const S=Sc;let d=S.ell(x,y,z,0,.125,-.012,.086,.112,.104);d=S.sm(d,S.ell(x,y,z,.006,.028,.03,.056,.075,.062),.05);d=S.sm(d,S.bone(x,y,z,.012,.21,-.03,.05,.268,-.055,.034,.016),.05);d=S.sm(d,S.bone(x,y,z,0,.0,-.01,0,-.06,-.035,.06,.078),.035);
    d=S.sm(d,S.bone(x,y,z,0,.115,.085,.002,.075,.102,.011,.014),.024);d=S.sm(d,S.bone(x,y,z,-.05,.152,.07,.052,.146,.072,.013,.015),.022);for(const s of[-1,1]){d=S.cut(d,S.ell(x,y,z,s*.036,.118,.098,s>0?.024:.019,s>0?.021:.014,.034),.018);d=S.cut(d,S.ell(x,y,z,s*.06,.045,.07,.022,.036,.024),.035)}
    d=S.cut(d,S.ell(x,y,z,.004,.018,.1,.037,.0105+.012*clamp((x+.03)*9,0,1),.032),.012);const a=Math.atan2(x,z);d-=.0032*Math.sin(a*13+y*46+Math.sin(y*60)*.9);d-=.0036*Math.sin(y*85+Math.sin(a*5)*2.2)*clamp((.1-y)*9,0,1);return d-.0016*S.rough(x*110,y*110,z*110)},[-.14,-.16,-.16,.14,.32,.17],.0098],
  armU:[(x,y,z)=>{let d=Sc.bone(x,y,z,0,0,0,0,-.36,0,.066,.046);const a=Math.atan2(x,z);d-=.007*Math.sin(y*58+Math.sin(a*2+y*9)*2)*(1-Math.abs(y+.18)*2.2);return d-.0035*Sc.rough(x*50,y*50,z*50)},[-.1,-.42,-.1,.1,.08,.1],.0155],
  armL:[(x,y,z)=>hand0(x,y,z,-1,.35),[-.075,-.56,-.07,.075,.06,.09],.0088],
  armR:[(x,y,z)=>hand0(x,y,z,1,1),[-.075,-.5,-.07,.075,.06,.1],.0088],
  thigh:[(x,y,z)=>{let d=Sc.bone(x,y,z,0,.02,0,0,-.47,.01,.072,.054);const a=Math.atan2(x,z);d-=.0085*Math.sin(a*6+y*24+Math.sin(y*17)*1.2);return d},[-.13,-.55,-.13,.13,.13,.13],.02],
  shin:[(x,y,z)=>{const S=Sc;let d=S.bone(x,y,z,0,0,0,0,-.43,-.005,.045,.027);d=S.sm(d,S.ell(x,y,z,0,-.12,-.018,.044,.11,.042),.04);d=S.sm(d,S.bone(x,y,z,0,-.445,-.035,0,-.468,.1,.034,.024),.03);for(let i=0;i<5;i++)d=S.sm(d,S.bone(x,y,z,-.032+i*.016,-.47,.1,-.038+i*.019,-.478,.15-i*.004,.0115,.009),.012);return d-.0022*S.rough(x*70,y*70,z*70)},[-.08,-.52,-.1,.08,.06,.18],.0115],
  torsoS:[(x,y,z)=>{const S=Sc;let d=S.ell(x,y,z,0,.34,-.015,.158,.19,.108);d=S.sm(d,S.ell(x,y,z,0,.04,0,.13,.14,.1),.1);d=S.sm(d,S.bone(x,y,z,-.185,.475,0,.185,.475,0,.05,.05),.06);d=S.sm(d,S.bone(x,y,z,0,.5,0,.012,.67,.03,.05,.043),.04);const a=Math.atan2(x,z);d-=.005*Math.sin(a*8+y*14+Math.sin(y*19)*1.3);return d-.0025*S.rough(x*46,y*46,z*46)},[-.28,-.14,-.17,.28,.76,.17],.0185]
};
function hand0(x,y,z,s,curl){let d=Sc.bone(x,y,z,0,.01,0,0,-.33,0,.04,.024);d=Sc.sm(d,Sc.ell(x,y,z,.004,-.09,.006,.042,.11,.038),.03);d=Sc.sm(d,Sc.ell(x,y,z,0,-.375,.004,.038,.05,.017),.024);d-=.0022*Math.sin(Math.atan2(x,z)*5+y*16)*clamp(1+y*2,0,1);return fingers(x,y,z,d,s,curl)-.0012*Sc.rough(x*120,y*70,z*120)}
const bakePart=k=>Parts[k]||(Parts[k]=sculpt(BAKE[k][0],BAKE[k][1],BAKE[k][2]));
const bakeList=kind=>kind==='dadi'?[]:kind==='bhola'?['torso','headB','armU','armL','armR','thigh','shin']:['torsoS','armU','armL','armR','thigh','shin'];
function skinMat(k,c,o={}){const id='sk'+k+c;if(Mats[id])return Mats[id];const m=surf(k,Tex.get(k),{c,vc:1,two:o.two,sh:o.sh||6,sp:o.sp||0,b:o.b||1.2});delete m.defines.DUST;return Mats[id]=m}
// torn cloth: the real weave, with a ragged edge and holes cut out of it
function ragMat(k,c,seed){const id='rag'+k+c+seed;if(Mats[id])return Mats[id];const src=Tex.get(k).map.image,t=Tex.cutGet('rg'+k+seed,512,256,(g,w,h)=>{for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128)g.drawImage(src,x,y,128,128);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,.05)');q.addColorStop(1,'rgba(8,5,2,.72)');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=`rgba(${i%4?14:60},${i%4?9:8},6,.35)`;g.beginPath();g.ellipse(hash2(i+seed)*w,hash2(i+seed+9)*h,8+hash2(i)*30,6+hash2(i+4)*22,0,0,TAU);g.fill()}
    g.globalCompositeOperation='destination-out';for(let i=0;i<34;i++){const x=(i+hash2(i+seed)*.8)*w/33,d=h*(.1+hash2(i*3+seed)**2*.62),b=5+hash2(i+seed*2)*15;g.beginPath();g.moveTo(x-b,h+2);g.quadraticCurveTo(x-b*.2,h-d*.4,x+(hash2(i)-.5)*6,h-d);g.quadraticCurveTo(x+b*.3,h-d*.5,x+b,h+2);g.fill()}for(let i=0;i<9;i++){g.beginPath();g.ellipse(hash2(i+seed+31)*w,h*(.35+hash2(i+seed+33)*.5),3+hash2(i)*10,4+hash2(i+1)*16,hash2(i),0,TAU);g.fill()}});t.wrapS=THREE.RepeatWrapping;return Mats[id]=new THREE.MeshPhongMaterial({map:t,color:c,alphaTest:.5,side:2,shininess:3,specular:0})}
function rag(p,m,amp,n,rep=1){const g=new THREE.LatheGeometry(new THREE.SplineCurve(p.map(q=>new THREE.Vector2(q[0],q[1]))).getPoints(14),44),a=g.attributes.position,y0=p[p.length-1][1],y1=p[0][1];for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(z,x),d=clamp((y0-y)/(y0-y1),0,1),k=1+amp*(.2+d)*(Math.sin(t*n+y*5)*.6+Math.sin(t*(n-3)+2+y*8)*.5);a.setX(i,x*k);a.setZ(i,z*k*.8)}const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*rep,u.getY(i));g.computeVertexNormals();return M(g,m)}
const glowTex=()=>Tex.cutGet('eyeg',64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'rgba(255,255,255,.75)');g.addColorStop(.5,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
function makeKiller(kind){if(kind==='dadi')return makeDadi();
  const B=kind==='bhola',root=new THREE.Group(),bod=new THREE.Group();root.add(bod);
  const flesh=B?skinMat('pale',0x6a5444,{sh:18,sp:0x18110d,b:1}):skinMat('pale',0x8d8d84,{sh:16,sp:0x14140f}),cl=B?skinMat('cloth',0x5a4b38,{b:1.5}):skinMat('sheet',0x7e847e,{b:1.4}),pant=B?skinMat('cloth',0x43382b,{b:1.5}):skinMat('sheet',0x6a706a),mk=(k,m)=>M(bakePart(k),m),hipY=.98;
  const leg=[-1,1].map(s=>{const u=new THREE.Group(),k=new THREE.Group();u.add(mk('thigh',pant));k.position.y=-.48;k.add(mk('shin',flesh));u.add(k);u.position.set(s*(B?.105:.085),hipY,0);bod.add(u);return{u,k}});
  const torso=new THREE.Group();torso.position.y=hipY;bod.add(torso);torso.add(mk(B?'torso':'torsoS',cl));
  const sw=new THREE.Group();torso.add(sw);
  if(B){sw.add(rag([[.31,-.64],[.285,-.38],[.225,-.12],[.185,.08]],ragMat('cloth',0x6a5a44,3),.13,9),rag([[.25,-.5],[.23,-.3],[.2,.0]],ragMat('quilt',0x3a2c28,8),.12,7));
    const g=rag([[.275,.12],[.29,.24],[.278,.38],[.2,.52],[.09,.6]],ragMat('cloth',0x3a322c,5),.17,6);g.position.z=-.025;g.rotation.set(.1,.4,.1);torso.add(g);const r=M(new THREE.TorusGeometry(.18,.013,6,26),mat('plank'),0,.02,0,Math.PI/2);r.scale.y=.8;torso.add(r,cyl(.009,.006,.34,mat('plank'),.1,-.14,.135,6,.1,.08))}
  else{sw.add(rag([[.36,-.66],[.31,-.42],[.21,-.12],[.155,.06]],ragMat('sheet',0x8c928c,4),.1,9));const belt=M(new THREE.CylinderGeometry(.152,.158,.05,26,1,true),flatMat(0x2c0d0b),0,.07,0);belt.scale.z=.8;torso.add(belt)}
  const st=Tex.cutGet('bl',128,128,(c)=>{for(let i=0;i<34;i++){const a=hash2(i)*TAU,r=hash2(i+3)**2*50;c.fillStyle=`rgba(${58+hash2(i)*26},10,8,.8)`;c.beginPath();c.arc(64+Math.cos(a)*r,54+Math.sin(a)*r,3+hash2(i+7)*11,0,TAU);c.fill();if(i%4===0)c.fillRect(62+Math.cos(a)*r,54,3,40+hash2(i)*26)}});
  const stain=M(new THREE.PlaneGeometry(.26,.32),Mats.stain||(Mats.stain=new THREE.MeshPhongMaterial({map:st,transparent:true,depthWrite:false,shininess:4,specular:0,color:0x8a8080})),.03,.16,B?.158:.118);stain.castShadow=false;stain.rotation.x=B?-.16:0;torso.add(stain);
  const arm=[-1,1].map((s,i)=>{const u=new THREE.Group(),k=new THREE.Group(),up=mk('armU',cl);if(!B)up.scale.set(.74,1,.74);u.add(up);k.position.y=-.36;const f=mk(i?'armR':'armL',flesh);if(!B)f.scale.set(.86,1.06,.86);k.add(f);if(B){const c=rag([[.062,-.13],[.056,-.05],[.05,.03]],ragMat('cloth',0x6a5a44,3),.16,5,.4);k.add(c)}u.add(k);u.position.set(s*(B?.245:.19),B?.45:.47,0);torso.add(u);return{u,k,h:k}});
  const head=new THREE.Group();head.position.set(B?.0:.012,B?.6:.77,B?.165:.035);torso.add(head);const jaw=new THREE.Group(),eyes=[];
  const eye=(x,y,z,r,c)=>{const e=M(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:c}),x,y,z);e.castShadow=false;const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:B?0xff8418:0xff2a18,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));g.position.set(x,y,z+.012);g.scale.setScalar(r*17);head.add(e,g);eyes.push({e,g,c:new THREE.Color(c)})};
  if(B){head.add(mk('headB',skinMat('cloth',0x6d5434,{b:.7})));const dark=new THREE.MeshBasicMaterial({color:0x020101});for(const s of[-1,1]){const o=M(new THREE.SphereGeometry(.022,12,10),dark,s*.036,.118,.07);o.castShadow=false;head.add(o)}const mo=M(new THREE.SphereGeometry(.032,12,8),dark,.004,.018,.066);mo.scale.set(1.1,.5,.7);mo.castShadow=false;head.add(mo);
    eye(.036,.117,.086,.0062,0xd9a24a);eye(-.035,.116,.084,.0042,0xb8863c);
    const r=M(new THREE.TorusGeometry(.071,.0085,6,22),mat('plank'),0,-.045,-.018,Math.PI/2+.2);head.add(r);for(let i=0;i<7;i++){const x=-.036+i*.012,t=box(.0028,.028,.0028,flatMat(0x1c120a),x,.018+x*.1,.092-x*x*9);t.rotation.z=i%2?.4:-.35;head.add(t)}const d=M(new THREE.PlaneGeometry(.075,.1),Mats.stain,.03,.035,.108);d.castShadow=false;d.rotation.x=.1;head.add(d);head.scale.setScalar(1.12)}
  else{
    const g=new THREE.SphereGeometry(.145,48,40),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);y*=1.28;x*=.9;const w=1+.022*Math.sin(y*95+x*14);x*=w;z*=w;if(z>0){for(const s of[-1,1])z-=.04*Math.exp(-((x-s*.05)**2)/.0008-(y-.03)**2/.0006);z+=.028*Math.exp(-(x*x)/.0004-(y+.01)**2/.0018);z-=.06*Math.exp(-(x*x)/.0022-(y+.095)**2/.0004)}p.setXYZ(i,x,y+.05,z)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i)*2);head.add(M(g,mat('sheet',{c:0x77725f,b:1.5})));
    const mo=M(new THREE.SphereGeometry(.05,18,12),new THREE.MeshBasicMaterial({color:0x0a0202}),0,-.05,.092);mo.scale.set(1.25,.62,.5);jaw.add(mo);for(let i=0;i<9;i++)for(const v of[1,-1])jaw.add(M(new THREE.ConeGeometry(.0055,.022,5),flatMat(0x6e6648),-.042+i*.0105,-.05+v*.018,.112-Math.abs(i-4)*.0025,v>0?Math.PI:0));head.add(jaw);
    for(const s of[-1,1]){const e=M(new THREE.SphereGeometry(.026,12,10),new THREE.MeshBasicMaterial({color:0x080202}),s*.048,.078,.098);e.scale.set(1,.7,.5);head.add(e);eye(s*.048,.078,.112,.0065,0xff4030)}
    const cap=G3(box(.24,.09,.05,mat('sheet'),0,.24,.05),box(.09,.022,.006,flatMat(0xa01818),0,.245,.078),box(.022,.07,.006,flatMat(0xa01818),0,.245,.078));cap.rotation.x=-.15;head.add(cap);
    const ht=Tex.cutGet('hair',128,256,(c)=>{for(let i=0;i<170;i++){c.strokeStyle=`rgba(${10+i%14},${8+i%10},${8+i%8},1)`;c.lineWidth=1.6;const x=hash2(i)*128;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+hash2(i+1)*16-8,80,x+hash2(i+2)*26-13,160,x+hash2(i+3)*36-18,120+hash2(i+4)*136);c.stroke()}});const hm=Mats.hair||(Mats.hair=new THREE.MeshPhongMaterial({map:ht,alphaTest:.4,side:THREE.DoubleSide,shininess:30}));
    for(let i=0;i<11;i++){const a=.95+i*(TAU-1.9)/10,o=M(new THREE.PlaneGeometry(.13,.5),hm,Math.sin(a)*.135,-.05,Math.cos(a)*.13,0,a);head.add(o)}const c2=M(new THREE.SphereGeometry(.152,24,14,0,TAU,0,1.25),flatMat(0x0d0a09),0,.06,-.012);c2.scale.set(.95,1.2,1);head.add(c2);
    head.scale.setScalar(.92)}
  const wp=new THREE.Group();if(B){wp.add(cyl(.015,.019,.98,mat('wood'),0,.17,0,8));const q=new THREE.Shape();q.moveTo(0,-.045);q.lineTo(.13,-.12);q.quadraticCurveTo(.185,.01,.12,.135);q.lineTo(0,.045);const e=M(new THREE.ExtrudeGeometry(q,{depth:.012,bevelEnabled:true,bevelSize:.007,bevelThickness:.009,bevelSegments:1}),mat('steel',{sh:40,sp:0x555555}),.008,.58,-.006);wp.add(e,box(.05,.1,.045,mat('iron'),0,.58,0));wp.children.forEach(o=>o.rotation.y=o.rotation.y||0);const v=new THREE.Group();v.add(...wp.children.slice());v.rotation.y=-Math.PI/2;wp.add(v)}
  else for(const s of[-1,1]){const b=box(.022,.36,.008,mat('steel',{sh:80,sp:0x999999}),s*.02,.2,0);b.rotation.z=-s*.1;wp.add(b,M(new THREE.TorusGeometry(.035,.009,6,16),mat('steel',{sh:80}),s*.045,-.04,0))}
  wp.position.set(0,-.425,.032);arm[1].k.add(wp);
  // ghunghru: a red thread with brass bells on the left ankle
  const gh=new THREE.Group(),br=mat('brass',{sh:70,sp:0x997744});for(let r=0;r<2;r++){gh.add(M(new THREE.TorusGeometry(.044,.006,6,18),flatMat(0x6a1512),0,r*.028,0,Math.PI/2));for(let i=0;i<9;i++)gh.add(M(new THREE.SphereGeometry(.0115,8,6),br,Math.sin(i*TAU/9)*.05,r*.028-.008,Math.cos(i*TAU/9)*.05))}gh.position.y=-.37;gh.visible=false;leg[0].k.add(gh);
  head.traverse(o=>{o.receiveShadow=false});root.scale.setScalar(B?1.12:1.08);return{root,bod,torso,head,arm,leg,jaw,sw,wp,gh,eyes,kind,ph:0,swing:0,hy:0,hp:0,ty:0,tp:0,lt:0,mix:0,al:-2.77}}
// Walk with planted feet. Bhola drags a stiff right leg and an axe; Sister moves in small, too-even steps.
function poseKiller(K,sp,t,mode){if(K.kind==='dadi')return poseDadi(K,sp,t,mode);
  const B=K.kind==='bhola',dt=clamp(t-K.lt,0,.1);K.lt=t;const e=1-Math.exp(-7*dt),ch=mode==='chase',sl=mode==='sleep',a=clamp(sp/1.5,0,1.2),D=Math.sin(K.ph),q=K.ph;K.mix+=((ch?1:0)-K.mix)*e;const m=K.mix;
  for(let i=0;i<2;i++){const l=K.leg[i],p=q+(i?Math.PI:0),bad=B&&i===1,A=(bad?.27:.5)*a,h=sl?-.28-i*.12:-Math.sin(p)*A-(B?.1:.02),k=sl?.42+i*.2:(bad?.1:.22)+(bad?.16:.85)*Math.max(0,Math.cos(p))*a;l.u.rotation.set(h,0,bad?-.07*a:0);l.k.rotation.x=k;l.y=.48*Math.cos(h)+.46*Math.cos(h+k)}
  K.bod.rotation.x=sl?-Math.PI/2:0;if(sl)K.bod.position.set(0,.13,.92);else K.bod.position.set(Math.cos(q)*.022*a,Math.max(K.leg[0].y,K.leg[1].y)-.94,0);
  const br=Math.sin(t*(sl?1.9:2.1)),dip=B?Math.max(0,-Math.sin(q))*a:0;K.torso.rotation.set(sl?0:(B?.13+.1*m:.04+.14*m)+dip*.07+br*.012,sl?0:D*.1*a,sl?0:(B?.05:0)-dip*.13+D*.03*a);K.torso.scale.z=1+br*(sl?.035:.014);K.sw.scale.z=1+Math.abs(D)*.42*a;K.sw.rotation.set(-K.torso.rotation.x*.75+Math.sin(q*2+1)*.05*a,0,-K.torso.rotation.z*.7-D*.05*a);
  const tx=K.torso.rotation.x,s=clamp(K.swing,0,1),w=s<.45?Sm(s/.45):1,hit=s<.45?0:Sm(clamp((s-.45)/.22,0,1));
  const lu=lerp(-tx+D*.34*a,-1.15+Math.sin(t*5.3)*.1,m),lk=lerp(-.22,-.75+Math.sin(t*4.1)*.12,m);K.arm[0].u.rotation.set(sl?-.16:lu,sl?1.3:0,sl?-.2:-.1-.12*m);K.arm[0].k.rotation.x=sl?-1.42:lk;
  let ru=lerp(-tx+.2-D*.16*a,-1.0+Math.sin(t*3.7)*.06,m),rk=lerp(-.16,-1.05,m),al=lerp(B?-2.77:-2.9,B?-.35:1.35,m);if(s>0){ru=lerp(lerp(ru,-2.75,w),-.7,hit);rk=lerp(lerp(rk,-1.1,w),-.25,hit);al=lerp(lerp(al,-1.5,w),1.9,hit)}if(sl){ru=.05;rk=-.1;al=0}K.arm[1].u.rotation.set(ru,0,sl?.1:.12);K.arm[1].k.rotation.x=rk;K.wp.rotation.x=sl?3:al-(tx+ru+rk);
  // the head turns first, the body follows; now and then it twitches
  K.hy+=(clamp(K.ty,-1.3,1.3)-K.hy)*(1-Math.exp(-(ch?9:4.2)*dt));K.hp+=(K.tp-K.hp)*(1-Math.exp(-5*dt));const j=Math.floor(t*1.7),tw=hash2(j)>.8&&!sl?Math.sin((t*1.7-j)*Math.PI)*(hash2(j+3)-.5):0;K.head.rotation.set(sl?.1:(B?-.2:.02)-tx*.7+K.hp+(ch?Math.sin(t*17)*.02:0),sl?.5:K.hy+tw*.5,(sl?0:(B?.1:.34)+tw*.7));K.jaw.scale.y=sl?1.2+br*.25:ch?1.7+Math.sin(t*20)*.2:1;
  const f=sl?0:(Math.sin(t*23)*Math.sin(t*7.3)>.5?.35:1)*(.72+.28*Math.sin(t*3.1));for(let i=0;i<K.eyes.length;i++){const E=K.eyes[i],v=f*(i&&B?.7:1)*(ch?1.25:1);E.e.material.color.copy(E.c).multiplyScalar(clamp(v,.02,1));E.g.material.opacity=Math.min(1,v*1.1)}
}
// ---------- Dadi: the scanned model from dadi.js on 13 bones. The picture is hers, the walk is made here ----------
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
// A cold edge of light along her outline, so that hair, shoulder and sari show against a black corridor. Worked out in her own surface: no extra lamp.
const RIM={value:new THREE.Color(0,0,0)},VESH={value:0},VESHC={value:new THREE.Color(1,1,1)},
// her clothes change with the story: every red thread of the sari is dyed again, skin and hair stay as they are. x = how much, colour = the new cloth
rimPatch=s=>{s.uniforms.rimC=RIM;s.uniforms.veK=VESH;s.uniforms.veC=VESHC;s.fragmentShader='uniform vec3 rimC;uniform float veK;uniform vec3 veC;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float mx=max(q.g,q.b),r=smoothstep(.5,.72,(q.r-mx)/(q.r+.004)),l=dot(q,vec3(.45,.4,.15));diffuseColor.rgb=mix(q,veC*(l*2.6+.012),r*veK);}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float rq=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);totalEmissiveRadiance+=rimC*rq*rq*rq*(.45+.55*clamp((viewMatrix*vec4(0.,1.,0.,0.)).y*normal.y+.5,0.,1.));}')};
const dadiMat=(()=>{const D={ready:0,glow(v){D.m.emissive.setScalar(v);if(D.hd)D.hd.emissive.setScalar(v)}},tx=k=>{const t=new THREE.Texture(),im=new Image();t.flipY=false;if(k==='c')t.encoding=THREE.sRGBEncoding;im.onload=()=>{t.image=im;t.needsUpdate=true;D.ready=++n===3};im.src=(k==='e'?'data:image/png;base64,':'data:image/jpeg;base64,')+DADI[k];return t};let n=0;
  D.m=new THREE.MeshStandardMaterial({map:tx('c'),normalMap:tx('nm'),emissiveMap:tx('e'),emissive:0xffffff,color:0xf4ece4,roughness:.62,metalness:0,skinning:true,side:2});D.m.normalScale.set(.9,.9);D.m.onBeforeCompile=rimPatch;D.m.customProgramCacheKey=()=>'rim';Mats.dadi=D.m;return D})();
function dadiBuild(DADI,I32){const g=new THREE.BufferGeometry(),A=(k,a,n,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,z)),q=b64(DADI.p,Uint16Array),p=new Float32Array(q.length);for(let i=0;i<q.length;i++){const c=i%3;p[i]=DADI.mn[c]+(DADI.mx[c]-DADI.mn[c])*q[i]/65535}
  A('position',p,3);const m=b64(DADI.n,Int8Array),N=new Float32Array(m.length);for(let i=0;i<m.length;i++)N[i]=m[i]/127;A('normal',N,3);A('uv',b64(DADI.u,Uint16Array),2,true);A('skinIndex',b64(DADI.j,Uint8Array),4);A('skinWeight',b64(DADI.w,Uint8Array),4,true);
  // each foot, with its anklet, is turned round the ankle; then it hangs on a bone of its own (11 and 12) so that it can stay flat on the floor
  let ix=[b64(DADI.i,I32||Uint16Array),b64(DADI.i2||'',Uint16Array)].map(a=>Array.from(a));if(RIG.ulte)for(const s of[-1,1]){const wf=(x,y)=>x*s>0?clamp((.178-y)/.055,0,1):0,P=g.attributes.position,w=[];for(let i=0;i<P.count;i++)w.push(wf(P.getX(i),P.getY(i)));const r=ulteSkin(g.attributes,ix,w,new THREE.Vector3(s*.126,0,-.026),new THREE.Vector3(0,1,0),wf);for(const k in r.at)g.setAttribute(k,r.at[k]);ix=r.ix}
  {const a=g.attributes,P=a.position,I=a.skinIndex,W=a.skinWeight;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>.14)continue;const t=Math.round(255*clamp((.14-y)/.05,0,1)),l=P.getX(i)>0?1:0;I.setXYZW(i,l?9:7,11+l,0,0);W.setXYZW(i,255-t,t,0,0)}}
  g.setIndex(ix[0]);
  const f=new THREE.BufferGeometry();for(const k in g.attributes)f.setAttribute(k,g.attributes[k]);f.setIndex(ix[1]);g.userData.far=f;return g}
function dadiGeo(){return Parts.dadi||(Parts.dadi=dadiBuild(DADI))}
// The full-detail Dadi (87 thousand triangles, 4096 picture) comes in quietly after the game has started. Until then, and on weak phones, the light one plays.
const DadiHD={geo:null,state:0,warm:3,load(R,big){if(this.state)return;this.state=1;const s=document.createElement('script');s.src='dadihd.js';s.onerror=()=>{this.state=0;s.remove()};
  s.onload=()=>{const t=document.createElement('script');t.src='dadihd2.js';t.onerror=()=>{this.state=3;t.remove()};t.onload=()=>{const pic=(k,t,max)=>new Promise((ok,no)=>{const im=new Image();im.onerror=no;im.onload=()=>{let src=im;if(im.width>max){src=document.createElement('canvas');src.width=src.height=max;src.getContext('2d').drawImage(im,0,0,max,max)}const x=new THREE.Texture(src);x.flipY=false;x.anisotropy=8;x.needsUpdate=true;if(k==='c')x.encoding=THREE.sRGBEncoding;ok(x)};im.src=`data:image/${t};base64,`+DADIHD[k]});
    const mx=Math.min(R.capabilities.maxTextureSize,big?4096:2048);Promise.all([pic('c','jpeg',mx),pic('nm','jpeg',big?2048:1024),pic('e','png',1024),pic('o','jpeg',1024)]).then(async([c,n,e,o])=>{const m=new THREE.MeshStandardMaterial({map:c,normalMap:n,emissiveMap:e,emissive:0xffffff,roughnessMap:o,metalnessMap:o,color:0xf4ece4,roughness:1,metalness:1,envMapIntensity:1.4,skinning:true,side:2});m.onBeforeCompile=rimPatch;m.customProgramCacheKey=()=>'rim';
      // pictures go to the graphics chip one by one, so the game never stops for long
      for(const t of[c,n,e,o]){R.initTexture(t);await new Promise(r=>setTimeout(r,60))}this.geo=dadiBuild(DADIHD,Uint32Array);Parts.dadihd=this.geo;Mats.dadihd=dadiMat.hd=m;for(const k of['p','n','u','j','w','i','c','nm','e','o'])DADIHD[k]='';this.state=2}).catch(x=>{console.warn('HD Dadi:',x);this.state=3})};document.head.appendChild(t)};document.head.appendChild(s)}};
function makeDadi(){
  const root=new THREE.Group(),bone=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);p.add(b);return b},bod=bone(root,0,0,0),torso=bone(bod,0,.8,0),head=bone(torso,0,.52,-.01);
  const arm=[-1,1].map(s=>{const u=bone(torso,s*.19,.435,-.01),k=bone(u,s*.078,-.205,-.005);return{u,k,h:k}}),leg=[-1,1].map(s=>{const u=bone(bod,s*.1,.8,-.01),k=bone(u,s*.02,-.37,-.005),f=bone(k,s*.006,-.325,-.011);return{u,k,f}}),cloth=bone(torso,0,.36,-.06);
  root.updateMatrixWorld(true);const skel=new THREE.Skeleton([torso,head,arm[0].u,arm[0].k,arm[1].u,arm[1].k,leg[0].u,leg[0].k,leg[1].u,leg[1].k,cloth,leg[0].f,leg[1].f]),me=new THREE.SkinnedMesh(dadiGeo(),dadiMat.m);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;root.add(me);me.bind(skel,new THREE.Matrix4());
  const eyes=[-.0405,.0318].map(x=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xe8e2c8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));g.position.set(x,.141,.132);g.scale.setScalar(.07);head.add(g);return{g}});
  const st=Tex.cutGet('smk',64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.36)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),smoke=[0,1,2,3,4,5,6].map(()=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:st,color:0x000000,transparent:true,depthWrite:false,fog:false}));root.add(o);return o});
  root.scale.setScalar(1.06);return{me,smoke,root,bod,torso,head,arm,leg,cloth,skel,jaw:new THREE.Group(),sw:new THREE.Group(),wp:new THREE.Group(),gh:new THREE.Group(),eyes,kind:'dadi',ph:0,swing:0,hy:0,hp:0,ty:0,tp:0,lt:0,mix:0,sway:0}}
// Small dragging steps under the saree. When she hunts, both hands come up and she scurries.
// Her walk is broken on purpose: the right leg is good, the left one is stiff and dragged. Weight drops onto the bad side,
// seconds she stays in any one place (a room, the terrace, her bed)
const RUKNA=30;
// the body is thrown forward to catch up, and now and then she stops dead and her neck snaps over.
// K.jerk (0..1, from the brain) = frozen and twisted; K.lunge (1 = gathering, 2 = leaping).
function poseDadi(K,sp,t,mode){
  const dt=clamp(t-K.lt,0,.1);K.lt=t;const e=1-Math.exp(-7*dt),ch=mode==='chase',sl=mode==='sleep',a0=clamp(sp/1.05,0,1.25),q0=K.ph,q=q0+.42*Math.sin(q0*2-.5),D=Math.sin(q);K.mix+=((ch?1:0)-K.mix)*e;const m=K.mix,br=Math.sin(t*(sl?1.7:2.6));
  // Upright she does not walk: she hangs in the air, feet limp, and glides. On all fours, asleep, or bent down to look under a bed she is on the floor.
  const fly=sl||K.crawl||(K.cr||0)>.25||(K.peek||0)>.05&&K.low?0:1;K.hv=K.hv===undefined?fly:K.hv+(fly-K.hv)*(1-Math.exp(-(fly?1.9:12)*dt));const hv=Sm(clamp(K.hv,0,1)),a=a0*(1-.94*hv);
  // spring towards the twisted pose: very fast in, with a tremble while it holds
  const J=sl?0:K.jerk||0;K.jn=(K.jn||0)+(J-(K.jn||0))*(1-Math.exp(-(J?34:15)*dt));const jn=K.jn,js=K.js||1,tr=jn*(Math.sin(t*61)*.035+Math.sin(t*43)*.03);
  const L1=K.lunge===1?1:0,L2=K.lunge===2?1:0;K.l1=(K.l1||0)+(L1-(K.l1||0))*(1-Math.exp(-16*dt));K.l2=(K.l2||0)+(L2-(K.l2||0))*(1-Math.exp(-(L2?26:7)*dt));const l1=K.l1,l2=K.l2;
  // little shocks through the shoulders while she walks
  const pi=Math.floor(t*4.3),pp=!sl&&hash2(pi*1.7)>.8?Math.pow(1-(t*4.3-pi),3)*(hash2(pi)>.5?1:-1):0;
  let low=-9;for(let i=0;i<2;i++){const bad=i===0,p=q+(i?Math.PI:0);let h=sl?0:bad?-Math.sin(p)*.2*a-.02:-Math.sin(p)*.5*a-.07,k=sl?0:bad?.05+.1*Math.max(0,Math.cos(p))*a:.12+.85*Math.max(0,Math.cos(p))*a;h=lerp(h,i?-.95:.35,l2);k=lerp(k,i?.7:.25,l2);h-=l1*.45;k+=l1*.85;const l=K.leg[i];l.u.rotation.set(h,bad&&!sl?-.32*Math.min(1,a+.4):0,bad&&!sl?-.05:0);l.k.rotation.x=k;low=Math.max(low,.37*Math.cos(h)+(RIG.ulte&&!sl&&h+k<0?.325*Math.cos(h+k)+.105:.43*Math.cos(h+k)))}
  const drop=sl?0:Math.max(0,D);// weight on the bad leg
  K.bod.rotation.x=sl?-Math.PI/2:0;if(sl)K.bod.position.set(0,.17,.8);else K.bod.position.set(-.05*a*drop+Math.cos(q)*.02*a,low-.8-(RIG.ulte?.018:.05)*a*drop+l2*.1,l2*.1);
  const tx=sl?0:.17+.15*m+br*.015+a*(.1*Math.pow(Math.max(0,-D),2)-.03)+l1*.42+l2*.5;K.torso.rotation.set(tx+tr*.4,sl?0:D*.17*a-jn*js*.3+pp*.12,sl?0:(drop*.17-.03)*a+.03+jn*js*.26+pp*.05);
  if(hv>.01&&!sl){for(let i=0;i<2;i++){const l=K.leg[i],w=Math.sin(t*1.15+i*2.1)*.06;l.u.rotation.x=lerp(l.u.rotation.x,(i?.03:.17)+w+a0*.2,hv);l.u.rotation.y*=1-hv;l.k.rotation.x=lerp(l.k.rotation.x,(i?.2:.42)+Math.sin(t*.9+i)*.07+a0*.16,hv)}
    K.bod.position.y=lerp(K.bod.position.y,.235+Math.sin(t*1.45)*.034+Math.sin(t*.63)*.018,hv);K.bod.rotation.x=(.05+.16*a0)*hv*(1-l2);K.bod.rotation.z=Math.sin(t*.8)*.035*hv}else K.bod.rotation.z=0;
  const s=clamp(K.swing,0,1),w=s<.45?Sm(s/.45):1,hit=s<.45?0:Sm(clamp((s-.45)/.22,0,1));
  for(let i=0;i<2;i++){const sg=i?1:-1,o=i?1.7:0,A=K.arm[i];
    // the left arm hangs dead and swings late; the right one is drawn up, its hand picking at the air
    let u=lerp(i?-.52+Math.sin(t*1.3)*.05-D*.1*a+pp*.4:-tx*.7+.05+Math.sin(q-.9)*.22*a,-1.28+Math.sin(t*7.1+o)*.12-tx*.4,m),k=lerp(i?-1.05+Math.sin(t*9.3)*.06*(.4+a)+pp*.5:-.12,-.3+Math.sin(t*8.3+o)*.17,m),z=lerp(i?-.12:-.24,-.2,m);
    u=lerp(u,i?-.2:-1.5,jn*.55);k=lerp(k,i?-1.7:-.9,jn*.6);u=lerp(u,.55,l1);k=lerp(k,-1.5,l1);u=lerp(u,-1.95,l2);k=lerp(k,-.12,l2);z=lerp(z,-.34,l2);
    if(s>0){u=lerp(lerp(u,-2.25,w),-1.35,hit);k=lerp(lerp(k,-.7,w),-.35,hit);z=lerp(z,-.42,hit)}if(sl){u=-.1;k=-.2;z=-.28}A.u.rotation.set(u,0,sg*z);A.k.rotation.x=k}
  const pk=sl?0:K.peek||0;if(pk>.01){if(K.low){for(let i=0;i<2;i++){K.leg[i].u.rotation.x=lerp(K.leg[i].u.rotation.x,-1.35,pk);K.leg[i].k.rotation.x=lerp(K.leg[i].k.rotation.x,2.25,pk)}K.bod.position.y-=.53*pk;K.torso.rotation.x=lerp(K.torso.rotation.x,1.8,pk);for(let i=0;i<2;i++){K.arm[i].u.rotation.x=lerp(K.arm[i].u.rotation.x,-2.3,pk);K.arm[i].k.rotation.x=lerp(K.arm[i].k.rotation.x,-.15,pk)}}else K.torso.rotation.x+=.13*pk}
  // turned feet: the toes point back, so a leg that reaches forward would push them through the floor. The ankle gives way and the sole stays flat.
  for(const l of K.leg)l.f.rotation.x=!RIG.ulte?0:sl?-1.05:lerp(Math.max(0,-(l.u.rotation.x+l.k.rotation.x))*.95,-.85,hv);
  // the back cloth lags behind the body
  K.sway+=((sl?0:.1*a+.16*m+.3*l2+hv*(.1+.22*a0))-K.sway)*(1-Math.exp(-4*dt));K.cloth.rotation.set(sl?0:-tx*.55+Math.sin(q*2+.8)*.05*a+K.sway*.7,0,sl?0:-D*.1*a+Math.sin(t*1.1)*.012);
  // the head turns first and hangs to one side; when she jerks it snaps right over
  K.hy+=(clamp(K.ty,-1.05,1.05)-K.hy)*(1-Math.exp(-(ch?11:4)*dt));K.hp+=(K.tp-K.hp)*(1-Math.exp(-5*dt));const j=Math.floor(t*.55),f0=t*.55-j,tw=hash2(j)>.45&&!sl?Sm(clamp(f0*16,0,1))*Sm(clamp((1-f0)*9,0,1))*(hash2(j+3)>.5?1:-1):0;
  const jz=sl?0:.1+tw*.3*(1-jn)+jn*js*.82+tr+pp*.16-drop*.1*a+l1*.5;K.jz=jz;K.head.rotation.set(sl?0:-tx*.85+K.hp+(ch?Math.sin(t*19)*.03:0)+Math.abs(D)*.05*a,sl?.3:K.hy+jn*js*.18,jz);
  if(pk>.01){const w=Math.sin(t*1.15);K.head.rotation.set(lerp(K.head.rotation.x,K.low?-1.66:-.1,pk),lerp(K.head.rotation.y,w*.22,pk),lerp(K.head.rotation.z,K.low?.5:.34*Math.sin(t*.8+1),pk))}
  // All fours. She drops from two feet onto hands and feet, belly near the floor, elbows and knees out, and gallops: left hand with right foot.
  // The hands are placed on the floor by working the arm out backwards (two-bone IK), so they never float or sink.
  const cw=sl||pk>.4?0:K.crawl||0;K.cr=(K.cr||0)+(cw-(K.cr||0))*(1-Math.exp(-(cw?11:K.up||4.5)*dt));if(K.cr>.01){const c=Sm(clamp(K.cr*(1-.35*l2),0,1)),cp=K.cph=(K.cph||0)+(sp*4.1+(sp<.1?.8:0))*dt,g=clamp(sp/2,.12,1),X=1.5+Math.sin(cp*2)*.05*g-l1*.12;let lo=0;
    for(let i=0;i<2;i++){const p=cp+(i?0:Math.PI),h=-1.32-Math.sin(p)*.42*g-l1*.2+l2*.7,k=2.02-Math.cos(p)*.3*g-l2*.9,l=K.leg[i];l.u.rotation.x=lerp(l.u.rotation.x,h,c);l.u.rotation.y=lerp(l.u.rotation.y,(i?1:-1)*.35,c);l.u.rotation.z=lerp(l.u.rotation.z,(i?1:-1)*.3,c);l.k.rotation.x=lerp(l.k.rotation.x,k,c);l.f.rotation.x*=1-c;lo=Math.max(lo,.37*Math.cos(h)*.95+.43*Math.cos(h+k))}
    const hy=lo-.8+Math.abs(Math.sin(cp))*.05*g+l2*.16;K.bod.position.y=lerp(K.bod.position.y,hy,c);K.bod.position.x*=1-c;K.bod.position.z=lerp(K.bod.position.z,-.2,c);K.torso.rotation.set(lerp(K.torso.rotation.x,X,c),lerp(K.torso.rotation.y,Math.sin(cp)*.16*g,c),lerp(K.torso.rotation.z,Math.cos(cp)*.1*g,c));
    const sy=hy+.8+.435*Math.cos(X);for(let i=0;i<2;i++){const p=cp+(i?Math.PI:0),fw=.1+Math.sin(p)*.2*g+l2*.35,dn=sy-.035-Math.max(0,Math.cos(p))*.13*g-l2*.2,a1=.225,a2=.31,d=clamp(Math.hypot(fw,dn),.14,.525),f=Math.atan2(fw,dn),A1=Math.acos(clamp((a1*a1+d*d-a2*a2)/(2*a1*d),-1,1)),A2=Math.acos(clamp((a2*a2+d*d-a1*a1)/(2*a2*d),-1,1)),A=K.arm[i];A.u.rotation.set(lerp(A.u.rotation.x,-(f-A1)-X,c),0,lerp(A.u.rotation.z,(i?1:-1)*.42,c));A.k.rotation.x=lerp(A.k.rotation.x,-(A1+A2),c)}
    K.head.rotation.set(lerp(K.head.rotation.x,-1.42+Math.sin(t*19)*.05+K.hp,c),lerp(K.head.rotation.y,K.hy*.4,c),lerp(K.head.rotation.z,Math.sin(t*7.5)*.24+(K.js||1)*.18,c));K.cloth.rotation.x=lerp(K.cloth.rotation.x,-.5+Math.sin(cp*2+.6)*.1*g,c)}
  const f=sl?0:(Math.sin(t*23)*Math.sin(t*7.3)>.55?.4:1)*(.75+.25*Math.sin(t*3.1));K.fl=f;dadiMat.glow(f*(ch||jn>.3?1:.55));for(const E of K.eyes)E.g.material.opacity=f*(ch||jn>.3?.45:.16);
  // black smoke that clings to her and drifts up
  K.smoke.forEach((o,i)=>{const u=(t*(.16+i*.013)+i/K.smoke.length)%1,an=i*2.4+t*.35;o.visible=!sl;o.position.set(Math.sin(an)*(.24+u*.14),.12+u*(1.5-(K.cr||0)*.7),Math.cos(an)*(.2+u*.1)-.12-a*.12*u);o.scale.setScalar(.5+u*.75);o.material.opacity=Math.sin(u*Math.PI)*(.3+.16*m)*(.7+.3*f);o.material.rotation=an+u*2});
  if(RIG.ready&&!K.rig)RIG.attach(K);if(K.rig)RIG.pose(K,sp,dt,mode)
}
// Speed inside one limping step: quick on the good leg, slow while the bad one is dragged. LIMP keeps the average exactly 1, so the game is no harder or easier.
const limp=(ph,k)=>1+k*Math.sin(ph+Math.PI+.42*Math.sin(ph*2-.5)),LIMP=k=>{let s=0;for(let i=0;i<64;i++)s+=1/limp(i*TAU/64,k);return s/64},LW=LIMP(.62),LC=LIMP(.3);
const Sm=t=>t*t*(3-2*t);
// ---------- brain ----------
function killerBrain(G,cfg){
  const dadi=cfg.kind==='dadi',W=G.W,K=makeKiller(cfg.kind),b={K,cfg,root:K.root,kind:cfg.kind,x:0,z:0,dir:0,st:'patrol',path:null,pi:0,goal:null,wait:0,seen:0,lose:0,stun:0,on:false,re:0,last:null,sp:0,stepT:0,stuck:0,awake:0,nextNap:cfg.nap*.6,sleepT:0,react:0,ear:null,earT:0,scr:0};K.root.visible=false;W.scene.add(K.root);
  let rah=null;const Z=W.aas,go=(x,z)=>{if(Z&&Z.on(x,z,.2))[x,z]=Z.gate;if(rah&&rah.safe(x))[x,z]=(W.plan.rah||RAH).door;b.path=W.nav.path(b.x,b.z,x,z,W.plan.ghost);b.gd=null;b.pi=0;b.goal=[x,z];return!!b.path&&b.path.length>0};
  b.place=(x,z)=>{b.dwell=b.trip=0;b.x=x;b.z=z;b.on=true;K.root.visible=true;b.path=null;b.st='patrol';b.wait=1;b.stun=0;b.lose=0;b.seen=0;b.awake=0;b.nap=0;b.react=0;b.ear=null;b.lg=0;b.lc=1;b.jt=rand(2,5);b.jh=b.jb=0;b.dz=0;K.lunge=K.jerk=K.crawl=K.cr=0};
  const crawl=dadi&&cfg.crawl;
  b.off=()=>{b.on=false;K.root.visible=false};
  const NAP=G.S.nap||{at:[0,0],bed:[0,0,0,0],feet:[0,0,0]};if(!G.S.nap)b.nextNap=1e9;if(dadi&&W.plan.slope&&!W.plan.norah){rah=b.rah=dadiRah(G,b,cfg,go);cfg.nap*=1.6;b.nextNap=cfg.nap*.6} // two floors to walk now, so she lies down less often
  // the director's hand: walk to a place, but not through the door `no`
  b.send=(x,z,no)=>{if(!go(x,z))return false;b.dwell=0;b.trip=1;if(no&&b.path.some(p=>p[2]===no)){b.path=null;return false}return true};
  // called to a place: she comes at a hurry, on foot, by the stairs if need be
  b.call=(x,z)=>{if(b.st==='sleep')b.wake();b.stun=0;b.wait=0;b.nap=0;if(go(x,z)){b.st='hunt';b.lookN=1}};
  // Asleep, only something close or loud reaches the ears.
  b.wake=(x,z)=>{b.st='patrol';b.sleepT=0;b.nextNap=cfg.nap*rand(.8,1.3);b.awake=0;[b.x,b.z]=NAP.at;b.wait=1.1;G.woke()};
  b.hear=(x,z,r,loud)=>{if(!b.on||b.stun>0||b.st==='chase'||b.st==='bahar'||Z&&Z.on(x,z))return;if(rah&&rah.safe(x)&&r<15)return;let d=Math.hypot(x-b.x,z-b.z)*(1/cfg.ears);if(b.st==='sleep'){if(d>r*.5)return;b.wake()}if(d<r){if(rah&&!rah.safe(x)){rah.camp=0;rah.hold=0}b.ear=[x,z];b.earT=2.6;if(b.st!=='hunt')b.react=.55;b.nap=0;b.wait=0;if(go(x+rand(-.4,.4),z+rand(-.4,.4))){if(b.st!=='hunt')G.alert(1);b.st='hunt';b.lookN=0}}};
  b.stunFor=t=>{b.lg=0;K.lunge=K.jerk=0;if(b.st==='sleep')b.wake();b.stun=t;b.nap=0;b.st='patrol';b.path=null};
  function nextPatrol(){if(rah){if(!rah.next())b.wait=1;return}let rs=W.rooms.filter(r=>!r.stair&&r.id!=='AAS'&&(r.id!==W.plan.sealed||!W.doors[W.plan.sealedDoor]?.lock)),r;if(W.plan.slope){const f=W.hy(G.P.x,G.P.z),mine=W.hy(b.x,b.z),near=rs.filter(r=>Math.abs(W.hy(r.x+r.w/2,r.z+r.d/2)-(Math.random()<.62?f:mine))<1);if(near.length)rs=near}if(Math.random()<cfg.scent){const p=G.P;r=rs.slice().sort((a,c)=>Math.hypot(a.x+a.w/2-p.x,a.z+a.d/2-p.z)-Math.hypot(c.x+c.w/2-p.x,c.z+c.d/2-p.z))[Math.random()*3|0]}else r=rs[Math.random()*rs.length|0];for(let i=0;i<8;i++)if(go(r.x+rand(.6,r.w-.6),r.z+rand(.6,r.d-.6)))return;b.wait=1}
  b.update=(dt,t)=>{
    if(!b.on)return;const P=G.P,dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz);
    if(b.stun>0){b.stun-=dt;b.sp=0;K.root.position.set(b.x,W.hy(b.x,b.z),b.z);poseKiller(K,0,t,'walk');K.torso.rotation.x=.7;K.head.rotation.x=.35;K.arm[0].u.rotation.x=K.arm[1].u.rotation.x=-2;K.arm[0].k.rotation.x=K.arm[1].k.rotation.x=-1.9;return}
    if(b.st==='sleep'){b.sleepT-=dt;b.sp=0;b.seen=0;const N=NAP.bed;K.root.position.set(N[0],N[2]+W.hy(N[0],N[1]),N[1]);K.root.rotation.y=N[3];poseKiller(K,0,t,'sleep');G.snore(dt,d);if(b.sleepT<=0)b.wake();return}
    if(rah)rah.tick(dt);
    // WAIT_OUTSIDE: you are in the safe place. She comes as far as the line, stands and looks, then turns round and goes.
    if(G.aas&&(b.st==='chase'||b.st==='hunt'||b.st==='search')){const c=b.st==='chase';b.st='bahar';b.seen=0;b.lose=0;b.wait=0;b.lg=0;K.lunge=0;b.peek=0;P.sniff=0;b.bw=0;b.bt=rand(4.5,7.5);b.bs=0;b.path=null;if(c)G.alert(0);G.dang=0;if(d<16)go(Z.gate[0],Z.gate[1]);else b.bt=0}
    if(b.st==='bahar'){b.bw+=dt;b.seen=0;if(!G.aas){b.st='search';b.lookN=1;b.wait=.35;b.path=null}else if(!b.path||b.pi>=b.path.length||b.bw>11){b.wait=.2;b.bt-=dt;const w=Math.atan2(dx,dz);b.dir+=Math.atan2(Math.sin(w-b.dir),Math.cos(w-b.dir))*Math.min(1,dt*3);if(!b.bs&&d<5){b.bs=1;Snd.rasp(.9,.7)}if(b.bt<=0){b.st='patrol';b.wait=0;b.path=null;G.nir.leave()}}}
    // Wherever she has gone she stays: at least half a minute in one place, so there is time to finish a task somewhere else.
    // Only a sound, or seeing you, takes her away sooner. If you are shut in a cupboard right beside her she does not keep you there so long.
    if(b.st!=='patrol'||G.F.free)b.dwell=b.trip=0;else if(b.dwell>0){b.dwell-=dt;if(P.hidden&&d<6&&b.dwell>1&&b.dwell<b.dw0-8)b.dwell=0}
    // a quiet stretch makes him tired: he goes to his bed, unless something is going on
    if(b.st==='patrol'&&!G.F.free){b.awake+=dt;if(!b.nap&&!(b.dwell>0)&&!(rah&&rah.hold>0)&&G.S.nap&&b.awake>b.nextNap&&b.seen<.2&&go(NAP.at[0],NAP.at[1])){b.nap=1;b.wait=0}if(b.nap&&Math.hypot(b.x-NAP.at[0],b.z-NAP.at[1])<.55){b.nap=0;b.st='sleep';b.sleepT=Math.max(RUKNA,cfg.sleep*rand(.85,1.2));b.path=null;b.wait=0;G.slept();return}}else b.nap=0;
    // sight
    const low=rah&&rah.safe(P.x);let vis=false;if(!P.hidden&&!G.safe&&!G.aas&&!low){let R=cfg.sight*(P.crouch?.65:1);if(cfg.light)R=P.torch?cfg.light:2.6;const an=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-b.dir),Math.cos(Math.atan2(dx,dz)-b.dir)));if(d<R&&(an<1.05||d<1.3)&&sees(W,b.x,b.z,P.x,P.z))vis=true}
    b.seen=clamp(b.seen+(vis?dt*(d<3?5:2.2):-dt),0,1);
    if(b.seen>=.95&&b.st!=='chase'){b.st='chase';b.re=0;G.alert(2)}
    // the drop: a third of a second in which her bones crack and she is down on all fours
    if(crawl){const c=b.st==='chase',w=c||G.S.always&&G.S.always(G.F)?1:0,n=c&&!b.cw;b.cw=c;if(n){b.dz=.4;b.lc=Math.max(b.lc,1.6);G.girna&&G.girna(d)}K.crawl=w;b.dz=Math.max(0,(b.dz||0)-dt)}
    if(b.st==='chase'){b.wait=0;
      const saw=P.hidden&&P.hidSeen;if(vis){b.lose=0;b.last=[P.x,P.z]}else if(saw){b.lose=0;b.last=P.back}else b.lose+=dt;b.re-=dt;if(b.re<=0){b.re=.3;const T=b.lose<1.3&&!P.hidden?[P.x,P.z]:b.last||[P.x,P.z];if(!go(T[0],T[1])&&!b.path)b.lose=9}
      if(saw&&Math.hypot(P.back[0]-b.x,P.back[1]-b.z)<1.1){return G.caught()}
      if(b.lose>cfg.memory||(b.lose>1.3&&(!b.path||b.pi>=b.path.length))){b.st='search';b.wait=1.4;b.lookN=cfg.looks;b.path=null;G.alert(0)}
      if(d<1.02&&!P.hidden&&!low&&sees(W,b.x,b.z,P.x,P.z))return G.caught();
    }else if(b.wait>0){b.wait-=dt;b.dir+=Math.sin(t*1.5)*dt*.9}
    else if(!b.path||b.pi>=b.path.length){if(b.st==='hunt'){b.st='search';b.wait=2;b.lookN=cfg.looks}else if(b.st==='search'&&b.lookN-->0){for(let i=0;i<6;i++)if(go(b.x+rand(-3,3),b.z+rand(-3,3)))break;b.wait=rand(.4,1.2)}else if(b.nap){b.nap=0;b.awake=b.nextNap-8}else if(b.dwell>0){
        // she shuffles about where she is, never further than a few steps
        b.path=null;const q=b.spot;for(let i=0;i<6;i++){const x=q[0]+rand(-1.5,1.5),z=q[1]+rand(-1.5,1.5);if(sees(W,q[0],q[1],x,z)&&go(x,z)&&b.path.length*W.nav.C<4)break;b.path=null}b.wait=rand(3,7)}
      else if(b.trip&&b.st==='patrol'){b.trip=0;b.dwell=b.dw0=RUKNA+[8,3,0][cfg.di||0]*Math.random();b.spot=[b.x,b.z];b.path=null;b.wait=rand(3,6)}
      else{b.st='patrol';b.path=null;nextPatrol();b.trip=b.path?1:0;b.wait=rand(.3,2)}}
    if(b.st==='search'&&P.hidden&&!P.hidSeen&&!P.sniff&&d<6&&Math.random()<dt*.5){P.sniff=1;if(go(P.back[0],P.back[1]))b.wait=0}else if(P.sniff===1&&P.hidden&&Math.hypot(P.back[0]-b.x,P.back[1]-b.z)<.6){P.sniff=2;b.wait=3.1;b.peek=1;b.path=null;b.dir=Math.atan2(P.x-b.x,P.z-b.z)}
    // the leap: she sees you, is close, gathers herself for a third of a second, then flies. If you were already running she misses and has to catch her breath.
    b.lc-=dt;if(b.lg){b.lt-=dt;if(b.lt<=0){if(b.lg===1){b.lg=2;b.lt=.5;b.re=0;G.lunge(2,d)}else if(b.lg===2){b.lg=3;b.lt=.95}else{b.lg=0;b.lc=rand(3.5,6)}}if(b.st!=='chase')b.lg=0}
    else if(b.st==='chase'&&vis&&d<2.9&&d>1.25&&b.lc<=0&&!(b.stuck>0)){b.lg=1;b.lt=.32;G.lunge(1,d)}
    K.lunge=b.lg===3?0:b.lg;
    // Dadi alone: every few seconds she stops dead, twists, and then hurries to make up for it
    if(dadi){if(b.jh>0){b.jh-=dt;if(b.jh<=0){K.jerk=0;b.jb=b.jl*1.15}}else if(b.jb>0)b.jb-=dt;else if(b.st!=='chase'&&!b.peek&&!(b.wait>0&&b.st==='patrol'&&d>9)&&(b.jt-=dt)<=0){b.jt=rand(2.4,6.5);b.jh=b.jl=rand(.35,.85);K.jerk=1;K.js=Math.random()<.5?-1:1;G.jerked(d)}if(b.st==='chase'||b.peek)b.jh=b.jb=K.jerk=0}
    // walk
    b.react=Math.max(0,b.react-dt);let v=0,hd=0;if(b.react<=0&&b.path&&b.pi<b.path.length&&!(b.wait>0)){let[tx,tz,dr]=b.path[b.pi];v=b.st==='chase'?cfg.run:b.st==='hunt'||b.st==='bahar'?cfg.walk*1.45:cfg.walk;if(K.crawl&&b.st!=='chase')v*=1.4;if(dr&&!dr.arch&&!dr.want){if(dr.lock){if(b.gd!==dr){b.gd=dr;G.ghostGate(dr)}}else if(G.thaam&&G.thaam(dr)){hd=1;b.re=Math.max(b.re,.2)}else{G.killerDoor(dr);b.stuck=.45}}if(dadi)v*=b.jh>0?0:(K.crawl?b.st==='chase'?limp(K.ph,.3)*LC:limp(K.ph,.62)*LW:1+.14*Math.sin(t*1.3))*(b.jb>0?1.87:1);if(crawl&&b.st==='chase'){v=cfg.run*(cfg.fast||1)*(G.S.gussa?G.S.gussa(G.F):1)*(1.03+.2*Math.sin(t*2.6));if(b.dz>0)v=0;else if(G.S.angel&&!F_soft(G))v=G.dark?cfg.run*3.6:0}if(G.S.angel)b.lg=0;if(b.lg===1)v=0;else if(b.lg===2)v=cfg.run*2.25;else if(b.lg===3)v*=.3;if(hd)v=0;if(b.stuck>0){b.stuck-=dt;v*=.1}const ex=tx-b.x,ez=tz-b.z,l=Math.hypot(ex,ez);if(l<.14)b.pi++;else{const m=Math.min(l,v*dt);b.x+=ex/l*m;b.z+=ez/l*m;if(Z&&Z.on(b.x,b.z,.3)){b.x-=ex/l*m;b.z-=ez/l*m;if(Z.on(b.x,b.z,.3))[b.x,b.z]=Z.gate;b.path=null}const w=Math.atan2(ex,ez);b.dir+=Math.atan2(Math.sin(w-b.dir),Math.cos(w-b.dir))*Math.min(1,dt*8)}}
    b.sp=lerp(b.sp,v,Math.min(1,dt*(dadi?18:8)));K.ph+=b.sp*dt*(b.lg===2?.45:1)*(cfg.kind==='bhola'?3.55:cfg.kind==='dadi'?5.4:4.1);b.stepT+=b.sp*dt;if(b.stepT>(cfg.kind==='bhola'?.88:K.crawl?.5:cfg.kind==='dadi'?.58:.76)){b.stepT=0;b.odd=!b.odd;G.killerStep(d,dx,dz,b.odd)}
    // looking into a hiding place: she leans in to the crack of the cupboard, or bends right down to the floor
    if(b.peek&&(!(b.wait>0)||!P.hidden||b.st==='chase'))b.peek=0;K.peek=(K.peek||0)+((b.peek||0)-(K.peek||0))*(1-Math.exp(-dt*(b.peek?2.4:5)));K.low=P.hidden?P.hidden.k==='bed':K.low;let px=0,pz=0;
    if(K.peek>.01&&P.hidden){const h=P.hidden,o=K.low?1.62:1.02;px=(h.x+h.ox*o-b.x)*K.peek;pz=(h.z+h.oz*o-b.z)*K.peek;b.dir=Math.atan2(-h.ox,-h.oz)}
    K.root.position.set(b.x+px,W.hy(b.x,b.z),b.z+pz);K.root.rotation.y=b.dir;// eyes on the player if he sees him, else on the last sound, else a slow sweep
    b.earT-=dt;let ex=0,ez=0,on=0;if(vis||b.st==='chase'||b.st==='bahar'){ex=P.x;ez=P.z;on=1}else if(b.ear&&b.earT>0){ex=b.ear[0];ez=b.ear[1];on=1}if(on){const a=Math.atan2(ex-b.x,ez-b.z)-b.dir;K.ty=Math.atan2(Math.sin(a),Math.cos(a));K.tp=vis?.05:0}else{K.ty=Math.sin(t*.55)*.55+Math.sin(t*.23)*.35;K.tp=0}
    K.swing=b.st==='chase'&&d<2&&vis?Math.min(.45,K.swing+dt*1.1):Math.max(0,K.swing-dt*1.5);
    // under the dying lamps she only moves while it is dark. In the light she is a picture of herself, closer than before.
    if(G.S.angel&&b.st==='chase'&&!F_soft(G)&&!(b.dz>0)&&K.cr>.9&&!G.dark){b.ft=b.ft||t;poseKiller(K,0,b.ft,'chase');return}b.ft=0;
    poseKiller(K,b.sp,t,b.st==='chase'?'chase':'walk');
  };return b}
const F_soft=G=>!!G.softA;
