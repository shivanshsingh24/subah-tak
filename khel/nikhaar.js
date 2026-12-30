// nikhaar.js — finishing: bevelled trims round every room, engraved letters, cloth that breathes, a cone of moonlight, uneven fire.
const SAANS={t:{value:0},a:{value:.6}},WY=y=>({value:new THREE.Vector2(...y)});
// smooth noise in time: a flame leans and recovers, it does not tick
const jhok=(t,s=0)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f),h=n=>{const x=Math.sin((n+s*17.3)*127.1)*43758.5;return x-Math.floor(x)};return h(i)*(1-u)+h(i+1)*u};
const lau=(t,s)=>.72+.34*jhok(t*5.2,s)+.2*(jhok(t*13.7,s+9)-.5)+(jhok(t*1.3,s+4)>.9?-.22:0);
// a box with a real chamfer on its long edges
const chbox=(w,h,d,m,x,y,z,s=2,ch=.03)=>M(HIPOLY?roundBox(w,h,d,s,ch):uvBox(w,h,d,s),m,x,y,z);
function saaj(W,plan){const T=plan.saaj;if(!T)return;const st=W.st,[kb,kt,kc,hb=.2,db=.08]=T,mb=mat(kb),mt=mat(kt),mc=kc&&mat(kc);
  for(const r of plan.rooms){if(r.nw||r.stair)continue;const H=r.h||plan.h||3,cor=[0,0,0,0];
    for(const s of[0,1,2,3]){const hor=s<2,line=s===0?r.z:s===1?r.z+r.d:s===2?r.x:r.x+r.w,a=hor?r.x:r.z,b=a+(hor?r.w:r.d),q=s===1||s===3?-1:1,par=r.sky&&!r.sky.includes(s);
      const gaps=plan.doors.filter(d=>d.hor===hor&&Math.abs((hor?d.z:d.x)-line)<.01&&(hor?d.x:d.z)>a&&(hor?d.x:d.z)<b).map(d=>[(hor?d.x:d.z)-d.w/2-.02,(hor?d.x:d.z)+d.w/2+.02]).sort((p,q)=>p[0]-q[0]);
      const put=(p,e,h,y,dp,m)=>{if(e-p<.12)return;const c=(p+e)/2,o=line+q*(.1+dp/2-.01);st.add(hor?chbox(e-p,h,dp,m,c,y,o):chbox(dp,h,e-p,m,o,y,c))};
      let c=a+.1;for(const[p,e]of[...gaps,[b-.1,b]]){put(c,p,hb,hb/2,db,mb);c=e}
      if(par||r.sky)continue;put(a+.1,b-.1,.12,H-.06,.17,mt);put(a+.1,b-.1,.07,H-.155,.1,mt);
      // near a corner a doorway may leave no room for a post
      const f=gaps.some(g=>g[0]<a+.5),l=gaps.some(g=>g[1]>b-.5);if(s===0){f&&(cor[0]=1);l&&(cor[1]=1)}if(s===1){f&&(cor[2]=1);l&&(cor[3]=1)}if(s===2){f&&(cor[0]=1);l&&(cor[2]=1)}if(s===3){f&&(cor[1]=1);l&&(cor[3]=1)}}
    if(mc&&!r.sky)for(let i=0;i<4;i++){if(cor[i])continue;const x=i&1?r.x+r.w-.19:r.x+.19,z=i>1?r.z+r.d-.19:r.z+.19;st.add(chbox(.2,H-.1,.2,mc,x,H/2,z,2,.035),chbox(.27,.24,.27,mb,x,.12,z),chbox(.27,.1,.27,mt,x,H-.24,z))}}}
// letters cut into stone: the picture is painted as heights first, then turned into slopes and shade
function khudai(key,text,W=512,H=128,font='800 92px serif'){const m=Mats['khud'+key];if(m)return m;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle='#000';g.strokeStyle='#000';for(const[b,a]of[[5,.5],[2.2,.8],[.7,1]]){g.filter=`blur(${b}px)`;g.globalAlpha=a;g.fillText(text,W/2,H/2+4)}g.lineWidth=3;g.filter='blur(1.2px)';g.globalAlpha=.8;g.strokeRect(14,12,W-28,H-24);
  const D=g.getImageData(0,0,W,H).data,h=new Float32Array(W*H);for(let i=0;i<W*H;i++)h[i]=D[i*4]/255+Tex.fbm((i%W)/H,(i/W|0)/H,24,3)*.16;
  const pic=f=>{const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)for(let X=0;X<W;X++)f(im.data,(y*W+X)*4,X,y,y*W+X);x.putImageData(im,0,0);const t=new THREE.CanvasTexture(k);t.anisotropy=8;return t};
  const map=pic((d,i,x,y,j)=>{const v=.3+.7*Math.min(1,h[j]),n=.8+Tex.fbm(x/H,y/H,8,4)*.4;d[i]=128*v*n;d[i+1]=103*v*n;d[i+2]=78*v*n;d[i+3]=255});map.encoding=THREE.sRGBEncoding;
  const nm=pic((d,i,x,y)=>{const a=(p,q)=>h[Math.min(H-1,Math.max(0,q))*W+Math.min(W-1,Math.max(0,p))],nx=(a(x-1,y)-a(x+1,y))*4.5,ny=(a(x,y+1)-a(x,y-1))*-4.5,l=1/Math.hypot(nx,ny,1);d[i]=(nx*l*.5+.5)*255;d[i+1]=(ny*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255});
  return Mats['khud'+key]=pbr(new THREE.MeshPhongMaterial({map,normalMap:nm,shininess:6}),.9,0,.7)}
// moonlight standing in the dust of a shaft
function chaandni(sc,x,z,y0,y1,r0,r1,col=0xa0b8e0,k=.2){const u={k:{value:k},t:{value:0},c:{value:new THREE.Color(col)}},m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform float k,t;uniform vec3 c;varying vec2 v;varying vec3 n,e;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.7),s=.72+.28*sin(v.x*50.3+sin(v.x*19.)*3.+t*.12),d=.8+.2*sin(v.y*21.-t*.35+sin(v.x*31.)*2.);gl_FragColor=vec4(c*k*f*s*d*smoothstep(0.,.22,v.y)*(.35+.65*v.y)*smoothstep(.4,1.6,length(e)),1.);}'});
  const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,y1-y0,40,1,true),m);o.position.set(x,(y0+y1)/2,z);o.userData.nl=1;o.renderOrder=4;o.castShadow=false;sc.add(o);return{o,u}}
