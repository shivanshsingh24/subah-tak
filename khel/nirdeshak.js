// nirdeshak.js — the director. It watches how you play and decides how close Dadi may come: it keeps the tension, sends her where a sound
// was made, brings her up behind you when it has been quiet for too long, lets her only stare sometimes, runs down the torch,
// lets you hold a door against her, and makes everything harder the further you get.
// Three moods, read from her own brain: GHAAT (lurking), TALAASH (she heard something), PEECHHA (the hunt).
const NIR={
  drain:[420,300,215],      // seconds a full torch lasts: Aasaan, Theek, Daravna
  door:[4.2,5.2,6.4],       // how long she pushes at a door before she gives up
  push:[.30,.40,.50],       // how fast the door slips out of your hands, per second (a tap gives .13 back)
  quiet:[100,65,44],         // so long without meeting her, and she comes up from behind
  relief:[30,22,16],        // peace after a chase
  run:.16,walk:.24,ears:.5,sight:.18,scent:.25, // how much she gains from the first to the last task
  cap:3.2                   // she never runs faster than this because of the tasks: you run 3.25
};
function Nirdeshak(G,X){
  const {F,P,W,S}=G,K=G.K,C=K.cfg,B={run:C.run,walk:C.walk,sight:C.sight,ears:C.ears,scent:C.scent},$=X.$,di=()=>X.SV.diff,soft=()=>X.SV.soft,N=W.nav,dadi=S.killer.kind==='dadi';
  const n={t:0,prog:0,rel:0,met:0,th:null,cd:0,fake:rand(25,45),st:rand(22,40),gh:null,off:0,dead:0,gap:0,call:0,ring:0};
  const hyp=Math.hypot,ang=(x,z)=>{const a=Math.atan2(-(x-P.x),-(z-P.z))-P.yaw;return Math.atan2(Math.sin(a),Math.cos(a))};
  if(F.bat===undefined)F.bat=1;
  const mash=!!(S.env&&S.env.mash),cellName=mash?'Tel ki kuppi':'Battery';

  // ---------- how far the story has come: 0 at the first scare, 1 at the last task ----------
  const L=(MADAD[S.id]||{steps:[]}).steps,done=()=>L.reduce((a,s)=>a+(F[s[1]]?1:0),0),h0=L.findIndex(s=>s[1]==='horror');$('dab').hidden=true;$('hud').classList.remove('th');
  function progress(){if(!F.horror)return 0;const d=done();if(F.nir0===undefined)F.nir0=h0<0?d:h0+1;return clamp((d-F.nir0)/Math.max(1,L.length-1-F.nir0),0,1)}
  function harder(){const p=n.prog=progress(),q=n.rel>0,f=C.fast||1;
    C.run=B.run*Math.max(1,Math.min(1+NIR.run*p,NIR.cap/(B.run*f)));C.walk=B.walk*(1+NIR.walk*p);C.ears=B.ears*(1+NIR.ears*p);
    C.sight=B.sight*(1+NIR.sight*p)*(P.torch?[1,1.08,1.12][di()]:.86);C.scent=q||G.aas?0:clamp(B.scent+NIR.scent*p+(n.t>55?[.12,.25,.3][di()]:0),0,.85)}

  // ---------- tension: 0 to 100 ----------
  const up=v=>{n.t=clamp(n.t+v,0,100)};
  const hear=K.hear;K.hear=(x,z,r,l)=>{if(F.horror&&!P.hidden){up(Math.min(16,r*(r<4?.18:.55)));if(r>=7)n.ring=Math.max(n.ring,Math.min(1,r/16))}hear(x,z,r,l)};

  // ---------- places on the floor where a thing can lie ----------
  const free=(x,z,m=1)=>{if(W.aas&&W.aas.on(x,z,.6))return false;const i=Math.floor((x-N.x0)/N.C),j=Math.floor((z-N.z0)/N.C);for(let a=-m;a<=m;a++)for(let b=-m;b<=m;b++)if(N.g[(j+b)*N.nx+i+a]!==0)return false;return true};
  function spots(k,seed,used){const R=W.rooms.filter(r=>!r.stair&&r.id!=='AAS'&&r.id!=='KM'&&r.w>1.6&&r.d>1.6),o=[];for(let i=0;i<500&&o.length<k;i++){const h=q=>hash2(seed*1.37+i*2.71+q*17.3),r=R[Math.floor(h(1)*R.length)%R.length],x=r.x+.45+h(2)*(r.w-.9),z=r.z+.45+h(3)*(r.d-.9);
      if(!free(x,z)||[...o,...used].some(p=>hyp(p[0]-x,p[1]-z)<2.4)||G.hots.some(h=>h.x!==undefined&&!h.nir&&hyp(h.x-x,h.z-z)<.85)||S.traps&&S.traps.some(t=>hyp(t[0]-x,t[1]-z)<.9)||(G.traps||[]).some(t=>t.on&&hyp(t.x-x,t.z-z)<1)||hyp(S.wake.x-x,S.wake.z-z)<1.6)continue;o.push([x,z])}return o}
  // brass pots left on the floor: walk into one upright and the whole house hears it
  const pot=i=>{const b=mat('brass',{sh:60,c:i%2?0xc8a070:0xb0b4b8}),g=new THREE.Group();g.add(i%3===2?lathe([[0,0],[.13,.004],[.165,.03],[.172,.034],[.16,.03],[.125,.012],[0,.01]],b,0,0,0,26):lathe([[0,0],[.05,.004],[.088,.05],[.092,.085],[.06,.13],[.045,.145],[.07,.172],[.064,.17],[.04,.147],[0,.14]],b,0,0,0,22));const m=mergeStatic(g);m.userData.nl=1;G.scene.add(m);return m};
  G.bartan=dadi?[0,1,2,3,4].map(i=>({m:pot(i),on:false,x:0,z:0,vx:0,vz:0,sp:0,thali:i%3===2})):[];
  // cells for the torch, or little bottles of oil where the light is a flame
  const cell=()=>{const g=new THREE.Group();if(mash)g.add(cyl(.03,.036,.09,mat('brass',{sh:50}),0,.045,0,12),cyl(.012,.02,.04,mat('brass',{sh:50}),0,.11,0,10));else for(const s of[-1,1])g.add(cyl(.017,.017,.075,flatMat(s<0?0xb23a1c:0x3a5a2a),s*.022,.019,s*.012,12,Math.PI/2),cyl(.007,.007,.008,mat('steel'),s*.022,.019,s*.012+.041,8,Math.PI/2));g.scale.setScalar(1.5);const m=mergeStatic(g);m.userData.nl=1;G.scene.add(m);return m};
  const cells=[0,1,2,3].map(i=>{const c={m:cell(),i,x:0,z:0};c.h=G.hot({id:'cell'+i,nir:1,abs:1,x:0,y:.1,z:0,label:cellName+' uthao',small:1,when:()=>!!F.horror&&c.ok&&F['cl'+i]!==G.night,act:()=>{F['cl'+i]=G.night;F.bat=Math.min(1,F.bat+.55);Snd.pick();G.hand=.5;G.say(mash?'Mashal mein tel daal diya. Ab thodi der aur jalegi.':'Nayi battery. Torch phir se tez hai.');G.save()}});return c});
  function place(){const s=(F.sd||1)*.013+G.night*3.1,a=spots(cells.length,s+5,[]),b=spots(G.bartan.length,s+91,a);
    cells.forEach((c,i)=>{c.ok=!!a[i];if(c.ok){[c.x,c.z]=a[i];c.h.x=c.x;c.h.z=c.z;c.h.y=.1+W.hy(c.x,c.z);c.m.position.set(c.x,W.hy(c.x,c.z)+.004,c.z);c.m.rotation.y=hash2(i+G.night)*6}});
    G.bartan.forEach((q,i)=>{q.on=!!b[i];q.vx=q.vz=q.sp=0;if(q.on){[q.x,q.z]=b[i];q.m.position.set(q.x,W.hy(q.x,q.z)+.006,q.z);q.m.rotation.set(0,hash2(i)*6,0)}})}
  const set0=G.set;G.set=()=>{set0&&set0();F.bat=Math.max(F.bat,.6);n.t=0;n.rel=12;n.met=0;end();hush();place()};place();
  function pots(dt){for(const q of G.bartan){q.m.visible=!!F.horror&&(q.on||q.sp>0||q.done===G.night);
      if(q.sp>0){const s=q.sp;q.sp=Math.max(0,q.sp-dt*2.3);const x=q.x+q.vx*s*dt,z=q.z+q.vz*s*dt;if(free(x,z,0)){q.x=x;q.z=z}else{q.vx*=-.5;q.vz*=-.5}q.m.position.set(q.x,W.hy(q.x,q.z)+(q.thali?.01+.04*s*Math.abs(Math.sin(G.t*22)):.085),q.z);if(q.thali)q.m.rotation.set(Math.sin(G.t*24)*.16*s,G.t*5,Math.cos(G.t*24)*.16*s);else q.m.rotation.set(Math.PI/2,Math.atan2(q.vx,q.vz)+Math.PI/2,G.t*7*s,'YXZ')}
      else if(q.on&&F.horror&&!P.hidden&&hyp(q.x-P.x,q.z-P.z)<.32){const v=hyp(P.vx,P.vz);if(v<.25)continue;if(P.crouch){if(!q.sl){q.sl=1;Snd.play('ghanti',{v:.05,r:1.9})}continue}
        q.on=false;q.done=G.night;q.sp=1.5;q.vx=P.vx/v*1.5+rand(-.4,.4);q.vz=P.vz/v*1.5+rand(-.4,.4);clang(q.x,q.z,1);G.noise(q.x,q.z,16);G.shake=Math.max(G.shake,.02);if(!F.tbar){F.tbar=1;G.say('Bartan gir gaya! Usne sun liya hoga. Chhupo!')}}}}
  function clang(x,z,v){for(const[d,r,k]of[[0,2.1,1],[.13,2.6,.7],[.3,2.3,.5],[.42,2.9,.35],[.52,2.7,.25]])Snd.play('ghanti',{x,z,v:.42*v*k,r:r*rand(.95,1.05),d,lp:5200});Snd.play('scrape',{x,z,v:.5*v,r:1.7,d:.2})}
  // running into a chair, a table, a trunk
  n.bump=(c,v)=>{if(!F.horror||P.hidden||P.crouch||G.t<n.bt||v<2.3||c.wall||c.door||c.gate||c.x1-c.x0>3.2||c.z1-c.z0>3.2)return;n.bt=G.t+3.5;Snd.play('wood2',{v:1.1,r:.8});Snd.play('scrape',{v:.8,r:.55});G.shake=Math.max(G.shake,.022);G.noise(P.x,P.z,12);if(!F.tbmp){F.tbmp=1;G.say('Takkar! Andhere mein daudoge to aawaz hogi.')}};n.bt=0;

  // ---------- the torch ----------
  // It never goes fully dark by itself: an empty one still glimmers, and a rest gives a little back.
  function torch(dt){const near=K.on&&K.st!=='sleep'&&!X.neeche()&&!G.aas?G.kd:99,use=P.torch&&F.horror&&!P.hidden&&!G.aas;
    if(G.aas)F.bat=Math.min(1,F.bat+dt/55);else if(use)F.bat=Math.max(0,F.bat-dt/NIR.drain[di()]);else if(F.bat<.3)F.bat=Math.min(.3,F.bat+dt/90);
    if(F.horror&&F.bat<.2&&!n.low&&P.torch){n.low=1;G.say(mash?'Mashal bujh rahi hai. Farsh par tel ki kuppi dhoondo, ya thodi der bujha do.':'Torch ki battery khatam ho rahi hai. Farsh par nayi battery dhoondo, ya thodi der band rakho.')}if(F.bat>.4)n.low=0;
    // off-beats: never more than about two a second, and shallow in the gentle mode
    n.off-=dt;n.gap-=dt;const u=near<5?1-near/5:0,w=F.bat<.2?1-F.bat/.2:0,k=Math.max(u,w*.7);
    if(use&&k>.02&&n.off<=0&&n.gap<=0){if(near<3.1&&Math.random()<.4+.3*n.prog&&G.t>n.dead){n.off=rand(.6,1.25);n.dead=G.t+7;Snd.tik(.12);if(!F.ttor){F.ttor=1;G.say(mash?'Mashal apne aap bujh rahi hai... woh bahut paas hai.':'Torch apne aap band ho rahi hai... woh bahut paas hai.')}}else n.off=rand(.07,.17);n.gap=n.off+rand(.45,2.6-2*k)}
    const o=n.off>0?(soft()?.5:.06):1;G.tf=(F.bat<=0?.34:F.bat<.2?.5+F.bat*2.5:1)*o*(1-.25*u);
    const b=Math.round(F.bat*20)*5;if(b!==n.bs){n.bs=b;const e=$('tor').style;e.setProperty('--b',b+'%');e.setProperty('--bc',b<20?'#ff5a48':b<45?'#ffd58a':'#9fe0a8')}}

  // ---------- holding a door against her ----------
  const side=(d,o)=>(d.hor?o.z>d.z:o.x>d.x)?1:-1;
  // asked by her brain when a shut door is in her way: true = it does not open now
  G.thaam=d=>{if(n.th){if(n.th.d!==d)return false;n.th.live=G.t;return true}
    if(G.t<n.cd||!F.horror||G.safe||P.hidden||P.peek||G.stuck>0||d.want||d.open>.6||hyp(P.x-d.x,P.z-d.z)>1.75||side(d,P)===side(d,K)||hyp(K.x-d.x,K.z-d.z)>1.9)return false;
    n.th=G.th={d,p:.62,t:0,live:G.t,b:0,hold:false,go:0,k:-1};X.stop();P.vx=P.vz=0;$('dab').hidden=false;$('hud').classList.add('th');Snd.slam(d.x,d.z);G.shake=.05;up(25);K.st==='chase'||G.alert(1);G.say(F.tdr?'Darwaza pakdo!':X.touch()?'DARWAZA PAKDO! Button baar baar dabao, ya dabaye rakho!':'DARWAZA PAKDO! Space ya button baar baar dabao!');F.tdr=1;return true};
  function end(){if(!n.th)return;n.th=G.th=null;$('dab').hidden=true;$('hud').classList.remove('th')}
  n.push=()=>{const h=n.th;if(!h)return;h.p=Math.min(1,h.p+.13);h.tap=.1;G.shake=Math.max(G.shake,.01)};
  n.grip=v=>{if(n.th){n.th.hold=v;if(v)n.push()}};
  // walking away lets go
  n.move=(l,dt)=>{const h=n.th;if(l>.6){h.go+=dt;if(h.go>.45)fail()}else h.go=0;return 0};
  function fail(){const h=n.th;if(!h)return;const d=h.d,s=side(d,P);end();n.cd=G.t+14;G.killerDoor(d);d.open=Math.max(d.open,.5);Snd.slam(d.x,d.z);G.shake=.08;if(d.hor)P.vz=s*4.2;else P.vx=s*4.2;K.stuck=1.25;K.st='chase';K.seen=1;K.lose=0;K.last=[P.x,P.z];if(!G.dang)G.alert(2);G.say('Darwaza khul gaya! BHAAGO!')}
  function win(){const h=n.th;end();n.cd=G.t+3;Snd.rasp(1.2,.8);leave(h.d);G.say('Woh ruk gayi... kadam door jaa rahe hain.','Ab jaldi niklo. Woh doosre raaste se aa sakti hai.')}
  // she loses interest and walks to the far end of the place, not through that door
  function leave(no){K.st='patrol';K.seen=0;K.lose=0;K.path=null;K.wait=1;K.lg=0;G.dang=0;n.rel=NIR.relief[di()]*(1-.35*n.prog);n.t=Math.min(n.t,18);far(no)}
  function far(no){const R=W.rooms.filter(r=>!r.stair&&r.id!=='AAS'&&Math.abs(W.hy(r.x+r.w/2,r.z+r.d/2)-W.hy(K.x,K.z))<1).sort((a,b)=>hyp(b.x+b.w/2-P.x,b.z+b.d/2-P.z)-hyp(a.x+a.w/2-P.x,a.z+a.d/2-P.z));for(const r of R)if(K.send(r.x+r.w/2,r.z+r.d/2,no))return true;
    // no way round: she backs off as far as her side allows
    let b=null,bd=hyp(K.x-P.x,K.z-P.z)+.8;for(let i=0;i<60;i++){const x=K.x+rand(-7,7),z=K.z+rand(-7,7),d=hyp(x-P.x,z-P.z);if(d>bd&&X.roomAt(x,z)&&free(x,z,0)&&K.send(x,z,no)){bd=d;b=[x,z]}}return!!b&&K.send(b[0],b[1],no)}
  function door(dt){const h=n.th;if(!h)return;if(G.t-h.live>.4){end();return}const d=h.d;h.t+=dt;h.p-=dt*NIR.push[di()]*(1+.3*n.prog);if(h.hold)h.p=Math.min(1,h.p+dt*.36);K.lose=0;K.last=[P.x,P.z];
    // she throws herself at it; the leaf gives a hand's width and comes back
    h.b-=dt;if(h.b<=0){h.b=rand(.55,.95);d.sgn=side(d,K);d.open=Math.max(d.open,.05+.1*(1-h.p));Math.random()<.5?Snd.slam(d.x,d.z):Snd.play('knockw',{x:d.x,z:d.z,v:1.5});G.shake=Math.max(G.shake,.03);if(navigator.vibrate)try{navigator.vibrate(40)}catch{}}
    const a=Math.atan2(-(d.x-P.x),-(d.z-P.z))-P.yaw;P.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*6);G.hb=Math.max(G.hb||0,.9);
    const k=Math.round(h.p*40);if(k!==h.k){h.k=k;$('dab').firstChild.style.height=k*2.5+'%';$('dab').classList.toggle('warn',h.p<.35)}
    if(h.p<=0)fail();else if(h.t>=NIR.door[di()]*(1+.25*n.prog))win()}

  // ---------- quiet for too long: she is suddenly in the room behind you ----------
  function behind(){const y=W.hy(P.x,P.z);let best=null,bs=-1e9;for(let i=0;i<70;i++){const a=rand(0,TAU),r=rand(5.5,10.5),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!X.roomAt(x,z)||!free(x,z)||Math.abs(W.hy(x,z)-y)>.6||sees(W,P.x,P.z,x,z)||K.rah&&K.rah.safe(x))continue;const s=Math.abs(ang(x,z))-r*.05+Math.random()*.5;if(s>bs){bs=s;best=[x,z]}}
    if(!best)return false;const p=N.path(best[0],best[1],P.x,P.z,W.plan.ghost);if(!p||p.length*N.C<5||p.length*N.C>20)return false;
    [K.x,K.z]=best;K.path=null;K.st='patrol';K.wait=1.2;K.seen=0;K.lose=0;K.dir=Math.atan2(P.x-K.x,P.z-K.z);G.kd=hyp(K.x-P.x,K.z-P.z);
    // it is fair: one board creaks where she now stands
    Snd.creak(.8,K.x,K.z);Snd.play('creak1',{x:K.x,z:K.z,v:.6,r:.7,d:.5});if(di()>0)K.send(P.x,P.z);else{const r=X.roomAt(P.x,P.z);r&&K.send(r.x+r.w/2,r.z+r.d/2)}return true}

  // ---------- she only looks ----------
  // Half a face at the edge of a doorway, a pillar, a corner. She does nothing. Put the light on her or walk up, and nobody was there.
  function edges(){const o=[],fy=W.hy(P.x,P.z);for(const r of[4.6,6,7.5,9.2,11]){let was=null;for(let a=-.62;a<=.62;a+=.02){const y=P.yaw+a,x=P.x-Math.sin(y)*r,z=P.z-Math.cos(y)*r,v=sees(W,P.x,P.z,x,z);if(was!==null&&v!==was&&Math.abs(a)>.13){const s=v?1:-1,b=a+s*.004,q=P.yaw+b,X0=P.x-Math.sin(q)*r,Z0=P.z-Math.cos(q)*r;if(X.roomAt(X0,Z0)&&Math.abs(W.hy(X0,Z0)-fy)<.5&&!W.cols.some(c=>X0>c.x0-.2&&X0<c.x1+.2&&Z0>c.z0-.2&&Z0<c.z1+.2)&&hyp(X0-K.x,Z0-K.z)>3)o.push([X0,Z0,s,r])}was=v}}return o}
  // or a shut door opens a hand's width, and an eye is there
  function gap(){const L=G.doors.filter(d=>{if(d.lock||d.barred||d.want||d.open>.02||d.id==='front')return false;const e=hyp(d.x-P.x,d.z-P.z),k=1-.35/e;return e>2.9&&e<9&&Math.abs(ang(d.x,d.z))<.8&&sees(W,P.x,P.z,P.x+(d.x-P.x)*k,P.z+(d.z-P.z)*k)});if(!L.length)return null;
    const d=L[Math.random()*L.length|0],s=-side(d,P),l=d.leaf.getWorldPosition(new THREE.Vector3()),u=d.hor?Math.sign(d.x-l.x)||1:Math.sign(d.z-l.z)||1,w=(d.w||1)*.27,x=d.hor?d.x+u*w:d.x+s*.36,z=d.hor?d.z+s*.36:d.z+u*w;if(!X.roomAt(x,z)||hyp(x-K.x,z-K.z)<3)return null;return[x,z,0,0,d,s]}
  function stare(){if(G.do2())return false;const e=edges(),g=gap(),c=g&&(!e.length||Math.random()<.5)?g:e[Math.random()*e.length|0];if(!c)return false;if(c[4]){c[4].sgn=c[5];c[4].want=.5;Snd.creak(.55,c[4].x,c[4].z)}if(!G.gho){G.gho=makeKiller('dadi');G.scene.add(G.gho.root)}const q=G.gho,r=q.root;r.position.set(c[0],W.hy(c[0],c[1]),c[1]);r.rotation.set(0,Math.atan2(P.x-c[0],P.z-c[1]),0);q.ty=q.hy=0;q.mix=0;q.lt=0;q.crawl=q.cr=0;q.ph=1.2;r.visible=true;G.ghT=1e9;G.gh0=0;n.gh={t:0,lit:0,s:c[2]||(Math.random()<.5?1:-1),D:c[4],life:rand(9,16)};return true}
  function hush(){if(!n.gh)return;const D=n.gh.D;if(D&&D.want===.5)D.want=0;n.gh=null;if(G.gho){G.gho.root.rotation.z=0;G.gho.root.visible=false}}
  function staring(dt){const h=n.gh;if(!h)return;const q=G.gho,r=q.root;if(!r.visible){hush();return}h.t+=dt;const x=r.position.x,z=r.position.z,d=hyp(x-P.x,z-P.z),a=Math.abs(ang(x,z));
    r.rotation.y=Math.atan2(P.x-x,P.z-z);poseKiller(q,0,.7+h.t*.25,'walk');r.rotation.z=h.s*-.1*Math.min(1,h.t);q.head.rotation.z=h.s*(.2+.16*Math.sin(h.t*.5));q.head.rotation.y=0;for(const e of q.eyes)e.g.scale.setScalar(clamp(d*.021,.07,.26));
    if(a<.5&&(h.D?h.D.open>.3:sees(W,P.x,P.z,x+Math.cos(P.yaw)*.2*-h.s,z-Math.sin(P.yaw)*.2*-h.s)))h.saw=(h.saw||0)+dt;if(h.saw>.5&&!h.w){h.w=1;Snd.whisper(.035);G.hb=Math.max(G.hb||0,.6);up(8)}
    h.lit+=P.torch&&h.saw&&a<.17&&d<11?dt:-dt*.5;if(h.lit<0)h.lit=0;
    if(h.D&&h.D.want!==.5||h.lit>(h.D?1.5:.8)||d<(h.D?2.1:3.3)||h.t>h.life||G.dang||P.hidden){const s=h.saw;hush();X.gayab();if(s&&Math.random()<.4)G.after(1.6,()=>{if(!G.dang)Snd.play('gasp',{x:P.x+Math.sin(P.yaw)*1.3,z:P.z+Math.cos(P.yaw)*1.3,v:.35,r:.6})})}}

  // ---------- sounds of somebody who is not there ----------
  function lies(){const y=P.yaw+Math.PI+rand(-.7,.7),r=rand(2.6,4.4),x=P.x-Math.sin(y)*r,z=P.z-Math.cos(y)*r;let k=Math.random()*(F.tied?2:3)|0;if(k===n.lk)k=(k+1)%(F.tied?2:3);n.lk=k;
    if(k===0){const s=X.floorAt(x,z);for(let i=0;i<4;i++)G.after(i*.55,()=>Snd.play(s+(Math.random()*3|0),{x:x+(P.x-x)*i*.12,z:z+(P.z-z)*i*.12,v:.62,r:.86}))}
    else if(k===1){let b=null,bd=9;for(const d of G.doors){const e=hyp(d.x-P.x,d.z-P.z);if(d.want||e<1.8||e>bd)continue;bd=e;b=d}if(!b)return false;Snd.play('knockw',{x:b.x,z:b.z,v:1});G.after(2.1,()=>Snd.play('knockw',{x:b.x,z:b.z,v:.6,r:.9}))}
    // once you have tied the beads in, a jingle is always the truth
    else for(let i=0;i<4;i++)G.after(i*.6,()=>Snd.play('ghun'+(Math.random()*3|0),{x,z,v:.5-.08*i,r:rand(.95,1.05)}));return true}

  // ---------- the small line under the task ----------
  const T_=document.createElement('div');T_.id='tan';T_.innerHTML='<i></i><b></b>';n.el=T_;
  const word=()=>G.aas?(K.on&&K.st==='bahar'&&G.kd<7?'Woh bahar khadi hai. Andar nahi aa sakti':'Safe jagah. Saans le lo'):!K.on?'':K.st==='sleep'?'Woh so rahi hai · '+Math.max(1,Math.ceil(K.sleepT))+' s':K.st==='chase'||n.th?'PEECHHA! Bhaago':K.st==='hunt'||K.st==='search'?'Woh tumhe dhoondh rahi hai':K.dwell>1&&G.kd>5?'Woh ek jagah ruki hai · '+Math.ceil(K.dwell)+' s':n.t>55?'Tum bahut aawaz kar rahe ho':'Woh ghaat mein hai';
  function chip(){const on=!!F.horror&&(G.aas||!F.free&&di()<2),w=on?word():'',v=Math.round(n.t/4)*4,k=w+v;if(k===n.ck)return;n.ck=k;T_.hidden=!w;T_.className=G.aas?'s':K.st==='chase'||n.th?'c':K.st==='hunt'||K.st==='search'?'h':'';T_.firstChild.style.setProperty('--t',(K.st==='chase'?100:v)+'%');T_.lastChild.textContent=w}

  let q=0;
  n.tick=dt=>{torch(dt);pots(dt);for(const c of cells)c.m.visible=!!F.horror&&c.ok&&F['cl'+c.i]!==G.night;
    if((q-=dt)<=0){q=.25;harder();chip()}
    if(!F.horror)return;door(dt);staring(dt);
    // the safe place: everything lets go of you, and she does not stand right behind the door when you come out
    if(G.aas){n.t=Math.max(0,n.t-dt*9);n.met=0;n.rel=Math.max(n.rel,7);n.was=0;n.go=0;n.st=Math.max(n.st,9);n.fake=Math.max(n.fake,9);if(n.gh)hush();return}
    const v=hyp(P.vx,P.vz),ch=K.on&&K.st==='chase';if(P.torch&&!P.hidden)up(dt*.35);up(ch?dt*6:-dt*(P.hidden?3:v<.1?1.8:1));
    n.rel=Math.max(0,n.rel-dt);if(n.was&&!ch){n.rel=NIR.relief[di()]*(1-.35*n.prog);n.t=Math.min(n.t,25);n.met=0;n.go=5}n.was=ch;
    if(!dadi||!K.on||F.free||X.neeche()||G.safe){hushIf();return}
    // after a hunt that failed she really goes away for a while
    if(n.go>0&&K.st==='patrol'&&(n.go-=dt)<=0)far();
    n.met=ch||G.kd<6.5?0:n.met+dt;
    // nobody can be besieged for ever: when she has looked long enough and seen nothing, she gives up on this place
    if((K.st==='hunt'||K.st==='search')&&!K.peek&&!n.th){if((n.siege=(n.siege||0)+dt)>[24,34,44][di()]){n.siege=0;leave()}}else if(K.st==='patrol')n.siege=Math.max(0,(n.siege||0)-dt*.5);else if(ch)n.siege=0;
    const calm=K.st==='patrol'&&!K.nap&&!(K.dwell>0)&&!G.dang&&!n.th&&!(G.stuck>0);
    if(calm&&n.rel<=0){
      if(n.met>NIR.quiet[di()]*(1-.35*n.prog)&&G.kd>8&&!P.peek&&!sees(W,P.x,P.z,K.x,K.z)){n.met=behind()?0:n.met-8}
      // the meter is full: she does not know where you are, but she comes to that part of the house
      n.call-=dt;if(n.t>78&&n.call<=0){n.call=26;const e=[4.5,3,1.8][di()];hear(P.x+rand(-e,e),P.z+rand(-e,e),60)}}
    if(calm&&!P.hidden&&!P.peek){n.st-=dt;if(n.st<=0&&!n.gh&&!(G.gho&&G.gho.root.visible)&&G.kd>6&&!sees(W,P.x,P.z,K.x,K.z))n.st=stare()?rand(48,85)*(1-.3*n.prog):1.2;
      n.fake-=dt;if(n.fake<=0&&G.kd>7&&!(G.vt>G.t))n.fake=lies()?rand(34,62)*(1-.35*n.prog):3}};
  const hushIf=()=>{if(n.gh&&(F.free||G.safe))hush()};
  n.stare=stare;n.hush=hush;n.behind=behind;n.lies=lies;n.place=place;n.cells=cells;n.leave=leave;n.edges=edges;n.end=end;
  return n}
