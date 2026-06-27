<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 0. Roles Master Table
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('display_name');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // 1. Properties Table (Housing Units)
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('block')->index(); // Block A, B, etc.
            $table->string('number')->index(); // House number
            $table->string('status')->default('empty'); // occupied, empty, rent, own
            $table->string('owner_name')->nullable();
            $table->string('owner_phone')->nullable();
            $table->string('electricity_meter')->nullable();
            $table->string('water_meter')->nullable();
            $table->integer('surface_area')->nullable(); // in m2
            $table->integer('building_area')->nullable(); // in m2
            $table->text('notes')->nullable();
            $table->timestamps();
            
            $table->unique(['block', 'number']);
        });

        // 2. Residents Table
        Schema::create('residents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('property_id')->nullable()->constrained()->nullOnDelete();
            
            $table->string('name')->index();
            $table->string('nik')->unique();
            $table->string('phone')->nullable();
            $table->string('status')->default('aktif'); // aktif, pindah, meninggal
            $table->boolean('is_head_of_family')->default(false);
            $table->string('family_card_number')->index(); // KK (Kartu Keluarga)
            $table->string('gender')->index(); // laki-laki, perempuan
            $table->timestamps();
        });

        // 3. Dues Bills Table (Tagihan Iuran Bulanan)
        Schema::create('dues_bills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resident_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->unsignedTinyInteger('month');
            $table->unsignedSmallInteger('year');
            $table->string('status')->default('unpaid'); // unpaid, paid, pending
            $table->timestamps();

            $table->unique(['resident_id', 'month', 'year']);
        });

        // 4. Payments Table (Pemasukan / Transaksi)
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dues_bill_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('resident_id')->constrained()->cascadeOnDelete();
            
            $table->decimal('amount', 12, 2);
            $table->date('payment_date');
            $table->string('payment_method')->default('transfer'); // transfer, cash
            $table->string('status')->default('pending'); // pending, approved, rejected
            $table->string('receipt_path')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 5. Expenses Table (Pengeluaran Operasional)
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->string('title')->index();
            $table->decimal('amount', 12, 2);
            $table->text('description')->nullable();
            $table->date('expense_date');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // 6. Announcements Table
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title')->index();
            $table->text('content');
            $table->string('image_path')->nullable();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });

        // 7. Agendas Table
        Schema::create('agendas', function (Blueprint $table) {
            $table->id();
            $table->string('title')->index();
            $table->text('description');
            $table->dateTime('event_date');
            $table->string('location');
            $table->timestamps();
        });

        // 8. Complaints Table
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resident_id')->constrained()->cascadeOnDelete();
            $table->string('title')->index();
            $table->text('content');
            $table->string('status')->default('open'); // open, in_progress, resolved
            $table->text('response')->nullable(); // pengurus feedback
            $table->timestamps();
        });

        // 9. Documents Table (Arsip, Surat & Notulen)
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title')->index();
            $table->string('document_number')->nullable();
            $table->text('description')->nullable();
            $table->date('document_date')->nullable();
            $table->string('type')->index(); // surat_masuk, surat_keluar, notulen_rapat, surat_edaran
            $table->dateTime('notulen_meeting_date')->nullable();
            $table->text('notulen_attendees')->nullable();
            $table->text('notulen_notes')->nullable();
            $table->string('file_path')->nullable();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
        Schema::dropIfExists('complaints');
        Schema::dropIfExists('agendas');
        Schema::dropIfExists('announcements');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('dues_bills');
        Schema::dropIfExists('residents');
        Schema::dropIfExists('properties');
        Schema::dropIfExists('roles');
    }
};

