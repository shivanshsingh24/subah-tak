// aasra.js — one safe place in every part. Dadi can not cross its threshold: she stops outside, looks at you for a while and walks away.
// Inside it is warm and quiet: heart and hunting music fade, crickets and a small bell come up, the light in your hand fills again.
// Nothing you need for the story is ever kept here, so sooner or later you have to go out.
const AASRA={
  // room = the new little room (built with the house), door = its opening, gate = where she stops, glow = where the light falls out
  haveli:{k:'puja',room:R_('AAS','Puja ghar',16,11.7,2.7,2.3,'sangmarmar','wallCream','wallRed',{dark:1,h:2.7}),door:D_('aAas',16,12.95,false,{arch:1,w:1.05,fr:'darkwood'}),gate:[14.75,12.95],out:[-1,0],say:'Puja ghar. Diya jal raha hai. Woh yahan nahi aa sakti.'},
  mehel:{k:'tehkhana',room:R_('AAS','Guptt tehkhana',-3.95,-.6,2.5,3.5,'ghatst','balua',0,{dark:1,h:2.35,ceil:'balua'}),door:D_('aAas',-2.7,-.6,true,{arch:1,w:1.05,dh:2,fr:'balua'}),gate:[-2.7,-1.75],out:[0,-1],say:'Patthar ka guptt tehkhana. Rani ke naukar yahin chhupte the. Woh andar nahi aa sakti.'},
  ward:{k:'booth',room:R_('AAS','Control Booth',-3.1,7.5,3.1,2.5,'mosaic','oilgreen',0,{dark:1,h:2.7}),door:D_('aAas',0,8.75,false,{arch:1,w:2.3,dh:2.35,fr:'steel'}),gate:[1.35,8.9],out:[1,0],say:'Control Booth. Sheesha mota hai aur batti chal rahi hai. Woh andar nahi aa sakti.'},
  ghat:{k:'jyoti',rect:[-10.2,17,-7.6,19.5],gate:[-8.9,15.8],out:[0,-1],door:null,say:'Akhand Jyoti. Yeh lau sau saal se nahi bujhi. Woh is chabutre par nahi chadh sakti.'},
  garbh:{k:'aala',room:R_('AAS','Kuen ki deewar ka aala',4.5,10.35,2.5,2.2,'ghatst','kaishila',0,{dark:1,h:2.3,ceil:'kaishila'}),door:D_('aAas',7,11.45,false,{arch:1,w:1.05,dh:1.95,fr:'ghatst'}),gate:[8.35,11.3],out:[1,0],say:'Kuen ki deewar mein ek aala. Koi yahan deepak jala gaya hai. Woh andar nahi aa sakti.'}
};
{const lk={haveli:0,mehel:1,ward:2,ghat:3,garbh:4};for(const k in AASRA){const A=AASRA[k];if(A.room){A.rect=[A.room.x,A.room.z,A.room.x+A.room.w,A.room.z+A.room.d]}A.i=lk[k]}}
const Aasra=(()=>{
  const Q=Math.PI/2,U=o=>{o.castShadow=o.receiveShadow=false;o.userData.nl=1;return o};
  // before the house is built: the room and its opening join the plan
  function plan(S,i){const A=AASRA[Object.keys(AASRA)[i]];if(!A||S.plan.aas)return;S.plan.aas=A;if(A.room){S.plan.rooms.push(A.room);S.plan.doors.push(A.door)}}
  // a painted board: its colour is held down so that the lamp beside it does not bleach it
  const patti=(t,w,h,x,y,z,ry,c)=>{const d=decal(t,w,h,x,y,z,ry);d.material.color.setHex(c);d.material.roughness=.9;d.material.envMapIntensity=.3;const q=d.material.userData.twin;q&&q().color.setHex(c);return d};
  const diya=(st,x,y,z,s=1)=>{const c=flatMat(0x8e4424);st.add(lathe([[0,0],[.03*s,.003],[.052*s,.022*s],[.056*s,.03*s],[.046*s,.027*s],[0,.012*s]],c,x,y,z,18))};
  const genda=(st,x0,y0,z0,x1,y1,z1,sag=.25)=>{const a=flatMat(0xb8500a),b=flatMat(0xb87a10),L=Math.hypot(x1-x0,y1-y0,z1-z0),n=Math.max(5,Math.round(L/.05));for(let i=0;i<=n;i++){const u=i/n,o=new THREE.Mesh(new THREE.IcosahedronGeometry(.024+hash2(i)*.006,1),i%5<3?a:b);o.position.set(lerp(x0,x1,u),lerp(y0,y1,u)-Math.sin(u*Math.PI)*sag,lerp(z0,z1,u));st.add(o)}};
  // decoration, with everything that blocks the way. L collects the flames: [x,y,z,size]
  const DR={
    puja(W,st,L){W.put('mandir',18.2,12.85,-Q);const m=mat('sangmarmar'),br=mat('brass',{sh:70}),rd=mat('makhmal',{c:0x8a1a1a});
      st.add(box(.7,.02,1.5,rd,17.2,.012,12.85),box(.7,.012,.05,mat('brass'),17.2,.022,12.14),box(.7,.012,.05,mat('brass'),17.2,.022,13.56));
      // a full pot with a coconut, a bell on its chain, a string of marigolds
      st.add(lathe([[0,0],[.06,.004],[.1,.05],[.105,.09],[.07,.14],[.05,.155],[.078,.18],[.07,.18]],br,18.05,.7,12.45,24));const co=new THREE.Mesh(new THREE.SphereGeometry(.055,14,10),mat('wood',{c:0x9a7040}));co.scale.y=1.25;co.position.set(18.05,.92,12.45);st.add(co);
      st.add(cyl(.006,.006,.55,br,16.75,2.42,12.95,6),lathe([[0,.13],[.03,.125],[.045,.08],[.055,.03],[.075,0],[.066,0],[0,.1]],br,16.75,2.03,12.95,22));
      for(const z of[12.44,13.46])genda(st,15.86,2.12,z,15.86,1.2,z,0);genda(st,15.86,2.12,12.44,15.86,2.12,13.46,.2);genda(st,17.95,1.95,12.3,17.95,1.95,13.4,.16);
      const t=Tex.cutGet('omT',256,256,(c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createRadialGradient(128,128,10,128,128,126);g.addColorStop(0,'rgba(226,120,20,.95)');g.addColorStop(.8,'rgba(170,60,10,.9)');g.addColorStop(1,'rgba(120,30,8,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffe6a0';c.font='700 150px "Noto Sans Devanagari",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ॐ',128,136)});
      const p=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshPhongMaterial({map:t,transparent:true,depthWrite:false}));p.material.userData.noCast=1;p.position.set(17.3,1.75,11.83);st.add(p);
      for(const[x,y,z,s]of[[18.0,.71,13.2,1.5],[18.02,.71,12.85,1.7],[16.45,0,12.0,1.4],[16.45,0,13.72,1.4]]){diya(st,x,y,z,s);L.push([x,y+.02*s,z,s*1.15])}return[17.75,1.05,12.85]},
    tehkhana(W,st,L){const s=mat('balua'),d=mat('ghatst');W.put('ghada',-3.6,2.5);W.put('ghada',-3.2,2.62);W.put('sandook',-2.05,2.55,Math.PI,{c:0x7a5a3a});
      // two niches, a mat, rough-cut stone ribs
      st.add(box(.9,.025,1.7,mat('cloth',{c:0x9a7a48}),-3.35,.014,1.2),box(.42,.12,.34,mat('cloth',{c:0x7a2a22}),-3.4,.07,.55));
      for(const z of[.35,1.6])st.add(box(2.4,.16,.2,s,-2.7,2.22,z),box(.14,2.2,.2,s,-3.82,1.1,z),box(.14,2.2,.2,s,-1.58,1.1,z));
      for(const[x,z,q]of[[-1.6,1,-1],[-3.8,2.15,1]]){st.add(box(.24,.06,.44,d,x+q*.05,1.12,z),box(.06,.44,.05,d,x+q*.02,1.36,z-.22),box(.06,.44,.05,d,x+q*.02,1.36,z+.22),box(.08,.06,.5,d,x+q*.02,1.6,z));diya(st,x+q*.07,1.15,z,1.7);L.push([x+q*.07,1.18,z,2])}
      for(const x of[-3.3,-2.1]){diya(st,x,0,-.25,1.4);L.push([x,.03,-.25,1.6])}
      st.add(patti(Tex.cutGet('teh',512,200,(c,w,h)=>{c.fillStyle='#8a6a48';c.fillRect(0,0,w,h);for(let i=0;i<400;i++){c.fillStyle=`rgba(${hash2(i)>.5?40:160},${90*hash2(i+1)|0},50,.12)`;c.fillRect(hash2(i+2)*w,hash2(i+3)*h,9,5)}c.fillStyle='rgba(30,14,6,.85)';c.font='700 58px "Noto Sans Devanagari",serif';c.textAlign='center';c.fillText('जहाँ दीया,',w/2,82);c.fillText('वहाँ वो नहीं',w/2,154)}),1.15,.45,-2.7,1.55,2.775,Math.PI,0x6a5c50));return[-2.7,1.35,1.1]},
    booth(W,st,L){const s=mat('steel',{sh:40}),dk=flatMat(0x16191a);W.put('desk',-2.62,8.75,Q);W.put('chair',-1.75,8.7,-Q+.4);W.put('cabinet',-.95,7.82,0);
      // glass on both sides of the way in; you can see her through it, and she can see you
      const gl=new THREE.MeshPhongMaterial({color:0x9fc4bc,transparent:true,opacity:.16,shininess:140,specular:0xffffff,depthWrite:false,side:2});gl.userData.noCast=1;W.aasGl=[];
      for(const[a,b]of[[7.62,8.24],[9.4,9.88]]){const c=(a+b)/2,w=b-a;st.add(box(.09,.86,w,mat('oilgreen'),0,.43,c),box(.12,.05,w,s,0,.88,c),box(.07,.05,w,s,0,2.3,c));for(const z of[a,b])st.add(box(.08,2.3,.05,s,0,1.15,z));const p=new THREE.Mesh(new THREE.PlaneGeometry(w-.03,1.4),gl);p.position.set(0,1.59,c);p.rotation.y=Q;p.renderOrder=4;W.scene.add(U(p));W.col(-.07,a-.02,.07,b+.02,{low:1})}
      // the desk lamp, a monitor that shows the empty corridor, switches
      st.add(cyl(.09,.1,.02,dk,-2.62,.81,8.25,18),cyl(.01,.01,.34,s,-2.62,.98,8.25,8,0,.18),lathe([[.03,.11],[.05,.1],[.12,0],[.112,0],[.045,.09],[0,.1]],mat('green',{sh:50}),-2.54,1.1,8.25,24));
      const b=U(new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),new THREE.MeshBasicMaterial({color:0xffe0a0,fog:false})));b.position.set(-2.54,1.12,8.25);W.scene.add(b);
      st.add(box(.34,.36,.46,dk,-2.68,1.0,9.05),box(.2,.02,.5,dk,-2.3,.81,8.85));const sc=U(new THREE.Mesh(new THREE.PlaneGeometry(.36,.27),new THREE.MeshBasicMaterial({map:Tex.cutGet('cctv',128,96,(c,w,h)=>{c.fillStyle='#0c1c18';c.fillRect(0,0,w,h);c.strokeStyle='#6fae98';c.lineWidth=2;for(const[a,q]of[[4,4],[44,34]])c.strokeRect(a,q*.75,w-2*a,h-1.5*q);for(const[x,y]of[[4,3],[124,3],[4,93],[124,93]]){c.beginPath();c.moveTo(x,y);c.lineTo(x<64?44:84,y<48?26:70);c.stroke()}for(let y=0;y<h;y+=3){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,y,w,1)}c.fillStyle='#bfe8d8';c.font='700 11px monospace';c.fillText('CAM 2',8,14)}),fog:false})));sc.position.set(-2.505,1.02,9.05);sc.rotation.y=Q;W.scene.add(sc);
      st.add(box(.04,.5,.7,flatMat(0x23282a),-2.97,1.65,8.95));for(let i=0;i<10;i++)st.add(box(.03,.05,.03,flatMat(i%4===1?0xb02a1c:i%3?0x2a8a4a:0xd0a030),-2.94,1.52+(i/5|0)*.24,8.71+(i%5)*.12));
      st.add(patti(textTex('cb',['CONTROL ROOM'],'#e0d8c0','#7a1a12',512,96,'800 52px sans-serif'),1.3,.24,.13,2.52,8.8,Q,0x8a8478));L.push([-2.54,1.1,8.25,0]);return[-2.1,1.35,8.7]},
    jyoti(W,st,L){const[x0,z0,x1,z1]=W.plan.aas.rect,cx=(x0+x1)/2,cz=(z0+z1)/2,s=mat('stone'),m=mat('stone',{c:0xe6d8c2}),br=mat('brass',{sh:70}),sf=flatMat(0xc8541a);
      st.add(box(x1-x0+.3,.06,z1-z0+.3,m,cx,.03,cz),box(1.5,.03,.5,s,cx,.015,z0-.32));
      // low walls on three sides, four pillars, a small dome with a flag
      for(const[a,b,c,d]of[[x0,z1-.14,x1,z1],[x0,z0,x0+.14,z1],[x1-.14,z0,x1,z1],[x0,z0,cx-.62,z0+.14],[cx+.62,z0,x1,z0+.14]]){st.add(box(c-a,.72,d-b,s,(a+c)/2,.36,(b+d)/2),box(c-a+.06,.07,d-b+.06,m,(a+c)/2,.74,(b+d)/2));W.col(a,b,c,d,{low:1})}
      for(const x of[x0+.1,x1-.1])for(const z of[z0+.1,z1-.1])st.add(cyl(.085,.1,1.55,m,x,1.52,z,14),box(.3,.1,.3,m,x,2.34,z));
      st.add(box(x1-x0+.35,.14,z1-z0+.35,s,cx,2.46,cz));const d=lathe([[1.12,0],[1.16,.1],[1.05,.45],[.8,.8],[.42,1.12],[.12,1.3],[.05,1.36]],m,cx,2.52,cz,32);st.add(d,lathe([[0,0],[.1,.03],[.05,.1],[.09,.16],[.03,.24],[.012,.42],[0,.44]],br,cx,3.86,cz,18),cyl(.014,.014,1.5,mat('wood'),cx+.5,4.1,cz,6),box(.5,.28,.012,sf,cx+.76,4.66,cz));
      // the lamp itself: tall, brass, five tiers, behind it a slab with footprints
      st.add(box(.8,.42,.55,s,cx,.27,cz+.72),box(.86,.05,.6,m,cx,.5,cz+.72));st.add(lathe([[0,0],[.15,.005],[.16,.03],[.06,.07],[.035,.14],[.055,.2],[.028,.28],[.028,.44],[.05,.48],[.028,.52],[.03,.6],[.13,.64],[.15,.675],[.13,.665],[0,.64]],br,cx,.52,cz+.72,30));W.col(cx-.43,cz+.42,cx+.43,cz+1.02,{low:1});
      L.push([cx,1.17,cz+.72,4.4]);for(const x of[cx-.32,cx+.32]){diya(st,x,.525,cz+.6,1.4);L.push([x,.55,cz+.6,1.5])}for(const x of[cx-.8,cx+.8]){diya(st,x,.775,z0+.07,1.5);L.push([x,.8,z0+.07,1.7])}
      st.add(cyl(.006,.006,.35,br,cx,2.22,z0+.35,6),lathe([[0,.15],[.035,.145],[.055,.09],[.065,.035],[.09,0],[.08,0],[0,.12]],br,cx,1.9,z0+.35,22));genda(st,x0+.1,2.28,z0-.06,cx,2.28,z0-.06,.24);genda(st,cx,2.28,z0-.06,x1-.1,2.28,z0-.06,.24);return[cx,1.3,cz+.55]},
    aala(W,st,L){const s=mat('ghatst'),k=mat('kaishila');
      // a ledge to sit on, a folded blanket, a line of lamps, roots of old rope
      st.add(box(.7,.42,2.0,s,4.98,.21,11.45),box(.74,.05,2.02,k,4.98,.44,11.45),box(.5,.09,.55,mat('cloth',{c:0x7a3a2a}),4.98,.51,10.85),box(.46,.06,.5,mat('cloth',{c:0x8a6a3a}),4.98,.58,10.85));W.col(4.6,10.4,5.33,12.5,{low:1});
      for(const[x,y,z,q]of[[4.95,.47,11.6,1.9],[5.1,.47,12.0,1.5],[4.9,.47,12.25,1.3],[6.55,0,10.68,1.4],[6.55,0,12.25,1.4]]){diya(st,x,y,z,q);L.push([x,y+.03,z,q*1.15])}
      st.add(box(.3,.05,.7,s,6,1.45,10.5));for(let i=0;i<3;i++){diya(st,5.8+i*.2,1.475,10.52,1.1);L.push([5.8+i*.2,1.495,10.52,1.25])}return[5.3,1.15,11.5]}
  };
  // called while the house is built, before the walking grid is made
  function build(W,pl){const A=pl.aas;if(!A)return;const L=[],c=DR[A.k](W,W.st,L),[x0,z0,x1,z1]=A.rect;W.aas={A,L,c,gate:A.gate,x0,z0,x1,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,
      box:new THREE.Box3(new THREE.Vector3(x0,-9,z0),new THREE.Vector3(x1,9,z1)),on(x,z,m=0){return x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m}}}
  // the glow on the floor, the line she may not cross, and the lamps
  function make(G){const W=G.W,Z=W.aas;if(!Z)return null;const A=Z.A,sc=G.scene,Y=W.hy(Z.cx,Z.cz),flame=Z.L.filter(l=>l[3]>0),gT=Tex.cutGet('aasG',128,128,c=>{const r=c.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.3,'rgba(255,255,255,.42)');r.addColorStop(.65,'rgba(255,255,255,.1)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,128,128)});
    if(flame.length)agni(G,flame.map(l=>[l[0],l[1],l[2],l[3],0]));
    W.fires.push({x:Z.c[0],y:Z.c[1]+Y,z:Z.c[2],c:A.k==='booth'?0xffa040:0,k:{puja:1.15,tehkhana:1.25,booth:1.2,jyoti:1.75,aala:1.6}[A.k],r:6.5});
    const add=(m,o)=>{m.renderOrder=o;sc.add(U(m));return m},mm=(c,o)=>new THREE.MeshBasicMaterial({map:gT,color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
    // light that falls out over the threshold, seen from far off
    const gx=(A.gate[0]+(A.door?A.door.x:Z.cx))/2,gz=(A.gate[1]+(A.door?A.door.z:Z.z0))/2,fl=add(new THREE.Mesh(new THREE.PlaneGeometry(3.1,3.1).rotateX(-Q),mm(0xc06a1c,.5)),2);fl.position.set(gx,Y+.022,gz);
    const h1=add(new THREE.Sprite(new THREE.SpriteMaterial({map:gT,color:0xd07a28,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})),5);h1.position.set(Z.c[0],Z.c[1]+Y+.1,Z.c[2]);h1.scale.setScalar(A.k==='jyoti'?3.4:2.1);
    // rangoli (in the hospital a yellow line) across the way in
    const rt=Tex.cutGet('aasR'+(A.k==='booth'?1:0),256,64,(c,w,h)=>{c.clearRect(0,0,w,h);if(A.k==='booth'){for(let i=-2;i<16;i++){c.fillStyle=i%2?'#e8b820':'#1a1a16';c.beginPath();c.moveTo(i*20,46);c.lineTo(i*20+20,46);c.lineTo(i*20+34,18);c.lineTo(i*20+14,18);c.fill()}return}for(let i=0;i<8;i++){const x=16+i*32;for(let k=0;k<8;k++){const a=k*Math.PI/4;c.fillStyle=['#fff4e0','#ff9a2a','#e8402a'][k%2?1:i%3];c.beginPath();c.ellipse(x+Math.cos(a)*8,32+Math.sin(a)*8,6.5,3,a,0,TAU);c.fill()}c.fillStyle='#ffe070';c.beginPath();c.arc(x,32,3.6,0,TAU);c.fill()}c.fillStyle='#fff4e0';for(let x=0;x<w;x+=8)for(const y of[8,56]){c.beginPath();c.arc(x+4,y,2.2,0,TAU);c.fill()}});
    const rg=add(new THREE.Mesh(new THREE.PlaneGeometry(A.k==='booth'?1.15:1.2,.34).rotateX(-Q),new THREE.MeshBasicMaterial({map:rt,transparent:true,opacity:.85,depthWrite:false,color:0xb09a80,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})),1);const dx=A.door?A.door.x:Z.cx,dz=A.door?(A.k==='booth'?8.82:A.door.z):Z.z0;rg.position.set(dx+A.out[0]*.36,Y+(A.k==='jyoti'?.035:.014),dz+A.out[1]*.36);if(A.out[0])rg.rotation.y=Q;
    const o={Z,A,in:false,sit:0,k:0,bell:3,nag:0,fl,h1};
    o.tick=(dt,say,F,P)=>{const was=o.in;o.in=!!F.horror&&Z.box.containsPoint(o.v.set(P.x,0,P.z));G.aas=G.isPlayerInSafeZone=o.in;o.k+=((o.in?1:0)-o.k)*(1-Math.exp(-dt*1.6));
      const u=.9+.1*lau(G.t,3);fl.material.opacity=(F.horror?.5:.25)*u;h1.material.opacity=(F.horror?.4:.2)*u*(1-.55*o.k);
      if(o.in){if(!was){o.sit=0;if(!F.taas){F.taas=1;say(A.say)}}o.sit+=dt;if(o.sit>50&&o.nag<2&&!G.dang){o.sit=0;o.nag++;say('Chabi aur suraag bahar hi milenge. Raasta soch lo, phir niklo.')}}};
    o.v=new THREE.Vector3();return o}
  // ---------- the calm ----------
  {const{mk,rn,SR}=Snd.lab,T2=Math.PI*2;Snd.tasks.push(()=>mk('jheengur',3.2,o=>{for(const[f,t0,g]of[[4180,0,.5],[4460,.37,.32]])for(let t=t0;t<2.95;t+=.72+rn()*.05)for(let c=0;c<4;c++){const a=(t+c*.055)*SR|0,m=.036*SR|0;for(let i=0;i<m&&a+i<o.length;i++)o[a+i]+=Math.sin(T2*f*i/SR)*Math.pow(Math.sin(i/m*Math.PI),1.5)*g}}))}
  let bus=null,nx=0,cr=0,bl=0;
  function calm(on,part,vol){const c=Snd.ctx,io=Snd.io;if(!c||!io||c.state!=='running')return;const now=c.currentTime;if(!bus||bus.context!==c){if(!on)return;bus=c.createGain();bus.gain.value=0;bus.connect(io.m);const e=c.createGain();e.gain.value=.6;bus.connect(e).connect(io.rv);nx=cr=0;bl=now+2.5}
    bus.gain.setTargetAtTime(on?1:0,now,on?1.1:.6);if(!on)return;
    if(now>=nx&&vol>0){nx=now+6.4;const r=[110,98,103.8,92.5,87.3][part];[1,1.5,2,2.5].forEach((k,i)=>{const s=c.createOscillator(),g=c.createGain();s.type=i?'sine':'triangle';s.frequency.value=r*k*(1+.0012*(i-1));g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime([.05,.03,.022,.012][i]*vol,now+3.2);g.gain.linearRampToValueAtTime(.0001,now+9);s.connect(g).connect(bus);s.start(now);s.stop(now+9.1);s.onended=()=>g.disconnect()})}
    if(now>=cr){cr=now+3.05+Math.random()*.5;if(part!==2&&part!==4)Snd.play('jheengur',{v:part===3?.09:.06,r:.96+Math.random()*.08});else if(part===4)Snd.drip()}
    if(now>=bl){bl=now+9+Math.random()*9;if(part!==2)Snd.play('ghanti',{v:.07,r:.62+Math.random()*.06});else Snd.gust()}}
  return{plan,build,make,calm}
})();
