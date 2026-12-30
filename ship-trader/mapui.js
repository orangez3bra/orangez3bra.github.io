/* The two-screen world map. Shared by the storyboard and the game.
   worldMap(box,{here,sail,info}) -> {draw(t), go(from,to,upTo,done), side(h)} */
const SHORT={whales:'Whale hunt',elephants:'Elephant hunt',reef:'Blast the reef',forest:'Clear-cut',turtles:'Turtle hunt',privateer:'Privateer',dam:'Fix the dam',rescue:'Save the sailors',defend:'Defend the town',famine:'Feed the city',fire:'Fight the fire',pardon:'Buy a pardon'};
const MAPCSS=document.createElement('style');MAPCSS.textContent=`
.wm{position:relative;aspect-ratio:1;overflow:hidden;background:#1f648c;border-radius:inherit;container-type:inline-size;user-select:none}
.wm canvas{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;image-rendering:pixelated}
.wm button{position:absolute;border:0;cursor:pointer;color:#1b2b36;padding:0;margin:0;min-height:0;min-width:0}
.wm .pin{height:38px;display:flex;align-items:center;background:none;font:600 clamp(14px,4.2cqw,20px)/1 "Pixelify Sans",sans-serif}
.wm .pin i{width:14px;height:14px;flex:none;border-radius:50%;background:#ff5a3c;border:2px solid #fff;margin:5px;box-shadow:0 1px 0 #0008}
.wm .pin span{background:#fdf3dae8;border-radius:3px;padding:3px 5px;white-space:nowrap}
.wm .pin.r{transform:translate(-12px,-50%)}.wm .pin.l{flex-direction:row-reverse;transform:translate(calc(-100% + 12px),-50%)}
.wm .pin.u{flex-direction:column-reverse;justify-content:flex-start;height:46px;transform:translate(-50%,calc(-100% + 12px))}
.wm .pin.on span{background:#ffcb52}.wm .pin.here span{background:#ff6243}.wm .pin.no i{background:#6d7681}
.wm .flip{top:50%;width:48px;height:64px;transform:translateY(-50%);background:#fdf3da;border-radius:8px;font:600 15px/1.1 "Pixelify Sans",sans-serif;text-align:center}
.wm .flip b{display:block;font-size:24px;line-height:1}.wm .flip.e{right:6px}.wm .flip.w{left:6px}
.wm .box{position:absolute;z-index:2;width:min(64%,240px);background:#fdf3da;color:#1b2b36;border-radius:8px;padding:10px 12px;box-shadow:0 4px 0 #0007;font:16px/1.35 Figtree,system-ui,sans-serif}
.wm .box h4{font:600 22px/1 "Pixelify Sans",sans-serif;margin:0 28px 6px 0;color:#a5321a}.wm .box p{margin:0}.wm .box .lock{opacity:.5}
.wm .box .sail{position:static;width:100%;min-height:44px;margin-top:8px;background:#ff6243;color:#2a0d05;border-radius:6px;text-align:center;font:600 16px Figtree,sans-serif}
.wm .box .x{top:0;right:0;width:44px;height:44px;background:none;font:600 20px Figtree,sans-serif}
.wm .side{position:absolute;bottom:8px;right:12px;font:600 22px/1 "Pixelify Sans",sans-serif;color:#fff;text-shadow:0 2px 0 #0007}
.wm.moving .pin,.wm.moving .flip,.wm.moving .box{opacity:0;pointer-events:none}.wm .pin,.wm .flip{transition:opacity .2s}`;document.head.append(MAPCSS);
function worldMap(host,o){
  const root=document.createElement('div');root.className='wm';const cv=document.createElement('canvas');cv.width=cv.height=480;const x=cv.getContext('2d');root.append(cv);host.append(root);
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;let side=PIN[o.here][0],from=side,s0=-9,route=null,els=[],box=null;const T=()=>performance.now()/1000;
  const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
  function shut(){box?.remove();box=null;els.forEach(e=>e.classList.remove('on'))}
  function pick(n,e){shut();e.classList.add('on');const p=PIN[n],d=PORTS.find(q=>q[0]==n),f=o.info?o.info(n):{};box=el('div','box');box.append(el('h4','',n));
    const line=(a,b,c)=>{const q=el('p',c);q.append(a+' ',el('b','',b));box.append(q)};line('Buy:',d[1]);line('Sell:',d[2]);line('Special:',SHORT[d[3]]+(f.lock?' (next visit)':''),f.lock?'lock':'');
    if(f.note)box.append(el('p','',f.note));const cl=el('button','x','×');cl.setAttribute('aria-label','Close');cl.onclick=shut;box.append(cl);
    if(n!=o.here){const b=el('button','sail',o.label||'Sail here');b.onclick=()=>o.sail(n);box.append(b)}else box.append(el('p','','You are here.'));
    if(p[2]>112)box.style.bottom=(240-p[2])/2.4+9+'%';else box.style.top=p[2]/2.4+6+'%';box.style.left=clamp(p[1]/2.4-30,2,34)+'%';root.append(box);
    const H=root.clientHeight,y=box.offsetTop,z=box.offsetHeight;if(y<6||y+z>H-6){box.style.bottom='auto';box.style.top=clamp(y,6,max(6,H-z-6))+'px'}   // keep it on screen
    const X=root.clientWidth,pr=p[1]/240*X,py=p[2]/240*H,t=box.offsetTop;if(py>t-8&&py<t+z+8){if(pr<X/2){box.style.left='auto';box.style.right='6px'}else box.style.left='6px'}}
  function build(){els.forEach(e=>e.remove());els=[];shut();for(const n in PIN){const p=PIN[n];if(p[0]!=side)continue;const f=o.info?o.info(n):{},e=el('button','pin '+p[3]+(n==o.here?' here':'')+(f.no?' no':''));e.dataset.n=n;e.append(el('i'),el('span','',n));e.style.left=p[1]/2.4+'%';e.style.top=p[2]/2.4+'%';e.onclick=()=>pick(n,e);root.append(e);els.push(e)}
    const w=side=='W',b=el('button','flip '+(w?'e':'w'));b.append(el('b','',w?'›':'‹'),w?'East':'West');b.setAttribute('aria-label','Show the '+(w?'east':'west'));b.onclick=()=>turn(w?'E':'W');root.append(b);els.push(b);const t=el('div','side',w?'West':'East');if(w)t.style.right='12px';root.append(t);els.push(t)}
  function turn(h){if(h==side)return;from=side;side=h;s0=quiet?-9:T();build()}
  build();
  const half=(h,t,dx,r)=>{x.save();x.setTransform(2,0,0,2,Math.round(dx)*2,0);x.imageSmoothingEnabled=false;mapDraw(x,h,t,r);x.restore()};
  return{root,turn,pick:n=>{turn(PIN[n][0]);pick(n,els.find(e=>e.dataset.n==n))},
    draw(t){let r=null;if(route){const k=clamp((T()-route.t)/route.d)*route.upto;r={legs:route.legs,k};const i=min(route.legs.length-1,Math.floor(k*route.legs.length));if(route.legs[i].h!=side){turn(route.legs[i].h)}if(k>=route.upto&&!route.end){route.end=1;const f=route.done;f&&setTimeout(f,quiet?0:120)}}
      const m=ease((T()-s0)/.45);if(m<1){const d=side=='E'?1:-1;half(from,t,-m*240*d,r);half(side,t,(1-m)*240*d,r)}else half(side,t,0,r)},
    go(a,b,upto,done){shut();root.classList.add('moving');const l=legs(a,b);turn(PIN[a][0]);route={legs:l,t:T()+.25,d:quiet?.2:(l.length>1?3.4:2.4),upto,done}}}
}
