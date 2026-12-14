<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateShopSettingRequest;
use App\Models\ShopSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ShopSettingController extends Controller
{
    /**
     * Pengaturan profil 911 Motoshop (nama, alamat, WA, footer struk).
     */
    public function index(): Response
    {
        $setting = ShopSetting::query()->first() ?? [
            'shop_name' => '911 Motoshop',
            'address' => '',
            'phone' => '',
            'receipt_footer' => 'Terima kasih telah mempercayakan motor Anda di 911 Motoshop!',
        ];

        return Inertia::render('Settings/Index', [
            'setting' => $setting,
        ]);
    }

    public function update(UpdateShopSettingRequest $request): RedirectResponse
    {
        $setting = ShopSetting::query()->first();

        if ($setting) {
            $setting->update($request->validated());
        } else {
            ShopSetting::create($request->validated());
        }

        return back()->with('success', 'Pengaturan 911 Motoshop berhasil disimpan.');
    }
}
