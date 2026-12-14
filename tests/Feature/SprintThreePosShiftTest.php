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
use App\Models\Mechanic;
use App\Models\Product;
use App\Models\Service;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SprintThreePosShiftTest extends TestCase
{
    use RefreshDatabase;

    private User $cashier;

    private Mechanic $mechanic;

    private Product $product;

    private Service $fixedService;

    private Service $flexibleService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->cashier = User::create([
            'name' => 'Kasir 911',
            'email' => 'kasir@911motoshop.test',
            'password' => Hash::make('password'),
            'role' => UserRole::CASHIER,
            'is_active' => true,
        ]);

        $this->mechanic = Mechanic::create([
            'name' => 'Mekanik Utama',
            'phone' => '081200001111',
            'is_active' => true,
        ]);

        $prodCat = Category::create(['name' => 'Oli & Cairan', 'type' => CategoryType::PRODUCT]);
        $servCat = Category::create(['name' => 'Kelistrikan', 'type' => CategoryType::SERVICE]);

        $this->product = Product::create([
            'category_id' => $prodCat->id,
            'sku' => 'OLI-01',
            'name' => 'Oli Matic 0.8L',
            'buy_price' => 35000,
            'sell_price' => 50000,
            'stock' => 5,
            'min_stock' => 2,
            'unit' => 'botol',
            'is_active' => true,
        ]);

        $this->fixedService = Service::create([
            'category_id' => $servCat->id,
            'name' => 'Ganti Oli & Cek Ringan',
            'default_price' => 25000,
            'is_flexible_price' => false,
            'is_active' => true,
        ]);

        $this->flexibleService = Service::create([
            'category_id' => $servCat->id,
            'name' => 'Urut Kabel Body Custom',
            'default_price' => 75000,
            'is_flexible_price' => true,
            'is_active' => true,
        ]);
    }

    public function test_only_one_shift_can_be_open_and_close_reconciles_cash_only(): void
    {
        $this->actingAs($this->cashier);

        // Open shift with 200,000
        $this->post(route('shifts.open'), [
            'opening_cash' => 200000,
            'notes' => 'Shift pagi',
        ])->assertRedirect(route('shifts.index'))->assertSessionHas('success');

        // Second open shift must fail validation
        $this->post(route('shifts.open'), [
            'opening_cash' => 100000,
        ])->assertSessionHasErrors('opening_cash');

        $shift = CashierShift::where('status', ShiftStatus::OPEN->value)->firstOrFail();

        // Checkout 1: Cash (2 * 50,000 + 25,000 = 125,000)
        $this->post(route('pos.store'), [
            'transaction_type' => 'service',
            'mechanic_id' => $this->mechanic->id,
            'vehicle_plate' => 'b 1234 abc',
            'vehicle_model' => 'Vario 150',
            'discount' => 0,
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 150000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 2],
                ['item_type' => 'service', 'item_id' => $this->fixedService->id, 'qty' => 1, 'custom_price' => 999999],
            ],
        ])->assertRedirect(route('pos.index'));

        // Checkout 2: QRIS (custom flexible service = 120,000)
        $this->post(route('pos.store'), [
            'transaction_type' => 'service',
            'mechanic_id' => $this->mechanic->id,
            'discount' => 0,
            'payment_method' => PaymentMethod::QRIS->value,
            'items' => [
                ['item_type' => 'service', 'item_id' => $this->flexibleService->id, 'qty' => 1, 'custom_price' => 120000],
            ],
        ])->assertRedirect(route('pos.index'));

        // Close shift with actual_cash = 320,000
        // expected_cash = 200,000 + 125,000 (cash only, QRIS excluded) = 325,000
        // discrepancy = 320,000 - 325,000 = -5,000
        $this->post(route('shifts.close', $shift), [
            'actual_cash' => 320000,
            'notes' => 'Selisih receh 5rb',
        ])->assertRedirect(route('shifts.index'))->assertSessionHas('success');

        $shift->refresh();
        $this->assertSame(ShiftStatus::CLOSED, $shift->status);
        $this->assertEquals(325000, (float) $shift->expected_cash);
        $this->assertEquals(320000, (float) $shift->actual_cash);
        $this->assertEquals(-5000, (float) $shift->discrepancy);
    }

    public function test_pos_checkout_enforces_stock_lock_price_snapshots_and_hides_buy_price_from_cashier(): void
    {
        $this->actingAs($this->cashier);

        CashierShift::create([
            'user_id' => $this->cashier->id,
            'opened_at' => now(),
            'opening_cash' => 100000,
            'expected_cash' => 100000,
            'status' => ShiftStatus::OPEN,
        ]);

        // Verify /pos props never expose buy_price to cashier
        $this->get(route('pos.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Pos/Index')
                ->has('products', 1)
                ->missing('products.0.buy_price')
            );

        // Attempt buying more than stock (stock=5, request=6) -> fails
        $this->post(route('pos.store'), [
            'transaction_type' => 'part_only',
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 500000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 6],
            ],
        ])->assertSessionHasErrors('items');

        // Insufficient cash -> fails
        $this->post(route('pos.store'), [
            'transaction_type' => 'part_only',
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 40000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 1],
            ],
        ])->assertSessionHasErrors('cash_received');

        // Valid checkout with fixed service (ignores custom_price) + 2 products + flexible service
        $response = $this->post(route('pos.store'), [
            'transaction_type' => 'service',
            'mechanic_id' => $this->mechanic->id,
            'customer_name' => 'Andi',
            'customer_phone' => '081234567890',
            'vehicle_plate' => 'b 9110 xyz',
            'vehicle_model' => 'NMAX 155',
            'discount' => 5000,
            'payment_method' => PaymentMethod::CASH->value,
            'cash_received' => 250000,
            'items' => [
                ['item_type' => 'product', 'item_id' => $this->product->id, 'qty' => 2], // 100,000
                ['item_type' => 'service', 'item_id' => $this->fixedService->id, 'qty' => 1, 'custom_price' => 5000], // forced 25,000
                ['item_type' => 'service', 'item_id' => $this->flexibleService->id, 'qty' => 1, 'custom_price' => 110000], // 110,000
            ],
        ]);

        $response->assertRedirect(route('pos.index'));

        // Verify session lastTransaction does NOT expose buy_price_snapshot
        $lastTx = session('lastTransaction');
        $this->assertIsArray($lastTx);
        foreach ($lastTx['items'] as $receiptItem) {
            $this->assertArrayNotHasKey('buy_price_snapshot', $receiptItem);
        }

        $todayPrefix = '911-'.now()->format('Ymd').'-';
        $tx = Transaction::with('items')->firstOrFail();

        $this->assertSame($todayPrefix.'0001', $tx->invoice_no);
        $this->assertSame('B 9110 XYZ', $tx->vehicle_plate);
        $this->assertSame(TransactionStatus::PAID, $tx->status);
        $this->assertEquals(235000, (float) $tx->subtotal);
        $this->assertEquals(5000, (float) $tx->discount);
        $this->assertEquals(230000, (float) $tx->total_amount);
        $this->assertEquals(20000, (float) $tx->cash_change);

        // Verify DB snapshot integrity
        $productItem = $tx->items->firstWhere('item_type', 'product');
        $this->assertEquals(35000, (float) $productItem->buy_price_snapshot);
        $this->assertEquals(50000, (float) $productItem->sell_price_snapshot);

        $fixedItem = $tx->items
            ->where('item_type', 'service')
            ->firstWhere('item_id', $this->fixedService->id);
        $this->assertEquals(25000, (float) $fixedItem->sell_price_snapshot);

        $flexItem = $tx->items
            ->where('item_type', 'service')
            ->firstWhere('item_id', $this->flexibleService->id);
        $this->assertEquals(110000, (float) $flexItem->sell_price_snapshot);

        // Verify stock deducted and stock_movement logged
        $this->product->refresh();
        $this->assertSame(3, $this->product->stock);

        $movement = StockMovement::where('product_id', $this->product->id)
            ->where('type', StockMovementType::OUT->value)
            ->firstOrFail();

        $this->assertSame(-2, $movement->qty_change);
        $this->assertSame(5, $movement->stock_before);
        $this->assertSame(3, $movement->stock_after);
        $this->assertSame('transaction', $movement->reference_type);
        $this->assertSame($tx->id, $movement->reference_id);
    }
}
