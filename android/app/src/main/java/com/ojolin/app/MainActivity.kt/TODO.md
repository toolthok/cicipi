# CISIPI — Roadmap & TODO

> File ini berisi semua rencana perbaikan, ide tool, dan catatan arsitektur.
> Update saat ada progress baru.

## ✅ Sudah Selesai

- [x] Landing page (hero + card grid) — live di toolthok.github.io/cicipi/
- [x] PinStudio tool (50+ template, background remover, multi-select, 26 font, 13 shape)
- [x] Navigasi 3-tab (Desain, Layer, Ekspor)
- [x] Prompt mode (lengkap & sederhana)
- [x] Logo branding (ungu-pink-orange gradient)
- [x] Favicon & Open Graph tags
- [x] BG Remover (tool terpisah) — pipet + kaca pembesar di gambar (tanpa popup), multi-warna, mode area/tepi/semua, kikis & halus tepi, kuas + undo, dukung sentuh
- [x] Image Resizer — preset Pinterest/IG/Story/YouTube/FB/X + kustom, crop/utuh/blur, ZIP
- [x] Caption Writer — template instan + prompt siap tempel ke AI
- [x] Hashtag Generator — dari kata kunci + niche, batas per platform
- [x] Video Motion (fitur video pertama) — render video MP4/WebM langsung di browser: naskah → adegan otomatis, 33 gaya (font, dekorasi, gerak, transisi), musik latar, voice-over, foto/klip latar
- [x] Palette Generator — dari foto (k-means) atau harmoni warna, export CSS/HEX/RGB/JSON

---

## 🔥 Prioritas Tinggi — Impact besar, effort kecil

### PinStudio Improvements
- [ ] **Search & Filter Template** — search box di tab Template, filter by nama/jumlah fitur
- [ ] **Search Layer** — search box di tab Layer, filter by nama/tipe
- [ ] **Hapus Halaman "Data AI"** — redundan dengan Langkah 3 di Cepat
- [ ] **Hapus Opsi "TikTok Shop"** — belum ada integrasi, hapus sampai siap
- [ ] **Sederhanakan Toolbar** — 16 tombol → 6 visible + 2 dropdown (Susun, Rata)
- [ ] **Template Favorit** — bintang di template, tampil di atas, riwayat 6 terakhir
- [ ] **Grup Layer/Folder** — group: Background, Foto, Teks, Fitur, CTA; collapse/expand
- [ ] **Style Preset** — save kombinasi style (Judul Besar, Subjudul, CTA Button)
- [ ] **Floating Toolbar** — quick actions melayang dekat layer terpilih
- [ ] **Export Presets** — quick buttons: Pinterest 2:3, Square 1:1, Story 9:16, ZIP batch
- [ ] **Color Picker dari Canvas** — pipet ambil warna dari kanvas
- [ ] **Alignment Guides** — tampilkan jarak antar layer saat drag (Figma-style)
- [ ] **Undo/Redo History Panel** — daftar aksi, klik untuk jump ke state
- [ ] **Pin Duplication** — duplicate seluruh pin sebagai starting point
- [ ] **Image Enhancement** — brightness/contrast/saturation sebelum masuk canvas

---

## 🆕 Tool Baru untuk Ditambahkan

### Phase 1 (Selesai)
Background Remover, Image Resizer, Caption Writer, Hashtag Generator — ✅ live.

### Phase 2
| # | Tool | Kategori | Effort |
|---|------|----------|--------|
| 6 | QR Code Generator | Design | Kecil |
| 7 | ~~Color Palette Generator~~ ✅ | Design | Kecil |
| 8 | Content Calendar | Planning | Besar |
| 9 | Trend Finder | Research | Sedang |
| 10 | Brand Kit | Asset | Sedang |

### Phase 3
| # | Tool | Kategori |
|---|------|----------|
| 11 | AI Image Generator | AI Image |
| 12 | Video Thumbnail Maker | Design |
| 13 | Bio/Link Builder | Web |
| 14 | Multi-Platform Scheduler | Publishing |
| 15 | Analytics Dashboard | Analytics |
| 16 | Affiliate Link Manager | Monetization |

---

## 🏗️ Arsitektur

### Status saat ini
- Monolithic: setiap tool = 1 file HTML standalone
- Data: localStorage + IndexedDB (client-side only)
- Tidak ada backend/server
- Hosting: GitHub Pages (gratis)

### Target: Modular Client-Side
```
cicipi/
├── index.html                    ← Landing page
├── assets/
│   ├── logo.png
│   └── icons/
├── shared/
│   ├── core.js                   ← Data store, IndexedDB, save/load
│   ├── ui.js                     ← Modal, toast, card, form
│   └── design-system.css         ← Shared CSS
├── tools/
│   ├── pinstudio/
│   │   └── index.html
│   ├── bg-remover/
│   │   └── index.html
│   └── image-resizer/
│       └── index.html
└── TODO.md                       ← File ini
```

### Backend: Kapan perlu?
- **Phase 1 (sekarang): TIDAK perlu** — client-side cukup
- **Phase 2 (saat butuh AI/sync): Telegram Serverless**
  - AI proxy (hide API key, rate limit)
  - Cloud sync (backup otomatis)
  - Auth opsional via Telegram
- **Phase 3 (platform serius): Full backend**
  - User accounts + team
  - Analytics aggregation
  - Payment/subscription

---

## 📝 Catatan Desain

### Branding
- Nama: CISIPi (Content Creator Platform)
- Logo: gradient ungu → pink → orange, play button + camera lens
- Tagline: "Content Creator Platform"
- Font: Space Grotesk (heading), Inter (body)
- Dark theme: bg #0a0a0f, card #13131f

### Referensi
- Layout: cubistai.app (hero section menggantikan prompt section)
- Card grid: bento style (featured card lebih besar)
- Dark theme: Vercel, Linear style

### Prinsip
1. **Gratis selamanya** — tidak ada paywall
2. **Privat** — data di perangkat user, bukan cloud
3. **Tanpa install** — buka di browser, langsung pakai
4. **Multi-platform** — mobile, tablet, desktop

---

## 📊 Progress Tracking

Update file ini setiap ada perubahan. Centang `[x]` saat selesai.
