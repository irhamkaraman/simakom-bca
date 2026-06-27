<?php

use App\Http\Controllers\ResidentController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\AnnouncementController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // 1. Modul Manajemen Warga & Properti
    Route::resource('residents', ResidentController::class)->except(['show']);

    // 2. Modul Keuangan & Iuran
    Route::get('finance', [FinanceController::class, 'index'])->name('finance.index');
    Route::get('finance/dues', [FinanceController::class, 'dues'])->name('finance.dues');
    Route::post('finance/payment', [FinanceController::class, 'storePayment'])->name('finance.payment.store');
    Route::post('finance/expense', [FinanceController::class, 'storeExpense'])->name('finance.expense.store');
    Route::post('finance/payment/{payment}/approve', [FinanceController::class, 'approvePayment'])->name('finance.payment.approve');
    Route::post('finance/payment/{payment}/reject', [FinanceController::class, 'rejectPayment'])->name('finance.payment.reject');
    Route::post('finance/dues/generate', [FinanceController::class, 'generateDues'])->name('finance.dues.generate');

    // 3. Modul Pengumuman & Agenda
    Route::get('announcements', [AnnouncementController::class, 'index'])->name('announcements.index');
    Route::post('announcements/announcement', [AnnouncementController::class, 'storeAnnouncement'])->name('announcements.store');
    Route::post('announcements/agenda', [AnnouncementController::class, 'storeAgenda'])->name('announcements.agenda.store');
    Route::delete('announcements/announcement/{announcement}', [AnnouncementController::class, 'destroyAnnouncement'])->name('announcements.destroy');
    Route::delete('announcements/agenda/{agenda}', [AnnouncementController::class, 'destroyAgenda'])->name('announcements.agenda.destroy');

    // 4. Modul Pengaduan Warga
    Route::resource('complaints', ComplaintController::class)->only(['index', 'store', 'destroy']);
    Route::post('complaints/{complaint}/status', [ComplaintController::class, 'updateStatus'])->name('complaints.status.update');

    // 5. Data Master Properti & Unit Rumah
    Route::resource('properties', \App\Http\Controllers\PropertyController::class)->except(['show']);
    
    // 6. Modul Surat & Notulen Rapat
    Route::resource('documents', \App\Http\Controllers\DocumentController::class)->except(['show']);

    // 7. Modul Akses Kontrol Admin (Manajemen Pengguna & Role)
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('users', \App\Http\Controllers\UserController::class)->except(['show']);
        Route::get('roles', [\App\Http\Controllers\RoleController::class, 'index'])->name('roles.index');
        Route::put('roles/{role}', [\App\Http\Controllers\RoleController::class, 'update'])->name('roles.update');
    });

    // 8. Modul Pusat Laporan & Cetak PDF
    Route::get('reports', [\App\Http\Controllers\ReportController::class, 'index'])->name('reports.index');
    Route::get('reports/print', [\App\Http\Controllers\ReportController::class, 'print'])->name('reports.print');
});

require __DIR__.'/settings.php';
