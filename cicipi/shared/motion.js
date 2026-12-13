/* CISIPI Motion — video teks animasi di browser (kanvas + MediaRecorder).
   Naskah (1 baris = 1 adegan) + style (template animasi) + tema → pratinjau → rekam jadi video. */
(function(){
const C=window.CISIPI,$=C.$,UI=C.UI;
const FD='"Space Grotesk","Inter","Arial Black",Arial,sans-serif',FP='"Luckiest Guy",Impact,"Arial Black",sans-serif',FM='"Courier New",Courier,monospace';
const cl=x=>Math.max(0,Math.min(1,x));
const E={out:t=>1-Math.pow(1-cl(t),3),back:t=>{t=cl(t);const c=2.70158;return 1+c*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2)}};
const THEMES=[{n:'Putih',bg:'#f5f4f0',fg:'#111111',ac:'#e63946'},{n:'Hitam',bg:'#0d0d12',fg:'#ffffff',ac:'#ffd166'},{n:'Merah',bg:'#e11d2e',fg:'#ffffff',ac:'#ffe14d'},{n:'Kuning',bg:'#ffd400',fg:'#111111',ac:'#e11d2e'},{n:'Biru',bg:'#1d4ed8',fg:'#ffffff',ac:'#ffe14d'},{n:'Pink',bg:'#f15bb5',fg:'#ffffff',ac:'#fff176'},{n:'Neon',bg:'#07070f',fg:'#e8fbff',ac:'#00f0ff'}];
const ASPECTS=[{n:'9:16 Reels/TikTok',w:720,h:1280},{n:'4:5 Feed',w:720,h:900},{n:'1:1 Persegi',w:720,h:720}];
const SPEEDS=[{n:'Cepat',k:.75},{n:'Normal',k:1},{n:'Pelan',k:1.3}];
const SAMPLES={'Hook jualan':'Capek *edit video* tiap hari?\nGue juga dulu gitu.\nSekarang cukup *3 langkah*:\nPilih template.\nTulis naskah.\nDownload *videonya*.\nCoba sekarang, gratis!','Motivasi':'Gak ada yang *instan*.\nSemua orang sukses\npernah *mulai dari nol*.\nYang beda cuma satu:\nmereka *gak berhenti*.\nMulai hari ini.','Fakta cepat':'Tahukah kamu?\nMadu *gak pernah basi*.\nBahkan madu dari makam Mesir kuno\nmasih *aman dimakan*.\nKarena kadar air-nya *sangat rendah*.','Promo':'*FLASH SALE* hari ini!\nDiskon sampai *50%*.\nStok terbatas.\nPesan sebelum *jam 12 malam*.\nChat kami sekarang!'};
/* ---------- tata letak teks ---------- */
function parse(text){const toks=[];let em=false;String(text).split(/\s+/).filter(Boolean).forEach(raw=>{if(raw.startsWith('*'))em=true;const e=/\*[.,!?:;…]*$/.test(raw);toks.push({w:raw.replace(/\*/g,''),em});if(e)em=false});return toks}
function layout(ctx,toks,o){let size=o.size,lines,sp;
  for(let guard=0;guard<40;guard++){ctx.font=`${o.weight} ${size}px ${o.font}`;sp=ctx.measureText(' ').width;lines=[];let cur={toks:[],w:0};
    toks.forEach(t=>{const w=ctx.measureText(o.upper?t.w.toUpperCase():t.w).width,add=(cur.toks.length?sp:0)+w;if(cur.w+add>o.maxW&&cur.toks.length){lines.push(cur);cur={toks:[],w:0}}cur.w+=(cur.toks.length?sp:0)+w;cur.toks.push({w:t.w,em:t.em,width:w})});lines.push(cur);
    if((lines.length*size*o.lh<=o.maxH&&lines.every(l=>l.w<=o.maxW*1.001))||size<=14)break;size*=.93}
  const lh=size*o.lh;lines.forEach((ln,i)=>{let x=o.align==='left'?0:-ln.w/2;ln.toks.forEach(t=>{t.x=x;x+=t.width+sp});ln.y=i*lh});
  return{lines,size,lh,h:lines.length*lh,sp}}
/* ---------- style (template animasi) ---------- */
const STYLES={
 minimal:{n:'Minimalis',d:'Bersih, teks naik halus',th:0,sfx:'tick',draw(g,L){const{ctx,W,H,th,s,d}=g;g.bg(th.bg);const a=Math.min(E.out(s/.45),cl((d-s)/.25));ctx.globalAlpha=a;
  const y0=H/2-L.h/2+(1-E.out(s/.5))*H*.035;ctx.save();ctx.translate(W/2,y0-W*.1);ctx.rotate(Math.PI/4);const k=E.back(s/.5)*W*.045;ctx.fillStyle=th.ac;ctx.fillRect(-k/2,-k/2,k,k);ctx.restore();
  L.lines.forEach(ln=>ln.toks.forEach(t=>g.word(t,W/2+t.x,y0+ln.y,t.em?th.ac:th.fg)));ctx.globalAlpha=1},o:{size:.12,weight:800,font:FD,maxW:.8,maxH:.5,lh:1.12,align:'center'}},
 kinetic:{n:'Kinetic Kata',d:'Kata muncul satu-satu, memantul',th:1,sfx:'pop',draw(g,L){const{ctx,W,H,th,s,d}=g;g.bg(th.bg);const y0=H/2-L.h/2;let k=0;ctx.globalAlpha=cl((d-s)/.2);
  L.lines.forEach(ln=>ln.toks.forEach(t=>{const tk=(s-k*.11)/.38;k++;if(tk<=0)return;const sc=E.back(tk)*(t.em?1.14:1),cx=W/2+t.x+t.width/2,cy=y0+ln.y+L.size*.5;
   ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${L.weight} ${L.size}px ${L.font}`;ctx.fillStyle=t.em?th.ac:th.fg;ctx.fillText(t.w,0,0);ctx.restore()}));ctx.globalAlpha=1},o:{size:.13,weight:900,font:FD,maxW:.84,maxH:.6,lh:1.1,align:'center'}},
 pop:{n:'Pop Komik',d:'Sinar komik, huruf tebal bergaris',th:3,sfx:'pow',draw(g,L){const{ctx,W,H,th,s,d,t}=g;g.bg(th.bg);ctx.save();ctx.translate(W/2,H/2);ctx.rotate(t*.18);const R=Math.hypot(W,H);
  for(let i=0;i<24;i+=2){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,i*Math.PI/12,(i+1)*Math.PI/12);ctx.closePath();ctx.fillStyle='rgba(255,255,255,.2)';ctx.fill()}ctx.restore();
  const k=E.back(s/.32),y0=H/2-L.h/2;ctx.save();ctx.globalAlpha=cl((d-s)/.18);ctx.translate(W/2,H/2);ctx.rotate(-.07);ctx.scale(k,k);ctx.translate(-W/2,-H/2);
  L.lines.forEach(ln=>ln.toks.forEach(t=>{const x=W/2+t.x,y=y0+ln.y;ctx.font=`${L.weight} ${L.size}px ${L.font}`;ctx.textAlign='left';ctx.textBaseline='top';ctx.lineJoin='round';ctx.lineWidth=L.size*.2;ctx.strokeStyle='#111';const w=t.w.toUpperCase();ctx.strokeText(w,x,y);ctx.fillStyle='#111';ctx.fillText(w,x+L.size*.05,y+L.size*.06);ctx.fillStyle=t.em?th.ac:th.fg;ctx.fillText(w,x,y)}));ctx.restore()},o:{size:.14,weight:400,font:FP,maxW:.84,maxH:.55,lh:1.08,align:'center',upper:true}},
 swiss:{n:'Swiss',d:'Rapi, rata kiri, nomor adegan',th:0,sfx:'whoosh',draw(g,L){const{ctx,W,H,th,s,d,i,n}=g;g.bg(th.bg);ctx.fillStyle=th.fg;ctx.globalAlpha=.1;ctx.fillRect(W*.07,0,1.5,H);ctx.fillRect(W*.93,0,1.5,H);ctx.globalAlpha=1;
  ctx.fillStyle=th.ac;ctx.fillRect(W*.07,H*.1,W*.12*E.out(s/.4),H*.012);ctx.font=`700 ${W*.035}px ${FD}`;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=th.fg;ctx.fillText(String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'),W*.07,H*.05);
  const y0=H*.3;ctx.font=`${L.weight} ${L.size}px ${L.font}`;ctx.globalAlpha=cl((d-s)/.2);L.lines.forEach((ln,li)=>{const kk=E.out((s-li*.12)/.45);ctx.save();ctx.beginPath();ctx.rect(0,y0+ln.y,W*kk,L.lh);ctx.clip();ln.toks.forEach(t=>g.word(t,W*.07+t.x,y0+ln.y,t.em?th.ac:th.fg));ctx.restore()});ctx.globalAlpha=1},o:{size:.13,weight:900,font:FD,maxW:.86,maxH:.5,lh:1.05,align:'left',upper:true}},
 neon:{n:'Neon',d:'Menyala di gelap, berkedip',th:6,sfx:'zap',draw(g,L){const{ctx,W,H,th,s,d}=g;g.bg(th.bg);const y0=H/2-L.h/2,fl=s<.4?(Math.sin(s*70)>-.2?1:.35):1;let k=0;ctx.shadowColor=th.ac;ctx.shadowBlur=W*.04;
  L.lines.forEach(ln=>ln.toks.forEach(t=>{const a=cl((s-k*.09)/.25)*fl*cl((d-s)/.2);k++;ctx.globalAlpha=a;g.word(t,W/2+t.x,y0+ln.y,t.em?th.ac:th.fg)}));ctx.shadowBlur=0;ctx.globalAlpha=1},o:{size:.115,weight:800,font:FD,maxW:.84,maxH:.55,lh:1.15,align:'center'}},
 mesin:{n:'Mesin Ketik',d:'Diketik per huruf dengan kursor',th:0,sfx:'tick',draw(g,L){const{ctx,W,H,th,s,d}=g;g.bg(th.bg);const y0=H/2-L.h/2,x0=W*.08;let left=Math.floor(s*22),last=null;ctx.globalAlpha=cl((d-s)/.2);
  L.lines.forEach(ln=>ln.toks.forEach(t=>{if(left<=0)return;const txt=t.w.slice(0,left);g.word({w:txt},x0+t.x+L.lw,y0+ln.y,t.em?th.ac:th.fg);last={x:x0+t.x+ctx.measureText(txt).width,y:y0+ln.y};left-=t.w.length+1}));
  if(!last)last={x:x0,y:y0};if(Math.floor(s*2)%2===0||s<.1){ctx.fillStyle=th.ac;ctx.fillRect(last.x+L.size*.08,last.y,L.size*.5,L.size*.95)}ctx.globalAlpha=1},o:{size:.075,weight:700,font:FM,maxW:.84,maxH:.6,lh:1.4,align:'left'}}
};
/* ---------- SFX sintetis (WebAudio) ---------- */
function sfxPlay(a,bus,kind){if(!a)return;const t=a.currentTime,g=a.createGain();g.connect(bus);
  const tone=(f0,f1,dur,type,vol)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.02)};
  const noise=(dur,f0,f1,vol)=>{const b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);s.start(t)};
  ({tick:()=>tone(1200,800,.05,'square',.08),pop:()=>tone(520,160,.12,'sine',.3),pow:()=>{tone(180,50,.18,'sawtooth',.25);noise(.12,3000,900,.25)},whoosh:()=>noise(.28,400,3500,.3),zap:()=>tone(1600,200,.16,'sawtooth',.12)})[kind]()}

function mount(id){
  const app=$('app');let aspect=ASPECTS[0],speed=SPEEDS[1],styleK='minimal',th=THEMES[STYLES.minimal.th],script=SAMPLES['Hook jualan'],handle='',sfx=true,bar=true;
  app.innerHTML=`<div class="two-col"><div>
    <div class="card tight"><div class="stage"><canvas id="cv"></canvas></div>
      <div class="row mt"><button class="btn" id="pl">▶ Putar</button><input type="range" id="sk" min="0" max="1000" value="0" style="flex:1"><span class="small muted" id="tm">0:00</span></div>
      <div class="row mt"><button class="btn" id="ex">🎬 Rekam &amp; unduh video</button></div><p class="hint" id="exh">Perekaman berjalan real-time (durasi sama dengan videonya). Jangan tutup atau pindah tab selama merekam.</p>
      <div class="hidden" id="prg" style="height:6px;background:var(--bg);border-radius:6px;overflow:hidden"><div id="prb" style="height:100%;width:0;background:var(--brand)"></div></div></div></div>
    <div class="card" id="ctl">
      <div class="step" style="margin-top:0">Naskah</div><div id="scBar"></div>
      <div id="scAI" class="hidden"><div class="aibox"><p class="hint">① Tulis topik → ② salin prompt ke chat AI → ③ tempel naskahnya di bawah.</p>
        <label>Topik / tujuan video</label><textarea id="aiNeed" style="min-height:56px" placeholder="Contoh: video 20 detik promosi katering rumahan untuk ibu-ibu kantoran"></textarea>
        <button class="btn secondary block mt" id="aiMk">📋 Buat &amp; salin prompt</button>
        <div class="chips mt"><a class="chip" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a><a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener">Claude ↗</a><a class="chip" href="https://gemini.google.com/" target="_blank" rel="noopener">Gemini ↗</a></div>
        <label>Naskah dari AI (tempel di sini)</label><textarea id="aiAns" style="min-height:80px"></textarea><button class="btn block mt" id="aiGo">✨ Pakai sebagai naskah</button></div></div>
      <div id="scMan"><p class="hint" style="margin:0 0 6px">1 baris = 1 adegan. Tulis *kata* untuk menekankan.</p><textarea id="sc" style="min-height:150px"></textarea><div class="chips mt" id="smp"></div></div>
      <div class="step">Style</div><div class="chips" id="stl"></div><p class="hint" id="std"></p>
      <div class="step">Warna</div><div class="chips" id="thm"></div>
      <div class="step">Ukuran</div><div class="chips" id="asp"></div>
      <div class="step">Kecepatan</div><div class="chips" id="spd"></div>
      <label>Nama akun (opsional)</label><input id="hd" placeholder="@akunkamu">
      <label><input type="checkbox" id="sx" checked> Efek suara (SFX)</label><label><input type="checkbox" id="pb" checked> Garis progres</label>
    </div></div>`;
  const cv=$('cv'),ctx=cv.getContext('2d');$('sc').value=script;
  const chips=(box,items,get,set,label,after)=>{box.innerHTML='';items.forEach(it=>{const c=document.createElement('span');c.className='chip'+(get(it)?' on':'');c.textContent=label(it);c.onclick=()=>{set(it);chips(box,items,get,set,label,after);after&&after();rebuild()};box.appendChild(c)})};
  const thBox=$('thm');const drawTh=()=>{thBox.innerHTML='';THEMES.forEach(t=>{const b=document.createElement('button');b.className='th'+(t===th?' on':'');b.title=t.n;b.style.cssText=`width:38px;height:38px;border-radius:10px;border:2px solid ${t===th?'var(--brand)':'var(--border)'};background:linear-gradient(135deg,${t.bg} 55%,${t.ac} 55%);cursor:pointer;padding:0`;b.onclick=()=>{th=t;drawTh();render(cur)};thBox.appendChild(b)})};
  const stBox=()=>chips($('stl'),Object.keys(STYLES),k=>k===styleK,k=>{styleK=k;th=THEMES[STYLES[k].th];drawTh()},k=>STYLES[k].n,()=>{$('std').textContent=STYLES[styleK].d});
  stBox();$('std').textContent=STYLES.minimal.d;drawTh();
  chips($('asp'),ASPECTS,a=>a===aspect,a=>aspect=a,a=>a.n);chips($('spd'),SPEEDS,s=>s===speed,s=>speed=s,s=>s.n);
  chips($('smp'),Object.keys(SAMPLES),()=>false,k=>{script=SAMPLES[k];$('sc').value=script},k=>'📝 '+k);
  const scTabs=C.tabs($('scBar'),[['m','✍️ Tulis sendiri'],['a','✨ Dengan AI']],{m:$('scMan'),a:$('scAI')},null,'m');
  /* ---------- adegan & render ---------- */
  let scenes=[],total=1,cur=0,cache=new Map();
  function rebuild(){script=$('sc').value;scenes=script.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30).map(x=>{const toks=parse(x);return{text:x,toks,dur:Math.max(1.6,Math.min(6,(.9+toks.length*.38)*speed.k))}});
    if(!scenes.length)scenes=[{text:'Tulis naskah di panel',toks:parse('Tulis naskah di panel'),dur:2}];let a=0;scenes.forEach(s=>{s.start=a;a+=s.dur});total=a;cache.clear();
    if(cv.width!==aspect.w||cv.height!==aspect.h){cv.width=aspect.w;cv.height=aspect.h}cur=Math.min(cur,total);render(cur)}
  const g={ctx,bg(c){ctx.fillStyle=c;ctx.fillRect(0,0,g.W,g.H)},word(t,x,y,fill){ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=fill;ctx.fillText(g.upper?t.w.toUpperCase():t.w,x,y)}};
  function render(t){t=Math.max(0,Math.min(total,t));const W=cv.width,H=cv.height;let i=scenes.findIndex(s=>t>=s.start&&t<s.start+s.dur);if(i<0)i=scenes.length-1;const sc=scenes[i],S=STYLES[styleK],o=S.o;
    const key=i+'|'+styleK+'|'+W+'|'+H+'|'+sc.text,key2=cache.get(key);let L=key2;
    if(!L){ctx.save();L=layout(ctx,sc.toks,{size:W*o.size,weight:o.weight,font:o.font,maxW:W*o.maxW,maxH:H*o.maxH,lh:o.lh,align:o.align,upper:o.upper});L.weight=o.weight;L.font=o.font;ctx.restore();
      if(styleK==='mesin'){ctx.font=`${o.weight} ${L.size}px ${o.font}`;L.lw=0}cache.set(key,L)}
    Object.assign(g,{W,H,th,s:Math.min(sc.dur,t-sc.start),d:sc.dur,t,i,n:scenes.length,upper:!!o.upper});ctx.save();ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.font=`${o.weight} ${L.size}px ${o.font}`;ctx.textAlign='left';ctx.textBaseline='top';S.draw(g,L);ctx.restore();
    if(bar){ctx.fillStyle=th.ac;ctx.fillRect(0,H-H*.008,W*(t/total),H*.008)}
    if(handle){ctx.save();ctx.globalAlpha=.6;ctx.fillStyle=th.fg;ctx.font=`600 ${W*.035}px ${FD}`;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillText(handle,W/2,H-H*.035);ctx.restore()}
    $('sk').value=Math.round(t/total*1000);$('tm').textContent=fmt(t)+' / '+fmt(total);return i}
  const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  /* ---------- putar ---------- */
  let playing=false,raf=0,t0=0,lastScene=-1,ac=null,bus=null,recDest=null;
  function audio(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.9;bus.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}
  function play(from,onEnd){audio();playing=true;lastScene=-1;t0=performance.now()-from*1000;$('pl').textContent='⏸ Jeda';
    const loop=now=>{if(!playing)return;const t=(now-t0)/1000;if(t>=total){cur=total;render(total);playing=false;$('pl').textContent='▶ Putar';onEnd&&onEnd();return}cur=t;const i=render(t);if(i!==lastScene){lastScene=i;if(sfx)sfxPlay(ac,bus,STYLES[styleK].sfx)}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
  function pause(){playing=false;cancelAnimationFrame(raf);$('pl').textContent='▶ Putar'}
  $('pl').onclick=()=>{if(playing)pause();else play(cur>=total-.05?0:cur)};
  $('sk').oninput=e=>{if(playing)pause();cur=e.target.value/1000*total;render(cur)};
  /* ---------- rekam ---------- */
  const pickMime=()=>['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
  $('ex').onclick=()=>{if(!cv.captureStream||!window.MediaRecorder){UI.toast('Browser ini belum mendukung perekaman video','err');return}
    if(playing)pause();audio();const mime=pickMime();if(!mime){UI.toast('Format video tidak didukung browser ini','err');return}
    const stream=cv.captureStream(30);if(sfx){recDest=ac.createMediaStreamDestination();bus.connect(recDest);recDest.stream.getAudioTracks().forEach(tk=>stream.addTrack(tk))}
    const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6e6}),chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    $('ex').disabled=true;$('prg').classList.remove('hidden');const tick=setInterval(()=>{$('prb').style.width=Math.min(100,cur/total*100)+'%'},200);
    rec.onstop=()=>{clearInterval(tick);$('ex').disabled=false;$('prg').classList.add('hidden');if(recDest){try{bus.disconnect(recDest)}catch(e){}recDest=null}
      const ext=mime.startsWith('video/mp4')?'mp4':'webm',blob=new Blob(chunks,{type:mime.split(';')[0]});if(!blob.size){UI.toast('Perekaman gagal (hasil kosong)','err');return}
      C.img.save(blob,`motion-teks-${Date.now().toString(36)}.${ext}`);UI.toast(`Video ${ext.toUpperCase()} diunduh ✓`+(ext==='webm'?' — jika aplikasi edit menolak WebM, coba browser yang menghasilkan MP4':''),'ok')};
    rec.start(200);cur=0;render(0);setTimeout(()=>play(0,()=>setTimeout(()=>rec.stop(),350)),150)};
  /* ---------- kontrol ---------- */
  $('sc').addEventListener('input',()=>{rebuild()});$('hd').oninput=e=>{handle=e.target.value.trim();render(cur)};
  $('sx').onchange=e=>sfx=e.target.checked;$('pb').onchange=e=>{bar=e.target.checked;render(cur)};
  /* Bantu AI: naskah teks biasa */
  const prompt=()=>`Kamu penulis naskah video pendek (Reels/TikTok) berbahasa Indonesia yang natural.\n\nTopik/tujuan video:\n${$('aiNeed').value.trim()||'(isi topik)'}\n\nBuat naskah untuk video teks animasi, total 6–10 baris.\nAturan:\n- Satu baris = satu adegan layar. Maksimal 8 kata per baris.\n- Baris pertama harus hook yang membuat orang berhenti scroll.\n- Tandai 1–2 kata penting per baris dengan tanda bintang, contoh: *diskon 50%*\n- Baris terakhir ajakan bertindak (CTA) yang jelas.\n- Jangan mengarang harga, nomor telepon, atau fakta yang tidak ada di topik.\n- Balas HANYA naskahnya, satu baris per adegan, tanpa nomor, tanpa penjelasan.`;
  $('aiMk').onclick=async()=>{const p=prompt();try{await navigator.clipboard.writeText(p)}catch(e){const a=document.createElement('textarea');a.value=p;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}UI.toast('Prompt disalin — tempel ke chat AI','ok')};
  $('aiGo').onclick=()=>{const t=$('aiAns').value.replace(/```[a-z]*/gi,'').split('\n').map(x=>x.replace(/^\s*(?:[-•]|\d+[.)])\s*/,'').trim()).filter(Boolean).join('\n');if(!t){UI.toast('Tempel naskah dari AI dulu','warn');return}$('sc').value=t;rebuild();scTabs.set('m');UI.toast('Naskah dipakai — periksa dan ubah di tab Tulis sendiri','ok')};
  if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 40px "Space Grotesk"'),document.fonts.load('400 40px "Luckiest Guy"')]).catch(()=>{}).then(()=>rebuild());
  rebuild();
}
C.motion={mount,STYLES};
})();
