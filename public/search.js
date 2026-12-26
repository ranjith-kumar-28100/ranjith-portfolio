// The search engine (TF-IDF, in the browser) and the shared magma colours.
const STOP=new Set('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my of on or our she show so some than that the their them then there they this to up was we were what when where which who whom whose why will with would you your tell about any give ranjith kumar know done ever please much many use used using work worked working thing things something stop best good far long lot'.split(' '));
const SYN={rag:['retrieval','search','cited','hybrid'],retrieval:['rag','search'],agents:['agent'],agentic:['agent'],llm:['model','genai'],genai:['generative','copilot'],generative:['genai'],study:['tech','education'],studied:['tech','education'],education:['tech'],degree:['tech'],college:['tech'],university:['tech'],certified:['certification'],certificate:['certification'],certs:['certification'],certifications:['certification'],memory:['remember','precedent'],scheduling:['timetable'],schedule:['timetable'],database:['sql'],cost:['saved','spend'],money:['cost','saved'],job:['company'],jobs:['company'],employer:['company'],companies:['company'],hobby:['clock'],hobbies:['clock'],fun:['clock'],personality:['fundamentals','explain'],person:['fundamentals','explain'],ml:['machine','learning'],voice:['speech'],hallucinate:['cite','claim','shaky'],hallucination:['cite','claim','shaky'],trust:['cite','shaky','sign'],shipped:['built','rollout','production'],ship:['built','rollout','production'],deployed:['rollout','built'],production:['rollout','live','built'],prod:['rollout','live','built'],cloud:['azure'],security:['injection','access'],stack:['skills'],tools:['skills'],projects:['project'],built:['project'],current:['latest'],now:['latest'],currently:['latest']};
function tok(s){return(String(s).toLowerCase().replace(/b\.tech/g,'btech tech').replace(/m\.tech/g,'mtech tech').match(/[a-z0-9+#]+/g)||[]).filter(t=>t.length>1&&!STOP.has(t)).map(t=>t.length>4&&t.endsWith('ies')?t.slice(0,-3)+'y':t.length>3&&t.endsWith('s')&&!/(ss|us|is|ps)$/.test(t)?t.slice(0,-1):t)}
class Engine{
  constructor(docs,map=true){
    this.docs=docs;const df={};
    this.tf=docs.map(d=>{const m={};for(const t of tok(d.title+' '+d.title+' '+d.text+' '+(d.tags||'')))m[t]=(m[t]||0)+1;for(const t in m)df[t]=(df[t]||0)+1;return m});
    this.idf=t=>df[t]?Math.log(1+docs.length/df[t]):0;this.df=df;
    this.vec=this.tf.map(m=>{let n=0;const v={};for(const t in m){v[t]=(1+Math.log(m[t]))*this.idf(t);n+=v[t]**2}n=Math.sqrt(n)||1;for(const t in v)v[t]/=n;return v});
    if(map)this.layout();
  }
  // Principal components of the document vectors, plus one shared axis per kind of document.
  layout(){
    const kinds=[...new Set(this.docs.map(d=>d.kind))],terms=Object.keys(this.df),n=this.docs.length;
    let X=this.vec.map((v,i)=>[...terms.map(t=>v[t]||0),...kinds.map(k=>k===this.docs[i].kind?1.1:0)]);
    const D=X[0].length,mean=Array(D).fill(0);X.forEach(r=>r.forEach((v,j)=>mean[j]+=v/n));X=X.map(r=>r.map((v,j)=>v-mean[j]));
    const comps=[];
    for(let c=0;c<3;c++){let u=Array.from({length:n},(_,i)=>Math.sin(i*12.9+c*4.1));
      for(let it=0;it<40;it++){const w=Array(D).fill(0);X.forEach((r,i)=>r.forEach((v,j)=>w[j]+=v*u[i]));u=X.map(r=>r.reduce((a,v,j)=>a+v*w[j],0));for(const p of comps){const d=p.reduce((a,v,i)=>a+v*u[i],0);u=u.map((v,i)=>v-d*p[i])}const s=Math.hypot(...u)||1;u=u.map(v=>v/s)}
      comps.push(u)}
    const mx=comps.map(p=>Math.max(...p.map(Math.abs))||1);
    this.pos=this.docs.map((_,i)=>comps.map((p,c)=>p[i]/mx[c]*[1.5,1.05,1.2][c]+Math.sin(i*7.3+c*2.1)*.13));
  }
  search(q,k=4,syn=true){
    const w={};for(const t of tok(q)){w[t]=Math.max(w[t]||0,1);if(syn)for(const s of SYN[t]||SYN[t+'s']||SYN[t+'ped']||[])for(const x of tok(s))w[x]=Math.max(w[x]||0,.55)}
    const raw=[...new Set(tok(q))],known=raw.filter(t=>this.df[t]||(syn&&[t,t+'s',t+'ped',t+'ed'].some(k=>SYN[k]))).length;if(!raw.length||known/raw.length<.5)return{score:this.vec.map(()=>0),hits:[],terms:{},known:known,raw:raw.length};let n=0;for(const t in w){w[t]*=this.idf(t);n+=w[t]**2}n=Math.sqrt(n);
    const score=this.vec.map(v=>{let s=0;for(const t in w)s+=w[t]*(v[t]||0);return n?s/n:0});
    const hits=score.map((s,i)=>({i,s})).filter(h=>h.s>.09).sort((a,b)=>b.s-a.s).slice(0,k);
    return{score,hits:hits.filter(h=>h.s>hits[0].s*.38),terms:w};
  }
}
const MAGMA=[[.04,.02,.08],[.23,.06,.44],[.55,.16,.51],[.87,.29,.41],[1,.62,.43],[.99,.99,.75]];
const magma=t=>{t=Math.max(0,Math.min(.9999,t))*5;const i=t|0,f=t-i,a=MAGMA[i],b=MAGMA[i+1];return`rgb(${a.map((v,k)=>Math.round((v+(b[k]-v)*f)*255))})`};
if(typeof module!=='undefined')module.exports=Engine;
