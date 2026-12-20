<?php

use App\Http\Controllers\Konsumen\{
    KonsumenBugReportController, 
    KonsumenDashboardController, 
    KonsumenVoucherController, 
    SortingHubDirectoryController, 
    TextileSubmissionController
    };
use App\Http\Controllers\Admin\{
    AccountManagementController, 
    BugReportController, 
    AdminDashboardController, 
    MasterDataController, 
    VoucherController
    };
use App\Http\Controllers\Mitra\{
    DeliveryVerificationController,
    MaterialRequestController,
    MitraComplaintController,
    MitraDashboardController,
    TextileCatalogController,
    WarehouseChatController
};

use App\Http\Controllers\SortingHub\SortingHubController; 
use App\Http\Controllers\Gudang\GudangController;

use App\Http\Controllers\AccountSettingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;


Route::get('/', function () {
    // if (! Auth::check()) {
    //     return redirect()->route('sortinghub');
    // }

    // $user = Auth::user();
    // $role = $user->role instanceof \App\Enums\UserRole
    //     ? $user->role->value
    //     : (string) $user->role;

    // if ($role === \App\Enums\UserRole::ADMIN->value) {
    //     return redirect()->route('admin.dashboard');
    // }

    // if (in_array($role, [
    //     \App\Enums\UserRole::KONSUMEN->value,
    //     \App\Enums\UserRole::CONSUMER->value,
    // ], true)) {
    //     return redirect()->route('konsumen.dashboard');
    // }

    return redirect()->route('sortinghub.verifikasi');
})->name('home');

Route::prefix('konsumen')->name('konsumen.')->middleware(['auth', 'role:consumer'])->group(function () {
    Route::get('/dashboard', [KonsumenDashboardController::class, 'index'])->name('dashboard');
    Route::get('/submissions', [TextileSubmissionController::class, 'index'])->name('submissions.index');
    Route::get('/submissions/create', [TextileSubmissionController::class, 'create'])->name('submissions.create');
    Route::post('/submissions', [TextileSubmissionController::class, 'store'])->name('submissions.store');
    Route::patch('/submissions/{submission}/cancel', [TextileSubmissionController::class, 'cancel'])->name('submissions.cancel');
    Route::get('/submissions/{submission}', [TextileSubmissionController::class, 'show'])->name('submissions.show');
    Route::get('/vouchers', [KonsumenVoucherController::class, 'index'])->name('vouchers.index');
    Route::post('/vouchers/{voucher}/redeem', [KonsumenVoucherController::class, 'redeem'])->name('vouchers.redeem');
    Route::get('/hubs', [SortingHubDirectoryController::class, 'index'])->name('hubs.index');
    Route::get('/support', [KonsumenBugReportController::class, 'index'])->name('support.index');
    Route::post('/support', [KonsumenBugReportController::class, 'store'])->name('support.store');
    Route::get('/account', [AccountSettingController::class, 'editConsumer'])->name('konsumen.account.edit');
    Route::patch('/account', [AccountSettingController::class, 'updateConsumer'])->name('konsumen.account.update');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function() {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::resource('accounts', AccountManagementController::class)->only(['index', 'store', 'destroy']);
    Route::patch('accounts/{account}/toggle-status', [AccountManagementController::class, 'toggleStatus'])->name('accounts.toggle-status');
    Route::get('master-data', [MasterDataController::class, 'index'])->name('master-data.index');
    Route::post('categories', [MasterDataController::class, 'store'])->name('categories.store');
    Route::put('categories/{category}', [MasterDataController::class, 'update'])->name('categories.update');
    Route::put('parameters', [MasterDataController::class, 'updateParameters'])->name('parameters.update');
    Route::resource('vouchers', VoucherController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('bug-reports', BugReportController::class)->only(['index', 'update']);
    Route::get('/admin/account', [AccountSettingController::class, 'editAdmin'])->name('admin.account.edit');
    Route::match(['put', 'patch'], '/admin/account', [AccountSettingController::class, 'updateAdmin'])->name('admin.account.update');
});
    
Route::get('/welcome', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Route::get('/dashboard', function () {
//     return Inertia::render('Dashboard');
// })->middleware('auth')->name('dashboard');
// // Route::get('/dashboard', function () {
// //     return Inertia::render('Dashboard');
// // })->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

Route::prefix('mitra')->name('mitra.')->group(function () {
    Route::get('/dashboard', [MitraDashboardController::class, 'index'])->name('dashboard');

    Route::get('/catalog', [TextileCatalogController::class, 'index'])->name('catalog.index');
    Route::get('/catalog/{textile}', [TextileCatalogController::class, 'show'])->name('catalog.show');

    Route::get('/requests', [MaterialRequestController::class, 'index'])->name('requests.index');
    Route::get('/requests/create', [MaterialRequestController::class, 'create'])->name('requests.create');
    Route::post('/requests', [MaterialRequestController::class, 'store'])->name('requests.store');
    Route::patch('/requests/{materialRequest}/cancel', [MaterialRequestController::class, 'cancel'])->name('requests.cancel');

    Route::get('/deliveries', [DeliveryVerificationController::class, 'index'])->name('deliveries.index');
    Route::get('/deliveries/{delivery}', [DeliveryVerificationController::class, 'show'])->name('deliveries.show');
    Route::patch('/deliveries/{delivery}/verify', [DeliveryVerificationController::class, 'verifyAndUpdateStatus'])->name('deliveries.verify');

    Route::get('/complaints', [MitraComplaintController::class, 'index'])->name('complaints.index');
    Route::post('/complaints', [MitraComplaintController::class, 'store'])->name('complaints.store');

    Route::get('/chat', [WarehouseChatController::class, 'index'])->name('chat.index');
    Route::post('/chat', [WarehouseChatController::class, 'store'])->name('chat.store');

    Route::get('/account', [AccountSettingController::class, 'editPartner'])->name('account.edit');
    Route::patch('/account', [AccountSettingController::class, 'updatePartner'])->name('account.update');
});

// Route::middleware(['auth', 'verified'])->group(function () {

    Route::prefix('sortinghub')->name('sortinghub.')->group(function () {
        Route::get('/verifikasi', [SortingHubController::class, 'index'])->name('verifikasi');
        Route::post('/verifikasi/{id}', [SortingHubController::class, 'verifikasiTekstil'])->name('verifikasi.submit');
        Route::post('/peringatan/{id}', [SortingHubController::class, 'berikanPeringatan'])->name('peringatan.submit');
        Route::post('/peringatan/{id}/batal', [SortingHubController::class, 'batalkanPeringatan'])->name('peringatan.batal');
        Route::post('/tolak/{id}', [SortingHubController::class, 'tolakVerifikasi'])->name('tolak');
        Route::post('/status/{id}', [SortingHubController::class, 'perbaruiStatus'])->name('status.update');
        Route::get('/pendataan', [SortingHubController::class, 'pendataan'])->name('pendataan');
        Route::post('/pendataan/simpan', [SortingHubController::class, 'simpanDataTekstil'])->name('pendataan.simpan');
    });
    Route::prefix('gudang')->name('gudang.')->group(function () {
        Route::get('/stok', [GudangController::class, 'index'])->name('stok.index');
        Route::post('/stok/{id}', [GudangController::class, 'updateStok'])->name('stok.update');
        Route::delete('/stok/{id}', [GudangController::class, 'deleteDataTekstil'])->name('stok.delete');
        Route::get('/permintaan', [GudangController::class, 'lihatFormulirPermintaan'])->name('permintaan.index');
        Route::get('/permintaan/{permintaanId}/match', [GudangController::class, 'cocokkanKebutuhanTekstil'])->name('permintaan.match');
        Route::post('/pengiriman/organisir', [GudangController::class, 'organisirPengiriman'])->name('pengiriman.organisir');
        Route::get('/pengaduan', [GudangController::class, 'lihatPengaduan'])->name('pengaduan.index');
        Route::post('/pengaduan/verifikasi/{id}', [GudangController::class, 'eksekusiVerifikasiPengaduan'])->name('pengaduan.verifikasi');
        Route::post('/chat', [GudangController::class, 'kirimPesanChat'])->name('chat.send');
    });

// });
