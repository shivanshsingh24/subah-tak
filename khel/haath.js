// haath.js — your own hand and what it holds, low on the right of the picture. It lags behind when you turn, swings when you walk and drops when you
// put the light out, so the eyes belong to a body. Drawn at a third of its real size, very near, so it never pokes into a wall.
const HaathVM=(()=>{
  const S=.42; // scale of the whole thing
  // a right fist round a bar that lies along z. Knuckles outside, thumb along the top.
  const fist=(x,y,z)=>{const B=Sc;let d=B.ell(x,y,z,.03,-.006,.008,.0165,.036,.047);d=B.sm(d,B.bone(x,y,z,.034,-.016,.045,.05,-.036,.12,.027,.024),.03);d=B.sm(d,B.bone(x,y,z,.05,-.036,.12,.085,-.075,.27,.025,.037),.03);
    for(let i=0;i<4;i++){const Z=-.036+i*.0215,k=[.96,1.02,1,.9][i],r=.0098*(i===3?.88:1),p=[[.034,-.03],[.012,-.0385*k],[-.0215,-.026*k],[-.031*k,.002],[-.021,.0215]];let f=9;for(let j=0;j<4;j++)f=Math.min(f,B.bone(x,y,z,p[j][0],p[j][1],Z+j*.0012,p[j+1][0],p[j+1][1],Z+j*.0012,r*(1-j*.05),r*(.96-j*.06)));d=B.sm(d,f,.006)}
    d=B.sm(d,B.bone(x,y,z,.034,.012,.03,.022,.03,-.004,.0145,.0115),.016);d=B.sm(d,B.bone(x,y,z,.022,.03,-.004,.005,.0305,-.036,.011,.0088),.004);return d};
  const skin=(c)=>{const id='hv'+c;return Mats[id]||(Mats[id]=pbr(new THREE.MeshPhongMaterial({color:c,vertexColors:true,shininess:22,specular:0x2a1c14,normalMap:Tex.detail(),normalScale:new THREE.Vector2(.22,.22)}),.56,0,1.2))};
  // sleeve and skin of whoever you are in this story
  const WHO=[[0x7a4c32,0x55606c],[0x7a4c32,0x2b3a4e],[0x6c4430,0xa9b4ac],[0x865638,0],[0x9a6848,0x3a2a28]];
  const flames=()=>{const t=Tex.cutGet('lauT',64,128,(c)=>{const g=c.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const v=1-y/128,w=.42*Math.pow(Math.sin(Math.min(1,v*1.02)*Math.PI),.75)*(1-v*.55),u=Math.abs(x/64-.5)/Math.max(.02,w),a=Math.max(0,1-u*u)*Math.min(1,v*9),k=a*(1-v*.6),i=(y*64+x)*4;g.data[i]=255;g.data[i+1]=120+135*Math.min(1,k*1.35);g.data[i+2]=30+190*Math.pow(k,3);g.data[i+3]=255*Math.min(1,a*1.7)}c.putImageData(g,0,0)});
    return[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.1,.17),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:2}));m.position.y=.07;m.renderOrder=9;return m})};
  return{make(si,E,scene){
      if(si===4)return null; // in the last part you look through the camera itself
      const root=new THREE.Group(),h=new THREE.Group(),[sk,cl]=WHO[si],fg=Parts.haathF||(Parts.haathF=sculpt(fist,[-.056,-.12,-.062,.135,.06,.3],.0052,9));
      const hand=new THREE.Mesh(fg,skin(sk));h.add(hand);const add=o=>{h.add(o);return o};
      // the sleeve, or glass bangles
      const at=(o,k,t=0)=>{const a=new THREE.Vector3(.05,-.036,.12),b=new THREE.Vector3(.085,-.075,.27),q=b.clone().sub(a);o.position.copy(a).addScaledVector(q,k);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.normalize());return o};
      if(cl){const c=mat('cloth',{c:cl,two:1});const s=lathe([[.041,0],[.046,.004],[.044,.02],[.047,.07],[.052,.14],[.06,.26]],c,0,0,0,24);add(at(s,.18));add(at(new THREE.Mesh(new THREE.TorusGeometry(.0425,.0035,8,26),c),.185)).rotateX(Math.PI/2)}
      else for(let i=0;i<5;i++){const c=[0x8a1220,0xb0862a,0x8a1220,0x1f6a48,0x8a1220][i],o=new THREE.Mesh(new THREE.TorusGeometry(.0335+i*.0009,.0022,8,28),pbr(new THREE.MeshPhongMaterial({color:c,shininess:120,specular:0x999999}),.12,.1,2.2));at(o,.02+i*.055);o.rotateX(Math.PI/2+.12*Math.sin(i*2));add(o)}
      let glow=null,fl=null;const cy=(r1,r2,l,m,z,n=22)=>{const c=cyl(r1,r2,l,m,0,0,z,n,Math.PI/2);add(c);return c};
      if(E.mash){const w=mat('darkwood',{sh:14}),r=mat('cloth',{c:0x2a1a10}),ir=mat('iron',{sh:50});cy(.0165,.02,.42,w,-.06,14);cy(.034,.026,.1,r,-.31,16);for(const z of[-.268,-.31,-.352])add(new THREE.Mesh(new THREE.TorusGeometry(.0325,.004,6,20),ir)).position.z=z;const c=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),new THREE.MeshBasicMaterial({color:0xff7a22,fog:false}));c.scale.set(1,1,.7);c.position.z=-.365;add(c);glow=c;fl=flames()}
      else{const b=mat('istil',{c:si===2?0x2e3236:si===3?0xb09a5a:0x8d9296}),k=flatMat(0x141516);
        cy(.0185,.0185,.15,b,.012);cy(.0205,.0205,.02,k,.094);for(let i=0;i<7;i++)cy(.0195,.0195,.004,k,.075-i*.009);cy(.019,.031,.04,b,-.083);cy(.033,.033,.03,b,-.115);cy(.0345,.0345,.006,k,-.128);add(box(.011,.006,.022,flatMat(0x8a1c14),0,.0195,-.05));
        glow=new THREE.Mesh(new THREE.CircleGeometry(.0275,24),new THREE.MeshBasicMaterial({color:0xfff2d0,fog:false,side:2}));glow.position.z=-.1312;add(glow)}
      h.traverse(o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false});if(E.mash)h.rotation.set(1.12,.12,-.12);else h.rotation.set(.1,.13,0);
      root.add(h);if(fl)for(const f of fl)root.add(f);root.scale.setScalar(S);root.userData.nl=1;scene.add(root);
      return{root,h,glow,fl,mash:!!E.mash,x:0,y:0,r:0,dn:1,py:null,pp:0,land:0}},
    // o: camera, yaw, pitch, bob, sw (how much you walk), run 0..1, on (light), k (how bright), show, calm (less movement)
    tick(V,dt,T,o){const vis=o.show;V.dn+=((vis?o.on?0:.34:1)-V.dn)*(1-Math.exp(-(vis?7:11)*dt));V.root.visible=V.dn<.97;if(!V.root.visible){V.py=null;return}
      if(V.py===null){V.py=o.yaw;V.pp=o.pitch}const c=o.calm?.5:1;let dy=Math.atan2(Math.sin(o.yaw-V.py),Math.cos(o.yaw-V.py))/Math.max(dt,.004),dp=(o.pitch-V.pp)/Math.max(dt,.004);V.py=o.yaw;V.pp=o.pitch;
      // inertia: the hand arrives late
      const k=1-Math.exp(-8*dt);V.x+=(clamp(dy*.016,-.05,.05)*c-V.x)*k;V.y+=(clamp(-dp*.014,-.04,.04)*c-V.y)*k;V.r+=(clamp(dy*.05,-.17,.17)*c-V.r)*k;
      const s=Math.sin(o.bob),q=Math.abs(Math.cos(o.bob)),w=o.sw*c,b=Math.sin(T*1.55)*.0035;
      const X=(V.mash?.185:.165)+V.x+s*.013*w,Y=-.17+V.y+(q-.5)*-.017*w+b-V.dn*.34-o.run*.02*q*w,Z=(V.mash?-.36:-.4)+V.dn*.05+o.run*.03;
      V.root.position.set(X*S,Y*S,Z*S).applyQuaternion(o.cam.quaternion).add(o.cam.position);V.root.quaternion.copy(o.cam.quaternion);V.root.rotateZ(-V.r*.8+s*.03*w);V.root.rotateY(V.r*.7);V.root.rotateX(-V.dn*.7-(V.y*1.6));
      const on=o.on?Math.min(1.25,o.k):0;V.glow.material.color.setRGB(on*1.6+.03,on*(V.mash?.62:1.45)+.02,on*(V.mash?.16:1.1)+.015);
      if(V.fl){V.h.updateMatrixWorld();const p=V.glow.getWorldPosition(new THREE.Vector3());V.root.worldToLocal(p);V.fl.forEach((f,i)=>{const n=lau(T*1.1+i*3,i*1.7),g=.8+.35*Math.sin(T*(11+i*5)+i*2)*Math.sin(T*(7.3+i));f.visible=on>.05;f.position.set(p.x-V.x*.5+Math.sin(T*9+i*2)*.004,p.y+.045+i*.012,p.z);f.scale.set((1-.22*i)*(.85+.15*n)*(i%2?-1:1),(.72+.4*g)*(1-.12*i)*(.5+.5*Math.min(1,on)),1);f.rotation.z=V.r*1.6-V.x*4+Math.sin(T*6+i)*.05;f.material.opacity=[.95,.6,.45][i]*Math.min(1,on)})}}}
})();
