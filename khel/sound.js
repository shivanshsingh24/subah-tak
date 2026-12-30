// sound.js — every sound is made in code, so there are no audio files to load or license.
const VOX={};
const Snd=(()=>{
  let A=null,mute=false,rainK=null,rainF=null;
  const at=()=>A.c.currentTime;
  function init(){
    if(A){A.c.resume&&A.c.resume();return}
    try{
      const C=new(window.AudioContext||window.webkitAudioContext)(),m=C.createGain(),cp=C.createDynamicsCompressor();m.gain.value=.8;cp.threshold.value=-10;cp.knee.value=10;cp.ratio.value=8;cp.attack.value=.004;cp.release.value=.18;
      // the last gate before the speaker: whatever happens, nothing leaves louder than -3 dB, and it bends softly instead of breaking
      const lim=C.createWaveShaper(),lc=new Float32Array(2049),pre=C.createGain();for(let i=0;i<2049;i++){const x=(i/1024-1)*3,a=Math.abs(x);lc[i]=Math.sign(x)*(a<.45?a:.45+.255*Math.tanh((a-.45)/.255))}lim.curve=lc;pre.gain.value=1/3;const mf=C.createBiquadFilter();mf.frequency.value=20000;mf.Q.value=.3;m.connect(mf).connect(cp);cp.connect(pre).connect(lim).connect(C.destination);
      const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      // a stone-house echo
      const ir=C.createBuffer(2,C.sampleRate*1.8,C.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
      const rv=C.createConvolver(),rk=C.createGain();rv.buffer=ir;rk.gain.value=.35;rv.connect(rk).connect(m);
      A={c:C,m,mf,nb,rv,rk,irs:{house:ir},am:{},dr:C.createGain(),nr:C.createGain(),kin:C.createGain(),kg:C.createGain(),kl:C.createBiquadFilter()};A.kl.frequency.value=12000;A.kp=pan3(0,1,0,true,1.9);A.kin.connect(A.kl).connect(A.kg).connect(A.kp);A.kp.connect(m);A.kp.connect(rv);
      // the whole house answers her: a slow echo that walks down the halls, then a long soft reverb. Only her voice goes in here.
      const hi=C.createBuffer(2,C.sampleRate*2.8,C.sampleRate);for(let ch=0;ch<2;ch++){const q=hi.getChannelData(ch);let l=0;for(let i=0;i<q.length;i++){const u=i/q.length;l+=((Math.random()*2-1)-l)*(.5-.38*u);q[i]=l*Math.pow(1-u,2.6)}}
      const hc=C.createConvolver(),hk=C.createGain(),dl=C.createDelay(1),fb=C.createGain(),df=C.createBiquadFilter();hc.buffer=hi;A.hall=C.createGain();A.kh=C.createGain();A.kh.gain.value=.5;dl.delayTime.value=.34;fb.gain.value=.34;df.type='lowpass';df.frequency.value=1700;hk.gain.value=.5;A.hall.connect(hc);A.hall.connect(dl);dl.connect(df).connect(fb).connect(dl);df.connect(hc);const ek=C.createGain();ek.gain.value=.3;df.connect(ek).connect(m);hc.connect(hk).connect(m);A.hs=C.createBiquadFilter();A.hs.frequency.value=9000;A.hs.connect(A.kh).connect(A.hall);
      // the closer he is, the more this uneasy cluster swells up
      A.nr.gain.value=0;const nl=C.createBiquadFilter(),tr=C.createGain(),to=C.createOscillator(),tk=C.createGain();nl.frequency.value=330;nl.Q.value=3;to.frequency.value=5.3;tk.gain.value=.35;to.connect(tk).connect(tr.gain);for(const f of[55,58.4,82.7,116.2]){const o=C.createOscillator(),k=C.createGain();o.type='sawtooth';o.frequency.value=f;k.gain.value=.1;o.connect(k).connect(nl);o.start()}nl.connect(tr).connect(A.nr).connect(m);to.start();
      A.dr.gain.value=0;A.dr.connect(m);
      for(const f of[41,43.4,61.7,82.6]){const o=C.createOscillator(),k=C.createGain(),l=C.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;l.frequency.value=160;k.gain.value=.06;o.connect(l).connect(k).connect(A.dr);o.start()}
      const loop=(type,f,q,v,to)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),k=C.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;k.gain.value=v;s.connect(b).connect(k).connect(to);s.start();return[b,k]};
      const[w]=loop('bandpass',380,5,.12,A.dr),lf=C.createOscillator(),lg=C.createGain();lf.frequency.value=.09;lg.gain.value=210;lf.connect(lg).connect(w.frequency);lf.start();
      dec(VOICE);if(vi)dec(VOX[vi]||{},1);
      // Rain: pink noise, which falls off towards the top as real rain does. Two different stretches left and right, dull indoors, plus single drops from the eaves.
      {const n=C.sampleRate*4,b=C.createBuffer(2,n,C.sampleRate);for(let ch=0;ch<2;ch++){const o=b.getChannelData(ch),s=[0,0,0,0,0,0];for(let i=-4000;i<n;i++){const w=Math.random()*2-1;s[0]=.99765*s[0]+w*.099046;s[1]=.963*s[1]+w*.2965164;s[2]=.57*s[2]+w*1.0526913;if(i>=0)o[i]=(s[0]+s[1]+s[2]+w*.1848)*.11}
          const f=C.sampleRate*.05|0;for(let i=0;i<f;i++){const u=i/f;o[i]=o[i]*u+o[n-f+i]*(1-u)}for(let k=0;k<60;k++){const t=Math.random()*(n-3000)|0,q=700+Math.random()*1500,v=.05+Math.random()*.12;for(let i=0;i<1800;i++)o[t+i]+=Math.sin(i*q*(1+i/9000)*TAU/C.sampleRate)*Math.exp(-i/(C.sampleRate*.006))*v}}
        const s=C.createBufferSource(),hp=C.createBiquadFilter();rainF=C.createBiquadFilter();rainK=C.createGain();s.buffer=b;s.loop=true;s.loopEnd=(n-(C.sampleRate*.05|0))/C.sampleRate;hp.type='highpass';hp.frequency.value=120;rainF.frequency.value=1150;rainF.Q.value=.3;rainK.gain.value=0;s.connect(hp).connect(rainF).connect(rainK).connect(m);s.start()}
    }catch(e){A=null}
  }
  // voices of parts 2 to 5 are fetched when that part is opened, and only one set is kept in memory
  let vi=0;const vk=new Set();
  function dec(V,x){if(!A)return;for(const k in V){if(buf[k])continue;const s=atob(V[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);A.c.decodeAudioData(u.buffer,b=>{if(x&&!V.on)return;buf[k]=b;if(x)vk.add(k)},()=>{})}}
  function vox(i){if(vi===i)return Promise.resolve();if(VOX[vi])Object.defineProperty(VOX[vi],'on',{value:0,configurable:true});for(const k of vk)delete buf[k];vk.clear();vi=i;if(!i)return Promise.resolve();
    const go=()=>{Object.defineProperty(VOX[i],'on',{value:1,configurable:true});dec(VOX[i],1)};if(VOX[i]){go();return Promise.resolve()}return new Promise(ok=>{const s=document.createElement('script');s.src='voice'+i+'.js';s.onload=()=>{if(vi===i&&VOX[i])go();ok()};s.onerror=()=>{if(vi===i)vi=0;s.remove();ok()};document.head.appendChild(s)})}
  function noise(t,f,q,v,type='bandpass',to=f,d=0,wet=1){if(!A||mute)return;const T=at()+d,s=A.c.createBufferSource(),b=A.c.createBiquadFilter(),k=A.c.createGain();s.buffer=A.nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,T);b.frequency.exponentialRampToValueAtTime(to,T+t);k.gain.setValueAtTime(.0001,T);k.gain.linearRampToValueAtTime(v,T+t*.12);k.gain.exponentialRampToValueAtTime(.0001,T+t);s.connect(b).connect(k);k.connect(A.m);if(wet)k.connect(A.rv);s.start(T,Math.random());s.stop(T+t)}
  function tone(f,t,v,type='sine',to=f,d=0,wet=1){if(!A||mute)return;const T=at()+d,o=A.c.createOscillator(),k=A.c.createGain();o.type=type;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(to,T+t);k.gain.setValueAtTime(.0001,T);k.gain.linearRampToValueAtTime(v,T+Math.min(.02,t*.2));k.gain.exponentialRampToValueAtTime(.0001,T+t);o.connect(k);k.connect(A.m);if(wet)k.connect(A.rv);o.start(T);o.stop(T+t)}

  // ---- recorded-style sounds, computed once while the house loads and then simply played ----
  const SR=22050,raw={},buf={};let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const mk=(n,sec,f)=>{const a=new Float32Array(sec*SR|0);f(a);let m=0;for(const v of a)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<a.length;i++)a[i]*=.95/m;const e=Math.min(200,a.length);for(let i=0;i<e;i++)a[a.length-1-i]*=i/e;raw[n]=a};
  const modes=(x,o,L)=>{for(const[f,dec,g]of L){const r=Math.exp(-dec/SR),c=2*r*Math.cos(TAU*f/SR),q=-r*r;let a=0,b=0;const k=g*Math.sqrt(1-r)*2;for(let i=0;i<x.length;i++){const y=x[i]*k+c*a+q*b;b=a;a=y;o[i]+=y}}};
  const burst=(o,t,dur,f,g,hp)=>{const n=t*SR|0,m=dur*SR|0,k=1-Math.exp(-TAU*f/SR);let l=0;for(let i=0;i<m&&n+i<o.length;i++){const w=rn()*2-1;l+=(w-l)*k;o[n+i]+=(hp?w-l:l*2.2)*g*Math.pow(1-i/m,2.4)}};
  const hit=(o,t,L)=>{const n=t*SR|0;for(const[f,dec,g]of L)for(let i=0;n+i<o.length&&i<SR*7/dec;i++)o[n+i]+=Math.sin(TAU*f*i/SR)*Math.exp(-dec*i/SR)*g*Math.min(1,i/14)};
  // a dry hinge: the wood sticks and slips, many tiny knocks a second, heard through the body of the door
  const creak=(n,segs,md)=>mk(n,segs[segs.length-1][0]+segs[segs.length-1][1]+.25,o=>{for(const[t0,d,f0,f1,g]of segs){const x=new Float32Array(o.length);let ph=0,j=1,w=0;const a=t0*SR|0,m=d*SR|0;for(let i=0;i<m;i++){const u=i/m;w+=(rn()-.5)*.02;w*=.9995;ph+=(f0+(f1-f0)*Math.sin(u*Math.PI*.5)+Math.sin(u*19)*f0*.13)*(1+w)*j/SR;const env=Math.pow(Math.sin(Math.min(1,u*1.08)*Math.PI),.55)*g;if(ph>=1){ph-=1;j=.72+rn()*.56;x[a+i]+=env*(.35+rn())}x[a+i]+=(rn()-.5)*.018*env}const k=.94+rn()*.12;modes(x,o,md.map(q=>[q[0]*k,q[1],q[2]]))}});
  const W=[[212,60,.8],[438,75,1],[690,95,.9],[1130,130,.55],[1720,190,.32],[2600,260,.14]];
  const TASKS=[
    ()=>creak('creak0',[[0,.42,34,72,.8],[.5,.75,46,118,1]],W),()=>creak('creak1',[[0,.6,58,30,.9],[.68,.38,40,66,.7],[1.1,.3,70,96,.5]],W),()=>creak('creak2',[[0,.95,26,84,1]],W.map(q=>[q[0]*.82,q[1],q[2]])),
    ()=>creak('gate',[[0,.7,60,150,1],[.8,.55,120,70,.8]],[[540,14,.8],[910,16,1],[1480,20,.7],[2210,26,.5],[3370,34,.3]]),
    ()=>mk('shut',.75,o=>{hit(o,0,[[57,9,1.3],[118,20,.8],[187,32,.5],[305,48,.3]]);burst(o,0,.09,700,.7);hit(o,.075,[[1840,95,.16],[2730,130,.12],[4100,170,.07]]);burst(o,.075,.012,3000,.25,1);hit(o,.125,[[1520,120,.1],[2950,150,.08]])}),
    ()=>mk('slam',1.1,o=>{hit(o,0,[[43,6,1.6],[88,11,1],[141,20,.7],[260,34,.4]]);burst(o,0,.16,900,1.1);for(let i=0;i<5;i++)hit(o,.09+i*.055,[[1500+i*130,90,.1/(i+1)],[2600,120,.07/(i+1)]])}),
    ...[0,1,2].flatMap(i=>[
      ()=>mk('wood'+i,.32,o=>{hit(o,0,[[92+i*9,26,1],[168+i*13,38,.55],[265,60,.25]]);burst(o,0,.05,520,.5);burst(o,.07,.1,900,.07);if(i===2)hit(o,.11,[[610,90,.07],[940,110,.05]])}),
      ()=>mk('tile'+i,.2,o=>{hit(o,0,[[128,70,.5],[930+i*80,150,.34],[1690+i*120,190,.26],[2740,240,.14]]);burst(o,0,.014,2500,.5,1);burst(o,.045,.03,1800,.12,1)}),
      ()=>mk('stone'+i,.24,o=>{hit(o,0,[[104,48,.8],[410+i*40,120,.2]]);burst(o,0,.05,1500,.45);burst(o,.03,.09,2400,.13,1)}),
      ()=>mk('earth'+i,.3,o=>{hit(o,0,[[74,40,.5]]);for(let k=0;k<9;k++)burst(o,k*.02+rn()*.02,.03,1500,.16+rn()*.25,k&1)}),
      ()=>mk('glass'+i,.55,o=>{burst(o,0,.05,2600,.3,1);for(let k=0;k<17;k++){const t=rn()*.16*(k<9?.5:1.7),f=2600+rn()*4800;hit(o,t,[[f,60+rn()*90,.16+rn()*.25],[f*1.53,120,.08]]);burst(o,t,.01,3000,.3,1)}}),
      ()=>mk('leaf'+i,.42,o=>{for(let k=0;k<26;k++)burst(o,rn()*.26,.006+rn()*.02,2200,.2+rn()*.6,1)}),
      ()=>mk('ghun'+i,.75,o=>{for(let k=0;k<16;k++){const t=(k<9?rn()*.07:.11+rn()*.12),f=2500*(1+rn()*.5);hit(o,t,[[f,13,.3],[f*1.58,17,.24],[f*2.31,24,.15]])}})]),
    // An old woman asleep: a soft breath in whose throat just catches and flutters, a rest, a long breath out through the lips, and then nothing until the next one.
    ()=>mk('snore',3.5,o=>{const x=new Float32Array(o.length),y=new Float32Array(o.length);let ph=0,l=0,h=0;for(let i=0;i<x.length;i++){const t=i/SR,w=rn()*2-1;l+=(w-l)*.16;h+=(l-h)*.05;const b=l-h;if(t<1.5){const u=t/1.5,e=Math.pow(Math.sin(u*Math.PI),1.3);ph+=(21+u*5+Math.sin(t*9)*1.5+w*.6)/SR;const fl=.5+.5*Math.sin(ph*TAU),c=Math.pow(Math.sin(Math.min(1,Math.max(0,(u-.25)/.6))*Math.PI),1.2);x[i]=b*e*(1-.62*c+.62*c*fl*fl*1.5)}else if(t>2){const u=(t-2)/1.5;if(u<1)y[i]=b*.8*Math.pow(1-u,1.6)*Math.min(1,u*7)}}modes(x,o,[[330,700,.5],[560,900,.9],[1050,1300,.6]]);modes(y,o,[[620,1300,1.5],[1250,1900,1.3]])}),
    // thunder far behind the town: only the low end of it arrives, in slow heaps
    ()=>mk('gaj',6.5,o=>{let a=0,b=0,c=0;const H=[[.15,.5,1],[.9,.7,.7],[1.9,.9,.85],[3.1,1.2,.45],[4.3,1.4,.25]];for(let i=0;i<o.length;i++){const t=i/SR,w=rn()*2-1;a+=(w-a)*.03;b+=(a-b)*.03;c+=(b-c)*.002;let e=0;for(const[p,d,g]of H)if(t>p-.12)e+=g*Math.min(1,(t-p+.12)*7)*Math.exp(-Math.max(0,t-p)/d*1.7);o[i]=Math.tanh((b-c)*70)*e*(.8+.2*Math.sin(t*17+Math.sin(t*5)))*Math.min(1,(6.5-t)*1.4)}}),
    ()=>mk('ghanti',3.4,o=>{for(let k=0;k<6;k++)hit(o,[0,.24,.5,1.5,1.72,1.98][k],[[1236,3.2,.6],[1251,3.4,.35],[2490,4.6,.4],[3735,6.5,.26],[5220,9,.14]])}),
    ()=>mk('sin',1.1,o=>{const x=new Float32Array(o.length);for(let i=0;i<x.length;i++){const u=i/x.length;x[i]=(rn()-.5)*Math.pow(Math.sin(Math.min(1,u*1.05)*Math.PI),1.5)*(.8+.2*Math.sin(i/90))}modes(x,o,[[760,900,.8],[1650,1200,.9],[2900,1700,.5]])}),
    ()=>mk('gasp',1.4,o=>{const x=new Float32Array(o.length);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(rn()-.5)*(t<.3?t/.3:t<.42?0:Math.pow(Math.max(0,1-(t-.42)/.95),1.3)*.8)}modes(x,o,[[620,800,.8],[1350,900,1],[2500,1500,.6]])}),
    ()=>mk('scrape',.62,o=>{const x=new Float32Array(o.length);for(let i=0;i<x.length;i++){const u=i/x.length;x[i]=(rn()-.5)*Math.sin(u*Math.PI)*(rn()<.4+.4*Math.sin(u*47)?1:.15)}modes(x,o,[[1870,160,.7],[2940,190,.8],[4400,260,.5],[420,300,.4]])}),
    // a throat that has not been used for thirty years: a rattling breath in, a wet one out
    ()=>mk('rasp',2.1,o=>{const x=new Float32Array(o.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,a=t<.8?Math.pow(Math.sin(t/.8*Math.PI),.8)*.75:t>1&&t<2.05?Math.pow(Math.sin((t-1)/1.05*Math.PI),.7):0;p+=(t<.9?46+t*30:38-(t-1)*12+Math.sin(t*37)*5)/SR;x[i]=(rn()*2-1)*a*(.32+.68*Math.pow(1-p%1,5))}modes(x,o,[[330,260,.8],[780,420,1],[1560,700,.7],[2850,1200,.5]])}),
    // neck and shoulder: dry clicks close together
    ()=>mk('crack',.55,o=>{for(const[t,g]of[[0,1],[.035,.5],[.09,.8],[.105,.6],[.21,.35],[.33,.7]]){hit(o,t,[[640+rn()*300,130,.5*g],[1750+rn()*700,190,.55*g],[3900,300,.3*g]]);burst(o,t,.006,3500,.9*g,1)}}),
    // the drop on to all fours: a dry throat that rises to a shriek and breaks
    ()=>mk('cheekh',1.25,o=>{const x=new Float32Array(o.length);let p=0,p2=0;for(let i=0;i<x.length;i++){const t=i/SR,u=t/1.25,f=300+620*Math.sin(Math.min(1,u*1.7)*Math.PI*.6)-260*u+Math.sin(t*51)*70+(rn()-.5)*160;p+=f/SR;p2+=f*1.493/SR;x[i]=((p%1-.5)*.7+(p2%1-.5)*.45+(rn()-.5)*.9)*Math.pow(Math.sin(Math.min(1,u*1.02)*Math.PI),.55)*(.6+.4*Math.sin(t*173))}modes(x,o,[[720,500,.7],[1480,600,1],[2650,800,.9],[3900,1200,.5]])}),
    // nails on a floor
    ...[0,1,2].map(i=>()=>mk('nakhun'+i,.2,o=>{for(let k=0;k<4;k++){const t=k*.017+rn()*.012;for(let n=0;n<7;n++)burst(o,t+n*.009+rn()*.004,.008,3300,.5*(1-n/9),1);hit(o,t,[[1650+rn()*900,170,.16]])}hit(o,0,[[120,50,.7]])})),
    ()=>mk('chhap',.75,o=>{let l=0;for(let i=0;i<o.length;i++){const t=i/SR,w=rn()*2-1;l+=(w-l)*(.5-.42*Math.min(1,t*2));o[i]+=l*Math.min(1,t*90)*Math.exp(-t*7)}for(let k=0;k<9;k++){const t=.08+rn()*.5,f=500+rn()*1100;hit(o,t,[[f,50,.12],[f*1.6,70,.06]])}}),
    // a temple bell as tall as a child
    ()=>mk('ghanta',5.5,o=>{hit(o,0,[[173,.75,.8],[176,.8,.35],[347,1.1,.55],[418,1.3,.6],[520,1.7,.45],[697,2.2,.3],[1050,3.4,.2],[1420,5,.12]]);burst(o,0,.03,1800,.5)}),
    ()=>mk('dhamaka',2.2,o=>{let l=0;for(let i=0;i<o.length;i++){const t=i/SR,w=rn()*2-1;l+=(w-l)*.045;o[i]+=l*5*Math.exp(-t*2.2)*Math.min(1,t*40)}for(let k=0;k<16;k++)hit(o,rn()*1.3,[[90+rn()*160,18,.5],[330+rn()*400,60,.18]])}),
    ()=>mk('shankh',4.2,o=>{const x=new Float32Array(o.length);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,u=t/4.2,f=(250+50*Math.min(1,t*1.4)+Math.sin(t*32)*2.6*Math.min(1,t));p+=f/SR;const e=Math.min(1,t*2.5)*Math.min(1,(4.2-t)*1.6);x[i]=(Math.pow(.5+.5*Math.sin(p*TAU),3)-.3+(rn()-.5)*.09)*e}modes(x,o,[[310,90,.8],[620,140,.7],[940,220,.45],[1500,500,.2]]);for(let i=0;i<o.length;i++)o[i]+=x[i]*.2}),
    ()=>mk('chidiya',3.6,o=>{for(let k=0;k<17;k++){const t0=rn()*3.2,n=1+rn()*4|0,f=2500+rn()*2100;for(let j=0;j<n;j++){let p=0;const a=(t0+j*.13)*SR|0,m=.085*SR|0,g=.2+rn()*.4;for(let i=0;i<m&&a+i<o.length;i++){const u=i/m;p+=(f*(1+.28*Math.sin(u*Math.PI*(1+j%2))))/SR;o[a+i]+=Math.sin(p*TAU)*Math.sin(u*Math.PI)*g}}}}),
    ()=>mk('ullu',2.4,o=>{for(const[t0,d,f]of[[0,.35,375],[.62,.2,365],[.95,.75,390]]){let p=0;const a=t0*SR|0,m=d*SR|0;for(let i=0;i<m;i++){const u=i/m;p+=f*(1-.09*u)/SR;o[a+i]+=(Math.sin(p*TAU)+.25*Math.sin(p*2*TAU))*Math.pow(Math.sin(u*Math.PI),.7)}}}),
    ()=>mk('whoosh',.6,o=>{let l=0,h=0;for(let i=0;i<o.length;i++){const u=i/o.length,k=.03+.3*Math.sin(u*Math.PI),w=rn()*2-1;l+=(w-l)*k;h+=(l-h)*.02;o[i]+=(l-h)*Math.pow(Math.sin(u*Math.PI),1.6)}}),
    ()=>mk('knockw',.9,o=>{for(const t of[0,.27,.56])hit(o,t,[[96,22,1],[213,40,.6],[348,60,.3]]),burst(o,t,.03,900,.4)})];
  let bi=0;const get=n=>{if(!buf[n]){if(!raw[n])return null;const b=A.c.createBuffer(1,raw[n].length,SR);b.copyToChannel(raw[n],0);buf[n]=b}return buf[n]};
  const pan3=(x,y,z,hr,ref)=>{const p=A.c.createPanner();p.panningModel=hr?'HRTF':'equalpower';p.distanceModel='inverse';p.refDistance=ref||1.5;p.rolloffFactor=1.25;p.maxDistance=60;setP(p,x,y,z);return p};
  const setP=(p,x,y,z)=>{if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z)};
  // o: v loudness, r speed, x/z place in the house, k = comes from the killer
  function play(n,o={}){if(!A||mute)return;const b=get(n);if(!b)return;const s=A.c.createBufferSource(),g=A.c.createGain();s.buffer=b;s.playbackRate.value=o.r||1;g.gain.value=o.v??1;s.connect(g);let e=g;if(o.k){g.connect(A.kin);if(o.h)g.connect(A.hs)}else{if(o.h){g.connect(A.hall)}if(o.lp){const f=A.c.createBiquadFilter();f.frequency.value=o.lp;s.disconnect();s.connect(f).connect(g)}if(o.x!==undefined){e=pan3(o.x,o.y||1,o.z);g.connect(e)}e.connect(A.m);e.connect(A.rv)}s.start(at()+(o.d||0));s.onended=()=>{s.disconnect();g.disconnect();if(e!==g)e.disconnect()};return s}
  const r=(a,b)=>a+Math.random()*(b-a),v3=n=>n+(Math.random()*3|0);
  return{
    tasks:TASKS,play,lab:{mk,hit,burst,modes,SR,rn},get io(){return A&&{m:A.m,rv:A.rv}},
    // killer's own channel: real 3D (left, right, behind) and muffled when a wall is between
    // far away she is soft and dull and mostly echo; close by she is clear, loud and dry
    // what kind of place this is: how long and how loud the echo is
    space(k){if(!A||A.sp===k)return;A.sp=k;const[len,pw,wet]={house:[1.8,3.2,.35],room:[.9,4,.24],hall:[3.4,2.4,.62],tile:[2.3,2.8,.5],cave:[4.2,2.1,.75],open:[.7,5,.07]}[k]||[1.8,3.2,.35],C=A.c;let ir=A.irs[k];if(!ir){ir=A.irs[k]=C.createBuffer(2,C.sampleRate*len|0,C.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);let l=0;for(let i=0;i<q.length;i++){const u=i/q.length;l+=((Math.random()*2-1)-l)*(k==='cave'?.75-.6*u:1);q[i]=l*Math.pow(1-u,pw)}}}
      A.rk.gain.setTargetAtTime(0,at(),.05);const a=A;setTimeout(()=>{if(a.sp!==k)return;a.rv.buffer=ir;a.rk.gain.setTargetAtTime(wet,at(),.12)},260)},
    // the air of the place, always running very low, so there is never dead silence: wind, tube hum, river, fire, cave
    amb(o){if(!A)return;const C=A.c,mk=k=>{const g=C.createGain();g.gain.value=0;g.connect(A.m);const nz=(type,f,q,v,to=g)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),e=C.createGain();s.buffer=A.nb;s.loop=true;s.playbackRate.value=.9+Math.random()*.2;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.value=v;s.connect(b).connect(e).connect(to);s.start(0,Math.random());return[b,e]},lf=(f,d,p)=>{const l=C.createOscillator(),e=C.createGain();l.frequency.value=f;e.gain.value=d;l.connect(e).connect(p);l.start()},os=(type,f,v,lp)=>{const s=C.createOscillator(),e=C.createGain();s.type=type;s.frequency.value=f;e.gain.value=v;if(lp){const b=C.createBiquadFilter();b.frequency.value=lp;s.connect(b).connect(e)}else s.connect(e);e.connect(g);s.start()};
        if(k==='wind'){const[b,e]=nz('bandpass',330,1.1,.5);lf(.07,150,b.frequency);lf(.11,.2,e.gain);const[c]=nz('bandpass',720,6,.12);lf(.05,240,c.frequency);os('sine',49,.16);os('sine',73.6,.07)}
        else if(k==='hum'){os('sawtooth',100,.2,420);os('sine',50,.25);os('sawtooth',300,.03,1200);nz('bandpass',3800,8,.03)}
        else if(k==='river'){const[,e]=nz('lowpass',420,.4,.6);lf(.13,.22,e.gain);const[,c]=nz('bandpass',950,1.6,.11);lf(.31,.08,c.gain);lf(.19,.05,c.gain)}
        else if(k==='fire'){nz('lowpass',240,.5,.5);const n=C.sampleRate*3,bf=C.createBuffer(1,n,C.sampleRate),d=bf.getChannelData(0);for(let j=0;j<90;j++){const a=Math.random()*(n-900)|0,v=Math.random()**2;for(let i=0;i<700;i++)d[a+i]+=(Math.random()*2-1)*v*Math.exp(-i/60)}const s=C.createBufferSource(),e=C.createGain();s.buffer=bf;s.loop=true;e.gain.value=.5;s.connect(e).connect(g);s.start()}
        else{nz('lowpass',95,.6,1.1);const[b]=nz('bandpass',210,5,.2);lf(.04,60,b.frequency);os('sine',36.7,.16)}
        return g};
      for(const k in A.am)if(!o[k])A.am[k].gain.setTargetAtTime(0,at(),.6);for(const k in o){const g=A.am[k]||(A.am[k]=mk(k));g.gain.setTargetAtTime(o[k],at(),.8)}},
    // she was at your throat: for a moment the world is under water and one ear rings
    behra(t=2.4,v=.05){if(!A)return;const T=at(),f=A.mf.frequency;f.cancelScheduledValues(T);f.setTargetAtTime(700,T,.05);f.setTargetAtTime(20000,T+t*.55,t*.35);tone(3950,t,v,'sine',3900,0,0)},
    girna(v=1){play('crack',{k:1,v:2.2*v});play('crack',{k:1,v:1.7*v,r:.72,d:.12});play('cheekh',{k:1,v:1.35*v,h:1,r:r(.92,1.06),d:.16})},
    kharoch(v){play(v3('nakhun'),{k:1,v,r:r(.85,1.15)})},chhap(v,x,z){play('chhap',x===undefined?{v,r:r(.9,1.15)}:{v,x,z,r:r(.8,1.1)})},
    ghanta(x,z,v=1.5){play('ghanta',{x,z,y:2,v,r:r(.97,1.03)})},cheekh(v,x,z,q=.8){play('cheekh',x===undefined?{k:1,v,h:1,r:q}:{v,x,z,h:1,r:q})},dhamaka(v,x,z){play('dhamaka',x===undefined?{v}:{v,x,z,r:r(.8,1.1)})},
    tik(v,x,z){noise(.03,5200,3,v,'bandpass',3000);tone(100,.09,v*.8,'sawtooth',100,.01)},ullu(v,x=0,z=0){const a=Math.random()*TAU;play('ullu',{v,x:x+Math.sin(a)*14,z:z+Math.cos(a)*14})},subah(){play('chidiya',{v:.3,d:1});play('shankh',{v:.5,d:3.4});play('chidiya',{v:.24,d:6,r:.9})},latch(x,z){play('shut',{v:.22,x,z,r:2.3})},dhol(v){tone(74,.26,v,'sine',44,0,1);noise(.05,900,1,v*.3)},
    kpos(x,z,wall,d=3){if(!A)return;setP(A.kp,x,1,z);const u=Math.max(0,Math.min(1,(d-1.6)/12)),f=14000*Math.pow(.06,u)*(wall?.38:1),t=at();A.kl.frequency.setTargetAtTime(Math.max(480,f),t,.12);A.hs.frequency.setTargetAtTime(Math.max(650,f),t,.12);A.kg.gain.setTargetAtTime((wall?.8:1)*(1.35-.45*u),t,.12);A.kh.gain.setTargetAtTime(.24-.1*u,t,.2)},hrtf(on){if(A)A.kp.panningModel=on?'HRTF':'equalpower'},
    ear(x,y,z,fx,fz){if(!A)return;const l=A.c.listener;if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz}else{l.setPosition(x,y,z);l.setOrientation(fx,0,fz,0,1,0)}},
    near(v){if(A)A.nr.gain.setTargetAtTime(v,at(),.5)},
    kstep(sf,v,bad,soft){play(v3(sf),{k:1,v:v*(bad?1.25:1),r:soft?r(.94,1.06):bad?.78:.86})},sari(odd){play(v3('leaf'),{k:1,v:odd?.75:.5,r:r(.42,.55)});if(Math.random()<.22)play(v3('creak'),{k:1,v:.16,r:r(.55,.7)})},ghun(v){play(v3('ghun'),{k:1,v,r:r(.94,1.07)})},snore(v){play('snore',{k:1,v,r:r(.93,1.04)})},scrape(v){play('scrape',{k:1,v,r:r(.85,1.05)})},
    // her steps on the other floor: a dull thump through the boards, sometimes the board itself, and the anklet if you tied the beads in
    over(x,z,v,tied){play(v3('leaf'),{v:v*1.3,x,z,y:3.5,lp:900,r:r(.42,.55)});if(Math.random()<.8)play(v3('creak'),{v:v*.5,x,z,y:3.4,lp:900,r:r(.8,1.15),d:.06});if(tied)play(v3('ghun'),{v:v*.8,x,z,y:3.4,lp:2600,r:r(.94,1.06)})},
    under(x,z,v,tied){play(v3('leaf'),{v:v*.8,x,z,y:-2.6,lp:900,r:r(.42,.55)});if(tied)play(v3('ghun'),{v:v*.5,x,z,y:-2.6,lp:2000})},
    shut(x,z,v){play('shut',{x,z,v})},ghanti(x,z){play('ghanti',{x,z,v:1.6})},breathIn(){play('sin',{v:.5})},breath(v){play('sin',{v,r:.8});play('sin',{v:v*.7,r:.62,d:1})},gasp(){play('gasp',{v:1})},
    init,set mute(v){mute=v},get ctx(){return A&&A.c},
    drone(v){if(A)A.dr.gain.setTargetAtTime(v,at(),1.2)},rain(v,ins){if(A&&rainK){rainK.gain.setTargetAtTime(v*.3,at(),.5);rainF.frequency.setTargetAtTime(ins===true?430:ins||1150,at(),.35)}},gaj(v){play('gaj',{v,r:r(.8,1.1)})},
    beat(v){tone(62,.16,v,'sine',38,0,0);tone(54,.18,v*.7,'sine',34,.17,0)},
    step(sf,v=.5,soft){play(v3(sf),{v,r:r(.93,1.08),lp:soft?1300:0})},
    rasp(v,q){play('rasp',{k:1,v,r:q*r(.94,1.05)})},crack(v){play('crack',{k:1,v,r:r(.8,1.1)})},leap(){play('whoosh',{k:1,v:1.6,r:.9});play('gasp',{k:1,v:1.4,r:.62})},
    drip(){const f=r(900,1500);tone(f,.09,.07,'sine',f*1.9);A&&setTimeout(()=>tone(f*1.3,.07,.03,'sine',f*2.1),r(70,150))},gust(){noise(3.8,300,.7,.12,'bandpass',620)},
    drain(){noise(5.5,420,1.2,.35,'bandpass',160);noise(5,2400,.7,.1,'bandpass',900)},
    vox,has(n){return !!buf[n]},say(n,o){return play(n,{h:1,...o})},len(n){return buf[n]?buf[n].duration:3},hush(s){if(s)try{s.stop()}catch{}},snap(x,z){play('shut',{v:1.3,x,z,r:1.9});play('scrape',{v:1.1,x,z,r:1.6});tone(1450,.35,.16,'triangle',1100)},
    whisper(v){for(let i=0;i<5;i++)noise(r(.12,.26),r(1400,3200),7,v,'bandpass',r(1400,3200),i*.16)},
    payal(v){for(let i=0;i<6;i++)tone(r(3800,6200),.16,v*r(.3,1),'triangle',r(3600,5000),i*.05+(i>2?.13:0))},
    heels(v){for(let i=0;i<3;i++){noise(.05,1900,4,v*3,'bandpass',900,i*.36);tone(180,.06,v*2,'sine',90,i*.36)}},
    flame(){noise(.4,500,.8,.3,'bandpass',1600,0,0)},click(){noise(.03,2400,2,.4,'bandpass',1500)},
    match(){noise(.5,3500,.7,.3,'highpass',1800);noise(.5,500,.8,.2,'bandpass',1400,.25)},
    burn(){noise(.9,2600,1.4,.4,'bandpass',300);tone(520,.9,.09,'sine',150)},
    bell(){for(const f of[392,784,1175])tone(f,1.8,.08)},
    page(k=1){noise(.22,3200,.8,.28*k,'highpass',5200);noise(.18,2600,.8,.2*k,'highpass',4200,.18)},
    creak(v=.75,x,z){play(v3('creak'),{v,x,z,r:r(.86,1.1)})},gate(){play('gate',{v:.7})},
    slam(x,z){play('slam',{v:1.3,x,z})},
    pick(){tone(1200,.09,.07,'triangle',1700);noise(.08,2600,2,.12)},metal(){for(const f of[1400,2230,3120])tone(f,.5,.05,'triangle')},
    turn(){tone(900,.5,.12,'sawtooth',180);noise(.4,900,3,.3)},
    static(t=1){noise(t,2600,.5,.22,'bandpass',1300,0,0)},ring(){for(let i=0;i<2;i++)for(const f of[430,480])tone(f,.4,.07,'square',f,i*.55)},
    zap(){noise(.12,3000,1,.4);tone(120,.5,.2,'sawtooth',50)},thunder(){play('gaj',{v:1.1,r:1.15});noise(1.6,140,.5,.45,'lowpass',45)},
    sting(){for(const f of[233,247,311,330])tone(f,2.4,.1,'sawtooth',f*.985);tone(46,2,.7,'sine',32)},
    knock(){play('knockw',{v:1.1})},
    child(){[523,466,392,466,523].forEach((f,i)=>tone(f,.55,.05,'sine',f*.99,i*.42))},
    scream(){noise(1.2,1500,1,.95,'bandpass',800);for(const f of[590,622,861,934,1240])tone(f,1.15,.2,'sawtooth',f*.5);tone(58,1,.9,'sine',28)},
    foot(v,p,heel){if(!A||mute||v<.01)return;const T=at(),s=A.c.createBufferSource(),b=A.c.createBiquadFilter(),k=A.c.createGain(),n=A.c.createStereoPanner?A.c.createStereoPanner():null;s.buffer=A.nb;b.type=heel?'bandpass':'lowpass';b.frequency.value=heel?1700:150;b.Q.value=heel?3:1;k.gain.setValueAtTime(v*(heel?.9:1.5),T);k.gain.exponentialRampToValueAtTime(.0001,T+(heel?.09:.26));s.connect(b).connect(k);if(n){n.pan.value=p;k.connect(n);n.connect(A.m);n.connect(A.rv)}else k.connect(A.m);s.start(T,Math.random());s.stop(T+.3)},
    growl(f){if(f){tone(420,.9,.1,'sawtooth',250);tone(447,.85,.08,'sawtooth',236)}noise(1.3,190,3,.7,'bandpass',110);tone(74,1.2,.35,'sawtooth',48)},glass(x,z){play('glass0',{v:1.5,x,z,r:.9});play('glass1',{v:1.2,x,z,d:.05})},hammer(){tone(190,.12,.6,'sine',70);noise(.08,1300,2,.5)},engine(){for(let i=0;i<16;i++)tone(58+i*2,.16,.25,'sawtooth',46,i*.1)},
    thud(){tone(70,.7,.7,'sine',28);noise(.3,200,1,.4,'lowpass',80)}
  };
})();
