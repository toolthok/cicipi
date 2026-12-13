/* Jalankan: node scripts/gen-studio.js
   Membuat tools/<id>/index.html untuk setiap preset di shared/studio-presets.js
   dan memperbarui blok STUDIO di shared/tools.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
global.window={};global.document={createElement:()=>({}),head:{appendChild(){}}};
eval(fs.readFileSync(path.join(root,'shared/studio-presets.js'),'utf8'));
const P=window.STUDIO_PRESETS,esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;'),entries=[];
for(const[id,p]of Object.entries(P)){const m=p.meta,dir=path.join(root,'tools',id);fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'index.html'),`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(m.name)} — CISIPi</title>
<meta name="description" content="${esc(m.desc)}">
<meta property="og:title" content="${esc(m.name)} — CISIPi">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:image" content="../../assets/logo.png">
<link rel="icon" type="image/png" href="../../assets/logo.png">
<link rel="stylesheet" href="../../shared/design-system.css">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
</head>
<body>
<div class="tool-header"><a href="../../index.html" class="tool-back">‹ Kembali</a><div class="tool-title">${m.icon} ${esc(m.name)}</div><div style="width:80px"></div></div>
<main class="tool-main"><div id="app"></div></main>
<script src="../../shared/core.js"></script>
<script src="../../shared/imgtools.js"></script>
<script src="../../shared/studio-presets.js"></script>
<script src="../../shared/studio.js"></script>
<script>window.CISIPI.studio.mount('${id}');</script>
</body>
</html>
`);
entries.push(`    {id:'${id}',name:${JSON.stringify(m.name)},icon:'${m.icon}',cat:'${m.cat}',status:'live',ai:${p.bgRemove?"'local'":(p.fields||[]).length>=2?"'chat'":'false'},visibility:'public',path:'tools/${id}/index.html',\n     desc:${JSON.stringify(m.desc)},\n     tags:${JSON.stringify(m.tags)}},`);}
const tp=path.join(root,'shared/tools.js');let t=fs.readFileSync(tp,'utf8');
t=t.replace(/(\/\* STUDIO:START[^\n]*\*\/)[\s\S]*?(\n\s*\/\* STUDIO:END \*\/)/,(_,a,b)=>a+'\n'+entries.join('\n')+b);
fs.writeFileSync(tp,t);console.log('Dibuat:',Object.keys(P).join(', '));
