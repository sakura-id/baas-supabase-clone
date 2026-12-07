# ⚡ Sally BaaS — Backend as a Service

Dashboard backend lengkap yang berfungsi sebagai demo simulasi di browser.
UI gelap modern, hijau `#3ECF8E`, dengan trafik real-time, sidebar, dan kartu statistik.

> Dibuat oleh Sally untuk Rida — 7 Desember 2026
> Project demo: `my-awesome-app`

## ⚠️ Catatan jujur — baca dulu

Ini **demo simulasi browser, bukan backend sungguhan**. Tidak ada server, tidak
ada database di cloud, dan tidak ada data yang benar-benar terkirim ke mana pun.

- Semua data tersimpan di `localStorage` browser dengan key `sally_baas_v1` —
  refresh halaman, data tetap ada; ganti browser atau hapus data browser,
  data hilang.
- Realtime, Edge Functions, dan RPC hanya simulasi lokal: broadcast hanya
  tercatat di halaman ini, fungsi hanya menampilkan output simulasi dari
  argumen yang diberikan, dan kebijakan akses (RLS) hanya dicatat — tidak ada
  penegakan di server karena memang tidak ada server.
- Password user hanya disimpan sebagai hash di browser (SHA-256 bila tersedia,
  kalau tidak tersedia dipakai hash sederhana sebagai fallback). Jangan pakai
  password asli di sini.
- API key dan URL project di halaman API hanya contoh demo, bukan key server
  sungguhan.

## ✨ Fitur

| Modul | Yang bisa dilakukan |
|---|---|
| **Overview** | Grafik trafik real-time (canvas, update tiap 1 detik), statistik API / database / Auth / Storage, live request log, ringkasan tabel, fungsi, dan migrasi |
| **Table Editor** | Pilih tabel, edit sel langsung (klik sel), tambah baris, hapus baris, tambah kolom, buat tabel baru, hapus tabel |
| **Database / Schema** | Daftar semua tabel beserta kolom dan tipenya, buat tabel baru (nama + kolom `nama:tipe`), tambah kolom, hapus tabel |
| **Authentication** | Login simulasi (akun demo di bawah), cari user, tambah user (validasi email & password ≥ 6 karakter, password disimpan sebagai hash), toggle konfirmasi, hapus user |
| **Storage** | Buat bucket, pilih bucket aktif, hapus bucket kosong, upload file — file sampai 1 MB isinya disimpan (base64) dan bisa diunduh kembali, file lebih besar hanya metadatanya yang tersimpan |
| **SQL Editor** | Kotak kode custom dengan syntax highlighting (keyword, string, angka, komentar, fungsi) — bukan textarea polos. Mendukung SELECT (WHERE, ORDER BY, LIMIT), INSERT, UPDATE, dan DELETE sederhana, `Ctrl+Enter` untuk run, riwayat query |
| **Realtime** | Subscribe/unsubscribe channel, presence (siapa online), broadcast test — simulasi lokal |
| **Edge Functions** | Buat, edit, hapus fungsi; jalankan fungsi dengan argumen JSON dan lihat output + log (simulasi lokal) |
| **RPC Explorer** | Daftar fungsi RPC, panggil dengan argumen JSON: hitung user, total nilai stok, cari profil, statistik tabel |
| **Policies / RLS** | Tambah kebijakan per tabel (aksi SELECT/INSERT/UPDATE/DELETE/ALL, peran anon/authenticated/admin), aktif/nonaktif, hapus |
| **Migrations** | Daftar migrasi, buat migrasi baru, tandai applied, hapus |
| **API Docs & Keys** | Project URL, anon key, service key (lihat/sembunyikan), regenerate key, contoh kode JavaScript dengan client `@sally/baas-js`, contoh REST (curl), tombol salin |
| **Logs** | Semua request dan event tercatat, filter GET / POST / ERROR / AUTH / SQL |
| **Backups** | Export seluruh data sebagai JSON, import dari file atau dari teks, daftar backup, reset data demo |
| **Team & Roles** | Undang anggota, ubah peran (owner/admin/editor/viewer), hapus anggota — undangan hanya dicatat, tidak ada email yang benar-benar terkirim |
| **Billing & Usage** | Penggunaan database, storage, dan API yang dihitung dari data lokal, ringkasan penggunaan, ganti paket (simulasi, tidak menagih) |
| **Settings** | Ganti nama project & region, reset semua data demo |

### Akun demo (login simulasi)

| Nama | Email | Password |
|---|---|---|
| Rida | rida@contoh.com | sally123 |
| Sally | sally@contoh.com | sally123 |
| Budi | budi@contoh.com | sally123 |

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

## 📱 Responsif HP

Sidebar bisa dibuka dan ditutup dengan tombol hamburger (☰) di layar kecil —
tidak hilang begitu saja. Grid statistik jadi 1–2 kolom, dan tabel bisa
di-scroll horizontal.

## 🗂️ Struktur

```
.
├── index.html        # Layout dashboard (sidebar, semua halaman)
├── css/
│   └── style.css     # UI dashboard gelap + styling kotak kode + responsif HP
├── js/
│   └── app.js        # Engine simulasi + semua logika fitur
└── README.md
```

## 🧠 Cara kerja engine simulasi

`js/app.js` berisi engine simulasi:

- `seed()` — data awal: tabel, user (dengan hash password), bucket, channel,
  fungsi, RPC, kebijakan, migrasi, dan tim
- `save()` / `localStorage` — persistensi di key `sally_baas_v1`; data lama
  yang belum punya bagian baru dilengkapi otomatis saat dimuat
- `tick()` — generator trafik real-time tiap detik + grafik canvas
- `highlight()` — tokenizer SQL menjadi potongan berwarna per jenis token
- `runSql()` — parser SELECT (WHERE, ORDER BY, LIMIT), INSERT, UPDATE, DELETE
- `matchWhere()` — pencocokan kondisi WHERE dengan operator `=`, `!=`, `>`,
  `<`, `>=`, `<=`, dan `like`
- `hashPassword()` — SHA-256 lewat `crypto.subtle`, fallback hash sederhana
  bila tidak tersedia
- `uploadFile()` — file kecil dibaca sebagai base64 (data URL) supaya bisa
  diunduh kembali
- `exportBackup()` / `importBackupFile()` / `importBackupText()` — backup dan
  restore seluruh data sebagai JSON
- `log()` — semua aksi tercatat ke Logs dan Live Log

## 📄 Lisensi

MIT — bebas dipakai & dimodifikasi.
