<?php

namespace App\Http\Controllers;

use App\Enums\CategoryType;
use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateServiceRequest;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    /**
     * CRUD master jasa servis rutin, CVT/TB, kelistrikan, dan modif/variasi.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $categoryId = $request->input('category_id', '');

        $services = Service::query()
            ->with('category:id,name,type')
            ->when($search !== '', function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->when($categoryId !== '' && $categoryId !== null, function ($query) use ($categoryId) {
                $query->where('category_id', $categoryId);
            })
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        $categories = Category::query()
            ->where('type', CategoryType::SERVICE->value)
            ->withCount('services')
            ->orderBy('name')
            ->get();

        return Inertia::render('Services/Index', [
            'services' => $services,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId !== null ? (string) $categoryId : '',
            ],
        ]);
    }

    public function store(StoreServiceRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_flexible_price'] = $request->boolean('is_flexible_price');
        $data['is_active'] = $request->boolean('is_active', true);

        Service::create($data);

        return back()->with('success', 'Jasa servis berhasil ditambahkan.');
    }

    public function update(UpdateServiceRequest $request, Service $service): RedirectResponse
    {
        $data = $request->validated();
        $data['is_flexible_price'] = $request->boolean('is_flexible_price');
        $data['is_active'] = $request->boolean('is_active', true);

        $service->update($data);

        return back()->with('success', 'Data jasa servis berhasil diperbarui.');
    }

    public function destroy(Service $service): RedirectResponse
    {
        $service->delete();

        return back()->with('success', 'Jasa servis berhasil dihapus.');
    }
}
