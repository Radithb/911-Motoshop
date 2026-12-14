<?php

use App\Enums\ShiftStatus;
use App\Http\Controllers\CashierShiftController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MechanicController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\ShopSettingController;
use App\Http\Controllers\StockMovementController;
use App\Http\Controllers\StockPurchaseController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use App\Models\CashierShift;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    $user = $request->user();

    if (! $user) {
        return redirect()->route('login');
    }

    if ($user->isOwner()) {
        return redirect()->route('dashboard');
    }

    $hasOpenShift = CashierShift::query()
        ->where('status', ShiftStatus::OPEN->value)
        ->exists();

    return redirect()->route($hasOpenShift ? 'pos.index' : 'shifts.index');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:owner,cashier'])->group(function () {
    Route::get('/shifts', [CashierShiftController::class, 'index'])->name('shifts.index');
    Route::post('/shifts/open', [CashierShiftController::class, 'open'])->name('shifts.open');
    Route::post('/shifts/{shift}/close', [CashierShiftController::class, 'close'])->name('shifts.close');

    Route::middleware('active.shift')->group(function () {
        Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
        Route::post('/pos/checkout', [PosController::class, 'store'])->name('pos.store');
    });

    Route::get('/transactions', [TransactionController::class, 'index'])->name('transactions.index');
    Route::get('/transactions/{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
    Route::post('/transactions/{transaction}/void', [TransactionController::class, 'void'])->name('transactions.void');
});

Route::middleware(['auth', 'role:owner'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::post('/products/{product}/adjust-stock', [ProductController::class, 'adjustStock'])->name('products.adjust-stock');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
    Route::post('/services', [ServiceController::class, 'store'])->name('services.store');
    Route::put('/services/{service}', [ServiceController::class, 'update'])->name('services.update');
    Route::delete('/services/{service}', [ServiceController::class, 'destroy'])->name('services.destroy');

    Route::get('/suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::post('/suppliers', [SupplierController::class, 'store'])->name('suppliers.store');
    Route::put('/suppliers/{supplier}', [SupplierController::class, 'update'])->name('suppliers.update');
    Route::delete('/suppliers/{supplier}', [SupplierController::class, 'destroy'])->name('suppliers.destroy');

    Route::get('/purchases', [StockPurchaseController::class, 'index'])->name('purchases.index');
    Route::get('/purchases/create', [StockPurchaseController::class, 'create'])->name('purchases.create');
    Route::post('/purchases', [StockPurchaseController::class, 'store'])->name('purchases.store');
    Route::get('/purchases/{stockPurchase}', [StockPurchaseController::class, 'show'])->name('purchases.show');

    Route::get('/stock-movements', [StockMovementController::class, 'index'])->name('stock-movements.index');

    Route::get('/mechanics', [MechanicController::class, 'index'])->name('mechanics.index');
    Route::post('/mechanics', [MechanicController::class, 'store'])->name('mechanics.store');
    Route::put('/mechanics/{mechanic}', [MechanicController::class, 'update'])->name('mechanics.update');
    Route::delete('/mechanics/{mechanic}', [MechanicController::class, 'destroy'])->name('mechanics.destroy');

    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    Route::get('/settings', [ShopSettingController::class, 'index'])->name('settings.index');
    Route::put('/settings', [ShopSettingController::class, 'update'])->name('settings.update');
});

require __DIR__.'/auth.php';
