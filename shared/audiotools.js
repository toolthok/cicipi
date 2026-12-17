/* CISIPI audio tools — modul bersama (baca, olah, tulis MP3/WAV, deteksi jeda, ZIP). window.CISIPI.aud */
(function(){
const C=window.CISIPI,$=C.$,UI=C.UI,A={};
const MP3_RATES=[8000,11025,12000,16000,22050,24000,32000,44100,48000];
const LAME=['../../shared/vendor/lame.min.js','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.all.js'];
const st=document.createElement('style');
st.textContent=`.aud-step{font:700 12px var(--font-head);color:var(--brand2);text-transform:uppercase;letter-spacing:.05em;margin:12px 0 6px}
.aud-bar{height:8px;background:var(--bg);border-radius:8px;overflow:hidden;margin-top:8px}.aud-bar i{display:block;height:100%;width:0;background:var(--brand);transition:width .15s}
.aud-wf{width:100%;height:110px;display:block;border-radius:10px;background:var(--bg)}
.aud-est{font-size:13px;color:var(--muted);margin-top:8px}.aud-est b{color:var(--text)}.aud-res audio{width:100%;margin-top:8px}`;
document.head.appendChild(st);
A.ctx=()=>{if(!A._ac)A._ac=new (window.AudioContext||window.webkitAudioContext)();if(A._ac.state==='suspended')A._ac.resume();return A._ac};
A.tick=()=>new Promise(r=>setTimeout(r,0));
A.fmtT=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=(t%60).toFixed(1);return m+':'+(s<10?'0':'')+s};
A.decode=async f=>A.ctx().decodeAudioData(await f.arrayBuffer());
A.chans=b=>[...Array(b.numberOfChannels).keys()].map(c=>b.getChannelData(c));
A.mixMono=chs=>{if(chs.length<2)return chs[0];const m=new Float32Array(chs[0].length),n=chs.length;for(const c of chs)for(let i=0;i<m.length;i++)m[i]+=c[i];for(let i=0;i<m.length;i++)m[i]/=n;return m};
A.save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)};
A.size=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
/* ---------- gelombang ---------- */
A.peaks=(c,W=1000)=>{const n=c.length,step=Math.max(1,Math.floor(n/W)),pk=new Float32Array(W*2);
  for(let x=0;x<W;x++){let mn=1,mx=-1;const a=x*step,b=Math.min(n,a+step);for(let i=a;i<b;i+=Math.max(1,(b-a)>>6)){const v=c[i];if(v<mn)mn=v;if(v>mx)mx=v}if(mn>mx){mn=mx=0}pk[x*2]=mn;pk[x*2+1]=mx}return pk};
/* regions: [[a,b]] dalam detik (disorot); total: durasi detik; lines: [{y:0..1 array per kolom, color}] opsional */
A.drawWave=(cv,pk,total,regions,lines)=>{const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const px=regions?regions.map(([a,b])=>[a/total*W,b/total*W]):null;
  for(let i=0;i<W;i++){const on=!px||px.some(([a,b])=>i>=a&&i<=b);x.fillStyle=on?'#f15bb5':'rgba(160,160,180,.4)';const mn=pk[i*2],mx=pk[i*2+1];x.fillRect(i,H/2-mx*H/2*.95,1,Math.max(1,(mx-mn)*H/2*.95))}
  (lines||[]).forEach(l=>{x.strokeStyle=l.color;x.lineWidth=2;x.beginPath();l.y.forEach((v,i)=>{const X=i/(l.y.length-1)*W,Y=H-v*(H-6)-3;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()})};
/* ---------- deteksi jeda ---------- */
A.frames=(m,sr,hop=.01)=>{const h=Math.max(1,Math.round(sr*hop)),n=Math.floor(m.length/h),db=new Float32Array(n);
  for(let f=0;f<n;f++){let s=0;const a=f*h,b=Math.min(m.length,a+h*2);for(let i=a;i<b;i+=2)s+=m[i]*m[i];db[f]=10*Math.log10(s/Math.max(1,(b-a)/2)+1e-12)}return{db,hop:h/sr}};
A.autoThreshold=db=>{const s=[...db].sort((a,b)=>a-b),f=s[Math.floor(s.length*.1)]||-60;return Math.max(-55,Math.min(-25,Math.round(f+12)))};
A.speech=(F,o)=>{const{db,hop}=F,n=db.length,minS=Math.round(o.minSil/hop),minSeg=Math.round((o.minSeg||.1)/hop),pad=Math.round((o.pad||0)/hop);
  let raw=[],i=0;while(i<n){if(db[i]>o.th){let j=i;while(j<n&&db[j]>o.th)j++;raw.push([i,j]);i=j}else i++}
  const m=[];for(const r of raw){const l=m[m.length-1];if(l&&r[0]-l[1]<minS)l[1]=r[1];else m.push([r[0],r[1]])}
  const keep=m.filter(r=>r[1]-r[0]>=minSeg).map(r=>[Math.max(0,r[0]-pad),Math.min(n,r[1]+pad)]);
  for(let k=1;k<keep.length;k++)if(keep[k][0]<keep[k-1][1]){const mid=Math.round((keep[k][0]+keep[k-1][1])/2);keep[k][0]=mid;keep[k-1][1]=mid}
  return keep.map(([a,b])=>[a*hop,b*hop])};
/* ---------- olah ---------- */
A.outRate=(sr0,sr,fmt)=>{let r=sr==='asli'?Math.round(sr0):sr;if(fmt==='mp3'&&!MP3_RATES.includes(r))r=44100;return r};
A.resample=async(chs,from,to)=>{if(Math.round(from)===to)return chs.map(c=>c.slice());const ab=new AudioBuffer({length:chs[0].length,numberOfChannels:chs.length,sampleRate:from});chs.forEach((c,i)=>ab.copyToChannel(c,i));
  const off=new OfflineAudioContext(chs.length,Math.max(1,Math.round(chs[0].length*to/from)),to),s=off.createBufferSource();s.buffer=ab;s.connect(off.destination);s.start();const r=await off.startRendering();return chs.map((_,i)=>r.getChannelData(i).slice())};
A.normalize=(chs,pk=.97)=>{let p=0;for(const c of chs)for(let i=0;i<c.length;i++){const v=Math.abs(c[i]);if(v>p)p=v}if(p>0){const g=pk/p;for(const c of chs)for(let i=0;i<c.length;i++)c[i]*=g}return chs};
A.fade=(chs,sr,sec=.3)=>{const f=Math.min(chs[0].length>>1,Math.round(sec*sr));for(const c of chs)for(let i=0;i<f;i++){const k=i/f;c[i]*=k;c[c.length-1-i]*=k}return chs};
A.toI16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++){const v=Math.max(-1,Math.min(1,a[i]));o[i]=v<0?v*32768:v*32767}return o};
A.wav=(i16s,sr)=>{const ch=i16s.length,len=i16s[0].length,data=len*ch*2,h=new DataView(new ArrayBuffer(44)),w=(o,s)=>[...s].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');h.setUint32(4,36+data,true);w(8,'WAVE');w(12,'fmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,ch,true);h.setUint32(24,sr,true);h.setUint32(28,sr*ch*2,true);h.setUint16(32,ch*2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,data,true);
  const parts=[h.buffer],B=1<<16;for(let i=0;i<len;i+=B){const n=Math.min(B,len-i),blk=new Int16Array(n*ch);for(let k=0;k<n;k++)for(let c=0;c<ch;c++)blk[k*ch+c]=i16s[c][i+k];parts.push(blk)}return new Blob(parts,{type:'audio/wav'})};
const loadScript=u=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>{s.remove();rej(new Error('x'))};document.head.appendChild(s)});
A.loadLame=async()=>{if(window.lamejs)return;for(const u of LAME){try{await loadScript(u);if(window.lamejs)return}catch(e){}}throw new Error('lame')};
A.mp3=async(i16s,sr,kbps,prog)=>{await A.loadLame();const ch=i16s.length,enc=new lamejs.Mp3Encoder(ch,sr,kbps),parts=[],B=1152*10,L=i16s[0],R=i16s[1],n=L.length,cp=a=>new Uint8Array(a.buffer?a.buffer.slice(a.byteOffset,a.byteOffset+a.length):a);
  for(let i=0,k=0;i<n;i+=B,k++){const a=ch===2?enc.encodeBuffer(L.subarray(i,i+B),R.subarray(i,i+B)):enc.encodeBuffer(L.subarray(i,i+B));if(a.length)parts.push(cp(a));if(k%30===0){prog&&prog(i/n);await A.tick()}}
  const e=enc.flush();if(e.length)parts.push(cp(e));return new Blob(parts,{type:'audio/mpeg'})};
/* render akhir: chs (Float32 per saluran) pada sr0 → Blob. o:{fmt,kbps,ch,sr,norm,fade} */
A.render=async(chs,sr0,o,prog)=>{let c=o.ch==='mono'||chs.length<2?[chs.length<2?chs[0]:A.mixMono(chs)]:[chs[0],chs[1]];const sr=A.outRate(sr0,o.sr,o.fmt);
  c=await A.resample(c,sr0,sr);if(o.norm)A.normalize(c);if(o.fade)A.fade(c,sr);const i16=c.map(A.toI16);
  return o.fmt==='wav'?A.wav(i16,sr):A.mp3(i16,sr,o.kbps,p=>prog&&prog(p))};
/* ---------- ZIP (tanpa kompresi) ---------- */
const T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return~c>>>0};
A.zip=files=>{const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  for(const f of files){const nm=enc.encode(f.name),cr=crc(f.data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,cr,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,f.data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,cr,true);c.setUint32(20,f.data.length,true);c.setUint32(24,f.data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cd.push(c.buffer,nm);off+=30+nm.length+f.data.length}
  let cs=0;cd.forEach(p=>cs+=p.byteLength||p.length);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,e.buffer],{type:'application/zip'})};
/* ---------- panel keluaran bersama ---------- */
A.outPanel=(box,cfg={})=>{const S={fmt:'mp3',kbps:128,ch:cfg.ch||'stereo',sr:'asli',norm:cfg.norm||false,fade:false,cb:null};
  box.innerHTML=`<div class="aud-step" style="margin-top:0">Format</div><div class="seg" data-k="fmt"><button data-v="mp3" class="on">MP3</button><button data-v="wav">WAV</button></div>
  <div data-k="kb"><div class="aud-step">Kualitas MP3</div><div class="chips" data-c="kb"></div></div>
  <div class="aud-step">Saluran suara</div><div class="seg" data-k="ch"><button data-v="stereo">Stereo</button><button data-v="mono">Mono</button></div>
  <div class="aud-step">Sample rate</div><div class="chips" data-c="sr"></div>
  <div class="aud-step">Perbaikan</div><label><input type="checkbox" data-k="norm"> Samakan volume</label><label><input type="checkbox" data-k="fade"> Fade in/out halus (0,3 dtk)</label>`;
  const q=s=>box.querySelector(s),chips=(sel,items,get,set)=>{const el=q(sel);el.innerHTML='';items.forEach(([v,l])=>{const c=document.createElement('span');c.className='chip'+(get()===v?' on':'');c.textContent=l;c.onclick=()=>{set(v);draw();S.cb&&S.cb()};el.appendChild(c)})};
  const draw=()=>{chips('[data-c=kb]',[[64,'64 kbps'],[128,'128 kbps'],[192,'192 kbps'],[320,'320 kbps']],()=>S.kbps,v=>S.kbps=v);chips('[data-c=sr]',[['asli','Asli'],[44100,'44.1 kHz'],[22050,'22.05 kHz (suara)'],[16000,'16 kHz (hemat)']],()=>S.sr,v=>S.sr=v);
    q('[data-k=kb]').classList.toggle('hidden',S.fmt!=='mp3');q('[data-k=fmt]').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.fmt));q('[data-k=ch]').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.ch))};
  ['fmt','ch'].forEach(k=>q(`[data-k=${k}]`).onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;S[k]=b.dataset.v;draw();S.cb&&S.cb()});
  ['norm','fade'].forEach(k=>{q(`input[data-k=${k}]`).checked=!!S[k];q(`input[data-k=${k}]`).onchange=e=>{S[k]=e.target.checked;S.cb&&S.cb()}});draw();
  return{get:()=>({fmt:S.fmt,kbps:S.kbps,ch:S.ch,sr:S.sr,norm:S.norm,fade:S.fade}),onChange:f=>S.cb=f,setMono:m=>{const b=q('[data-k=ch] [data-v=stereo]');b.disabled=m;if(m)S.ch='mono';draw()},
    estimate:(sec,sr0,chIn)=>{const o=S,ch=o.ch==='mono'||chIn<2?1:2,sr=A.outRate(sr0,o.sr,o.fmt),bytes=o.fmt==='wav'?sec*sr*ch*2+44:sec*o.kbps*125;return `Perkiraan ukuran: <b>${A.size(bytes)}</b> · ${o.fmt.toUpperCase()} · ${ch===1?'mono':'stereo'} · ${+(sr/1000).toFixed(2)} kHz`}}};
/* kotak progres + hasil */
A.progress=box=>{box.innerHTML='<div class="aud-bar hidden"><i></i></div><p class="hint" data-m></p><div class="aud-res hidden"><audio controls></audio><button class="btn block mt" data-dl>⬇️ Unduh</button></div>';
  const bar=box.querySelector('.aud-bar'),fill=bar.querySelector('i'),msg=box.querySelector('[data-m]'),res=box.querySelector('.aud-res'),au=res.querySelector('audio'),dl=res.querySelector('[data-dl]');let url=null,cur=null;
  dl.onclick=()=>cur&&A.save(cur.blob,cur.name);
  return{set:(p,t)=>{bar.classList.remove('hidden');fill.style.width=Math.round(p*100)+'%';if(t!=null)msg.textContent=t},msg:t=>msg.textContent=t,reset:()=>{bar.classList.add('hidden');res.classList.add('hidden');msg.textContent=''},
    done:(blob,name,label)=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);cur={blob,name};fill.style.width='100%';msg.textContent='Selesai ✓ '+A.size(blob.size);res.classList.remove('hidden');
      if(blob.type.startsWith('audio')){au.classList.remove('hidden');au.src=url}else au.classList.add('hidden');dl.textContent=label||('⬇️ Unduh ('+A.size(blob.size)+')')}}};
A.errMsg=e=>e&&e.message==='lame'?'Encoder MP3 gagal dimuat (butuh internet, atau taruh lame.min.js di shared/vendor/). Pilih WAV sebagai gantinya.':'Gagal: '+(e&&e.message||e);
/* dropzone sederhana */
A.dropzone=(el,input,cb)=>{el.onclick=()=>input.click();el.ondragover=e=>{e.preventDefault();el.classList.add('over')};el.ondragleave=()=>el.classList.remove('over');
  el.ondrop=e=>{e.preventDefault();el.classList.remove('over');cb([...e.dataTransfer.files])};input.onchange=e=>{cb([...e.target.files]);e.target.value=''}};
/* putar potongan berurutan */
A.playSegs=(buf,segs,gap,onEnd)=>{const ac=A.ctx();let t=ac.currentTime+.05;const nodes=[];segs.forEach(([a,b])=>{const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start(t,a,b-a);nodes.push(s);t+=(b-a)+gap});
  const last=nodes[nodes.length-1];if(last)last.onended=()=>onEnd&&onEnd();return()=>{nodes.forEach(n=>{try{n.onended=null;n.stop()}catch(e){}});onEnd&&onEnd()}};
window.CISIPI.aud=A;
})();
