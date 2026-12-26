// The live avatar. The picture stays as drawn; the pupils and the robot's visor are redrawn on top so they can move,
// and faces.webp (made by art/faces.mjs) holds the mouth and eyebrow frames for each expression.
// Moods: happy, look, think, talk, sad, wow. The robot shows the mood, and the eyes follow the pointer.
const Avatar=(()=>{
  let mood='happy',back=0,uid=0;
  const EYES=[['M496,384C505,372 520,366 536,367C556,367 568,378 577,391C565,396 550,401 533,400C515,400 501,394 496,384Z',534,380],
    ['M672,388C680,376 692,360 710,358C728,357 742,364 750,373C752,380 740,388 728,391C712,394 690,392 672,388Z',711,373]];
  const eye=([d,x,y],i,id)=>`<clipPath id="${id}${i}"><path d="${d}"/></clipPath><g clip-path="url(#${id}${i})"><path d="${d}" fill="#fdf1ec"/><g class="iris"><circle cx="${x}" cy="${y}" r="20" fill="#120b0a"/><circle cx="${x}" cy="${y+2}" r="16.5" fill="#3b2017"/><circle cx="${x+1}" cy="${y}" r="9" fill="#0b0706"/><circle cx="${x-6}" cy="${y-3}" r="3.4" fill="#fff"/><circle cx="${x+7}" cy="${y-3}" r="2.8" fill="#d9d9f2"/></g></g>`;
  const html=(cls='',wide=false)=>{const id='av'+uid++;return`<button type="button" class="av ${cls}" data-mood="${mood}" aria-label="Say hi to the avatar"><svg viewBox="${wide?'65 20 1100 1100':'80 95 840 840'}" aria-hidden="true"><image href="avatar.webp" width="1254" height="1254"/><svg x="430" y="270" width="380" height="370" viewBox="0 0 380 370"><image class="face" href="faces.webp" width="2280" height="1850" preserveAspectRatio="none" transform="${at()}"/></svg>${EYES.map((e,i)=>eye(e,i,id)).join('')}
<circle class="ant" cx="237" cy="622" r="30"/>
<g transform="translate(284 717) rotate(-17)" fill="none" stroke="#7df0f5" stroke-width="8" stroke-linecap="round"><rect x="-56" y="-26" width="112" height="52" rx="22" fill="#171f33" stroke="none"/>
<path class="m happy" d="M-47,9C-46,-13 -20,-13 -19,9M19,9C20,-13 46,-13 47,9"/>
<g class="m look" fill="#7df0f5" stroke="none"><g class="bot"><circle cx="-31" r="12"/><circle cx="31" r="12"/></g></g>
<g class="m think" fill="#7df0f5" stroke="none"><circle cx="-32" r="9"/><circle r="9"/><circle cx="32" r="9"/></g>
<path class="m talk" d="M-36,-8V8"/><path class="m talk" d="M-18,-16V16"/><path class="m talk" d="M0,-11V11"/><path class="m talk" d="M18,-17V17"/><path class="m talk" d="M36,-8V8"/>
<path class="m sad" d="M-46,-4L-20,-10M20,-10L46,-4M-12,16C-5,9 5,9 12,16"/>
<g class="m wow"><circle cx="-31" r="14"/><circle cx="31" r="14"/></g></g></svg></button>`};
  /* Expressions: [row in faces.webp, how far along it to go]. A change passes through the neutral face. */
  const FACE={happy:[0,4],look:[0,2],wow:[1,5],talk:[2,5],think:[3,5],sad:[4,5]},still=document.documentElement.classList.contains('calm');
  let row=0,col=4,timer=0,beat=0;
  function at(){return`translate(${-380*col} ${-370*row})`}
  function step(){const[r,c]=FACE[mood];let aim=row===r?c:0;
    if(mood==='talk'&&row===r)aim=[5,1,4,2,5,0,3][(beat++>>1)%7];
    if(still){row=r;col=c}else if(row!==r&&!col)row=r;else col+=Math.sign(aim-col);
    all().forEach(a=>a.querySelector('.face').setAttribute('transform',at()));
    if(!still&&mood!=='talk'&&row===r&&col===c){clearInterval(timer);timer=0}}
  const all=()=>document.querySelectorAll('.av');
  /* set('sad',4000) goes back to happy by itself. */
  function set(m,ms){clearTimeout(back);mood=m;all().forEach(a=>a.dataset.mood=m);if(still)step();else if(!timer)timer=setInterval(step,45);if(ms)back=setTimeout(set,ms,'happy')}
  let raf=0;
  if(!still)addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;all().forEach(a=>{const r=a.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;const x=e.clientX-(r.left+r.width*.6),y=e.clientY-(r.top+r.height*.35),l=Math.hypot(x,y)||1,k=Math.min(1,l/160);a.style.setProperty('--x',(x/l*k).toFixed(3));a.style.setProperty('--y',(y/l*k).toFixed(3))})})},{passive:true});
  const greet=ms=>{if(mood==='happy'||mood==='look')set('wow',ms)};
  document.addEventListener('click',e=>{if(e.target.closest('.av'))greet(1500)});
  document.addEventListener('pointerover',e=>{const a=e.target.closest?.('.av');if(a&&e.pointerType==='mouse'&&!a.contains(e.relatedTarget))greet(1200)});
  /* Left alone, it smiles or raises an eyebrow now and then. */
  if(!still)setInterval(()=>{if(mood==='happy'&&!document.hidden)set(Math.random()<.65?'wow':'think',1300)},8000);
  document.addEventListener('focusin',e=>{if(e.target.matches('#q,.card input,.card textarea')&&mood==='happy')set('look')});
  document.addEventListener('focusout',()=>{if(mood==='look')set('happy')});
  return{html,set};
})();
