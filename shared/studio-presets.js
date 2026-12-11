/* Preset Studio: tiap entri = satu tool. Tambah tool baru = tambah satu preset di sini,
   lalu jalankan: node scripts/gen-studio.js  (membuat halaman + daftar di tools.js) */
(function(){
const FD='"Space Grotesk","Inter",Arial,sans-serif',FB='"Inter",Arial,sans-serif',FS='Georgia,"Times New Roman",serif';
const T=(n,bg,bg2,fg,ac)=>({n,bg,bg2,fg,ac});
const SQ={n:'Persegi 1080',w:1080,h:1080},P45={n:'Potret 4:5',w:1080,h:1350},ST={n:'Story 9:16',w:1080,h:1920},PIN={n:'Pinterest 2:3',w:1000,h:1500};
const BOLD=[T('Merah','#e11d2e','#ff6b35','#ffffff','#ffe14d'),T('Pink-Ungu','#f15bb5','#9b5de5','#ffffff','#ffe14d'),T('Hijau','#0f9d58','#34d399','#ffffff','#fff176'),T('Biru','#1d4ed8','#38bdf8','#ffffff','#ffe14d'),T('Hitam-Emas','#111111','#2a2a2a','#ffffff','#ffd166'),T('Kuning','#ffd400','#ff9f1c','#111111','#ffffff')];
const SOFT=[T('Putih','#ffffff','#f1f1f1','#111111','#e11d6a'),T('Krem','#fff3e0','#ffe0b2','#3b2a14','#d97706'),T('Pink muda','#ffd1e8','#fbb1d6','#4a1030','#be185d'),T('Biru muda','#dbeafe','#bfdbfe','#12264d','#1d4ed8'),T('Mint','#d1fae5','#a7f3d0','#064e3b','#059669'),T('Gelap','#1c1c28','#0b0b12','#ffffff','#f15bb5'),T('Ungu','#9b5de5','#f15bb5','#ffffff','#ffe14d')];
const P={};

P['foto-produk']={aiEx:'Contoh: tas rotan handmade harga 120 ribu, label best seller',meta:{name:'Foto Produk',icon:'🛍️',cat:'image',desc:'Foto produk rapi 1 klik: hapus latar, latar warna/gradien, bayangan, nama dan harga. Siap upload marketplace.',tags:['Marketplace','Shopee','Latar']},
 slots:[{n:'Foto produk'}],bgRemove:true,trim:true,sizes:[SQ,P45,ST,{n:'Marketplace 800',w:800,h:800}],themes:SOFT,
 fields:[{k:'name',label:'Nama produk (opsional)',ph:'Tas Rotan Handmade'},{k:'price',label:'Harga (opsional)',ph:'Rp120.000'},{k:'tag',label:'Label (opsional)',ph:'PROMO'}],
 opts:[{k:'shadow',label:'Bayangan',type:'check',def:true}],
 draw(g){const{W,H,v,th}=g;g.bg();const pad=W*.07,bh=(v.name||v.price)?H*(H>W*1.2?.17:.21):0;
  g.photo(0,pad,pad,W-2*pad,H-2*pad-bh,{fit:'contain',shadow:v.shadow});
  if(v.tag)g.pill(v.tag,pad,pad,W*.04,th.ac,'#fff');
  if(bh){const a=g.text(v.name,pad,H-bh,W-2*pad,{size:W*.055,weight:700,align:'center',maxLines:2,maxH:bh*.5});
   g.text(v.price,pad,H-bh+a.h+bh*.04,W-2*pad,{size:W*.085,weight:900,align:'center',color:th.ac,font:FD,maxLines:1})}}};

P['poster-promo']={aiEx:'Contoh: promo gamis syari akhir tahun, diskon 34%, harga Rp199.000 jadi Rp131.000',aiHint:'Judul maksimal 3 kata, huruf kapital, kuat dan jelas. Angka harga harus persis sama dengan kebutuhan pengguna.',meta:{name:'Poster Promo',icon:'🏷️',cat:'design',desc:'Poster promo / flash sale: judul besar, harga coret, harga promo, kontak. Untuk Story, feed, dan Pinterest.',tags:['Promo','Diskon','Story']},
 slots:[{n:'Foto produk'}],bgRemove:true,trim:true,sizes:[ST,SQ,PIN],themes:BOLD,
 fields:[{k:'headline',label:'Judul',def:'FLASH SALE'},{k:'sub',label:'Sub judul',def:'Hanya hari ini!'},{k:'name',label:'Nama produk',ph:'Gamis Syari Premium'},{k:'old',label:'Harga coret',def:'Rp150.000'},{k:'price',label:'Harga promo',def:'Rp99.000'},{k:'cta',label:'Ajakan / kontak',def:'Pesan via WhatsApp 08xx-xxxx-xxxx'}],
 draw(g){const{W,H,v,th}=g;g.bg();g.circle(W*.88,H*.1,W*.5,th.ac,{a:.14});g.circle(W*.05,H*.92,W*.42,'#ffffff',{a:.08});
  const pad=W*.07,R=H/W;let y=H*.045;
  const a=g.text(v.headline,pad,y,W-2*pad,{size:W*.15,weight:900,upper:true,align:'center',maxLines:2,font:FD,color:'#fff',maxH:H*.2});y+=a.h+H*.008;
  const b=g.text(v.sub,pad,y,W-2*pad,{size:W*.05,weight:700,align:'center',color:th.ac,maxLines:1});y+=b.h+H*.012;
  const pb=H*(R>1.5?.2:.24),cb=H*.075,top=y,ph=H-pb-cb-top-H*.01;
  g.photo(0,pad,top,W-2*pad,ph,{fit:'contain',shadow:true});
  let yy=H-pb-cb;const n=g.text(v.name,pad,yy,W-2*pad,{size:W*.05,weight:700,align:'center',color:'#fff',maxLines:1});yy+=n.h+H*.005;
  const o=g.text(v.old,pad,yy,W-2*pad,{size:W*.05,weight:600,align:'center',color:'#fff',a:.8,strike:true,maxLines:1});yy+=o.h+H*.006;
  if(v.price){const sz=W*.1,w=g.measure(v.price,sz,900,FD)+sz*1.2;g.pill(v.price,(W-w)/2,yy,sz,th.ac,'#111',{font:FD,weight:900})}
  g.rect(0,H-cb,W,cb,'#000000',{a:.35});g.text(v.cta,pad,H-cb+cb*.3,W-2*pad,{size:W*.038,weight:700,align:'center',color:'#fff',maxLines:1})}};

P['foto-profil']={aiEx:'Contoh: nama toko Dapur Mama',meta:{name:'Foto Profil Bulat',icon:'🧑',cat:'image',desc:'Foto profil bulat untuk WhatsApp, IG, dan marketplace. Hapus latar, ganti warna, tambah cincin.',tags:['Profil','WhatsApp','Instagram']},
 slots:[{n:'Foto'}],bgRemove:true,sizes:[SQ,{n:'Kecil 640',w:640,h:640}],themes:[...BOLD,...SOFT],
 fields:[{k:'label',label:'Teks bawah (opsional)',ph:'Nama / Nama Toko'}],
 opts:[{k:'shape',label:'Bentuk',items:['Bulat','Kotak bulat'],def:'Bulat'},{k:'ring',label:'Cincin tepi',type:'check',def:true}],
 draw(g){const{W,H,v,th}=g;g.bg();const d=W*.78,cx=W/2,cy=H*(v.label?.45:.5);
  g.photo(0,cx-d/2,cy-d/2,d,d,{shape:v.shape==='Bulat'?'circle':'round',fit:'cover',ring:v.ring?{w:W*.02,c:th.ac||'#fff'}:null});
  g.text(v.label,W*.08,cy+d/2+H*.035,W*.84,{size:W*.06,weight:800,align:'center',maxLines:1,font:FD})}};

P['foto-cv']={aiEx:'Contoh: Budi Santoso, staf administrasi',meta:{name:'Foto Profil CV',icon:'💼',cat:'image',desc:'Foto profil CV / LinkedIn: ganti latar jadi abu, biru, atau navy profesional. Ukuran siap pakai.',tags:['CV','LinkedIn','Profesional']},
 slots:[{n:'Foto'}],bgRemove:true,sizes:[{n:'CV 3:4',w:900,h:1200},{n:'Persegi 1000',w:1000,h:1000},{n:'LinkedIn 800',w:800,h:800}],
 themes:[T('Abu','#eceff3','#cfd6df','#111111'),T('Biru','#e6efff','#b9cffa','#111111'),T('Putih','#ffffff','#f3f3f3','#111111'),T('Krem','#f6efe4','#e8dcc6','#111111'),T('Navy','#14213d','#274472','#ffffff'),T('Hijau sage','#dfe8dc','#b9c9b4','#111111')],
 fields:[{k:'name',label:'Nama (opsional)',ph:'Nama Lengkap'},{k:'title',label:'Jabatan (opsional)',ph:'Marketing Executive'}],
 draw(g){const{W,H,v}=g;g.bg();g.photo(0,0,0,W,H,{fit:'cover'});
  if(v.name||v.title){g.rect(0,H*.82,W,H*.18,'#000000',{a:.5});const a=g.text(v.name,W*.06,H*.835,W*.88,{size:W*.062,weight:800,color:'#fff',align:'center',maxLines:1,font:FD});g.text(v.title,W*.06,H*.835+a.h,W*.88,{size:W*.04,weight:500,color:'#fff',align:'center',maxLines:1,a:.9})}}};

P['thumbnail']={aiEx:'Contoh: video review HP murah di bawah 2 juta untuk pemula',aiHint:'Judul maksimal 5 kata, memancing rasa penasaran tanpa menyesatkan penonton.',meta:{name:'Thumbnail Video',icon:'🎬',cat:'design',desc:'Thumbnail YouTube / cover Reels dengan judul besar dan foto tanpa latar. Cepat dan mencolok.',tags:['YouTube','Reels','Cover']},
 slots:[{n:'Foto orang / produk'}],bgRemove:true,trim:true,sizes:[{n:'YouTube 16:9',w:1280,h:720},{n:'Cover Reels 4:5',w:1080,h:1350},ST],themes:BOLD,
 fields:[{k:'title',label:'Judul',def:'JANGAN SALAH PILIH!',area:true},{k:'sub',label:'Tulisan kecil (opsional)',ph:'Tonton sampai habis'}],
 opts:[{k:'side',label:'Posisi foto',items:['Kanan','Kiri'],def:'Kanan'}],
 draw(g){const{W,H,v,th}=g;g.bg();g.circle(W*.5,H*.5,Math.min(W,H)*.55,th.ac,{a:.12});const land=W>H*1.2,pad=Math.min(W,H)*.06,right=v.side!=='Kiri';
  const stroke=th.fg==='#111111'?'#ffffff':'#000000';
  if(land){const tw=W*.52,tx=right?pad:W-tw-pad,px=right?W*.5:0;
   g.photo(0,px,H*.04,W*.5,H*.96,{fit:'contain',shadow:true});
   const a=g.text(v.title,tx,H*.14,tw,{size:H*.2,weight:900,upper:true,font:FD,maxLines:4,maxH:H*.62,stroke,align:right?'left':'right'});
   if(v.sub)g.pill(v.sub,right?tx:tx+tw-g.measure(v.sub,H*.055,800)-H*.065,H*.14+a.h+H*.04,H*.055,th.ac,'#111')}
  else{const a=g.text(v.title,pad,H*.05,W-2*pad,{size:W*.14,weight:900,upper:true,font:FD,maxLines:4,maxH:H*.36,stroke,align:'center'});
   if(v.sub){const s=W*.05,w=g.measure(v.sub,s,800)+s*1.2;g.pill(v.sub,(W-w)/2,H*.05+a.h+H*.015,s,th.ac,'#111')}
   g.photo(0,pad,H*.42,W-2*pad,H*.56,{fit:'contain',shadow:true})}}};

const QUOTE_FONTS={'Tegas':{f:FD,w:800,i:false},'Elegan':{f:FS,w:400,i:true},'Santai':{f:FB,w:600,i:false}};
P['quote-instan']={aiEx:'Contoh: motivasi untuk pedagang kecil yang sedang sepi pembeli',aiHint:'Buat quote orisinal. Jangan mengarang kutipan atas nama tokoh nyata.',meta:{name:'Quote Instan',icon:'💬',cat:'design',desc:'Bikin gambar quote untuk Instagram, Story, dan Pinterest: pilih tema, font, dan ukuran.',tags:['Quote','Instagram','Story']},
 slots:[],sizes:[SQ,P45,ST],themes:[...SOFT,...BOLD],hint:'Ketik quote di panel, atur tema dan font, lalu unduh.',
 fields:[{k:'quote',label:'Quote',area:true,def:'Rezeki itu bukan soal cepat, tapi soal berkah.'},{k:'author',label:'Penulis',def:'— Nama Kamu'},{k:'handle',label:'Akun (opsional)',ph:'@akunkamu'}],
 opts:[{k:'font',label:'Gaya huruf',items:['Tegas','Elegan','Santai'],def:'Tegas'}],
 draw(g){const{W,H,v,th}=g;g.bg();const F=QUOTE_FONTS[v.font],pad=W*.1;
  g.text('“',pad,H*.08,W,{size:W*.38,weight:900,font:FS,color:th.ac||th.fg,a:.5,maxLines:1});
  const q=g.text(v.quote,pad,H*.3,W-2*pad,{size:W*.085,weight:F.w,font:F.f,italic:F.i,align:'center',maxLines:9,maxH:H*.42,lh:1.28});
  g.text(v.author,pad,H*.3+q.h+H*.04,W-2*pad,{size:W*.045,weight:700,align:'center',color:th.ac||th.fg,maxLines:1});
  g.text(v.handle,pad,H*.93,W-2*pad,{size:W*.032,weight:600,align:'center',a:.7,maxLines:1})}};

P['kartu-nama']={aiEx:'Contoh: Siti Aminah, pemilik katering rumahan, nomor 0812xxxxxxx, Sleman',meta:{name:'Kartu Nama',icon:'📇',cat:'design',desc:'Kartu nama digital dan cetak (90×55 mm, 300 dpi). Isi data, pilih tema, unduh.',tags:['Kartu nama','Cetak','Bisnis']},
 slots:[],sizes:[{n:'Mendatar 90×55 mm',w:1063,h:650},{n:'Tegak 55×90 mm',w:650,h:1063}],themes:[T('Putih','#ffffff','#f4f4f4','#111111','#e11d6a'),T('Navy','#14213d','#1d3566','#ffffff','#ffd166'),T('Hitam','#111111','#1c1c1c','#ffffff','#f15bb5'),T('Hijau','#0b5d3b','#0f7a4d','#ffffff','#ffe14d'),T('Krem','#fff3e0','#ffe0b2','#3b2a14','#b45309')],hint:'Isi data di panel. Cetak 100% tanpa “fit to page”.',
 fields:[{k:'name',label:'Nama',def:'Nama Lengkap'},{k:'title',label:'Jabatan / usaha',def:'Pemilik Usaha'},{k:'phone',label:'Telepon / WA',def:'0812-3456-7890'},{k:'email',label:'Email',def:'nama@email.com'},{k:'addr',label:'Alamat / web',def:'Yogyakarta'}],
 draw(g){const{W,H,v,th}=g;g.bg();const tall=H>W,p=Math.min(W,H)*.09;g.rect(0,0,tall?W:W*.03,tall?H*.025:H,th.ac);
  const a=g.text(v.name,p,tall?H*.1:H*.15,W-2*p,{size:Math.min(W,H)*.1,weight:800,font:FD,maxLines:2});
  const b=g.text(v.title,p,(tall?H*.1:H*.15)+a.h+H*.01,W-2*p,{size:Math.min(W,H)*.052,weight:600,color:th.ac,maxLines:1});
  g.rect(p,H*(tall?.42:.5),W*.14,Math.max(3,H*.006),th.ac);
  [['📞',v.phone],['✉️',v.email],['📍',v.addr]].filter(x=>x[1]).forEach((x,i)=>g.text(x[0]+'  '+x[1],p,H*(tall?.48:.56)+i*H*(tall?.07:.115),W-2*p,{size:Math.min(W,H)*.05,weight:500,maxLines:1}))}};

P['undangan']={aiEx:'Contoh: syukuran rumah baru Keluarga Pak Andi, Minggu 14 Desember pukul 09.00, di Jl. Melati 3',aiHint:'Gunakan tanggal, jam, dan tempat persis seperti kebutuhan. Jangan menambah detail baru.',meta:{name:'Undangan Sederhana',icon:'💌',cat:'design',desc:'Undangan digital sederhana untuk ulang tahun, syukuran, arisan, dan acara lain. Kirim lewat WhatsApp.',tags:['Undangan','Acara','WhatsApp']},
 slots:[],sizes:[P45,ST,SQ],themes:[T('Putih emas','#fffaf0','#f7ecd0','#4a3b1f','#b8860b'),T('Sage','#e3ebe0','#c9d8c4','#2f4a2b','#4d7c3a'),T('Navy emas','#14213d','#1d3566','#f5e6c8','#e0b44c'),T('Blush','#fde8ee','#f9c9d6','#5a2236','#be185d'),T('Burgundy','#5b1a2b','#7a2840','#fbe9d0','#e8b86a')],
 fields:[{k:'kind',label:'Jenis undangan',def:'UNDANGAN'},{k:'names',label:'Nama / acara',area:true,def:'Ulang Tahun\nBudi ke-7'},{k:'date',label:'Tanggal',def:'Sabtu, 20 Desember 2026'},{k:'time',label:'Waktu',def:'Pukul 10.00 WIB'},{k:'place',label:'Tempat',def:'Rumah Keluarga Budi, Jl. Mawar No. 5'},{k:'note',label:'Catatan (opsional)',def:'Konfirmasi kehadiran ke 0812-3456-7890'}],
 opts:[{k:'frame',label:'Bingkai',type:'check',def:true}],
 draw(g){const{W,H,v,th}=g;g.bg();const m=W*.06;if(v.frame){g.rect(m,m,W-2*m,H-2*m,null,{stroke:th.ac,sw:4,r:W*.02});g.rect(m*1.5,m*1.5,W-3*m,H-3*m,null,{stroke:th.ac,sw:1.5,r:W*.015})}
  const p=W*.14;let y=H*.12;const k=g.text(v.kind,p,y,W-2*p,{size:W*.045,weight:600,align:'center',color:th.ac,ls:W*.012,maxLines:1});y+=k.h+H*.035;
  const n=g.text(v.names,p,y,W-2*p,{size:W*.12,weight:400,font:FS,italic:true,align:'center',maxLines:4,maxH:H*.3,lh:1.12});y+=n.h+H*.04;
  g.rect(W/2-W*.08,y,W*.16,3,th.ac);y+=H*.04;
  [[v.date,.052,700],[v.time,.046,500],[v.place,.042,400]].forEach(([t,s,w])=>{const r=g.text(t,p,y,W-2*p,{size:W*s,weight:w,align:'center',maxLines:3});y+=r.h+H*.018});
  g.text(v.note,p,H*.86,W-2*p,{size:W*.034,weight:500,align:'center',a:.8,maxLines:2})}};

const L={'2 mendatar':[2,(a,b,p,s)=>[[p,p,(a-s)/2,b],[p+(a-s)/2+s,p,(a-s)/2,b]]],'2 menurun':[2,(a,b,p,s)=>[[p,p,a,(b-s)/2],[p,p+(b-s)/2+s,a,(b-s)/2]]],'Sebelum–Sesudah':[2,null],
 '3 mendatar':[3,(a,b,p,s)=>{const w=(a-2*s)/3;return[0,1,2].map(i=>[p+i*(w+s),p,w,b])}],'2×2':[4,(a,b,p,s)=>{const w=(a-s)/2,h=(b-s)/2;return[0,1,2,3].map(i=>[p+(i%2)*(w+s),p+((i/2)|0)*(h+s),w,h])}],
 '1 besar + 2':[3,(a,b,p,s)=>{const w=a*.62,w2=a-w-s,h=(b-s)/2;return[[p,p,w,b],[p+w+s,p,w2,h],[p+w+s,p+h+s,w2,h]]}],'3×3':[9,(a,b,p,s)=>{const w=(a-2*s)/3,h=(b-2*s)/3;return[...Array(9).keys()].map(i=>[p+(i%3)*(w+s),p+((i/3)|0)*(h+s),w,h])}]};
const kolase={meta:{name:'Kolase Foto',icon:'🖼️',cat:'image',desc:'Gabung beberapa foto jadi satu kolase: 2, 3, 4, atau 9 foto. Atur jarak, sudut, dan warna latar.',tags:['Kolase','Gabung foto','Grid']},
 slots:[...Array(9)].map((_,i)=>({n:'Foto '+(i+1)})),sizes:[SQ,P45,ST,{n:'Lebar 16:9',w:1280,h:720}],themes:[T('Putih','#ffffff','#ffffff','#111111','#e11d6a'),T('Hitam','#111111','#111111','#ffffff','#f15bb5'),T('Pink','#ffd1e8','#ffd1e8','#4a1030','#be185d'),T('Krem','#fff3e0','#fff3e0','#3b2a14','#d97706'),T('Biru','#dbeafe','#dbeafe','#12264d','#1d4ed8')],
 fields:[{k:'caption',label:'Teks bawah (opsional)',ph:'Liburan Bali 2026'}],
 opts:[{k:'layout',label:'Susunan',items:Object.keys(L),def:'2×2'},{k:'gap',label:'Jarak',items:['Rapat','Sedang','Lebar'],def:'Sedang'},{k:'corner',label:'Sudut',items:['Tajam','Bulat'],def:'Tajam'}],
 slotCount:v=>L[v.layout][0],
 draw(g){const{W,H,v,th}=g;g.bg();const pad=W*({Rapat:.012,Sedang:.03,Lebar:.055}[v.gap]),gp=pad*.8,ch=v.caption?H*.1:0,ba=v.layout==='Sebelum–Sesudah';
  const cells=(ba?L['2 mendatar'][1]:L[v.layout][1])(W-2*pad,H-2*pad-ch,pad,gp);
  cells.forEach((c,i)=>g.photo(i,c[0],c[1],c[2],c[3],{r:v.corner==='Bulat'?W*.02:0,fit:'cover'}));
  if(ba&&cells.length){['SEBELUM','SESUDAH'].forEach((t,i)=>{const c=cells[i],s=W*.035;g.pill(t,c[0]+W*.02,c[1]+W*.02,s,'#000000','#ffffff',{weight:800})})}
  if(v.caption)g.text(v.caption,pad,H-ch+ch*.18,W-2*pad,{size:W*.055,weight:800,align:'center',maxLines:1,font:FD})}};
P['kolase']=kolase;
P['before-after']=Object.assign({},kolase,{meta:{name:'Before After',icon:'↔️',cat:'image',desc:'Gambar sebelum-sesudah untuk jualan, renovasi, makeup, diet, dan hasil kerja. Dua foto berdampingan dengan label.',tags:['Before after','Testimoni','Perbandingan']},defaults:{layout:'Sebelum–Sesudah'},sizes:[SQ,P45,{n:'Lebar 16:9',w:1280,h:720}],opts:[{k:'layout',label:'Susunan',items:['Sebelum–Sesudah','2 menurun'],def:'Sebelum–Sesudah'},kolase.opts[1],kolase.opts[2]]});

const OCC={'Ulang Tahun':['Selamat Ulang Tahun','Semoga panjang umur, sehat selalu, dan semua impianmu terwujud.'],'Idul Fitri':['Selamat Idul Fitri','Taqabbalallahu minna wa minkum. Mohon maaf lahir dan batin.'],'Wisuda':['Selamat Wisuda','Selamat atas kelulusanmu. Perjuanganmu terbayar, masa depan menantimu.'],'Menikah':['Selamat Menikah','Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.'],'Terima Kasih':['Terima Kasih','Terima kasih banyak atas bantuan dan kebaikanmu.']};
P['kartu-ucapan']={aiEx:'Contoh: ucapan ulang tahun untuk ibu yang ke-50, hangat dan haru',meta:{name:'Kartu Ucapan',icon:'🎉',cat:'design',desc:'Kartu ucapan dengan foto: ulang tahun, Idul Fitri, wisuda, pernikahan, dan terima kasih. Kirim lewat WhatsApp.',tags:['Ucapan','Ulang tahun','Wisuda']},
 slots:[{n:'Foto (opsional)'}],sizes:[P45,ST,SQ],themes:[...SOFT,...BOLD],
 fields:[{k:'name',label:'Nama penerima',def:'Nama Kamu'},{k:'title',label:'Judul (kosong = otomatis)',ph:'Selamat Ulang Tahun'},{k:'message',label:'Pesan (kosong = otomatis)',area:true},{k:'from',label:'Dari',ph:'Dari: Keluarga Besar'}],
 opts:[{k:'occ',label:'Acara',items:Object.keys(OCC),def:'Ulang Tahun'}],
 draw(g){const{W,H,v,th}=g;g.bg();const o=OCC[v.occ],p=W*.09;g.circle(W*.9,H*.08,W*.4,th.ac||th.fg,{a:.12});g.circle(W*.05,H*.95,W*.35,th.ac||th.fg,{a:.1});
  const hasP=g.has(0);let y=H*.06;{const d=W*.5;g.photo(0,(W-d)/2,y,d,d,{shape:'circle',ring:{w:W*.014,c:th.ac||'#fff'}});if(!hasP&&g.exporting){g.circle(W/2,y+d/2,d/2,th.ac||th.fg,{a:.18});g.text('🎉',(W-d)/2,y+d*.3,d,{size:d*.4,align:'center',maxLines:1,weight:400})}y+=d+H*.035}
  const a=g.text(v.title||o[0],p,y,W-2*p,{size:W*.1,weight:900,font:FD,align:'center',maxLines:2,color:th.ac||th.fg,maxH:H*.2});y+=a.h+H*.01;
  const b=g.text(v.name,p,y,W-2*p,{size:W*.08,weight:700,font:FS,italic:true,align:'center',maxLines:1});y+=b.h+H*.02;
  const c=g.text(v.message||o[1],p,y,W-2*p,{size:W*.04,weight:500,align:'center',maxLines:4,maxH:H*.18,lh:1.35});
  g.text(v.from,p,H*.93,W-2*p,{size:W*.036,weight:700,align:'center',maxLines:1,a:.85})}};

P['twibbon']={aiEx:'Contoh: komunitas pengrajin batik Yogyakarta, acara pameran Januari',meta:{name:'Twibbon Maker',icon:'🇮🇩',cat:'image',desc:'Bingkai foto profil untuk acara, komunitas, dan hari besar: foto bulat dengan cincin warna dan teks banner.',tags:['Twibbon','Bingkai','Komunitas']},
 slots:[{n:'Foto'}],bgRemove:false,sizes:[SQ],themes:[T('Merah putih','#d90429','#8d0801','#ffffff','#ffffff'),...BOLD.slice(1),...SOFT.slice(0,3)],
 fields:[{k:'banner',label:'Teks banner',def:'Bangga Jadi Bagian Komunitas'},{k:'tag',label:'Tagar / acara',def:'#NamaAcara2026'}],
 opts:[{k:'shape',label:'Bentuk',items:['Bulat','Kotak bulat'],def:'Bulat'}],
 draw(g){const{W,H,v,th}=g;g.bg();g.circle(W*.5,H*.5,W*.62,'#ffffff',{a:.07});const d=W*.64,cx=W/2,cy=H*.45;
  g.photo(0,cx-d/2,cy-d/2,d,d,{shape:v.shape==='Bulat'?'circle':'round',ring:{w:W*.03,c:th.ac||'#fff'}});
  const bw=W*.84,bx=(W-bw)/2,by=H*.8;g.rect(bx,by,bw,H*.13,th.ac||'#fff',{r:H*.065});
  g.text(v.banner,bx+W*.04,by+H*.025,bw-W*.08,{size:W*.055,weight:900,font:FD,align:'center',color:th.bg,maxLines:2,maxH:H*.09,lh:1.05});
  g.text(v.tag,W*.08,H*.035,W*.84,{size:W*.05,weight:800,align:'center',maxLines:1})}};

P['watermark']={aiEx:'Contoh: nama toko Rotan Sari',meta:{name:'Watermark Foto',icon:'©️',cat:'image',desc:'Tambah watermark teks ke foto produk atau karya: pojok, tengah, atau ubin miring. Ukuran foto tetap.',tags:['Watermark','Proteksi','Logo']},
 slots:[{n:'Foto'}],work:2400,sizes:[{n:'Ukuran asli',auto:true},SQ,P45],themes:[T('Putih','#ffffff','#ffffff','#ffffff'),T('Hitam','#000000','#000000','#000000')],hint:'Pilih foto dengan menekan area foto. Warna watermark mengikuti tema (putih/hitam).',
 fields:[{k:'text',label:'Teks watermark',def:'© NamaToko'}],
 opts:[{k:'pos',label:'Posisi',items:['Pojok kanan bawah','Tengah','Ubin miring'],def:'Pojok kanan bawah'},{k:'alpha',label:'Ketebalan',items:['Tipis','Sedang','Tegas'],def:'Sedang'},{k:'sz',label:'Ukuran teks',items:['Kecil','Sedang','Besar'],def:'Sedang'}],
 draw(g){const{W,H,v,th,ctx}=g;ctx.fillStyle='#777';ctx.fillRect(0,0,W,H);g.photo(0,0,0,W,H,{fit:'cover'});if(!v.text)return;
  const a={Tipis:.25,Sedang:.45,Tegas:.75}[v.alpha],s=Math.min(W,H)*({Kecil:.04,Sedang:.06,Besar:.09}[v.sz]),c=th.bg;
  if(v.pos==='Pojok kanan bawah')g.text(v.text,W*.04,H-s*1.4-W*.02,W*.92,{size:s,weight:800,align:'right',color:c,a,maxLines:1,font:FD});
  else if(v.pos==='Tengah')g.text(v.text,W*.05,H/2-s*.6,W*.9,{size:s*1.4,weight:800,align:'center',color:c,a,maxLines:1,font:FD});
  else{ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-.5);ctx.translate(-W/2,-H/2);const step=s*5,w=W*.9;for(let y=-H;y<H*2;y+=step*.8)for(let x=-W;x<W*2;x+=g.measure(v.text,s,800,FD)+step*.5){ctx.save();ctx.globalAlpha=a*.8;ctx.fillStyle=c;ctx.font=`800 ${s}px ${FD}`;ctx.textBaseline='top';ctx.fillText(v.text,x,y);ctx.restore()}ctx.restore()}}};

window.STUDIO_PRESETS=P;
})();
