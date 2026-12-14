<?php

namespace Database\Seeders;

use App\Enums\CategoryType;
use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $productCategories = ['Oli & Cairan', 'Part CVT', 'Mesin & TB', 'Kelistrikan', 'Variasi & Modif', 'Rem & Ban'];
        foreach ($productCategories as $name) {
            Category::firstOrCreate(['name' => $name, 'type' => CategoryType::PRODUCT]);
        }

        $serviceCategories = ['Servis Rutin', 'CVT & Throttle Body', 'Kelistrikan', 'Modifikasi & Variasi'];
        foreach ($serviceCategories as $name) {
            Category::firstOrCreate(['name' => $name, 'type' => CategoryType::SERVICE]);
        }
    }
}
