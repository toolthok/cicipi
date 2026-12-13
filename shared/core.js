/* ===== CISIPI SHARED CORE JS ===== */
/* Data store, IndexedDB assets, utilities — dipakai semua tool */
(function(){
'use strict';

/* ===== Utilities ===== */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtSize=b=>{if(b<1024)return b+' B';if(b<1048576)return(b/1024).toFixed(1)+' KB';if(b<1073741824)return(b/1048576).toFixed(1)+' MB';return(b/1073741824).toFixed(2)+' GB';};
const $=id=>document.getElementById(id);
const clamp=(v,mn,mx)=>Math.max(mn,Math.min(mx,v));

/* ===== Data Store (localStorage) ===== */
const Store={
  _key:'cicipi_data',
  data:{},
  load(key){
    this._key=key||this._key;
    try{this.data=JSON.parse(localStorage.getItem(this._key)||'{}');}catch(e){this.data={};}
    return this.data;
  },
  save(){
    try{localStorage.setItem(this._key,JSON.stringify(this.data));return true;}
    catch(e){console.warn('Save failed:',e);return false;}
  },
  get(k,def){return k==null?this.data:(this.data[k]??def);},
  set(k,v){this.data[k]=v;this.save();},
  del(k){delete this.data[k];this.save();},
  export(){return JSON.stringify(this.data,null,2);},
  import(json){try{this.data=JSON.parse(json);this.save();return true;}catch(e){return false;}},
  clear(){this.data={};localStorage.removeItem(this._key);}
};

/* ===== IndexedDB Asset Manager ===== */
const Assets={
  _db:null,
  _dbName:'cicipi_assets',
  _version:1,
  _cache:{},
  open(){
    if(this._db)return Promise.resolve(this._db);
    return new Promise((res,rej)=>{
      const req=indexedDB.open(this._dbName,this._version);
      req.onupgradeneeded=e=>{
        const db=e.target.result;
        if(!db.objectStoreNames.contains('assets'))db.createObjectStore('assets',{keyPath:'id'});
      };
      req.onsuccess=e=>{this._db=e.target.result;res(this._db);};
      req.onerror=e=>rej(e.target.error);
    });
  },
  async put(record){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put(record);tx.oncomplete=()=>res(record.id);tx.onerror=()=>rej(tx.error);});},
  async get(id){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('assets','readonly');const r=tx.objectStore('assets').get(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
  async del(id){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').delete(id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});},
  async list(){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('assets','readonly');const r=tx.objectStore('assets').getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});},
  url(asset){
    if(!asset||!asset.blob)return'';
    if(this._cache[asset.id])return this._cache[asset.id];
    const u=URL.createObjectURL(asset.blob);this._cache[asset.id]=u;return u;
  },
  revokeUrl(id){if(this._cache[id]){URL.revokeObjectURL(this._cache[id]);delete this._cache[id];}},
  async addBlob(blob,opts={}){
    const id=opts.id||uid();
    const thumb=await this._blobToThumb(blob);
    const w_h=await this._getDims(blob);
    const record={id,blob,thumb,meta:{
      id,name:opts.name||blob.name||('asset-'+id.slice(-4)),
      type:blob.type||'image/jpeg',folder:opts.folder||'Uncategorized',
      w:w_h.w,h:w_h.h,thumb,createdAt:new Date().toISOString(),
      sourceType:opts.sourceType||'upload',sourceRef:opts.sourceRef||''
    }};
    await this.put(record);
    return record;
  },
  _blobToThumb(blob,maxSize=200){
    return new Promise((res)=>{
      if(!blob)return res('');
      const url=URL.createObjectURL(blob);
      const img=new Image();
      img.onload=()=>{
        let w=img.width,h=img.height;
        if(w>h&&w>maxSize){h=Math.round(h*maxSize/w);w=maxSize;}
        else if(h>maxSize){w=Math.round(w*maxSize/h);h=maxSize;}
        const c=document.createElement('canvas');c.width=w;c.height=h;
        c.getContext('2d').drawImage(img,0,0,w,h);
        URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',0.7));
      };
      img.onerror=()=>{URL.revokeObjectURL(url);res('');};
      img.src=url;
    });
  },
  _getDims(blob){
    return new Promise(res=>{
      const img=new Image();
      img.onload=()=>res({w:img.width,h:img.height});
      img.onerror=()=>res({w:0,h:0});
      img.src=URL.createObjectURL(blob);
    });
  }
};

/* ===== UI Components ===== */
const UI={
  toast(msg,type='info'){
    let t=document.getElementById('_cispToast');
    if(!t){t=document.createElement('div');t.id='_cispToast';t.className='toast';document.body.appendChild(t);}
    t.textContent=msg;
    t.className='toast show '+(type||'info');
    clearTimeout(this._tt);
    this._tt=setTimeout(()=>{t.className='toast '+(type||'info');},3000);
  },
  modal(title,bodyHTML,onClose){
    let m=document.getElementById('_cispModal');
    if(!m){m=document.createElement('div');m.id='_cispModal';m.className='modal-bg';document.body.appendChild(m);}
    m.innerHTML=`<div class="modal"><button class="modal-close" onclick="UI.closeModal()">×</button><h2>${esc(title)}</h2><div>${bodyHTML}</div></div>`;
    m.onclick=e=>{if(e.target===m)this.closeModal();};
    m.classList.add('show');
    this._onClose=onClose;
  },
  closeModal(){
    const m=document.getElementById('_cispModal');
    if(m)m.classList.remove('show');
    if(this._onClose)this._onClose();
  },
  confirm(title,msg){
    return new Promise(res=>{
      this.modal(title,`<p class="muted">${esc(msg)}</p><div class="row end mt2"><button class="btn secondary" onclick="UI.closeModal();UI._cf(false)">Batal</button><button class="btn warn" onclick="UI.closeModal();UI._cf(true)">Ya, lanjutkan</button></div>`);
      this._cf=res;
    });
  }
};

/* ===== Tabs: pisahkan jalur (mis. Manual vs AI) ===== */
function tabs(bar,items,panes,onChange,initial){
  const btns={};let cur;bar.classList.add('seg','tabs');bar.innerHTML='';
  const set=(id,silent)=>{cur=id;Object.entries(btns).forEach(([k,b])=>b.classList.toggle('on',k===id));
    Object.entries(panes).forEach(([k,p])=>p&&p.classList.toggle('hidden',k!==id));if(!silent&&onChange)onChange(id)};
  items.forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>set(id);btns[id]=b;bar.appendChild(b)});
  set(initial||items[0][0],true);return{set,get:()=>cur};
}
/* ===== Export ===== */
window.CISIPI={Store,Assets,UI,uid,esc,fmtSize,$,clamp,tabs};
})();
