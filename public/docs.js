// The documents the Ask box searches. Shared by the page and the Cloudflare Worker, so both number them the same way.
function buildDocs(C){
  const split=(s,by=',')=>String(s??'').split(by).map(x=>x.trim()).filter(Boolean);
  return[
 {kind:'me',title:'About',node:'me',href:'#top',text:`${C.name} is a ${C.role} in ${C.place}. ${C.intro.replace(/^I'm [^.]+\. /,'')}`,tags:'who introduction based location bengaluru bangalore year experience'},
 ...C.flagship.map((f,i)=>({kind:'work',title:f.short||f.title,node:'w'+i,href:'#work-'+i,text:`${f.built} ${f.problem}`,tools:f.stack,tags:f.title+' '+f.stack+' project agent '+f.demo})),
 ...C.more.map((f,i)=>({kind:'work',title:f.title,node:'m'+i,href:'#more-'+i,text:`${f.text} ${f.result}.`,tools:f.stack,tags:'project '+f.stack})),
 ...C.journey.map((j,i)=>({kind:'journey',title:j.place,node:'j'+j.place.toLowerCase(),href:'#stop-'+i,text:`${j.role}, ${j.when}. ${j.text}`,tags:/tech|school/i.test(j.place+j.when)?'education':'company experience'})),
 {kind:'me',title:'How I think',node:'me',href:'#mind',text:C.manifesto,tags:'fundamentals explain'},{kind:'me',title:'Off the clock',node:'me',href:'#mind',text:C.offclock,tags:'clock voice'},
 ...C.skills.map(s=>({kind:'skills',title:s.group,node:'me',href:'#skills',text:`Tools I use here: ${s.items}.`,tags:'skills '+s.group})),
 ...C.certs.map(s=>({kind:'certs',title:s.by+' certifications',node:'c'+s.by,href:'#skills',text:`Certified by ${s.by}: ${split(s.items,'\n').join('; ')}.`,tags:'certification'})),
 {kind:'me',title:'Contact',node:'me',href:'#contact',text:`Write to me at ${C.email}. The resume download is at the top of the page.`,tags:'contact email hire hiring resume cv reach available job role message'}];
}
if(typeof module!=='undefined')module.exports=buildDocs;
