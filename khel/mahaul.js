// mahaul.js — the horror score and the small sounds of each place. All of it is computed here: no recordings, nothing to license.
// English players get the full score, because they cannot follow the songs; Hindi players get it lower, so that every word stays clear.
{const{mk,hit,burst,modes,SR,rn}=Snd.lab,S2=(x,a,b)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},TA=Math.PI*2;
  // a voice: a buzzing source pushed through the shape of a mouth
  const gala=(n,sec,f0,amp,F,br=.05)=>mk(n,sec,o=>{const x=new Float32Array(o.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,f=f0(t),a=amp(t);p+=f/SR;x[i]=((p%1-.5)*(1-br)+(rn()-.5)*br*4)*a}modes(x,o,F)});
  Snd.tasks.push(
    // a woman crying somewhere behind a wall: short broken breaths that fall
    ()=>gala('siskee',4.2,t=>{const k=t%1.05;return 395-70*k+Math.sin(t*38)*9*(k>.2)},t=>{const k=t%1.05;return k<.62?Math.pow(Math.sin(k/.62*Math.PI),.8)*(.55+.45*Math.sin(k*61))*(1-t/6):k<.8?.06:0},[[420,130,.9],[860,170,.7],[2700,300,.25]],.22),
    // a child that laughs, and stops
    ()=>gala('hansee',1.7,t=>{const k=t%.19;return(520+120*Math.sin(t*4))*(1-.9*k)},t=>t<1.35?Math.pow(Math.max(0,1-(t%.19)/.15),.7)*S2(t,0,.1)*(1-.45*t):0,[[780,160,.9],[1650,220,.8],[3100,340,.35]],.16),
    // jackals across the river
    ()=>mk('gidar',5.2,o=>{for(const[t0,d,f,g]of[[0,2.3,430,1],[.8,1.9,505,.6],[2.6,1.1,470,.8],[3.2,.5,620,.6],[3.6,.45,640,.55],[4,.7,590,.7]]){let p=0;const a=t0*SR|0,m=d*SR|0;for(let i=0;i<m&&a+i<o.length;i++){const u=i/m;p+=f*(1+.42*Math.sin(Math.min(1,u*1.5)*Math.PI*.62)+.012*Math.sin(i/SR*TA*6.5))/SR;o[a+i]+=(Math.sin(p*TA)+.32*Math.sin(p*2*TA)+.12*Math.sin(p*3*TA))*Math.pow(Math.sin(u*Math.PI),.6)*g}}}),
    // a steel plate falls and spins until it lies flat
    ()=>mk('bartan',2.4,o=>{let t=0,g=.32;for(let k=0;k<17;k++){hit(o,t,[[1180+k*4,9,.5*g/.32],[2170,13,.4*g/.32],[3480,19,.3*g/.32],[5230,30,.16*g/.32]]);t+=g;g*=.79}}),
    // one dry wheel of a trolley, coming down the passage
    ()=>mk('charkhi',3.4,o=>{const x=new Float32Array(o.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,k=(t*1.55)%1,e=k<.42?Math.pow(Math.sin(k/.42*Math.PI),1.4):0;p+=(1450+520*Math.sin(k*7.4)+rn()*60)/SR;x[i]=Math.sin(p*TA)*e*.5+(rn()-.5)*.05}modes(x,o,[[1500,220,.8],[2950,380,.5],[210,60,.7]])}),
    // iron links dragged over stone
    ()=>mk('zanjr',2.6,o=>{for(let k=0;k<46;k++){const t=.05+k*.046+rn()*.05,g=.25+.75*Math.pow(Math.sin(k/46*Math.PI),.7);hit(o,t,[[1900+rn()*1500,90,.28*g],[3900+rn()*1800,140,.2*g],[760+rn()*200,60,.2*g]]);burst(o,t,.008,3000,.25*g,1)}}),
    // a wedding pipe, badly out of tune, from very far away
    ()=>mk('shehnai',6.4,o=>{const x=new Float32Array(o.length),N=[[0,1.1,294],[1.1,.8,311],[1.9,1.3,392],[3.2,.7,370],[3.9,.8,311],[4.7,1.6,277]];let p=0,f=294;for(let i=0;i<x.length;i++){const t=i/SR;let g=0;for(const[a,d,h]of N)if(t>=a&&t<a+d){f+=(h-f)*.0011;g=1}p+=f*(1+.011*Math.sin(t*33)-.018*S2(t,4.8,6.2))/SR;x[i]=(Math.pow(.5+.5*Math.sin(p*TA),5)-.2)*g*S2(t,0,.35)*S2(t,6.4,5.4)}modes(x,o,[[980,260,.8],[1750,340,.7],[3000,520,.3]])}),
    // somebody hums with her mouth shut
    ()=>gala('gungun',6,t=>{const N=[220,246.9,261.6,246.9,220,196,207.7,196],k=t/.75|0,u=(t/.75)%1;return(N[k]||196)+((N[k+1]||196)-(N[k]||196))*S2(u,.72,1)+Math.sin(t*31)*2.6},t=>S2(t,0,.4)*S2(t,6,5)*(.75+.25*Math.sin((t/.75%1)*Math.PI)),[[260,70,1],[520,160,.35],[2400,500,.08]],.03),
    // breath played backwards: it grows, and is cut
    ()=>mk('ulta',2.6,o=>{const x=new Float32Array(o.length);for(let i=0;i<x.length;i++){const u=i/x.length;x[i]=(rn()-.5)*Math.pow(u,3.4)*(u<.965?1:0)*(.75+.25*Math.sin(i/170))}modes(x,o,[[520,300,.8],[1320,500,.9],[2650,800,.5]])}),
    // old stone and timber taking the weight
    ()=>mk('karah',3.6,o=>{const x=new Float32Array(o.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,u=t/3.6;p+=(23+17*Math.sin(u*Math.PI*1.4)+4*Math.sin(t*5))/SR;x[i]=(Math.pow(1-p%1,7)+(rn()-.5)*.16)*Math.pow(Math.sin(u*Math.PI),.7)}modes(x,o,[[92,30,1],[163,42,.8],[287,70,.5],[610,130,.2]])}),
    ()=>mk('kauwa',1.9,o=>{for(const t0 of[0,.55,1.2]){const x=new Float32Array(o.length);let p=0;const a=t0*SR|0,m=.33*SR|0;for(let i=0;i<m;i++){const u=i/m;p+=(480-120*u+rn()*90)/SR;x[a+i]=((p%1)-.5+(rn()-.5)*.8)*Math.pow(Math.sin(u*Math.PI),.6)}modes(x,o,[[1150,260,.9],[1900,340,.7]])}}),
    ()=>mk('thali',1.3,o=>{for(const t of[0,.2,.33,.72])hit(o,t,[[82,14,1],[131,20,.6],[196,34,.3]]),burst(o,t,.03,700,.35)}));
}
const Mahaul=(()=>{
  // root note, chord steps, how bright, and what may be heard there: [sound, loudness, speed low, speed high, echo only]
  const P=[
    {r:55,c:[0,3,7,11],m:[12,15,14,11,19,18],box:1,fx:[['creak',.5,.6,.9],['bartan',.32,.8,1],['hansee',.2,.72,.9],['thali',.7,.7,.9],['karah',.8,.8,1.1],['ulta',.4,.7,1],['whisper',.05],['siskee',.2,.8,.95]]},
    {r:49,c:[0,1,7,8],m:[12,13,19,20,16,13],fx:[['shehnai',.26,.8,.95],['karah',1,.7,1],['siskee',.26,.85,1],['scrape',.3,.5,.8],['thali',.8,.5,.65],['ulta',.45,.6,.9],['kauwa',.2,.8,1],['zanjr',.3,.7,.9]]},
    {r:52,c:[0,6,7,13],m:[24,25,18,30],fx:[['charkhi',.3,.75,1],['bartan',.3,1.2,1.6],['zap',0],['ulta',.45,.8,1.1],['monitor',.05],['knockw',.35,.8,1],['karah',.6,1,1.3],['hansee',.12,.55,.7]]},
    {r:46.2,c:[0,2,7,15],m:[12,14,15,19,22,20],fx:[['gidar',.24,.8,1],['gungun',.3,.85,1],['chhap',.4,.7,1],['creak',.4,.5,.7],['ullu',.3],['kauwa',.2,.8,1],['ghanta',.2,.6,.8],['siskee',.2,.7,.9]]},
    {r:41.2,c:[0,1,6,12],m:[25,24,18,31],fx:[['zanjr',.45,.7,1],['static',0],['ulta',.55,.5,.9],['karah',1,.55,.8],['gungun',.24,.6,.75],['dhamaka',.22,.8,1.1],['whisper',.07],['hansee',.2,.5,.65]]}];
  let bus=null,ls=-1,nx=0,mx=0,ex=9,px=0,lf=null,last='';const r=(a,b)=>a+Math.random()*(b-a),one=L=>L[Math.random()*L.length|0],N=(p,s)=>p.r*Math.pow(2,s/12);
  // one long note: several slightly different strings that swell and die away
  function swar(c,f,d,v,o={}){const t=c.currentTime+(o.w||.05),g=c.createGain(),l=c.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||1.2;l.frequency.setValueAtTime(o.a||180,t);l.frequency.linearRampToValueAtTime(o.b||520,t+d*.5);l.frequency.linearRampToValueAtTime(o.a||180,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*(o.k||.42));g.gain.linearRampToValueAtTime(.0001,t+d);l.connect(g).connect(bus);
    const L=[];for(const k of o.n||[-7,0,6]){const s=c.createOscillator();s.type=o.t||'sawtooth';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.linearRampToValueAtTime(o.to,t+d);s.detune.value=k+r(-2,2);s.connect(l);s.start(t);s.stop(t+d+.1);L.push(s)}L[0].onended=()=>{g.disconnect();l.disconnect()}}
  // a music box with a tired spring
  function dabba(c,f,v,w){const t=c.currentTime+w;for(const[k,a,d]of[[1,1,1.9],[2.01,.35,1.1],[5.4,.12,.4]]){const s=c.createOscillator(),g=c.createGain();s.frequency.setValueAtTime(f*k,t);s.frequency.linearRampToValueAtTime(f*k*.985,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g).connect(bus);s.start(t);s.stop(t+d)}}
  function pulse(c,f,v){const t=c.currentTime+.02;for(const[w,k]of[[0,1],[.21,.7]]){const s=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter();l.frequency.value=420;s.type='sawtooth';s.frequency.setValueAtTime(f*2,t+w);s.frequency.exponentialRampToValueAtTime(f,t+w+.07);g.gain.setValueAtTime(.0001,t+w);g.gain.linearRampToValueAtTime(v*k,t+w+.012);g.gain.exponentialRampToValueAtTime(.0001,t+w+.19);s.connect(l).connect(g).connect(bus);s.start(t+w);s.stop(t+w+.2)}}
  return{get last(){return last},
    // i = part (-1 = menu), h = the night has begun, d = she is chasing, near = how far she is, x/z = the player, q = somebody is talking, vol 0..1, soft = fewer frights
    tick(o){const c=Snd.ctx,io=Snd.io;if(!c||!io||c.state!=='running')return;const now=c.currentTime;if(!bus||bus.context!==c){bus=c.createGain();bus.gain.value=0;bus.connect(io.m);const e=c.createGain();e.gain.value=.55;bus.connect(e).connect(io.rv);nx=mx=px=0}
      const p=P[Math.max(0,o.i)],k=o.i+(o.h?10:0);if(k!==ls){ls=k;nx=Math.min(nx,now+.4);ex=Math.max(ex,o.t+6);if(o.i<0)nx=now}
      bus.gain.setTargetAtTime(o.vol*(o.q?.45:1)*(o.pause||o.safe?0:1),now,o.safe?.9:.5);if(o.vol<=0||o.safe)return void(o.pause||o.safe||fx(o,p));
      // the bed: one low note always, and one note of the chord that does not belong
      if(now>=nx){const d=r(8,12);nx=now+d*.62;swar(c,p.r,d,.075,{a:120,b:o.h?330:210});swar(c,N(p,one(p.c)),d*.9,o.h?.032:.02,{w:r(.5,2.5),a:200,b:o.h?760:420});if(o.h&&Math.random()<.5)swar(c,N(p,one(p.c)+12),d*.7,.014,{w:r(1,4),t:'triangle',a:500,b:1600});
        // thin strings sliding apart, high up: only at night, and not for those who asked for less
        if(o.h&&!o.soft&&Math.random()<.38){const f=N(p,36+one(p.c));swar(c,f,6,.008,{w:r(1,4),a:1800,b:3600,to:f*1.06,n:[0,9,-22]});swar(c,f,6,.008,{w:r(1,4),a:1800,b:3600,to:f*.95,n:[0,14,-9]})}}
      if(now>=mx&&!o.d){mx=now+r(9,19);if(p.box||o.i<0){const n=3+Math.random()*4|0;let w=.1;for(let i=0;i<n;i++){dabba(c,N(p,24+one(p.m)),(o.i<0?.05:.03)*r(.6,1),w);w+=r(.3,.62)}}else swar(c,N(p,one(p.m)+(p.r<45?0:12)),r(3,5),.018,{t:'triangle',a:400,b:1300,k:.3})}
      if(o.d&&now>=px){const u=Math.max(0,Math.min(1,1-(o.near-1.5)/9));px=now+.86-.34*u;pulse(c,p.r,.1+.07*u);if(!o.soft&&Math.random()<.1)swar(c,N(p,18+one(p.c)),1.3,.03,{a:700,b:2600,to:N(p,19.5),k:.8})}
      fx(o,p)}};
  function fx(o,p){if(o.i<0||o.d||o.q||o.t<ex)return;ex=o.t+r(o.h?13:18,o.h?30:36);let e=one(p.fx);if(e[0]===last)e=one(p.fx);if(e[0]===last)return;last=e[0];const[n,v,a=.9,b=1.1]=e,g=(o.soft?.6:1)*(o.h?1:.7),w=o.yaw+r(-1.15,1.15),d=r(5,11),x=o.x+Math.sin(w)*d,z=o.z+Math.cos(w)*d;
    if(n==='whisper')Snd.whisper(v*g);else if(n==='static')Snd.static(.35);else if(n==='zap'){Snd.tik(.16,x,z)}else if(n==='monitor'){const c=Snd.ctx;for(let i=0;i<5;i++)dabba(c,980,v*g*.6*(i===4?1.6:1),i*.9+(i===3?.5:0))}else if(n==='ullu')Snd.ullu(v*g,o.x,o.z);else Snd.play(n==='creak'||n==='wood'?n+(Math.random()*3|0):n,{v:v*g*3.4,x,z,r:r(a,b),y:1.4})}
})();
