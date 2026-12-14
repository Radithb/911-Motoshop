<?php

namespace Tests\Feature;

use App\Enums\CategoryType;
use App\Enums\StockMovementType;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\StockPurchase;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SprintTwoInventoryTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private User $cashier;

    private Supplier $supplier;

    private Product $productA;

    private Product $productB;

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

        $category = Category::create([
            'name' => 'Oli & Cairan',
            'type' => CategoryType::PRODUCT,
        ]);

        $this->supplier = Supplier::create([
            'name' => 'PT Sumber Oli',
            'phone' => '08123456789',
        ]);

        $this->productA = Product::create([
            'category_id' => $category->id,
            'sku' => 'OLI-001',
            'name' => 'Oli Matic 0.8L',
            'buy_price' => 35000,
            'sell_price' => 50000,
            'stock' => 5,
            'min_stock' => 3,
            'unit' => 'botol',
            'is_active' => true,
        ]);

        $this->productB = Product::create([
            'category_id' => $category->id,
            'sku' => 'CVT-001',
            'name' => 'V-Belt Beat',
            'buy_price' => 80000,
            'sell_price' => 115000,
            'stock' => 2,
            'min_stock' => 3,
            'unit' => 'pcs',
            'is_active' => true,
        ]);
    }

    public function test_cashier_cannot_access_inventory_routes(): void
    {
        $this->actingAs($this->cashier);

        $this->get(route('purchases.index'))->assertForbidden();
        $this->get(route('purchases.create'))->assertForbidden();
        $this->post(route('purchases.store'), [])->assertForbidden();
        $this->post(route('products.adjust-stock', $this->productA), [])->assertForbidden();
        $this->get(route('stock-movements.index'))->assertForbidden();
    }

    public function test_owner_can_record_purchase_updating_stock_buy_price_and_movements(): void
    {
        $this->actingAs($this->owner);

        $response = $this->post(route('purchases.store'), [
            'supplier_id' => $this->supplier->id,
            'reference_no' => 'INV-SUP-001',
            'purchase_date' => '2026-12-14',
            'notes' => 'Restock akhir pekan',
            'items' => [
                [
                    'product_id' => $this->productA->id,
                    'qty' => 10,
                    'unit_cost' => 38000,
                ],
                [
                    'product_id' => $this->productB->id,
                    'qty' => 4,
                    'unit_cost' => 82500,
                ],
            ],
        ]);

        $response->assertRedirect(route('purchases.index'));
        $response->assertSessionHas('success');

        $purchase = StockPurchase::with('items')->firstOrFail();
        // 10 * 38000 + 4 * 82500 = 380000 + 330000 = 710000
        $this->assertEquals(710000, (float) $purchase->total_cost);
        $this->assertCount(2, $purchase->items);

        $this->productA->refresh();
        $this->productB->refresh();

        $this->assertSame(15, $this->productA->stock);
        $this->assertEquals(38000, (float) $this->productA->buy_price);
        $this->assertSame(6, $this->productB->stock);
        $this->assertEquals(82500, (float) $this->productB->buy_price);

        $movementA = StockMovement::where('product_id', $this->productA->id)->firstOrFail();
        $this->assertSame(StockMovementType::IN, $movementA->type);
        $this->assertSame(10, $movementA->qty_change);
        $this->assertSame(5, $movementA->stock_before);
        $this->assertSame(15, $movementA->stock_after);
        $this->assertSame('purchase', $movementA->reference_type);
        $this->assertSame($purchase->id, $movementA->reference_id);

        $this->get(route('purchases.show', $purchase))->assertOk();
    }

    public function test_owner_can_perform_stock_opname_set_and_delta_modes_with_validation(): void
    {
        $this->actingAs($this->owner);

        // Mode set: actual_stock = 3 (from 5 => -2)
        $this->post(route('products.adjust-stock', $this->productA), [
            'mode' => 'set',
            'actual_stock' => 3,
            'notes' => 'Hitung fisik gudang berkurang 2 botol',
        ])->assertRedirect()->assertSessionHas('success');

        $this->productA->refresh();
        $this->assertSame(3, $this->productA->stock);

        $movement = StockMovement::where('product_id', $this->productA->id)
            ->where('type', StockMovementType::ADJUSTMENT->value)
            ->firstOrFail();

        $this->assertSame(-2, $movement->qty_change);
        $this->assertSame(5, $movement->stock_before);
        $this->assertSame(3, $movement->stock_after);
        $this->assertSame('manual', $movement->reference_type);

        // Mode delta causing negative stock must fail validation
        $this->post(route('products.adjust-stock', $this->productA), [
            'mode' => 'delta',
            'qty_change' => -10,
            'notes' => 'Tes minus',
        ])->assertSessionHasErrors('qty_change');

        // Missing notes must fail validation
        $this->post(route('products.adjust-stock', $this->productA), [
            'mode' => 'delta',
            'qty_change' => 2,
            'notes' => '',
        ])->assertSessionHasErrors('notes');

        // Valid delta +2 (3 => 5)
        $this->post(route('products.adjust-stock', $this->productA), [
            'mode' => 'delta',
            'qty_change' => 2,
            'notes' => 'Ditemukan di rak belakang',
        ])->assertRedirect()->assertSessionHas('success');

        $this->productA->refresh();
        $this->assertSame(5, $this->productA->stock);

        // Audit page loads with filters
        $this->get(route('stock-movements.index', [
            'product_id' => $this->productA->id,
            'type' => 'adjustment',
        ]))->assertOk();
    }
}
