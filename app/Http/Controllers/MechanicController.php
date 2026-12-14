<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMechanicRequest;
use App\Http\Requests\UpdateMechanicRequest;
use App\Models\Mechanic;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MechanicController extends Controller
{
    /**
     * CRUD master data mekanik 911 Motoshop.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $mechanics = Mechanic::query()
            ->withCount('transactions')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Mechanics/Index', [
            'mechanics' => $mechanics,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(StoreMechanicRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active', true);

        Mechanic::create($data);

        return back()->with('success', 'Mekanik berhasil ditambahkan.');
    }

    public function update(UpdateMechanicRequest $request, Mechanic $mechanic): RedirectResponse
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active', true);

        $mechanic->update($data);

        return back()->with('success', 'Data mekanik berhasil diperbarui.');
    }

    public function destroy(Mechanic $mechanic): RedirectResponse
    {
        if ($mechanic->transactions()->exists()) {
            return back()->with('error', 'Mekanik tidak dapat dihapus karena sudah memiliki riwayat transaksi. Nonaktifkan status mekanik sebagai gantinya.');
        }

        $mechanic->delete();

        return back()->with('success', 'Mekanik berhasil dihapus.');
    }
}
