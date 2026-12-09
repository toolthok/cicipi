# CISIPI — Content Creator Platform

Platform tool gratis untuk content creator. Semua tool berjalan di browser, tanpa install, tanpa server.

## Tools

| Tool | Status | Link |
|------|--------|------|
| 📌 PinStudio | ✅ Live | [Buka](tools/pinstudio/index.html) |
| ✂️ BG Remover | ✅ Live | [Buka](tools/bg-remover/index.html) |
| 📐 Image Resizer | ✅ Live | [Buka](tools/image-resizer/index.html) |
| ✍️ Caption Writer | ✅ Live | [Buka](tools/caption-writer/index.html) |
| #️⃣ Hashtag Generator | ✅ Live | [Buka](tools/hashtag-gen/index.html) |
| 🌈 Palette Generator | ✅ Live | [Buka](tools/palette-gen/index.html) |
| 📅 Content Calendar | 🕐 Coming soon | — |
| 📈 Trend Finder | 🕐 Coming soon | — |
| ▦ QR Generator | 🕐 Coming soon | — |

## Struktur

```
cicipi/
├── index.html              ← Landing page (hero + tool cards)
├── assets/logo.png
├── shared/                 ← core.js + design-system.css (dipakai semua tool)
└── tools/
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
