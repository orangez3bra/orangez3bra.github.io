/* Ship Trader scene art. Every scene is drawn on a 192 x 192 grid. Shared by the storyboard and the game. */
let c=null;                       // current canvas context
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)), ease=k=>{k=clamp(k);return k*k*(3-2*k)}, lerp=(a,b,k)=>a+(b-a)*k;
const h2=v=>Math.round(v*2)/2, rn=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(h2(x),h2(y),h2(w),h2(h))};
function P(pts,f){                // hard-edged polygon
  let a=1e9,b=-1e9;for(const p of pts){a=min(a,p[1]);b=max(b,p[1])}
  c.fillStyle=f;
  for(let y=Math.floor(a);y<b;y++){const m=y+.5,xs=[];
    for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if((p[1]<=m)!==(q[1]<=m))xs.push(p[0]+(m-p[1])/(q[1]-p[1])*(q[0]-p[0]))}
    xs.sort((u,v)=>u-v);for(let i=0;i+1<xs.length;i+=2){const x=Math.round(xs[i]);c.fillRect(x,y,Math.round(xs[i+1])-x,1)}}
}
function E(x,y,rx,ry,f){c.fillStyle=f;for(let j=-Math.floor(ry);j<=ry;j++){const w=Math.round(rx*Math.sqrt(max(0,1-(j/(ry+.4))**2)));if(w>0)c.fillRect(h2(x-w),h2(y+j),w*2,1)}}
function L(x1,y1,x2,y2,f,w=1){const n=max(1,Math.ceil(max(abs(x2-x1),abs(y2-y1))));c.fillStyle=f;for(let i=0;i<=n;i++)c.fillRect(Math.round(lerp(x1,x2,i/n)),Math.round(lerp(y1,y2,i/n)),w,w)}
const at=(x,y,s,fn,fl)=>{c.save();c.translate(h2(x),h2(y));c.scale(fl?-s:s,s);fn();c.restore()};
const mix=(a,b,k)=>{const f=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=f(a),B=f(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
function sky(a,b,to=110){const n=14,h=to/n;for(let i=0;i<n;i++){const f=mix(a,b,i/(n-1));R(0,i*h,192,h+1,f);if(i){c.fillStyle=f;for(let x=0;x<192;x+=4)c.fillRect(x+(i%2)*2,Math.round(i*h)-2,2,2)}}}
function cloud(x,y,s=1,f='#ffffff',g='#dbe8ee'){at(x,y,s,()=>{E(0,0,16,5,g);E(-7,-3,8,5,f);E(4,-6,10,7,f);E(13,-1,8,4,f);R(-14,0,34,2,f)})}
function sea(y,t,a='#2f86b0',b='#154a70',g='#8fd0e6'){const n=8,h=(192-y)/n;for(let i=0;i<n;i++)R(0,y+i*h,192,h+1,mix(a,b,i/(n-1)));
  for(let i=0;i<34;i++){const d=rn(i),yy=y+3+d*(186-y),w=3+d*9,x=((rn(i+50)*230+t*(4+d*9))%230)-20;R(x,yy,w,1,g);if(i%3==0)R(x+2,yy+1,w-3,1,mix(a,g,.5))}}
const sun=(x,y,r,f='#fff3b8')=>{E(x,y,r+4,r+4,mix(f,'#ffffff',.1)+'55');E(x,y,r,r,f)};
function txt(s,x,y,z,f,sh){c.font=`600 ${z}px "Pixelify Sans",monospace`;c.textAlign='center';if(sh){c.fillStyle=sh;c.fillText(s,x+1,y+1)}c.fillStyle=f;c.fillText(s,x,y)}

/* ---------- characters, ships, props ---------- */
function ship(x,y,s=1,o={}){const h=o.hull||'#7a4a26',d=mix(h,'#1a0d05',.45),l=mix(h,'#ffd9a0',.35),w=o.sail||'#f8efd8',v=mix(w,'#5b6b86',.28);
  at(x,y,s,()=>{
    for(const[mx,mh]of[[-13,44],[3,52],[16,38]]){if(o.broken&&mx==3){L(mx,-12,mx+1,-26,d,2);L(mx+2,-26,mx+18,-20,d,2);continue}
      R(mx,-mh,2,mh-8,d);const k=mh/50;
      if(!o.furl){for(const[ty,th,tw]of[[-mh+4,12*k,8*k],[-mh+18*k,16*k,11*k]]){P([[mx-tw+2,ty],[mx+tw,ty],[mx+tw+3,ty+th*.6],[mx+tw,ty+th],[mx-tw+1,ty+th],[mx-tw+4,ty+th*.5]],w);P([[mx-tw+2,ty],[mx-tw+5,ty],[mx-tw+7,ty+th*.5],[mx-tw+4,ty+th],[mx-tw+1,ty+th],[mx-tw+4,ty+th*.5]],v);R(mx-tw,ty-1,tw*2+1,1,d)}}
      else for(const ty of[-mh+6,-mh+20])R(mx-8,ty,17,3,w)}
    if(o.mark){E(4,-27,3,3,o.mark);R(2,-24,5,2,o.mark)}
    R(3,-56,1,5,d);P([[4,-56],[13,-54],[4,-51]],o.flag||'#d94f3a');
    L(20,-14,34,-20,d);
    P([[-28,-20],[-20,-19],[-18,-11],[14,-11],[20,-16],[28,-16],[21,3],[-22,3]],h);P([[-25,-5],[24,-5],[21,3],[-22,3]],d);
    R(-27,-20,8,2,l);R(-18,-11,33,1,l);P([[19,-16],[28,-16],[27,-14],[19,-14]],l);
    for(let i=0;i<5;i++)R(-15+i*7,-8,3,2,'#1c120b');R(-25,-15,2,3,'#ffd66b');
    if(o.dmg){R(-10,-6,6,5,'#120a06');R(6,-9,5,4,'#120a06')}
  },o.flip);
  if(!o.nofoam){for(let i=0;i<5;i++)R(x-22*s+i*10*s,y+2*s+(i%2),7*s,1,'#d8f1f7')}}
function man(x,y,s=1,o={}){const k=o.coat||'#2d5d8a',t=o.t||0,w=o.walk?sin(t*8)*2:0;at(x,y,s,()=>{
    R(-3,-5+(w>0?-1:0),2,5,'#33251c');R(1,-5+(w<0?-1:0),2,5,'#33251c');R(-4,-13,8,9,k);R(-4,-13,2,9,mix(k,'#000000',.25));
    R(-3,-19,6,6,o.skin||'#d9a066');R(o.back?-3:1,-17,o.back?6:1,1,o.back?'#4a2f1b':'#20140c');
    if(o.hat!==0){R(-5,-20,10,2,o.hat||'#3a2718');R(-3,-23,6,3,o.hat||'#3a2718')}
    if(o.up){R(-7,-20,2,8,k);R(5,-20,2,8,k)}else if(o.reach){R(3,-12,7,2,k);R(9,-12,2,2,o.skin||'#d9a066')}else{R(-6,-12,2,6,k);R(4,-12,2,6,k)}
  },o.flip)}
function palm(x,y,s=1,t=0){at(x,y,s,()=>{const b=sin(t)*1.5;for(let i=0;i<9;i++)R(i*.5-1,-i*4-4,3,5,i%2?'#8a5d33':'#a5733f');for(const[a,l]of[[-1,17],[-.6,16],[.6,16],[1,17],[-.2,12],[.25,12]]){for(let i=0;i<l;i+=2){const px=4+a*i*1.05+b*i/l,py=-39-6*sin(i/l*2.6)+i*i/l*.65*abs(a)-(1-abs(a))*7;R(px,py,3,3,i%4?'#2f8f4e':'#49b063');R(px,py+3,1,2,'#1f6b3b')}}})}
function tree(x,y,s=1,f='#2f7d46'){at(x,y,s,()=>{R(-2,-14,4,14,'#6b4427');E(0,-24,12,11,mix(f,'#0a2015',.3));E(-2,-27,10,9,f);E(-5,-30,5,4,mix(f,'#ffffaa',.25))})}
function flame(x,y,s,t){at(x,y,s,()=>{const k=sin(t*11+x)*2,j=cos(t*9+x)*2;P([[-7,0],[-6,-9],[-3+k,-17],[0,-10],[3+j,-24],[7,-9],[7,0]],'#e5432a');P([[-4,0],[-3,-7],[0+j,-14],[4,-6],[4,0]],'#ff9f2e');P([[-2,0],[0+k*.5,-7],[2,0]],'#ffe680')})}
function smoke(x,y,t,n=6,f='#5b5f66'){for(let i=0;i<n;i++){const k=((t*.25+i/n)%1);E(x+sin(i*2+t)*6*k+k*10,y-k*60,3+k*11,3+k*9,f+Math.round((1-k)*200).toString(16).padStart(2,'0'))}}
function whale(x,y,s,t,o={}){at(x,y,s,()=>{const b='#33506b',d='#22384f',l='#a9c4d2';
    if(o.tail){P([[-4,20],[-3,2],[-18,-10],[-14,-14],[-2,-6],[0,-4],[2,-6],[14,-14],[18,-10],[3,2],[4,20]],b);P([[0,-4],[2,-6],[14,-14],[18,-10],[3,2],[1,20]],d);return}
    P([[-34,10],[-38,-8],[-30,-22],[-12,-27],[10,-22],[26,-8],[40,2],[50,-8],[54,-6],[48,8],[36,10]],b);P([[-34,10],[-38,-4],[-22,2],[4,4],[20,10]],l);for(let i=0;i<4;i++)L(-33+i*3,0+i*2,-6+i*4,6+i,'#7d9cae');
    R(-24,-9,3,3,'#fff');R(-24,-8,2,2,'#0d1720');P([[-6,2],[6,2],[-2,14]],d);P([[-20,-24],[-8,-26],[2,-24],[-10,-21]],mix(b,'#ffffff',.15));
    if(o.spout!==0){const k=sin(t*3)*.5+.5;for(let i=0;i<9;i++){const a=(i-4)*.17;R(-12+a*(14+k*8)*1.6,-30-(13+k*9)*(1-a*a),2,4,'#e2f6ff')}R(-13,-36,3,9,'#e2f6ff')}},o.flip)}
function elephant(x,y,s,t,o={}){const g=o.f||'#8b8c96',d=mix(g,'#22232c',.35),l=mix(g,'#ffffff',.22),r=o.run?sin(t*12)*4:0;at(x,y,s,()=>{
    for(const[a,k]of[[-20,r],[-10,-r],[10,r],[19,-r]]){R(a+k*.5,-14,9,14,a==-10||a==10?d:g);R(a+k*.5,-2,9,2,'#d8cbb0')}
    E(2,-26,27,17,g);E(4,-33,20,8,l);E(2,-15,22,5,d);L(29,-30,34,-16,d,2);
    E(-24,-34,13,13,g);E(-26,-40,8,5,l);P([[-34,-32],[-28,-26],[-31,-10+r],[-38,-5+r],[-40,-8+r],[-36,-14]],g);L(-33,-26,-34,-12+r,d);
    P([[-31,-24],[-27,-22],[-36,-14],[-41,-17]],'#fff6de');P([[-20,-46],[-6,-42],[-5,-26],[-13,-20],[-20,-28]],d);P([[-18,-43],[-8,-40],[-8,-28],[-13,-24],[-18,-30]],mix(g,'#d98a80',.25));
    R(-31,-37,4,4,o.mad?'#fff':'#20222a');if(o.mad){R(-31,-36,2,2,'#c81e1e');L(-34,-42,-26,-38,'#20222a',2)}},o.flip)}
function turtle(x,y,s,t,o={}){at(x,y,s,()=>{const k=sin(t*5)*2,b=o.f||'#6fae5c',d='#3c6b3a';P([[-8,-2],[-15,-7+k],[-17,-4+k],[-9,2]],b);P([[6,1],[12,6-k],[9,8-k],[3,3]],b);P([[-7,2],[-12,8-k],[-8,8-k],[-3,3]],b);E(-14+1,-1,0,0,b);E(0,0,11,7,d);E(0,-1,9,5,'#5b8a3f');for(const[a,e]of[[-4,-2],[2,-3],[5,1],[-2,2]])R(a,e,3,2,'#a5b85a');E(14,-2,4,3,b);R(15,-4,2,2,'#10200f')},o.flip)}
/* goods, each about 20 x 20, origin bottom centre */
function good(g,x,y,s=1){at(x,y,s,()=>{const crate=(a,b)=>{R(-9,-14,18,14,a);R(-9,-14,18,2,b);R(-9,-2,18,2,mix(a,'#000000',.3));L(-8,-12,7,-3,b)};
  if(g=='Tea'){crate('#8a5a30','#c08a50');R(-5,-10,10,6,'#f2e3bd');E(0,-7,3,2,'#3f8a4a')}
  else if(g=='Whale oil'){E(0,-8,8,9,'#8a5a30');R(-8,-12,16,2,'#4a4f58');R(-8,-6,16,2,'#4a4f58');R(-2,-10,4,4,'#ffd34d')}
  else if(g=='Rum'){R(-5,-12,10,12,'#7b3f1d');R(-2,-19,4,7,'#7b3f1d');R(-2,-20,4,2,'#d8b27a');R(-5,-8,10,5,'#f2e3bd');R(-4,-12,2,3,'#c98350')}
  else if(g=='Sugar'){P([[-8,0],[-3,-18],[3,-18],[8,0]],'#ffffff');P([[1,-18],[3,-18],[8,0],[3,0]],'#cfdbe6');R(-8,-3,16,3,'#4878a8')}
  else if(g=='Tobacco'){P([[0,0],[-9,-8],[-6,-17],[0,-20],[7,-16],[9,-7]],'#a8763a');L(0,-1,0,-18,'#6d4820');L(0,-8,-6,-13,'#6d4820');L(0,-8,6,-13,'#6d4820')}
  else if(g=='Cotton'){E(-5,-6,6,6,'#fff');E(5,-6,6,6,'#eef1f6');E(0,-12,7,6,'#fff');R(-7,-2,14,2,'#7a5a35')}
  else if(g=='Lumber'){for(const[a,b]of[[-6,-4],[6,-4],[0,-12]]){E(a,b,6,4,'#8a5a30');E(a,b,4,3,'#dfb479');R(a-1,b,2,1,'#8a5a30')}}
  else if(g=='Silk'){R(-9,-7,18,6,'#c93b5a');R(-9,-7,3,6,'#ffb8c6');R(-8,-13,16,6,'#3f7fc9');R(-8,-13,3,6,'#b9d9ff');P([[4,-7],[9,-7],[12,0],[5,-1]],'#e25f7b')}
  else if(g=='Spices'){for(const[a,f]of[[-7,'#e0852a'],[1,'#c93a25'],[9,'#e6bf2f']]){P([[a-6,0],[a-5,-8],[a+4,-8],[a+5,0]],'#b98a55');P([[a-5,-8],[a,-14],[a+4,-8]],f)}}
  else if(g=='Turtle shell'){E(0,-8,10,8,'#4d6b2c');E(0,-9,8,6,'#7d9a3a');for(const[a,b]of[[-4,-11],[2,-12],[-6,-7],[0,-7],[4,-8]])R(a,b,3,3,'#4d6b2c')}
  else if(g=='Ivory'){P([[-9,-2],[-2,-1],[6,-7],[9,-18],[4,-9],[-3,-5]],'#fff6de');P([[-9,-2],[-2,-1],[6,-7],[8,-13],[3,-6],[-4,-3]],'#d9caa2')}
  else if(g=='Coral'){for(const[a,b]of[[-7,-13],[0,-19],[7,-12]]){L(0,0,a,b,'#ff6f61',3);E(a+1,b,2,2,'#ffb0a3')}L(-4,-8,-10,-7,'#ff6f61',2);L(4,-7,11,-6,'#ff6f61',2)}
  else if(g=='New ship'){at(0,0,.38,()=>ship(0,0,1,{nofoam:1}))}
  else if(g=='Repairs'){R(-1,-14,3,14,'#8a5a30');R(-7,-18,14,6,'#6d7681');R(-7,-18,14,2,'#aab4c0')}
})}

/* ---------- ports ---------- */
const win=(x,y,w,h,f='#fbe7a8')=>{R(x,y,w,h,f);R(x+w/2-.5,y,1,h,'#33425255')};
function house(x,y,w,h,f,o={}){const d=mix(f,'#1d1420',.3),r=o.roof||'#8c3f2a';R(x,y-h,w,h,f);R(x+w-3,y-h,3,h,d);
  const T=y-h;
  if(o.t=='step'){for(let i=0;i<4;i++)R(x+i*w/9,T-3-i*4,w-i*2*w/9,4.5,f);R(x+w/2-1,T-10,3,4,'#2b2026');R(x+w/2-2,T-20,4,4,f)}
  else if(o.t=='gambrel'){P([[x-2,T],[x+2,T-9],[x+w/2,T-15],[x+w-2,T-9],[x+w+2,T]],r);P([[x+w/2,T-15],[x+w-2,T-9],[x+w+2,T],[x+w-4,T]],mix(r,'#000000',.25))}
  else if(o.t=='flat'){R(x-1,T-3,w+2,3,mix(f,'#ffffff',.5));for(let i=0;i<w;i+=5)R(x+i,T-6,3,3,mix(f,'#ffffff',.35))}
  else if(o.t=='curve'){P([[x-7,T-1],[x-5,T-4],[x+4,T-10],[x+w-4,T-10],[x+w+5,T-4],[x+w+7,T-1],[x+w+2,T+1],[x-2,T+1]],r);R(x+2,T-12,w-4,2,mix(r,'#ffd66b',.5))}
  else if(o.t=='dutch'){P([[x,T],[x+3,T-5],[x+w*.3,T-7],[x+w*.38,T-14],[x+w/2,T-17],[x+w*.62,T-14],[x+w*.7,T-7],[x+w-3,T-5],[x+w,T]],f);E(x+w/2,T-8,2,2,'#5a6b7a')}
  else{P([[x-3,T],[x+w/2,T-(o.rh||11)],[x+w+3,T]],r);P([[x+w/2,T-(o.rh||11)],[x+w+3,T],[x+w-4,T]],mix(r,'#000000',.22))}
  const cn=max(1,Math.floor((w-3)/8)),rw=Math.floor((h-11)/11);for(let j=0;j<rw;j++)for(let i=0;i<cn;i++)win(x+3+i*((w-6)/cn),T+4+j*11,4,6,o.win||(rn(x+i*3+j*7)>.35?'#fbe7a8':'#4d6476'));
  R(x+w/2-2.5,y-9,5,9,o.door||'#4a2a18');if(o.awn)for(let i=0;i<w-2;i+=4)R(x+1+i,y-13,2+2*(i%8==0),4,i%8?'#ffffff':o.awn)}
const quay=(f='#a98f6b',y=126)=>{R(0,y,192,10,f);R(0,y,192,2,mix(f,'#ffffff',.35));for(let i=0;i<13;i++)R(i*16+4,y+4,9,1,mix(f,'#000000',.25));R(0,y+10,192,4,mix(f,'#000000',.45))};
const hill=(y,h,f,o=0)=>{const p=[[0,140]];for(let x=0;x<=192;x+=8)p.push([x,y-h*(.5+.5*sin(x/31+o)+.2*sin(x/11+o*2))]);p.push([192,140]);P(p,f)};
const PORTBG={
 Boston(){sky('#7fb6d6','#fbe3c0');cloud(40,24);cloud(150,36,.8);hill(116,22,'#d98a4a',1);hill(122,14,'#b8582f',3);
  R(92,44,14,82,'#f6f2e8');R(103,44,3,82,'#cfcabd');R(89,62,20,3,'#d6d0c2');P([[92,44],[99,8],[106,44]],'#eef0ee');R(98,3,2,6,'#c9a227');win(96,50,5,8,'#5d7a96');R(82,96,34,30,'#f6f2e8');P([[80,96],[99,82],[118,96]],'#5d6670');R(96,112,7,14,'#6b2e22');
  house(2,126,26,48,'#a8452f',{t:'gambrel',roof:'#4a4f58'});house(30,126,22,38,'#b9563a',{t:'gambrel',roof:'#59463c'});house(54,126,26,54,'#96392a',{t:'gambrel',roof:'#4a4f58'});house(120,126,24,44,'#b14b34',{t:'gambrel',roof:'#59463c'});house(147,126,20,56,'#9d3f2c',{t:'gambrel',roof:'#4a4f58'});house(169,126,24,36,'#c2603f',{t:'gambrel',roof:'#59463c'});quay('#8d7355');for(const x of[20,60,140])good('Whale oil',x,127,.8)},
 London(){sky('#8b95a5','#d9cdb8');cloud(30,22,1.2,'#b8bfc9','#a2aab6');cloud(130,16,1.4,'#b8bfc9','#a2aab6');
  E(100,62,26,24,'#7f8f9a');E(94,58,14,18,'#a5b4bd');R(74,62,52,8,'#cfccc2');R(78,70,44,56,'#d8d4c8');for(let i=0;i<6;i++)R(80+i*7,72,3,22,'#a9a69c');R(96,30,8,10,'#d8d4c8');P([[95,30],[100,18],[105,30]],'#7f8f9a');R(99.5,12,1,7,'#e2b53a');
  R(140,42,18,84,'#b9ad93');R(154,42,4,84,'#8e846e');P([[138,42],[149,18],[160,42]],'#56616e');E(149,54,6,6,'#f8f3df');R(148.5,50,1,5,'#222');R(149,54,3,1,'#222');
  for(const[x,w,h,f]of[[0,22,50,'#7b5a4c'],[23,18,62,'#8f7f70'],[42,20,46,'#6d5347'],[63,16,56,'#94806c'],[122,17,48,'#7b5a4c'],[160,17,58,'#8f7f70'],[178,16,44,'#6d5347']]){house(x,126,w,h,f,{roof:'#3e444e',rh:14});R(x+3,126-h-16,4,9,'#4c3a34')}quay('#7d7c79');R(0,96,192,8,'#d9cdb833');R(0,110,192,6,'#d9cdb833')},
 Amsterdam(){sky('#8fc3e0','#f5ecd2');cloud(26,20);cloud(112,30,.8);R(0,114,192,14,'#6fa04c');
  P([[142,126],[148,62],[166,62],[172,126]],'#8a5a3a');P([[160,62],[166,62],[172,126],[163,126]],'#643c26');E(157,60,11,8,'#4a5a66');win(153,82,7,9);R(154,112,7,14,'#33231a');
  const g=['#b5502f','#3f5d6b','#d9a441','#7a2f2a','#e8dcc0','#456b4b'];g.forEach((f,i)=>house(1+i*23,126,21,54+[4,14,-4,10,0,12][i],f,{t:i%2?'step':'dutch'}));quay('#93816a');for(const x of[14,38,60,84,108,130]){R(x,118,1,8,'#6b4427');R(x-3,113,7,6,['#e0465a','#ffcf3f','#f08bb0'][x%3])}},
 Lisbon(){sky('#5fb0e6','#fdeec7');sun(30,26,9);hill(100,34,'#cdb27a',2.2);hill(112,26,'#dcc48e',.4);
  for(let r=0;r<3;r++)for(let i=0;i<8;i++){const x=i*24+(r%2)*10-6,h=17+rn(i+r*9)*9;house(x,84+r*21,21,h,['#fffaf0','#f7e3a8','#f4c6b4','#dbeaf2'][(i*3+r)%4],{roof:'#d2603a',rh:7})}
  R(150,70,26,56,'#f3e6c6');R(171,70,5,56,'#cdbb93');for(let i=0;i<4;i++)R(149+i*7.5,64,5,7,'#f3e6c6');R(156,50,14,16,'#f3e6c6');for(let i=0;i<3;i++)R(155+i*6,46,4,5,'#f3e6c6');R(159,54,8,7,'#51627a');win(158,82,5,9,'#51627a');win(166,82,5,9,'#51627a');R(147,98,32,4,'#fffaf0');P([[158,46],[163,34],[168,46]],'#fffaf0');quay('#e0cda2');for(let i=0;i<24;i++)R(i*8,130,4,3,'#3f7fc9')},
 Havana(){sky('#4fbde0','#fff0c4');sun(152,28,10);cloud(60,24,1.1);P([[0,126],[0,84],[26,78],[38,92],[42,126]],'#b7a47c');for(let i=0;i<5;i++)R(i*7,76+i%2,5,7,'#b7a47c');R(12,52,9,28,'#f5e9cb');R(10,50,13,3,'#c94f3a');E(16.5,47,4,4,'#fff3b8');
  ['#f29f8f','#7fcfc0','#ffd26b','#f5a9c4','#8bbcec','#f7c08a'].forEach((f,i)=>{const x=44+i*25,h=48+[0,10,-4,8,2,12][i];R(x,126-h,24,h,f);R(x+21,126-h,3,h,mix(f,'#5a2f3a',.25));R(x-1,122-h,26,5,'#fffaf0');for(let j=0;j<2;j++){R(x+3+j*10,132-h,6,11,'#2f7d8a');R(x+2+j*10,143-h,8,2,'#fffaf0')}for(let j=0;j<2;j++){R(x+2+j*11,107,9,19,'#6b3f3a');E(x+6.5+j*11,108,4,4,'#6b3f3a')}R(x,102,24,3,'#fffaf0')});quay('#e6cf9f');palm(36,128,.9,1);palm(120,129,.8,2)},
 Salvador(){sky('#58b7e2','#ffe9b8');cloud(150,20);P([[0,126],[0,70],[192,60],[192,126]],'#4f9a55');P([[0,126],[0,82],[192,72],[192,126]],'#b4683f');for(let i=0;i<20;i++)R(rn(i)*190,88+rn(i+9)*22,6,3,'#4f9a55');
  R(72,38,46,32,'#fff8e6');for(const x of[70,104]){R(x,24,15,46,'#fff8e6');R(x+11,24,4,46,'#d8ccb0');E(x+7,24,7,7,'#3f7fc9');R(x+6.5,12,1,7,'#e2b53a');win(x+5,32,5,8,'#51627a')}P([[84,38],[95,26],[105,38]],'#fff8e6');R(90,54,10,16,'#7a3f22');
  [[2,'#ef6f5e'],[26,'#ffd05e'],[48,'#62b7a8'],[122,'#f29ac0'],[146,'#6fa8e2'],[170,'#ffa552']].forEach(([x,f],i)=>house(x,74-i,21,20+i%3*4,f,{roof:'#c4552f',rh:7}));[[0,'#6fa8e2'],[24,'#ffb45e'],[48,'#ef6f5e'],[118,'#ffd05e'],[142,'#62b7a8'],[166,'#ef8fa8']].forEach(([x,f],i)=>house(x,126,23,24+i%2*6,f,{roof:'#c4552f',rh:8}));R(92,84,5,42,'#8a5a30');for(let i=0;i<9;i++)R(90,86+i*4.6,9,1.5,'#d8a56a');quay('#d2b182')},
 'Cape Town'(){sky('#6db9e4','#f7ead0');P([[14,126],[30,66],[40,46],[152,44],[164,66],[186,126]],'#7d8796');P([[40,46],[152,44],[158,56],[120,62],[78,58],[36,56]],'#9aa5b2');for(let i=0;i<9;i++)L(46+i*13,60,42+i*14,92,'#69737f',2);P([[0,126],[20,82],[46,126]],'#66806a');P([[160,126],[178,88],[192,96],[192,126]],'#66806a');
  E(60,44,24,4,'#ffffff');E(98,42,32,5,'#ffffff');E(134,44,22,4,'#eef4f7');R(0,112,192,14,'#6f9a55');for(const[x,w]of[[6,34],[50,38],[104,38],[152,34]])house(x,126,w,18,'#fffdf4',{t:'dutch',win:'#3f5d50'});for(const[x,w]of[[6,34],[50,38],[104,38],[152,34]])R(x-1,106,w+2,3,'#6b4a33');quay('#c9b48f');L(96,126,96,100,'#5a3a22',2);L(96,100,118,108,'#5a3a22',2);L(116,108,116,120,'#33231a')},
 Calcutta(){sky('#f2a65e','#ffe7b0');sun(44,40,14,'#fff0c0');cloud(140,24,1,'#ffd9a0','#f6bf84');R(0,96,192,30,'#7fa455');
  R(46,72,100,46,'#fffaf0');R(140,72,6,46,'#d8cdb5');R(42,68,108,5,'#f0e4cb');for(let i=0;i<9;i++){R(51+i*11,76,4,40,'#e6d9bd');R(56+i*11,82,5,34,'#5b7f73')}E(96,60,18,17,'#fffaf0');E(102,60,11,15,'#e3d6ba');R(78,62,36,7,'#fffaf0');R(95,36,2,9,'#e2b53a');for(const x of[50,134]){E(x+4,62,7,7,'#fffaf0');R(x+3.5,50,1,6,'#e2b53a')}
  house(2,118,20,40,'#e07b3f',{t:'flat'});house(23,118,20,28,'#d94f6a',{t:'flat',awn:'#d94f6a'});house(150,118,20,34,'#3f9a8a',{t:'flat'});house(171,118,21,46,'#e8b23a',{t:'flat',awn:'#e07b3f'});for(let i=0;i<4;i++)R(0,116+i*5,192,5,mix('#d8b58a','#8d6844',i/4));R(0,136,192,4,'#5f452e');for(const[x,f]of[[30,'#d94f6a'],[70,'#e8b23a'],[118,'#3f9a8a'],[160,'#f3f0e6']])man(x,130,.7,{coat:f,hat:f,skin:'#8d5a36'})},
 Jakarta(){sky('#f0937a','#ffe0a8');P([[88,126],[134,34],[150,34],[192,112],[192,126]],'#6b5a7c');P([[134,34],[150,34],[158,52],[146,46],[140,54],[128,48]],'#8f6a78');smoke(142,34,1.6,5,'#c8a9b0');hill(112,28,'#2f7d50',1.4);for(let i=0;i<13;i++)tree(6+i*16,112+rn(i)*6,.9,['#2f8f4e','#3f9a55','#257045'][i%3]);
  [[4,'#fff3dc'],[42,'#fff3dc']].forEach(([x,f])=>{R(x,92,36,34,f);P([[x-4,93],[x+4,74],[x+32,74],[x+40,93]],'#c4502f');for(let i=0;i<4;i++)L(x+i*9,91,x+4+i*8,76,'#9d3b22');R(x+13,106,10,20,'#2f6b5a');win(x+4,99,6,8,'#2f6b5a');win(x+26,99,6,8,'#2f6b5a')});
  for(const x of[104,146]){for(let i=0;i<4;i++)R(x+3+i*9,108,2,18,'#5a3a22');R(x,94,36,15,'#a5733f');for(let i=0;i<6;i++)R(x+i*6,94,1,15,'#7d5329');P([[x-8,86],[x-2,96],[x+38,96],[x+44,86],[x+30,82],[x+18,74],[x+6,82]],'#5e4327');R(x+14,98,8,11,'#33231a')}quay('#8d6a42');good('Lumber',90,128,1);palm(98,128,.7)},
 Canton(){sky('#f6b7a0','#fff0cf');sun(150,34,12,'#ff8a5e');P([[0,126],[24,70],[44,96],[70,58],[104,126]],'#a9b9b0');P([[90,126],[128,66],[150,100],[176,74],[192,126]],'#bccabd');
  for(let i=0;i<5;i++){const w=36-i*5,y=126-i*19;R(96-w/2,y-16,w,16,'#d8432f');R(96+w/2-4,y-16,4,16,'#a02c20');P([[96-w/2-8,y-14],[96-w/2-10,y-19],[96-w/2,y-20],[96+w/2,y-20],[96+w/2+10,y-19],[96+w/2+8,y-14]],'#2f6b5a');R(96-w/2,y-20,w,1.5,'#e2b53a');R(94,y-11,5,8,'#ffe08a')}R(95,18,2,12,'#e2b53a');
  house(2,126,30,24,'#e8d9b8',{t:'curve',roof:'#3f5d6b'});house(40,126,28,34,'#c9402f',{t:'curve',roof:'#2f6b5a'});house(126,126,28,30,'#e8d9b8',{t:'curve',roof:'#2f6b5a'});house(164,126,26,38,'#c9402f',{t:'curve',roof:'#3f5d6b'});for(const x of[36,72,121,159]){L(x,96,x,104,'#5a3a22');E(x,107,4,4,'#ff4d3a');R(x-.5,111,1,3,'#e2b53a')}quay('#b59a78')},
 'Port Royal'(){sky('#3d5f8f','#ffb27a');E(150,30,9,9,'#fff0c4');cloud(50,26,1.1,'#d79aa0','#b5808f');hill(112,18,'#2c5f55',2);R(140,74,52,52,'#8d8779');for(let i=0;i<6;i++)R(140+i*9,68,6,7,'#8d8779');for(let i=0;i<3;i++){R(147+i*15,88,8,6,'#26221e');R(143+i*15,89,5,3,'#4a4f58')}L(166,68,166,44,'#4a3322');P([[167,44],[184,46],[180,51],[184,56],[167,56]],'#1c1a22');E(174,49,3,2.6,'#f3efe2');R(172,52,5,2,'#f3efe2');
  for(const[x,w,h,f]of[[2,30,34,'#8a5f3c'],[34,26,46,'#75492c'],[62,32,30,'#9a6b42'],[98,30,40,'#7d5231']]){for(let i=0;i<4;i++)R(x+2+i*(w-6)/3,118,3,14,'#3a2416');house(x,120,w,h,f,{roof:'#4d3524',win:'#ffc65c'});for(let j=0;j<h;j+=6)R(x,120-j,w,1,'#00000022')}R(68,98,20,8,'#e8d3a0');txt('RUM',78,105,8,'#5a2416');R(0,120,140,4,'#6d4a2b');quay('#7a5533',128);palm(134,130,.9,1);for(const x of[24,60,108])good('Rum',x,129,.7)},
 Zanzibar(){sky('#5cc4d8','#ffeec4');sun(34,24,9);cloud(120,22);hill(112,12,'#5f9a55',1);
  [[2,30,54],[34,26,42],[62,34,62],[98,28,46],[128,30,58],[160,32,44]].forEach(([x,w,h],i)=>{const f=['#fbf3df','#f0e0bd','#fffaf0','#e9d3a8','#fbf3df','#f0e0bd'][i];house(x,126,w,h,f,{t:'flat',win:'#4d7a80',door:'#7a4422'});R(x+w/2-5,111,10,15,'#7a4422');E(x+w/2,111,5,5,'#7a4422');R(x+w/2-.5,107,1,19,'#e2b53a');if(i%2==0){R(x+3,126-h+18,w-6,3,'#8a5a30');for(let k=0;k<w-8;k+=3)R(x+4+k,126-h+12,1,6,'#8a5a30')}});R(52,34,10,92,'#fffaf0');R(59,34,3,92,'#d9cba8');E(57,33,5,6,'#49a5a0');R(50,48,14,3,'#e0cda2');R(56.5,22,1,6,'#e2b53a');quay('#ecd8a8');palm(94,128,1,1);palm(188,128,.8,2);for(const x of[22,122,150])good('Spices',x,128,.65)}
};
const cache={};
function cached(k,fn){const z=c.getTransform().a>1.2?2:1;k+=z;if(!cache[k]){const v=document.createElement('canvas');v.width=v.height=192*z;const o=c;c=v.getContext('2d');c.scale(z,z);fn();c=o;cache[k]=v}c.drawImage(cache[k],0,0,192,192)}
const LOCAL={Canton:{hull:'#8c3f2a',sail:'#d9623f'},Zanzibar:{hull:'#7a4a26',sail:'#fffaf0'},'Port Royal':{hull:'#3a2a22',flag:'#1c1a22'}};
function port(n,t,o={}){cached('p'+n,PORTBG[n]);sea(140,t,...(n=='Port Royal'?['#2e6284','#14304c','#ffb27a']:n=='London'?['#5c7a8a','#2f4656','#b9c6cc']:[]));
  if(n=='Jakarta')smoke(142,34,t,4,'#c8a9b0');
  if(n=='Amsterdam')at(157,60,1,()=>{for(let i=0;i<4;i++){const a=t*.8+i*Math.PI/2;L(0,0,cos(a)*28,sin(a)*28,'#4a2f1b',2);for(let k=8;k<28;k+=3)R(cos(a)*k+cos(a+1.57)*3-1,sin(a)*k+sin(a+1.57)*3-1,3,3,'#f8efd8')}});
  if(n=='London'||n=='Boston')smoke(n=='London'?27:66,n=='London'?48:60,t,4,'#8e939c');
  ship(162+sin(t*.7),158+sin(t*1.3),.45,{furl:1,flip:1,...LOCAL[n]});
  const k=o.still?1:ease(t/3);ship(lerp(-40,74,k),178+sin(t*1.6)*1.5,1.05,{furl:t>3.2&&!o.still});
  for(let i=0;i<3;i++){const x=((i*80+t*9)%230)-20,y=34+i*9+sin(t+i)*4,w=sin(t*7+i*2)*2;L(x-4,y-w,x,y,'#ffffff');L(x,y,x+4,y-w,'#ffffff')}}
function trade(n,g,sell,t){ // close-up on the dock
  c.save();c.translate(-96,-126);c.scale(2,2);cached('p'+n,PORTBG[n]);c.restore();R(0,120,192,72,'#8d6a42');for(let i=0;i<7;i++)R(0,120+i*11,192,1.5,'#5f4327');for(let i=0;i<9;i++)R(rn(i)*180,121+i%7*11,1.5,10,'#5f4327');
  ship(170,150,2,{nofoam:1,furl:1,flip:1});R(108,150,84,42,'#2f86b0');R(106,148,4,44,'#5f4327');P([[70,170],[124,140],[128,144],[78,176]],'#b98a55');
  P([[6,96],[66,96],[72,108],[0,108]],'#d94f3a');for(let i=0;i<4;i++)P([[14+i*15,96],[21+i*15,96],[22+i*17,108],[14+i*17,108]],'#fff6e4');R(4,108,3,46,'#5a3a22');R(64,108,3,46,'#5a3a22');R(2,138,68,16,'#a5733f');R(2,138,68,3,'#d8a56a');
  man(36,140,1.5,{coat:'#3f7d5a',reach:1});R(2,138,68,16,'#a5733f');R(2,138,68,3,'#d8a56a');for(let i=0;i<3;i++)good(g,14+i*21,139,1);
  for(let i=0;i<3;i++){let k=((t*.35+i/3)%1);if(sell)k=1-k;good(g,lerp(66,132,k),lerp(170,138,k)+abs(sin(k*20))*-3,1.2)}
  for(let i=0;i<4;i++){const k=(t*.6+i/4)%1,z=sell?1-k:k;E(lerp(110,40,z),lerp(80,132,z)-sin(k*3.14)*24,4,4,'#c98f1f');E(lerp(110,40,z)-1,lerp(80,132,z)-sin(k*3.14)*24-1,3,3,'#ffd34d')}}
