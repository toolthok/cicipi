/* CISIPI Studio — satu mesin kanvas, banyak tool (preset di studio-presets.js).
   Preset: {sizes,themes,slots,fields,opts,bgRemove,trim,work,slotCount(v),draw(g)} */
(function(){
const C=window.CISIPI,I=C.img,$=C.$,UI=C.UI;
const FD='"Space Grotesk","Inter",Arial,sans-serif',FB='"Inter",Arial,sans-serif',FS='Georgia,"Times New Roman",serif';
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=document.createElement('style');
st.textContent=`.step{font:700 12px var(--font-head);color:var(--brand2);text-transform:uppercase;letter-spacing:.05em;margin:12px 0 6px}
.stage{display:flex;justify-content:center;background:var(--bg);border-radius:10px;padding:8px}
#cv{max-width:100%;max-height:72vh;width:auto;height:auto;touch-action:none;border-radius:4px;box-shadow:0 2px 14px rgba(0,0,0,.5);cursor:pointer}
#pickCv{max-height:40vh;width:auto}
.sample{display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--border);border-radius:99px;padding:4px 6px 4px 4px;font:700 12px ui-monospace,Menlo,monospace}
.sample i{width:18px;height:18px;border-radius:50%;border:2px solid var(--border);display:inline-block}
.sample button{background:none;border:0;color:var(--muted);cursor:pointer;font-size:16px;padding:0 4px}
.th{width:38px;height:38px;border-radius:10px;border:2px solid var(--border);cursor:pointer;padding:0}.th.on{border-color:var(--brand);box-shadow:0 0 0 2px var(--brand-soft)}
.aibox{background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:12px}.aibox summary{cursor:pointer;font:700 13px var(--font-head);color:var(--brand2)}.aibox textarea{font-size:13px}
.slotrow{display:flex;align-items:center;gap:8px;margin-bottom:6px}.slotrow span{flex:1;font-size:13px;color:var(--muted)}`;
document.head.appendChild(st);

function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

function mount(id){
  const P=window.STUDIO_PRESETS[id];if(!P)return;
  const v={},slots=[],maxSlots=(P.slots||[]).length;let hits=[],th=P.themes[0],size=P.sizes[0],active=0,exporting=false,raf=0,picker=null;
  (P.fields||[]).forEach(f=>v[f.k]=f.def||'');(P.opts||[]).forEach(o=>v[o.k]=o.def);Object.assign(v,P.defaults||{});
  const app=$('app');
  app.innerHTML=`<div class="two-col"><div>
    <div class="card tight"><div class="stage"><canvas id="cv"></canvas></div><p class="hint" id="hint"></p>
      <div class="row mt"><button class="btn" id="dlP">⬇️ Unduh PNG</button><button class="btn secondary" id="dlJ">JPG</button></div></div>
    <div class="card tight hidden" id="bgCard"><div class="step" style="margin-top:0">Hapus latar foto utama</div><div id="bgBar"></div><div id="bgAI" class="hidden"></div><div id="bgMan">
      <div class="stage"><div id="pickWrap"></div></div><p class="hint">Ketuk warna latar lama. Di HP: geser untuk membidik, lepas untuk mengambil.</p>
      <div class="chips" id="smp"></div>
      <label>Toleransi: <span id="tv">20</span></label><input type="range" id="tl" min="1" max="100" value="20">
      <label>Mode</label><select id="md"><option value="edge">Dari tepi foto</option><option value="connected">Area menyambung dari titik</option><option value="all">Semua yang cocok</option></select>
      <label>Kikis tepi: <span id="ev">1</span>px</label><input type="range" id="er" min="0" max="6" value="1">
      <label>Halus tepi: <span id="fv">1</span>px</label><input type="range" id="fe" min="0" max="5" value="1"></div></div>
  </div><div class="card" id="ctl"></div></div>`;
  const cv=$('cv'),ctx=cv.getContext('2d'),ctl=$('ctl');
  $('hint').textContent=P.hint||'Ketuk area foto di gambar untuk memilih foto. Geser foto untuk memindah, cubit untuk zoom.';

  /* ---------- panel kontrol ---------- */
  const useAI=(P.fields||[]).length>=2;
  const hAI=!useAI?'':`<div class="aibox" id="aiBox">
    <p class="hint">① Tulis kebutuhanmu → ② salin prompt ke chat AI → ③ tempel jawabannya di bawah.</p>
    <label>Kebutuhanmu</label><textarea id="aiNeed" style="min-height:56px" placeholder="${E(P.aiEx||'Ceritakan singkat: untuk apa, siapa sasarannya, dan nada yang diinginkan.')}"></textarea>
    <button class="btn secondary block mt" id="aiMk">📋 Buat &amp; salin prompt</button>
    <textarea id="aiP" class="hidden" readonly style="min-height:90px;margin-top:8px"></textarea>
    <div class="chips mt"><a class="chip" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a><a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener">Claude ↗</a><a class="chip" href="https://gemini.google.com/" target="_blank" rel="noopener">Gemini ↗</a></div>
    <label>Jawaban AI (tempel di sini)</label><textarea id="aiAns" style="min-height:80px" placeholder='{"..." : "..."}'></textarea>
    <button class="btn block mt" id="aiGo">✨ Terapkan ke desain</button></div>`;
  let h='';
  if(maxSlots){h+='<div class="step" style="margin-top:0">Foto</div>';P.slots.forEach((s,i)=>h+=`<div class="slotrow" data-i="${i}"><span>${E(s.n)}</span><button class="btn small secondary" data-a="pick">Pilih</button><button class="btn small ghost" data-a="clr">✕</button></div>`);
    h+='<div id="zmBox" class="hidden"><label>Zoom foto terpilih: <span id="zv">100</span>%</label><input type="range" id="zm" min="40" max="300" value="100"></div>'}
  h+='<div class="step">Ukuran</div><div class="chips" id="sz"></div><div class="step">Tema warna</div><div class="chips" id="tm"></div>';
  (P.fields||[]).forEach(f=>h+=`<label>${E(f.label)}</label>`+(f.area?`<textarea data-f="${f.k}" style="min-height:64px" placeholder="${E(f.ph||'')}">${E(f.def||'')}</textarea>`:`<input data-f="${f.k}" value="${E(f.def||'')}" placeholder="${E(f.ph||'')}">`));
  (P.opts||[]).forEach(o=>{h+=o.type==='check'?`<label><input type="checkbox" data-o="${o.k}" ${o.def?'checked':''}> ${E(o.label)}</label>`:`<div class="step">${E(o.label)}</div><div class="chips" data-oc="${o.k}"></div>`});
  ctl.innerHTML=(useAI?'<div id="modeBar"></div><div id="paneAI" class="hidden">'+hAI+'</div>':'')+'<div id="paneM">'+h+'</div>';
  const modeTabs=useAI?C.tabs($('modeBar'),[['m','✍️ Isi manual'],['a','✨ Isi dengan AI']],{m:$('paneM'),a:$('paneAI')},null,'m'):null;
  const chips=(box,items,get,set,label=x=>x)=>{box.innerHTML='';items.forEach(it=>{const c=document.createElement('span');c.className='chip'+(get(it)?' on':'');c.textContent=label(it);c.onclick=()=>{set(it);chips(box,items,get,set,label);draw()};box.appendChild(c)})};
  chips($('sz'),P.sizes,s=>s===size,s=>{size=s;slots.forEach(x=>{if(x){x.ox=x.oy=0}})},s=>s.n);
  const tm=$('tm'),thB=[];P.themes.forEach(t=>{const b=document.createElement('button');thB.push(b);b.className='th'+(t===th?' on':'');b.title=t.n;b.style.background=`linear-gradient(135deg,${t.bg},${t.bg2||t.bg})`;b.onclick=()=>{th=t;tm.querySelectorAll('.th').forEach(x=>x.classList.toggle('on',x===b));draw()};tm.appendChild(b)});
  ctl.querySelectorAll('[data-f]').forEach(el=>el.addEventListener('input',()=>{v[el.dataset.f]=el.value;draw()}));
  ctl.querySelectorAll('[data-o]').forEach(el=>el.addEventListener('change',()=>{v[el.dataset.o]=el.checked;draw()}));
  const optR={};ctl.querySelectorAll('[data-oc]').forEach(box=>{const o=P.opts.find(x=>x.k===box.dataset.oc);optR[o.k]=()=>chips(box,o.items,x=>v[o.k]===x,x=>{v[o.k]=x;rows()});optR[o.k]()});
  function rows(){if(!maxSlots)return;const n=P.slotCount?P.slotCount(v):maxSlots;ctl.querySelectorAll('.slotrow').forEach(r=>r.classList.toggle('hidden',+r.dataset.i>=n))}
  /* ---------- foto ---------- */
  function openPicker(i){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(f.files[0])loadSlot(i,f.files[0])};f.click()}
  async function loadSlot(i,file){
    if(!/^image\//.test(file.type)){UI.toast('File bukan gambar','err');return}
    try{const img=await I.fileToImage(file),src=I.toWork(img,P.work||1600);slots[i]={src,img:src,ox:0,oy:0,z:1,samples:[],mode:(i===0&&typeof bgTabs!=='undefined'&&bgTabs.get()==='a')?'ai':'manual'};active=i;
      if(i===0&&P.bgRemove)startBg();zoomUI();draw()}catch(e){UI.toast('Gagal memuat gambar','err')}}
  ctl.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const i=+b.closest('.slotrow').dataset.i;
    if(b.dataset.a==='pick')openPicker(i);else{slots[i]=null;if(i===0)$('bgCard').classList.add('hidden');zoomUI();draw()}});
  function zoomUI(){const s=slots[active];$('zmBox')&&$('zmBox').classList.toggle('hidden',!(s&&s.src));if(s){$('zm').value=Math.round(s.z*100);$('zv').textContent=Math.round(s.z*100)}}
  $('zm')&&($('zm').oninput=e=>{const s=slots[active];if(s){s.z=e.target.value/100;$('zv').textContent=e.target.value;draw()}});
  /* ---------- hapus latar (slot 0) ---------- */
  const aiw=I.aiWidget({getSrc:()=>slots[0]&&slots[0].src,onMask:a=>{slots[0].ai=a;slots[0].mode='ai';recut()}});
  $('bgAI').appendChild(aiw);
  const bgTabs=C.tabs($('bgBar'),[['m','🎯 Pipet (manual)'],['a','🤖 AI']],{m:$('bgMan'),a:$('bgAI')},id=>{if(slots[0]){slots[0].mode=id==='a'?'ai':'manual';recut()}},'m');
  function startBg(){const s=slots[0];$('bgCard').classList.remove('hidden');aiw.reset();
    const w=$('pickWrap');w.innerHTML='<canvas id="pickCv"></canvas>';const pc=$('pickCv');pc.width=s.src.width;pc.height=s.src.height;pc.getContext('2d').drawImage(s.src,0,0);
    picker=I.picker(pc,s.src,p=>{if(s.samples.length>=6){UI.toast('Maks 6 titik','warn');return}s.samples.push(p);smp();recut()});smp()}
  function smp(){const s=slots[0],b=$('smp');b.innerHTML='';s.samples.forEach((p,i)=>{const d=document.createElement('span');d.className='sample';const c=I.hex(p.r,p.g,p.b);
    d.innerHTML=`<i style="background:${c}"></i>${i+1} ${c}<button title="Hapus">×</button>`;d.querySelector('button').onclick=()=>{s.samples.splice(i,1);smp();recut()};b.appendChild(d)});picker&&picker.setSamples(s.samples)}
  let rc=0;function recut(){if(rc)return;rc=requestAnimationFrame(()=>{rc=0;const s=slots[0];if(!s)return;
    if(s.mode==='ai'&&s.ai){const c=I.cutCanvas(s.src,s.ai);s.img=P.trim?I.trim(c):c}else if(!s.samples.length){s.img=s.src}else{const w=s.src.width,hh=s.src.height,d=s.src.getContext('2d').getImageData(0,0,w,hh).data,
      c=I.cutCanvas(s.src,I.key(d,w,hh,s.samples,{tol:+$('tl').value,mode:$('md').value,erode:+$('er').value,feather:+$('fe').value}));s.img=P.trim?I.trim(c):c}
    draw()})}
  [['tl','tv'],['er','ev'],['fe','fv']].forEach(([a,b])=>$(a).addEventListener('input',e=>{$(b).textContent=e.target.value;recut()}));$('md').onchange=recut;
  /* ---------- gambar ---------- */
  const wrapText=(str,w)=>{const out=[];String(str).split('\n').forEach(par=>{let line='';par.split(/\s+/).forEach(wd=>{const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w&&line){out.push(line);line=wd}else line=t});out.push(line)});return out};
  const g={ctx,v,
    bg(){const gr=ctx.createLinearGradient(0,0,g.W,g.H);gr.addColorStop(0,th.bg);gr.addColorStop(1,th.bg2||th.bg);ctx.fillStyle=gr;ctx.fillRect(0,0,g.W,g.H)},
    rect(x,y,w,h,fill,o={}){ctx.save();rr(ctx,x,y,w,h,o.r||0);if(fill){ctx.globalAlpha=o.a==null?1:o.a;ctx.fillStyle=fill;ctx.fill()}if(o.stroke){ctx.globalAlpha=1;ctx.lineWidth=o.sw||2;ctx.strokeStyle=o.stroke;ctx.stroke()}ctx.restore()},
    circle(cx,cy,r,fill,o={}){ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,6.2832);if(fill){ctx.globalAlpha=o.a==null?1:o.a;ctx.fillStyle=fill;ctx.fill()}if(o.stroke){ctx.globalAlpha=1;ctx.lineWidth=o.sw||2;ctx.strokeStyle=o.stroke;ctx.stroke()}ctx.restore()},
    measure(str,size,weight=800,font=FB){ctx.font=`${weight} ${size}px ${font}`;return ctx.measureText(str).width},
    pill(str,x,y,size,bgc,fg,o={}){const w=g.measure(str,size,o.weight||800,o.font||FB)+size*1.2,h=size*1.7;g.rect(x,y,w,h,bgc,{r:h/2});
      ctx.save();ctx.font=`${o.weight||800} ${size}px ${o.font||FB}`;ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(str,x+w/2,y+h/2+size*.04);ctx.restore();return{w,h}},
    text(str,x,y,w,o={}){if(!str)return{h:0,w:0,size:0};
      o=Object.assign({size:48,weight:800,font:FB,color:th.fg,align:'left',lh:1.18,maxLines:3,maxH:1e9,upper:false,ls:0,a:1},o);if(o.upper)str=String(str).toUpperCase();
      let sz=o.size,lines;ctx.save();if('letterSpacing' in ctx)ctx.letterSpacing=o.ls+'px';
      for(;;){ctx.font=`${o.italic?'italic ':''}${o.weight} ${sz}px ${o.font}`;lines=wrapText(str,w);if((lines.length<=o.maxLines&&lines.length*sz*o.lh<=o.maxH)||sz<=12)break;sz*=.93}
      lines=lines.slice(0,o.maxLines);ctx.textBaseline='top';ctx.textAlign=o.align;ctx.globalAlpha=o.a;let mw=0;
      const ax=o.align==='center'?x+w/2:o.align==='right'?x+w:x;
      lines.forEach((l,i)=>{const ly=y+i*sz*o.lh,lw=ctx.measureText(l).width;mw=Math.max(mw,lw);
        if(o.stroke){ctx.lineWidth=sz*.16;ctx.lineJoin='round';ctx.strokeStyle=o.stroke;ctx.strokeText(l,ax,ly)}
        ctx.fillStyle=o.color;ctx.fillText(l,ax,ly);
        if(o.strike){const sx=o.align==='center'?ax-lw/2:o.align==='right'?ax-lw:ax;ctx.fillRect(sx,ly+sz*.52,lw,Math.max(2,sz*.07))}});
      ctx.restore();return{h:lines.length*sz*o.lh,w:mw,size:sz}},
    has:i=>!!(slots[i]&&slots[i].img),
    photo(i,x,y,w,h,o={}){const s=slots[i];hits.push({i,x,y,w,h,empty:!(s&&s.img)});
      const shape=o.shape,path=()=>{if(shape==='circle'){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,6.2832)}else rr(ctx,x,y,w,h,shape==='round'?Math.min(w,h)*.12:(o.r||0))};
      if(!(s&&s.img)){if(exporting)return;ctx.save();path();ctx.fillStyle='rgba(128,128,128,.22)';ctx.fill();ctx.setLineDash([12,10]);ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.stroke();
        ctx.setLineDash([]);ctx.fillStyle='rgba(255,255,255,.9)';ctx.textAlign='center';ctx.textBaseline='middle';const f=Math.min(w,h)*.12;ctx.font=`700 ${f}px ${FB}`;ctx.fillText('＋ Foto',x+w/2,y+h/2);ctx.restore();return}
      const fit=o.fit||'cover',iw=s.img.width,ih=s.img.height,sc=(fit==='cover'?Math.max:Math.min)(w/iw,h/ih)*s.z,dw=iw*sc,dh=ih*sc,dx=x+w/2+s.ox*w-dw/2,dy=y+h/2+s.oy*h-dh/2;
      ctx.save();if(shape||fit==='cover'){path();ctx.clip()}
      if(o.shadow){ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=g.W*.035;ctx.shadowOffsetY=g.W*.018}
      ctx.drawImage(s.img,dx,dy,dw,dh);ctx.restore();
      if(o.ring){ctx.save();path();ctx.lineWidth=o.ring.w;ctx.strokeStyle=o.ring.c;ctx.stroke();ctx.restore()}}
  };
  function dims(){if(size.auto){const s=slots[0];if(s&&s.src){const k=Math.min(1,P.work||1600)/Math.max(s.src.width,s.src.height);return[Math.round(s.src.width*k),Math.round(s.src.height*k)]}return[1080,1080]}return[size.w,size.h]}
  function render(){const[W,H]=dims();if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.W=W;g.H=H;g.th=th;g.exporting=exporting;hits=[];ctx.clearRect(0,0,W,H);ctx.save();P.draw(g);ctx.restore()}
  function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
  /* ---------- interaksi kanvas ---------- */
  const hitAt=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*cv.width,y=(e.clientY-r.top)/r.height*cv.height;for(let k=hits.length-1;k>=0;k--){const h=hits[k];if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)return h}return null};
  const ptr=new Map();let tgt=null,moved=false,d0=0,z0=1;
  cv.addEventListener('pointerdown',e=>{const h=hitAt(e);if(!h||h.empty)return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});tgt=h;active=h.i;moved=false;zoomUI();
    if(ptr.size===2){const[a,b]=[...ptr.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);z0=slots[h.i].z}});
  cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p||!tgt)return;const s=slots[tgt.i],r=cv.getBoundingClientRect(),k=cv.width/r.width;
    if(ptr.size===1){s.ox+=(e.clientX-p.x)*k/tgt.w;s.oy+=(e.clientY-p.y)*k/tgt.h;moved=true}p.x=e.clientX;p.y=e.clientY;
    if(ptr.size===2){const[a,b]=[...ptr.values()];s.z=Math.max(.4,Math.min(3,z0*Math.hypot(a.x-b.x,a.y-b.y)/d0));moved=true;zoomUI()}draw()});
  const up=e=>{ptr.delete(e.pointerId);if(!ptr.size)tgt=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('click',e=>{if(moved){moved=false;return}const h=hitAt(e);if(h&&h.empty)openPicker(h.i)});
  cv.addEventListener('wheel',e=>{const h=hitAt(e);if(!h||h.empty)return;e.preventDefault();const s=slots[h.i];s.z=Math.max(.4,Math.min(3,s.z*Math.exp(-e.deltaY/600)));active=h.i;zoomUI();draw()},{passive:false});

  /* ---------- Bantu AI (salin prompt → tempel jawaban) ---------- */
  const lim=f=>f.max||(f.area?220:80);
  if(useAI){
  function aiPrompt(){const need=$('aiNeed').value.trim()||'(isi sesuai kebutuhan umum tool ini)';
    const fl=(P.fields||[]).map(f=>`- "${f.k}": ${f.label}${f.area?' (boleh beberapa baris, pisahkan dengan \\n)':''}, maksimal ${lim(f)} karakter. Contoh: "${f.def||f.ph||''}"`).join('\n');
    const ol=(P.opts||[]).filter(o=>o.type!=='check').map(o=>`- "${o.k}": ${o.label}, pilih salah satu: ${o.items.map(i=>'"'+i+'"').join(', ')}`).join('\n');
    return `Kamu membantu mengisi teks untuk desain "${P.meta.name}" (${P.meta.desc})\n\nKebutuhan pengguna:\n${need}\n\nIsi bidang berikut:\n${fl}\n${ol}${ol?'\n':''}- "theme": tema warna, pilih salah satu: ${P.themes.map(t=>'"'+t.n+'"').join(', ')}\n\nAturan:\n- Balas HANYA satu objek JSON valid. Tanpa penjelasan, tanpa markdown atau backtick.\n- Hanya pakai kunci di atas. Bidang yang tidak perlu boleh "".\n- Bahasa Indonesia yang natural dan singkat.\n- Jangan mengarang harga, nomor telepon, alamat, atau fakta yang tidak ada di kebutuhan. Jika tidak diketahui, pakai placeholder seperti "Rp..." atau "08xx-xxxx-xxxx".${P.aiHint?'\n- '+P.aiHint:''}`}
  async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(x){return false}}}
  $('aiMk').onclick=async()=>{const t=aiPrompt(),b=$('aiP');b.value=t;b.classList.remove('hidden');UI.toast(await copy(t)?'Prompt disalin — tempel ke chat AI':'Salin manual dari kotak prompt','ok')};
  function parseJSON(t){t=String(t).replace(/```(?:json)?/gi,'').trim();const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<=a)return null;const j=t.slice(a,b+1);
    try{return JSON.parse(j)}catch(e){try{return JSON.parse(j.replace(/[“”]/g,'"'))}catch(x){return null}}}
  $('aiGo').onclick=()=>{const o=parseJSON($('aiAns').value);if(!o||typeof o!=='object'||Array.isArray(o)){UI.toast('Jawaban AI bukan JSON yang valid. Minta AI membalas JSON saja.','err');return}
    let n=0;(P.fields||[]).forEach(f=>{const x=o[f.k];if(typeof x!=='string'&&typeof x!=='number')return;let t=String(x).replace(/\r/g,'').trim().slice(0,lim(f));if(!f.area)t=t.replace(/\n+/g,' ');
      v[f.k]=t;const el=ctl.querySelector(`[data-f="${f.k}"]`);if(el)el.value=t;n++});
    (P.opts||[]).forEach(op=>{if(op.type!=='check'&&op.items.includes(o[op.k])){v[op.k]=o[op.k];optR[op.k]();n++}});
    const ti=P.themes.findIndex(t=>String(o.theme||'').toLowerCase()===t.n.toLowerCase());if(ti>=0){th=P.themes[ti];thB.forEach((b,i)=>b.classList.toggle('on',i===ti))}
    rows();draw();if(n&&modeTabs)modeTabs.set('m');UI.toast(n?`${n} isian terisi ✓ — periksa dan ubah di tab Isi manual`:'Tidak ada kunci yang cocok di jawaban AI',n?'ok':'warn')};
  }
  /* ---------- unduh ---------- */
  function out(type,ext,q){exporting=true;render();cv.toBlob(b=>{exporting=false;render();if(!b){UI.toast('Gagal membuat gambar','err');return}I.save(b,`${id}-${Date.now().toString(36)}.${ext}`);UI.toast('Diunduh ✓','ok')},type,q)}
  $('dlP').onclick=()=>out('image/png','png');$('dlJ').onclick=()=>out('image/jpeg','jpg',.93);
  rows();render();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);
}
C.studio={mount,FD,FB,FS};
})();
