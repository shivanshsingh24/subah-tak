// bhasha.js — languages. The game is written in Hinglish; every piece of text that appears on the screen passes through here and is
// swapped before it is painted. Nothing else in the game has to know which language is on.
const LANG={},BHASHA=[['hi','हिंदी'],['en','English']];
const Bh=(()=>{
  const KH=new Set();let cur='hi';const miss=new Set();
  const D={'seedha saamne':'straight ahead','peeche ki taraf':'behind you','baayi taraf':'on the left','daayi taraf':'on the right'},J={'seedha saamne':'straight','peeche ki taraf':'back','baayi taraf':'left','daayi taraf':'right'},W={Chakri:'The wheel',Khamba:'The pillar',Ghanta:'The bell',Machine:'The machine',Saboot:'The proof'},d='(seedha saamne|peeche ki taraf|baayi taraf|daayi taraf)',w='(Chakri|Khamba|Ghanta|Machine|Saboot)';
  // sentences with a changing part in them
  const RX={en:[
    [/^(Dadi|Meera|Mishra ji|Champa|Sonu): ([^]*)$/,(m,a,b)=>t(a)+': '+t(b)],[/^(\d)\. (.+)$/,(m,a,b)=>a+'. '+t(b)],
    [/^Raat (\d+) se aage$/,'Continue from night $1'],[/^Raat (\d+)( \/ 5)?$/,'Night $1$2'],[/^Pehle Part (\d) poora karo$/,'Finish part $1 first'],
    [/^Mushkil: (.+)$/,(m,a)=>'Difficulty: '+t(a)],[/^Drishya: (.+)$/,(m,a)=>'Graphics: '+({'apne aap':'auto',sundar:'best',tez:'fast'}[a]||a)],[/^Sangeet: (.+)$/,(m,a)=>'Music: '+({poora:'full',halka:'low',band:'off'}[a]||a)],
    [/^(Khelo|Aage khelo): Part (\d)$/,(m,a,b)=>t(a)+': part '+b],[/^Khazana (\d+) \/ 25$/,'Treasures $1 / 25'],[/^Laal choodi mili\. Is jagah (\d) aur hain\.$/,'A red bangle. $1 more in this place.'],[/^Naya inaam khula: (.+)$/,(m,a)=>'New reward: '+t(a)],[/^Naya tamga: (.+)$/,(m,a)=>'New medal: '+a.split(', ').map(t).join(', ')],[/^Lagataar (\d+) din\. Kal nayi raat aayegi\.$/,'$1 days in a row. A new one comes tomorrow.'],[/^Lagataar din: (\d+)$/,'Days in a row: $1'],[/^Tamge (\d+) \/ (\d+)$/,'Medals $1 / $2'],[/^Record ([\d:]+)$/,'Best $1'],[/^(\d) \/ 5 choodi$/,'$1 / 5 bangles'],[/^(.+) \((\d+) choodi\)$/,(m,a,b)=>t(a)+' ('+b+' bangles)'],[/^(Bhayanak raat|Ek hi raat|Bina ishaare|Tez kaan)\. (.+)$/,(m,a,b)=>t(a)+'. '+t(b)],[/^Raat (\d) \/ (\d)$/,'Night $1 / $2'],
    [/^Mohar lagao \((\d) \/ 3\)$/,'Set a seal ($1 / 3)'],[/^(\d) switch on\. (\d) baaki\. .+$/,'Switches on: $1. Still to go: $2. A sheet slid somewhere in the mortuary.'],[/^Iske baad (\d+) kaam aur bache hain\.$/,(m,a)=>a==='1'?'One more task after this.':a+' more tasks after this.'],
    [/^Woh so rahi hai · (\d+) s$/,'She is asleep · $1 s'],[/^Woh ek jagah ruki hai · (\d+) s$/,'She is staying in one place · $1 s'],[/^Chitthiyan padho \((\d+)\)$/,'Read the letters ($1)'],[/^Aage: (.+)$/,(m,a)=>'Ahead: '+t(a)],[/^Kahan: (.+)$/,(m,a)=>'Where: '+t(a)],[/^Agli kahani khul gayi: (.+)$/,(m,a)=>'Next story unlocked: '+t(a)],[/^Abhi (.+) nahi hai\.$/,'You have no light yet.'],
    [/^(\w+) se bachna$/,'Surviving $1'],[/^(\w+) ne darwaza khol diya!$/,'$1 opened the door!'],[/^(\w+) yahan so rahi hai\. Dheere se jao\.$/,'$1 is asleep here. Go quietly.'],[/^(\w+) yahin hai! Andar mat jao\.$/,"$1 is right here! Don't go in."],[/^(\w+) kam dekhti hai par sab sunti hai\..+$/,'$1 sees little but hears everything. Walking crouched and opening doors crouched makes less noise.'],
    [/^([\d,]+) (log|viewer)$/,(m,a)=>a+(a==='1'?' viewer':' watching')],[/^(.+) wale khambe ki zanjeer uth gayi\.$/,(m,a)=>'The chain has lifted. '+t(a)+' goes in that pillar.'],[/^Chakri ghumao \((.+)\)$/,(m,a)=>'Turn the wheel ('+t(a)+')'],[/^Zanjeer hai\. (.+) wali chakri ghumao$/,(m,a)=>'Chained. Turn its wheel first ('+t(a)+')'],
    [RegExp(`^${w} ${d} hai$`),(m,a,b)=>W[a]+' is '+D[b]],[RegExp(`^${w} ${d} hai, pakka$`),(m,a,b)=>W[a]+' is '+D[b]+', for sure'],[RegExp(`^${d} jao, raasta saaf hai$`),(m,a)=>'go '+J[a]+", it's clear"],[RegExp(`^bhai ${d} se niklo, woh wahan nahi hai$`),(m,a)=>'bro go '+J[a]+", she isn't there"],[RegExp(`^maine map banaya hai\\. ${w} ${d}$`),(m,a,b)=>'i made a map. '+W[a]+' is '+D[b]],[RegExp(`^bhai ${d} dekho, .+$`),(m,a)=>'bro look '+J[a]+", it's there"],
    [/^Gaadi mein chahiye: (.+)$/,(m,a)=>'The vehicle needs: '+a.split(', ').map(t).join(', ')],[/^(.+) lag gayi\. Ab chahiye: (.+)$/,(m,a,b)=>t(a)+' fitted. Still needed: '+b.split(', ').map(t).join(', ')],[/^(Battery|Spark plug|Chabi|Petrol|Tyre jack) lagao$/,(m,a)=>'Fit: '+t(a)],
    [/^Burj jal utha\. (\d) baaki\.$/,'The tower is burning. $1 to go.'],[/^Khaana No\. (\d+) kholo$/,'Open locker No. $1'],[/^(\d) nishani mili\. (\d) baaki\.$/,'Found $1. $2 to go.'],
    [/^(Laal gend|Meera ka kangan|Deepak ki parchi|Champa ka matka) rakho$/,(m,a)=>'Place it: '+t(a)]]};
  function t(s){const L=LANG[cur];if(!L||!s)return s;const k=s.trim();if(!k||!/[A-Za-z]{2}/.test(k))return s;const v=one(k,L);return v===k?s:s.replace(k,()=>v)}
  function one(k,L){if(L[k]!==undefined)return L[k];if(KH.has(k))return k;
    for(const[r,f]of RX[cur]||[])if(r.test(k))return k.replace(r,f);
    const a=k.match(/^([◀▶►◄\s]*)(.*?)([◀▶►◄\s]*)$/);if(a&&(a[1]||a[3]))return a[1]+t(a[2])+a[3];
    if(k.includes(' · '))return k.split(' · ').map(t).join(' · ');if(k.includes(' - ')&&/ \d+ m$/.test(k))return k.replace(/^(.*)( - \d+ m)$/,(m,x,y)=>t(x)+y);
    // pages found so far, all together in the pause sheet
    if(k.includes('\n')&&typeof STORIES!=='undefined'){let o=k,n=0;for(const S of STORIES)for(const p of S.pages)if(o.includes(p[1])){o=o.replace(p[1],()=>L[p[1]]||p[1]).replace(p[0]+'\n',()=>(L[p[0]]||p[0])+'\n');n++}if(n)return o}
    if(k.endsWith('.')&&L[k.slice(0,-1)])return L[k.slice(0,-1)]+'.';miss.add(k);return k}
  // text nodes remember their own first words, so the language can be changed back at any time
  function node(n){if(n.__t!==undefined&&n.data===n.__t)return;const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TITLE)$/.test(p.nodeName)||p.closest&&p.closest('[data-raw]'))return;n.__o=n.data;const v=t(n.data);n.__t=v;if(v!==n.data)n.data=v}
  function walk(r){if(r.nodeType===3)return node(r);const w=document.createTreeWalker(r,4);let n;const L=[];while(n=w.nextNode())L.push(n);L.forEach(node)}
  const ob=new MutationObserver(L=>{if(cur==='hi')return;for(const m of L)if(m.type==='characterData')node(m.target);else for(const n of m.addedNodes)walk(n)});
  function set(l){cur=LANG[l]?l:'hi';document.documentElement.lang=cur;const w=document.createTreeWalker(document.body,4);let n;const L=[];while(n=w.nextNode())L.push(n);for(const n of L){if(n.__o!==undefined&&n.data===n.__t)n.data=n.__o;n.__t=undefined}if(cur!=='hi')L.forEach(node)}
  ob.observe(document.documentElement,{childList:true,characterData:true,subtree:true});
  return{set,t,miss,get cur(){return cur},guess(){const L=(navigator.languages||[navigator.language||'hi']).map(x=>x.toLowerCase());return L.some(x=>/^(hi|mr|gu|pa|bn|ur|ne|raj|bho)\b|-in\b/.test(x))?'hi':'en'}}
})();
