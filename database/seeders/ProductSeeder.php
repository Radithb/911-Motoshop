<?php

namespace Database\Seeders;

use App\Enums\CategoryType;
use App\Enums\StockMovementType;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $ownerId = User::query()
            ->where('role', UserRole::OWNER->value)
            ->value('id') ?? User::query()->value('id');

        $catalog = [
            'Oli & Cairan' => [
                ['sku' => 'OLI-AHM-MPX2', 'name' => 'AHM Oil MPX 2 Matic 0.8L', 'buy' => 42000, 'sell' => 55000, 'stock' => 24, 'min' => 6, 'unit' => 'botol'],
                ['sku' => 'OLI-AHM-SPX2', 'name' => 'AHM Oil SPX 2 Full Synthetic 0.8L', 'buy' => 54000, 'sell' => 68000, 'stock' => 18, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'OLI-AHM-MPX1', 'name' => 'AHM Oil MPX 1 Bebek/Sport 0.8L', 'buy' => 41000, 'sell' => 54000, 'stock' => 15, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'OLI-YAM-MTC', 'name' => 'Yamalube Power Matic 0.8L', 'buy' => 40000, 'sell' => 53000, 'stock' => 20, 'min' => 6, 'unit' => 'botol'],
                ['sku' => 'OLI-YAM-SUP', 'name' => 'Yamalube Super Matic 1L', 'buy' => 58000, 'sell' => 75000, 'stock' => 12, 'min' => 4, 'unit' => 'botol'],
                ['sku' => 'OLI-SHL-AX7M', 'name' => 'Shell Advance AX7 Scooter 10W-40 0.8L', 'buy' => 48000, 'sell' => 63000, 'stock' => 16, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'OLI-SHL-AX7S', 'name' => 'Shell Advance AX7 10W-40 1L (Sport/Bebek)', 'buy' => 53000, 'sell' => 68000, 'stock' => 12, 'min' => 4, 'unit' => 'botol'],
                ['sku' => 'OLI-MTL-SCT', 'name' => 'Motul Scooter LE 10W-30 0.8L', 'buy' => 72000, 'sell' => 92000, 'stock' => 10, 'min' => 3, 'unit' => 'botol'],
                ['sku' => 'OLI-MTL-5100', 'name' => 'Motul 5100 Ester 10W-40 1L', 'buy' => 115000, 'sell' => 145000, 'stock' => 8, 'min' => 3, 'unit' => 'botol'],
                ['sku' => 'OLI-FED-MTC', 'name' => 'Federal Matic 30 0.8L', 'buy' => 36000, 'sell' => 48000, 'stock' => 18, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'OLI-END-MTC', 'name' => 'Pertamina Enduro Matic-G 0.8L', 'buy' => 37000, 'sell' => 49000, 'stock' => 15, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'GRD-AHM-120', 'name' => 'Oli Gardan AHM Transmission 120ml', 'buy' => 12000, 'sell' => 18000, 'stock' => 30, 'min' => 10, 'unit' => 'botol'],
                ['sku' => 'GRD-YAM-100', 'name' => 'Oli Gardan Yamalube Gear 100ml', 'buy' => 13000, 'sell' => 20000, 'stock' => 25, 'min' => 8, 'unit' => 'botol'],
                ['sku' => 'CLN-RAD-500', 'name' => 'Air Radiator Coolant 500ml', 'buy' => 15000, 'sell' => 25000, 'stock' => 14, 'min' => 5, 'unit' => 'botol'],
                ['sku' => 'BRK-DOT4-50', 'name' => 'Minyak Rem DOT 4 50ml', 'buy' => 12000, 'sell' => 20000, 'stock' => 12, 'min' => 4, 'unit' => 'botol'],
                ['sku' => 'CLN-INJ-300', 'name' => 'Carbu & Throttle Body Cleaner 300ml', 'buy' => 22000, 'sell' => 35000, 'stock' => 10, 'min' => 4, 'unit' => 'kaleng'],
            ],
            'Part CVT' => [
                ['sku' => 'CVT-VBL-K44', 'name' => 'V-Belt Honda Beat / Scoopy ESP (K44)', 'buy' => 95000, 'sell' => 130000, 'stock' => 8, 'min' => 3, 'unit' => 'pcs'],
                ['sku' => 'CVT-VBL-K36', 'name' => 'V-Belt Honda Vario 125/150 (K36)', 'buy' => 115000, 'sell' => 155000, 'stock' => 6, 'min' => 3, 'unit' => 'pcs'],
                ['sku' => 'CVT-VBL-2DP', 'name' => 'V-Belt Yamaha NMAX / Aerox (2DP)', 'buy' => 110000, 'sell' => 148000, 'stock' => 6, 'min' => 3, 'unit' => 'pcs'],
                ['sku' => 'CVT-RLR-SET', 'name' => 'Roller CVT Set (6 pcs) Standar', 'buy' => 42000, 'sell' => 65000, 'stock' => 10, 'min' => 4, 'unit' => 'set'],
                ['sku' => 'CVT-KPG-KZL', 'name' => 'Kampas Ganda Matic Standar', 'buy' => 115000, 'sell' => 160000, 'stock' => 4, 'min' => 2, 'unit' => 'set'],
            ],
            'Mesin & TB' => [
                ['sku' => 'MSN-BSI-CPR8', 'name' => 'Busi NGK CPR8EA-9 (Matic Injeksi)', 'buy' => 18000, 'sell' => 28000, 'stock' => 20, 'min' => 6, 'unit' => 'pcs'],
                ['sku' => 'MSN-BSI-IRD', 'name' => 'Busi NGK Iridium IX', 'buy' => 78000, 'sell' => 105000, 'stock' => 6, 'min' => 3, 'unit' => 'pcs'],
                ['sku' => 'MSN-FLT-K44', 'name' => 'Filter Udara Honda Beat / Vario', 'buy' => 38000, 'sell' => 55000, 'stock' => 10, 'min' => 4, 'unit' => 'pcs'],
                ['sku' => 'MSN-FLT-2DP', 'name' => 'Filter Udara Yamaha NMAX / Aerox', 'buy' => 42000, 'sell' => 60000, 'stock' => 8, 'min' => 3, 'unit' => 'pcs'],
            ],
            'Rem & Ban' => [
                ['sku' => 'REM-KMP-DPN', 'name' => 'Kampas Rem Depan Cakram (Matic)', 'buy' => 32000, 'sell' => 50000, 'stock' => 14, 'min' => 5, 'unit' => 'set'],
                ['sku' => 'REM-KMP-BLK', 'name' => 'Kampas Rem Belakang Tromol (Matic)', 'buy' => 35000, 'sell' => 55000, 'stock' => 12, 'min' => 5, 'unit' => 'set'],
                ['sku' => 'BAN-CML-TUB', 'name' => 'Cairan Anti Bocor Ban Tubeless 350ml', 'buy' => 18000, 'sell' => 30000, 'stock' => 10, 'min' => 4, 'unit' => 'botol'],
            ],
            'Kelistrikan' => [
                ['sku' => 'KLS-AKI-GTZ5S', 'name' => 'Aki Kering GS Astra GTZ5S (Beat/Vario/Mio)', 'buy' => 185000, 'sell' => 235000, 'stock' => 5, 'min' => 2, 'unit' => 'pcs'],
                ['sku' => 'KLS-AKI-GTZ7S', 'name' => 'Aki Kering GS Astra GTZ7S (NMAX/Vario 150)', 'buy' => 225000, 'sell' => 285000, 'stock' => 4, 'min' => 2, 'unit' => 'pcs'],
                ['sku' => 'KLS-LMP-LED', 'name' => 'Bohlam Lampu Utama LED H6 / M5', 'buy' => 28000, 'sell' => 45000, 'stock' => 12, 'min' => 4, 'unit' => 'pcs'],
                ['sku' => 'KLS-RLY-SET', 'name' => 'Relay Set Klakson / Lampu 12V + Kabel', 'buy' => 35000, 'sell' => 55000, 'stock' => 8, 'min' => 3, 'unit' => 'set'],
            ],
            'Variasi & Modif' => [
                ['sku' => 'VAR-HND-RCB', 'name' => 'Handgrip Racing Universal', 'buy' => 45000, 'sell' => 70000, 'stock' => 6, 'min' => 2, 'unit' => 'pasang'],
                ['sku' => 'VAR-D2L-MIN', 'name' => 'Lampu Tembak Mini D2 Laser 2 Warna', 'buy' => 65000, 'sell' => 95000, 'stock' => 5, 'min' => 2, 'unit' => 'pcs'],
            ],
        ];

        foreach ($catalog as $categoryName => $products) {
            $category = Category::firstOrCreate([
                'name' => $categoryName,
                'type' => CategoryType::PRODUCT,
            ]);

            foreach ($products as $item) {
                $existing = Product::withTrashed()->where('sku', $item['sku'])->first();

                if ($existing) {
                    continue;
                }

                $product = Product::create([
                    'category_id' => $category->id,
                    'sku' => $item['sku'],
                    'name' => $item['name'],
                    'buy_price' => $item['buy'],
                    'sell_price' => $item['sell'],
                    'stock' => $item['stock'],
                    'min_stock' => $item['min'],
                    'unit' => $item['unit'],
                    'is_active' => true,
                ]);

                if ($ownerId && $product->stock > 0) {
                    StockMovement::create([
                        'product_id' => $product->id,
                        'user_id' => $ownerId,
                        'type' => StockMovementType::IN,
                        'qty_change' => $product->stock,
                        'stock_before' => 0,
                        'stock_after' => $product->stock,
                        'reference_type' => 'initial_stock',
                        'reference_id' => $product->id,
                        'notes' => 'Stok awal katalog seeder',
                    ]);
                }
            }
        }
    }
}
