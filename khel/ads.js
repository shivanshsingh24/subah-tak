// ads.js — two quiet places for an ad, and nowhere else: between two stories, and when the player asks for one more night.
// Never during play, never over a scare, never on the first visit. Nothing is loaded and nothing is shown until an account is filled in below.
const AD_KHATA={net:'',id:''}; // net: 'gd' (GameDistribution, id = game id) or 'google' (AdSense H5 games, id = 'ca-pub-...')
const Ad=(()=>{
  const GAP=4*60e3,FIRST=6*60e3,t0=Date.now();let last=0,ready=false,cb=null,won=false,pre=false,chala=false,khatam=null;const gd=AD_KHATA.net==='gd';const on=()=>!!(AD_KHATA.net&&AD_KHATA.id&&ready);
  const chup=v=>{try{if(Snd.ctx)v?Snd.ctx.suspend():Snd.ctx.resume()}catch(e){}},js=(u,a={})=>{const s=document.createElement('script');s.async=true;s.src=u;Object.assign(s,a);document.head.append(s);return s};
  function done(ok){const f=cb;cb=null;chup(0);f&&f(ok)}
  if(AD_KHATA.net==='gd'&&AD_KHATA.id){window.GD_OPTIONS={gameId:AD_KHATA.id,onEvent(e){if(e.name==='SDK_READY')ready=true;else if(e.name==='SDK_GAME_PAUSE'){chala=true;chup(1)}else if(e.name==='SDK_GAME_START'){const k=khatam;if(chala&&k)setTimeout(k,1500)}else if(e.name==='SDK_REWARDED_WATCH_COMPLETE')won=true}};js('https://html5.api.gamedistribution.com/main.min.js',{id:'gamedistribution-jssdk'})}
  if(AD_KHATA.net==='google'&&AD_KHATA.id){window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=o=>window.adsbygoogle.push(o);const s=js('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+AD_KHATA.id,{crossOrigin:'anonymous'});s.onload=()=>{window.adConfig({preloadAdBreaks:'on',sound:'on',onReady:()=>{ready=true}})}}
  function dikhao(kind,f){won=false;let end=false;const fin=ok=>{if(end)return;end=true;khatam=null;cb=f;done(ok)};
    if(gd){const ya=()=>fin(kind!=='inaam'||won);chala=false;khatam=ya;setTimeout(()=>{if(!chala)ya()},9000); // an ad that never starts must not hold the player
      try{window.gdsdk.showAd(kind==='inaam'?'rewarded':'interstitial').then(ya).catch(()=>fin(kind!=='inaam'))}catch(e){fin(kind!=='inaam')}}
    else{const o={type:kind==='inaam'?'reward':'next',name:kind,beforeAd:()=>chup(1),afterAd:()=>chup(0),adBreakDone:()=>fin(kind!=='inaam'||won)};if(kind==='inaam'){o.beforeReward=s=>s();o.adViewed=()=>{won=true};o.adDismissed=()=>{won=false}}window.adBreak(o)}}
  return{on,gd,
    // GameDistribution asks for one ad before the first game of a visit. Nowhere else has this one.
    pehla(f){if(!gd||pre||!on())return false;pre=true;last=Date.now();dikhao('pehla',()=>f());return true},
    // between two stories: at most one in four minutes, and none in the first six minutes of a visit
    beech(f){const n=Date.now();if(!on()||!gd&&n-t0<FIRST||n-last<GAP)return f();last=n;dikhao('beech',()=>f())},
    // only after the player pressed the button for it; without an account the extra night is simply a gift
    inaam(f){if(!on())return f(true);last=Date.now();dikhao('inaam',f)}}
})();
