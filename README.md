# Greenfield Consolidated Portfolio Dashboard

Dashboard web statis yang dapat dipublikasikan gratis melalui GitHub Pages. Mendukung:

- KPI portfolio proyek
- Filter proyek, kategori, jadwal TOK, tanggal data, dan pencarian
- Upload Excel/CSV lokal
- Grafik status dan RAB per kategori
- Tabel detail portfolio
- Responsive untuk desktop dan mobile

## Struktur file

- `index.html` — halaman utama
- `styles.css` — desain dashboard
- `app.js` — logika filter, KPI, chart, dan pembacaan Excel
- `template_data.xlsx` — contoh format data

## Kolom Excel yang didukung

| Kolom | Contoh |
|---|---|
| Project | GF Jakarta Barat 01 |
| Kategori | Pipa Distribusi |
| Status | ONGOING CONST |
| TOK | ≤TOK |
| VolumeRencana | 4200 |
| VolumeAktual | 2550 |
| MC0 | 2100 |
| RAB | 18500 |
| RNA | 9100 |
| VOWD | 7300 |
| TanggalData | 2026-06-30 |
| DPPP | ≤TOK |

## Cara upload ke GitHub Pages

1. Buat repository baru, misalnya `GF_Project`.
2. Upload seluruh isi folder ini ke repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch **main** dan folder **/(root)**, lalu klik **Save**.
6. Tunggu 1–3 menit. Dashboard akan tersedia di:
   `https://USERNAME.github.io/GF_Project/`

## Catatan

Library SheetJS dan Chart.js dimuat melalui CDN, sehingga dashboard memerlukan koneksi internet ketika dibuka.
