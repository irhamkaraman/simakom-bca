# SIMAKOM BCA
**Sistem Informasi Manajemen Komunitas Perumahan Bumi Citra Alam**

SIMAKOM BCA adalah platform berbasis web yang dirancang untuk mendigitalisasi pengelolaan administrasi, keuangan, dan komunikasi di lingkungan Perumahan Bumi Citra Alam. Sistem ini menyediakan satu sumber kebenaran (*single source of truth*) bagi warga dan pengurus, memastikan transparansi iuran, efisiensi pendataan warga, serta respons cepat terhadap pengaduan dan agenda komunitas.

## 🚀 Fitur Utama

- **Otorisasi & Autentikasi (RBAC):** Sistem login terintegrasi untuk Warga, Admin, Bendahara, Sekretaris, dan Ketua dengan batasan akses sesuai peran.
- **Manajemen Warga & Properti:** Pendataan Kepala Keluarga (KK), anggota keluarga, status kependudukan, serta pemetaan unit/blok rumah.
- **Manajemen Keuangan:** Sistem penagihan iuran otomatis, pencatatan pembayaran warga, rekapitulasi pengeluaran, dan kalkulasi saldo kas *real-time*.
- **Pusat Informasi & Pengaduan:** Publikasi pengumuman, agenda komunitas, arsip surat (Notulen, Edaran), dan layanan *ticketing* pengaduan warga.
- **Laporan & Analytics:** *Dashboard* interaktif dan fitur ekspor laporan keuangan serta rekapitulasi data warga.

## 🛠️ Tech Stack & Arsitektur

- **Backend:** Laravel 11 (PHP 8.2+)
- **Frontend:** React.js (via Laravel Inertia.js)
- **Styling:** TailwindCSS v4
- **Database:** MySQL / MariaDB
- **Pola Arsitektur:** *Action-based architecture* dengan DTOs, Form Requests, dan *Event-Driven approach* (mengedepankan prinsip SoC dan SRP).

## 💻 Panduan Instalasi (Lokal / Development)

Pastikan laptop Anda telah terinstal **PHP 8.2+**, **Composer**, **Node.js**, dan **MySQL**.

1. **Clone repository ini**
   ```bash
   git clone <url-repository>
   cd simakom-bca
   ```

2. **Install dependency backend & frontend**
   ```bash
   composer install
   npm install
   ```

3. **Konfigurasi Environment (.env)**
   - Copy file `.env.example` menjadi `.env`
   - Sesuaikan kredensial database (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).
   - *Generate* APP_KEY: 
     ```bash
     php artisan key:generate
     ```

4. **Migrasi Database & Seeding**
   ```bash
   php artisan migrate:fresh --seed
   ```

5. **Jalankan Aplikasi**
   Buka dua jendela terminal terpisah:
   ```bash
   # Terminal 1 (Menjalankan server Laravel)
   php artisan serve

   # Terminal 2 (Menjalankan Vite HMR server)
   npm run dev
   ```

## 🚀 Panduan Deployment ke cPanel (Production)

Proyek ini telah dikonfigurasi untuk terhubung dengan fitur **Git Version Control** bawaan cPanel melalui file `.cpanel.yml`.

### 1. Persiapan Rilis (Local)
Agar server cPanel terhindar dari krisis memori (*Out of Memory*) saat proses kompilasi Vite, kita menggunakan pendekatan *local compilation*:
1. Pastikan baris `/public/build` sudah di-comment di file `.gitignore`.
2. Lakukan kompilasi aset frontend dari laptop:
   ```bash
   npm run build
   ```
3. Commit seluruh perubahan (termasuk folder `public/build`) ke Git:
   ```bash
   git add .
   git commit -m "Rilis fitur baru & hasil build"
   git push origin main
   ```

### 2. Proses Tarik Kode di cPanel
1. Login ke cPanel, buka menu **Git Version Control**.
2. Pastikan repositori sudah terhubung dan opsi **Enable Deployment** sudah dicentang.
3. Klik tombol **Update from Remote**. 
4. cPanel akan secara otomatis menarik *commit* terbaru dan menjalankan instruksi di `.cpanel.yml` (seperti `composer install --no-dev` dan `php artisan migrate`).

---
*Dokumentasi ini disusun untuk mempermudah alih tangan proyek dan pemeliharaan server.*
