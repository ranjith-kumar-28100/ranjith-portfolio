// Builds the whole index.html from the content. The editor uses it when you publish.
function buildPage(c){
  const e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const title=`${c.name} | ${c.role}`,about=`${c.name}, ${c.role} in ${c.place}. ${c.headline} See projects, experience, skills and resume.`,url=c.url;
  const list=s=>String(s||'').split(/\s*[,\n]\s*/).filter(Boolean),web=[c.github,c.linkedin,c.kaggle,c.hackerrank].filter(Boolean);
  // Tells search engines that this page is about a person, and which other profiles are the same person.
  const person={'@context':'https://schema.org','@type':'ProfilePage',url,name:title,mainEntity:{'@type':'Person','@id':url+'#me',name:c.name,alternateName:c.name.replace(/ \w$/,''),url,image:url+'avatar.webp',jobTitle:c.role,description:c.intro,address:{'@type':'PostalAddress',addressLocality:c.place.split(',')[0],addressCountry:'IN'},knowsAbout:c.skills.flatMap(s=>list(s.items)),sameAs:web}};
  // The same words the scripts show, so the page can be read without them. app.js replaces this.
  const text=`<main class="wrap plain"><h2>Projects by ${e(c.name)}</h2>${c.flagship.map(f=>`<h3>${e(f.title)}</h3><p>${e(f.problem)} ${e(f.built)}</p><p>${e(f.stack)}</p>`).join('')}${c.more.map(m=>`<h3>${e(m.title)}: ${e(m.result)}</h3><p>${e(m.text)}</p>`).join('')}<h2>How I got here</h2>${c.journey.map(j=>`<h3>${e(j.place)}, ${e(j.when)}</h3><p>${e(j.role)}. ${e(j.text)}</p>`).join('')}<p>${e(c.manifesto)}</p><p>${e(c.offclock)}</p><h2>What I build with</h2>${c.skills.map(s=>`<h3>${e(s.group)}</h3><p>${e(s.items)}</p>`).join('')}<h2>Certified by</h2>${c.certs.map(s=>`<h3>${e(s.by)}</h3><p>${e(list(s.items).join(', '))}</p>`).join('')}<h2>${e(c.contactTitle)}</h2><p>${e(c.contactText)}</p><p><a href="mailto:${e(c.email)}">${e(c.email)}</a> <a href="${e(c.resume)}">Resume of ${e(c.name)}</a> ${[['GitHub',c.github],['LinkedIn',c.linkedin],['Kaggle',c.kaggle],['HackerRank',c.hackerrank]].filter(l=>l[1]).map(([n,u])=>`<a rel="me" href="${e(u)}">${n}</a>`).join(' ')}</p></main>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${e(title)}</title>
<meta name="claude:search" content="Portfolio website of an AI engineer, set inside a live 3D world. A clickable knowledge graph of jobs, projects and tools, an agent that answers questions step by step with sources, cinematic 3D artwork for each project, live demos, a fly-through career journey, a spinning globe of skills, and contact. Dark with glowing magma colours.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0514">
<meta name="description" content="${e(about)}">
<meta name="author" content="${e(c.name)}">
<meta name="google-site-verification" content="zaxEUUY-InS3d5-CMioXLGQwtmRh-CxuU44CoM7YJXc">
<link rel="canonical" href="${e(url)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/touch-icon.png">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${e(c.name)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(about)}">
<meta property="og:url" content="${e(url)}">
<meta property="og:image" content="${e(url)}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(title)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(person).replace(/</g,'\\u003c')}</script>
<link rel="preload" href="display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="app"><header class="hero"><div class="who"><h1>${e(c.headline)}</h1><p class="lead">${e(c.intro)}</p></div></header>${text}</div>
<script type="application/json" id="content">${JSON.stringify(c).replace(/</g,'\\u003c')}</script>
<script src="shell.js"></script>
<script src="vendor.js"></script>
<script src="icons.js"></script>
<script src="docs.js"></script>
<script src="search.js"></script>
<script src="world.js"></script>
<script src="demos.js"></script>
<script src="avatar.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
}
if(typeof module!=='undefined')module.exports=buildPage;
