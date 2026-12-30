/* Run Cbus. Club data is in clubs.json: day 0 = Sunday, time = minutes after midnight, season = [first month, last month]. */
{
const $=i=>document.getElementById(i),DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const TAGS=[['fav','My clubs'],['am','Morning'],['pm','Evening'],['drinks','Brewery or bar'],['coffee','Coffee after'],['trail','Trail'],['training','Training'],['walk','Walkers welcome'],['women','Women']];
let CLUBS=[],view='week',on=new Set(),term='',map=null,pins=null,ans={day:'any',vibe:null,area:'any'};
let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem('runcbus-fav')||'[]'))}catch(e){}
const key=c=>c.name+'|'+(c.day??'x')+'|'+(c.season||''),now=new Date(),mins=now.getHours()*60+now.getMinutes();

/* ---- when does a club run? ---- */
const inSeason=(c,m)=>!c.season||(c.season[0]<=c.season[1]?m>=c.season[0]&&m<=c.season[1]:m>=c.season[0]||m<=c.season[1]);
function runsOn(c,d){if(c.hiatus||c.monthly)return false;if(c.date)return d.getDate()===c.date;return c.day===d.getDay()&&inSeason(c,d.getMonth()+1)&&(!c.nth||Math.ceil(d.getDate()/7)===c.nth)}
const clock=t=>[(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0'),t<720?'AM':'PM'];
function when(c){if(c.hiatus)return'On hiatus';if(c.date)return`The ${c.date}th of every month`;if(c.monthly)return c.day==null?'Once a month':`One ${DAYS[c.day]} a month`;if(c.day==null)return'Day varies';
  let s=c.nth?`${c.nth==1?'First':'Third'} ${DAYS[c.day]} of the month`:DAYS[c.day]+'s';if(c.season)s+=`, ${MON[c.season[0]-1]} to ${MON[c.season[1]-1]}`;return s}
const off=c=>c.hiatus||!inSeason(c,now.getMonth()+1);

/* ---- filters ---- */
function has(c,t){return t=='fav'?fav.has(key(c)):t=='am'||t=='pm'?c.part==t:(c.tags||[]).includes(t)}
function show(c){const times=['am','pm'].filter(t=>on.has(t));for(const t of on)if(t!='am'&&t!='pm'&&!has(c,t))return false;if(times.length&&!times.some(t=>has(c,t)))return false;
  return !term||[c.name,c.area,c.where,c.type,c.pace].join(' ').toLowerCase().includes(term)}

/* ---- one club ---- */
const maps=c=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.where);
function link(t,h){const a=el('a','',t);a.href=h;a.target='_blank';a.rel='noopener';return a}
function row(c,o={}){const d=el('details',o.past?'past':''),s=el('summary'),t=el('span','t'+(c.time==null?' v':''));if(c.time!=null){const[a,b]=clock(c.time);t.append(a,' ',el('small','',b))}else t.textContent='Varies';
  const m=el('span');m.append(el('b','',c.name));m.append(el('span','',[o.day?when(c):null,o.day&&off(c)&&!c.hiatus?'not running now':null,c.area||(c.where?null:c.note?'Location to confirm':'Meeting spot varies'),c.dist].filter(Boolean).join(' · ')));
  const st=el('button','star');st.type='button';st.setAttribute('aria-label','Save '+c.name);st.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.500 4.400 1.100 6.300L12 17.400 6.400 20.400l1.100-6.300L3 9.700l6.200-.9z"/></svg>';
  const pr=()=>st.setAttribute('aria-pressed',fav.has(key(c)));pr();st.onclick=e=>{e.preventDefault();e.stopPropagation();const k=key(c);fav.has(k)?fav.delete(k):fav.add(k);pr();try{localStorage.setItem('runcbus-fav',JSON.stringify([...fav]))}catch(x){}};
  s.append(t,m,st);d.append(s);
  d.addEventListener('toggle',()=>{if(!d.open||d.children[1])return;const b=el('div','more'),l=el('dl'),add=(k,v)=>v&&l.append(el('dt','',k),el('dd','',v));
    add('When',when(c));add('Where',c.where||'Check the club’s page');add('Distance',c.dist);add('Pace',c.pace);add('Type',c.type);add('Summer size',c.size&&c.size.replace('<','Under '));add('Cost',c.paid&&'Paid membership');add('Note',c.note);b.append(l);
    const g=el('div','go');if(c.link)g.append(link('Club page',c.link));if(c.where)g.append(link('Directions',maps(c)));if(g.children.length)b.append(g);d.append(b)});
  return d}
const byTime=(a,b)=>(a.time??9999)-(b.time??9999)||a.name.localeCompare(b.name);
const none=s=>el('p','note',s);

/* ---- views ---- */
const week=[...Array(7)].map((_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i));
function drawWeek(){const o=$('week');o.replaceChildren();let total=0;week.forEach((d,i)=>{const L=CLUBS.filter(c=>runsOn(c,d)&&show(c)).sort(byTime);total+=L.length;const gone=c=>i==0&&c.time!=null&&c.time+30<mins;L.sort((a,b)=>gone(a)-gone(b));const s=el('section','day');s.id='d'+i;const h=el('h2','',i==0?'Today':i==1?'Tomorrow':DAYS[d.getDay()]);h.append(el('small','',`${i<2?DAYS[d.getDay()].slice(0,3)+', ':''}${MON[d.getMonth()].slice(0,3)} ${d.getDate()} · ${L.length} ${L.length==1?'run':'runs'}`));s.append(h);
    if(!L.length)s.append(el('p','','Nothing on this day.'));L.forEach(c=>s.append(row(c,{past:gone(c)})));o.append(s)});
  const F=CLUBS.filter(c=>!c.hiatus&&(c.monthly||(c.day==null&&!c.date))&&show(c));if(F.length){const s=el('section','day');const h=el('h2','','No fixed day');h.append(el('small','','Check their page'));s.append(h);F.forEach(c=>s.append(row(c,{day:1})));o.append(s)}
  watch();return total}
function drawAZ(){const o=$('az');o.replaceChildren();const L=CLUBS.filter(show).sort((a,b)=>a.name.localeCompare(b.name)||(a.day??9)-(b.day??9));if(!L.length)o.append(none('No clubs match. Try clearing a filter.'));L.forEach(c=>o.append(row(c,{day:1})))}
function drawMap(){if(!window.L){$('mapnote').textContent='The map couldn’t load. Check your connection and reload the page.';return}
  if(!map){map=L.map('map').setView([40.03,-82.99],10);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);pins=L.layerGroup().addTo(map)}
  map.invalidateSize();pins.clearLayers();const g={};CLUBS.filter(c=>c.at&&show(c)).forEach(c=>(g[c.at]??=[]).push(c));
  for(const k in g){const cs=g[k].sort((a,b)=>(a.day??9)-(b.day??9)||byTime(a,b)),b=el('div');cs.forEach(c=>{const x=el('div');x.append(el('b','',c.name),el('span','',when(c)+(c.time!=null?', '+clock(c.time).join(' '):'')));b.append(x)});const x=el('div');x.append(link('Directions',maps(cs[0])));b.append(x);
    L.marker(cs[0].at,{title:cs.map(c=>c.name).join(', '),icon:L.divIcon({className:'pin',html:String(cs.length),iconSize:[30,30]})}).bindPopup(b,{maxWidth:260}).addTo(pins)}}
const AREAS={any:['Anywhere'],city:['In the city',/Village|Brewery D|Audubon|Short North|Harrison|Downtown|Clintonville|Grandview|Osu|OSU|Mt Vernon|Scioto|Franklinton|Franklin Park|Hilltop|Upper Arl|Bexley/],north:['North',/Lewis|Westerville|Worthington|Powell|Delaware|Dublin|Marysville/],east:['East',/New Alb|Easton|Gahanna|Pickerington|Reynolds|Baltimore|Granville|Bexley/],sw:['South and west',/Hilliard|Grove City|Galloway|Hilltop|Upper Arl|Grandview/]};
const VIBE={drinks:'Run, then a drink',coffee:'Run, then coffee',social:'Just meet people',training:'Get faster',trail:'Dirt and trees',walk:'Walk or run-walk',women:'Run with women'};
function drawFind(){const o=$('find');o.replaceChildren();const ask=(t,k,L)=>{o.append(el('h2','',t));const a=el('div','ans');L.forEach(([v,s])=>{const b=el('button','',s);b.setAttribute('aria-pressed',String(ans[k])==String(v));b.onclick=()=>{ans[k]=v;drawFind()};a.append(b)});o.append(a)};
  ask('What are you after?','vibe',Object.entries(VIBE));ask('Which day?','day',[['any','Any day'],...[1,2,3,4,5,6,0].map(i=>[i,DAYS[i]])]);ask('Which side of town?','area',Object.entries(AREAS).map(([k,v])=>[k,v[0]]));
  if(!ans.vibe)return o.append(none('Pick what you’re after to see your matches.'));
  const vibe=c=>(c.tags||[]).includes(ans.vibe),day=c=>ans.day=='any'||c.day===ans.day,area=c=>ans.area=='any'||AREAS[ans.area][1].test(c.area||'');
  const live=CLUBS.filter(c=>!off(c)&&!c.paid),hit=live.filter(c=>vibe(c)&&day(c)&&area(c)),near=live.filter(c=>vibe(c)&&!hit.includes(c)&&(day(c)||area(c)));
  const sort=(a,b)=>(((a.day??9)-now.getDay()+7)%7)-(((b.day??9)-now.getDay()+7)%7)||byTime(a,b);
  o.append(el('h2','',hit.length?`${hit.length} ${hit.length==1?'club fits':'clubs fit'}`:'Nothing fits all three'));hit.sort(sort).forEach(c=>o.append(row(c,{day:1})));
  if(hit.length<3&&near.length){o.append(el('h2','','Close matches'));near.sort(sort).slice(0,6).forEach(c=>o.append(row(c,{day:1})))}}

/* ---- wiring ---- */
let seen=null;function watch(){seen?.disconnect();seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(+e.target.id.slice(1))}),{rootMargin:'-140px 0px -70% 0px'});document.querySelectorAll('#week .day[id]').forEach(s=>seen.observe(s))}
const mark=i=>[...$('days').children].forEach((b,j)=>b.classList.toggle('on',j==i));
function draw(){({week:drawWeek,az:drawAZ,map:drawMap,find:drawFind})[view]()}
function go(v){view=v;for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.v==v);for(const[i,k]of[['week','week'],['az','az'],['mapv','map'],['find','find']])$(i).hidden=k!=v;$('days').hidden=v!='week';$('q').hidden=$('chips').hidden=v=='find';
  const top=document.querySelector('.bar').offsetTop;if(scrollY>top)scrollTo({top,behavior:'instant'});draw()}
$('tabs').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v)go(v)};
$('q').oninput=e=>{term=e.target.value.trim().toLowerCase();draw()};
TAGS.forEach(([t,s])=>{const b=el('button','',s);b.setAttribute('aria-pressed','false');b.onclick=()=>{on.has(t)?on.delete(t):on.add(t);b.setAttribute('aria-pressed',on.has(t));draw()};$('chips').append(b)});
week.forEach((d,i)=>{const b=el('button','d'+(i?'':' on'),i?DAYS[d.getDay()].slice(0,3):'Today');b.append(el('b','',d.getDate()));b.setAttribute('aria-label',`${DAYS[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()}`);b.onclick=()=>{$('d'+i).scrollIntoView();mark(i)};$('days').append(b)});
fetch('clubs.json').then(r=>r.json()).then(a=>{CLUBS=a;draw();const n=a.filter(c=>runsOn(c,now)).sort(byTime),next=n.find(c=>(c.time??0)>mins);if(next)$('lead').textContent=`Next up: ${next.name}, today at ${clock(next.time).join(' ')}.`}).catch(()=>$('week').append(none('The club list couldn’t load. Reload the page to try again.')));
}
