# 911 Motoshop — Sistem POS & Monitoring Bengkel Motor

Aplikasi Point of Sale (POS) dan Monitoring Operasional Bengkel Motor **911 Motoshop** berbasis **Laravel + Inertia.js (React TypeScript)** dengan tampilan **Matte Dark UI**. Dirancang untuk transaksi kasir bengkel yang cepat, kontrol stok sparepart & oli yang akurat, serta pemantauan omzet dan estimasi laba kotor secara real-time oleh Owner.

---

## Tampilan Aplikasi (Screenshots)

### 1. Halaman Login
![Halaman Login 911 Motoshop](docs/screenshots/01-login.png)

### 2. Dashboard Monitoring Owner
![Dashboard Monitoring Owner](docs/screenshots/02-dashboard.png)

### 3. Layar Direct POS Kasir
![Layar Direct POS Kasir](docs/screenshots/04-pos.png)

### 4. Shift Kasir & Rekonsiliasi Laci
![Shift Kasir dan Rekonsiliasi Laci](docs/screenshots/03-shifts.png)

### 5. Master Sparepart & Oli
![Master Sparepart dan Oli](docs/screenshots/05-products.png)

---

## Tech Stack

- **Backend:** PHP 8.3+, Laravel 13, Laravel Breeze, Ziggy
- **Frontend:** React 18, TypeScript, Inertia.js 2, Tailwind CSS, Headless UI
- **UI & Visualisasi:** Lucide React, Recharts, Sonner (Toast Notification), Vite
- **Database:** MySQL (Production / Laragon) & SQLite `:memory:` (Automated Testing)

---

## Pembagian Hak Akses

Aplikasi memisahkan akses menggunakan middleware `role` (`EnsureUserRole`) dan `active.shift` (`EnsureActiveShift`):

### 1. Owner (`role:owner`)
Memiliki akses penuh ke seluruh sistem:
- **Dashboard Monitoring:** KPI Omzet Bersih, Total HPP Sparepart, Estimasi Laba Kotor, breakdown metode bayar (Tunai, QRIS, Transfer), grafik tren harian, Top 5 Sparepart & Jasa terlaris, alert stok menipis, riwayat tutup shift, dan audit transaksi Void.
- **Operasional & Inventori:** Pembelian Supplier (Restock), Stock Opname manual, Audit Kartu Stok (`stock_movements`), serta pembatalan nota (**Void**) secara langsung.
- **Master Data & Pengaturan:** Kategori, Sparepart & Oli, Jasa Servis (termasuk opsi harga fleksibel), Supplier, Mekanik, Manajemen Pengguna & PIN Void Owner, serta Pengaturan Bengkel (nama, alamat, WhatsApp, footer struk).

### 2. Kasir (`role:owner,cashier`)
Fokus pada operasional harian tanpa akses ke data modal (`buy_price`), HPP, atau laporan laba:
- **Shift Kasir:** Buka shift (input modal awal laci) dan tutup shift (input kas fisik laci + rekonsiliasi otomatis).
- **Direct POS Kasir:** Layar kasir split-screen (katalog Jasa Servis & Sparepart/Oli, form opsional motor/pelanggan/mekanik, keranjang cepat, dan pembayaran Tunai/QRIS/Transfer).
- **Riwayat Transaksi:** Cetak ulang struk thermal 58mm, kirim ulang nota via WhatsApp, dan pengajuan **Void Nota** dengan verifikasi **PIN Owner (6 digit)**.

---

## Fitur Utama & Integritas Data

- **Atomic Transaction & Concurrency Safe:** Proses transaksi POS, pembelian supplier (restock), stock opname, dan void nota dibungkus `DB::transaction()` dengan `lockForUpdate()` pada baris produk agar stok tidak pernah minus atau bentrok.
- **Price Snapshot:** Setiap item transaksi menyimpan `buy_price_snapshot` dan `sell_price_snapshot` sehingga perubahan harga di masa depan tidak merusak laporan laba historis.
- **Kartu Stok 100% Teraudit:** Seluruh mutasi stok (`in`, `out`, `adjustment`, `void_return`) otomatis tercatat di tabel `stock_movements` lengkap dengan `stock_before`, `qty_change`, `stock_after`, pelaku, dan catatan referensi.
- **Cetak Struk Thermal 58mm & Nota WhatsApp:** Mendukung cetak langsung melalui `@media print` (`#thermal-receipt-area` berlatar putih teks hitam) serta kirim rincian nota ke WhatsApp pelanggan via `wa.me`.
- **Rekonsiliasi Kas Shift:** Hanya 1 shift yang dapat berstatus `open` dalam satu waktu. Perhitungan tutup shift memisahkan penjualan Tunai (`expected_cash = opening_cash + total cash`) dengan QRIS dan Transfer Bank sebagai pembanding.

---

## Instalasi & Menjalankan di Lokal (Laragon)

1. **Clone repository & masuk ke direktori proyek:**
   ```bash
   git clone https://github.com/Radithb/911-Motoshop.git
   cd 911-Motoshop
   ```

2. **Install dependency PHP & JavaScript:**
   ```bash
   composer install
   npm install
   ```

3. **Konfigurasi environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Sesuaikan konfigurasi database MySQL di file `.env` (misalnya `DB_DATABASE=db_911_motoshop`), lalu buat database tersebut di MySQL/Laragon.

4. **Jalankan migrasi & seeder:**
   ```bash
   php artisan migrate --seed
   ```

5. **Jalankan server pengembangan atau build production:**
   - **Mode Development:**
     ```bash
     npm run dev
     ```
     Lalu buka via Virtual Host Laragon (misal `http://911-motoshop.test`) atau `php artisan serve`.
   - **Mode Production:**
     ```bash
     npm run build
     ```

---

## Akun Default (Seeder)

| Role | Email | Password | PIN Void |
| :--- | :--- | :--- | :--- |
| **Owner** | `owner@911motoshop.test` | `password` | `123456` |
| **Kasir** | `kasir@911motoshop.test` | `password` | - |

---

## Pengujian & Verifikasi

```bash
# TypeScript type-check & production Vite build
npx tsc --noEmit
npm run build

# Feature tests (Sprint 1 - Sprint 4)
php artisan test
```
