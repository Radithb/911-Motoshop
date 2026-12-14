import { ShopSetting, Transaction } from '@/types/models';
import { formatRupiah } from './currency';

export function normalizeIndonesianPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0')) {
        return `62${digits.slice(1)}`;
    }
    if (digits.startsWith('8')) {
        return `62${digits}`;
    }
    return digits;
}

export function buildWhatsAppReceiptUrl(
    transaction: Transaction,
    shop: ShopSetting,
    cashierName: string
): string {
    const phone = transaction.customer_phone
        ? normalizeIndonesianPhone(transaction.customer_phone)
        : '';

    const itemsText = (transaction.items ?? [])
        .map(
            (item, idx) =>
                `${idx + 1}. ${item.item_name_snapshot}\n   ${item.qty} x ${formatRupiah(
                    item.sell_price_snapshot
                )} = ${formatRupiah(item.subtotal)}`
        )
        .join('\n');

    const vehicleLine =
        transaction.vehicle_model || transaction.vehicle_plate
            ? `Motor   : ${transaction.vehicle_model ?? '-'} (${transaction.vehicle_plate ?? '-'})
`
            : '';

    const mechanicLine = transaction.mechanic
        ? `Mekanik : ${transaction.mechanic.name}
`
        : '';

    const paymentLabel = transaction.payment_method.toUpperCase();

    const message = [
        `*${shop.shop_name.toUpperCase()}*`,
        shop.address ? shop.address : '',
        shop.phone ? `Telp/WA: ${shop.phone}` : '',
        '================================',
        `No Nota : ${transaction.invoice_no}`,
        `Tanggal : ${new Date(transaction.created_at).toLocaleString('id-ID')}`,
        `Kasir   : ${cashierName}`,
        `${vehicleLine}${mechanicLine}--------------------------------`,
        itemsText,
        '--------------------------------',
        `Subtotal : ${formatRupiah(transaction.subtotal)}`,
        `Diskon   : ${formatRupiah(transaction.discount)}`,
        `*TOTAL   : ${formatRupiah(transaction.total_amount)}*`,
        `Bayar    : ${paymentLabel} (LUNAS)`,
        '================================',
        shop.receipt_footer ?? 'Terima kasih telah mempercayakan motor Anda di 911 Motoshop!',
    ]
        .filter(Boolean)
        .join('\n');

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
