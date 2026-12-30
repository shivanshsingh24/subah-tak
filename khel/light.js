// light.js — the night outside as a real HDR picture (made in code, so nothing to license), PBR versions of the small things, glowing (emissive) pictures.

// ---------- PBR for everything small ----------
// ph = the light material used on weak phones; the answer is its rich twin. useLite() in fx.js swaps the two.
function pbr(ph,rough=.6,metal=0,env=1){const o={color:ph.color,map:ph.map,normalMap:ph.normalMap,emissive:ph.emissive,emissiveMap:ph.emissiveMap,emissiveIntensity:ph.emissiveIntensity,transparent:ph.transparent,opacity:ph.opacity,alphaTest:ph.alphaTest,side:ph.side,depthWrite:ph.depthWrite,polygonOffset:ph.polygonOffset,polygonOffsetFactor:ph.polygonOffsetFactor,polygonOffsetUnits:ph.polygonOffsetUnits,vertexColors:ph.vertexColors,roughness:rough,metalness:metal,envMapIntensity:env};
  for(const k in o)if(o[k]===null||o[k]===undefined)delete o[k];const m=new THREE.MeshStandardMaterial(o);m.userData.twin=()=>ph;ph.userData.rich=m;return m}

// ---------- night HDRI ----------
// 768 x 384 dots in true light values: a moon thousands of times brighter than the sky round it, its halo in the clouds, stars, a black line of trees.
// It lights every surface (image based light), shows in brass, wet floors, glass and mirrors, and is the sky you see from the terrace.
const Night=(()=>{
  const MD=new THREE.Vector3(-14,18,16).normalize(),H=THREE.DataUtils.toHalfFloat,env={},sky={};let done=false;
  const paint=(W,Hh,f)=>{const d=new Uint16Array(W*Hh*4),o=[0,0,0],one=H(1);for(let y=0;y<Hh;y++){const a=((y+.5)/Hh-.5)*Math.PI,cy=Math.cos(a),dy=Math.sin(a);for(let x=0;x<W;x++){const u=(x+.5)/W,b=(u-.5)*Math.PI*2;f(Math.cos(b)*cy,dy,Math.sin(b)*cy,u,(y+.5)/Hh,o);const i=(y*W+x)*4;d[i]=H(o[0]);d[i+1]=H(o[1]);d[i+2]=H(o[2]);d[i+3]=one}}
    const t=new THREE.DataTexture(d,W,Hh,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;return t};
  const S=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
  const ME=new THREE.Vector3(-9,11,-26).normalize();
  const outside=(dusk,ecl)=>(x,y,z,u,v,o)=>{
    const MD_=ecl?ME:MD,c=x*MD_.x+y*MD_.y+z*MD_.z,up=Math.max(0,y),q=.35+up*1.6,cl=Tex.fbm(u,v*.5/q+.1,8,5),cov=S(.4,.62,cl)*S(-.02,.16,y),g=Math.max(0,c);
    if(dusk){const s=Math.exp(-up*5);o[0]=.05+.34*s;o[1]=.06+.15*s;o[2]=.1+.07*s;const k=cov*.55;o[0]=o[0]*(1-k)+.13*k;o[1]=o[1]*(1-k)+.07*k;o[2]=o[2]*(1-k)+.07*k}
    else{const halo=Math.pow(g,900)*.34+Math.pow(g,60)*.085+Math.pow(g,8)*.022,hz=Math.exp(-up*7)*.012;o[0]=.0035+hz*1.1+halo*.72;o[1]=.0055+hz*1.05+halo*.86;o[2]=.011+hz*1.1+halo;
      const lit=.006+Math.pow(g,14)*.2+Math.pow(g,3)*.016,e=cl*cl*1.9;o[0]+=(lit*.8*e-o[0])*cov*.86;o[1]+=(lit*.92*e-o[1])*cov*.86;o[2]+=(lit*1.08*e-o[2])*cov*.86;
      const st=Math.sin(Math.floor(u*768)*127.1+Math.floor(v*384)*311.7)*43758.5,r=st-Math.floor(st);if(r>.9968&&y>.05){const b=(r-.9968)*110*(1-cov)*S(.05,.3,y);o[0]+=b*.8;o[1]+=b*.9;o[2]+=b}
      if(c>.99955){const m=(.35+S(.36,.62,Tex.fbm(u*2%1,v*2%1,32,3))*.75)*3.1*S(.99955,.99966,c)*(1-cov*.6);o[0]+=m*.95;o[1]+=m*.97;o[2]+=m}}
    // eclipse: the moon hangs low over the river, swallowed, with a burning rim; everything it touches is the colour of old blood
    if(ecl){const l=o[0]*.4+o[1]*.4+o[2]*.2,h=Math.pow(g,40)*.09+Math.pow(g,6)*.02;o[0]=l*1.15+h;o[1]=l*.34+h*.13;o[2]=l*.42+h*.1;if(c>.9962){const e=S(.9962,.9969,c),n=Tex.fbm(u*3%1,v*3%1,16,3),k=S(.9992,.9969,c);o[0]+=(.16+n*.22+k*k*2.7-o[0])*e;o[1]+=(.02+n*.03+k*k*.5-o[1])*e;o[2]+=(.018+k*k*.26-o[2])*e}}
    // far trees and roofs against the sky
    const t=.028+Tex.fbm(u,.3,16,4)*.13+(Tex.fbm(u,.7,64,2)-.5)*.05;if(y<t){const k=S(t,t-.012,y);const e=dusk?.012:.0016;for(let i=0;i<3;i++)o[i]+=(e*(i===2?1.3:1)-o[i])*k}};
  // inside: almost nothing, two pale windows, and the bulb when there is power
  const inside=lit=>(x,y,z,u,v,o)=>{const w=Math.abs(y-.12)<.27?Math.max(S(.13,.1,Math.abs(u-.2)),S(.1,.075,Math.abs(u-.71))):0,bar=.35+.65*S(.12,.2,Math.abs((u*46)%1-.5)),k=w*bar*(lit?.25:.4),wall=lit?.05:.007,f=y<0?.55:1;o[0]=wall*f*(lit?1:.8)+k*.55;o[1]=wall*f*(lit?.74:.92)+k*.68;o[2]=wall*f*(lit?.45:1.15)+k*.9;if(lit){const b=S(.86,.99,y)*2.6;o[0]+=b;o[1]+=b*.72;o[2]+=b*.4}};
  // a hospital ceiling: two rows of cold tubes. This is what steel and wet tiles have to show.
  const tubes=(x,y,z,u,v,o)=>{const f=y<0?.5:1;o[0]=.05*f;o[1]=.064*f;o[2]=.062*f;if(y>.15){const a=Math.abs(x/y),b=z/y,k=S(.3,.14,Math.abs(a-.75))*S(.62,.5,Math.abs((b+9)%1.5-.75))*S(4,2.4,Math.abs(b))*3;o[0]+=k*.78;o[1]+=k*.96;o[2]+=k*.94}};
  let gr=false;
  return{MD,sky,env,get ready(){return done},
    grahan(R){if(gr||!done||!env.n)return;gr=true;try{const g=new THREE.PMREMGenerator(R);sky.e=paint(768,384,outside(0,1));env.e=g.fromEquirectangular(sky.e).texture;sky.e.mapping=THREE.UVMapping;sky.e.repeat.x=-1;sky.e.offset.x=1;sky.e.needsUpdate=true;g.dispose()}catch(e){console.warn('grahan:',e.message);delete sky.e;delete env.e}},
    make(R){if(done)return;done=true;try{const g=new THREE.PMREMGenerator(R),add=(k,t,keep)=>{env[k]=g.fromEquirectangular(t).texture;if(!keep)t.dispose()};
      sky.n=paint(768,384,outside(0));sky.d=paint(512,256,outside(1));for(const k of['n','d']){add(k,sky[k],1);sky[k].mapping=THREE.UVMapping;sky[k].repeat.x=-1;sky[k].offset.x=1;sky[k].needsUpdate=true}
      add('dark',paint(128,64,inside(0)));add('lit',paint(128,64,inside(1)));add('tube',paint(256,128,tubes));g.dispose()}catch(e){console.warn('HDRI:',e.message);for(const k in env)delete env[k];for(const k in sky)delete sky[k]}},
    // which light belongs to this moment
    pick(ins,on,dusk){return env[ins?(on?'lit':'dark'):dusk?'d':'n']||null}}
})();

// ---------- emissive maps ----------
const Glow={all:[],
  // coals under the stove: black crust, orange cracks
  coals(){if(Mats.coals)return Mats.coals;const c=Tex.cutGet('coalC',128,128,(g,w)=>{g.fillStyle='#0a0706';g.fillRect(0,0,w,w);for(let i=0;i<90;i++){const s=20+hash2(i)*34;g.fillStyle=`rgb(${s},${s*.9},${s*.86})`;g.beginPath();g.ellipse(hash2(i+1)*w,hash2(i+2)*w,6+hash2(i+3)*9,4+hash2(i+4)*7,hash2(i+5)*3,0,7);g.fill()}}),
    e=Tex.cutGet('coalE',128,128,(g,w)=>{const im=g.createImageData(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const a=Tex.fbm(x/w,y/w,8,4),k=Math.pow(Math.max(0,1-Math.abs(a-.5)*13),1.6)*(.25+.75*Math.min(1,y/w*1.7)),i=(y*w+x)*4;im.data[i]=255*k;im.data[i+1]=105*k*k;im.data[i+2]=22*k*k*k;im.data[i+3]=255}g.putImageData(im,0,0)});
    const p=new THREE.MeshPhongMaterial({map:c,emissiveMap:e,emissive:0xffffff,shininess:4});this.all.push([p,1.6]);const m=Mats.coals=pbr(p,.95);this.all.push([m,3.2]);return m},
  // a clay lamp's flame: drawn on two crossed sheets
  flame(){if(Mats.diya)return Mats.diya;const e=Tex.cutGet('diya',64,96,(g,w,h)=>{const r=g.createRadialGradient(32,66,2,32,60,34);r.addColorStop(0,'#fff6d0');r.addColorStop(.35,'#ffb040');r.addColorStop(.75,'#c03a08');r.addColorStop(1,'#000');g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle=r;g.beginPath();g.moveTo(32,4);g.bezierCurveTo(40,34,52,52,48,72);g.bezierCurveTo(44,92,20,92,16,72);g.bezierCurveTo(12,52,24,34,32,4);g.fill()});
    const m=Mats.diya=new THREE.MeshBasicMaterial({map:e,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:2,fog:false});this.fl=m;return m},
  diya(x,y,z,s=1){const g=new THREE.Group();for(const r of[0,Math.PI/2]){const o=new THREE.Mesh(new THREE.PlaneGeometry(.05*s,.075*s),this.flame());o.position.set(x,y+.035*s,z);o.rotation.y=r;o.castShadow=false;g.add(o)}return g},
  tick(t){SAANS.t.value=t%1000;const f=.72+.2*Math.sin(t*1.7)+.12*Math.sin(t*5.3);for(const[m,k]of this.all)m.emissiveIntensity=k*f;if(this.fl)this.fl.color.setScalar(1.5+.35*Math.sin(t*13)*Math.sin(t*7.1)+.2*Math.sin(t*23))}
};
