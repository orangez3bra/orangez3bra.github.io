/* Ship Trader: rules and screens. Art is in art.js, scenes in scenes.js, the map in mapui.js. */
{
const $=i=>document.getElementById(i),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,T=()=>performance.now()/1000,rnd=Math.random;
const ROW=Object.fromEntries(PORTS.map(p=>[p[0],{buy:p[1],sell:p[2],sp:p[3],id:'p-'+slug(p[0])}])),REGION={London:'Eu',Amsterdam:'Eu',Lisbon:'Eu',Boston:'Am',Havana:'Am','Port Royal':'Am',Salvador:'Am','Cape Town':'Af',Zanzibar:'Af',Calcutta:'As',Canton:'As',Jakarta:'As'};
/* ---- numbers to tune ---- */
const GOODS={Tea:[20,40],'Whale oil':[15,30],Spices:[30,60],Lumber:[15,45],Silk:[50,100],Sugar:[10,30],Cotton:[12,18],Tobacco:[15,45],Rum:[8,20],'Turtle shell':[25,50],Ivory:[0,60],Coral:[0,40]};
const DAYS={AmAm:4,EuEu:3,AfAf:5,AsAs:4,AmEu:8,AfAm:10,AmAs:16,AfEu:8,AsEu:14,AfAs:8};
const RULE={end:100,coin:100,cap:20,maxShips:10,ship:500,patch:30,help:150,license:400,haul:200,rich:5000,drop:.995,back:.9,pirates:.2,piratesLicensed:.35,storm:.3};
const LEFT=[1,2/3,1/2,1/3];                      // health left after 0-3 hits; the 4th sinks the ship
const REFUSE=['Lisbon','Canton','Calcutta','Jakarta','Zanzibar','Cape Town','Salvador','Havana','Boston','Port Royal','Amsterdam','London'];
const TRADED=Object.keys(GOODS).filter(g=>GOODS[g][0]);
let S=null;
const days=(a,b)=>DAYS[[REGION[a],REGION[b]].sort().join('')],grow=()=>1+S.day/100,cap=()=>RULE.cap*S.ships.length,held=()=>Object.values(S.cargo).reduce((a,b)=>a+b,0),low=s=>s.toLowerCase();
const buyAt=g=>max(1,Math.round(GOODS[g][0]*grow()*(S.off[g]||1))),sellRaw=(g,p)=>GOODS[g][1]*grow()*(p?S.mult[p]:1),sellAt=(g,p)=>max(1,Math.round(sellRaw(g,p))),shipCost=()=>Math.round(RULE.ship*grow()*(S.off.ship||1)),patchCost=()=>Math.round(RULE.patch*grow()),helpCost=()=>Math.round(RULE.help*grow());
const worth=()=>S.coin+Object.entries(S.cargo).reduce((a,[g,n])=>a+n*sellRaw(g),0);
const add2=(g,n)=>{S.cargo[g]=(S.cargo[g]||0)+n;if(S.cargo[g]<=0)delete S.cargo[g]};
const shut=p=>S.shut[p]&&S.day<S.shut[p],refused=p=>S.raid!=null&&REFUSE.slice(0,1+Math.floor((S.day-S.raid)/20)).includes(p);
function hit(n){let sunk=0;while(n-->0&&S.ships.length){const i=Math.floor(rnd()*S.ships.length);if(++S.ships[i]>3){S.ships.splice(i,1);sunk++}}return sunk?` ${sunk>1?sunk+' ships':'A ship'} went down.`:''}
function loseShip(){if(S.ships.length>1){S.ships.sort((a,b)=>a-b).pop();return'One ship is lost.'}const s=hit(2);return'Your only ship is badly damaged.'+s}

/* ---- stage: one canvas, soft cuts between shots ---- */
const cv=$('cv'),X=cv.getContext('2d'),old=document.createElement('canvas');old.width=old.height=576;
let shot=null,t0=0,cut=-9,map=null,pop=[],auto=0;
function stage(fn,label=''){if(shot||map){old.getContext('2d').drawImage(map?map.root.querySelector('canvas'):cv,0,0,576,576)}cut=T();shot=fn;t0=T();map=null;$('mapbox').hidden=true;$('mapbox').replaceChildren();$('name').textContent=label}
function frame(){const t=T();if(map)map.draw(t);else if(shot){c=X;X.setTransform(3,0,0,3,0,0);X.imageSmoothingEnabled=false;X.save();shot(quiet?3:t-t0);X.restore();
    pop=pop.filter(p=>t-p.t<1.4);for(const p of pop){X.globalAlpha=clamp((1.4-(t-p.t))*2);txt(p.s,p.x,96-ease((t-p.t)/1.4)*36,20,p.f,'#1b2b36');X.globalAlpha=1}
    const k=(t-cut)/.4;if(k<1&&!quiet){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1-ease(k);X.drawImage(old,0,0);X.globalAlpha=1}}
  quiet?setTimeout(frame,200):requestAnimationFrame(frame)}
const popup=(s,f='#ffcb52')=>pop.push({s,f,t:T(),x:96});
const art=(id,i=0)=>SC[id].shots[i][2];

/* ---- little pictures for buttons and cargo ---- */
const pics={};function pic(k,fn,w,h){if(!pics[k]){const v=document.createElement('canvas');v.width=v.height=88;const o=c;c=v.getContext('2d');c.imageSmoothingEnabled=false;c.scale(88/w,88/w);fn();c=o;pics[k]=v.toDataURL()}return pics[k]}
const goodPic=g=>pic(g,()=>good(g,12,22,1),24),deedPic=m=>pic('m'+m,()=>{c.translate(-36,-52);DEED[m](2.2)},120);

/* ---- screen parts ---- */
const mk=(t,cl,s)=>{const e=document.createElement(t);if(cl)e.className=cl;if(s!=null)e.textContent=s;return e};
function btn(label,fn,cl='',img,off){const b=mk('button',cl);if(img){const i=mk('img');i.src=img;i.alt='';b.append(i)}b.append(label);b.disabled=!!off;b.onclick=fn;$('b').append(b);return b}
const say=s=>$('say').textContent=s,clear=()=>{clearTimeout(auto);$('b').replaceChildren()};
function hud(){const h=$('hud');h.replaceChildren();if(!S)return;h.append(mk('span','',`Day ${S.day}/${RULE.end}`),mk('span','m',S.coin.toLocaleString('en-US')+' coin'),mk('span','',S.ships.length+(S.ships.length==1?' ship':' ships')));
  const n=S.ships.length,k=n?S.ships.reduce((a,d)=>a+LEFT[d],0)/n:0,b=mk('div','hp'),i=mk('i');b.setAttribute('role','img');b.setAttribute('aria-label',`Fleet health ${Math.round(k*100)}%`);i.style.width=k*100+'%';i.style.background=k>.66?'#4fae63':k>.4?'#ffcb52':'#ff6243';b.append(i);h.append(b);
  const d=mk('div','hold');d.append(mk('span','',`Cargo ${held()}/${cap()}`));for(const g in S.cargo){const s=mk('span'),m=mk('img');m.src=goodPic(g);m.alt=g;m.title=g;s.append(m,String(S.cargo[g]));d.append(s)}h.append(d)}
/* play shots in order: [scene, shot, words, seconds]. The last one waits for a tap. */
function reel(list,done,label){let i=0;const go=()=>{clear();hud();if(i>=list.length)return done();const[id,k,w,s=4.2]=list[i++],end=i==list.length;stage(art(id,k));say(w);btn(end?(label||'Continue'):'Next',go,'f hot');if(!end)auto=setTimeout(go,s*1000)};go()}

/* ---- save ---- */
const KEY='shiptrader5',store=()=>{try{S&&!S.over?localStorage.setItem(KEY,JSON.stringify(S)):localStorage.removeItem(KEY)}catch(e){}},load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.ships?s:null}catch(e){return null}};

/* ---- title ---- */
function title(){S=null;hud();clear();stage(t=>{port('Lisbon',t,{still:1});R(0,56,192,44,'#0c3247d8');txt('SHIP TRADER',96,86,26,'#ffcb52','#a5321a')});say('100 days, 12 ports, one small ship.');const s=load();if(s)btn(`Continue from day ${s.day}`,()=>{S=s;dock()},'f hot');
  btn('New game',()=>{const n=Object.keys(ROW);S={day:0,coin:RULE.coin,ships:[0],cargo:{},port:n[Math.floor(rnd()*n.length)],visits:{},mult:{},seen:{},off:{},shut:{},done:{},hunts:{},offered:{},raid:null,test:$('tm').checked};n.forEach(p=>{S.visits[p]=0;S.mult[p]=1;S.seen[p]=0});land()},'f'+(s?'':' hot'));
  const l=mk('label'),i=mk('input');i.type='checkbox';i.id='tm';l.append(i,'Test mode: special events open on the first visit');$('b').append(l)}

/* ---- arriving ---- */
function land(){const p=S.port,news=[];S.visits[p]++;S.mult[p]=1-(1-S.mult[p])*RULE.back**(S.day-S.seen[p]);S.seen[p]=S.day;
  if(S.damAt&&S.day>=S.damAt){S.shut.Amsterdam=S.damAt+20;S.damAt=0;news.push(['l-amsterdam',0,'News: the dam has burst. Amsterdam is flooded.'])}
  if(S.reefAt&&S.day>=S.reefAt){S.shut.Havana=S.reefAt+20;S.reefAt=0;news.push(['l-havana',0,'News: with no reef to stop the waves, a hurricane has flooded Havana.'])}
  if(S.lightAt&&!S.light&&S.day>=S.lightAt){S.light=1;news.push(['l-lisbon',0,'News: Lisbon has built a lighthouse in your honor. The storms feel gentler.'])}
  if(p=='Jakarta'&&S.torch){S.torch=0;news.push(['l-jakarta',0,'The villagers were waiting with torches. '+loseShip()])}
  store();news.length?reel(news,()=>S.ships.length?dock(1):lost()):dock(1)}
const openSp=p=>(S.visits[p]>1||S.test)&&!S.done[ROW[p].sp];
function dock(fresh,words){const p=S.port,w=ROW[p],no=refused(p),cl=shut(p);
  stage(no?art('l-refused'):cl&&p=='Canton'?art('l-canton'):cl?art('l-'+low(p)):art(w.id),p);if(!fresh)t0-=4;
  say(words||(no?`Word of your raids has reached ${p}. No one will trade with you.`:cl?(p=='Canton'?'Canton’s harbor is ash. It will not reopen.':`${p} is under water. Come back in ${S.shut[p]-S.day} days.`):S.day?`You sail into ${p}.`:`You start in ${p} with ${RULE.coin} coin and one small ship.`));
  menu();store();
  if(fresh&&!no&&!cl&&openSp(p)&&!S.offered[w.sp]){S.offered[w.sp]=1;auto=setTimeout(offer,quiet?300:2400)}}
let mode=null;
function menu(m=null){mode=m;clear();hud();const p=S.port,w=ROW[p],b=w.buy,off=refused(p)||shut(p),pay=refused(p)&&p=='London';
  const bl=b=='New ship'?`New ship ${shipCost()}`:b=='Repairs'?`Repair ${patchCost()}`:`Buy ${low(b)} ${buyAt(b)}`;
  btn(bl,()=>b=='New ship'?newShip():b=='Repairs'?repair():(m=='buy'?dock(0,' '):(stage(tradeArt(p,b,0),p),menu('buy'),say(`Buy ${low(b)} at ${buyAt(b)} each.`))),'t'+(m=='buy'?' on':''),goodPic(b),off);
  btn(`Sell ${low(w.sell)} ${sellAt(w.sell,p)}`,()=>m=='sell'?dock(0,' '):(stage(tradeArt(p,w.sell,1),p),menu('sell'),say(S.cargo[w.sell]?`Sell ${low(w.sell)} at ${sellAt(w.sell,p)} each. The price dips as you sell.`:`You have no ${low(w.sell)} to sell.`)),'t'+(m=='sell'?' on':''),goodPic(w.sell),off);
  const lock=!(S.visits[p]>1||S.test),dn=S.done[w.sp];btn(SHORT[w.sp]+(lock?' (next visit)':dn==1?' (done)':''),offer,'t',deedPic(w.sp),(off&&!pay)||lock||dn);
  if(m)for(const n of[1,10,1e9])btn(n>99?(m=='buy'?'Max':'All'):String(n),()=>m=='buy'?buy(n):sell(n),'q');
  btn('Set sail',chart,'f hot')}
const tradeArt=(p,g,s)=>t=>trade(p,g,s,t);
function buy(n){const g=ROW[S.port].buy,pr=buyAt(g),room=cap()-held(),q=min(n,room,Math.floor(S.coin/pr));if(room<=0)return say('Your hold is full.');if(q<1)return say(`You can’t afford any ${low(g)}.`);S.coin-=q*pr;add2(g,q);popup(`+${q} ${low(g)}`);menu('buy');say(`Bought ${q} ${low(g)} for ${q*pr} coin.`);store()}
function sell(n){const p=S.port,g=ROW[p].sell,q=min(n,S.cargo[g]||0);if(!q)return say(`You have no ${low(g)} to sell.`);let got=0;for(let i=0;i<q;i++){got+=sellRaw(g,p);S.mult[p]*=RULE.drop}got=Math.round(got);S.coin+=got;add2(g,-q);popup(`+${got} coin`);menu('sell');say(`Sold ${q} ${low(g)} for ${got} coin.`);store()}
function newShip(){const k=shipCost();if(S.ships.length>=RULE.maxShips)return say('Your fleet is as big as it gets.');if(S.coin<k)return say(`A new ship costs ${k} coin.`);S.coin-=k;S.ships.push(0);stage(tradeArt(S.port,'New ship',0),S.port);popup('+1 ship');menu();say('A new ship joins your fleet.');store()}
function repair(){const k=patchCost();let n=0;while(S.coin>=k){const i=S.ships.indexOf(max(...S.ships));if(!S.ships[i])break;S.ships[i]--;S.coin-=k;n++}if(!n)return say(max(...S.ships)?`Each repair costs ${k} coin.`:'Your ships are in good shape.');stage(tradeArt(S.port,'Repairs',0),S.port);popup('Repaired');menu();say(`${n} ${n>1?'repairs':'repair'} for ${n*k} coin.`);store()}

/* ---- special events ---- */
const ASK={dam:k=>`The dam is failing. Will you help Amsterdam repair it? (${k} coin)`,rescue:()=>'A fleet is wrecked off Lisbon. Will you send a ship to save the sailors? You may not get it back.',defend:k=>`Pirates are shelling Salvador. Will you defend the town? (one ship and ${k} coin)`,famine:k=>`Calcutta is starving. Will you bring grain? (${k} coin)`,fire:k=>`Canton’s harbor is burning. Will you help fight the fire? (${k} coin)`,
 pardon:k=>`A clerk leans in. “A royal pardon, captain? Every port would welcome you.” (${k} coin)`,privateer:k=>`A letter of marque: sign, and the sea is yours to rob. (${k} coin)`,whales:()=>'The whalers are heading out. Join the hunt?',elephants:()=>'Hunters say ivory pays a fortune in Amsterdam. Join them?',reef:()=>'One keg of powder and the coral is yours. Blast the reef?',forest:()=>'The loggers need hands and pay in timber. Clear-cut the forest?',turtles:()=>'The turtles come ashore tonight. Join the hunt?'};
function offer(){const p=S.port,m=ROW[p].sp,k=m=='pardon'?Math.max(1,Math.round(worth()*.1)):m=='privateer'?RULE.license:helpCost();clear();stage(art('m-'+m),SHORT[m]);say(ASK[m](k));const costs=['dam','defend','famine','fire','pardon','privateer'].includes(m);
  const poor=costs&&S.coin<k;btn(poor?`Yes (you need ${k})`:'Yes',()=>{if(costs)S.coin-=k;deed(m)},'hot','',poor);btn(poor?'Come back later':'No',()=>poor?dock(0,'You leave it for now.'):refuse(m))}
function refuse(m){if(m=='dam'){S.done.dam=2;S.damAt=S.day+20;return dock(0,'The council turns away. Water is still seeping through.')}
  if(m=='fire'){S.done.fire=2;S.shut.Canton=9999;return reel([['l-canton',0,'You sail clear of the smoke. The harbor burns to the waterline and closes for good.']],()=>dock(0))}
  if(['rescue','defend','famine'].includes(m))S.done[m]=2;dock(0,'You say no.')}
function deed(m){if(MINI[m][3]){const n=S.hunts[m]=(S.hunts[m]||0)+1;S.bad=1;if(n>1)return over('d-'+m);const g=MINI[m][3];add2(g,RULE.haul);let end=`${RULE.haul} ${low(g)} on deck.`;
    if(m=='whales'||m=='elephants')end+=' '+loseShip();if(m=='reef')S.reefAt=S.day+20;if(m=='forest')S.torch=1;if(m=='turtles')S.curse=1;return reel([['m-'+m,0,SAY[m]],['m-'+m,1,end]],()=>S.ships.length?dock(0,'Back at the dock.'):lost())}
  let w='';if(m!='pardon')S.done[m]=1;
  if(m=='dam'){S.off.ship=.8;w='The dam holds. New ships cost a fifth less here.'}
  if(m=='rescue'){w=loseShip()+' The sailors are safe. Lisbon will not forget it.';S.lightAt=max(50,S.day+10)}
  if(m=='defend'){w=loseShip()+' Salvador stands, and word spreads. Fewer pirates will try you now.';S.trust=1}
  if(m=='famine'){S.off.Cotton=.75;w='The city eats. Cotton costs a quarter less for you.'}
  if(m=='fire'){S.off.Silk=.75;w='The harbor is saved. Silk costs a quarter less for you.'}
  if(m=='pardon'){S.raid=null;w='Signed and sealed. Every port is open to you.'}
  if(m=='privateer'){S.licensed=1;w='You are a privateer now. Black sails gather on the horizon.'}
  reel([['m-'+m,0,SAY[m]],['m-'+m,1,w]],()=>S.ships.length?dock(0,'Back at the dock.'):lost())}

/* ---- the map and the voyage ---- */
function chart(){clear();stage(null);const box=$('mapbox');box.hidden=false;hud();
  map=worldMap(box,{here:S.port,sail:voyage,info:n=>{const d=n==S.port?0:days(S.port,n),f={lock:!(S.visits[n]>0||S.test),no:refused(n)||shut(n)};f.note=(d?`${d} days away`+(S.day+d>=RULE.end?'. Your 100 days end on this trip.':''):'')+(refused(n)?' They refuse you.':shut(n)?' Closed.':'');return f}});
  say('Where to? Tap a port, or use the arrow to see the other side.');btn('Stay in port',()=>dock(0),'f')}
function voyage(to){clear();const a=S.port,last=S.day+days(a,to)>=RULE.end;S.day=min(RULE.end,S.day+days(a,to));hud();say(`Sailing to ${to}…`);map.go(a,to,.7,()=>last?finish():meet(a,to))}
function meet(a,to){const f=grow(),go=()=>{S.port=to;land()},home=w=>S.ships.length?(clear(),hud(),say(w),btn('Sail into '+to,go,'f hot')):(hud(),clear(),say(w),btn('Continue',lost,'f hot'));
  if(a=='Zanzibar'&&S.curse){S.curse=0;const w=hit(1);return reel([['l-zanzibar',0,'Something is tangled in your rudder.']],()=>{stage(art('storm',1));home('You can’t steer out of the storm. It hits you hard.'+w)})}
  let pp=S.licensed?RULE.piratesLicensed:RULE.pirates;if(S.trust)pp/=2;const r=rnd();
  if(r<pp){const n=1+Math.floor(rnd()*(1+S.day/30))+(S.licensed?1:0);stage(pirateArt(n));say(`You are facing ${n} pirate ship${n>1?'s':''}.`);
    btn('Fight (risk damage)',()=>{const won=rnd()<clamp(.5+.12*(S.ships.length-n),.1,.9),gold=won?Math.round(40*n*f):0;stage(art('pirates',1));S.coin+=gold;const w=hit(won?Math.floor(n/2):n);if(gold)popup(`+${gold} coin`);home(won?`You beat them and take ${gold} coin.${n>1?' It cost you some timber.':''}`+w:'They got the better of you. The fleet is damaged.'+w)},'hot');
    btn('Flee (lose half your goods)',()=>{for(const g in S.cargo)if(S.cargo[g]>1)add2(g,-Math.ceil(S.cargo[g]/2));stage(art('pirates',2));home('You outrun them, with half your goods bobbing behind you.')});return}
  if(r<pp+RULE.storm){const odds=(.01+.99*S.day/100)/(S.light?2:1),bad=rnd()<odds;stage(art('storm',0));say('The sky turns black.');btn('Ride it out',next,'f hot');
    function next(){clearTimeout(auto);if(bad){const w=hit(1);stage(art('storm',1));home('The storm hits you hard.'+w)}else{stage(calm);home('It passes by. Not a scratch.')}}auto=setTimeout(next,3600);return}
  trader(home,f)}
const calm=t=>{sky('#8fb4c6','#fbe6c0',106);cloud(150,24,1.2);cloud(40,34,.8);sea(104,t);ship(96,154+sin(t*1.3)*2,1.4)};
const pirateArt=n=>t=>{sky('#5a2f4a','#f08a5a',100);sun(96,66,18,'#ffd08a');sea(94,t,'#8a4a52','#231f3a','#ffb27a');const k=ease(t/2.5);for(let i=n-1;i>=0;i--){const z=max(.42,.95-i*.12);pir(lerp(230+i*24,[150,100,178,70,128,44][i%6],k),122-i*5,z,t)}ship(48,174+sin(t*1.8)*2,1.2);if(t>1||quiet){R(38,8,116,24,'#1c1a22');R(40,10,112,20,'#f3efe2');txt(n+(n>1?' pirate ships':' pirate ship'),96,24,12,'#a8201a')}};
function trader(home,f){const own=Object.keys(S.cargo),sg=TRADED[Math.floor(rnd()*TRADED.length)],bg=own.length?own[Math.floor(rnd()*own.length)]:TRADED[Math.floor(rnd()*TRADED.length)],sp=max(1,Math.round(GOODS[sg][0]*1.1*f)),bp=max(1,Math.round(GOODS[bg][1]*.85*f));stage(art('trader',0));
  const deal=t=>(SC.trader.shots[1][2](t));let on=false,did=null;const wide=S.licensed?'t':'t h';const show=w=>{clear();hud();if(w)say(w);
    btn(`Buy ${low(sg)} ${sp}`,()=>{did=did=='buy'?null:'buy';open()},wide+(did=='buy'?' on':''),goodPic(sg));btn(`Sell ${low(bg)} ${bp}`,()=>{did=did=='sell'?null:'sell';open()},wide+(did=='sell'?' on':''),goodPic(bg),!S.cargo[bg]);
    if(S.licensed)btn('Attack',()=>{S.attacked=1;   // only privateers ever see this button
      if(S.raid==null)S.raid=S.day;stage(art('trader',2));let w;if(rnd()<.5){const k=Math.round((80+rnd()*220)*f);S.coin+=k;popup(`+${k} coin`);w=`You seize ${k} coin.`}else{const q=10+Math.floor(rnd()*20);add2(sg,q);popup(`+${q} ${low(sg)}`);w=`You seize ${q} ${low(sg)}.`}if(rnd()<.3)w+=' They fired back.'+hit(1);home(w)},'t',pic('att',()=>{c.translate(-88,-90);SC.trader.shots[2][2](1.2)},100));
    if(did)for(const n of[1,10,1e9])btn(n>99?(did=='buy'?'Max':'All'):String(n),()=>swap(n),'q');btn('Sail on',()=>home('The merchant waves you off.'),'f hot')};
  const open=()=>{if(!on){on=true;stage(deal)}show()};
  const swap=n=>{if(did=='buy'){const q=min(n,cap()-held(),Math.floor(S.coin/sp));if(q<1)return say(cap()<=held()?'Your hold is full.':'You can’t afford any.');S.coin-=q*sp;add2(sg,q);popup(`+${q} ${low(sg)}`);show(`Bought ${q} ${low(sg)} for ${q*sp} coin.`)}else{const q=min(n,S.cargo[bg]||0);if(!q)return say('None left to sell.');S.coin+=q*bp;add2(bg,-q);popup(`+${q*bp} coin`);if(!S.cargo[bg])did=null;show(`Sold ${q} ${low(bg)} for ${q*bp} coin.`)}};
  show('A trading ship pulls alongside.')}

/* ---- endings ---- */
function finish(){over(S.bad||S.attacked||S.coin>RULE.rich?'e-greedy':'e-honest')}
const lost=()=>over('d-lost');
function over(id){S.over=id;store();const s=SC[id].shots,time={'e-honest':[5.2,5.6,0],'e-greedy':[4.6,2.6,4.1,0]}[id]||s.map(()=>4.2);
  const words=id=='d-turtles'?['Your rudders have company.','A storm has sunk all your ships. It appears a group of sea turtles disabled your rudders.','Days later, one tiny turtle crosses the beach to the sea.']:s.map(q=>q[1]);
  let i=0;
  const step=()=>{clear();hud();stage(art(id,i));say(words[i]);if(i<s.length-1){auto=setTimeout(()=>{i++;step()},(time[i]+(id=='d-turtles'&&i==1?3:0))*1000);btn('Next',()=>{i++;step()},'f hot')}else{say(`${words[i]} Day ${S.day}, ${S.coin.toLocaleString('en-US')} coin.`);btn('Play again',title,'f hot')}};step()}

/* ---- start ---- */
const start=d=>{if(d&&d.S&&d.S.ships&&d.S.ships.length){S=d.S;dock()}else title();frame();document.fonts?.ready.then(()=>{for(const k in pics)delete pics[k]})};
start();
}
