{
const saved=JSON.parse(document.getElementById('content').textContent);let C=structuredClone(saved);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app'),{animate,inView,stagger}=VENDOR.Motion;
let keep=null;try{keep=localStorage.getItem('motion')}catch{}
const less=matchMedia('(prefers-reduced-motion:reduce)').matches,calm=less&&keep!=='on';document.documentElement.classList.toggle('calm',calm);
/* Springs from Animate UI's motion tokens. */
const SP={press:{type:'spring',stiffness:550,damping:30},pop:{type:'spring',stiffness:400,damping:29},land:{type:'spring',stiffness:280,damping:24},dialog:{type:'spring',stiffness:150,damping:25}};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const split=(s,by=',')=>String(s??'').split(by).map(x=>x.trim()).filter(Boolean),web=u=>/^https:\/\//.test(u||'');
const ALIAS={'Document Intelligence':'Azure Document Intelligence','Azure SQL':'Azure SQL Server'},raw=n=>Object.hasOwn(ICONS,n)?ICONS[n]:ICONS[ALIAS[n]],ico=n=>{const i=raw(n);return i?`<svg class="ic" viewBox="${i[0]}" aria-hidden="true">${i[1]}</svg>`:''};
const out=(u,t,i,c='')=>web(u)?`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${i?ico(i):''}${t}</a>`:'';
const img=n=>/^[a-z]+$/.test(n||'')?n:'solver';
const resumeUrl=()=>/^\/_blob\/[\w-]+$/.test(C.resume)?C.resume:'resume.pdf';
const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
const go=y=>scrollTo({top:y,behavior:calm?'auto':'smooth'}),top0=el=>el.getBoundingClientRect().top+scrollY;

const parts={
who:()=>`<h1>${esc(C.headline)}</h1><p class="lead">${esc(C.intro)}</p><div class="row"><a class="btn go" data-resume href="${resumeUrl()}" target="_blank">Download resume</a><a class="btn" href="#work">See the work</a></div>`,
arc:()=>C.arc.map(a=>`<div class="act"><b>${esc(a.word)}</b><p>${esc(a.text)}</p></div>`).join(''),
proof:()=>C.flagship.map((f,i)=>`<article class="fs" id="work-${i}"><div class="pic"><canvas class="liv" data-img="${img(f.image)}" aria-hidden="true"></canvas><h3 class="rise">${esc(f.title)}</h3></div><div class="sheet"><div><div class="t"><p class="q">${esc(f.problem)}</p><p>${esc(f.built)}</p><div class="tl">${split(f.stack).map(s=>`<span>${ico(s)}${esc(s)}</span>`).join('')}</div>${out(f.link,'See the code','GitHub','btn sm')}</div><div class="demo" data-demo="${esc(f.demo)}"></div></div></div></article>`).join(''),
more:()=>`<h3 class="rise">More work</h3>`+C.more.map((m,i)=>`<article class="mo" id="more-${i}"><canvas class="liv" data-img="${img(m.image)}" aria-hidden="true"></canvas><div><p class="r">${esc(m.result)}</p><h4>${esc(m.title)}</h4><p>${esc(m.text)}</p>${web(m.link)?`<p>${out(m.link,'See the code')}</p>`:''}</div></article>`).join(''),
pin:()=>`<h2>How I got here</h2>`+C.journey.map((j,i)=>`<article class="cp" id="stop-${i}"><span class="yr">${esc(j.when)}</span>${ico(j.place)}<h3>${esc(j.place)}</h3><p class="o">${esc(j.role)}</p><p>${esc(j.text)}</p></article>`).join('')+`<div class="years">${C.journey.map((j,i)=>`<button data-stop="${i}" aria-label="${esc(j.place)}"><span>${esc(j.place)}</span><i></i></button>`).join('')}</div>`,
att:()=>split(C.manifesto,/\s+/).map((w,i)=>`<span data-i="${i}">${esc(w)}</span>`).join(' '),
off:()=>`<svg viewBox="0 0 200 116" aria-hidden="true"><rect x="34" y="6" width="132" height="88" rx="9"/><path class="lap" d="M12 107H188"/><path class="ax" d="M50 22V82H152"/><path class="loss" pathLength="1" d="M50 24C54 38 56 50 61 49S67 45 71 55 77 65 82 62 88 61 93 68 101 74 107 71 115 73 122 76 138 78 150 78"/><circle r="4.5"/></svg><p>${esc(C.offclock)}</p>`,
fil:()=>['Everything',...C.skills.map(s=>s.group)].map((g,i)=>`<button data-f="${i-1}" aria-pressed="${!i}">${esc(g)}</button>`).join(''),
globe:()=>C.skills.flatMap((s,g)=>split(s.items).map(i=>`<button data-g="${g}" data-q="${esc(i)}">${ico(i)}${esc(i)}</button>`)).join(''),
ce:()=>C.certs.map(s=>`<div>${ico(s.by)}<h3>${esc(s.by)}</h3>${split(s.items,'\n').map(i=>`<p>${esc(i)}</p>`).join('')}</div>`).join(''),
con:()=>`<h2 class="rise">${esc(C.contactTitle)}</h2><p>${esc(C.contactText)}</p><a class="mail" href="mailto:${esc(C.email)}">${esc(C.email)}</a>`,
end:()=>`<span>${esc(C.name)}, ${esc(C.place)}</span>${out(C.github,'GitHub','GitHub')}${out(C.linkedin,'LinkedIn','LinkedIn')}${out(C.kaggle,'Kaggle Notebooks Master')}${out(C.hackerrank,'5-star Python','HackerRank')}`
};
app.innerHTML=`<canvas id="world" aria-hidden="true"></canvas><nav class="top" aria-label="Main"><div class="in"><a class="home" href="#top" title="Back to the top"><b></b></a><a class="hid" href="#work">Work</a><a class="hid" href="#journey">Journey</a><a class="hid" href="#skills">Skills</a><a href="#contact">Contact</a><button class="btn sm" id="askme">Ask</button></div><div class="bar0"></div></nav>
<header class="hero intro" id="top"><div class="labs" aria-hidden="true"></div><div class="who" data-p="who"></div><div class="askbar">${Avatar.html()}<div><p class="hint">Every glowing point is a job, a project or a tool. Drag to turn it, click to explore, or ask a question.</p><form class="ask"><input id="q" autocomplete="off" aria-label="Ask about my work" placeholder="Ask my work anything"><button class="btn go">Ask</button></form><div class="sug"></div></div></div></header>
<main><section class="arc"><div data-p="arc"></div></section>
<section id="work"><div class="wrap head"><h2 class="rise">Four systems I built</h2><p>Client names and private details are left out. Each one comes with a small version you can try.</p></div><div data-p="proof"></div><div class="wrap more" data-p="more"></div></section>
<section class="trip" id="journey"><div class="pin" data-p="pin"></div></section>
<section class="mind wrap" id="mind"><p class="att" data-p="att"></p><p>Hover or tap a word to see what it pays attention to. The weights are for show. The sentence isn't.</p><div class="off" data-p="off"></div></section>
<section class="sk wrap" id="skills"><h2 class="rise">What I build with</h2><div class="fil" data-p="fil"></div><div class="globe" data-p="globe"></div><h2 class="sub rise">Certified by</h2><div class="ce" data-p="ce"></div></section>
<section class="con" id="contact"><div class="wrap"><div class="g"><div data-p="con"></div><div>${Avatar.html('',true)}<form class="card" id="write"><label>Your name<input id="from" autocomplete="name" maxlength="100"></label><label id="mailbox" hidden>Your email<input id="reply" type="email" autocomplete="email" maxlength="254"></label><label>Message<textarea id="msg" rows="4" maxlength="4000"></textarea></label><label hidden>Website<input id="website" tabindex="-1" autocomplete="off"></label><div class="row"><button class="btn go" id="send">Open in email app</button><button type="button" class="btn" id="copy">Copy my address</button></div><p role="status" id="note"></p></form></div></div><footer class="end" data-p="end"></footer></div></section></main>`;

/* ---------- knowledge graph, built from the content ---------- */
let engine,G,world,living;
function graph(){
  const nodes=[],edges=[],id={};const add=(k,o)=>{if(id[k]===undefined){id[k]=nodes.length;nodes.push(o)}return id[k]},ln=(a,b)=>{if(a!==undefined&&b!==undefined&&a!==b&&!edges.some(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a))edges.push([a,b])};
  add('me',{t:C.name,kind:'Me',r:.27,heat:.95,text:C.intro,go:'#top',big:1});
  C.journey.forEach((j,i)=>{if(/turn/i.test(j.place)||/school/i.test(j.when))return;const ed=/tech/i.test(j.place);const n=add('j'+j.place.toLowerCase(),{t:j.place,icon:raw(j.place),kind:ed?'Degree':'Company',r:ed?.17:.23,heat:ed?.6:raw(j.place)?.34:.78,text:`${j.role}, ${j.when}. ${j.text}`,go:'#stop-'+i,big:1});ln(0,n)});
  const proj=(p,i,k)=>{const n=add(k+i,{t:p.short||p.title,kind:'Project',r:k==='w'?.17:.125,heat:k==='w'?.7:.55,text:p.built||p.text,go:(k==='w'?'#work-':'#more-')+i,big:k==='w'});const c=id['j'+(p.at||'').toLowerCase()];ln(c??0,n);split(p.stack).forEach(s=>ln(n,tool(s)));split(p.with).forEach(s=>ln(n,add('p'+s.toLowerCase(),{t:s,kind:'Collaborator',r:.16,heat:.88,text:`Built ${p.short||p.title} together with ${C.name}.`,go:(k==='w'?'#work-':'#more-')+i,big:1})))};
  const tool=s=>add('t'+s.toLowerCase(),{t:s,kind:'Tool',r:.112,heat:.3,icon:raw(s),text:'',q:s});
  C.flagship.forEach((p,i)=>proj(p,i,'w'));C.more.forEach((p,i)=>proj(p,i,'m'));
  C.skills.forEach(g=>split(g.items).forEach(s=>{const n=tool(s);if(!edges.some(e=>e.includes(n)))ln(0,n)}));
  C.certs.forEach(c=>{const o={t:c.by,kind:'Certification',r:.13,heat:.48,icon:raw(c.by),text:split(c.items,'\n').join('. ')+'.',go:'#skills'},t=id['t'+c.by.toLowerCase()];
    if(t!==undefined){id['c'+c.by]=t;Object.assign(nodes[t],o,{kind:'Tool and certification'})}ln(0,add('c'+c.by,o))}); // a tool that is also a certification is one dot
  return{nodes,edges,id};
}
const docs=()=>buildDocs(C);
const word=()=>C.name.toUpperCase();
function render(){
  $('nav b').textContent=C.name;
  for(const el of $$('[data-p]')){const h=parts[el.dataset.p]();if(el._h===h)continue;const first=!el._h;el.innerHTML=h;el._h=h;const p=el.dataset.p;if(p==='proof')demos();if(p==='proof'||p==='more')pics();if(p==='pin')trackSize();if(p==='globe')ball();rise(el,!first)}
  engine=new Engine(docs());const k=JSON.stringify([C.name,C.flagship,C.more,C.journey,C.skills,C.certs]);if(render.k!==k){render.k=k;G=graph();labels();if(world){world.scene.remove(world.g);world.graph=G;world.net()}}
}

/* ---------- motion ---------- */
function rise(root,now){$$('.rise',root).forEach(h=>{if(h._r)return;h._r=1;const s=h.textContent;h.innerHTML=split(s,/\s+/).map(w=>`<span class="w"><i>${esc(w)}</i></span>`).join(' ');const w=$$('i',h);if(calm||now)return;animate(w,{y:'112%',rotate:7},{duration:0});inView(h,()=>{animate(w,{y:['112%','0%'],rotate:[7,0]},{delay:stagger(.055),...SP.land,damping:22,stiffness:170})},{amount:.35})})}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.sug button,.fil button,.chips button,.pen');if(!b||calm)return;animate(b,{scale:.94},SP.press);const up=()=>{animate(b,{scale:1},SP.press);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
if(!calm&&matchMedia('(hover:hover)').matches)document.addEventListener('pointermove',e=>{const m=e.target.closest?.('.mo,.ce>div');if(tilt.el&&tilt.el!==m){animate(tilt.el,{rotateX:0,rotateY:0,scale:1},SP.land);const it=$('.liv',tilt.el)?._it;if(it)it.hov=false}tilt.el=m;if(m){const r=m.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;animate(m,{rotateY:x*13,rotateX:-y*13,scale:1.025},SP.pop);const it=$('.liv',m)?._it;if(it){it.hov=true;it.mx=x*2;it.my=y*2}}});
const tilt={el:null};

/* ---------- demos and living pictures ---------- */
const demoIO=new IntersectionObserver(es=>es.forEach(e=>e.target._d?.[e.isIntersecting&&!document.hidden?'start':'stop']()),{threshold:.15});
function demos(){demoIO.disconnect();$$('[data-demo]').forEach(b=>{b._d?.stop();const m=DEMOS[b.dataset.demo];if(m){b._d=m(b,calm,C);demoIO.observe(b)}else b.remove()})}
const picIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.target._it)e.target._it.on=e.isIntersecting}),{rootMargin:'120px'});
function pics(){if(!living)return;living.clear();picIO.disconnect();$$('.liv').forEach(c=>{const old=c._it;living.add(c,c.dataset.img);if(old)c._it.re=old.re;picIO.observe(c)})}

/* ---------- hero: labels, turning, clicking ---------- */
const hero=$('.hero'),labs=$('.labs');let drag=null,hov=-1;
function labels(){labs.innerHTML=G.nodes.map(d=>`<span class="lab${d.kind==='Me'||d.kind==='Company'?' big':''}" style="opacity:0">${esc(d.t)}</span>`).join('')}
function place(){
  const show=world.stage>.8&&world.stage<1.35,used=[],act=world.sel>=0||world.hits,sm=world.W<900;
  const pr=i=>i===hov?9:i===world.sel?8:world.hits?.has(i)?7:G.nodes[i].kind==='Company'?5:G.nodes[i].kind==='Me'?6:G.nodes[i].big?4:1;
  const who=$('.who').getBoundingClientRect(),bar=$('.askbar').getBoundingClientRect(),pan=panel?.getBoundingClientRect(),hid=hero.classList.contains('busy')&&!sm;
  G.nodes.map((_,i)=>i).sort((a,b)=>pr(b)-pr(a)).forEach(i=>{const l=labs.children[i];if(!l)return;const n=G.nodes[i],want=show&&(i===hov||(act?world.lw[i]>1:n.big&&(!sm||n.kind!=='Degree')));if(!want){l.style.opacity=0;return}
    const s=world.screen(i),w=l._w||(l._w=l.offsetWidth),r=n.r*world.H*.16,x=s.x-w/2,y=s.y+r*.62+4;
    const inn=(b,p=6)=>b&&x+w>b.left-p&&x<b.right+p&&y+20>b.top-p&&y<b.bottom+p;let ok=x>4&&x+w<world.W-4&&y>70&&!inn(bar)&&!inn(pan)&&(hid||!inn(who,2));if(ok&&i!==hov&&used.some(u=>Math.abs(u[1]-y)<22&&x<u[0]+u[2]+8&&u[0]<x+w+8))ok=false;if(ok)used.push([x,y,w]);
    l.style.transform=`translate(${x}px,${y}px)`;l.style.opacity=ok?1:0});
}
const ui=e=>e.target.closest('a,button,input,form');
hero.addEventListener('pointermove',e=>{if(!world)return;if(drag){world.dy=drag.a+(e.clientX-drag.x)*.006;world.dx=clamp(drag.b+(e.clientY-drag.y)*.004,-1,1);drag.m=Math.max(drag.m,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));return}if(e.pointerType==='mouse'){hov=ui(e)?-1:world.pick(e.clientX,e.clientY);hero.classList.toggle('hit',hov>=0)}});
hero.addEventListener('pointerdown',e=>{if(!world||ui(e))return;drag={x:e.clientX,y:e.clientY,a:world.dy||0,b:world.dx||0,m:0};if(e.pointerType==='mouse')hero.setPointerCapture(e.pointerId);hero.classList.add('grab')});
const drop=e=>{hero.classList.remove('grab');if(drag&&drag.m<7&&e.type==='pointerup'){const i=world.pick(e.clientX,e.clientY);if(i>=0)openNode(i);else if(panel)shutAns();else world.pulse=0}drag=null};hero.addEventListener('pointerup',drop);hero.addEventListener('pointercancel',drop);
addEventListener('pointermove',e=>{if(world&&e.pointerType==='mouse'){world.mx=e.clientX/innerWidth*2-1;world.my=e.clientY/innerHeight*2-1}},{passive:true});

/* ---------- the panel: node details, or the agent at work ---------- */
const IDEAS=['How does he stop hallucinations?','Has he shipped agents to production?','Where has he worked?','What does he do for fun?','How do I hire him?'];
$('.sug').innerHTML=IDEAS.map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('');
let panel=null,run=0;const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
function shell(title,mid=''){const fresh=!panel;if(fresh){panel=document.createElement('aside');panel.className='ans';panel.setAttribute('aria-label','Details');document.body.append(panel)}
  panel.innerHTML=`<header>${Avatar.html()}<h2></h2><button class="x" aria-label="Close">&times;</button></header><div class="lg"${mid?'':' hidden'}>${mid}</div><div class="txt" aria-live="polite"></div><footer></footer>`;$('h2',panel).textContent=title;$('.x',panel).onclick=shutAns;hero.classList.add('busy');if(fresh&&!calm)animate(panel,{opacity:[0,1],y:[46,0],scale:[.9,1],filter:['blur(8px)','blur(0px)']},SP.land);return $('.txt',panel)}
function shutAns(){run++;Avatar.set('happy');const p=panel;panel=null;hero.classList.remove('busy');if(world){world.sel=-1;world.hits=null;world.relight()}if(!p)return;if(calm)p.remove();else animate(p,{opacity:0,y:24,scale:.96},{duration:.18}).then(()=>p.remove())}
function openNode(i){run++;Avatar.set('happy');const n=G.nodes[i],nb=[...world.adj[i]];if(world){world.hits=null;world.focus(i);world.pulse=0}
  const b=shell(n.t);if(n.kind==='Collaborator')$('.av',panel).remove();const text=n.text||(n.kind==='Tool'&&nb.some(k=>G.nodes[k].kind==='Project')?'I used this in the projects below.':n.kind==='Tool'?'Part of my toolkit.':'');
  b.innerHTML=`<p>${esc(text)}</p><div class="chips">${nb.map(k=>`<button data-node="${k}">${G.nodes[k].icon?`<svg class="ic" viewBox="${G.nodes[k].icon[0]}">${G.nodes[k].icon[1]}</svg>`:''}${esc(G.nodes[k].t)}</button>`).join('')}</div>${n.go&&n.go!=='#top'?`<p><button class="btn sm go" data-go="${n.go}">Take me there</button></p>`:''}`;
  $('footer',panel).textContent=`${n.kind}, connected to ${nb.length} ${nb.length===1?'thing':'things'}.`;if(!calm)animate($$('.chips button',b),{opacity:[0,1],scale:[.7,1]},{delay:stagger(.025),...SP.pop})}
/* A small state machine in the style of LangGraph: each step returns the name of the next one. */
const LG={route:[44,38,'Route'],retrieve:[142,38,'Retrieve'],grade:[240,38,'Grade'],answer:[346,20,'Answer'],decline:[346,58,'Decline'],rewrite:[191,92,'Rewrite']};
const LE={'route>retrieve':'M80,38H104','retrieve>grade':'M182,38H206','grade>answer':'M274,34C292,34 292,20 308,20','grade>decline':'M274,42C292,42 292,58 306,58','grade>rewrite':'M240,56C240,84 236,92 228,92','rewrite>retrieve':'M154,92C146,92 142,84 142,56'};
const lgSvg=`<svg viewBox="0 0 390 114" role="img" aria-label="The agent's steps">${Object.entries(LE).map(([k,d])=>`<path data-e="${k}" d="${d}"/>`).join('')}${Object.entries(LG).map(([k,[x,y,t]])=>`<g data-n="${k}"><rect x="${x-37}" y="${y-17}" width="74" height="34" rx="10"/><text x="${x}" y="${y+5}">${t}</text></g>`).join('')}</svg><p></p>`;
const STEP={
 route(s){s.where=/\bwhere\b.*\b(work|job)|\bcompan(y|ies)\b|\bcareer\b|\bemployers?\b/i.test(s.q);s.say=s.where?'This is about companies. Using the journey.':'This needs a search.';return'retrieve'},
 async retrieve(s){const live=!s.where&&!s.tries&&await remote(s.q);if(live){s.live=live;s.r={score:[],hits:live.hits,terms:engine.search(s.q,5,true).terms};s.say=`Found ${live.hits.length} related ${live.hits.length===1?'piece':'pieces'} of my work.`;return'grade'}
  const t=performance.now();if(s.where){const js=engine.docs.map((d,i)=>({d,i})).filter(x=>x.d.kind==='journey'&&/company/.test(x.d.tags)&&!/turn/i.test(x.d.title)).reverse();s.r={score:[],hits:js.map(x=>({i:x.i,s:1})),terms:{}}}else s.r=engine.search(s.q,5,s.tries>0);s.ms=(s.ms||0)+performance.now()-t;s.say=`Found ${s.r.hits.length} matching ${s.r.hits.length===1?'piece':'pieces'} of my work.`;return'grade'},
 grade(s){if(s.live){s.say=s.r.hits.length?'Close enough in meaning. Writing an answer.':'Nothing here is close, so I won\'t guess.';return s.r.hits.length?'answer':'decline'}if(s.r.hits.length&&(s.where||s.r.hits[0].s>.13)){s.say='Good enough to answer from.';return'answer'}if(!s.tries){s.say='Too weak. Trying other words.';return'rewrite'}s.say='Nothing solid here, so I won\'t guess.';return'decline'},
 rewrite(s){s.tries=1;const w=[...new Set(tok(s.q).flatMap(t=>SYN[t]||SYN[t+'s']||SYN[t+'ped']||[]))].slice(0,4);s.say=w.length?`Also looking for: ${w.join(', ')}.`:'No better words for this one.';return'retrieve'}
};
function lines(s){const all=s.where;return s.r.hits.slice(0,all?5:3).map((h,n)=>{const d=engine.docs[h.i],ss=d.text.split(/(?<=[.?!])\s+(?=[A-Z])/);if(all)return[`${d.title}: ${ss[0]}`,n];const sc=x=>tok(x).reduce((a,t)=>a+(s.r.terms[t]||0),0),best=ss.map((x,i)=>({s:x,i,v:sc(x)+(i===0?(n?.9:.3):0)})).sort((a,b)=>b.v-a.v).slice(0,n?1:2).sort((a,b)=>a.i-b.i);return[best.map(b=>b.s).join(' '),n]})}
/* The Worker's half: search by meaning, then a small open LLM. Without it (or if it fails) the search above answers. */
let noWorker=false;
async function remote(q){
  if(noWorker)return null;const stopper=new AbortController(),slow=setTimeout(()=>stopper.abort(),8000);
  try{const r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:q.slice(0,300)}),signal:stopper.signal}),type=r.headers.get('content-type')||'';
    if(r.status===404||r.status===405)noWorker=true;if(!r.ok)return null;
    const sse=type.includes('event-stream');if(!sse&&!type.includes('json'))return null;
    const hits=sse?JSON.parse(r.headers.get('x-hits')):(await r.json()).hits;if(!Array.isArray(hits)||hits.some(h=>!engine.docs[h.i]))return null;
    return{hits,body:sse?r.body:null,stop:()=>stopper.abort()}}
  catch{return null}finally{clearTimeout(slow)}
}
const source=(s,n)=>{const u=document.createElement('sup');u.innerHTML=`<button data-go="${engine.docs[s.r.hits[n].i].href}" aria-label="Source ${n+1}">${n+1}</button>`;return u};
/* Shows the answer as it arrives. Text goes in as text, never as HTML, and [1] becomes a source button. */
function show(s,box,text){box.replaceChildren(...text.replace(/\*\*|\[[\d,\s]*$/g,'').split(/\n+/).filter(t=>t.trim()).map(t=>{const p=document.createElement('p');for(const part of t.split(/(\[\d+(?:\s*,\s*\d+)*\])/)){const m=/^\[([\d,\s]+)\]$/.exec(part);if(!m){p.append(part);continue}for(const n of m[1].split(','))if(s.r.hits[n-1])p.append(source(s,n-1))}return p}))}
async function write(s,box,gone){
  let text='',buf='',slow;const NO='NO_ANSWER',rd=s.live.body.pipeThrough(new TextDecoderStream()).getReader();box.setAttribute('aria-busy','true');
  try{for(;;){clearTimeout(slow);slow=setTimeout(s.live.stop,12000);const{value,done}=await rd.read();if(gone()){s.live.stop();return'gone'}if(done)break;buf+=value;const ls=buf.split('\n');buf=ls.pop();
      for(const l of ls){if(!l.startsWith('data:'))continue;const d=l.slice(5).trim();if(d==='[DONE]')continue;const j=JSON.parse(d);text+=j.response??j.choices?.[0]?.delta?.content??''}
      const t=text.trimStart();if(t.includes(NO)){s.live.stop();return'none'}if(t&&!NO.startsWith(t.slice(0,NO.length)))show(s,box,t)}}
  catch{if(gone())return'gone';text=''}finally{clearTimeout(slow);box.removeAttribute('aria-busy')}
  if(!text.trim()){box.replaceChildren();return'failed'}show(s,box,text+' ');return'ok'
}
async function ask(q){
  q=q.trim();if(!q)return;Avatar.set('think');const me=++run,box=shell(q,lgSvg),lg=$('.lg',panel),s={q,tries:0};if(world){world.sel=-1;world.hits=null;world.pulse=0;world.relight()}
  let at='route',prev=null;
  while(true){
    $$('.now',lg).forEach(n=>n.classList.replace('now','past'));$$('.run',lg).forEach(n=>n.classList.remove('run'));if(prev)$(`[data-e="${prev}>${at}"]`,lg)?.classList.add('run');const g=$(`[data-n=${at}]`,lg);g.classList.remove('past');g.classList.add('now');if(!calm)animate($('rect',g),{scale:[.7,1]},SP.pop);
    if(at==='answer'||at==='decline')break;const nx=await STEP[at](s);if(me!==run){s.live?.stop();return}$('p',lg).textContent=s.say;if(at==='retrieve'&&world&&s.r.hits.length){world.hits=new Set(s.r.hits.slice(0,s.where?5:3).map(h=>G.id[engine.docs[h.i].node]??0));world.pulse=0;world.relight()}
    await wait(s.live?260:at==='route'?520:760);if(me!==run){s.live?.stop();return}prev=at;at=nx}
  let wrote=false;Avatar.set(at==='decline'?'sad':'talk',at==='decline'?5000:0);
  if(at==='answer'&&s.live){const r=await write(s,box,()=>me!==run);if(me!==run)return;
    if(r==='none'){$$('.now,.run',lg).forEach(n=>n.classList.remove('now','run'));$('[data-e="grade>decline"]',lg).classList.add('run');$('[data-n=decline]',lg).classList.add('now');at='decline';Avatar.set('sad',5000)}else wrote=r==='ok'}
  $('p',lg).textContent=at==='answer'?(wrote?'Answered from the sources below.':s.tries?'Answered after one rewrite.':'Answered on the first try.'):'Declined. No source, no answer.';
  if(at==='decline'){if(world){world.hits=null;world.relight()}box.innerHTML=`<p>I don't have anything on that, and I won't make something up.</p><p>Ask about agents, RAG, cost, education or certifications, or <a href="#contact">write to me</a>.</p>`}
  else{const ls=wrote?s.r.hits:lines(s),cite=(p,n)=>p.append(source(s,n));
    if(!wrote)for(const[t,n]of ls){const p=document.createElement('p');box.append(p);for(const w of t.split(/(?<=\s)/)){p.append(w);await wait(22);if(me!==run)return}cite(p,n)}
    const u=document.createElement('ul');u.className='src';u.innerHTML=s.r.hits.slice(0,ls.length).map((h,n)=>`<li><button data-go="${engine.docs[h.i].href}"><span>${n+1}</span><span>${esc(engine.docs[h.i].title)}</span><i style="width:${Math.max(18,Math.round(100*h.s/s.r.hits[0].s))}%"></i></button></li>`).join('');box.append(u)}
  if(at==='answer')Avatar.set('happy');
  $('footer',panel).textContent=s.live?(at==='decline'?'':wrote?'Written by a small open model from the sources above. It can make mistakes, so check the source.':'Quoted from this page.'):`Real steps, slowed down so you can follow. The search took ${s.ms<.1?'under 0.1':s.ms.toFixed(1)} ms in your browser, and answers are only quoted from this page.`;
}
$('.ask').onsubmit=e=>{e.preventDefault();ask($('#q').value);if(innerWidth<900)$('#q').blur()};
$('#askme').onclick=()=>{go(0);$('#q').focus({preventScroll:true})};
const jump=h=>{const el=$(h);if(!el)return;const s=/^#stop-(\d+)/.exec(h);if(s&&!trip.classList.contains('flat'))go(top0(trip)+(+s[1]+.02)/(C.journey.length-1)*(trip.offsetHeight-innerHeight)*.94);else if(/^#more/.test(h))el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});else go(top0(el)-(/^#(work-|contact|mind)/.test(h)?0:40))};
document.addEventListener('click',e=>{const t=e.target,q=t.closest('[data-q]'),g=t.closest('[data-go]'),n=t.closest('[data-node]'),s=t.closest('[data-stop]'),a=t.closest('a[href^="#"]');if(q&&!ballDrag){if(q.closest('.sug'))$('#q').value=q.dataset.q;ask(q.dataset.q)}if(g){jump(g.dataset.go);if(innerWidth<900)shutAns()}if(n)openNode(+n.dataset.node);if(s)jump('#stop-'+s.dataset.stop);if(a){e.preventDefault();jump(a.getAttribute('href'))}});

/* ---------- scroll: camera, words, pictures, journey ---------- */
const trip=$('#journey'),arc=$('.arc');let cps=[],yrs=[],marks=[];
function trackSize(){trip.classList.toggle('flat',calm);cps=$$('.cp');yrs=$$('.years button');trip.style.height=calm?'auto':(C.journey.length*82+100)+'svh';marks=[]}
function measure(){const a=top0(arc),ah=arc.offsetHeight-innerHeight,w=top0($('#work')),m=top0($('.more')),t=top0(trip),th=trip.offsetHeight,mi=top0($('#mind')),mh=$('#mind').offsetHeight,sk=top0($('#skills')),sh=$('#skills').offsetHeight,h=innerHeight;
  marks=[[0,1],[h*.62,1],[a+ah*.02,2],[a+ah*.27,2],[a+ah*.38,3],[a+ah*.6,3],[a+ah*.71,4],[a+ah,4],[w+h*.1,5],[m,5],[m+$('.more').offsetHeight-h*.7,5],[t-h*.1,6],[t+th-h*1.1,6],[mi-h*.1,7],[mi+mh-h*.8,7],[sk+h*.05,8],[sk+sh-h*.9,8],[top0($('#contact'))-h*.15,9]];measure.h=document.documentElement.scrollHeight}
function scrolled(){
  const y=scrollY,h=innerHeight;if(!marks.length||measure.h!==document.documentElement.scrollHeight)measure();
  $('nav.top').classList.toggle('on',y>40);$('.bar0').style.transform=`scaleX(${clamp(y/(measure.h-h))})`;
  if(world&&introDone){let s=marks.at(-1)[1];for(let i=0;i<marks.length-1;i++){const[a,b]=marks[i],[c,d]=marks[i+1];if(y<c){s=b+(d-b)*clamp((y-a)/Math.max(1,c-a));break}}world.want=s}
  const ap=clamp((y-top0(arc))/(arc.offsetHeight-h)),acts=$$('.act'),n=acts.length;acts.forEach((el,i)=>{const d=ap*(n-.12)-i-.42,z=d<0?1+d*.62:1+d*d*9,o=calm?1:clamp(d<0?(d+.5)*4.2:1-(d-.2)*4.2);el.style.opacity=o;el.style.transform=`scale(${calm?1:Math.max(.2,z)})`;el.style.visibility=o>.01?'visible':'hidden'});
  $$('.fs').forEach(f=>{const r=f.getBoundingClientRect();if(r.top<h&&r.bottom>0){f.firstElementChild.style.setProperty('--k',calm?0:clamp(r.top/h*1.05).toFixed(3));const s=f.lastElementChild.getBoundingClientRect().top/h,c=f._c||(f._c=$('.pic h3',f)),o=clamp((s-.5)/.32);c.style.opacity=o;c.style.transform=`translateY(${(1-o)*-9}vh)`}});
  if(cps.length&&!calm){const p=clamp((y-top0(trip))/(trip.offsetHeight-h)/.94),f=p*(cps.length-1),W=innerWidth;cps.forEach((c,i)=>{const e=i-f,near=Math.round(f),hold=Math.sign(e)*Math.max(0,Math.abs(e)-.16)*1.19;const d=hold,o=d>0?clamp(1.15-d*.42):clamp(1+d*2.6);if(o<=0||d>2.8){c.style.visibility='hidden';return}const s=d>0?1/(1+d*1.15):1+d*d*3.2-d*.5,side=(i%2?1:-1)*Math.min(300,W*.2),x=side*(d>0?Math.min(2.1,d*1.75):-d*1.4),yy=d>0?-Math.min(1,d)*h*.17-d*18:-d*70;c.style.visibility='visible';c.style.opacity=o;c.style.zIndex=20-Math.round(d*4);c.style.pointerEvents=Math.abs(e)<.5?'auto':'none';c.style.transform=`translate(-50%,-50%) translate3d(${x}px,${yy}px,0) scale(${s})`});
    yrs.forEach((b,i)=>{b.lastElementChild.style.setProperty('--f',clamp(f-i+1));b.setAttribute('aria-current',Math.round(f)===i)})}
}
addEventListener('scroll',scrolled,{passive:true});addEventListener('resize',()=>{marks=[];world?.size();scrolled()});

/* ---------- skills globe ---------- */
const globe=$('.globe');let pts=[],gx=.3,gy=0,vx=0,vy=.004,gd=null,ballDrag=false,fil=-1,gOn=false;
function ball(){const b=$$('button',globe);pts=b.map((el,i)=>{const y=1-2*(i+.5)/b.length,r=Math.sqrt(1-y*y),a=i*2.39996;return{el,x:Math.cos(a)*r,y,z:Math.sin(a)*r,f:1}})}
function spin(dt){if(!gOn||!pts.length)return;const w=globe.clientWidth,R=Math.min(w*.4,globe.clientHeight*.42,430),Ry=Math.min(globe.clientHeight*.42,R*1.25);if(!gd){vy+=((calm?0:.0045)-vy)*.03;vx*=.95;gy+=vy;gx+=vx+(.3-gx)*.01}const cy=Math.cos(gy),sy=Math.sin(gy),cx=Math.cos(gx),sx=Math.sin(gx);
  for(const p of pts){const x=cy*p.x+sy*p.z,z0=-sy*p.x+cy*p.z,y=cx*p.y-sx*z0,z=sx*p.y+cx*z0,on=fil<0||+p.el.dataset.g===fil;p.f+=((on?1:0)-p.f)*.12;const s=(.52+.3*(z+1))*(w<700?.8:1)*(.72+.36*p.f*(fil<0?.78:1));const m=Math.max(0,innerWidth/2-8-(p.w||(p.w=p.el.offsetWidth))*s/2);p.el.style.transform=`translate(-50%,-50%) translate(${clamp(x*R,-m,m)}px,${y*Ry}px) scale(${s})`;p.el.style.opacity=clamp((.22+.42*(z+1))*(.12+.88*p.f)+(on&&fil>=0?.35:0));p.el.style.zIndex=Math.round(z*50+50+(on?20:0))}}
globe.addEventListener('pointerdown',e=>{gd={x:e.clientX,y:e.clientY,m:0};ballDrag=false});addEventListener('pointermove',e=>{if(!gd)return;const dx=e.clientX-gd.x,dy=e.clientY-gd.y;gd.m+=Math.abs(dx)+Math.abs(dy);if(gd.m>8)ballDrag=true;vy=dx*.005;vx=-dy*.004;gy+=vy;if(e.pointerType==='mouse')gx=clamp(gx+vx,-1.2,1.2);gd.x=e.clientX;gd.y=e.clientY});addEventListener('pointerup',()=>{gd=null;setTimeout(()=>ballDrag=false,0)});addEventListener('pointercancel',()=>gd=null);
new IntersectionObserver(e=>gOn=e[0].isIntersecting).observe(globe);
$('.fil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fil=+b.dataset.f;$$('.fil button').forEach(x=>x.setAttribute('aria-pressed',x===b));vy=.05;if(world)world.pulse=0});

/* ---------- attention sentence ---------- */
const low=/^(i|to|the|a|an|it|is|of|then|with|until|why|because|for|and|back|down|someone|else|get|go)$/i;
const attend=i=>{const s=$$('.att span');s.forEach((x,k)=>{x.style.textShadow='';if(i<0){x.style.background='';x.style.color='';return}const w=x.textContent.replace(/\W/g,''),d=Math.abs(k-i);let v=k===i?1:(low.test(w)?.12:.42)*(.55+.45*Math.exp(-d/6))+(((k*31+i*17)%23)/23)*(low.test(w)?.08:.42);x.style.background=v>.2?magma(v*.88):'';if(v>.2)x.style.textShadow='none';x.style.color=v>.68?'#1d0716':''})};
const att=$('.att');att.addEventListener('pointerover',e=>{const s=e.target.closest('span');if(s)attend(+s.dataset.i)});att.addEventListener('pointerleave',()=>attend(-1));att.addEventListener('click',e=>{const s=e.target.closest('span');if(s)attend(+s.dataset.i)});
let shown=false;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!shown){shown=true;o.disconnect();const n=$$('.att span').findIndex(s=>/understand/.test(s.textContent));attend(n<0?5:n)}},{threshold:.6}).observe(att);

/* ---------- contact and resume ---------- */
const from=$('#from'),msg=$('#msg'),note=$('#note');
let direct=false; // true once the Worker says it can send email; otherwise the button opens the visitor's email app
const mailto=()=>`mailto:${C.email}?subject=${encodeURIComponent('Hello from '+(from.value.trim()||'your portfolio'))}&body=${encodeURIComponent(msg.value)}`;
const openMail=()=>{location.href=mailto();note.textContent=`If nothing opens, write to ${C.email}.`};
const seen=new IntersectionObserver(async([e])=>{if(!e.isIntersecting)return;seen.disconnect();
  try{const r=await fetch('/api/contact');direct=r.ok&&(await r.json()).ready===true}catch{}
  if(direct){$('#mailbox').hidden=false;from.required=msg.required=$('#reply').required=true;$('#send').textContent='Send message'}},{rootMargin:'600px'});seen.observe($('#write'));
$('#write').onsubmit=async e=>{e.preventDefault();if(!direct)return openMail();
  const b=$('#send'),to=$('#reply').value.trim();if(b.disabled)return;b.disabled=true;b.textContent='Sending';note.textContent='';
  try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:from.value,email:to,message:msg.value,website:$('#website').value})});
    if(r.ok){msg.value='';note.textContent=`Sent. The reply will come to ${to}.`}
    else if(r.status===400||r.status===429)note.textContent=(await r.json()).error;
    else throw 0}
  catch{note.textContent=`That did not send. Your message is still here. You can also write to ${C.email}.`}
  b.disabled=false;b.textContent='Send message'};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(C.email);note.textContent='Address copied.'}catch{note.textContent=`Copy it from here: ${C.email}`}};
let dl=null;use('downloads').then(d=>dl=d);
document.addEventListener('click',async e=>{const a=e.target.closest('[data-resume]');if(!a||!dl)return;e.preventDefault();const t=a.textContent;
  try{const r=await fetch(resumeUrl());if(!r.ok)throw 0;await dl.save({filename:C.name.replace(/\W+/g,'_')+'_Resume.pdf',data:await r.blob()})}catch(x){if(x===0){a.textContent='Resume not available yet';setTimeout(()=>a.textContent=t,2500)}}});

/* ---------- editor, owner only ---------- */
const T='t',A='a',D={opts:Object.keys(DEMOS)},I={opts:['solver','memory','repair','router','assistant','copilot','briefing','forecast','attrition','spelling','anomaly']};
const schema={
 'Intro and links':{name:['Name',T],role:['Job title',T],place:['Location',T],headline:['Landing headline',A],intro:['Introduction',A],email:['Email',T],github:['GitHub link',T],linkedin:['LinkedIn link',T],kaggle:['Kaggle link',T],hackerrank:['HackerRank link',T]},
 'Predict, generate, act':{arc:['Step',{word:['Big word',T],text:['Text',A]}]},
 'Resume':{resume:['Resume PDF','file']},
 'Main projects':{flagship:['Project',{title:['Title',T],problem:['Problem',A],built:['What you built',A],stack:['Tools, comma separated',T],at:['Company, as named in Journey',T],link:['Code link',T],image:['Artwork',I],demo:['Live demo',D],short:['Short name for the graph',T]}]},
 'Precedent chart':{'chart.on':['With memory, comma separated',A],'chart.off':['Without memory, comma separated',A],'chart.note':['Note',A]},
 'More work':{more:['Project',{result:['Headline result',T],title:['Title',T],text:['Description',A],stack:['Tools, comma separated',T],at:['Company, as named in Journey',T],link:['Code link',T],image:['Artwork',I]}]},
 'Journey':{journey:['Stop',{when:['When',T],place:['Name',T],role:['Role or degree',T],text:['Story',A]}]},
 'How I think':{manifesto:['Your sentence',A],offclock:['Off the clock',A]},
 'Skills':{skills:['Group',{group:['Group name',T],items:['Skills, comma separated',A]}]},
 'Certifications':{certs:['Issuer',{by:['Issued by',T],items:['One per line',A]}]},
 'Contact':{contactTitle:['Heading',T],contactText:['Text',A]}
};
let art=null,assets=null,ed=null,tab='Intro and links',busy=false,rt=0;const dirty=()=>JSON.stringify(C)!==JSON.stringify(saved);
const soon=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(tab==='Precedent chart')$('[data-p=proof]')._h='';render()},250)};
function field(label,type,o,k){const l=document.createElement('label');l.textContent=label;const i=document.createElement(type===A?'textarea':type.opts?'select':'input');if(type.opts)i.append(...type.opts.map(x=>new Option(x,x)));i.value=o[k]??'';i.oninput=()=>{o[k]=i.value;soon();say()};l.append(i);return l}
const mini=(t,f,off)=>{const b=document.createElement('button');b.className='mini';b.textContent=t;b.disabled=!!off;b.onclick=f;return b};
function form(){
  const box=$('.body',ed);box.replaceChildren();const redo=()=>{render();form();say()};
  for(const[path,[label,type]]of Object.entries(schema[tab])){const ks=path.split('.'),k=ks.pop(),o=ks.reduce((a,b)=>a[b],C);
    if(type==='file'){const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('p');l.textContent='Upload a new resume (PDF)';i.type='file';i.accept='application/pdf';s.textContent=o[k]==='resume.pdf'?'Using the starter resume.':'Using your uploaded resume.';
      i.onchange=async()=>{const f=i.files[0];if(!f)return;if(!assets){s.textContent='Uploads are not available in this view.';return}s.textContent='Uploading...';busy=true;say();try{const r=await assets.upload(f);o[k]='/_blob/'+r.id;s.textContent='Uploaded. Press Publish to use it.';render()}catch(x){s.textContent=x?.message||'Upload failed. Try again.'}busy=false;say()};l.append(i);box.append(l,s)}
    else if(typeof type==='string')box.append(field(label,type,o,k));
    else{const arr=o[k];arr.forEach((it,i)=>{const f=document.createElement('fieldset'),g=document.createElement('legend');g.textContent=`${label} ${i+1}`;f.append(g);for(const[q,[ql,qt]]of Object.entries(type))f.append(field(ql,qt,it,q));
        f.append(mini('Move up',()=>{arr.splice(i-1,0,arr.splice(i,1)[0]);redo()},!i),mini('Move down',()=>{arr.splice(i+1,0,arr.splice(i,1)[0]);redo()},i===arr.length-1),mini('Remove',()=>{arr.splice(i,1);redo()},arr.length===1));box.append(f)});
      box.append(mini('Add '+label.toLowerCase(),()=>{arr.push(Object.fromEntries(Object.entries(type).map(([q,[,qt]])=>[q,qt.opts?qt.opts[0]:q==='title'||q==='place'?'Untitled':''])));redo();box.scrollTop=box.scrollHeight}))}
  }
}
function say(m){if(!ed)return;const d=dirty();$('.save',ed).disabled=!d||busy;$('.undo',ed).disabled=!d||busy;$('.bar p',ed).textContent=m||(d?'You have changes that are not published.':'Everything is published.')}
function openEd(){
  ed=document.createElement('aside');ed.className='ed';ed.setAttribute('aria-label','Edit site');ed.innerHTML=`<header><b>Edit site</b></header><div class="pick"><select aria-label="Section">${Object.keys(schema).map(s=>`<option>${s}</option>`).join('')}</select></div><div class="body"></div><div class="bar"><p role="status"></p><button class="save">Publish</button><button class="mini undo">Discard changes</button></div>`;
  const x=mini('Close',shut);x.style.margin=0;$('header',ed).append(x);const s=$('select',ed);s.value=tab;s.onchange=()=>{tab=s.value;form();$('.body',ed).scrollTop=0};
  $('.undo',ed).onclick=()=>{C=structuredClone(saved);$('[data-p=proof]')._h='';render();form();say('Changes discarded.')};
  $('.save',ed).onclick=async()=>{busy=true;say('Publishing...');try{await art.publish(buildPage(C));say('Published.')}catch(e){busy=false;const c=e?.code||'';say(/conflict/.test(c)?'The site changed somewhere else. Reload, then make the edit again.':/not_/.test(c)?'Only the owner can publish.':'Could not publish. Your changes are still here, so try again.')}};
  document.body.append(ed);$('.pen').hidden=true;form();say();s.focus();
}
function shut(){ed.remove();ed=null;const p=$('.pen');p.hidden=false;p.textContent=dirty()?'Edit site (unpublished)':'Edit site';p.focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(ed&&!busy)shut();else if(panel)shutAns()}});
(async()=>{const u=await use('user');if(!((await u?.isOwner())??false))return;art=await use('artifact');if(!art)return;assets=await use('assets');const b=document.createElement('button');b.className='pen';b.textContent='Edit site';b.onclick=openEd;$('#askme').before(b);document.body.classList.add('own')})();

/* ---------- start ---------- */
const hot=window.claude?.hot;hot?.snapshot?.(()=>({f:from.value,m:msg.value}));const bk=d=>{if(d?.f)from.value=d.f;if(d?.m)msg.value=d.m};hot?.ready?hot.ready(bk):bk(hot?.data);
let introDone=false,intro=0;
render();
if(less){const b=document.createElement('button');b.className='btn sm mot';b.textContent=calm?'Turn on motion':'Turn off motion';b.onclick=()=>{try{localStorage.setItem('motion',calm?'on':'off')}catch{}location.reload()};document.body.append(b)}
const covered=()=>$$('.pic').some(p=>{const r=p.getBoundingClientRect();return r.top<=1&&r.bottom>=innerHeight-1});
const boot=()=>{
  try{living=new Living(calm);pics()}catch(e){console.warn('Pictures stay still:',e);living=null}
  if(!living?.ok)$$('.liv').forEach(c=>{const i=new Image();i.src=c.dataset.img+'.jpg';i.alt='';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';c.replaceWith(i)});
  try{world=new World($('#world'),G,word(),calm||scrollY>300)}catch(e){console.warn('No 3D view:',e)}
  const land=()=>{introDone=true;if(world)world.pulse=0;hero.classList.remove('intro');scrolled();if(!calm&&scrollY<300){const h=$('.who h1');h.innerHTML=split(h.textContent,/\s+/).map(w=>`<span class="w"><i>${esc(w)}</i></span>`).join(' ');animate($$('i',h),{y:['112%','0%'],rotate:[8,0]},{delay:stagger(.07),type:'spring',stiffness:170,damping:22});animate($$('.lead,.who .row'),{opacity:[0,1],y:[26,0]},{delay:stagger(.12,{startDelay:.45}),...SP.land})}};
  if(!world||calm||scrollY>300)land();else{world.want=0;intro=1}
  let last=0,intro0=0;const loop=t=>{const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!document.hidden){if(world&&!covered()){world.frame(t,dt);if(intro){intro0+=dt;if(intro===1&&intro0>1.5){world.want=1;intro=2}if(intro===2&&intro0>2.2){intro=0;land()}}if(scrollY<innerHeight)place()}living?.frame(t/1000,dt,world?world.sx:0,world?world.sy:0);spin(dt)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
};
Promise.race([document.fonts?.load('800 100px Display')??0,new Promise(r=>setTimeout(r,1200))]).then(boot,boot);
new ResizeObserver(()=>{marks=[];scrolled()}).observe(document.body);
}
