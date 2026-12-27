const fs=require('node:fs');
process.chdir(__dirname);
const {review,gyroid}=require('./cover.cjs');
const get=f=>fs.readFileSync(f,'utf8');
const data=JSON.parse(get('data.json'));
const places=JSON.parse(get('places.json')).sort((a,b)=>a[2].localeCompare(b[2])||a[0].localeCompare(b[0]));
const posts=JSON.parse(get('posts.json'));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out='./', pkg='./_site/', cv='Yufeng_CV.pdf';
fs.mkdirSync(pkg+'assets',{recursive:true});
fs.mkdirSync(pkg+'imag',{recursive:true});
for(const name of fs.readdirSync('imag')){
 if(/^[a-z0-9_-]+\.(png|jpe?g|webp)$/i.test(name))fs.copyFileSync('imag/'+name,pkg+'imag/'+name);
}
for(const name of [cv,'favicon.svg'])fs.copyFileSync(name,pkg+name);
for(const key of ['slug','id']){
 const entries=key==='slug'?posts:data.papers;
 const seen=new Set();
 for(const row of entries){
  if(!/^[a-z0-9-]+$/.test(row[key]||'')||seen.has(row[key]))throw Error('Invalid or duplicate '+key+': '+row[key]);
  seen.add(row[key]);
 }
}
for(const paper of data.papers){
 if(!fs.existsSync('imag/'+paper.image+'.png')) throw Error('Missing paper image '+paper.image);
}
for(const post of posts)for(const block of post.text){
 for(const name of block.images||[])if(!fs.existsSync('imag/'+name))throw Error('Missing illustration '+name);
}
const image=(f,single)=>single?'data:image/png;base64,'+fs.readFileSync(pkg+'imag/'+f+'.png').toString('base64'):'imag/'+f+'.png';
const envelope='<svg class="envelope" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x=".8" y=".8" width="14.4" height="10.4" rx="1.25"/><path d="m1.35 1.8 6.65 5 6.65-5"/></svg>';
function authorLine(p){
 const corresponding=new Set(p.corresponding||[]);
 const authors=p.authors.split(', ').map(raw=>{
   const equal=raw.endsWith('*');
   const name=equal?raw.slice(0,-1):raw;
   const text=esc(name);
   const full=name==='Yufeng Wang'?'<strong>'+text+'</strong>':text;
   const star=equal?'<sup class="equal" aria-label="Equal contribution" title="Equal contribution">*</sup>':'';
   const mail=corresponding.delete(name)?'<sup class="corresponding" role="img" aria-label="Corresponding author" title="Corresponding author">'+envelope+'</sup>':'';
   return '<span class="author">'+full+star+mail+'</span>';
 });
 if(corresponding.size)throw Error('Unknown corresponding author for '+p.id);
 return authors.join(', ');
}
function paper(p,index,single){
 const art=p.id==='hri'?review():p.id==='foam'?gyroid():null;
 const action=p.id==='hri'?'Send a ripple through 86 rings':'Compress and release the GyFoam lattice';
 const author=authorLine(p);
 const links=Object.entries(p.links).map(([label,href])=>`<a href="${href}">${label}</a>`).join('');
 return `<article class="publication" id="${p.id}">
 <div class="paper-text">
 <div class="venue">${p.name}</div>
 <h3 class="paper-title">${esc(p.title)}</h3>
 <p class="names">${author}</p>
 <div class="links">${links}</div>
 </div>
 <figure class="cover${art?'':' plain'}">${art?'<button class="line-art" type="button" aria-label="'+action+'">'+art+'</button>':''}<img src="${image(p.image,single)}" alt="${p.caption}" loading="lazy"></figure>
 </article>`
}
const list=a=>'<ul>'+a.map(x=>'<li><span class="year">'+x[0]+'</span><p>'+x[1]+'</p></li>').join('')+'</ul>';
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function monthYear(date){
 const [year,month]=date.split('.');
 if(!/^\d{4}\.(0[1-9]|1[0-2])$/.test(date)||!months[+month-1])throw Error('Invalid news date: '+date);
 return months[+month-1]+' '+year;
}
// Normalize external links at build time, preserving in-page routes and downloads.
function externalLinks(markup){
 return markup.replace(/<a\b[^>]*>/gi,tag=>{
   if(!/\shref\s*=\s*["'](?:https?:\/\/|mailto:)/i.test(tag)||/\sdownload\b/i.test(tag))return tag;
   return tag.replace(/\s+(?:rel|target)\s*=\s*(?:"[^"]*"|'[^']*')/gi,'').slice(0,-1)+' target="_blank" rel="noopener noreferrer">';
 });
}
const feed=updates=>'<ul class="news-list">'+updates.map(([date,body,icon])=>
  `<li><time class="year" datetime="${esc(date.replace('.', '-'))}">${esc(monthYear(date))}</time><span class="news-icon" aria-hidden="true">${esc(icon||'📌')}</span><p>${body}</p></li>`).join('\n')+'</ul>';
const news=data.updates;
const timeline=rows=>list(rows).replace('<ul>','<ul class="chronology">');
const awards=`<main id="awards" class="page jump-target" tabindex="-1">
 <h1>Awards &amp; Activities</h1>
 <section aria-labelledby="service-heading">
  <h2 id="service-heading">Academic service</h2>
  ${timeline(data.activities)}
 </section>
 <section aria-labelledby="honors-heading">
  <h2 id="honors-heading">Honors &amp; awards</h2>
  ${timeline(data.awards)}
 </section>
</main>`;
const coords=JSON.parse(get('detail.geojson')).features.flatMap(f=>f.geometry.type==='Polygon'?f.geometry.coordinates:f.geometry.coordinates.flat());
const fix=n=>+n.toFixed(2);
const world=coords.filter(r=>r.some(p=>p[1]>-62)).map(r=>'M'+r.slice(0,-1).map(([x,y])=>fix((x+180)*3)+' '+fix((87-y)*3)).join('L')+'Z').join('');
const countries=[...new Set(places.map(x=>x[2]))];
const map=get('map.html').replace('@@PLACES@@',()=>JSON.stringify(places).replaceAll('<','\\u003c')).replace('@@WORLD@@',()=>world);
const icon='<svg viewBox="0 0 20 20" fill="none" aria-hidden="true" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor"><path d="M10 2v11m-4.5-4.5L10 13l4.5-4.5M3.5 14v3h13v-3"/></svg>';
// A single folded strip drawn from back to front. Cover the far walls
// before drawing each closer run so the layer lines remain legible.
function strip(){
 const runs=[
   'M80 8L16 40A14.142 7.071 0 0 0 11.858 45',
   'M11.858 45A14.142 7.071 0 0 0 36 50L100 18A14.142 7.071 0 0 1 124.142 23',
   'M124.142 23A14.142 7.071 0 0 1 120 28L56 60A14.142 7.071 0 0 0 51.858 65',
   'M51.858 65A14.142 7.071 0 0 0 76 70L140 38A14.142 7.071 0 0 1 164.142 43',
   'M164.142 43A14.142 7.071 0 0 1 160 48L96 80A14.142 7.071 0 0 0 91.858 85',
   'M91.858 85A14.142 7.071 0 0 0 116 90L148 74C173 61.5 169 38 192 26.5L202 21.5'
 ];
 let linework='';
 for(const d of runs){
   for(let y=1;y<18;y+=2)linework+='<path d="'+d+'" transform="translate(0 '+y+')" stroke="var(--bg)" stroke-width="2.7"/>';
   for(let y=0;y<=18;y+=3)linework+='<path d="'+d+'" transform="translate(0 '+y+')"/>';
 }
 return '<svg class="tearaway" viewBox="4 0 214 118" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.22" stroke-linecap="round" stroke-linejoin="round">'+linework+
   '<path d="M80 8v18M202 21.5q10 -5 10 4t-10 14" fill="var(--bg)"/><ellipse transform="translate(204 29.5) skewY(-26.565)" rx="2.15" ry="2.7" fill="currentColor"/></svg>';
}
function drawing(art){
 if(art==='tearaway')return strip();
 let curves=[];
   for(let k=0;k<=27;k++){
     const a=k/27*1.54-.16;
     const x=36+70*(1-Math.cos(a)),y=98-70*Math.sin(a);
     curves.push(`<ellipse cx="${fix(x)}" cy="${fix(y)}" rx="${k%2===0?22:16}" ry="5.3" transform="rotate(${fix(a*180/Math.PI)} ${fix(x)} ${fix(y)})"/>`);
   }
   curves.push('<path d="M89.6 7.6l53-8M98 51l52-9.6"/>');
 return '<svg aria-hidden="true" viewBox="0 -6 182 126" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.3">'+curves.join('')+'</svg>';
}
function renderNote(post, single){
 let n=0;
 return post.text.map(b=>{
   if(typeof b==='string')return '<p>'+esc(b)+'</p>';
   if(b.h)return '<h2>'+esc(b.h)+'</h2>';
   if(b.sub)return '<h3>'+esc(b.sub)+'</h3>';
   const files=b.images.map((name,i)=>{
     if(!/^[a-z0-9-]+\.(png|jpeg)$/.test(name))throw Error('Invalid figure name');
     const path='imag/'+name;
     const src=single?'data:image/'+name.split('.').pop()+';base64,'+fs.readFileSync(pkg+path).toString('base64'):path;
     const alt=esc(b.altText[i]), [w,h]=b.dimensions[i];
     return `<button type="button" class="enlarge" aria-haspopup="dialog" aria-label="Enlarge ${alt}"${b.options&&i?' hidden':''}><img src="${src}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${alt}"></button>`;
   }).join('');
   const options=b.options?`<div class="variants" role="group" aria-label="Compare the five support paths">${b.options.map(([letter,name,detail],i)=>
     `<button type="button" class="variant" aria-label="${esc(letter+' · '+name)}" aria-pressed="${i===0}" data-detail="${esc(detail)}"><span>${esc(letter)}</span><b>${esc(name)}</b></button>`).join('')}</div><p class="detail" aria-live="polite">${esc(b.options[0][2])}</p>`:'';
   return `<figure class="note-figure ${esc(b.fig)}${b.rotate?' turned':''}"><div class="plates">${files}</div>${options}<figcaption><strong>Fig. ${++n}</strong> ${esc(b.caption)}</figcaption></figure>`;
 }).join('\n');
}
const makeBlog=single=>`<main id="blog" class="page">
 <div id="blog-index" class="jump-target" tabindex="-1">
  <div class="blog-intro"><h1>Blog</h1><p>Notes on things I make and notice.</p></div>
  <div class="journal-list">${posts.map((p,i)=>`<a class="journal-entry" href="#blog/${p.slug}"><div><span class="venue">${esc(p.category)}</span><h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p></div>${drawing(p.art)}</a>`).join('\n')}</div>
 </div>
 ${posts.map((p,i)=>`<article id="blog/${esc(p.slug)}" class="post jump-target" tabindex="-1" data-slug="${p.slug}">
  <a class="back" href="#blog">← All posts</a>
  <h1>${esc(p.title)}</h1><p class="opening">${esc(p.lead)}</p>
  ${p.text.some(b=>b.fig)?'':'<div class="post-art">'+drawing(p.art)+'</div>'}
  <div class="prose">${renderNote(p,single)}</div>
  ${posts.length>1?'<a class="next" href="#blog/'+posts[(i+1)%posts.length].slug+'">'+esc(posts[(i+1)%posts.length].title)+' →</a>':''}
 </article>`).join('\n')}
 <dialog id="viewer" aria-label="Enlarged figure">
  <div class="viewer-controls"><span aria-live="polite" id="position"></span>
   <button type="button" data-action="prev" aria-label="Previous image">←</button>
   <button type="button" data-action="next" aria-label="Next image">→</button>
   <button type="button" data-action="zoom" aria-label="Zoom in" aria-pressed="false">＋</button>
   <button type="button" data-action="close" aria-label="Close image" autofocus>×</button>
  </div>
  <div class="viewer-scroll" tabindex="0"><div class="viewer-frame"></div></div>
  <p class="viewer-caption"></p>
 </dialog>
</main>`;
function build(mode){
 const single=mode==='single';
 const blog=single||mode==='blog'?makeBlog(single):'';
 let shell=get('index.html').replace('<div class="site">',single?'<div class="site bundled">':'<div class="site">').replaceAll('@@DOWN@@',icon);
 const secondary=mode==='awards'||mode==='blog';
 if(secondary){
   const name=mode==='awards'?'Awards &amp; Activities':'Blog';
   const desc=mode==='awards'?'Honors, awards, and academic service by Yufeng Wang.':'Short notes by Yufeng Wang on making things and everyday objects.';
   shell=shell.replace(/<main id="home"[\s\S]*?<\/main>/,'')
     .replace(/href="#(about|publications|news)"/g,'href="index.html#$1"')
     .replace(/<title>[^<]+<\/title>/,'<title>'+name+' — Yufeng Wang</title>')
     .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="'+desc+'">')
     .replace('class="skip" href="index.html#about"','class="skip" href="#'+mode+'"')
     .replace('class="top" href="index.html#about"','class="top" href="#'+mode+'"');
 }else{
   shell=shell.replace('@@NEWS@@',()=>feed(news)).replace('@@MAP@@',()=>map).replace('@@PORTRAIT@@',()=>image('Yufeng',single)).replace('@@PAPERS@@',()=>data.papers.map((p,i)=>paper(p,i,single)).join('\n'));
 }
 for(const [id,content] of Object.entries({blog,awards})){
   const placeholder='@@'+id.toUpperCase()+'@@';
   shell=shell.replace(placeholder,()=>single?content:(mode===id?content:''));
   if(!single && mode!==id)shell=shell.replace('data-view="'+id+'" href="#'+id+'"','data-view="'+id+'" href="'+id+'.html"');
 }
 shell=externalLinks(shell);
 if(single){
   shell=shell.replace('@@CV@@','').replace('href="#cv"',()=>'href="data:application/pdf;base64,'+fs.readFileSync(pkg+cv).toString('base64')+'"').replace('/*STYLES*/',()=>get('site.css')).replace('/*SCRIPT*/',()=>get('site.js')+'\n'+get('atlas.js')+'\n'+get('interaction.js'));
 }else{
   shell=shell.replace('@@CV@@','').replaceAll('href="#cv"','href="'+cv+'"').replace('<style>/*STYLES*/</style>','<link rel="stylesheet" href="assets/site.css">').replace('<script>/*SCRIPT*/</script>',(secondary?'':'<script src="assets/atlas.js"></script><script src="assets/interaction.js"></script>')+'<script src="assets/site.js"></script>');
 }
 if(shell.includes('@@')||shell.includes('data-paper')||/<dialog/.test(shell.split('<main id="blog"')[0].split('<script>/*SCRIPT*/')[0]))throw Error('check template');
 fs.writeFileSync(single?out+'Yufeng-Wang.html':pkg+mode+'.html',shell);
}
for(const f of ['site.css','site.js','atlas.js','interaction.js'])fs.copyFileSync(f,pkg+'assets/'+f);
['index','blog','awards'].forEach(build);
if(process.argv.includes('--offline'))build('single');
console.log({cities:places.length,countries,posts:posts.length,awards:data.awards.length,worldBytes:world.length});
