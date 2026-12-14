import CartPanel from '@/Components/Pos/CartPanel';
import CatalogGrid from '@/Components/Pos/CatalogGrid';
import PaymentModal from '@/Components/Pos/PaymentModal';
import ReceiptModal from '@/Components/Pos/ReceiptModal';
import ThermalReceipt from '@/Components/Pos/ThermalReceipt';
import PosLayout from '@/Layouts/PosLayout';
import { PageProps } from '@/types';
import {
    Category,
    Mechanic,
    PaymentMethod,
    PosCartItem,
    Product,
    Service,
    ShopSetting,
    Transaction,
    TransactionType,
} from '@/types/models';
import { Head, router } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

const DEFAULT_SHOP_SETTING: ShopSetting = {
    shop_name: '911 Motoshop',
    address: null,
    phone: null,
    receipt_footer: null,
};

export default function PosIndex({
    auth,
    shopSetting,
    products,
    services,
    productCategories,
    serviceCategories,
    mechanics,
    lastTransaction,
}: PageProps<{
    products: Product[];
    services: Service[];
    productCategories: Category[];
    serviceCategories: Category[];
    mechanics: Mechanic[];
    lastTransaction?: Transaction | null;
}>) {
    const [cartItems, setCartItems] = useState<PosCartItem[]>([]);
    const [transactionType, setTransactionType] =
        useState<TransactionType>('service');
    const [mechanicId, setMechanicId] = useState('');
    const [vehiclePlate, setVehiclePlate] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [discount, setDiscount] = useState('0');

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
    const [cashReceived, setCashReceived] = useState('');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string | undefined>>(
        {},
    );

    const [receiptTransaction, setReceiptTransaction] =
        useState<Transaction | null>(lastTransaction ?? null);
    const [showReceiptModal, setShowReceiptModal] = useState(
        Boolean(lastTransaction),
    );

    useEffect(() => {
        if (lastTransaction) {
            setReceiptTransaction(lastTransaction);
            setShowReceiptModal(true);
        }
    }, [lastTransaction]);

    const handleAddProduct = (product: Product) => {
        if (product.stock <= 0) {
            toast.error(`Stok ${product.name} habis.`);
            return;
        }

        const key = `product-${product.id}`;
        setCartItems((prev) => {
            const existing = prev.find((item) => item.key === key);
            if (existing) {
                if (existing.qty >= product.stock) {
                    toast.warning(
                        `Maksimal stok tersedia (${product.stock} ${product.unit}) tercapai.`,
                    );
                    return prev;
                }
                return prev.map((item) =>
                    item.key === key ? { ...item, qty: item.qty + 1 } : item,
                );
            }

            return [
                ...prev,
                {
                    key,
                    item_type: 'product',
                    item_id: product.id,
                    name: product.name,
                    sku: product.sku,
                    unit: product.unit,
                    max_stock: product.stock,
                    qty: 1,
                    unit_price: Number(product.sell_price),
                },
            ];
        });
    };

    const handleAddService = (service: Service) => {
        const key = `service-${service.id}`;
        setCartItems((prev) => {
            const existing = prev.find((item) => item.key === key);
            if (existing) {
                return prev.map((item) =>
                    item.key === key ? { ...item, qty: item.qty + 1 } : item,
                );
            }

            return [
                ...prev,
                {
                    key,
                    item_type: 'service',
                    item_id: service.id,
                    name: service.name,
                    is_flexible_price: service.is_flexible_price,
                    qty: 1,
                    unit_price: Number(service.default_price),
                },
            ];
        });
    };

    const handleUpdateQty = (key: string, nextQty: number) => {
        if (nextQty <= 0) {
            setCartItems((prev) => prev.filter((item) => item.key !== key));
            return;
        }

        setCartItems((prev) =>
            prev.map((item) => {
                if (item.key !== key) return item;
                if (
                    item.max_stock !== undefined &&
                    nextQty > item.max_stock
                ) {
                    toast.warning(
                        `Stok tersedia hanya ${item.max_stock} ${item.unit ?? 'pcs'}.`,
                    );
                    return item;
                }
                return { ...item, qty: nextQty };
            }),
        );
    };

    const handleUpdatePrice = (key: string, nextPrice: number) => {
        setCartItems((prev) =>
            prev.map((item) =>
                item.key === key ? { ...item, unit_price: nextPrice } : item,
            ),
        );
    };

    const handleRemoveItem = (key: string) => {
        setCartItems((prev) => prev.filter((item) => item.key !== key));
    };

    const resetCart = () => {
        setCartItems([]);
        setMechanicId('');
        setVehiclePlate('');
        setVehicleModel('');
        setCustomerName('');
        setCustomerPhone('');
        setDiscount('0');
        setCashReceived('');
        setErrors({});
    };

    const subtotal = cartItems.reduce(
        (sum, item) => sum + item.qty * item.unit_price,
        0,
    );
    const discountNum = Math.min(
        subtotal,
        Math.max(0, Number(discount) || 0),
    );
    const totalAmount = Math.max(0, subtotal - discountNum);

    const handleOpenPayment = () => {
        if (cartItems.length === 0) return;
        setErrors({});
        setPaymentMethod('cash');
        setCashReceived(String(Math.round(totalAmount)));
        setShowPaymentModal(true);
    };

    const handleCheckoutSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(
            route('pos.store'),
            {
                transaction_type: transactionType,
                mechanic_id:
                    transactionType === 'service' && mechanicId
                        ? Number(mechanicId)
                        : null,
                customer_name: customerName.trim() || null,
                customer_phone: customerPhone.trim() || null,
                vehicle_plate:
                    transactionType === 'service' && vehiclePlate.trim()
                        ? vehiclePlate.trim().toUpperCase()
                        : null,
                vehicle_model:
                    transactionType === 'service' && vehicleModel.trim()
                        ? vehicleModel.trim()
                        : null,
                discount: discountNum,
                payment_method: paymentMethod,
                cash_received:
                    paymentMethod === 'cash' ? Number(cashReceived || 0) : null,
                items: cartItems.map((item) => ({
                    item_type: item.item_type,
                    item_id: item.item_id,
                    qty: item.qty,
                    custom_price:
                        item.item_type === 'service' && item.is_flexible_price
                            ? item.unit_price
                            : null,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPaymentModal(false);
                    resetCart();
                },
                onError: (serverErrors) => {
                    setErrors(serverErrors);
                    const firstError = Object.values(serverErrors)[0];
                    if (firstError) {
                        toast.error(firstError);
                    }
                },
                onFinish: () => {
                    setProcessing(false);
                },
            },
        );
    };

    const effectiveShop = shopSetting ?? DEFAULT_SHOP_SETTING;

    return (
        <PosLayout>
            <Head title="Kasir Direct POS — 911 Motoshop" />

            {/* Split-Screen POS Workspace (hidden when printing 58mm receipt) */}
            <div className="no-print mx-auto grid h-[calc(100vh-3.75rem)] max-w-[1600px] grid-cols-1 gap-4 p-3 lg:grid-cols-12 lg:p-4">
                <div className="min-h-0 lg:col-span-7 xl:col-span-8">
                    <CatalogGrid
                        products={products}
                        services={services}
                        productCategories={productCategories}
                        serviceCategories={serviceCategories}
                        cartItems={cartItems}
                        onAddProduct={handleAddProduct}
                        onAddService={handleAddService}
                    />
                </div>

                <div className="min-h-0 lg:col-span-5 xl:col-span-4">
                    <CartPanel
                        items={cartItems}
                        transactionType={transactionType}
                        onTransactionTypeChange={setTransactionType}
                        mechanicId={mechanicId}
                        onMechanicIdChange={setMechanicId}
                        vehiclePlate={vehiclePlate}
                        onVehiclePlateChange={setVehiclePlate}
                        vehicleModel={vehicleModel}
                        onVehicleModelChange={setVehicleModel}
                        customerName={customerName}
                        onCustomerNameChange={setCustomerName}
                        customerPhone={customerPhone}
                        onCustomerPhoneChange={setCustomerPhone}
                        mechanics={mechanics}
                        discount={discount}
                        onDiscountChange={setDiscount}
                        onUpdateQty={handleUpdateQty}
                        onUpdatePrice={handleUpdatePrice}
                        onRemoveItem={handleRemoveItem}
                        onClearCart={resetCart}
                        onOpenPayment={handleOpenPayment}
                    />
                </div>
            </div>

            <PaymentModal
                show={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                totalAmount={totalAmount}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                cashReceived={cashReceived}
                onCashReceivedChange={setCashReceived}
                processing={processing}
                errors={errors}
                onSubmit={handleCheckoutSubmit}
            />

            <ReceiptModal
                show={showReceiptModal}
                onClose={() => setShowReceiptModal(false)}
                transaction={receiptTransaction}
                shopSetting={effectiveShop}
                cashierName={auth.user.name}
            />

            {/* Root Printable 58mm Area (used by window.print() & receipt-print.css) */}
            {receiptTransaction && (
                <div className="hidden print:block">
                    <ThermalReceipt
                        id="thermal-receipt-area"
                        transaction={receiptTransaction}
                        shopSetting={effectiveShop}
                        cashierName={
                            receiptTransaction.user?.name ?? auth.user.name
                        }
                    />
                </div>
            )}
        </PosLayout>
    );
}
