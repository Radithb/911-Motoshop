<?php

namespace Database\Seeders;

use App\Enums\CategoryType;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            'Servis Rutin' => [
                ['name' => 'Jasa Ganti Oli Mesin', 'price' => 10000, 'flexible' => false],
                ['name' => 'Jasa Ganti Oli Gardan', 'price' => 5000, 'flexible' => false],
                ['name' => 'Servis Ringan / Tune Up Injeksi', 'price' => 50000, 'flexible' => false],
                ['name' => 'Ganti Kampas Rem Depan (Cakram)', 'price' => 15000, 'flexible' => false],
                ['name' => 'Ganti Kampas Rem Belakang (Tromol)', 'price' => 20000, 'flexible' => false],
                ['name' => 'Kuras & Ganti Minyak Rem', 'price' => 30000, 'flexible' => false],
                ['name' => 'Kuras & Ganti Air Radiator (Coolant)', 'price' => 30000, 'flexible' => false],
                ['name' => 'Ganti Busi / Filter Udara', 'price' => 10000, 'flexible' => false],
                ['name' => 'Stel & Pelumasan Rantai', 'price' => 10000, 'flexible' => false],
                ['name' => 'Ganti Gir Set & Rantai', 'price' => 40000, 'flexible' => false],
                ['name' => 'Bongkar Pasang Ban Tubeless / Ban Dalam', 'price' => 20000, 'flexible' => false],
                ['name' => 'Ganti Komstir / Laher Roda', 'price' => 60000, 'flexible' => true],
                ['name' => 'Servis Besar / Turun Mesin Setengah', 'price' => 200000, 'flexible' => true],
            ],
            'CVT & Throttle Body' => [
                ['name' => 'Servis CVT Lengkap + Grease', 'price' => 50000, 'flexible' => false],
                ['name' => 'Pembersihan Throttle Body (TB) + Reset', 'price' => 60000, 'flexible' => false],
                ['name' => 'Paket Servis CVT + Throttle Body', 'price' => 95000, 'flexible' => false],
                ['name' => 'Ganti V-Belt & Roller', 'price' => 40000, 'flexible' => false],
                ['name' => 'Ganti Kampas Ganda / Mangkok Ganda', 'price' => 40000, 'flexible' => false],
                ['name' => 'Ganti Per CVT / Per Sentri', 'price' => 35000, 'flexible' => false],
                ['name' => 'Ganti Seal Kruk As / Seal Pulley CVT', 'price' => 60000, 'flexible' => false],
                ['name' => 'Infus Injector & Cek Fuel Pump', 'price' => 60000, 'flexible' => false],
            ],
            'Kelistrikan' => [
                ['name' => 'Ganti Bohlam Lampu Utama / Sein / Rem', 'price' => 10000, 'flexible' => false],
                ['name' => 'Ganti Aki & Cek Pengisian Kiprok/Spul', 'price' => 20000, 'flexible' => false],
                ['name' => 'Cek & Perbaikan Jalur Kelistrikan', 'price' => 50000, 'flexible' => true],
                ['name' => 'Pasang Relay Set Klakson / Lampu', 'price' => 45000, 'flexible' => true],
                ['name' => 'Pasang Saklar Vixion / Saklar On-Off', 'price' => 50000, 'flexible' => true],
                ['name' => 'Pasang Voltmeter / Charger USB', 'price' => 35000, 'flexible' => true],
                ['name' => 'Pasang Alarm / Modul Keyless', 'price' => 150000, 'flexible' => true],
                ['name' => 'Urut / Ganti Kabel Body', 'price' => 200000, 'flexible' => true],
            ],
            'Modifikasi & Variasi' => [
                ['name' => 'Retrofit / Pasang Bi-LED + Shroud', 'price' => 250000, 'flexible' => true],
                ['name' => 'Pasang Lampu Alis DRL / Devil Eye', 'price' => 100000, 'flexible' => true],
                ['name' => 'Pasang Lampu Tembak / D2 Laser', 'price' => 50000, 'flexible' => true],
                ['name' => 'Pasang Shockbreaker Belakang Aftermarket', 'price' => 35000, 'flexible' => false],
                ['name' => 'Servis / Rebound Shockbreaker Depan', 'price' => 80000, 'flexible' => true],
                ['name' => 'Pasang Master Rem / Kaliper Racing', 'price' => 75000, 'flexible' => true],
                ['name' => 'Pasang Stang / Raiser / Segitiga', 'price' => 75000, 'flexible' => true],
                ['name' => 'Pasang Spion / Handgrip / Jalu Stang', 'price' => 15000, 'flexible' => false],
                ['name' => 'Pasang Knalpot Racing / Full System', 'price' => 35000, 'flexible' => false],
                ['name' => 'Pasang Body Part / Carbon / Undertail', 'price' => 45000, 'flexible' => true],
            ],
        ];

        foreach ($catalog as $categoryName => $services) {
            $category = Category::firstOrCreate([
                'name' => $categoryName,
                'type' => CategoryType::SERVICE,
            ]);

            foreach ($services as $item) {
                Service::updateOrCreate(
                    [
                        'category_id' => $category->id,
                        'name' => $item['name'],
                    ],
                    [
                        'default_price' => $item['price'],
                        'is_flexible_price' => $item['flexible'],
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
