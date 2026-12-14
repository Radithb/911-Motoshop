<?php

namespace Database\Seeders;

use App\Models\ShopSetting;
use Illuminate\Database\Seeder;

class ShopSettingSeeder extends Seeder
{
    public function run(): void
    {
        ShopSetting::firstOrCreate(
            ['shop_name' => '911 Motoshop'],
            [
                'address' => 'Jl. Raya Bengkel No. 911',
                'phone' => '0812-0000-0911',
                'receipt_footer' => 'Terima kasih telah mempercayakan motor Anda di 911 Motoshop!',
            ]
        );
    }
}
