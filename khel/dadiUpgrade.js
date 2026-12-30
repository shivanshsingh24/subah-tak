// dadiUpgrade.js — how Dadi moves through a house of two floors, and what you notice of it.
// She walks the ground floor and the floor above. She never goes down: the cellar, the well room and the tunnel are yours.
// Between floors there is only "Upar ki seedhi", and she climbs it step by step like anybody else.
const RAH={
  // rooms she visits, and how much she likes each one
  rooms:{G:1,A:.9,B:1,K:.95,D:1.05,M:.85,T:.7, UG:.95,US:1.15,CH:1.3},
  door:[.95,8],     // head of the cellar stairs: as far as she will ever come
  over:19.5,        // the upper rooms stand beside the lower ones in the plan; this shift lays them on top, for steps heard through the ceiling
  bias:.65,         // how often she would rather change floors
  // longest quiet stay on your floor: 34 s in the first night, a little less every night after
  stay:n=>Math.max(18,34-(n-1)*3.5)
};
// b: her body and state from killerBrain, go(x,z): walk there if there is a way
function dadiRah(G,b,cfg,go){
  const W=G.W,RAH_=W.plan.rah||RAH,hy=W.hy,L=W.plan.slope||[],dn=L.find(s=>s.rise<0),last={},rm={};for(const r of W.rooms)rm[r.id]=r;
  const o={camp:0,hold:0,room:null,
    safe:x=>!!dn&&x<dn.x-.05,
    lvl:(x,z)=>{const h=hy(x,z);return h>1.5?1:h<-.6?-1:0},
    here:()=>o.lvl(b.x,b.z),
    pick(other){const P=G.P,me=o.here(),pl=o.safe(P.x)?-1:o.lvl(P.x,P.z),sw=other||Math.random()<RAH.bias;let best=null,bs=-1;
      for(const id in RAH_.rooms){const r=rm[id];if(!r||id===o.room)continue;const f=o.lvl(r.x+r.w/2,r.z+r.d/2);if(other&&f===me)continue;if(o.hold>0&&!other&&f!==me)continue;
        let s=RAH_.rooms[id]*(1+Math.min(120,G.t-(last[id]??-120))/24);if(sw&&f!==me)s*=2.2;if(!other&&f===pl&&o.camp>RAH.stay(G.night)*.65)s*=.25;s*=.72+Math.random()*.56;if(s>bs){bs=s;best=id}}
      return best},
    to(id){const r=rm[id];if(!r)return false;for(let i=0;i<10;i++)if(go(r.x+rand(.6,r.w-.6),r.z+rand(.6,r.d-.6))){o.room=id;last[id]=G.t;return true}return false},
    // a new place to go. On harder levels she sometimes has a feeling where you are, but not when she has already searched your floor for long.
    next(){const P=G.P;if(!(o.hold>0)&&!o.safe(P.x)&&o.camp<RAH.stay(G.night)*.65&&o.lvl(P.x,P.z)===o.here()&&Math.random()<cfg.scent){const c=Object.keys(RAH_.rooms).filter(id=>rm[id]&&id!==o.room&&o.lvl(rm[id].x+.5,rm[id].z+rm[id].d/2)===o.here()).sort((p,q)=>Math.hypot(rm[p].x+rm[p].w/2-P.x,rm[p].z+rm[p].d/2-P.z)-Math.hypot(rm[q].x+rm[q].w/2-P.x,rm[q].z+rm[q].d/2-P.z));if(o.to(c[Math.random()*3|0]))return true}
      for(let i=0;i<5;i++)if(o.to(o.pick(false)))return true;return false},
    // Nobody may be shut in one cupboard for ever: after a quiet half minute she tries the other floor, and stays there a while.
    tick(dt){const P=G.P,same=!o.safe(P.x)&&o.lvl(P.x,P.z)===o.here();if(same&&b.st!=='chase'&&b.st!=='sleep')o.camp+=dt;else o.camp=Math.max(0,o.camp-dt*.5);
      if(o.hold>0&&!same)o.hold-=dt;
      if(same&&!G.F.free&&o.camp>=RAH.stay(G.night)&&(b.st==='patrol'||b.st==='search')&&b.seen<.1&&!(b.dwell>0)&&!b.nap&&!b.peek&&P.sniff!==1&&!(b.stun>0)){const up=o.here()===0;for(let i=0;i<4;i++)if(o.to(o.pick(true))){o.camp=0;o.hold=rand(32,45);b.trip=1;b.st='patrol';b.wait=0;b.lookN=0;G.manzil&&G.manzil(up);return}o.camp-=5}}};
  return o}

// Plaster dust that trickles down where she walks above you. Forty-eight specks, asleep until she passes.
function chhatDhool(scene){const n=48,p=new Float32Array(n*3).fill(-99),v=new Float32Array(n),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.PointsMaterial({map:Tex.cutGet('dhool',16,16,c=>{const r=c.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,16,16)}),size:.02,transparent:true,opacity:.6,depthWrite:false}),o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.userData.nl=1;scene.add(o);let k=0,live=0;
  return{o,fall(x,y,z){for(let i=0;i<13;i++){const j=k++%n;p[j*3]=x+rand(-.55,.55);p[j*3+1]=y-rand(0,.12);p[j*3+2]=z+rand(-.55,.55);v[j]=rand(.1,.5)}live=4;o.visible=true},
    // light: how much light there is to see it by
    tick(dt,light){if(live<=0)return;live-=dt;for(let i=0;i<n;i++){if(p[i*3+1]<-50)continue;v[i]=Math.min(1.5,v[i]+dt*.9);p[i*3+1]-=v[i]*dt;p[i*3]+=Math.sin(live*3+i)*dt*.04;if(p[i*3+1]<.01)p[i*3+1]=-99}g.attributes.position.needsUpdate=true;m.color.setRGB(.76*light,.68*light,.56*light);if(live<=0)o.visible=false}}}
