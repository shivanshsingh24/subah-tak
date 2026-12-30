// wapas.js — the reasons to come back: a result page after every night out, five bangles hidden in each place, a new challenge every day,
// one harder night for the brave, medals. Everything is kept in the player's own browser, next to the saved game.
const Wapas=(()=>{
  const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  let X=null,F=null; // X: the game's own functions; F: flags of the running story
  const SV=()=>X.SV,D=()=>{const s=SV();s.w=s.w||{};const w=s.w;w.ch=w.ch||[0,0,0,0,0];w.rs=w.rs||[0,0,0,0,0];w.best=w.best||[0,0,0,0,0];w.md=w.md||{};w.lad=w.lad||0;return w};
  const bits=n=>{let k=0;while(n){k+=n&1;n>>=1}return k},samay=t=>{t=Math.round(t);return(t/60|0)+':'+String(t%60).padStart(2,'0')};
  const din=(k=0)=>{const d=new Date();d.setDate(d.getDate()+k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const hs=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
  const raaste=S=>1+(S.end2?1:0)+(S.end3?1:0),kul=()=>D().ch.reduce((a,b)=>a+bits(b),0);

  // ---------- today's night ----------
  const SHART={ek:['Ek hi raat','Ek baar pakde gaye, to khel khatam.'],nish:['Bina ishaare','Peela gola raasta nahi dikhayega.'],kaan:['Tez kaan','Aaj Dadi bahut door se bhi sun leti hai.']};
  function aaj(){const w=D(),d=din();if(!w.aaj||w.aaj.d!==d){const h=hs(d),n=Math.min(5,SV().done+1);w.aaj={d,p:h%n,t:['ek','nish','kaan'][(h>>>8)%3],ok:0};if(w.ldin!==din(-1)&&w.ldin!==d)w.lad=0;for(const k of Object.keys(SV().run))if(/~aaj/.test(k)&&!k.endsWith(d))delete SV().run[k];X.store()}return w.aaj}
  const mod=()=>F&&F.mod||'',key=(S,m)=>m?S.id+'~'+(m==='nm'?'nm':'aaj'+din()):S.id;
  const lim=()=>mod()==='nm'||mod()==='ek'?1:mod()?3:5;

  // ---------- bangles ----------
  function choodi(G){const g=new THREE.Group(),m=new THREE.MeshPhongMaterial({color:0xc01822,shininess:120,specular:0xffb0a0,emissive:0x5a0508}),au=new THREE.MeshPhongMaterial({color:0xd8a030,shininess:120,specular:0xffe0a0,emissive:0x3a2404});for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.052,.0065,8,28),i===1?au:m);t.rotation.x=-Math.PI/2+(i-1)*.13;t.position.y=.012+i*.014;t.rotation.z=i;g.add(t)}g.traverse(o=>{o.castShadow=false});return g}
  // one bangle in each of five rooms that the story itself takes you to; the spot is on the floor by a wall, away from everything that can be touched
  const KAMRE=[['Dadi ka kamra','Band kamra','Sangeet kamra','Chhat','Tehkhana'],['Darbar Hall','Aaina Mahal','Shastragar','Dakshin burj','Hawa Jharokha'],['Reception aur File Room','Dawaghar','Laash ka thanda bhandar','Boiler kamra','Doctor ka cabin'],['Yaatri kamra','Dooba Mandir','Champa ka kamra','Kaccha Ghat','Jalta Alaav'],['Raakh ka kamra','Khilonon ka kamra','Naag kamra','Purana shrine','Saree ka kamra']];
  function jagah(G,si){const W=G.W,N=W.nav,S=G.S;return KAMRE[si].map((nm,i)=>{const r=W.plan.rooms.find(r=>r.name===nm);if(!r)return null;let b=null,bs=-1;for(let k=0;k<160;k++){const x=r.x+.4+hash2(k*1.7+i*13.1+si)*(r.w-.8),z=r.z+.4+hash2(k*2.3+i*5.9+si*3)*(r.d-.8);if(N.g[Math.floor((z-N.z0)/N.C)*N.nx+Math.floor((x-N.x0)/N.C)]!==0)continue;
      if(W.cols.some(c=>x>c.x0-.2&&x<c.x1+.2&&z>c.z0-.2&&z<c.z1+.2)||G.hots.some(h=>Math.hypot(h.x-x,h.z-z)<.75)||[...(S.traps||[]),...(S.phanda||[])].some(t=>Math.hypot(t[0]-x,t[1]-z)<.8))continue;
      let e=9;for(const c of W.cols){if(c.door||c.gate)continue;e=Math.min(e,Math.hypot(Math.max(c.x0-x,0,x-c.x1),Math.max(c.z0-z,0,z-c.z1)))}const s=3-Math.abs(e-.36)*3+hash2(k+i)*.6;if(s>bs){bs=s;b=[x,z]}}return b})}
  function rakho(G,si){F=G.F;if(G.demo)return;const w=D();G.chd=jagah(G,si);G.chd.forEach((q,i)=>{if(!q||w.ch[si]>>i&1)return;const[x,z]=q;const m=choodi(G),gl=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:glowTex(),color:0x7a1010,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));gl.rotation.x=-Math.PI/2;gl.position.y=.02;gl.userData.nl=1;m.add(gl);m.position.set(x,G.W.hy(x,z)+.015,z);G.scene.add(m);
      G.tick(()=>{gl.material.opacity=.35+.3*Math.sin(G.t*2+i)});
      G.hot({id:'chd'+i,x,y:.1,z,label:'Laal choodi uthao',small:1,when:()=>m.visible,act:()=>{m.visible=false;const a=kul();w.ch[si]|=1<<i;X.store();Snd.pick();G.hand=.5;const n=bits(w.ch[si]),k=kul(),T=INAAM.find(t=>a<t[0]&&k>=t[0]);G.say(n<5?'Laal choodi mili. Is jagah '+(5-n)+' aur hain.':'Is jagah ki paanchon choodiyan mil gayi!',...(T?['Naya inaam khula: '+T[1]]:[]));tamga(G)}})})}
  const INAAM=[[5,'Laal torch'],[12,'Neeli torch'],[25,'Dadi ki aakhiri chitthi']],TC=[0,0xff6a50,0x7fb4ff];
  const torch=()=>{const t=D().tc||0;return t&&kul()>=INAAM[t-1][0]?TC[t]:0};
  const CHITTHI='Jo bhi yeh padh raha hai,\n\nMeri pachees choodiyan thi. Har baar jab koi mujhe akela chhod kar gaya, maine ek utaar kar wahin rakh di.\n\nLog samajhte rahe ki main unhe maarne aati hoon. Main to bas gin rahi thi ki kaun ruka.\n\nTumne saari choodiyan dhoondh li. Itni der tak mere saath koi nahi ruka.\n\nAb jao. Darwaza khula hai. Peeche mat dekhna. Aaj main nahi aaungi.\n\nKal ka vaada nahi karti.';

  // ---------- medals ----------
  const T_=[['subah','Pehli subah','Koi ek kahani poori karo',w=>w.rs.some(Boolean)],['panch','Paanch subah','Paanchon kahaniyan poori karo',w=>w.rs.every(Boolean)],['raasta','Doosra raasta','Kisi kahani se chhupe raaste se niklo',w=>w.rs.some(r=>r&~1)],['sab','Har raasta','Har kahani ke saare raaste dhoondo',(w,S)=>S.every((s,i)=>bits(w.rs[i])>=raaste(s))],
    ['ek','Ek hi raat','Bina pakde gaye bahar niklo',w=>w.ek],['tez','Tez kadam','Koi kahani 12 minute se pehle poori karo',w=>w.best.some(b=>b&&b<720)],['panne','Sab padh liya','Ek khel mein saari chitthiyan padho',w=>w.pan],['chd5','Paanch choodi','Ek jagah ki saari choodiyan dhoondo',w=>w.ch.some(c=>c===31)],
    ['chd','Pachees choodi','Dadi ki saari choodiyan dhoondo',w=>w.ch.every(c=>c===31)],['nm','Bhayanak raat','Koi kahani Bhayanak raat mein poori karo',w=>w.nm],['aaj','Aaj ki raat','Roz wali chunauti poori karo',w=>w.kai>0],['teen','Teen din lagataar','Teen din roz wali chunauti poori karo',w=>w.lmx>=3]];
  function tamga(G,chup){const w=D(),n=[];for(const t of T_)if(!w.md[t[0]]&&t[3](w,X.STORIES)){w.md[t[0]]=1;n.push(t[1])}if(n.length){X.store();if(G&&!chup)G.after(4.5,()=>G.say('Naya tamga: '+n.join(', ')))}return n}

  // ---------- after the ending ----------
  function jeet(G,si){const w=D(),S=G.S,f=G.F,b=f.free||1,o={si,mod:f.mod||'',t:f.wq||0,n:G.night,naya:!(w.rs[si]>>(b-1)&1),purana:w.best[si]};w.rs[si]|=1<<(b-1);if(!w.best[si]||o.t<w.best[si])w.best[si]=Math.max(1,Math.round(o.t));if(G.night===1)w.ek=1;o.pan=S.pages.filter((p,i)=>f['pg'+i]).length;o.pn=S.pages.length;if(o.pan>=o.pn)w.pan=1;if(o.mod==='nm'){w.nm=1;w.nmp=(w.nmp||0)|1<<si}
    if(o.mod&&o.mod!=='nm'){const a=aaj();if(!a.ok){a.ok=1;w.kai=(w.kai||0)+1;w.lad=w.ldin===din(-1)?(w.lad||0)+1:1;w.ldin=a.d;w.lmx=Math.max(w.lmx||0,w.lad)}o.lad=w.lad}
    o.md=tamga(null,1);o.done=1;X.store();return o}
  function natija(o){const w=D(),S=X.STORIES[o.si],e=$('nat');e.innerHTML='';e.style.setProperty('--p',`url(poster${o.si+1}.jpg)`);const c=el('div','nc');e.append(c);
    c.append(el('p','nk0',o.mod==='nm'?'Bhayanak raat':o.mod?'Aaj ki raat':S.title),el('h2','',o.mod==='nm'?'Tum phir bhi bach gaye':'Tum bach gaye'));
    const d=el('dl');const row=(a,b,x)=>{const r=el('div');r.append(el('dt','',a),el('dd','',b));if(x)r.append(el('small','',x));d.append(r)};
    row('Samay',samay(o.t),!o.purana?'':o.t<o.purana?'Naya record':'Record '+samay(w.best[o.si]));row('Raatein',o.n+' / '+(o.mod==='nm'||o.mod==='ek'?1:o.mod?3:5));row('Chitthiyan',o.pan+' / '+o.pn);row('Laal choodi',bits(w.ch[o.si])+' / 5');row('Raaste',bits(w.rs[o.si])+' / '+raaste(S),bits(w.rs[o.si])<raaste(S)?'Ek aur raasta chhupa hai':'');c.append(d);
    if(o.lad)c.append(el('p','nm',o.lad>1?'Lagataar '+o.lad+' din. Kal nayi raat aayegi.':'Kal nayi raat aayegi.'));if(o.md.length)c.append(el('p','nm','Naya tamga: '+o.md.join(', ')));
    const r=el('div','row'),bt=(t,f,k)=>{const b=el('button',k||'',t);b.onclick=()=>{Snd.click();f()};r.append(b);return b};const ja=f=>()=>{X.show('nat',0);Ad.beech(f)};
    if(!o.mod&&o.si<4)bt('Agla part khelo',ja(()=>X.begin(o.si+1)),'hot').id='natN';else bt('Phir se khelo',ja(()=>X.begin(o.si,true)),'hot');
    if(!o.mod)bt('Bhayanak raat mein khelo',ja(()=>X.begin(o.si,true,'nm')));bt('Doston ko batao',()=>batao(o));bt('Menu',ja(()=>X.menu())).id='natM';c.append(r);X.show('nat',1);e.scrollTop=0}
  function batao(o){const S=X.STORIES[o.si],u=/claude/.test(location.hostname)?'https://shivanshsingh24.github.io/subah-tak/':location.href.split(/khel\//)[0].split(/[?#]/)[0],en=Bh.cur!=='hi',m=en?`I got away from Dadi in "${Bh.t(S.title)}" in ${samay(o.t)}. Can you?`:`Main "${S.title}" mein Dadi se ${samay(o.t)} mein bach gaya. Tum bachoge?`;
    if(navigator.share)navigator.share({title:'Subah Tak',text:m,url:u}).catch(()=>{});else{const ok=()=>{const b=[...$('nat').querySelectorAll('button')].find(b=>b.textContent===Bh.t('Doston ko batao'));if(b){b.textContent='Link copy ho gaya'}};try{navigator.clipboard.writeText(m+' '+u).then(ok,()=>{})}catch(e){}}}
  // the last night is over: one more chance, once in a game. Free now; when ads are on it costs one ad, and only if you ask for it.
  function mauka(G,haan,na){if(G.F.mk||mod()==='nm')return na();const e=$('nat');e.innerHTML='';e.style.setProperty('--p',`url(poster${G.si+1}.jpg)`);const c=el('div','nc');c.append(el('h2','','Aakhiri raat bhi gayi'),el('p','nm','Dadi thak kar baith gayi hai. Ek mauka aur mil sakta hai. Bas ek baar.'));const r=el('div','row'),a=el('button','hot',Ad.on()?'Ad dekho, ek raat aur lo':'Ek raat aur lo'),b=el('button','','Haar maan lo');a.onclick=()=>{a.disabled=true;Ad.inaam(ok=>{a.disabled=false;if(!ok){r.before(el('p','nm','Ad abhi nahi mila. Thodi der baad koshish karo.'));return}X.show('nat',0);G.F.mk=1;haan()})};b.onclick=()=>{X.show('nat',0);na()};r.append(a,b);c.append(r);e.append(c);X.show('nat',1);a.id='natA';b.id='natH'}

  // ---------- menu ----------
  function patti(){const w=D(),a=aaj(),last=Math.min(4,w.last===undefined?SV().done:w.last),S=X.STORIES[last],r=SV().run[S.id];
    $('oGo').textContent=r?'Aage khelo: Part '+(last+1):SV().done||w.last!==undefined?'Khelo: Part '+(last+1):'Khel shuru karo';$('oGo').onclick=()=>X.begin(last);
    const b=$('oAaj');b.textContent=a.ok?'Aaj ki raat poori':'Aaj ki raat';b.classList.toggle('ok',!!a.ok);b.onclick=()=>{Snd.init();Snd.click();aajKhol()};$('oKha').textContent='Khazana '+kul()+' / 25';$('oKha').onclick=()=>{Snd.init();Snd.click();khazana()}}
  function sheet(t){const e=$('kha');e.innerHTML='';const h=el('div','kh');h.append(el('h2','',t));const x=el('button','','Band karo');x.id='khaX';x.onclick=()=>{Snd.click();X.show('kha',0);X.opts()};h.append(x);const b=el('div','kb');e.append(h,b);X.show('kha',1);e.scrollTop=0;return b}
  function aajKhol(){const a=aaj(),w=D(),S=X.STORIES[a.p],b=sheet('Aaj ki raat'),c=el('div','aj');c.style.backgroundImage=`url(poster${a.p+1}.jpg)`;const d=el('div');d.append(el('b','',S.title),el('strong','',SHART[a.t][0]),el('p','',SHART[a.t][1]));const k=el('button','hot',a.ok?'Phir se khelo':SV().run[key(S,a.t)]?'Aage khelo':'Khelo');k.id='aajK';k.onclick=()=>{X.show('kha',0);X.begin(a.p,!!a.ok,a.t)};d.append(k);c.append(d);b.append(c,el('p','',a.ok?'Aaj ki raat poori ho gayi. Kal nayi aayegi.':'Har din ek nayi chunauti. Raat ke baarah baje badal jaati hai.'));if(w.lad>0)b.append(el('p','','Lagataar din: '+w.lad))}
  function khazana(){const w=D(),k=kul(),b=sheet('Khazana');
    b.append(el('h3','','Laal choodiyan'),el('p','','Har jagah paanch choodiyan chhupi hain. Pakde jaane par bhi mili hui choodi tumhari rehti hai.'));const g=el('div','cg');X.STORIES.forEach((S,i)=>{const r=el('div');r.append(el('span','',S.title));const q=el('i');for(let j=0;j<5;j++)q.append(el('u',w.ch[i]>>j&1?'on':''));r.append(q);g.append(r)});b.append(g);
    b.append(el('h3','','Inaam'));const n=el('div','row');const tb=(t,i,need)=>{const x=el('button',(w.tc||0)===i?'on':'',k>=need?t:t+' ('+need+' choodi)');x.disabled=k<need;x.onclick=()=>{w.tc=i;X.store();Snd.click();khazana()};n.append(x)};tb('Aam torch',0,0);tb('Laal torch',1,5);tb('Neeli torch',2,12);const l=el('button','',k>=25?'Dadi ki aakhiri chitthi':'Dadi ki aakhiri chitthi (25 choodi)');l.disabled=k<25;l.onclick=()=>{Snd.page();const p=el('div','paper',CHITTHI);n.after(p);l.disabled=true;p.scrollIntoView({block:'nearest'})};n.append(l);b.append(n);
    b.append(el('h3','','Tamge '+T_.filter(t=>w.md[t[0]]).length+' / '+T_.length));const m=el('div','tg');for(const t of T_){const r=el('div',w.md[t[0]]?'on':'');r.append(el('b','',t[1]),el('span','',t[2]));m.append(r)}b.append(m)}
  const card=i=>{const w=D();return w.rs[i]?'Record '+samay(w.best[i])+' · '+bits(w.ch[i])+' / 5 choodi':''};
  return{init(x){X=x;D()},set f(v){F=v},mod,key,lim,rakho,torch,jeet,natija,mauka,patti,card,aaj,jagah,start(si){D().last=si},nish:()=>mod()==='nish'||mod()==='nm',kaan:()=>mod()==='kaan'?1.7:1,shart:m=>m==='nm'?['Bhayanak raat','Ek hi raat. Koi ishaara nahi. Dadi sabse tez.']:SHART[m]}
})();
