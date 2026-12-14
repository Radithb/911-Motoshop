# Product Requirement Document (PRD)
## Sistem POS & Monitoring Operasional — 911 Motoshop

| Atribut | Detail |
| :--- | :--- |
| **Nama Proyek** | 911 Motoshop POS & Workshop Monitoring System |
| **Versi Dokumen** | 1.0 (MVP — Single Outlet) |
| **Target Bisnis** | 911 Motoshop (Bengkel Motor: Servis Rutin, CVT, TB, Kelistrikan, Modifikasi/Variasi, & Retail Sparepart/Oli) |
| **Tech Stack** | Laravel 11/12, Inertia.js, React (TypeScript), Tailwind CSS, MySQL |
| **Lingkungan** | Pengembangan Lokal (Laragon) — Siap Deploy ke Hosting/VPS |
| **Struktur Tim** | 1 Owner, 1 Kasir, 1 Mekanik (komisi mekanik ditunda untuk fase lanjutan) |

---

## 1. Ringkasan Eksekutif & Tujuan Produk
911 Motoshop membutuhkan aplikasi web untuk menangani transaksi kasir harian secara cepat sekaligus memberikan visibilitas penuh bagi Owner atas arus kas, margin keuntungan, dan pergerakan stok sparepart.

**Tujuan Utama MVP:**
1. **Kecepatan Meja Kasir:** Memproses transaksi servis gabungan (jasa + sparepart) maupun pembelian retail (oli/part tanpa pasang) secara instan (Direct POS).
2. **Kontrol Arus Kas:** Mekanisme Buka/Tutup Shift Kasir dan pemisahan laporan metode bayar (**Tunai, QRIS, Transfer Bank**; tanpa kasbon).
3. **Akurasi Stok & HPP:** Pembelian dari supplier (*restock*) terhubung langsung ke pengurangan stok otomatis di kasir dengan log kartu stok (*stock movements*).
4. **Bukti Transaksi Ganda:** Cetak struk thermal 58mm/80mm dan pengiriman nota digital via Direct WhatsApp Link (`wa.me`).

---

## 2. Pengguna & Matriks Hak Akses (RBAC)
- **Owner (`owner`):** Akses penuh ke Dashboard Keuangan, Harga Modal (HPP), Master Sparepart/Jasa/Supplier/Mekanik/User, Restock Supplier, Stock Opname, Kartu Stok, POS, Shift, serta Void Nota.
- **Kasir (`cashier`):** Akses Buka/Tutup Shift, Transaksi POS, Cetak Struk, Kirim Nota WA, dan melihat riwayat transaksi terbatas. Tidak dapat melihat `buy_price` (HPP), laba bersih, maupun menghapus/void nota tanpa otorisasi Owner.

---

## 3. Aturan Integritas Kritis (Backend Rules)
1. **Atomic Transaction:** Simpan transaksi POS, restock supplier, stock opname, dan void nota wajib dibungkus `DB::transaction()`.
2. **Pessimistic Locking:** Gunakan `Product::where('id', ...)->lockForUpdate()->first()` saat memotong stok di POS agar stok tidak minus.
3. **Price Snapshot:** Laporan omzet & laba kotor selalu dihitung dari `buy_price_snapshot` dan `sell_price_snapshot` di `transaction_items`.
4. **No Hard Delete Transaksi:** Pembatalan hanya melalui status `void` + pengembalian stok otomatis (`void_return`) + catatan alasan.
5. **Rekonsiliasi Shift:**
   - `expected_cash = opening_cash + total_paid_cash_transactions`
   - `discrepancy = actual_cash - expected_cash`
   - QRIS & Transfer tidak dimasukkan ke perhitungan uang tunai fisik laci.

---

## 4. Roadmap Sprint
- **Sprint 1:** Fondasi Laravel + Inertia React, Auth + Role Middleware, Migrations & Seeders, CRUD Master Data & Pengaturan 911 Motoshop.
- **Sprint 2:** Modul Restock Supplier (`stock_purchases`), Stock Opname, Kartu Stok (`stock_movements`), dan alert stok menipis.
- **Sprint 3:** Modul Shift Kasir, Layar Direct POS (harga jasa fleksibel + sparepart), Cetak Thermal 58mm, dan Direct WhatsApp Link.
- **Sprint 4:** Dashboard Monitoring Owner (KPI, Grafik Omzet/Laba, Breakdown Metode Bayar), Fitur Void Nota, dan uji coba end-to-end.
