# UNUGHA LEND: Sistem Peminjaman Aset

## 1. Ringkasan Proyek

UNUGHA LEND adalah aplikasi web *full-stack* yang dirancang untuk memodernisasi dan menyederhanakan proses peminjaman aset (ruangan dan kendaraan) di lingkungan Universitas Nahdlatul Ulama Al Ghazali (UNUGHA), Cilacap.

Aplikasi ini menyediakan platform terpusat bagi mahasiswa dan dosen untuk melihat ketersediaan aset, mengajukan peminjaman, dan memantau status pengajuan mereka. Di sisi lain, administrator diberikan dasbor manajemen yang kuat untuk mengelola seluruh data master (pengguna, aset, unit), memvalidasi permintaan peminjaman, dan mengonfigurasi pengaturan sistem.

## 2. Fitur Utama

-   **Otentikasi & Manajemen Peran:** Sistem login berbasis simulasi dengan hak akses yang berbeda untuk peran **Admin**, **Dosen**, dan **Mahasiswa**.
-   **Dasbor Informatif:** Menampilkan statistik kunci dan daftar peminjaman terbaru.
-   **Manajemen Aset (CRUD):** Admin dapat mengelola data ruangan dan kendaraan, sementara pengguna dapat melihat daftar aset yang tersedia.
-   **Alur Peminjaman Lengkap:** Formulir pengajuan yang intuitif, deteksi konflik jadwal, dan alur persetujuan oleh Admin.
-   **Manajemen Data Master (Khusus Admin):** Mengelola data pengguna, unit/fakultas, dan aturan peminjaman.
-   **Kalender Peminjaman Interaktif:** Visualisasi semua jadwal peminjaman dengan filter berdasarkan tipe aset dan status.
-   **Fitur Ekspor Data:** Admin dapat mengunduh laporan peminjaman dalam format **Excel** dan **PDF**, serta mencetak surat persetujuan resmi.
-   **Notifikasi WhatsApp (Opsional):** Integrasi dengan *gateway* WAHA (WhatsApp HTTP API) untuk notifikasi status peminjaman.

## 3. Teknologi yang Digunakan

### Frontend

-   **React & TypeScript:** Untuk membangun antarmuka pengguna yang interaktif, modern, dan *type-safe*.
-   **Tailwind CSS:** Untuk styling UI yang cepat, responsif, dan konsisten.
-   **Hono Client:** Untuk komunikasi yang efisien dan *type-safe* dengan backend API.
-   **UI Components:** Komponen UI yang dapat digunakan kembali seperti Card, Modal, Table, dan Button untuk konsistensi visual.

### Backend

-   **Hono.js:** Kerangka kerja web yang sangat cepat dan ringan, berjalan di atas environment Cloudflare.
-   **Cloudflare Workers:** Platform *serverless* untuk menjalankan backend, memastikan skalabilitas, performa tinggi, dan biaya operasional yang rendah.
-   **Cloudflare D1:** Database SQL *serverless* yang terintegrasi langsung dengan Workers, berfungsi sebagai penyimpan data utama aplikasi.

---

## 4. Langkah-langkah Implementasi dan Penggunaan

Proyek ini memerlukan penyiapan lingkungan Cloudflare untuk backend dan database.

### Prasyarat

1.  **Node.js dan npm:** Pastikan terpasang di komputer Anda.
2.  **Akun Cloudflare:** Daftar jika Anda belum memilikinya.
3.  **Wrangler CLI:** Install *command-line interface* dari Cloudflare.
    ```bash
    npm install -g wrangler
    ```

### Konfigurasi Backend & Database

1.  **Login ke Wrangler:** Otentikasi akun Cloudflare Anda melalui terminal.
    ```bash
    wrangler login
    ```

2.  **Buat Database D1:** Di dalam direktori `backend`, jalankan perintah untuk membuat instance database baru. Proyek ini dikonfigurasi untuk menggunakan nama `unugha-lending-db`.
    ```bash
    wrangler d1 create unugha-lending-db
    ```
    *Catatan: Setelah perintah ini berhasil, Anda akan mendapatkan `database_id` yang perlu ditambahkan ke file `backend/wrangler.toml`.*

3.  **Inisialisasi Skema & Data Awal:** Jalankan file `db/schema.sql` untuk membuat semua tabel dan mengisi data awal (seperti data pengguna untuk login).
    ```bash
    # Dari dalam direktori 'backend'
    npm run db:init
    ```
    *Perintah ini akan mengeksekusi skema pada database D1 lokal yang disimulasikan oleh Wrangler.*

### Menjalankan Aplikasi Secara Lokal

1.  **Jalankan Backend:** Dari dalam direktori `backend`, mulai server pengembangan.
    ```bash
    npm run dev
    ```
    *Server API backend sekarang berjalan dan siap menerima permintaan.*

2.  **Jalankan Frontend:** Buka file `index.html` di browser Anda. Lingkungan pengembangan akan secara otomatis menyajikan aplikasi frontend dan menghubungkannya ke backend yang sedang berjalan.

### Cara Menggunakan Aplikasi

1.  **Login (Simulasi):**
    -   Buka aplikasi dan pilih salah satu pengguna dari dropdown (pilih **Admin** untuk akses penuh).
    -   Klik tombol "Login".

2.  **Alur Pengguna (Dosen/Mahasiswa):**
    -   Jelajahi menu peminjaman, pilih aset, dan klik "Pesan".
    -   Isi formulir pengajuan dan kirim permintaan.
    -   Pantau status peminjaman di halaman "Dashboard".

3.  **Alur Administrator:**
    -   Buka menu "Persetujuan Admin" untuk menyetujui atau menolak permintaan.
    -   Gunakan fitur ekspor untuk membuat laporan atau mencetak surat persetujuan.
    -   Gunakan menu "Master Data" untuk mengelola semua data sistem.
