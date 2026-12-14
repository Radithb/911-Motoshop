export type UserRole = 'owner' | 'cashier';
export type CategoryType = 'product' | 'service';
export type PaymentMethod = 'cash' | 'qris' | 'transfer';
export type ShiftStatus = 'open' | 'closed';
export type TransactionStatus = 'paid' | 'void';
export type TransactionType = 'service' | 'part_only';
export type StockMovementType = 'in' | 'out' | 'adjustment' | 'void_return';

export interface ShopSetting {
    id?: number;
    shop_name: string;
    address: string | null;
    phone: string | null;
    receipt_footer: string | null;
}

export interface Mechanic {
    id: number;
    name: string;
    phone: string | null;
    is_active: boolean;
    transactions_count?: number;
    created_at?: string;
}

export interface Category {
    id: number;
    name: string;
    type: CategoryType;
    products_count?: number;
    services_count?: number;
}

export interface Product {
    id: number;
    category_id: number;
    category?: Category;
    sku: string;
    name: string;
    buy_price?: number | string; // Hanya dikirim untuk role owner
    sell_price: number | string;
    stock: number;
    min_stock: number;
    unit: string;
    is_active: boolean;
}

export interface Service {
    id: number;
    category_id: number;
    category?: Category;
    name: string;
    default_price: number | string;
    is_flexible_price: boolean;
    is_active: boolean;
}

export interface Supplier {
    id: number;
    name: string;
    phone: string | null;
    address: string | null;
    stock_purchases_count?: number;
    created_at?: string;
}

export interface UserAccount {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    has_pin: boolean;
    created_at: string;
}

export interface CashierShift {
    id: number;
    user_id: number;
    opened_at: string;
    closed_at: string | null;
    opening_cash: number | string;
    expected_cash: number | string;
    actual_cash: number | string | null;
    discrepancy: number | string | null;
    status: ShiftStatus;
    notes: string | null;
}

export interface TransactionItem {
    id: number;
    transaction_id: number;
    item_type: 'product' | 'service';
    item_id: number;
    item_name_snapshot: string;
    qty: number;
    buy_price_snapshot?: number | string; // Hanya untuk role owner
    sell_price_snapshot: number | string;
    subtotal: number | string;
}

export interface Transaction {
    id: number;
    invoice_no: string;
    cashier_shift_id: number;
    user_id: number;
    mechanic_id: number | null;
    mechanic?: Mechanic | null;
    transaction_type: TransactionType;
    customer_name: string | null;
    customer_phone: string | null;
    vehicle_plate: string | null;
    vehicle_model: string | null;
    subtotal: number | string;
    discount: number | string;
    total_amount: number | string;
    payment_method: PaymentMethod;
    cash_received: number | string | null;
    cash_change: number | string | null;
    status: TransactionStatus;
    void_reason: string | null;
    user?: { id: number; name: string } | null;
    items?: TransactionItem[];
    created_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface StockPurchaseItem {
    id: number;
    stock_purchase_id: number;
    product_id: number;
    product?: Pick<Product, 'id' | 'sku' | 'name' | 'unit'> | null;
    qty: number;
    unit_cost: number | string;
    subtotal: number | string;
}

export interface StockPurchase {
    id: number;
    supplier_id: number;
    supplier?: Pick<Supplier, 'id' | 'name' | 'phone' | 'address'> | null;
    user_id: number;
    user?: { id: number; name: string } | null;
    reference_no: string | null;
    purchase_date: string;
    total_cost: number | string;
    notes: string | null;
    items_count?: number;
    items?: StockPurchaseItem[];
    created_at: string;
}

export interface StockMovement {
    id: number;
    product_id: number;
    product?: Pick<Product, 'id' | 'sku' | 'name' | 'unit'> | null;
    user_id: number;
    user?: { id: number; name: string } | null;
    type: StockMovementType;
    qty_change: number;
    stock_before: number;
    stock_after: number;
    reference_type: string | null;
    reference_id: number | null;
    notes: string | null;
    created_at: string;
}

export interface ShiftSummary {
    cash_total: number;
    qris_total: number;
    transfer_total: number;
    paid_count: number;
    void_count: number;
    total_sales: number;
    expected_cash: number;
}

export interface CashierShiftWithStats extends CashierShift {
    user?: { id: number; name: string } | null;
    paid_count?: number;
    cash_total?: number | string | null;
    qris_total?: number | string | null;
    transfer_total?: number | string | null;
}

export interface PosCartItem {
    key: string;
    item_type: 'product' | 'service';
    item_id: number;
    name: string;
    sku?: string;
    unit?: string;
    max_stock?: number;
    is_flexible_price?: boolean;
    qty: number;
    unit_price: number;
}

export interface TransactionRecord extends Transaction {
    items_count?: number;
    voided_by?: { id: number; name: string } | null;
    voided_at?: string | null;
    hpp?: number;
    total_hpp?: number;
    estimated_profit?: number;
}

export interface DashboardKpi {
    total_revenue: number;
    total_hpp: number;
    gross_profit: number;
    profit_margin_pct: number;
    total_transactions: number;
    service_transactions: number;
    part_only_transactions: number;
    void_transactions: number;
}

export interface PaymentBreakdownItem {
    method: PaymentMethod;
    label: string;
    total: number;
    count: number;
    percentage: number;
}

export interface DailyTrendPoint {
    date: string;
    label: string;
    revenue: number;
    profit: number;
    transactions: number;
}

export interface TopSellingItem {
    item_id: number;
    name: string;
    total_qty: number;
    total_revenue: number;
    total_profit?: number;
}

export interface LowStockProduct {
    id: number;
    category_id: number;
    category?: { id: number; name: string } | null;
    sku: string;
    name: string;
    stock: number;
    min_stock: number;
    unit: string;
}

export interface VoidTransactionSummary {
    id: number;
    invoice_no: string;
    total_amount: number | string;
    void_reason: string | null;
    voided_at: string | null;
    cashier_name: string;
    voided_by_name: string;
}

export type DashboardReportProps = {
    kpi: DashboardKpi;
    paymentBreakdown: PaymentBreakdownItem[];
    dailyTrend: DailyTrendPoint[];
    topProducts: TopSellingItem[];
    topServices: TopSellingItem[];
    lowStockProducts: LowStockProduct[];
    lowStockTotalCount: number;
    recentClosedShifts: CashierShiftWithStats[];
    recentVoidTransactions: VoidTransactionSummary[];
    filters: {
        preset: string;
        date_from: string;
        date_to: string;
    };
};
