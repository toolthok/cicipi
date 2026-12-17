# CISIPI — Content Creator Platform

Platform tool gratis untuk content creator. Semua tool berjalan di browser, tanpa install, tanpa server.

## Tools

| Tool | Status | Link |
|------|--------|------|
| ✂️ Hapus Jeda & Potong Kalimat | ✅ Live | [Buka](tools/hapus-jeda/index.html) |
| 🎚️ Mixer Suara + Musik | ✅ Live | [Buka](tools/mixer-suara/index.html) |
| 🎙️ Perekam Suara | ✅ Live | [Buka](tools/perekam-suara/index.html) |
| 🔗 Gabung & Potong Audio | ✅ Live | [Buka](tools/gabung-audio/index.html) |
| 🎧 Video ke MP3 / WAV | ✅ Live (MP3 butuh lamejs, lihat shared/vendor) | [Buka](tools/video-ke-audio/index.html) |
| 🎞️ Video Teks Animasi | ✅ Live | [Buka](tools/motion-teks/index.html) |
| 📌 PinStudio | ✅ Live | [Buka](tools/pinstudio/index.html) |
| ✂️ BG Remover | ✅ Live (Chroma Key + AI) | [Buka](tools/bg-remover/index.html) |
| 📐 Image Resizer | ✅ Live | [Buka](tools/image-resizer/index.html) |
| ✍️ Caption Writer | ✅ Live | [Buka](tools/caption-writer/index.html) |
| #️⃣ Hashtag Generator | ✅ Live | [Buka](tools/hashtag-gen/index.html) |
| 🌈 Palette Generator | ✅ Live | [Buka](tools/palette-gen/index.html) |
| 🪪 Pas Foto Berwarna | ✅ Live | [Buka](tools/pas-foto/index.html) |
| 💬 Sticker WA | ✅ Live | [Buka](tools/sticker-wa/index.html) |
| 🛍️ Foto Produk | ✅ Live | [Buka](tools/foto-produk/index.html) |
| 🏷️ Poster Promo | ✅ Live | [Buka](tools/poster-promo/index.html) |
| 🧑 Foto Profil Bulat | ✅ Live | [Buka](tools/foto-profil/index.html) |
| 💼 Foto Profil CV | ✅ Live | [Buka](tools/foto-cv/index.html) |
| 🎬 Thumbnail Video | ✅ Live | [Buka](tools/thumbnail/index.html) |
| 💬 Quote Instan | ✅ Live | [Buka](tools/quote-instan/index.html) |
| 📇 Kartu Nama | ✅ Live | [Buka](tools/kartu-nama/index.html) |
| 💌 Undangan Sederhana | ✅ Live | [Buka](tools/undangan/index.html) |
| 🖼️ Kolase Foto | ✅ Live | [Buka](tools/kolase/index.html) |
| ↔️ Before After | ✅ Live | [Buka](tools/before-after/index.html) |
| 🎉 Kartu Ucapan | ✅ Live | [Buka](tools/kartu-ucapan/index.html) |
| 🇮🇩 Twibbon Maker | ✅ Live | [Buka](tools/twibbon/index.html) |
| © Watermark Foto | ✅ Live | [Buka](tools/watermark/index.html) |
| 📅 Content Calendar | ✅ Live | [Buka](tools/content-calendar/index.html) |
| 📈 Trend Finder | 🕐 Coming soon | — |
| ▦ QR Generator | 🕐 Coming soon | — |

## Menambah tool baru (mesin Studio)
Tool berbasis kanvas dibuat dari **preset** di `shared/studio-presets.js` (ukuran, tema, isian, fungsi `draw`).
Setelah menambah/mengubah preset, jalankan `node scripts/gen-studio.js` — halaman `tools/<id>/index.html`
dan daftar di `shared/tools.js` dibuat otomatis. Tool khusus (BG Remover, Pas Foto, Sticker WA, dll) tetap ditulis manual.

## Aturan UI: AI dan non-AI dipisah jadi tab
Kalau sebuah tool punya dua jalur (manual vs AI), jangan digabung dalam satu form. Pakai `CISIPI.tabs(...)` (shared/core.js):
satu tab untuk manual, satu tab untuk AI. Tab AI menjalankan alur salin-prompt → tempel-jawaban, atau AI di browser (hapus latar).

## Struktur

```
cicipi/
├── index.html              ← Landing page (hero + tool cards)
├── assets/logo.png
├── shared/                 ← audiotools.js (modul audio: jeda, MP3/WAV, ZIP), core.js, design-system.css, tools.js (daftar tool), imgtools.js (pipet + hapus latar), studio.js + studio-presets.js (mesin kanvas)
└── tools/
    ├── video-ke-audio/     ← ekstrak suara video → MP3/WAV
    ├── motion-teks/        ← video teks animasi (shared/motion.js)
    ├── pinstudio/
    ├── bg-remover/
    ├── image-resizer/
    ├── caption-writer/
    ├── hashtag-gen/
    └── palette-gen/        ← masing-masing index.html
```

## Cara Deploy

1. Upload semua file ke GitHub repository `cicipi`
2. Enable GitHub Pages: Settings → Pages → Source: main branch
3. Akses di `https://<username>.github.io/cicipi/`

## Teknologi

- 100% client-side (HTML + CSS + JavaScript)
- Data tersimpan di localStorage + IndexedDB
- Tidak perlu server atau backend
- Gratis selamanya

## Lisensi

Free to use untuk content creator.
