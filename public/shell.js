// Builds the whole index.html from the content. The editor uses it when you publish.
function buildPage(c){
  const e=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${e(c.name)}</title>
<meta name="claude:search" content="Portfolio website of an AI engineer, set inside a live 3D world. A clickable knowledge graph of jobs, projects and tools, an agent that answers questions step by step with sources, cinematic 3D artwork for each project, live demos, a fly-through career journey, a spinning globe of skills, and contact. Dark with glowing magma colours.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0514">
<meta name="description" content="${e(c.role)}. ${e(c.intro)}">
<link rel="preload" href="display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="app"><header class="hero"><div class="who"><h1>${e(c.headline)}</h1><p class="lead">${e(c.intro)}</p></div></header></div>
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
