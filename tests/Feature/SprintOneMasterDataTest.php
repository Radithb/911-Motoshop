<?php

namespace Tests\Feature;

use App\Enums\CategoryType;
use App\Enums\ShiftStatus;
use App\Enums\StockMovementType;
use App\Enums\UserRole;
use App\Models\CashierShift;
use App\Models\Category;
use App\Models\Mechanic;
use App\Models\Product;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SprintOneMasterDataTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private User $cashier;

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
            'pin_code' => null,
            'is_active' => true,
        ]);
    }

    public function test_login_redirects_owner_to_dashboard_and_cashier_by_shift_status(): void
    {
        $this->post('/login', [
            'email' => $this->owner->email,
            'password' => 'password',
        ])->assertRedirect(route('dashboard'));

        $this->post('/logout');

        // Cashier without open shift goes to /shifts
        $this->post('/login', [
            'email' => $this->cashier->email,
            'password' => 'password',
        ])->assertRedirect(route('shifts.index'));

        $this->post('/logout');

        // Cashier with open shift goes to /pos
        CashierShift::create([
            'user_id' => $this->cashier->id,
            'opened_at' => now(),
            'opening_cash' => 200000,
            'expected_cash' => 200000,
            'status' => ShiftStatus::OPEN,
        ]);

        $this->post('/login', [
            'email' => $this->cashier->email,
            'password' => 'password',
        ])->assertRedirect(route('pos.index'));
    }

    public function test_cashier_cannot_access_owner_routes_and_pos_requires_active_shift(): void
    {
        $this->actingAs($this->cashier);

        foreach (['/dashboard', '/products', '/services', '/suppliers', '/mechanics', '/users', '/settings'] as $uri) {
            $this->get($uri)->assertForbidden();
        }

        // Without active shift, /pos redirects to /shifts
        $this->get('/pos')->assertRedirect(route('shifts.index'));

        // With active shift, /pos loads 200
        CashierShift::create([
            'user_id' => $this->cashier->id,
            'opened_at' => now(),
            'opening_cash' => 100000,
            'expected_cash' => 100000,
            'status' => ShiftStatus::OPEN,
        ]);

        $this->get('/pos')->assertOk();
    }

    public function test_owner_can_crud_categories_products_and_log_initial_stock_movement(): void
    {
        $this->actingAs($this->owner);

        $this->post(route('categories.store'), [
            'name' => 'Oli & Cairan',
            'type' => CategoryType::PRODUCT->value,
        ])->assertRedirect();

        $category = Category::where('name', 'Oli & Cairan')->firstOrFail();

        $this->post(route('products.store'), [
            'category_id' => $category->id,
            'sku' => 'OLI-YAM-01',
            'name' => 'Yamalube Matic 0.8L',
            'buy_price' => 38000,
            'sell_price' => 52000,
            'stock' => 12,
            'min_stock' => 5,
            'unit' => 'botol',
            'is_active' => true,
        ])->assertRedirect();

        $product = Product::where('sku', 'OLI-YAM-01')->firstOrFail();
        $this->assertEquals(12, $product->stock);

        $movement = StockMovement::where('product_id', $product->id)->first();
        $this->assertNotNull($movement);
        $this->assertSame(StockMovementType::IN, $movement->type);
        $this->assertSame(12, $movement->qty_change);
        $this->assertSame(0, $movement->stock_before);
        $this->assertSame(12, $movement->stock_after);

        // Deleting a category in use must be blocked
        $this->delete(route('categories.destroy', $category))
            ->assertSessionHas('error');
        $this->assertDatabaseHas('categories', ['id' => $category->id]);

        // Update product master fields without overwriting stock
        $this->put(route('products.update', $product), [
            'category_id' => $category->id,
            'sku' => 'OLI-YAM-01',
            'name' => 'Yamalube Matic 0.8L Updated',
            'buy_price' => 39000,
            'sell_price' => 55000,
            'min_stock' => 4,
            'unit' => 'botol',
            'is_active' => true,
        ])->assertRedirect();

        $product->refresh();
        $this->assertSame('Yamalube Matic 0.8L Updated', $product->name);
        $this->assertSame(12, $product->stock);

        $this->delete(route('products.destroy', $product))->assertRedirect();
        $this->assertSoftDeleted('products', ['id' => $product->id]);
    }

    public function test_owner_can_crud_services_suppliers_mechanics_users_and_settings(): void
    {
        $this->actingAs($this->owner);

        // Service
        $serviceCat = Category::create([
            'name' => 'Kelistrikan',
            'type' => CategoryType::SERVICE,
        ]);

        $this->post(route('services.store'), [
            'category_id' => $serviceCat->id,
            'name' => 'Perbaikan Kabel Body',
            'default_price' => 75000,
            'is_flexible_price' => true,
            'is_active' => true,
        ])->assertRedirect();

        $service = Service::where('name', 'Perbaikan Kabel Body')->firstOrFail();
        $this->assertTrue($service->is_flexible_price);

        // Supplier
        $this->post(route('suppliers.store'), [
            'name' => 'CV Jaya Motor Parts',
            'phone' => '081234567890',
            'address' => 'Jl. Oto Raya 12',
        ])->assertRedirect();
        $this->assertDatabaseHas('suppliers', ['name' => 'CV Jaya Motor Parts']);

        // Mechanic
        $this->post(route('mechanics.store'), [
            'name' => 'Budi Mekanik',
            'phone' => '081299998888',
            'is_active' => true,
        ])->assertRedirect();
        $this->assertDatabaseHas('mechanics', ['name' => 'Budi Mekanik']);

        // User (Owner with hashed PIN)
        $this->post(route('users.store'), [
            'name' => 'Owner Kedua',
            'email' => 'owner2@911motoshop.test',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => UserRole::OWNER->value,
            'pin_code' => '654321',
            'is_active' => true,
        ])->assertRedirect();

        $owner2 = User::where('email', 'owner2@911motoshop.test')->firstOrFail();
        $this->assertTrue(Hash::check('654321', (string) $owner2->pin_code));

        // Shop Settings
        $this->put(route('settings.update'), [
            'shop_name' => '911 Motoshop Garage',
            'address' => 'Jl. Bengkel No. 911',
            'phone' => '0812-0000-0911',
            'receipt_footer' => 'Garansi servis 7 hari!',
        ])->assertRedirect();

        $setting = ShopSetting::firstOrFail();
        $this->assertSame('911 Motoshop Garage', $setting->shop_name);
    }
}
