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

use App\Http\Controllers\Kurir\{
    KurirDashboardController,
    PickupTaskController,
    PickupHistoryController
};
use App\Http\Controllers\AccountSettingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (! Auth::check()) {
        return redirect()->route('login');
    }

    $dashboardRoutes = [
        'konsumen' => 'konsumen.dashboard',
        'admin' => 'admin.dashboard',
        'mitra' => 'mitra.dashboard',
        'kurir' => 'kurir.dashboard',
        'sorting_hub' => 'sortinghub.verifikasi',
        'staf_gudang' => 'gudang.stok',
    ];

    $role = Auth::user()->role instanceof \App\Enums\UserRole
        ? Auth::user()->role->value
        : (string) Auth::user()->role;

    return redirect()->route($dashboardRoutes[$role] ?? 'login');
})->name('home');

Route::prefix('konsumen')->name('konsumen.')->middleware(['auth', 'role:konsumen'])->group(function () {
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
    Route::get('/account', [AccountSettingController::class, 'editKonsumen'])->name('account.edit');
    Route::patch('/account', [AccountSettingController::class, 'updateKonsumen'])->name('account.update');
    Route::post('/submissions/{submission}/messages', [TextileSubmissionController::class, 'sendMessage'])->name('submissions.messages');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::resource('accounts', AccountManagementController::class)->only(['index', 'store', 'destroy']);
    Route::patch('accounts/{account}/toggle-status', [AccountManagementController::class, 'toggleStatus'])->name('accounts.toggle-status');
    Route::get('master-data', [MasterDataController::class, 'index'])->name('master-data.index');
    Route::post('categories', [MasterDataController::class, 'store'])->name('categories.store');
    Route::put('categories/{category}', [MasterDataController::class, 'update'])->name('categories.update');
    Route::put('parameters', [MasterDataController::class, 'updateParameters'])->name('parameters.update');
    Route::resource('vouchers', VoucherController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('bug-reports', BugReportController::class)->only(['index', 'update']);
    Route::get('/account', [AccountSettingController::class, 'editAdmin'])->name('account.edit');
    Route::match(['put', 'patch'], '/account', [AccountSettingController::class, 'updateAdmin'])->name('account.update');
});

Route::get('/welcome', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';

Route::prefix('mitra')->name('mitra.')->middleware(['auth', 'role:mitra'])->group(function () {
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

    Route::get('/account', [AccountSettingController::class, 'editMitra'])->name('account.edit');
    Route::patch('/account', [AccountSettingController::class, 'updateMitra'])->name('account.update');
});

Route::middleware(['auth'])->prefix('sortinghub')->name('sortinghub.')->group(function () {
    Route::get('/verifikasi', [SortingHubController::class, 'index'])->name('verifikasi');
    Route::post('/verifikasi/{id}', [SortingHubController::class, 'verifikasiTekstil'])->name('verifikasi.submit');
    Route::post('/verifikasi/{id}/tolak', [SortingHubController::class, 'tolakVerifikasi'])->name('verifikasi.tolak');
    Route::post('/peringatan/{id}', [SortingHubController::class, 'berikanPeringatan'])->name('peringatan.submit');
    Route::post('/peringatan/{id}/batal', [SortingHubController::class, 'batalkanPeringatan'])->name('peringatan.batal');
    Route::post('/status/{id}', [SortingHubController::class, 'perbaruiStatus'])->name('status.update');
    Route::get('/pendataan', [SortingHubController::class, 'pendataan'])->name('pendataan');
    Route::post('/pendataan/simpan', [SortingHubController::class, 'simpanDataTekstil'])->name('pendataan.simpan');
});

Route::middleware(['auth'])->prefix('gudang')->name('gudang.')->group(function () {
    Route::get('/stok', [GudangController::class, 'index'])->name('stok');
    Route::put('/stok/{id}', [GudangController::class, 'updateStok'])->name('stok.update');
    Route::delete('/stok/{id}', [GudangController::class, 'deleteDataTekstil'])->name('stok.delete');
    Route::get('/permintaan', [GudangController::class, 'lihatFormulirPermintaan'])->name('permintaan');
    Route::get('/permintaan/{permintaanId}/match', [GudangController::class, 'cocokkanKebutuhanTekstil'])->name('permintaan.match');
    Route::post('/pengiriman/organisir', [GudangController::class, 'organisirPengiriman'])->name('pengiriman.organisir');
    Route::get('/pengaduan', [GudangController::class, 'lihatPengaduan'])->name('pengaduan');
    Route::post('/pengaduan/verifikasi/{id}', [GudangController::class, 'eksekusiVerifikasiPengaduan'])->name('pengaduan.verifikasi');
    Route::post('/chat', [GudangController::class, 'kirimPesanChat'])->name('chat.send');
});
Route::prefix('kurir')->name('kurir.')->middleware(['auth', 'role:kurir'])->group(function () {
    Route::get('/dashboard', [KurirDashboardController::class, 'index'])->name('dashboard');
    Route::patch('/availability', [KurirDashboardController::class, 'toggleAvailability'])->name('availability');
    Route::patch('/location', [KurirDashboardController::class, 'updateLocation'])->name('location');

    Route::get('/tasks/{task}', [PickupTaskController::class, 'show'])->name('tasks.show');
    Route::patch('/tasks/{task}/advance', [PickupTaskController::class, 'advance'])->name('tasks.advance');
    Route::post('/tasks/{task}/photos', [PickupTaskController::class, 'uploadPhoto'])->name('tasks.photos');
    Route::post('/tasks/{task}/cancel', [PickupTaskController::class, 'cancel'])->name('tasks.cancel');
    Route::post('/tasks/{task}/messages', [PickupTaskController::class, 'sendMessage'])->name('tasks.messages');
    Route::get('/tasks/{task}/messages', [PickupTaskController::class, 'messages'])->name('tasks.messages.index');
    Route::post('/tasks/{task}/call-log', [PickupTaskController::class, 'logCall'])->name('tasks.call-log');

    Route::get('/history', [PickupHistoryController::class, 'index'])->name('history.index');
    Route::get('/history/{task}', [PickupHistoryController::class, 'show'])->name('history.show');
});
