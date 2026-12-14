<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Manajemen akun Owner dan Kasir.
     */
    public function index(Request $request): Response
    {
        $users = User::query()
            ->select(['id', 'name', 'email', 'role', 'pin_code', 'is_active', 'created_at'])
            ->orderByRaw("CASE WHEN role = 'owner' THEN 0 ELSE 1 END")
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => is_string($user->role) ? $user->role : $user->role->value,
                'is_active' => (bool) $user->is_active,
                'has_pin' => $user->pin_code !== null,
                'created_at' => $user->created_at?->toISOString() ?? '',
            ]);

        return Inertia::render('Users/Index', [
            'users' => $users,
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $isOwner = $data['role'] === UserRole::OWNER->value;

        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'pin_code' => $isOwner && ! empty($data['pin_code'])
                ? Hash::make($data['pin_code'])
                : null,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'Akun pengguna berhasil ditambahkan.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();
        $currentUser = $request->user();
        $isSelf = $currentUser && $currentUser->id === $user->id;
        $isOwner = $data['role'] === UserRole::OWNER->value;
        $isActive = $request->boolean('is_active', true);

        if ($isSelf && ! $isOwner) {
            return back()->with('error', 'Anda tidak dapat menurunkan role akun Anda sendiri.');
        }

        if ($isSelf && ! $isActive) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun yang sedang digunakan.');
        }

        $payload = [
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
            'is_active' => $isActive,
        ];

        if (! empty($data['password'])) {
            $payload['password'] = Hash::make($data['password']);
        }

        if (! $isOwner) {
            $payload['pin_code'] = null;
        } elseif (! empty($data['pin_code'])) {
            $payload['pin_code'] = Hash::make($data['pin_code']);
        }

        $user->update($payload);

        return back()->with('success', 'Data pengguna berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return back()->with('error', 'Anda tidak dapat menghapus akun yang sedang login.');
        }

        if ($user->cashierShifts()->exists() || $user->transactions()->exists()) {
            return back()->with('error', 'Pengguna tidak dapat dihapus karena memiliki riwayat shift atau transaksi. Nonaktifkan akun sebagai gantinya.');
        }

        $user->delete();

        return back()->with('success', 'Akun pengguna berhasil dihapus.');
    }
}
