<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Mechanic;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'owner@911motoshop.test'],
            [
                'name' => 'Owner 911 Motoshop',
                'password' => Hash::make('password'),
                'role' => UserRole::OWNER,
                'pin_code' => Hash::make('123456'),
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'kasir@911motoshop.test'],
            [
                'name' => 'Kasir 911 Motoshop',
                'password' => Hash::make('password'),
                'role' => UserRole::CASHIER,
                'pin_code' => null,
                'is_active' => true,
            ]
        );

        Mechanic::firstOrCreate(
            ['name' => 'Mekanik Utama'],
            ['phone' => '0812-1111-2222', 'is_active' => true]
        );
    }
}
