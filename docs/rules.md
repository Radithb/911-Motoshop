# Development & Architecture Rules — 911 Motoshop

## 1. Tech Stack & Conventions
- **Backend:** Laravel 11/12 (PHP 8.2+), MySQL 8.0+.
- **Frontend:** Inertia.js + React + TypeScript + Tailwind CSS.
- **UI Icons & Charts:** `lucide-react`, `recharts`, `sonner`.
- Gunakan TypeScript strict untuk semua komponen di `resources/js/`.

## 2. Security & Role Separation
- Role `cashier` **TIDAK BOLEH** menerima field `buy_price` atau `buy_price_snapshot` di props Inertia maupun JSON response. Selalu gunakan `select()` eksplisit atau DTO/Resource untuk endpoint yang diakses Kasir.
- Semua route manajemen stok, supplier, laporan keuangan, dan user wajib dilindungi middleware `role:owner`.
- Route `/pos` wajib dilindungi middleware `active.shift` agar kasir membuka shift terlebih dahulu.

## 3. Database & Business Logic Rules
- **Service Layer:** Jangan menaruh logika pengurangan stok, restock, atau void langsung di Controller. Gunakan `App\Services\*`.
- **Atomic Operations:** Setiap mutasi stok atau pembuatan transaksi wajib menggunakan `DB::transaction()`.
- **Concurrency:** Saat checkout di `PosTransactionService`, wajib kunci baris produk dengan `lockForUpdate()` sebelum validasi & pengurangan stok.
- **Audit Trail:** Setiap perubahan kolom `products.stock` wajib membuat satu baris baru di `stock_movements`.
- **Format Invoice:** `911-YYYYMMDD-XXXX` (nomor urut harian 4 digit).

## 4. UI/UX Standards
- Halaman `/pos` dioptimalkan untuk layar Laptop & Tablet (split-screen: katalog kiri, keranjang kanan).
- Halaman `/dashboard` dan laporan Owner wajib mobile-first responsive (nyaman dipantau dari HP).
- Format mata uang menggunakan helper `formatRupiah()` (`Rp 50.000`).
- Cetak struk menggunakan `@media print` dari `receipt-print.css` dengan lebar 58mm.
