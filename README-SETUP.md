# 911 Motoshop — Panduan Setup & Copy-Paste (Laragon)

Paket ZIP ini berisi struktur folder lengkap, 10 file migration MySQL, Enums, Models, Middleware, Seeders, Service stubs, TypeScript types, utility Rupiah & WhatsApp, CSS cetak struk 58mm, serta dokumentasi `PRD.md` dan `rules.md`.

## Langkah Instalasi di Laragon

1. Buka terminal di folder `C:\laragon\www` lalu buat proyek Laravel + Breeze (Inertia React TypeScript):
   ```bash
   composer create-project laravel/laravel 911-motoshop
   cd 911-motoshop
   composer require laravel/breeze --dev
   php artisan breeze:install react --typescript
   npm install lucide-react recharts sonner
   ```

2. Ekstrak isi folder `911-motoshop/` dari file ZIP ini lalu **copy-paste** ke dalam folder `C:\laragon\www\911-motoshop` (pilih *Replace/Timpa* jika diminta pada `User.php` dan `DatabaseSeeder.php`).
   > **Catatan:** File bawaan Breeze seperti `routes/web.php`, `resources/css/app.css`, dan `AuthenticatedLayout.tsx` sengaja tidak ditimpa agar autentikasi Breeze tetap aman.

3. Daftarkan alias middleware di `bootstrap/app.php`:
   ```php
   ->withMiddleware(function (Middleware $middleware) {
       $middleware->alias([
           'role' => \App\Http\Middleware\EnsureUserRole::class,
           'active.shift' => \App\Http\Middleware\EnsureActiveShift::class,
       ]);
   })
   ```

4. Import CSS struk thermal di baris paling bawah `resources/css/app.css`:
   ```css
   @import './receipt-print.css';
   ```

5. Buat database MySQL bernama `db_911_motoshop`, sesuaikan `.env`, lalu jalankan migrasi & seeder:
   ```bash
   php artisan migrate --seed
   npm run dev
   ```

## Akun Default (Seeder)
- **Owner:** `owner@911motoshop.test` | Password: `password` | PIN Void: `123456`
- **Kasir:** `kasir@911motoshop.test` | Password: `password`
