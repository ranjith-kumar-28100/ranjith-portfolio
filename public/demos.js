// Four small working demos, one for each flagship project. Each returns {start, stop}.
const DEMOS={};
const fit=(cv,h)=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth;cv.width=w*d;cv.height=h*d;const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return[x,w]};
const ticker=(fn,calm)=>{let id=0;const f=t=>{fn(t);id=requestAnimationFrame(f)};return{start(){if(calm){fn(1e9);return}if(!id)id=requestAnimationFrame(f)},stop(){cancelAnimationFrame(id);id=0}}};

/* 1. A real clash-removing search: classes swap places until no teacher or group is double-booked. */
DEMOS['Timetable solver']=(box,calm)=>{
  box.innerHTML='<div class="bar"><b class="big"></b><span class="say" role="status"></span><button class="btn sm">Scramble it</button></div><canvas role="img" aria-label="A timetable. Clashing classes glow and move until no clashes are left."></canvas><p class="cap">A miniature version, solving live in your browser. Two classes clash if they share a teacher or a student group at the same time.</p>';
  const cv=box.querySelector('canvas'),big=box.querySelector('.big'),say=box.querySelector('.say'),D=5,P=4,R=4,S=D*P,cells=S*R;let grid,cls,moves,last=0,bad=new Set();
  const slot=i=>i%S;
  const clash=()=>{const b=new Set();let n=0;for(let s=0;s<S;s++){const seen={};for(let r=0;r<R;r++){const c=grid[r*S+s];if(!c)continue;for(const k of['t'+c.t,'g'+c.g]){if(seen[k]){n++;b.add(c);b.add(seen[k])}else seen[k]=c}}}return[n,b]};
  const mix=()=>{cls=Array.from({length:70},(_,i)=>({i,t:i%7,g:(i*3+(i/7|0))%7,x:null}));grid=Array(cells).fill(null);cls.forEach((c,i)=>grid[i]=c);for(let i=cells-1;i;i--){const j=Math.random()*(i+1)|0;[grid[i],grid[j]]=[grid[j],grid[i]]}moves=0;bad=clash()[1]};
  const step=()=>{const[n,b]=clash();if(!n){bad=b;return 0}const list=grid.map((c,i)=>c&&b.has(c)?i:-1).filter(i=>i>=0),i=list[Math.random()*list.length|0];let bj=-1,ok=[],same=[];for(let j=0;j<cells;j++){if(j===i)continue;[grid[i],grid[j]]=[grid[j],grid[i]];const m=clash()[0];if(m<n)ok.push(j);else if(m===n)same.push(j);[grid[i],grid[j]]=[grid[j],grid[i]]}const pk=ok.length?ok:same;if(pk.length)bj=pk[Math.random()*pk.length|0];if(bj>=0){[grid[i],grid[bj]]=[grid[bj],grid[i]];moves++}const z=clash();bad=z[1];return z[0]};
  mix();if(calm)for(let i=0;i<3000&&step();i++);
  const draw=t=>{
    const H=cv.clientWidth<460?300:380,key=cv.clientWidth+'x'+H;if(cv._k!==key){cv.style.height=H+'px';const f=fit(cv,H);cv._x=f[0];cv._k=key;cls.forEach(c=>c.x=null)}const x=cv._x,W=cv.clientWidth;
    if(!calm&&t-last>170&&t-(draw.hold||0)>900){last=t;step()}
    const n=clash()[0];big.textContent=n+(n===1?' clash':' clashes');say.textContent=n?`${moves} moves so far`:`Solved in ${moves} moves`;big.style.color=n?'#ff9f6d':'#fcfdbf';
    const L=36,T=26,dw=(W-L)/D,cw=dw/R,ch=(H-T)/P;x.clearRect(0,0,W,H);x.font='600 13px Sans,sans-serif';x.fillStyle='#b9a9c9';x.textAlign='center';['Mon','Tue','Wed','Thu','Fri'].forEach((d,i)=>x.fillText(d,L+dw*(i+.5),15));x.textAlign='left';['9:00','11:00','2:00','4:00'].forEach((d,i)=>x.fillText(d,0,T+ch*(i+.5)+4));
    x.fillStyle='#ffffff0b';for(let s=0;s<S;s++)for(let r=0;r<R;r++){const d=s/P|0,p=s%P;x.beginPath();x.roundRect(L+d*dw+r*(cw-1.5)+3,T+p*ch+3,cw-5,ch-6,4);x.fill()}
    grid.forEach((c,i)=>{if(!c)return;const s=i%S,r=i/S|0,d=s/P|0,p=s%P,tx=L+d*dw+r*(cw-1.5)+3,ty=T+p*ch+3;if(c.x==null){c.x=tx;c.y=ty}c.x+=(tx-c.x)*(calm?1:.16);c.y+=(ty-c.y)*(calm?1:.16);const hot=bad.has(c);c.h=(c.h??.3)+((hot?.86:.26+c.g*.028)-(c.h??.3))*.14;x.fillStyle=magma(c.h);if(hot){x.shadowColor='#ff7b5a';x.shadowBlur=12}x.beginPath();x.roundRect(c.x,c.y,cw-5,ch-6,4);x.fill();x.shadowBlur=0});
  };
  const tk=ticker(draw,calm);box.querySelector('button').onclick=()=>{mix();draw.hold=performance.now();if(calm){for(let i=0;i<400&&step();i++);tk.start()}};return tk;
};

/* 2. Results of one real evaluation run from the Precedent repository. */
DEMOS['Memory chart']=(box,calm,C)=>{
  const nums=s=>String(s).split(',').map(Number).filter(Number.isFinite),on=nums(C.chart.on),off=nums(C.chart.off),n=Math.min(on.length,off.length);let i=n-1,p=calm?1:0,user=false;
  box.innerHTML=`<div class="bar"><b class="big"></b><span class="say" role="status"></span></div><svg role="img" aria-label="Line chart: share of the best possible discount won, with and without memory. The numbers are listed below."></svg><input type="range" min="1" max="${n}" value="${n}" aria-label="Deal number"><p class="cap">Share of the best possible discount won, deal by deal. </p><details><summary>Show the numbers</summary><table><tr><th>Deal</th><th>With memory</th><th>Without</th></tr>${on.slice(0,n).map((v,k)=>`<tr><td>${k+1}</td><td>${v}%</td><td>${off[k]}%</td></tr>`).join('')}</table></details>`;
  box.querySelector('.cap').append(C.chart.note);const svg=box.querySelector('svg'),r=box.querySelector('input'),big=box.querySelector('.big'),say=box.querySelector('.say');
  const draw=()=>{const W=svg.clientWidth,H=330,l=46,X=k=>l+(W-l-16)*k/(n-1),Y=v=>H-28-(H-46)*v/100,end=p*(n-1);
    const ln=a=>{let s='';for(let k=0;k<n;k++){if(k>end+1)break;let x=X(k),y=Y(a[k]);if(k>end){const f=end-(k-1);x=X(k-1)+(x-X(k-1))*f;y=Y(a[k-1])+(y-Y(a[k-1]))*f}s+=(k?'L':'M')+x+','+y}return s};
    svg.innerHTML=`<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9f6d" stop-opacity=".38"/><stop offset="1" stop-color="#ff9f6d" stop-opacity="0"/></linearGradient></defs>`+[0,50,100].map(v=>`<path d="M${l},${Y(v)}H${W-16}" stroke="#fff" stroke-opacity=".13"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${v}%</text>`).join('')+`<path d="${ln(on)}L${X(end)},${Y(0)}L${l},${Y(0)}Z" fill="url(#fg)"/><path d="${ln(off)}" fill="none" stroke="#a57bc4" stroke-width="2.5"/><path d="${ln(on)}" fill="none" stroke="#ff9f6d" stroke-width="4" stroke-linejoin="round"/><text x="${l}" y="${H-6}">Deal 1</text><text x="${W-16}" y="${H-6}" text-anchor="end">Deal ${n}</text>`+(p>=1?`<text class="n" x="${X(n-1)}" y="${Y(on[n-1])+30}" text-anchor="end">With memory</text><text class="n" x="${X(n-1)}" y="${Y(off[n-1])+26}" text-anchor="end">Without memory</text><path d="M${X(i)},${Y(100)}V${Y(0)}" stroke="#fcfdbf" stroke-opacity=".6"/><circle cx="${X(i)}" cy="${Y(on[i])}" r="7" fill="#fcfdbf"/><circle cx="${X(i)}" cy="${Y(off[i])}" r="6" fill="#d3b3ea"/>`:'');
    big.textContent=on[i]+'%';say.textContent=`won on deal ${i+1}, against ${off[i]}% without memory`};
  const set=k=>{k=Math.max(0,Math.min(n-1,k));p=1;if(k!==i||!user){user=true;i=k;r.value=k+1;draw()}};
  r.oninput=()=>set(r.value-1);svg.onpointermove=e=>set(Math.round((e.offsetX-46)/(svg.clientWidth-62)*(n-1)));
  let t0=0;const tk=ticker(t=>{if(p>=1&&draw.w===svg.clientWidth)return;t0=t0||t;if(!user)p=Math.min(1,(t-t0)/1800);draw();draw.w=svg.clientWidth},calm);if(calm)new ResizeObserver(draw).observe(svg);return tk;
};

/* 3. A scripted replay of the repair loop, on made-up data. */
DEMOS['Self-repairing SQL']=(box,calm)=>{
  const S=[['q','Which contractors still have admin access?'],['a','Writing a query'],['c','SELECT name FROM users\nWHERE type = \'contractor\'\n  AND role = \'admin\';'],['e','Error: column "role" does not exist'],['a','Reading the error, checking the schema'],['c','SELECT u.name FROM users u\nJOIN user_roles r ON r.user_id = u.id\nWHERE u.type = \'contractor\'\n  AND r.role = \'admin\';'],['o','3 rows returned. The query ran on attempt 2.']];
  box.innerHTML='<div class="bar"><b class="big">Attempt 1</b><span class="say" role="status"></span><button class="btn sm">Replay</button></div><div class="term"></div><p class="cap">A replay of the repair loop, using a made-up database.</p>';
  const term=box.querySelector('.term'),big=box.querySelector('.big'),say=box.querySelector('.say');let k,ch,last,el;
  const reset=()=>{k=0;ch=0;last=0;el=null;term.replaceChildren();big.textContent='Attempt 1'};reset();
  const put=()=>{const[c,t]=S[k];if(!el){el=document.createElement(c==='c'?'pre':'p');el.className=c;term.append(el)}el.textContent=t.slice(0,ch)};
  const tk=ticker(t=>{if(calm){while(k<S.length){ch=S[k][1].length;put();el=null;k++}big.textContent='Attempt 2';say.textContent='Fixed itself';return}
    if(k>=S.length)return;if(t<last)return;const[c,s]=S[k];ch+=c==='c'?2:c==='q'?1:3;put();last=t+(c==='q'?28:16);if(k>4)big.textContent='Attempt 2';say.textContent=k===3?'Failed':k===4?'Repairing':k===6?'Fixed itself':'Working';if(ch>=s.length){k++;ch=0;el=null;last=t+(c==='e'?1100:c==='c'?750:480)}},calm);
  box.querySelector('button').onclick=()=>{reset();if(calm)tk.start()};return tk;
};

/* 4. Records flow through rules first. Only what is left reaches the model. */
DEMOS['Rules and model router']=(box,calm)=>{
  box.innerHTML='<div class="bar"><b class="big"></b><span class="say">of 1,000 records reach the model</span></div><canvas role="img" aria-label="Records flow from the left. Rules sort most of them, and the rest pass through the model."></canvas><label class="sl">How much the rules can settle<input type="range" min="0" max="95" value="70"></label><p class="cap">An illustration of the idea, not client figures. Drag to see what each extra rule saves.</p>';
  const cv=box.querySelector('canvas'),r=box.querySelector('input'),big=box.querySelector('.big');let ps=[],lt=0,acc=0;
  const say=()=>big.textContent=(1000-r.value*10).toLocaleString('en');r.oninput=()=>{say();if(calm)tk.start()};say();
  const add=()=>ps.push({p:0,m:Math.random()*100>r.value,y:Math.random()-.5,b:Math.random()*3|0,s:.8+Math.random()*.5});
  const path=(o,W,H)=>{const mid=H*.5,g=W*.33,m=W*.6,e=W*.9,by=H*(.2+o.b*.3),p=o.p,lerp=(a,b,t)=>a+(b-a)*t,es=t=>t*t*(3-2*t);
    if(p<.35)return[lerp(-10,g,p/.35),mid+o.y*H*.62*(1-es(p/.35))+o.y*24*es(p/.35)];
    if(o.m){if(p<.62)return[lerp(g,m,(p-.35)/.27),lerp(mid+o.y*24,H*.16,es((p-.35)/.27))];const t=(p-.62)/.38;return[lerp(m,e,t),lerp(H*.16,by,es(t))]}
    const t=(p-.35)/.65;return[lerp(g,e,t),lerp(mid+o.y*24,by+(o.b===0?H*.12:0),es(t))+(o.b===0?-H*.12*es(t):Math.sin(t*3.14)*H*.1)]};
  const draw=t=>{const H=cv.clientWidth<460?270:340,k=cv.clientWidth+'x'+H;if(cv._k!==k){cv.style.height=H+'px';cv._x=fit(cv,H)[0];cv._k=k}const x=cv._x,W=cv.clientWidth,dt=calm?0:Math.min(.05,(t-(lt||t))/1000);lt=t;
    if(calm){ps=[];for(let i=0;i<130;i++){add();ps[i].p=Math.random()}}acc+=dt*46;while(acc>1){acc--;add()}ps.forEach(o=>o.p+=dt*.3*o.s);ps=ps.filter(o=>o.p<1);
    x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';for(const o of ps){const[a,b]=path(o,W,H),h=o.m?(o.p>.35?.84:.5):(o.p>.35?.4:.5);x.fillStyle=magma(h);const s=o.m&&o.p>.35?4:3;x.globalAlpha=.25;x.beginPath();x.arc(a,b,s*2.4,0,7);x.fill();x.globalAlpha=1;x.beginPath();x.arc(a,b,s,0,7);x.fill()}x.globalCompositeOperation='source-over';
    const tag=(s,a,b,c)=>{x.font='600 15px Sans,sans-serif';const w=x.measureText(s).width+26;x.fillStyle='#160b26';x.strokeStyle=c;x.lineWidth=2;x.beginPath();x.roundRect(a-w/2,b-19,w,38,8);x.fill();x.stroke();x.fillStyle='#fff';x.textAlign='center';x.fillText(s,a,b+5)};
    tag('Rules',W*.33,H*.5,'#a57bc4');tag('Model',W*.6,H*.16,'#ff9f6d');['Parts','Travel','Services'].forEach((s,i)=>tag(s,W-46,H*(.2+i*.3),'#ffffff44'));
  };const tk=ticker(draw,calm);return tk;
};
