import { Mechanic, PosCartItem, TransactionType } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import CustomerMotorForm from './CustomerMotorForm';

interface CartPanelProps {
    items: PosCartItem[];
    transactionType: TransactionType;
    onTransactionTypeChange: (type: TransactionType) => void;
    mechanicId: string;
    onMechanicIdChange: (id: string) => void;
    vehiclePlate: string;
    onVehiclePlateChange: (val: string) => void;
    vehicleModel: string;
    onVehicleModelChange: (val: string) => void;
    customerName: string;
    onCustomerNameChange: (val: string) => void;
    customerPhone: string;
    onCustomerPhoneChange: (val: string) => void;
    mechanics: Mechanic[];
    discount: string;
    onDiscountChange: (val: string) => void;
    onUpdateQty: (key: string, nextQty: number) => void;
    onUpdatePrice: (key: string, nextPrice: number) => void;
    onRemoveItem: (key: string) => void;
    onClearCart: () => void;
    onOpenPayment: () => void;
}

export default function CartPanel({
    items,
    transactionType,
    onTransactionTypeChange,
    mechanicId,
    onMechanicIdChange,
    vehiclePlate,
    onVehiclePlateChange,
    vehicleModel,
    onVehicleModelChange,
    customerName,
    onCustomerNameChange,
    customerPhone,
    onCustomerPhoneChange,
    mechanics,
    discount,
    onDiscountChange,
    onUpdateQty,
    onUpdatePrice,
    onRemoveItem,
    onClearCart,
    onOpenPayment,
}: CartPanelProps) {
    const subtotal = items.reduce(
        (sum, item) => sum + item.qty * item.unit_price,
        0,
    );
    const discountNum = Math.min(
        subtotal,
        Math.max(0, Number(discount) || 0),
    );
    const totalAmount = Math.max(0, subtotal - discountNum);

    return (
        <div className="flex h-full flex-col rounded-2xl border border-[#232834] bg-[#13161C] shadow-sm">
            {/* Customer & Motor Header Form */}
            <CustomerMotorForm
                transactionType={transactionType}
                onTransactionTypeChange={onTransactionTypeChange}
                mechanicId={mechanicId}
                onMechanicIdChange={onMechanicIdChange}
                vehiclePlate={vehiclePlate}
                onVehiclePlateChange={onVehiclePlateChange}
                vehicleModel={vehicleModel}
                onVehicleModelChange={onVehicleModelChange}
                customerName={customerName}
                onCustomerNameChange={onCustomerNameChange}
                customerPhone={customerPhone}
                onCustomerPhoneChange={onCustomerPhoneChange}
                mechanics={mechanics}
            />

            {/* Cart Header */}
            <div className="flex items-center justify-between border-b border-[#232834] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    <ShoppingCart className="h-4 w-4 text-[#E11D2E]" />
                    Keranjang ({items.length} item)
                </div>
                {items.length > 0 && (
                    <button
                        type="button"
                        onClick={onClearCart}
                        className="text-xs font-semibold text-red-400 hover:text-red-300"
                    >
                        Kosongkan
                    </button>
                )}
            </div>

            {/* Scrollable Cart Items */}
            <div className="flex-1 divide-y divide-[#232834] overflow-y-auto px-4">
                {items.length === 0 ? (
                    <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-[#94A3B8]">
                        <ShoppingCart className="mb-2 h-8 w-8 text-slate-600" />
                        Pilih jasa atau sparepart di panel kiri untuk memulai transaksi.
                    </div>
                ) : (
                    items.map((item) => (
                        <div key={item.key} className="space-y-2 py-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className="rounded border border-[#2A303E] bg-[#1C212B] px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                                            {item.item_type === 'service'
                                                ? 'Jasa'
                                                : 'Part'}
                                        </span>
                                        <span className="truncate text-sm font-semibold text-[#F8FAFC]">
                                            {item.name}
                                        </span>
                                    </div>
                                    {item.sku && (
                                        <div className="font-mono text-[11px] text-[#94A3B8]">
                                            {item.sku}
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onRemoveItem(item.key)}
                                    className="rounded p-1 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400"
                                    title="Hapus item"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                {/* Price display or flexible price input */}
                                {item.item_type === 'service' &&
                                item.is_flexible_price ? (
                                    <div className="flex items-center gap-1">
                                        <span className="text-[11px] font-semibold text-[#94A3B8]">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="500"
                                            value={item.unit_price}
                                            onChange={(e) =>
                                                onUpdatePrice(
                                                    item.key,
                                                    Math.max(
                                                        0,
                                                        Number(
                                                            e.target.value,
                                                        ) || 0,
                                                    ),
                                                )
                                            }
                                            className="w-24 rounded-md border-[#2D3340] bg-[#1C212B] px-2 py-1 text-xs font-semibold tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                            title="Harga fleksibel (dapat diubah)"
                                        />
                                    </div>
                                ) : (
                                    <span className="text-xs tabular-nums text-[#94A3B8]">
                                        @ {formatRupiah(item.unit_price)}
                                    </span>
                                )}

                                {/* Qty Controls + Line Subtotal */}
                                <div className="flex items-center gap-2">
                                    <div className="inline-flex items-center rounded-lg border border-[#232834] bg-[#1C212B]">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onUpdateQty(
                                                    item.key,
                                                    item.qty - 1,
                                                )
                                            }
                                            className="p-1.5 text-[#94A3B8] hover:text-white"
                                        >
                                            <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="min-w-[26px] text-center text-xs font-bold tabular-nums text-[#F8FAFC]">
                                            {item.qty}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={
                                                item.max_stock !== undefined &&
                                                item.qty >= item.max_stock
                                            }
                                            onClick={() =>
                                                onUpdateQty(
                                                    item.key,
                                                    item.qty + 1,
                                                )
                                            }
                                            className="p-1.5 text-[#94A3B8] hover:text-white disabled:opacity-30"
                                        >
                                            <Plus className="h-3 w-3" />
                                        </button>
                                    </div>

                                    <span className="min-w-[84px] text-right text-xs font-bold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(
                                            item.qty * item.unit_price,
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Totals & Checkout CTA */}
            <div className="space-y-3 border-t border-[#232834] bg-[#0E1117] p-4 rounded-b-2xl">
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums text-[#F8FAFC]">
                        {formatRupiah(subtotal)}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs text-[#94A3B8]">
                    <span>Diskon Nominal (Rp)</span>
                    <input
                        type="number"
                        min="0"
                        max={subtotal}
                        value={discount}
                        onChange={(e) => onDiscountChange(e.target.value)}
                        placeholder="0"
                        className="w-32 rounded-lg border-[#232834] bg-[#1C212B] px-2.5 py-1 text-right text-xs font-semibold tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                    />
                </div>

                <div className="flex items-center justify-between border-t border-[#232834] pt-2.5">
                    <span className="font-display text-base font-bold italic uppercase tracking-wider text-slate-200">
                        TOTAL BAYAR
                    </span>
                    <span className="font-display text-3xl font-extrabold tabular-nums text-white">
                        {formatRupiah(totalAmount)}
                    </span>
                </div>

                <button
                    type="button"
                    disabled={items.length === 0}
                    onClick={onOpenPayment}
                    className="w-full rounded-xl bg-[#E11D2E] py-3.5 text-sm font-extrabold uppercase tracking-wider text-white transition hover:bg-[#C81928] disabled:cursor-not-allowed disabled:bg-[#1C212B] disabled:text-slate-500"
                >
                    Proses Pembayaran ({formatRupiah(totalAmount)})
                </button>
            </div>
        </div>
    );
}
