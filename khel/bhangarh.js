// bhangarh.js — the outside of Part 2 and its stone figures, in the manner of the ruined fort town of Bhangarh in Rajasthan:
// the roofless bazaar, a tall gate, a temple tower, and the palace rising in terraces against the hills. The story told here is invented.
const Murat={
  // dancer: weight on one leg, hip pushed out, one arm over the head
  apsara:[(x,y,z)=>{const S=Sc,sk=clamp((.86-y)/.8,0,1),a=Math.atan2(x-.03,z);
    let d=S.ell(x,y,z,.035,.84,-.005,.158,.12,.122);d=S.sm(d,S.bone(x,y,z,.03,.86,0,-.012,1.06,0,.108,.088),.07);d=S.sm(d,S.ell(x,y,z,-.018,1.14,.004,.122,.12,.093),.06);for(const s of[-1,1])d=S.sm(d,S.ell(x,y,z,-.018+s*.052,1.14,.066,.052,.05,.044),.03);
    d=S.sm(d,S.bone(x,y,z,-.155,1.235,-.01,.13,1.25,-.01,.045,.045),.05);d=S.sm(d,S.bone(x,y,z,-.012,1.24,-.01,-.008,1.37,.006,.044,.038),.03);
    // legs under a long pleated skirt
    let l=S.bone(x,y,z,.09,.8,.01,.115,.42,.075,.088,.064);l=S.sm(l,S.bone(x,y,z,.115,.42,.075,.1,.07,.0,.064,.044),.03);let q=S.bone(x,y,z,-.03,.8,0,-.055,.42,.02,.086,.062);q=S.sm(q,S.bone(x,y,z,-.055,.42,.02,-.07,.07,.0,.062,.044),.03);l=S.sm(l,q,.11);l-=.0055*Math.sin(a*17+y*3)*sk*clamp((y-.08)*9,0,1);d=S.sm(d,l,.05);
    d=S.sm(d,S.bone(x,y,z,.1,.035,.0,.13,.025,.11,.034,.024),.03);d=S.sm(d,S.bone(x,y,z,-.07,.035,0,-.11,.025,.1,.034,.024),.03);
    // arms
    let r=S.bone(x,y,z,.135,1.245,-.01,.315,1.4,.015,.041,.034);r=S.sm(r,S.bone(x,y,z,.315,1.4,.015,.16,1.63,.05,.033,.023),.02);r=S.sm(r,S.bone(x,y,z,.155,1.64,.05,.06,1.7,.06,.022,.011),.02);let e=S.bone(x,y,z,-.155,1.23,-.01,-.315,1.03,.0,.041,.034);e=S.sm(e,S.bone(x,y,z,-.315,1.03,0,-.155,.9,.085,.033,.023),.02);e=S.sm(e,S.ell(x,y,z,-.13,.885,.095,.045,.022,.03),.02);d=S.sm(d,Math.min(r,e),.022);
    // ornaments: girdle with hanging strings, necklace, bangles, anklets
    const R=Math.hypot(x-.033,z),g=Math.abs(y-.905+.02*Math.cos(a))-.016;d=Math.min(d,Math.max(d-.013,g));d=Math.min(d,Math.max(d-.011,Math.abs(y-.868+.035*Math.abs(Math.sin(a*4)))-.008));d=Math.min(d,Math.max(d-.009,Math.abs(y-1.235+z*.55)-.009,Math.abs(x+.015)-.1));for(const Y of[.105,.13])d=Math.min(d,Math.max(l-.01,Math.abs(y-Y)-.007));for(let i=0;i<3;i++){d=Math.min(d,Math.max(r-.008,Math.abs(y-1.545-i*.026)-.007));d=Math.min(d,Math.max(e-.008,Math.abs(y-.945-i*.024)-.007,x+.17))}
    // scarf falling on both sides
    for(const s of[-1,1])d=S.sm(d,S.bone(x,y,z,s*.2+.03,.92,-.02,s*.27+.03,.2,.0,.02,.034)-.004*Math.sin(y*46),.014);return d},[-.44,-.03,-.2,.44,1.76,.24],.0155],
  sir:[(x,y,z)=>{const S=Sc,A=Math.abs(x),a=Math.atan2(x,z);let d=S.ell(x,y,z,0,.115,-.008,.077,.098,.088);d=S.sm(d,S.ell(x,y,z,0,.058,.026,.05,.05,.052),.04);d=S.sm(d,S.bone(x,y,z,0,.0,-.01,0,-.05,-.012,.036,.038),.03);
    d=S.sm(d,S.bone(x,y,z,0,.118,.074,0,.085,.093,.0085,.0115),.013);d=S.cut(d,S.ell(A,y,z,.032,.113,.094,.022,.0125,.02),.012);d=S.sm(d,S.ell(A,y,z,.032,.112,.07,.017,.0095,.0125),.004);d=Math.min(d,S.bone(A,y,z,.013,.132,.079,.052,.133,.063,.0035,.0022));
    d=S.sm(d,S.ell(x,y,z,0,.058,.076,.022,.0062,.0095),.005);d=S.sm(d,S.ell(x,y,z,0,.048,.075,.017,.0062,.0095),.005);d=S.sm(d,S.ell(x,y,z,0,.026,.064,.017,.014,.014),.012);d=Math.min(d,S.ell(x,y,z,0,.148,.079,.007,.009,.006));
    d=S.sm(d,S.ell(A,y,z,.079,.1,-.006,.011,.027,.017),.008);d=Math.min(d,S.ell(A,y,z,.086,.055,-.002,.015,.018,.015));
    // hair in fine combed lines, a bun, a tall jewelled crown
    const h=S.ell(x,y,z,0,.138,-.022,.083,.092,.09)-.002*Math.sin(a*26+y*8);d=S.sm(d,Math.max(h,z-.045-(y-.15)*.4),.004);d=S.sm(d,S.ell(x,y,z,0,.13,-.115,.052,.052,.042),.012);
    const c=.074-(y-.18)*.36,rr=Math.hypot(x,z+.012);d=Math.min(d,Math.max(rr-c-.006*Math.abs(Math.sin(a*7+y*0))-.004*Math.sin(y*150),.172-y,y-.32));return d},[-.12,-.075,-.18,.12,.35,.13],.0075],
  // seated lion with a bristling collar
  singh:[(x,y,z)=>{const S=Sc,A=Math.abs(x);let d=S.ell(x,y,z,0,.27,-.2,.17,.23,.24);d=S.sm(d,S.bone(x,y,z,0,.3,-.12,0,.62,.08,.17,.15),.1);d=S.sm(d,S.ell(x,y,z,0,.55,.13,.15,.18,.12),.07);
    d=S.sm(d,S.bone(A,y,z,.1,.5,.13,.105,.05,.2,.066,.05),.04);d=S.sm(d,S.ell(A,y,z,.105,.035,.25,.062,.04,.085),.03);for(let i=-1;i<2;i++)d=S.sm(d,S.ell(A,y,z,.105+i*.034,.03,.315,.017,.024,.024),.01);
    d=S.sm(d,S.ell(A,y,z,.17,.2,-.16,.075,.17,.17),.04);d=S.sm(d,S.bone(A,y,z,.18,.05,-.12,.185,.04,.12,.05,.042),.04);
    let h=S.ell(x,y,z,0,.83,.13,.125,.13,.125);h=S.sm(h,S.ell(x,y,z,0,.785,.25,.078,.062,.075),.05);h=S.sm(h,S.ell(A,y,z,.038,.795,.3,.036,.032,.032),.02);h=S.sm(h,S.ell(x,y,z,0,.83,.315,.026,.018,.016),.012);h=S.cut(h,S.ell(x,y,z,0,.728,.29,.055,.026,.075),.015);h=S.sm(h,S.ell(x,y,z,0,.692,.24,.054,.022,.07),.02);h=Math.min(h,S.bone(A,y,z,.034,.765,.305,.033,.728,.31,.0085,.003),S.bone(A,y,z,.03,.7,.292,.029,.728,.296,.007,.003));
    h=S.cut(h,S.ell(A,y,z,.052,.862,.235,.03,.022,.026),.014);h=S.sm(h,S.ell(A,y,z,.052,.86,.222,.022,.02,.022),.005);h=S.sm(h,S.bone(A,y,z,.02,.888,.24,.085,.9,.2,.014,.01),.014);h=S.sm(h,S.ell(A,y,z,.098,.945,.1,.034,.044,.02),.02);d=S.sm(d,h,.05);
    // mane in rows of curls
    const a=Math.atan2(x,y-.8),R=Math.hypot(x,y-.8);let m=S.ell(x,y,z,0,.78,.05,.2,.225,.12);m-=.014*Math.sin(a*13+Math.floor(R*17)*1.6)*Math.sin(R*62);d=S.sm(d,m,.02);d=S.sm(d,S.bone(x,y,z,.16,.08,-.36,.25,.42,-.34,.026,.022),.03);return S.sm(d,S.ell(x,y,z,.25,.46,-.33,.04,.06,.04),.02)},[-.33,-.03,-.5,.33,1.04,.4],.019],
  // standing elephant with a cloth and a bell
  gaj:[(x,y,z)=>{const S=Sc,A=Math.abs(x);let d=S.ell(x,y,z,0,.86,-.2,.34,.35,.55);let cl=d;for(const Z of[.14,-.54])d=S.sm(d,S.bone(A,y,z,.2,.7,Z,.205,.1,Z,.135,.105),.08);for(const Z of[.14,-.54])d=S.sm(d,S.ell(A,y,z,.205,.045,Z+.02,.13,.06,.13),.03);
    d=S.sm(d,S.ell(x,y,z,0,1.12,.36,.215,.24,.22),.12);d=S.sm(d,S.ell(A,y,z,.085,1.27,.38,.1,.085,.1),.05);let t=S.bone(x,y,z,0,1.02,.52,0,.68,.66,.105,.076);t=S.sm(t,S.bone(x,y,z,0,.68,.66,0,.34,.66,.076,.055),.04);t=S.sm(t,S.bone(x,y,z,0,.34,.66,0,.22,.78,.055,.042),.04);t=S.sm(t,S.bone(x,y,z,0,.22,.78,0,.33,.87,.042,.034),.03);d=S.sm(d,t-.0045*Math.sin((y+z*.4)*120),.05);
    d=S.sm(d,S.bone(A,y,z,.11,.94,.5,.15,.83,.72,.036,.026),.03);d=S.sm(d,S.bone(A,y,z,.15,.83,.72,.14,.87,.87,.026,.01),.02);
    const e=S.ell(A,y,z,.3-(z-.24)*.25,1.04,.24,.036,.25,.2);d=S.sm(d,e-.004*Math.sin(y*40+z*20),.03);d=S.cut(d,S.ell(A,y,z,.165,1.13,.52,.03,.02,.03),.012);d=S.sm(d,S.ell(A,y,z,.158,1.13,.505,.02,.014,.02),.005);
    d=Math.min(d,Math.max(cl-.02,Math.abs(z+.2)-.3,.72-y));d=Math.min(d,Math.max(cl-.032,Math.abs(Math.abs(z+.2)-.28)-.018,.72-y));d=Math.min(d,Math.max(cl-.034,Math.abs(y-.75)-.022,Math.abs(z+.2)-.3));d=Math.min(d,Math.max(d-.012,Math.abs(y-1.2-(z-.36)*.5)-.014,.3-z));
    d=S.sm(d,S.bone(x,y,z,0,1,-.72,.03,.5,-.8,.028,.016),.03);return d},[-.48,-.03,-.88,.48,1.42,.94],.034]
};
const murat=k=>{const id='m_'+k+(FINE?'':HIPOLY?'m':'l'),[f,b,c]=Murat[k];return Parts[id]||(Parts[id]=sculpt(f,b,FINE?c:c*(HIPOLY?(k==='sir'?1.1:1.28):k==='sir'?1.25:1.55),1.1))},patthar_=(c=0x8c96a6)=>skinMat('ret',c,{b:.35});
Object.assign(Fur,{
  apsara(){const n=mat('nakkashi'),s=mat('ret');return[G3(box(.78,.34,.7,n,0,.17,0),box(.86,.07,.78,s,0,.37,0),lathe([[.3,.4],[.34,.44],[.3,.49],[.26,.5],[0,.5]],s,0,0,0,28),M(murat('apsara'),patthar_(),0,.5,0)),.86,.78]},
  singh(){const n=mat('nakkashi'),s=mat('ret');return[G3(box(.72,.26,.98,n,0,.13,-.03),box(.8,.06,1.06,s,0,.29,-.03),M(murat('singh'),patthar_(),0,.32,0)),.8,1.06]},
  gaj(){const n=mat('nakkashi'),s=mat('ret');return[G3(box(1.1,.3,2,n,0,.15,0),box(1.2,.07,2.1,s,0,.33,0),M(murat('gaj'),patthar_(),0,.36,-.02)),1.2,2.1]}
});
LOWS.push('singh','gaj');
// The heads are separate. While you look, they are stone. When you look away, they find you.
function murti(G,L){const H=L.map(([x,z,r])=>{const o=M(murat('sir'),patthar_(),x-Math.cos(r)*.008,1.885+G.W.hy(x,z),z+Math.sin(r)*.008);o.rotation.order='YXZ';o.rotation.y=r;o.userData.nl=1;o.userData.r=r;G.scene.add(o);return o});let sd=-99;
  G.tick(()=>{const P=G.P;if(!G.F.horror)return;for(const o of H){const dx=P.x-o.position.x,dz=P.z-o.position.z,d=Math.hypot(dx,dz);if(d>14)continue;const c=(-dx*-Math.sin(P.yaw)-dz*-Math.cos(P.yaw))/(d||1),hid=c<.42||G.dark,a=Math.atan2(dx,dz)-o.userData.r,t=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.25,1.25);
      if(hid){if(Math.abs(t+o.userData.r-o.rotation.y)>.5){o.userData.mv=1;if(d<5&&G.t-(o.userData.s||-9)>6){o.userData.s=G.t;Snd.play('scrape',{x:o.position.x,z:o.position.z,v:.22,r:1.5})}}o.rotation.y=o.userData.r+t;o.rotation.x=clamp((1.95-P.h)*.25,0,.2)}
      else if(o.userData.mv&&d<5.5&&c>.86&&G.t-sd>45&&sees(G.W,P.x,P.z,o.position.x-dx/d*-.6,o.position.z-dz/d*-.6)){sd=G.t;o.userData.mv=0;Snd.whisper(.1);if(!G.F.tmur){G.F.tmur=1;G.say('Yeh murti pehle saamne dekh rahi thi. Ab mujhe dekh rahi hai.')}}}})}

// ---------- the fort town ----------
function bhangarh(W,cx,z0){const home=W.st;let st=W.st=new THREE.Group();const b=mat('balua'),s=mat('ret'),n=mat('nakkashi'),dk=Mats.kaala||(Mats.kaala=new THREE.MeshBasicMaterial({color:0x010102})),p=W.put,Q=Math.PI/2;
  // an arched opening: frame, cusped head, dark behind
  const taak=(x,y,z,w,h,ry=0)=>{const g=G3(box(.14,h,.16,s,-w/2-.05,h/2,.03),box(.14,h,.16,s,w/2+.05,h/2,.03),box(w+.42,.1,.26,s,0,-.02,.06),box(w+.36,.09,.24,s,0,h+.04,.06)),m=mehrab(w,h,s,.12,Math.min(.6,w*.5));m.position.z=.03;const d=M(new THREE.PlaneGeometry(w,h),dk,0,h/2,.008);d.castShadow=false;g.add(m,d);g.position.set(x,y,z);g.rotation.y=ry;st.add(g)};
  // battlements: pointed merlons
  const kangura=(x0,x1,y,z,gap=()=>0)=>{const sh=new THREE.Shape();sh.moveTo(-.21,0);sh.lineTo(.21,0);sh.lineTo(.21,.3);sh.quadraticCurveTo(.2,.48,0,.6);sh.quadraticCurveTo(-.2,.48,-.21,.3);const g=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false,curveSegments:5});for(let x=x0+.25;x<x1;x+=.5)if(!gap(x))st.add(M(g,b,x,y,z-.1))};
  // front wall: plinth, cornices, two rows of niches, battlements
  st.add(box(17,.5,.5,s,cx,.25,z0+.3),box(17.2,.16,.42,s,cx,3.35,z0+.24),box(17.4,.2,.55,s,cx,6.1,z0+.3),box(17.2,.36,.18,n,cx,5.72,z0+.2));
  for(const x of[-7.1,-5.3,5.3,7.1]){taak(cx+x,.95,z0+.14,.95,1.75);taak(cx+x,3.8,z0+.14,.95,1.5)}kangura(cx-8.5,cx+8.5,6.2,z0+.3,x=>Math.abs(x-cx)<2.6);
  // gate tower with a two-storey arch, side balconies, small domes
  for(const q of[-1,1]){const X=cx+q*2.45;st.add(box(1.5,7.4,1.1,b,X,3.7,z0+.6),box(1.66,.18,1.26,s,X,3.35,z0+.6),box(1.7,.2,1.3,s,X,7.4,z0+.6));taak(X,.9,z0+1.17,.62,1.7);taak(X,4,z0+1.17,.62,1.5);
    st.add(box(1.36,.14,.66,s,X,3.85,z0+1.45),box(1.5,.1,.86,s,X,5.98,z0+1.5),box(1.3,.62,.05,n,X,4.23,z0+1.74));for(const k of[-.58,.58])st.add(cyl(.045,.055,1.5,s,X+k,5.2,z0+1.7,10));for(const k of[-.45,0,.45])st.add(box(.12,.34,.5,s,X+k,3.62,z0+1.36));
    const[g]=Fur.chhatri({m:'ret'});g.position.set(X,7.5,z0+.6);g.scale.setScalar(.62);st.add(g);W.col(X-.78,z0,X+.78,z0+1.2)}
  {const g=mehrab(3.4,6.9,s,.7,2.3);g.position.set(cx,0,z0+.75);st.add(g,box(3.4,.5,.9,n,cx,7.1,z0+.6),box(3.5,.16,1.1,s,cx,7.42,z0+.62));kangura(cx-1.7,cx+1.7,7.5,z0+.8);taak(cx,3.7,z0+.16,1.3,1.7);st.add(box(3.3,.14,.5,s,cx,3.35,z0+.3),box(2.1,.3,.12,n,cx,3.12,z0+.2))}
  p('gaj',cx-3.55,z0+3);p('gaj',cx+3.55,z0+3);
  // the palace behind: three terraces, the upper ones broken open
  const tier=(z,y,w,h,k,br)=>{st.add(box(w,h,.7,b,cx,y+h/2,z,0,3),box(w+.3,.2,1,s,cx,y+h,z),box(w+.2,.14,.9,s,cx,y+.1,z));for(let i=0;i<k;i++)taak(cx-w/2+(i+.5)*w/k,y+.5,z+.37,Math.min(1.15,w/k*.62),h-1.05);kangura(cx-w/2,cx+w/2,y+h+.1,z+.2,x=>br&&hash2(Math.floor(x*.6)+k)<br)};
  // (the terraces are a piece of their own: they are only drawn under the open sky)
  const street=st;st=new THREE.Group();
  tier(5.3,5.3,16.5,5.2,7,0);tier(1.6,10.5,13,5,5,.35);tier(-2.4,15.5,9,4.6,3,.5);
  for(const[x,y,h]of[[-6.9,10.5,3.2],[6.6,10.5,2],[-4.7,15.5,2.2],[4.9,15.5,3.2]])st.add(box(1.5,h,.6,b,cx+x,y+h/2,1.2,.05,3),box(1.1,h*.5,.6,b,cx+x+.5,y+h*.8,1.1,-.04,3));{const[g]=Fur.chhatri({m:'ret'});g.position.set(cx-2.6,20.2,-2.6);st.add(g)}
  const upar=st;st=street;
  // bazaar: roofless shops along both sides of the street
  for(const q of[-1,1])for(let i=0;i<4;i++){const z=z0+4.9+i*1.72,X=cx+q*5.7,F=cx+q*4.65,h=1.5+hash2(i*3+q)*.9;st.add(box(2.1,h,.26,b,X,h/2,z-.86));for(const k of[-.7,.7])st.add(box(.26,1.5+hash2(i+k*3+q)*.8,.34,b,F,.75,z+k));if(hash2(i+q*2)>.35){const m=mehrab(1.1,1.9,s,.26,.5);m.position.set(F,0,z);m.rotation.y=Q;st.add(m)}st.add(box(.9,.34,1.2,s,F+q*.6,.17,z))}
  W.col(cx-8.5,z0+3.95,cx-4.4,z0+10.9);W.col(cx+4.4,z0+3.95,cx+8.5,z0+10.9);Kachra.patthar(W,cx-3.7,z0+8.6,8,1.2);Kachra.patthar(W,cx+3.6,z0+6.3,7,1.1);
  // temple tower of the old northern kind, beyond the wall
  const shikhar=(x,z,k)=>{const N=56,R=30,pos=[],uv=[],ix=[];for(let j=0;j<=R;j++){const v=j/R,r=1.75*(1-Math.pow(v,2.1)*.72),step=1-.035*((j%3)===0?1:0);for(let i=0;i<=N;i++){const a=i/N*TAU,c=Math.cos(a),e=Math.sin(a),sq=1/Math.pow(Math.pow(Math.abs(c),7)+Math.pow(Math.abs(e),7),1/7),t=Math.max(Math.abs(c),Math.abs(e)),of=t>.985?1.13:t>.93?1.07:1;pos.push(c*sq*r*of*step*.86,v*6.4,e*sq*r*of*step*.86);uv.push(i/N*4,v*3.2)}}for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const am=new THREE.TorusGeometry(.5,.2,10,40),ap=am.attributes.position;for(let i=0;i<ap.count;i++){const X=ap.getX(i),Y=ap.getY(i),a=Math.atan2(Y,X),l=1+.05*Math.cos(a*20);ap.setX(i,X*l);ap.setY(i,Y*l)}am.computeVertexNormals();
    const o=G3(box(4.4,.5,4.4,s,0,.25,0),box(3.9,2.7,3.9,b,0,1.8,0),box(4.3,.2,4.3,s,0,3.2,0),box(4.05,.34,4.05,n,0,2.85,0),M(g,s,0,3.3,0),M(am,s,0,9.8,0,Q),lathe([[.2,9.9],[.3,10.1],[.12,10.35],[.16,10.5],[0,10.9]],s,0,0,0,18));o.position.set(x,0,z);o.scale.setScalar(k);st.add(o);taak(x,.5*k,z+1.97*k,1.3,2*k)};
  shikhar(cx+13.2,z0+3.4,1);shikhar(cx-13.4,z0+.4,.72);peepal(W,cx-11.6,z0+8.6);
  // notice board
  {const bx=cx+3.2,bz=z0+9.4,w=mat('steel',{c:0x5a6a72});st.add(cyl(.03,.03,2,w,bx-.62,1,bz-.03,8),cyl(.03,.03,2,w,bx+.62,1,bz-.03,8),box(1.5,.86,.04,w,bx,1.55,bz),decal(textTex('kilab',['SURYAST KE BAAD','PRAVESH MANA HAI'],'#1d3a5a','#e8e2cc',384,208,'700 34px sans-serif'),1.42,.78,bx,1.55,bz+.026,0));W.col(bx-.7,bz-.1,bx+.7,bz+.1,{low:1})}
  // hills behind everything, with one small pavilion on the ridge
  const hill=(z,h,c,sd)=>{const N=90,P=[],I=[];const y=x=>h*(.55+.45*Math.sin(x*.045+sd))*(.8+.2*Math.sin(x*.13+sd*3))+Math.sin(x*.7+sd)*.35+Math.sin(x*1.9)*.16;for(let i=0;i<=N;i++){const x=(i/N-.5)*110;P.push(cx+x,-3,z,cx+x,y(x),z)}for(let i=0;i<N;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,fog:false}));o.userData.nl=1;W.scene.add(o);return y};
  hill(-17,34,0x030304,1.2);const hy=hill(-13,24,0x010102,2.6);{const x=11,[g]=Fur.chhatri({m:'ret'}),m=mergeStatic(g);m.position.set(cx+x,hy(x)-.3,-12.9);m.userData.nl=1;W.scene.add(m);const l=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0x3a9a5a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));l.position.set(cx+x,hy(x)+1,-12.8);l.scale.setScalar(1.3);l.userData.nl=1;W.scene.add(l)}
  const add=g=>{const m=mergeStatic(g);m.userData.nl=1;W.scene.add(m);return m};W.bahar=add(street);W.upar=add(upar);W.st=home}
