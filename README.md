# ⚡ Sally BaaS — Backend as a Service (ala Firebase / Supabase)

Dashboard backend lengkap yang **berfungsi semua, bukan pajangan**.
UI gelap modern ala Supabase, hijau `#3ECF8E`, dengan trafik real-time.

> Dibuat oleh Sally untuk Rida — 7 Desember 2026

## ✨ Fitur (semua berfungsi)

| Modul | Yang bisa dilakukan |
|---|---|
| **Overview** | Grafik trafik real-time (canvas, update tiap 1 detik), statistik API / DB / Auth / Storage, live request log |
| **Table Editor** | Pilih tabel (`profiles`, `posts`, `products`), edit sel langsung (klik sel), tambah baris, hapus baris, tambah kolom |
| **Authentication** | Cari user, tambah user (validasi email & password ≥ 6 karakter), toggle konfirmasi, hapus user |
| **Storage** | Buat bucket, pilih bucket aktif, upload file (nama/ukuran/tipe tersimpan), hapus file |
| **SQL Editor** | Kotak kode **custom dengan syntax highlighting** (keyword merah, string biru, angka, komentar, fungsi ungu) — bukan textarea polos. Jalankan `SELECT` / `INSERT` sungguhan ke data, `Ctrl+Enter` untuk run, riwayat query |
| **Realtime** | Subscribe/unsubscribe channel, presence (siapa online), broadcast test |
| **API Docs & Keys** | Project URL, anon key, service key (lihat/sembunyikan), regenerate key, contoh kode JS dengan highlighting, tombol salin |
| **Logs** | Semua request tercatat, filter GET / POST / ERROR / AUTH |
| **Settings** | Ganti nama project & region, reset semua data demo |

Semua data tersimpan di `localStorage` (`sally_baas_v1`) — refresh halaman, data tetap ada.

## 🚀 Cara menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
# Python
python3 -m http.server 8000
# lalu buka http://localhost:8000

# Node
npx serve .
```

Tidak butuh build, tidak butuh API key, tidak butuh install.

## 🗂️ Struktur

```
.
├── index.html        # Layout dashboard (sidebar, semua halaman)
├── css/
│   └── style.css     # UI Supabase-style + styling kotak kode
├── js/
│   └── app.js        # Engine backend simulasi + semua logika fitur
└── README.md
```

## 🧠 Cara kerja "backend"-nya

`js/app.js` berisi engine simulasi:

- `seed()` — data awal tabel, user, bucket, channel
- `save()` / `localStorage` — persistensi
- `tick()` — generator trafik real-time tiap detik
- `highlight()` — tokenizer SQL → `<span>` berwarna per fungsi token
- `runSql()` — parser `SELECT … WHERE … LIMIT` dan `INSERT` sederhana
- `log()` — semua aksi tercatat ke Logs & Live Log

Mau dihubungkan ke Supabase / Firebase asli? Ganti `save()` dan `runSql()` dengan
`createClient()` Supabase atau Firebase SDK — struktur tabel & nama fungsinya
sudah disiapkan agar mudah dipindah.

## 📄 Lisensi

MIT — bebas dipakai & dimodifikasi.
