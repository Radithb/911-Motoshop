<?php

namespace App\Http\Middleware;

use App\Enums\ShiftStatus;
use App\Models\CashierShift;
use App\Models\ShopSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => is_string($user->role) ? $user->role : $user->role->value,
                    'is_active' => (bool) $user->is_active,
                    'has_pin' => $user->pin_code !== null,
                ] : null,
            ],
            'shopSetting' => function () {
                try {
                    if (! Schema::hasTable('shop_settings')) {
                        return null;
                    }

                    return ShopSetting::query()->first();
                } catch (\Throwable) {
                    return null;
                }
            },
            'activeShift' => function () use ($user) {
                if (! $user) {
                    return null;
                }

                try {
                    if (! Schema::hasTable('cashier_shifts')) {
                        return null;
                    }

                    return CashierShift::query()
                        ->with('user:id,name')
                        ->where('status', ShiftStatus::OPEN->value)
                        ->latest('opened_at')
                        ->first();
                } catch (\Throwable) {
                    return null;
                }
            },
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
        ];
    }
}
