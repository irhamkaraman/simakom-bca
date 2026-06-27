Berikut adalah draf *Product Requirements Document* (PRD) untuk SIMAKOM BCA yang disesuaikan dengan kebutuhan arsitektur Anda (SoC, SRP, Service Layer, dan komponen React+Tailwind v4).

---

# PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Nama Proyek:** SIMAKOM BCA (Sistem Informasi Manajemen Komunitas Perumahan Bumi Citra Alam)
**Versi:** 1.0.0

## 1. Ringkasan Eksekutif

SIMAKOM BCA adalah platform berbasis web yang dirancang untuk mendigitalisasi pengelolaan administrasi, keuangan, dan komunikasi di lingkungan Perumahan Bumi Citra Alam. Sistem ini menyediakan satu sumber kebenaran (*single source of truth*) bagi warga dan pengurus, memastikan transparansi iuran, efisiensi pendataan warga, serta respons cepat terhadap pengaduan dan agenda komunitas.

## 2. Arsitektur & Teknologi (Tech Stack)

* **Backend:** Laravel (PHP)
* **Frontend:** React.js (diintegrasikan via Laravel Inertia.js untuk pendekatan *all-in-one project*)
* **Styling:** TailwindCSS v4 (konfigurasi *CSS-first* baru tanpa `tailwind.config.js` yang berat)
* **View Engine:** Blade (sebagai *root layout* `app.blade.php`) dan React (sebagai *rendering* komponen antarmuka)
* **Database:** MySQL
* **Pola Arsitektur:** MVC dengan ekstensi Service Layer (Action-based), DTOs, Form Requests, dan Event-Driven Architecture untuk mematuhi *Separation of Concerns* (SoC) dan *Single Responsibility Principle* (SRP).

## 3. Aktor & Hak Akses (User Roles)

1. **Warga:** Melihat informasi, pengumuman, tagihan/riwayat iuran, mengajukan pengaduan, dan melihat agenda.
2. **Admin/Pengurus:** Super user yang mengelola data master, informasi, hak akses pengguna, dan konfigurasi sistem.
3. **Bendahara:** Fokus pada pencatatan pemasukan, pengeluaran, kelola tagihan iuran warga, dan rekap laporan keuangan.
4. **Sekretaris:** Mengelola surat/dokumen, agenda kegiatan komunitas, dan notulen rapat.
5. **Ketua/Pimpinan:** Memantau *dashboard* analitik, laporan keuangan, dan rekapitulasi data untuk pengambilan keputusan (Akses *Read-Only* komprehensif).

## 4. Ruang Lingkup & Fitur Utama

### 4.1. Modul Autentikasi & Otorisasi

* Login dengan Username/Email dan Password.
* *Role-Based Access Control* (RBAC) yang membatasi akses menu sesuai peran.

### 4.2. Modul Manajemen Warga & Properti

* Pendataan Kepala Keluarga (KK) dan anggota keluarga.
* Pemetaan unit rumah/properti (Blok, Nomor).
* Manajemen status warga (Aktif, Pindah, Tetap, Kontrak).

### 4.3. Modul Manajemen Keuangan & Iuran

* *Generate* tagihan iuran bulanan warga secara otomatis.
* Pencatatan pembayaran iuran warga.
* Pencatatan pengeluaran operasional perumahan.
* Kalkulasi saldo kas secara *real-time*.

### 4.4. Modul Informasi, Komunikasi & Arsip

* Pembuatan dan publikasi pengumuman (teks dan gambar).
* Manajemen agenda kegiatan komunitas.
* Arsip dokumen digital terstruktur (Notulen, Surat Edaran).
* Sistem pengaduan (*Ticketing*) dari warga ke pengurus.

### 4.5. Modul Laporan & Dashboard (*Output*)

* *Dashboard* interaktif (Grafik pemasukan vs pengeluaran, total warga, saldo kas).
* Ekspor Laporan Keuangan (Pemasukan, Pengeluaran, Saldo).
* Ekspor Rekap Iuran (Status pembayaran, tunggakan).
* Ekspor Data Warga dan Riwayat Pengaduan.

---

## 5. Standar Implementasi Arsitektur (Backend)

Untuk menjaga agar *Controller* tetap ramping dan mematuhi SRP, alur logika dipecah menjadi beberapa lapisan:

1. **Routes & Middleware:** Menangani *routing* dan pengecekan otorisasi (RBAC).
2. **Form Requests:** Menangani validasi input (contoh: `StoreResidentRequest`).
3. **Controllers:** Hanya menerima *Request*, memanggil *Action*, dan mengembalikan *Response* (Inertia render atau JSON).
4. **DTOs (Data Transfer Objects):** Membungkus data dari *Request* menjadi objek ber-tipe kuat (*strongly typed*) sebelum dilempar ke *Action* (contoh: `ResidentData`).
5. **Actions:** Berisi *core business logic*. Satu *Action* melakukan tepat satu tugas (contoh: `CreateResidentAction`, `CalculateMonthlyDuesAction`).
6. **Events & Listeners:** Menangani efek samping (*side-effects*). Contoh: Setelah `ProcessPaymentAction` berhasil, *trigger* event `PaymentConfirmed`. *Listener* akan bereaksi dengan mengirimkan notifikasi ke warga tanpa memblokir proses utama.
7. **Helpers:** Fungsi utilitas murni (*pure functions*) seperti pemformatan tanggal atau mata uang.

---

## 6. Rekomendasi Struktur Direktori Terpadu

### 6.1. Struktur Backend (Direktori `app/`)

```text
app/
├── Actions/
│   ├── Resident/
│   │   ├── CreateResidentAction.php
│   │   └── UpdateResidentAction.php
│   └── Finance/
├── DTOs/
│   └── Resident/
│       └── ResidentData.php
├── Events/
│   └── PaymentConfirmedEvent.php
├── Helpers/
│   └── FormatHelper.php
├── Http/
│   ├── Controllers/
│   │   └── ResidentController.php
│   └── Requests/
│       └── StoreResidentRequest.php
├── Listeners/
│   └── SendPaymentNotificationListener.php
├── Models/
│   └── Resident.php
└── Services/
    └── PaymentGatewayService.php (jika ada integrasi eksternal)

```

### 6.2. Struktur Frontend (Direktori `resources/`)

```text
resources/
├── css/
│   └── app.css (Titik masuk Tailwind v4: @import "tailwindcss";)
├── js/
│   ├── app.jsx (Setup Inertia React)
│   ├── Components/
│   │   ├── UI/ (Re-usable components: Button, Input, Modal, Tooltip)
│   │   ├── Layouts/ (Sidebar, Topbar, MainLayout)
│   │   └── Shared/ (DataTables, Charts)
│   ├── Pages/
│   │   ├── Auth/
│   │   ├── Dashboard/
│   │   ├── Residents/
│   │   │   ├── Index.jsx
│   │   │   ├── Create.jsx
│   │   │   └── Partials/ (Komponen spesifik halaman ini)
│   │   └── Finance/
│   └── Utils/ (Frontend helpers, API clients)
└── views/
    └── app.blade.php (Root layout Blade)

```

---

Bagian mana dari arsitektur ini yang ingin kita detailkan terlebih dahulu—apakah Anda ingin melihat contoh implementasi *code* dari siklus Controller -> Request -> DTO -> Action untuk satu modul spesifik, atau fokus ke setup struktur *frontend* React dan Tailwind v4 nya?