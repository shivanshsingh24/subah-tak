// rig.js — your own animated Dadi (for example from Mixamo), played with THREE.AnimationMixer.
// HOW TO USE: put the files in a folder called "model" beside index.html and write their names below. Leave '' for what you do not have.
//   One .glb with all animations inside:  model:'model/dadi.glb'   (clips are found by name: Idle, Walk, Run, Attack, Sleep)
//   Mixamo .fbx files:                    model:'model/dadi.fbx', walk:'model/walk.fbx', attack:'model/attack.fbx' ...
// Quick test on a PC: open the game and drop the file(s) on the picture. Nothing is saved; it lasts until the page is closed.
const RIG={
  files:{model:'',idle:'',walk:'',run:'',attack:'',sleep:''},
  height:1.6,   // how tall she stands (metres, before the game's own 1.06)
  turn:0,       // if she walks backwards write Math.PI, sideways Math.PI/2
  words:{idle:/idle|stand|breath/i,walk:/walk|limp|shuffl|drag/i,crawl:/crawl|spider|four/i,run:/run|chase|sprint/i,attack:/attack|bite|punch|swip|lunge|jump|scream|grab/i,sleep:/sleep|lying|laying/i},
  ready:null,note:()=>{},onready:()=>{}
};
// ---------- ulte pair: feet turned to face backwards, like a chudail ----------
// The foot is not turned by its bone every frame: skin between shin and foot would then be crushed flat at the ankle (the "candy wrapper" fault).
// Instead the skin itself is turned once, round the ankle, in the resting pose. Every animation then carries the turned foot with it, at no cost per frame.
//   at: attributes by name, ix: index arrays that share them, w: how much each corner belongs to the foot (0..1), c: ankle, u: up. wf(x,y,z), if given, is w at any place.
function ulteSkin(at,ix,w,c,u,wf,fine=.17){
  const N=Object.keys(at),A={},P=at.position;for(const k of N){const a=at[k],s=a.itemSize,o=new Array(a.count*s);for(let i=0;i<a.count;i++)for(let j=0;j<s;j++)o[i*s+j]=j===0?a.getX(i):j===1?a.getY(i):j===2?a.getZ(i):a.getW(i);A[k]=o}
  w=Array.from(w);const mid=new Map(),half=(a,b)=>{const key=a<b?a*1e6+b:b*1e6+a;let m=mid.get(key);if(m!==undefined)return m;m=w.length;mid.set(key,m);
    for(const k of N){if(k==='skinIndex'||k==='skinWeight')continue;const s=at[k].itemSize,o=A[k];for(let j=0;j<s;j++)o.push((o[a*s+j]+o[b*s+j])/2)}
    if(at.skinIndex){const t={};for(const v of[a,b])for(let j=0;j<4;j++){const g=A.skinWeight[v*4+j];if(g)t[A.skinIndex[v*4+j]]=(t[A.skinIndex[v*4+j]]||0)+g/2}const e=Object.entries(t).sort((p,q)=>q[1]-p[1]).slice(0,4),all=Object.values(t).reduce((p,q)=>p+q,0),got=e.reduce((p,q)=>p+q[1],0)||1;for(let j=0;j<4;j++){A.skinIndex.push(e[j]?+e[j][0]:0);A.skinWeight.push(e[j]?e[j][1]*all/got:0)}}
    const p=A.position;w.push(wf?wf(p[m*3],p[m*3+1],p[m*3+2]):(w[a]+w[b])/2);return m};
  // the ankle needs enough corners to turn smoothly: split only the triangles that lie across the turn
  const cut=(a,b)=>Math.abs(w[a]-w[b])>fine,out=ix.map((L,li)=>{for(let r=0;r<6;r++){const o=[];let n=0;for(let i=0;i<L.length;i+=3){const a=L[i],b=L[i+1],d=L[i+2],x=cut(a,b)?half(a,b):-1,y=cut(b,d)?half(b,d):-1,z=cut(d,a)?half(d,a):-1,k=(x>=0)+(y>=0)+(z>=0);if(!k){o.push(a,b,d);continue}n++;
      if(k===3)o.push(a,x,z,x,b,y,z,y,d,x,y,z);else if(k===1){if(x>=0)o.push(a,x,d,x,b,d);else if(y>=0)o.push(a,b,y,a,y,d);else o.push(a,b,z,z,b,d)}
      else if(x<0)o.push(a,b,y,a,y,z,z,y,d);else if(y<0)o.push(a,x,z,x,b,d,x,d,z);else o.push(a,x,d,x,b,y,x,y,d)}L=o;if(!n)break}return L});
  const v=new THREE.Vector3(),q=new THREE.Quaternion();for(let i=0;i<w.length;i++){if(w[i]<=0)continue;const t=Math.min(1,w[i]);q.setFromAxisAngle(u,Math.PI*t*t*(3-2*t));for(const k of['position','normal','tangent']){if(!A[k])continue;const s=at[k].itemSize,o=A[k];v.set(o[i*s],o[i*s+1],o[i*s+2]);if(k==='position')v.sub(c);v.applyQuaternion(q);if(k==='position')v.add(c);o[i*s]=v.x;o[i*s+1]=v.y;o[i*s+2]=v.z}}
  const res={};for(const k of N){const T=at[k].array.constructor;res[k]=new THREE.BufferAttribute(T===Float32Array?new T(A[k]):T.from(A[k],Math.round),at[k].itemSize,at[k].normalized)}
  return{at:res,ix:out,w}}
// A rigged model (Mixamo, Blender, 3ds Max names): find both feet by name, then turn the skin that hangs on them.
RIG.ulte=true;RIG.feet={left:'',right:''}; // write the bone names here if they are not found by themselves
function ulteRig(model){
  if(!RIG.ulte)return 0;const B=[],V=THREE.Vector3;model.updateMatrixWorld(true);model.traverse(o=>{if(o.isBone)B.push(o)});
  const cl=n=>n.replace(/^.*mixamorig\d*:?/i,''),foot=n=>/foot|ankle/i.test(n)&&!/toe|(^|[^a-z])ik|ik([^a-z]|$)|pole|end|roll|ctrl/i.test(n),side=n=>/left/i.test(n)?'left':/right/i.test(n)?'right':/(^|[^a-z])l([^a-z]|$)|(foot|ankle)L\d*$|^L(Foot|Ankle)/.test(n)||/[_. ]l([_. ]|\d*$)|^l[_. ]/i.test(n)?'left':/(^|[^a-z])r([^a-z]|$)|(foot|ankle)R\d*$|^R(Foot|Ankle)/.test(n)||/[_. ]r([_. ]|\d*$)|^r[_. ]/i.test(n)?'right':'';
  const F={};for(const s of['left','right'])F[s]=B.find(b=>RIG.feet[s]&&b.name===RIG.feet[s])||B.find(b=>foot(cl(b.name))&&side(cl(b.name))===s);
  if(!F.left||!F.right){console.log('Pair ki haddi nahi mili. Model ki saari haddiyan ('+B.length+'):\n'+B.map(b=>b.name).join('\n')+"\nrig.js mein RIG.feet={left:'...',right:'...'} mein sahi naam likho.");RIG.note('Pair ki haddi nahi mili. Saare naam console mein hain.');return 0}
  let n=0;const done=new Map();model.traverse(o=>{if(!o.isSkinnedMesh)return;if(done.has(o.geometry)){o.geometry=done.get(o.geometry);return}const S=o.skeleton,src=o.geometry,bi=o.bindMatrix.clone().invert(),id=b=>S.bones.indexOf(b),at0=i=>new V().setFromMatrixPosition(S.boneInverses[i].clone().invert()).applyMatrix4(bi),fi=[id(F.left),id(F.right)];if(fi[0]<0||fi[1]<0||!src.attributes.skinIndex)return;
    // up = from the feet to the topmost bone, in the resting pose
    let t=F.left;for(let b=F.left;b;b=b.parent)if(id(b)>=0)t=b;const c=fi.map(at0),u=at0(id(t)).sub(c[0].clone().add(c[1]).multiplyScalar(.5)).normalize();for(const a of[[1,0,0],[0,1,0],[0,0,1]]){const x=new V(...a),d=u.dot(x);if(Math.abs(d)>.9)u.copy(x).multiplyScalar(Math.sign(d))}
    let at={...src.attributes};const cnt=at.position.count,all=src.index?Array.from(src.index.array):Array.from({length:cnt},(_,i)=>i),gr=src.groups.length?src.groups:[{start:0,count:all.length,materialIndex:0}];let ix=gr.map(g=>all.slice(g.start,g.start+Math.min(g.count,all.length-g.start))),hit=0;
    [F.left,F.right].forEach((f,k)=>{const set=new Set();f.traverse(b=>{const i=id(b);if(i>=0)set.add(i)});const I=at.skinIndex,W=at.skinWeight,w=[];for(let i=0;i<I.count;i++){const a=[I.getX(i),I.getY(i),I.getZ(i),I.getW(i)],g=[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)];let s=0,m=0;a.forEach((x,j)=>{s+=g[j];if(set.has(x))m+=g[j]});w.push(s?m/s:0);if(m)hit++}const r=ulteSkin(at,ix,w,c[k],u);at=r.at;ix=r.ix});
    if(!hit)return;const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const L=[].concat(...ix);g.setIndex(L);if(src.groups.length){let s=0;ix.forEach((x,i)=>{g.addGroup(s,x.length,gr[i].materialIndex);s+=x.length})}g.boundingSphere=src.boundingSphere;done.set(src,g);o.geometry=g;n++});return n}
(()=>{
  const lib={},need=f=>lib[f]||(lib[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/'+f;s.onload=ok;s.onerror=()=>{delete lib[f];s.remove();no(Error('lib/'+f+' nahi mila'))};document.head.appendChild(s)}));
  async function read(name,url){const fbx=/\.fbx$/i.test(name);if(fbx){await need('fflate.min.js');await need('FBXLoader.js')}else await need('GLTFLoader.js');await need('SkeletonUtils.js');
    return new Promise((ok,no)=>new THREE[fbx?'FBXLoader':'GLTFLoader']().load(url,r=>ok(fbx?{scene:r,animations:r.animations||[]}:{scene:r.scene,animations:r.animations}),null,e=>no(e instanceof Error?e:Error(name+' nahi khula'))))}
  const kind=n=>Object.keys(RIG.words).find(k=>RIG.words[k].test(n));
  // The game moves her itself, so the walk must stay on the spot: sideways travel of the hips is taken out of every clip.
  function still(c){for(const t of c.tracks)if(/(hips|pelvis|root)[^.]*\.position$/i.test(t.name))for(let i=0;i<t.values.length;i+=3){t.values[i]=t.values[0];t.values[i+2]=t.values[2]}return c}
  // list: [{name,url,as}] — the first file that holds a body is the model, the rest only lend their movements
  RIG.load=async list=>{let model=null;const clips={},rest=[];for(const f of list){const r=await read(f.name,f.url);let body=0;r.scene.traverse(o=>{if(o.isSkinnedMesh)body++});if(body&&!model)model=r.scene;
      r.animations.forEach((c,i)=>{const k=f.as&&f.as!=='model'?f.as:kind(c.name)||(r.animations.length===1?kind(f.name):null);if(k&&!clips[k])clips[k]=still(c);else rest.push(still(c))})}
    if(!model)throw Error('Is file mein haddiyon wala (rigged) model nahi hai');if(!clips.walk)clips.walk=rest[0]||clips.run||clips.idle;if(!clips.walk)throw Error('Model mein koi animation nahi mila');
    ulteRig(model);let tris=0;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),h=box.max.y-box.min.y||1;model.traverse(o=>{if(o.isMesh){const g=o.geometry;tris+=(g.index?g.index.count:g.attributes.position.count)/3;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}if(o.isLight)o.visible=false});
    RIG.ready={model,clips,scale:RIG.height/h,low:-box.min.y*RIG.height/h,tris:Math.round(tris)};RIG.note(`Naya model lag gaya: ${Object.keys(clips).join(', ')}`+(tris>60000?`. Par ${Math.round(tris/1000)} hazaar triangle hain, phone par atkega.`:'.'));RIG.onready();return RIG.ready};
  RIG.start=()=>{const f=RIG.files;if(f.model)RIG.load(Object.keys(f).filter(k=>f[k]).map(k=>({name:f[k],url:f[k],as:k==='model'?null:k}))).catch(e=>{console.warn('rig:',e.message);RIG.note('Model nahi laga: '+e.message)})};
  // Hang the new body on an existing killer. The old body stays hidden underneath and keeps the game's timing.
  RIG.attach=K=>{const R=RIG.ready;if(!R||K.rig)return;const o=THREE.SkeletonUtils.clone(R.model),w=new THREE.Group(),s=R.model.scale;o.scale.set(s.x*R.scale,s.y*R.scale,s.z*R.scale);o.position.y=R.low;w.rotation.y=RIG.turn;w.add(o);const hold=new THREE.Group();hold.add(w);K.root.add(hold);
    const mixer=new THREE.AnimationMixer(o),act={};for(const k in R.clips)act[k]=mixer.clipAction(R.clips[k]);if(act.attack){act.attack.clampWhenFinished=true;act.attack.setLoop(THREE.LoopOnce)}let head=null;o.traverse(b=>{if(b.isBone&&!head&&/head$/i.test(b.name.replace(/[_:. ]?\d*$/,'')))head=b});
    K.me.visible=false;for(const e of K.eyes)e.g.visible=false;K.rig={mixer,act,cur:null,head,hold,q:new THREE.Quaternion(),e:new THREE.Euler()}};
  RIG.pose=(K,sp,dt,mode)=>{const g=K.rig,A=g.act,sl=mode==='sleep',hit=!sl&&(K.swing>.04||K.lunge>0);let k=sl?(A.sleep?'sleep':'idle'):hit&&A.attack?'attack':K.cr>.3&&A.crawl?'crawl':sp>.12?(mode==='chase'&&A.run?'run':'walk'):'idle';const frozen=!A[k];if(frozen)k='walk';
    if(g.cur!==k){const n=A[k];n.reset().setEffectiveWeight(1).play();if(g.cur)n.crossFadeFrom(A[g.cur],k==='attack'?.08:.2,false);g.cur=k}
    A[k].timeScale=frozen?0:k==='walk'?clamp(sp/1.05,.45,2.4):k==='run'||k==='crawl'?clamp(sp/2.4,k==='crawl'?.1:.6,1.8):1;if(g.head&&g.base)g.head.quaternion.copy(g.base);g.mixer.update(dt);if(g.head)(g.base=g.base||new THREE.Quaternion()).copy(g.head.quaternion);
    g.hold.rotation.x=sl&&!A.sleep?-Math.PI/2:0;g.hold.position.set(0,sl&&!A.sleep?.17:0,sl&&!A.sleep?.8:0);
    // no crawl animation in the file: the whole body tips forward and rocks close to the floor instead
    if(!sl&&K.cr>.01&&!A.crawl){g.hold.rotation.x=1.15*K.cr;g.hold.position.set(0,(-.1+Math.abs(Math.sin(K.cph||0))*.08)*K.cr,-.5*K.cr)}
    // on top of any animation: she still looks at you, and her neck still jerks
    if(g.head&&!sl){g.e.set(clamp(K.hp,-.4,.4),clamp(K.hy,-.9,.9),K.jz||0);g.head.quaternion.multiply(g.q.setFromEuler(g.e))}};
  // drop files on the page to try them
  addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{const L=[...(e.dataTransfer?.files||[])].filter(f=>/\.(glb|gltf|fbx)$/i.test(f.name));if(!L.length)return;e.preventDefault();RIG.note('Model khul raha hai...');RIG.load(L.map(f=>({name:f.name,url:URL.createObjectURL(f)}))).catch(x=>RIG.note('Model nahi laga: '+x.message))});
})();
