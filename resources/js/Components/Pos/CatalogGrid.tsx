import { Category, PosCartItem, Product, Service } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Package, Plus, Search, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';

interface CatalogGridProps {
    products: Product[];
    services: Service[];
    productCategories: Category[];
    serviceCategories: Category[];
    cartItems: PosCartItem[];
    onAddProduct: (product: Product) => void;
    onAddService: (service: Service) => void;
}

export default function CatalogGrid({
    products,
    services,
    productCategories,
    serviceCategories,
    cartItems,
    onAddProduct,
    onAddService,
}: CatalogGridProps) {
    const [activeTab, setActiveTab] = useState<'service' | 'product'>('service');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const [search, setSearch] = useState('');

    const categories =
        activeTab === 'product' ? productCategories : serviceCategories;

    const cartQtyMap = useMemo(() => {
        const map = new Map<string, number>();
        cartItems.forEach((item) => {
            map.set(item.key, item.qty);
        });
        return map;
    }, [cartItems]);

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return products.filter((p) => {
            if (
                selectedCategoryId &&
                String(p.category_id) !== selectedCategoryId
            ) {
                return false;
            }
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q)
            );
        });
    }, [products, selectedCategoryId, search]);

    const filteredServices = useMemo(() => {
        const q = search.trim().toLowerCase();
        return services.filter((s) => {
            if (
                selectedCategoryId &&
                String(s.category_id) !== selectedCategoryId
            ) {
                return false;
            }
            if (!q) return true;
            return s.name.toLowerCase().includes(q);
        });
    }, [services, selectedCategoryId, search]);

    const handleSwitchTab = (tab: 'service' | 'product') => {
        setActiveTab(tab);
        setSelectedCategoryId('');
    };

    return (
        <div className="flex h-full flex-col rounded-2xl border border-[#232834] bg-[#13161C] shadow-sm">
            {/* Tabs & Search Header */}
            <div className="space-y-3 border-b border-[#232834] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#232834] bg-[#0E1117] p-1 sm:w-80">
                        <button
                            type="button"
                            onClick={() => handleSwitchTab('service')}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                                activeTab === 'service'
                                    ? 'bg-[#E11D2E] text-white shadow-sm'
                                    : 'bg-[#1C212B] text-[#94A3B8] hover:text-white'
                            }`}
                        >
                            <Wrench className="h-3.5 w-3.5" />
                            Jasa Servis ({services.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSwitchTab('product')}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                                activeTab === 'product'
                                    ? 'bg-[#E11D2E] text-white shadow-sm'
                                    : 'bg-[#1C212B] text-[#94A3B8] hover:text-white'
                            }`}
                        >
                            <Package className="h-3.5 w-3.5" />
                            Sparepart ({products.length})
                        </button>
                    </div>

                    <div className="relative flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={
                                activeTab === 'product'
                                    ? 'Cari SKU atau nama part...'
                                    : 'Cari nama jasa servis...'
                            }
                            className="w-full rounded-xl border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                    </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                    <button
                        type="button"
                        onClick={() => setSelectedCategoryId('')}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            selectedCategoryId === ''
                                ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                        }`}
                    >
                        Semua
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() =>
                                setSelectedCategoryId(String(cat.id))
                            }
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                                selectedCategoryId === String(cat.id)
                                    ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                    : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                            }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {activeTab === 'service' ? (
                    filteredServices.length === 0 ? (
                        <div className="py-12 text-center text-sm text-[#94A3B8]">
                            Tidak ada jasa servis yang cocok.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredServices.map((service) => {
                                const inCartQty =
                                    cartQtyMap.get(`service-${service.id}`) ??
                                    0;

                                return (
                                    <button
                                        key={service.id}
                                        type="button"
                                        onClick={() => onAddService(service)}
                                        className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                                            inCartQty > 0
                                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                                : 'border-[#232834] bg-[#13161C] hover:border-[#2D3340] hover:bg-[#1C212B]'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="text-sm font-bold text-[#F8FAFC]">
                                                    {service.name}
                                                </span>
                                                {inCartQty > 0 && (
                                                    <span className="shrink-0 rounded-full bg-[#E11D2E] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                                                        {inCartQty}x
                                                    </span>
                                                )}
                                            </div>
                                            {service.is_flexible_price && (
                                                <span className="mt-1.5 inline-flex items-center gap-1.5 rounded border border-[#2A303E] bg-[#1C212B] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                    Harga Fleksibel
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-3 flex items-center justify-between border-t border-[#232834] pt-2.5">
                                            <span className="text-base font-extrabold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    service.default_price,
                                                )}
                                            </span>
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#232834] bg-[#1C212B] text-[#94A3B8] transition group-hover:border-[#E11D2E] group-hover:bg-[#E11D2E] group-hover:text-white">
                                                <Plus className="h-3.5 w-3.5" />
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )
                ) : filteredProducts.length === 0 ? (
                    <div className="py-12 text-center text-sm text-[#94A3B8]">
                        Tidak ada sparepart yang cocok.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredProducts.map((product) => {
                            const inCartQty =
                                cartQtyMap.get(`product-${product.id}`) ?? 0;
                            const isOutOfStock = product.stock <= 0;
                            const isMaxReached = inCartQty >= product.stock;

                            return (
                                <button
                                    key={product.id}
                                    type="button"
                                    disabled={isOutOfStock || isMaxReached}
                                    onClick={() => onAddProduct(product)}
                                    className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                                        isOutOfStock
                                            ? 'cursor-not-allowed border-[#232834] bg-[#0E1117] opacity-45'
                                            : isMaxReached
                                              ? 'cursor-not-allowed border-[#E11D2E] bg-[#1C212B]'
                                              : inCartQty > 0
                                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                                : 'border-[#232834] bg-[#13161C] hover:border-[#2D3340] hover:bg-[#1C212B] active:scale-[0.99]'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <span className="font-mono text-[11px] font-semibold text-[#94A3B8]">
                                                {product.sku}
                                            </span>
                                            {inCartQty > 0 && (
                                                <span className="shrink-0 rounded-full bg-[#E11D2E] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                                                    {inCartQty}x
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-1 text-sm font-bold text-[#F8FAFC]">
                                            {product.name}
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between border-t border-[#232834] pt-2.5">
                                        <div>
                                            <div className="text-base font-extrabold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    product.sell_price,
                                                )}
                                            </div>
                                            <div
                                                className={`text-[11px] font-semibold tabular-nums ${
                                                    isOutOfStock
                                                        ? 'text-red-400'
                                                        : product.stock <=
                                                            product.min_stock
                                                          ? 'text-amber-400'
                                                          : 'text-[#94A3B8]'
                                                }`}
                                            >
                                                {isOutOfStock
                                                    ? 'Stok Habis'
                                                    : `Stok: ${product.stock} ${product.unit}`}
                                            </div>
                                        </div>

                                        {!isOutOfStock && (
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#232834] bg-[#1C212B] text-[#94A3B8] transition group-hover:border-[#E11D2E] group-hover:bg-[#E11D2E] group-hover:text-white">
                                                <Plus className="h-3.5 w-3.5" />
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
