const TAU=Math.PI*2;
// tex.js — surfaces painted from noise: colour + bumps, 2 m of wall or floor per tile.
function TexCore(){
  const TAU=Math.PI*2;
  const P=new Uint8Array(512);{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
  const sm=t=>t*t*(3-2*t);
  function n2(x,y,p){const X=Math.floor(x),Y=Math.floor(y),fx=sm(x-X),fy=sm(y-Y),m=v=>((v%p)+p)%p,h=(a,b)=>P[P[m(a)]+m(b)]/255;const a=h(X,Y),b=h(X+1,Y),c=h(X,Y+1),d=h(X+1,Y+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
  function fbm(u,v,f,o){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n2(u*f+i*17,v*f+i*31,f);t+=a;a*=.5;f*=2}return s/t}
  const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,st=(a,b,v)=>sm(cl((v-a)/(b-a))),m3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  // how dull each spot is: pits, plaster gaps and rust are dull; damp streaks and worn-smooth places shine
  function rough(d,i,h,u,v){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,l=r*.3+g*.59+b*.11,rust=cl((r-b)*3-r*.6),n=n2(u*6,v*6,6)*.6+n2(u*24+3,v*24+7,24)*.4;return cl(.46+(.5-h)*.5+(l-.3)*.35+(n-.5)*.75+rust*.4)}
  const crack=(u,v,f)=>{const a=fbm(u,v,f,4);return 1-st(0,.018,Math.abs(a-.5))};
  // painted lime plaster: damp, peeled to cement and brick, cracked
  const plaster=(top,under,wear)=>(u,v)=>{const a=fbm(u,v,4,5),b=fbm(u+.37,v+.11,8,4),dr=fbm(u,v*.12+.2,16,3),fine=fbm(u,v,64,2),p=st(.72-wear*.13,.745-wear*.13,a+b*.22-.11+fine*.03);let c=top.map(x=>x*(.62+b*.5+fine*.2));c=m3(c,[c[0]*.42,c[1]*.46,c[2]*.4],st(.45,.75,dr)*.36);const un=under.map(x=>x*(.55+fine*.6+b*.25));c=m3(c,un,p);const k=crack(u,v,4)*.4;c=c.map(x=>x*(1-k*.3));return[...c,.5+fine*.05-p*.2+b*.07-k*.08]};
  const tiles=(A,B,n,grime)=>(u,v)=>{const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,e=Math.min(fx,fy,1-fx,1-fy),gr=1-st(.012,.03,e),a=fbm(u,v,4,5),f=fbm(u,v,48,3),t=P[ix*13+iy*7&255]/255;let c=((ix+iy)&1?A:B).map(q=>q*(.78+t*.16+f*.2));const vein=1-st(0,.03,Math.abs(fbm(u,v,8,4)-.5));c=c.map(q=>q*(1-vein*.12));c=m3(c,[34,28,20],st(.45,.8,a)*grime);const k=crack(u+.3,v,4)*.7;c=c.map(q=>q*(1-gr*.72)*(1-k*.5));return[...c,.6-gr*.4+t*.05-k*.2+f*.03]};
  const wood=(c0,n)=>(u,v)=>{const x=u*n,ix=Math.floor(x),fx=x-ix,o=P[ix*31&255]/255,g=fbm(u*.999+o,v*.12+o,32,4),r=Math.sin((fbm(u+o,v*.25,8,3)*16+fx*3)*3)*.5+.5,gap=1-st(.012,.04,Math.min(fx,1-fx)),f=fbm(u,v,8,3);let c=c0.map(q=>q*(.55+g*.6+r*.14+o*.12)*(.8+f*.35)*(1-gap*.85));return[...c,.6+g*.18-gap*.5]};
  const cloth=(c0,stain)=>(u,v)=>{const w=(Math.sin(u*TAU*64)*.5+Math.sin(v*TAU*64)*.5)*.022,a=fbm(u,v,4,5),b=fbm(u,v,8,3);let c=c0.map(q=>q*(.5+b*.7+w));c=m3(c,stain,st(.52,.72,a)*.6);return[...c,.5+w+b*.3]};
  const brick=(u,v)=>{const y=v*16,iy=Math.floor(y),x=u*8+(iy&1)*.5,ix=Math.floor(x),fx=x-ix,fy=y-iy,m=1-st(.03,.09,Math.min(fx*2,(1-fx)*2,fy,1-fy)),t=P[((ix%8)+8)%8*17+iy*5&255]/255,f=fbm(u,v,32,3),a=fbm(u,v,4,4);let c=m3([120+t*40,56+t*22,40+t*12],[120,112,98],m).map(q=>q*(.55+f*.55)*(.65+a*.5));return[...c,.7-m*.4+f*.12]};
  const ground=(A,B)=>(u,v)=>{const a=fbm(u,v,4,5),b=fbm(u,v,32,4),c=m3(A,B,st(.4,.62,a)).map(q=>q*(.5+b*.8));return[...c,b*.8+a*.3]};
  const skin=(A,B)=>(u,v)=>{const a=fbm(u,v,8,5),b=fbm(u,v,48,3),k=1-st(0,.05,Math.abs(fbm(u,v,6,4)-.5));return[...m3(A,B,st(.35,.7,a)*.7+k*.35).map(q=>q*(.75+b*.35)),.5+b*.35-k*.2]};
  const metal=(c0,rust)=>(u,v)=>{const a=fbm(u,v,8,5),b=fbm(u,v,64,2),r=st(.73-rust*.12,.8-rust*.12,a);return[...m3(c0.map(q=>q*(.82+b*.25)),[96+b*40,48+b*20,24],r),.5-r*.15+b*.05]};
  const terrazzo=(u,v)=>{const b=fbm(u,v,64,2),a=fbm(u,v,4,5),t=n2(u*96,v*96,96),x=u*2,y=v*2,e=Math.min(x%1,y%1,1-x%1,1-y%1),g=1-st(.004,.012,e);let c=t>.78?[70,66,60]:t<.2?[176,170,156]:[134,132,120];c=c.map(q=>q*(.7+b*.3));c=m3(c,[40,38,28],st(.45,.75,a)*.55).map(q=>q*(1-g*.6));return[...c,.5-g*.3]};
  // ---- the other places. A fifth number says how rough the spot is (0 = wet and shining), for surfaces where colour alone does not tell.
  const soot=(c,u,v,f,k)=>m3(c,[14,11,9],st(.5,.82,fbm(u+.13,v+.4,f,5))*k);
  // sandstone blocks of a ruined fort: worn corners, streaks of rain, soot from torches
  const balua=(u,v)=>{const y=v*4,iy=Math.floor(y),x=u*2+(iy&1)*.5,ix=Math.floor(x),fx=x-ix,fy=y-iy,a=fbm(u,v,4,4),b=fbm(u,v,48,3),lay=fbm(u*.5+.1,v+.2,12,3),e=Math.min(fx*2,(1-fx)*2,fy,1-fy),j=1-st(.008,.026,e),bev=1-st(.02,.09,e),t=P[(((ix%2)+2)%2)*29+iy*7&255]/255,dr=fbm(u,v*.16+.3,12,3);let c=[128+t*22,102+t*16,78+t*10].map(q=>q*(.74+a*.2+lay*.12+b*.1));c=m3(c,[86,72,58],st(.55,.85,dr)*.28);c=c.map(q=>q*(1-j*.5)*(1-bev*.1));return[...c,.66+b*.05+lay*.05-j*.3-bev*.08,cl(.8-lay*.12)]};
  // the same stone in one piece, for pillars and broken lumps
  const ret=(u,v)=>{const b=fbm(u,v,48,3),a=fbm(u,v,4,4),lay=fbm(u*.4,v+.2,10,3);let c=[136,110,86].map(q=>q*(.74+a*.2+lay*.14+b*.1));return[...c,.6+b*.06+lay*.05,cl(.78-lay*.1)]};
  // the same stone carved: a net of eight-petalled flowers in raised bands
  const nakkashi=(u,v)=>{const n=4,x=u*n,y=v*n,fx=x-Math.floor(x)-.5,fy=y-Math.floor(y)-.5,r=Math.hypot(fx,fy)*2,a=Math.atan2(fy,fx),pt=.62+.24*Math.cos(a*8),fl=1-st(-.05,.05,r-pt),in_=1-st(-.03,.04,r-.24),vein=Math.abs(Math.cos(a*4))*fl,dm=Math.abs(Math.abs(fx)+Math.abs(fy)-.5),band=1-st(.035,.06,dm),b=fbm(u,v,24,4),g=fbm(u,v,4,5),brk=0;let h=.3+fl*.3-(1-in_)*fl*.1*vein+in_*.12+band*.34;h=mix(h,.22+b*.2,brk);let c=[134,106,80].map(q=>q*(.4+h*.62+b*.12));c=soot(c,u,v,4,.22);return[...c,h*1.25+b*.1,cl(.86-band*.1)]};
  // marble floor with black and ochre stars let into it; slabs are missing and the holes are full of dirt
  const sangmarmar=(u,v)=>{const n=2,x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix-.5,fy=y-iy-.5,r=Math.hypot(fx,fy)*2,a=Math.atan2(fy,fx),sq=Math.max(Math.abs(fx),Math.abs(fy))*2,di=(Math.abs(fx)+Math.abs(fy))*1.414,star=Math.min(sq,di),b=fbm(u,v,32,3),g=fbm(u,v,4,5),vn=1-st(0,.045,Math.abs(fbm(u,v,8,5)-.5));let c=[206,200,186].map(q=>q*(.78+b*.26)*(1-vn*.22));if(star<.6&&star>.5)c=[44,38,36];else if(star<.24)c=[150,92,40].map(q=>q*(.7+b*.5));else if(star<.3)c=[52,30,26];const e=Math.min(.5-Math.abs(fx),.5-Math.abs(fy)),j=1-st(.006,.016,e),k=crack(u+.2,v+.1,4)*.35,m=st(.74,.765,g+(P[ix*7+iy*3&255]/255-.5)*.1+b*.04);c=m3(c,[60,46,32].map(q=>q*(.5+b)),m);c=m3(c,[92,80,66],st(.5,.8,fbm(u+.5,v,8,4))*.34).map(q=>q*(1-j*.7)*(1-k*.6));return[...c,.62-m*.4+b*.05-j*.25-k*.25,cl(m*.95+st(.5,.8,fbm(u+.5,v,8,4))*.3+.16)]};
  // wet river steps: slabs with silt in the joints and standing water in the worn hollows
  const ghatst=(u,v)=>{const y=v*4,iy=Math.floor(y),x=u*3+(iy&1)*.5,ix=Math.floor(x),fx=x-ix,fy=y-iy,e=Math.min(fx*1.3,(1-fx)*1.3,fy,1-fy),b=fbm(u,v,24,4),a=fbm(u,v,4,5),j=1-st(.018,.06,e+(b-.5)*.03),t=P[(((ix%3)+3)%3)*17+iy*5&255]/255,w=st(.5,.66,a),ms=st(.6,.8,fbm(u+.4,v+.2,8,5));let c=[106+t*22,98+t*18,86+t*12].map(q=>q*(.5+b*.62));c=m3(c,[42,56,28],ms*.6);c=m3(c,c.map(q=>q*.6),w).map(q=>q*(1-j*.6));return[...c,mix(.55+b*.12,.5,w)-j*.3,mix(.74+b*.2,.12,w)]};
  // black granite of a buried shrine: huge blocks, moss, water running down
  const kaishila=(u,v)=>{const y=v*3,iy=Math.floor(y),x=u*2+(iy&1)*.5,ix=Math.floor(x),fx=x-ix,fy=y-iy,b=fbm(u,v,48,3),a=fbm(u,v,4,5),e=Math.min(fx*1.5,(1-fx)*1.5,fy,1-fy)+(b-.5)*.015,j=1-st(.01,.04,e),sp=n2(u*128,v*128,128)>.8?1:0,dr=fbm(u,v*.09,20,4),w=st(.52,.68,dr),ms=st(.5,.66,fbm(u+.3,v*.6+.1,8,5)+j*.12)*(.4+.6*(1-v%1));let c=[54,56,58].map(q=>q*(.7+b*.5+sp*.08));c=m3(c,[44,66,26].map(q=>q*(.6+b*.7)),ms*.85);c=c.map(q=>q*(1-w*.45)*(1-j*.7));return[...c,.58+b*.16+ms*.12-j*.4-crack(u,v,4)*.06,mix(.66+ms*.3,.3,w*(1-ms*.6))]};
  // the same, cut with signs: circles in circles, points, and three lines
  const yantra=(u,v)=>{const x=u*2-Math.floor(u*2)-.5,y=v*2-Math.floor(v*2)-.5,r=Math.hypot(x,y),a=Math.atan2(y,x),L=(d,w)=>1-st(w*.5,w,Math.abs(d)),tri=q=>{let m=-9;for(let i=0;i<3;i++){const t=q+i*TAU/3;m=Math.max(m,x*Math.cos(t)+y*Math.sin(t))}return m},s=Math.max(L(r-.44,.02),L(r-.4,.012),L(tri(Math.PI/2)-.19,.016)*(r<.4?1:0),L(r-.25-.1*Math.abs(Math.cos(a*4)),.014),L(r-.09,.014),r<.03?1:0,(r>.41&&r<.43&&Math.cos(a*24)>.6)?1:0),q=kaishila(u,v),k=1-s;return[q[0]*(.4+.6*k)+s*16,q[1]*(.4+.6*k),q[2]*(.4+.6*k),q[3]-s*.42,q[4]]};
  // hospital: small mosaic floor, half the stones gone, damp; glossy green oil paint coming off in plates
  const mosaic=(u,v)=>{const n=32,x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,e=Math.min(fx,1-fx,fy,1-fy),j=1-st(.05,.13,e),t=P[ix*13+iy*41&255]/255,g=fbm(u,v,4,5),b=fbm(u,v,24,3),pat=((ix%8===0||iy%8===0)?1:(Math.abs(ix%8-4)+Math.abs(iy%8-4)===2?2:0)),m=st(.64,.66,g+(P[ix*5+iy*3&255]/255-.5)*.09),w=st(.5,.6,fbm(u+.6,v+.1,4,4));let c=(pat===1?[70,92,80]:pat===2?[118,88,44]:[178,176,156]).map(q=>q*(.62+t*.26+b*.2));c=m3(c,[40,34,26],st(.42,.7,g)*.6);c=m3(c,[64,56,46].map(q=>q*(.5+b)),m).map(q=>q*(1-j*.55)*(1-w*.3));return[...c,.6-m*.35-j*.22+t*.04,mix(cl(.34+m*.6+st(.42,.7,g)*.4),.03,w*.85)]};
  const oilgreen=(u,v)=>{const a=fbm(u,v,4,5),b=fbm(u+.37,v+.11,8,4),f=fbm(u,v,48,3),n=a+b*.3-.15+f*.04,p=st(.6,.612,n),lip=st(.575,.6,n)*(1-p),dr=fbm(u,v*.1+.2,18,3),r=st(.6,.8,dr);let c=[62,96,78].map(q=>q*(.68+b*.34+f*.12));c=m3(c,[30,40,30],r*.6);c=m3(c,c.map(q=>q*1.35+10),lip);c=m3(c,[150,142,120].map(q=>q*(.45+f*.55)),p);c=m3(c,[78,42,22],st(.7,.86,dr)*(1-p)*.7);return[...c,.6+lip*.16-p*.34+f*.05,cl(p*.95+.2+r*.25)]};
  // hospital tile: flat glaze, soft bevel, thin even grout, a little yellow near the joints, one chipped corner now and then
  const safed=(u,v)=>{const n=10,x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,e=Math.min(fx,fy,1-fx,1-fy),g=1-st(.02,.034,e),bv=1-st(.034,.085,e),a=fbm(u,v,4,5),f=fbm(u,v,40,3),t=P[ix*13+iy*7&255]/255,cr=Math.hypot(Math.min(fx,1-fx),Math.min(fy,1-fy)),ch=t>.9?1-st(.1,.14,cr+f*.05):0;let c=[196,202,192].map(q=>q*(.9+t*.07+f*.06));c=m3(c,[168,160,126],bv*.3+st(.52,.8,a)*.24);c=m3(c,[128,120,100],ch);c=m3(c,[92,92,80],g);return[...c,.6-g*.16-ch*.12-bv*.03,cl(.2+g*.6+ch*.5+st(.5,.8,a)*.2)]};
  // the government mortuary: cold cyan-grey tiles with rust running down them, and steel doors that have been wiped too often
  const aspt=(u,v)=>{const r=safed(u,v),a=fbm(u+.3,v*.14+.1,14,4),b=fbm(u,v,4,5),z=st(.62,.8,a)*st(.4,.6,b);let c=[r[0]*.7,r[1]*.86,r[2]*.93];c=m3(c,[96,70,46],z*.55);c=m3(c,[60,82,80],st(.55,.8,b)*.3);return[c[0],c[1],c[2],r[3],cl(r[4]+z*.35)]};
  const jung=(u,v)=>{const a=fbm(u,v,5,5),b=fbm(u,v,48,3),d=fbm(u+.2,v*.12,16,4),r=cl(st(.5,.62,a+(b-.5)*.12)+st(.62,.78,d)*.7),e=1-st(0,.04,Math.abs(a-.5));let c=[112,128,130].map(q=>q*(.72+b*.4));c=m3(c,[74,88,88],e*.5);c=m3(c,[118+b*40,58+b*22,26].map(q=>q*(.6+b*.5)),r*.9);return[...c,.55-r*.16+b*(.05+r*.14),cl(.34+r*.55+b*.1)]};
  // brushed stainless steel: long hair-thin scratches one way, a few water marks
  const istil=(u,v)=>{const s=n2(u*3,v*180,180)*.6+n2(u*7+3,v*90,90)*.4,a=fbm(u,v,4,5),b=fbm(u+.3,v+.6,12,4),w=1-st(0,.03,Math.abs(a-.56)),x=st(.68,.8,b);let c=[176,182,184].map(q=>q*(.8+s*.26));c=m3(c,[120,118,106],w*.3+x*.28);return[...c,.5+s*.05,cl(.42+(s-.5)*.25+w*.18+x*.16)]};
  // the inside of an old well: soaked bricks, thick moss that starts in the joints and hangs downwards
  const kaai=(u,v)=>{const y=v*14,iy=Math.floor(y),x=u*7+(iy&1)*.5,ix=Math.floor(x),fx=x-ix,fy=y-iy,b=fbm(u,v,48,3),a=fbm(u,v,4,5),e=Math.min(fx*2,(1-fx)*2,fy,1-fy)+(b-.5)*.08,j=1-st(.03,.12,e),t=P[(((ix%7)+7)%7)*17+iy*5&255]/255,ms=cl(st(.44,.62,fbm(u+.3,v*.7+.1,8,5)+j*.16)),dr=st(.52,.7,fbm(u,v*.08,18,4));let c=[92+t*34,58+t*18,44+t*10].map(q=>q*(.55+b*.5)*(.7+a*.4));c=c.map(q=>q*(1-j*.62)*(1-dr*.35));c=m3(c,[52,78,28].map(q=>q*(.45+b*.95)),ms*.9);return[...c,.6-j*.42+t*.1+b*.12+ms*.2,mix(.72+ms*.25,.24,dr*(1-ms*.7))]};
  const seelan=(u,v)=>{const a=fbm(u,v,4,6),b=fbm(u+.2,v+.7,8,4),f=fbm(u,v,48,3),w=st(.46,.62,a),ed=1-st(0,.05,Math.abs(a-.54)),md=st(.6,.72,b+f*.06)*w;let c=[182,176,146].map(q=>q*(.66+f*.22+b*.2));c=m3(c,[124,112,80],w*.34);c=m3(c,[96,74,44],ed*.26);c=m3(c,[34,40,32],md*.4);const k=crack(u+.1,v,4)*.12;return[...c.map(q=>q*(1-k*.35)),.55+f*.06-k*.08+md*.06,cl(.9-w*.35)]};
  // ash and cinders
  const raakh=(u,v)=>{const a=fbm(u,v,4,5),b=fbm(u,v,32,4),k=st(.6,.7,n2(u*40,v*40,40)*.6+b*.4);let c=m3([92,88,84],[34,30,28],st(.4,.62,a)).map(q=>q*(.55+b*.7));c=m3(c,[18,15,14],k*.8);return[...c,b*.7+a*.3+k*.2,cl(.75+b*.25)]};
  const makhmal=(u,v)=>{const a=fbm(u,v,4,5),b=fbm(u,v,48,2),f=Math.sin(u*TAU*8+a*5)*.5+.5;let c=[104,16,20].map(q=>q*(.35+f*.5+b*.35));c=m3(c,[34,20,14],st(.5,.75,a)*.6);return[...c,.4+f*.35+b*.1,.8]};
  const S=192,B=384;
  const defs={
    wallGreen:[B,plaster([92,128,108],[142,120,98],1)],wallRed:[B,plaster([112,42,34],[120,102,86],.5)],wallCream:[B,plaster([176,160,122],[134,98,76],.9)],wallBlue:[B,plaster([92,118,134],[138,122,104],1.1)],wallSoot:[B,plaster([92,82,70],[60,48,40],.8)],
    ceil:[S,plaster([120,112,96],[92,80,66],.7)],facade:[B,plaster([168,142,104],[128,74,54],.75)],aspt:[B,aspt,1.4],asplas:[B,plaster([134,160,164],[124,88,66],.95)],jung:[B,jung,2.4],
    tiles:[B,tiles([172,158,128],[74,34,28],4,.75)],stone:[B,tiles([116,108,94],[104,96,86],3,.8)],white:[B,safed,1.4],
    wood:[B,wood([104,64,38],6),3],darkwood:[B,wood([66,36,22],5),3],plank:[B,wood([98,74,52],7),3],
    cloth:[S,cloth([176,170,150],[92,70,44])],quilt:[S,cloth([120,44,40],[50,24,20])],sheet:[S,cloth([196,204,196],[126,110,84])],
    hosTop:[B,plaster([190,188,164],[146,138,122],.7)],hosLow:[B,plaster([70,112,96],[140,132,116],.7)],terrazzo:[B,terrazzo],concrete:[B,plaster([140,140,132],[104,100,92],.6)],
    balua:[B,balua,3],ret:[B,ret,3],nakkashi:[B,nakkashi,4],sangmarmar:[B,sangmarmar,2],ghatst:[B,ghatst,2.6],kaishila:[B,kaishila,3],yantra:[B,yantra,3.4],mosaic:[B,mosaic,2.2],oilgreen:[B,oilgreen,2.6],seelan:[B,seelan,2],istil:[B,istil,.5],kaai:[B,kaai,3],raakh:[S,raakh,3],makhmal:[S,makhmal,2],
    brick:[B,brick,3],mud:[B,ground([66,48,32],[46,48,24]),3],grass:[B,ground([40,48,22],[58,46,30]),3],road:[B,ground([58,58,56],[74,70,64]),2],
    pale:[S,skin([196,196,176],[118,122,118])],burnt:[S,skin([44,28,24],[16,10,9]),4],steel:[S,metal([150,156,156],.5),1],green:[S,metal([74,104,92],.8),1.5],brass:[S,metal([176,130,58],.3),1],iron:[S,metal([46,46,46],1),2]
  };
  // the picture itself, as plain numbers: colour, and bumps + roughness. No page needed, so a worker can paint it too.
  function pixels(S,fn,bump=2,alpha=false){
    const D=new Uint8ClampedArray(S*S*4),H=new Float32Array(S*S),Q=alpha?null:new Float32Array(S*S).fill(-1),hd=S>500;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,u=x/S,v=y/S,r=fn(u,v);let k=1,h=0;if(hd){const e=n2(u*256,v*256,256)*.55+n2(u*128+9,v*128+5,128)*.45-.5;k=1+e*.13;h=e*.007}D[i*4]=r[0]*k;D[i*4+1]=r[1]*k;D[i*4+2]=r[2]*k;D[i*4+3]=alpha?cl(r[4]*255,0,255):255;H[i]=r[3]+h;if(Q&&r.length>4)Q[i]=r[4]}
    if(!bump)return[D,null];const q=new Uint8ClampedArray(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const L=H[y*S+(x+S-1)%S],R=H[y*S+(x+1)%S],U=H[((y+S-1)%S)*S+x],E=H[((y+1)%S)*S+x],nx=(L-R)*bump*S/64,ny=(E-U)*bump*S/64,l=1/Math.hypot(nx,ny,1),i=(y*S+x)*4;q[i]=(nx*l*.5+.5)*255;q[i+1]=(ny*l*.5+.5)*255;q[i+2]=(Q&&Q[y*S+x]>=0?Q[y*S+x]:rough(D,i,H[y*S+x],x/S,y/S))*255;q[i+3]=255}return[D,q]}
  return{fbm,n2,defs,pixels};
}
// how sharp a floor stays far away: the most this device can do (weak phones get 4)
const ANI={n:8};
const Tex=(()=>{
  const{fbm,n2,defs,pixels}=TexCore(),cache={};
  const canv=(S,px)=>{const c=document.createElement('canvas');c.width=c.height=S;c.getContext('2d').putImageData(new ImageData(px,S,S),0,0);return c},wrap=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI.n;return t};
  function make(S,fn,bump=2){const[a,b]=pixels(S,fn,bump),map=wrap(new THREE.CanvasTexture(canv(S,a)));map.encoding=THREE.sRGBEncoding;return{map,nm:b&&wrap(new THREE.CanvasTexture(canv(S,b))),S}}
  // Sharp pictures for strong devices: painted again at a much larger size by a worker while you play, then swapped in one at a time.
  let wk=null,want=0,busy=0;
  function hd(size){if(size<=want||!window.Worker)return;want=size;try{if(!wk){wk=new Worker(URL.createObjectURL(new Blob(['const C=('+TexCore+')();onmessage=e=>{const[k,S]=e.data,d=C.defs[k],r=C.pixels(S,d[1],d[2]===undefined?2:d[2]);postMessage([k,S,r[0],r[1]],[r[0].buffer,r[1].buffer])}'],{type:'text/javascript'})));
      wk.onmessage=e=>{const[k,S,a,b]=e.data,t=cache[k];busy=0;t.S=S;t.map.image=canv(S,a);t.map.needsUpdate=true;setTimeout(()=>{t.nm.image=canv(S,b);t.nm.needsUpdate=true;setTimeout(next,250)},120)};wk.onerror=()=>{wk=null}}next()}catch{wk=null}}
  function next(){if(!wk||busy)return;const k=Object.keys(cache).find(k=>cache[k].nm&&cache[k].S<want*defs[k][0]/384);if(k){busy=1;wk.postMessage([k,Math.round(want*defs[k][0]/384)])}}
  // one small picture of pores, grain and scratches, laid 8 times finer over every surface
  let dt=null;const detail=()=>{if(!dt){const f=(u,v)=>{const a=fbm(u,v,16,4),s=1-Math.min(1,Math.abs(n2(u*3,v*40,40)-.5)*26),p=n2(u*48,v*48,48);const h=a*.7+(p>.74?-.3*(p-.74)*4:0)-s*.05,l=118+a*60-(p>.74?50:0);return[l,l,l,h]},[a,b]=pixels(256,f,1.1);for(let i=0;i<b.length;i+=4)b[i+2]=a[i];dt=wrap(new THREE.CanvasTexture(canv(256,b)))}return dt};
  const get=k=>cache[k]||(cache[k]=make(defs[k][0],defs[k][1],defs[k][2]??2));
  // hair, leaves, cobweb: painted cut-outs
  function cut(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
  const cuts={};const cutGet=(k,w,h,f)=>cuts[k]||(cuts[k]=cut(w,h,f));
  return{hd,get left(){return Object.keys(cache).filter(k=>cache[k].nm&&cache[k].S<want*defs[k][0]/384).length},detail,get,cut,cutGet,defs,fbm,has:k=>!!cache[k]};
})();
