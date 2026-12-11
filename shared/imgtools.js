/* CISIPI image tools — dipakai Pas Foto, Sticker WA, dst.
   window.CISIPI.img: fileToImage, toWork, key, cutCanvas, trim, picker, hex, save */
(function(){
const I={};
const css=document.createElement('style');
css.textContent=`.cp-wrap{position:relative;display:inline-block;max-width:100%;line-height:0}
.cp-wrap canvas{max-width:100%;height:auto;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
.cp-loupe{position:absolute;display:none;width:104px;pointer-events:none;z-index:8;transform:translate(-50%,0);text-align:center;line-height:1}
.cp-loupe .lens{position:relative;width:104px;height:104px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #f15bb5,0 6px 20px rgba(0,0,0,.6);overflow:hidden;background:#000}
.cp-loupe canvas{width:100%!important;height:100%!important;image-rendering:pixelated;display:block}
.cp-loupe .lens::after{content:'';position:absolute;left:50%;top:50%;width:14px;height:14px;border:2px solid #fff;outline:1px solid #000;transform:translate(-50%,-50%)}
.cp-loupe .tag{display:inline-block;margin-top:6px;background:rgba(10,10,15,.92);border:1px solid #333;border-radius:99px;padding:3px 10px;font:700 12px ui-monospace,Menlo,monospace;color:#fff}
.cp-mk{position:absolute;width:22px;height:22px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #f15bb5,0 3px 10px rgba(0,0,0,.5);pointer-events:none;transform:translate(-50%,-50%);z-index:5;display:grid;place-items:center;font:800 10px sans-serif;color:#fff;background:rgba(241,91,181,.55)}`;
document.head.appendChild(css);

I.hex=(r,g,b)=>'#'+[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join('').toUpperCase();
I.fileToImage=f=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('gagal memuat gambar'));i.src=URL.createObjectURL(f)});
/* kanvas kerja (sisi terpanjang <= max) */
I.toWork=(img,max=1800)=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);return c};
I.save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

function blur(a,w,h,r){const d=2*r+1,t=new Uint8ClampedArray(a.length);
  for(let y=0;y<h;y++){const row=y*w;let s=0;for(let x=-r;x<=r;x++)s+=a[row+Math.min(w-1,Math.max(0,x))];
    for(let x=0;x<w;x++){t[row+x]=(s+(d>>1))/d;s+=a[row+Math.min(w-1,x+r+1)]-a[row+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];
    for(let y=0;y<h;y++){a[y*w+x]=(s+(d>>1))/d;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x];}}}

/* color key -> alpha (Uint8ClampedArray). o:{tol 1-100, mode 'connected'|'edge'|'all', erode, feather} */
I.key=(data,w,h,samples,o)=>{
  const N=w*h,auto=new Uint8ClampedArray(N).fill(255);if(!samples.length)return auto;
  const rm=new Uint8Array(N),T=o.tol*4.441,T2=T*T,n=samples.length;
  const sr=samples.map(s=>s.r),sg=samples.map(s=>s.g),sb=samples.map(s=>s.b);
  const match=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];for(let k=0;k<n;k++){const a=r-sr[k],c=g-sg[k],d=b-sb[k];if(a*a+c*c+d*d<=T2)return true}return false};
  if(o.mode==='all'){for(let i=0;i<N;i++)if(match(i))rm[i]=1}
  else{const q=new Int32Array(N);let qh=0,qt=0;const seed=i=>{if(!rm[i]&&match(i)){rm[i]=1;q[qt++]=i}};
    if(o.mode==='edge'){for(let x=0;x<w;x++){seed(x);seed((h-1)*w+x)}for(let y=0;y<h;y++){seed(y*w);seed(y*w+w-1)}}
    else samples.forEach(s=>seed(s.y*w+s.x));
    while(qh<qt){const i=q[qh++],x=i%w;if(x>0)seed(i-1);if(x<w-1)seed(i+1);if(i>=w)seed(i-w);if(i<N-w)seed(i+w)}}
  for(let p=0;p<(o.erode||0);p++){const nx=new Uint8Array(rm);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(rm[i])continue;
      if((x>0&&rm[i-1])||(x<w-1&&rm[i+1])||(y>0&&rm[i-w])||(y<h-1&&rm[i+w]))nx[i]=1}rm.set(nx)}
  for(let i=0;i<N;i++)auto[i]=rm[i]?0:255;
  if(o.feather>0)blur(auto,w,h,o.feather);
  return auto;
};
/* kanvas RGBA dari kanvas sumber + alpha (null = pakai alpha asli) */
I.cutCanvas=(src,alpha)=>{const w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true}),id=src.getContext('2d').getImageData(0,0,w,h),d=id.data;
  if(alpha)for(let i=0;i<w*h;i++)d[i*4+3]=(d[i*4+3]*alpha[i]+127)/255|0;
  x.putImageData(id,0,0);return c};
/* potong ke kotak objek (alpha > th) */
I.trim=(c,th=8)=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>th){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return c;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o};

/* pipet: cv = kanvas tampilan (di dalam elemen .cp-wrap), src = kanvas sumber piksel (ukuran sama) */
I.picker=(cv,src,onPick)=>{
  const wrap=cv.parentElement;wrap.classList.add('cp-wrap');
  const sctx=src.getContext('2d',{willReadFrequently:true});
  const lp=document.createElement('div');lp.className='cp-loupe';lp.innerHTML='<div class="lens"><canvas width="13" height="13"></canvas></div><span class="tag">#000000</span>';
  const mk=document.createElement('div');wrap.append(mk,lp);
  const lc=lp.querySelector('canvas'),lx=lc.getContext('2d'),tag=lp.querySelector('.tag');lx.imageSmoothingEnabled=false;
  let aiming=false,list=[];
  const geom=()=>{const r=cv.getBoundingClientRect(),w=wrap.getBoundingClientRect();return{r,ox:r.left-w.left,oy:r.top-w.top,k:r.width/src.width}};
  const xy=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(src.width-1,Math.floor((e.clientX-r.left)/r.width*src.width))),Math.max(0,Math.min(src.height-1,Math.floor((e.clientY-r.top)/r.height*src.height)))]};
  const px=(x,y)=>sctx.getImageData(x,y,1,1).data;
  function show(e){const[x,y]=xy(e),g=geom(),R=6;lx.clearRect(0,0,13,13);lx.drawImage(src,x-R,y-R,13,13,0,0,13,13);
    const p=px(x,y),c=I.hex(p[0],p[1],p[2]);tag.textContent=c;
    const mouse=e.pointerType==='mouse',cx=e.clientX-g.r.left+g.ox,cy=e.clientY-g.r.top+g.oy;
    lp.style.left=Math.max(52,Math.min(wrap.clientWidth-52,cx))+'px';let t=cy+(mouse?18:-150);if(t<0)t=cy+30;lp.style.top=t+'px';lp.style.display='block'}
  const hide=()=>lp.style.display='none';
  function marks(){const g=geom();mk.innerHTML='';list.forEach((s,i)=>{const d=document.createElement('div');d.className='cp-mk';d.textContent=i+1;
    d.style.left=(g.ox+(s.x+.5)*g.k)+'px';d.style.top=(g.oy+(s.y+.5)*g.k)+'px';mk.appendChild(d)})}
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);aiming=true;show(e)});
  cv.addEventListener('pointermove',e=>{if(aiming||e.pointerType==='mouse')show(e)});
  cv.addEventListener('pointerup',e=>{if(!aiming)return;aiming=false;const[x,y]=xy(e),p=px(x,y);onPick({x,y,r:p[0],g:p[1],b:p[2]});if(e.pointerType!=='mouse')hide()});
  cv.addEventListener('pointercancel',()=>{aiming=false;hide()});
  cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});
  window.addEventListener('resize',marks);
  return{setSamples:l=>{list=l;marks()},refresh:marks};
};
window.CISIPI=window.CISIPI||{};window.CISIPI.img=I;
})();
