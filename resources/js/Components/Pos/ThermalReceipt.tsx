import { ShopSetting, Transaction } from '@/types/models';
import { formatRupiah } from '@/utils/currency';

interface ThermalReceiptProps {
    id?: string;
    transaction: Transaction;
    shopSetting: ShopSetting;
    cashierName: string;
}

export default function ThermalReceipt({
    id,
    transaction,
    shopSetting,
    cashierName,
}: ThermalReceiptProps) {
    const paymentLabel =
        transaction.payment_method === 'cash'
            ? 'TUNAI'
            : transaction.payment_method.toUpperCase();

    return (
        <div
            id={id}
            className="w-[58mm] bg-white p-2 font-mono text-[11px] leading-snug text-black"
        >
            {/* Header Bengkel */}
            <div className="text-center">
                <div className="text-xs font-bold uppercase">
                    {shopSetting.shop_name || '911 MOTOSHOP'}
                </div>
                {shopSetting.address && (
                    <div className="mt-0.5 text-[10px]">
                        {shopSetting.address}
                    </div>
                )}
                {shopSetting.phone && (
                    <div className="text-[10px]">
                        Telp/WA: {shopSetting.phone}
                    </div>
                )}
            </div>

            <div className="my-1.5 border-t border-dashed border-black" />

            {/* Meta Transaksi */}
            <div className="space-y-0.5 text-[10px]">
                <div>No    : {transaction.invoice_no}</div>
                <div>
                    Tgl   :{' '}
                    {new Date(transaction.created_at).toLocaleString('id-ID')}
                </div>
                <div>Kasir : {cashierName}</div>
                {transaction.customer_name && (
                    <div>Plg   : {transaction.customer_name}</div>
                )}
                {(transaction.vehicle_model || transaction.vehicle_plate) && (
                    <div>
                        Motor : {transaction.vehicle_model ?? '-'} (
                        {transaction.vehicle_plate ?? '-'})
                    </div>
                )}
                {transaction.mechanic && (
                    <div>Mekanik: {transaction.mechanic.name}</div>
                )}
            </div>

            <div className="my-1.5 border-t border-dashed border-black" />

            {/* Items */}
            <div className="space-y-1.5 text-[10px]">
                {(transaction.items ?? []).map((item) => (
                    <div key={item.id}>
                        <div className="font-semibold">
                            {item.item_name_snapshot}
                        </div>
                        <div className="flex justify-between">
                            <span>
                                {item.qty} x{' '}
                                {formatRupiah(item.sell_price_snapshot)}
                            </span>
                            <span>{formatRupiah(item.subtotal)}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="my-1.5 border-t border-dashed border-black" />

            {/* Ringkasan Pembayaran */}
            <div className="space-y-0.5 text-[10px]">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatRupiah(transaction.subtotal)}</span>
                </div>
                {Number(transaction.discount) > 0 && (
                    <div className="flex justify-between">
                        <span>Diskon</span>
                        <span>-{formatRupiah(transaction.discount)}</span>
                    </div>
                )}
                <div className="flex justify-between text-xs font-bold">
                    <span>TOTAL</span>
                    <span>{formatRupiah(transaction.total_amount)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Bayar ({paymentLabel})</span>
                    <span>
                        {transaction.payment_method === 'cash' &&
                        transaction.cash_received !== null
                            ? formatRupiah(transaction.cash_received)
                            : formatRupiah(transaction.total_amount)}
                    </span>
                </div>
                {transaction.payment_method === 'cash' &&
                    transaction.cash_change !== null && (
                        <div className="flex justify-between">
                            <span>Kembali</span>
                            <span>{formatRupiah(transaction.cash_change)}</span>
                        </div>
                    )}
            </div>

            <div className="my-1.5 border-t border-dashed border-black" />

            {/* Footer */}
            <div className="text-center text-[10px]">
                {shopSetting.receipt_footer ||
                    'Terima kasih telah mempercayakan motor Anda di 911 Motoshop!'}
            </div>
        </div>
    );
}
