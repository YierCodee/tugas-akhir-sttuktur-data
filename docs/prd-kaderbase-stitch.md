# PRD Desain — KADERBASE

Dokumen ini adalah kebutuhan desain untuk digenerate di **Google Stitch**.
Fokusnya tampilan (layar, komponen, state, copy), bukan spesifikasi teknis backend.

## 1. Ringkasan Produk

KADERBASE adalah aplikasi manajemen data kader organisasi: mendata kader
(NIM, nama, komisariat, angkatan, jenjang) dan riwayat perkaderan tiap kader
yang disimpan sebagai linked list. Tujuannya: satu tempat untuk melihat,
mencari, menambah, dan mengubah data kader beserta riwayatnya.

## 2. Tujuan Desain

- Pengguna bisa menemukan kader dalam hitungan detik (cari + pindai tabel).
- Riwayat perkaderan terbaca jelas sebagai rantai (konsep linked list tampil visual).
- Aksi tambah/ubah/hapus jelas dan sulit salah tekan.
- Tampilan modern bergaya **Glassmorphism** (kaca buram, kedalaman berlapis) tanpa mengorbankan keterbacaan data.

## 3. Non-Tujuan

- Tidak ada autentikasi/login.
- Iterasi ini fokus tampilan gelap Glassmorphism; mode terang menyusul.
- Tidak ada dashboard analitik berat (statistik jenjang cukup ringkas).

## 4. Pengguna

Admin/pengurus organisasi yang mengelola data kader. Pemakaian utama di
desktop, tapi harus tetap bisa dipakai di ponsel.

## 5. Peta Layar

```
S1  Daftar Kader (home)
 ├─ S1a State: kosong
 ├─ S1b State: error backend
 └─ S2  Detail Kader
      ├─ S2a State: memuat
      └─ S2b State: riwayat kosong
S3  (Fase 2, opsional) Graph Relasi Kader
```

## 6. Layar & Kebutuhan

### S1 — Daftar Kader (home)

Tujuan: melihat semua kader, mencari, dan menambah kader baru.

Konten:
- Judul aplikasi: **KADERBASE**.
- Form tambah kader (bisa card di atas atau collapsible):
  NIM, Nama, Komisariat, Angkatan (angka), Jenjang (Belum/DAD/DAM/DAP).
- Input cari: placeholder "Cari nama atau NIM...".
- Tabel kader dengan kolom: **NIM, Nama, Angkatan, Jenjang, Riwayat, Aksi**.
  - Kolom Riwayat menampilkan jumlah node, mis. "3 node".
  - Aksi per baris: tombol **Detail** dan **Hapus**.
- Pesan error backend (mis. "Backend Flask belum jalan") tampil jelas di atas.

Interaksi:
- Mengetik di cari langsung memfilter (tanpa tombol submit).
- Hapus memunculkan dialog konfirmasi: `Hapus kader {nama} beserta seluruh riwayatnya?`.
- Klik Detail membuka S2.

### S1a — State Kosong

Tabel kosong diganti pesan ramah: "Belum ada data" + ajakan menambah kader pertama.

### S1b — State Error

Banner merah lembut: "Backend Flask belum jalan" + saran menyalakan server.

### S2 — Detail Kader

Tujuan: melihat dan mengelola satu kader beserta riwayatnya.

Konten:
- Tombol kembali: "← Kembali".
- Judul: nama kader + NIM kecil di sampingnya.
- Subjudul: `{komisariat} · Angkatan {angkatan}`.
- Dropdown Jenjang (Belum/DAD/DAM/DAP).
- Bagian **Riwayat Perkaderan (Linked List)**:
  - Visual rantai: `HEAD → [node] → [node] → NULL`.
  - Tiap node: kegiatan (tebal), `tahun · keterangan`, tombol Hapus kecil.
- Form **Tambah Riwayat**: Kegiatan, Tahun, Keterangan, tombol Tambah.
- Area error bila penyimpanan gagal.

### S2a — State Memuat

Teks "Memuat..." (nanti diganti skeleton bila memungkinkan).

### S2b — State Riwayat Kosong

Rantai tetap tampil: `HEAD → NULL` dengan catatan "Belum ada riwayat".

### S3 — Graph Relasi Kader (Fase 2, opsional)

Belum final. Rencana: tiap kader = simpul, edge = relasi yang dipilih
(komisariat sama / angkatan sama / kegiatan riwayat sama). Klik simpul
membuka S2. Layar ini baru dibuat setelah edge-nya diputuskan.

## 7. Komponen Bersama

- **Card (kaca)**: latar translusen gelap + `backdrop-filter: blur(10-20px)`, border 1px `rgba(255,255,255,0.2)`, radius 12-16px, bayangan halus untuk kedalaman.
- **Input / Select**: gaya kaca lebih tipis, tinggi konsisten, label jelas, fokus terlihat (ring putih/hijau).
- **Tombol primer**: aksi utama (Simpan, Tambah), aksen hijau.
- **Tombol sekunder**: Detail, Kembali.
- **Tombol bahaya**: Hapus (warna merah, tapi tidak dominan).
- **Banner error**: merah lembut, ikon kecil.
- **Node rantai**: kotak kaca kecil dengan border hijau aksen, isinya ringkas.

## 8. Design Token (Glassmorphism)

Sumber: gaya **Glassmorphism** (UI Pro Max) — catatan palet: *"Dark tech + status green"*.

```css
:root {
  /* warna */
  --color-primary:            #1E293B;
  --color-on-primary:         #FFFFFF;
  --color-secondary:          #334155;
  --color-on-secondary:       #FFFFFF;
  --color-accent:             #22C55E;  /* CTA / aksen hijau */
  --color-on-accent:          #0F172A;
  --color-background:         #0F172A;
  --color-foreground:         #F8FAFC;
  --color-card:               #1B2336;
  --color-card-foreground:    #F8FAFC;
  --color-muted:              #272F42;
  --color-muted-foreground:   #94A3B8;
  --color-border:             #475569;
  --color-destructive:        #EF4444;
  --color-on-destructive:     #000000;
  --color-ring:               #FFFFFF;

  /* efek kaca */
  --blur-glass:               14px;
  --glass-bg:                 rgba(27, 35, 54, 0.55);
  --glass-border:             1px solid rgba(255, 255, 255, 0.2);
  --glass-shadow:             0 8px 32px rgba(0, 0, 0, 0.35);

  /* bentuk & ritme */
  --radius-input:             10px;
  --radius-card:              16px;
  --space-unit:               4px;
}
```

- **Tipografi**: Fira Sans (teks) + Fira Code (NIM/angka teknis).
  `@import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap');`
  Skala: 12/14/16/20/28.
- **Latar**: dasar `#0F172A` dengan gradien hijau halus (mis. radial dari kiri atas) supaya efek kaca punya sesuatu untuk diburamkan.
- **Efek kunci**: backdrop blur 10-20px, border tipis putih transparan, pantulan cahaya halus, kedalaman berlapis (z-depth).
- **Spacing**: kelipatan 4px (4, 8, 12, 16, 24).
- **Mode**: gelap sebagai arah utama; mode terang didukung gaya ini tapi belum masuk iterasi ini.

## 9. Nada dan Bahasa

- Bahasa Indonesia, formal tapi santai.
- Label singkat dan konsisten ("Riwayat", bukan campur "History").
- Error menjelaskan apa yang salah + apa yang bisa dilakukan.

## 10. Aksesibilitas & Responsif

- Kontras teks minimal WCAG AA (4.5:1), diuji di atas setiap lapisan blur/transparansi.
- Semua input punya label/placeholder yang jelas.
- Fokus keyboard terlihat (ring putih/hijau).
- Hormati `prefers-reduced-motion` untuk transisi kaca.
- Di layar sempit: tabel bisa jadi card per kader; form menumpuk vertikal.

## 11. Checklist Sukses

- [ ] Semua state (kosong, error, memuat, ada data) sudah didesain.
- [ ] Rantai riwayat terbaca sebagai linked list (HEAD → node → NULL).
- [ ] Aksi Hapus tidak bisa tertekan tanpa sengaja.
- [ ] Konsisten di desktop dan ponsel.
- [ ] Bahasa seluruh UI Indonesia.
- [ ] Efek kaca (blur + transparansi) tidak mengganggu keterbacaan tabel dan form.
- [ ] Kontras teks di atas kaca lolos WCAG AA.

## 12. Prompt Siap Tempel untuk Stitch

Satu prompt per layar, supaya hasilnya fokus.

**Gaya global (pakai di semua prompt):**
> Gaya Glassmorphism: latar gelap #0F172A dengan gradien hijau halus, card kaca
> buram (backdrop blur) dengan border putih transparan 1px, aksen hijau #22C55E,
> teks #F8FAFC, font Fira Sans. Bersih, modern, tidak ramai.

**S1 Daftar Kader**
> Desain halaman web manajemen kader bernama KADERBASE, bahasa Indonesia.
> Layout vertikal di tengah, lebar maksimal 900px: judul KADERBASE; card form
> "Tambah Kader" berisi input NIM, Nama, Komisariat, Angkatan, dropdown
> Jenjang (Belum/DAD/DAM/DAP), tombol Simpan; input cari "Cari nama atau NIM...";
> tabel dengan kolom NIM, Nama, Angkatan, Jenjang, Riwayat (mis. "3 node"),
> Aksi (tombol Detail dan Hapus). Gaya Glassmorphism: latar gelap #0F172A
> bergradien hijau, card kaca buram border putih transparan, aksen hijau
> #22C55E, teks terang #F8FAFC, font Fira Sans, radius card 16px.

**S1a State Kosong**
> Halaman yang sama dengan S1, tapi tabel diganti state kosong: ilustrasi
> sederhana, teks "Belum ada data", ajakan menambah kader pertama.

**S1b State Error**
> Halaman yang sama dengan S1, dengan banner error merah lembut di atas
> tabel: "Backend Flask belum jalan" dan saran menyalakan server.

**S2 Detail Kader**
> Halaman detail kader, bahasa Indonesia. Tombol "← Kembali"; judul
> "Ahmad (2412345)" dengan subjudul "FT · Angkatan 2024"; dropdown Jenjang;
> bagian "Riwayat Perkaderan (Linked List)" yang menampilkan rantai
> visual: label HEAD, panah, kotak node berisi kegiatan tebal + "tahun ·
> keterangan" + tombol Hapus kecil, lalu panah ke label NULL. Di bawahnya
> form "Tambah Riwayat": input Kegiatan, Tahun, Keterangan, tombol Tambah.
> Gaya Glassmorphism: card kaca buram di atas latar gelap #0F172A bergradien
> hijau, aksen hijau #22C55E, teks #F8FAFC, font Fira Sans, radius card 16px.

**S2b Riwayat Kosong**
> Sama seperti S2, tetapi rantai hanya "HEAD → NULL" dengan catatan
> "Belum ada riwayat".

**S3 Graph Relasi (Fase 2)**
> Halaman visualisasi graph relasi kader: simpul berbentuk kartu kaca kecil
> berisi nama kader, garis penghubung antar kader, panel samping untuk
> memilih jenis relasi (komisariat / angkatan / kegiatan). Warna simpul
> per komisariat, aksen hijau #22C55E, latar gelap #0F172A, teks terang,
> font Fira Sans. (Prompt digenerate ulang setelah edge final ditentukan.)
