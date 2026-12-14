<?php

namespace Tests\Feature;

use App\Enums\CategoryType;
use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Enums\UserRole;
use App\Models\CashierShift;
use App\Models\Category;
use App\Models\Product;
use App\Models\Service;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SprintFourDashboardVoidTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private User $cashier;

    private Product $product;

    private Product $lowStockProduct;

    private Service $service;

    private CashierShift $shift;

    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = User::create([
            'name' => 'Owner 911',
            'email' => 'owner@911motoshop.test',
            'password' => Hash::make('password'),
            'role' => UserRole::OWNER,
            'pin_code' => Hash::make('123456'),
            'is_active' => true,
        ]);

        $this->cashier = User::create([
            'name' => 'Kasir 911',
            'email' => 'kasir@911motoshop.test',
            'password' => Hash::make('password'),
            'role' => UserRole::CASHIER,
            'is_active' => true,
        ]);

        $prodCat = Category::create(['name' => 'Oli & Cairan', 'type' => CategoryType::PRODUCT]);
        $servCat = Category::create(['name' => 'Servis Rutin', 'type' => CategoryType::SERVICE]);

        $this->product = Product::create([
            'category_id' => $prodCat->id,
            'sku' => 'OLI-001',
            'name' => 'Oli Matic 0.8L',
            'buy_price' => 35000,
            'sell_price' => 50000,
            'stock' => 10,
            'min_stock' => 3,
            'unit' => 'botol',
            'is_active' => true,
        ]);

        $this->lowStockProduct = Product::create([
            'category_id' => $prodCat->id,
            'sku' => 'BUS-001',
            'name' => 'Busi Iridium',
            'buy_price' => 45000,
            'sell_price' => 65000,
            'stock' => 2,
            'min_stock' => 5,
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $this->service = Service::create([
            'category_id' => $servCat->id,
            'name' => 'Servis CVT',
            'default_price' => 45000,
            'is_flexible_price' => false,
            'is_active' => true,
        ]);

        $this->shift = CashierShift::create([
            'user_id' => $this->cashier->id,
            'opened_at' => now(),
            'opening_cash' => 100000,
            'expected_cash' => 100000,
            'status' => ShiftStatus::OPEN,
        ]);
    }

    public function test_cashier_void_requires_valid_owner_pin_and_restores_stock_and_shift_cash(): void
    {
        $this->actingAs($this->cashier);

        // Checkout 2 bottles (50,000 * 2) + service (45,000) = 145,000 CASH
        $this->post(route('pos.store'), [
            'transaction_type' => 'service',
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 150000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 2],
                ['item_type' => 'service', 'item_id' => $this->service->id, 'qty' => 1],
            ],
        ])->assertRedirect(route('pos.index'));

        $tx = Transaction::firstOrFail();
        $this->product->refresh();
        $this->shift->refresh();
        $this->assertSame(8, $this->product->stock);
        $this->assertEquals(245000, (float) $this->shift->expected_cash);

        // Cashier must NOT see buy_price_snapshot or profit on /transactions or /transactions/{id}
        $this->get(route('transactions.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Transactions/Index')
                ->missing('summary.total_profit')
                ->missing('transactions.data.0.hpp')
                ->missing('transactions.data.0.estimated_profit')
            );

        $this->get(route('transactions.show', $tx))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Transactions/Show')
                ->missing('transaction.total_hpp')
                ->missing('transaction.estimated_profit')
                ->missing('transaction.items.0.buy_price_snapshot')
            );

        // Cashier cannot void without PIN or with wrong PIN
        $this->post(route('transactions.void', $tx), [
            'void_reason' => 'Salah input item',
            'owner_pin' => '999999',
        ])->assertSessionHasErrors('owner_pin');

        // Cashier void with valid Owner PIN succeeds
        $this->post(route('transactions.void', $tx), [
            'void_reason' => 'Pelanggan membatalkan servis',
            'owner_pin' => '123456',
        ])->assertRedirect()->assertSessionHas('success');

        $tx->refresh();
        $this->product->refresh();
        $this->shift->refresh();

        $this->assertSame(TransactionStatus::VOID, $tx->status);
        $this->assertSame($this->owner->id, $tx->voided_by);
        $this->assertSame(10, $this->product->stock);
        $this->assertEquals(100000, (float) $this->shift->expected_cash);

        $voidReturn = StockMovement::where('product_id', $this->product->id)
            ->where('type', StockMovementType::VOID_RETURN->value)
            ->firstOrFail();

        $this->assertSame(2, $voidReturn->qty_change);
        $this->assertSame(8, $voidReturn->stock_before);
        $this->assertSame(10, $voidReturn->stock_after);
        $this->assertSame('void', $voidReturn->reference_type);
        $this->assertSame($tx->id, $voidReturn->reference_id);

        // Double void rejected
        $this->actingAs($this->owner);
        $this->post(route('transactions.void', $tx), [
            'void_reason' => 'Coba void ulang',
        ])->assertSessionHasErrors('void_reason');
    }

    public function test_owner_dashboard_reports_accurate_snapshot_kpi_payment_and_alerts(): void
    {
        $this->actingAs($this->cashier);

        // Tx 1 (CASH): 2 * Oli (buy 35k, sell 50k) + Servis CVT (45k) = 145,000, HPP = 70,000, Profit = 75,000
        $this->post(route('pos.store'), [
            'transaction_type' => 'service',
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 150000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 2],
                ['item_type' => 'service', 'item_id' => $this->service->id, 'qty' => 1],
            ],
        ])->assertRedirect(route('pos.index'));

        // Tx 2 (QRIS): 1 * Busi (buy 45k, sell 65k) = 65,000, HPP = 45,000, Profit = 20,000
        $this->post(route('pos.store'), [
            'transaction_type' => 'part_only',
            'payment_method' => PaymentMethod::QRIS->value,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->lowStockProduct->id, 'qty' => 1],
            ],
        ])->assertRedirect(route('pos.index'));

        // Change master buy_price afterwards -> dashboard must still use snapshot (70k + 45k = 115k)
        $this->product->update(['buy_price' => 99000]);

        // Cashier blocked from dashboard
        $this->get(route('dashboard'))->assertForbidden();

        // Owner views dashboard
        $this->actingAs($this->owner);
        $this->get(route('dashboard', ['preset' => 'today']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Index')
                ->where('kpi.total_revenue', 210000)
                ->where('kpi.total_hpp', 115000)
                ->where('kpi.gross_profit', 95000)
                ->where('kpi.total_transactions', 2)
                ->where('kpi.service_transactions', 1)
                ->where('kpi.part_only_transactions', 1)
                ->where('lowStockTotalCount', 1)
                ->has('paymentBreakdown', 3)
                ->has('topProducts', 2)
                ->has('topServices', 1)
            );

        // Owner sees profit & buy_price_snapshot in transaction detail
        $firstTx = Transaction::firstOrFail();
        $this->get(route('transactions.show', $firstTx))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Transactions/Show')
                ->where('transaction.total_hpp', 70000)
                ->where('transaction.estimated_profit', 75000)
            );
    }
}
