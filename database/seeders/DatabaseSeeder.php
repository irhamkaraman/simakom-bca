<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Property;
use App\Models\Resident;
use App\Models\DuesBill;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\Announcement;
use App\Models\Agenda;
use App\Models\Complaint;
use App\Models\Role;
use App\Models\Document;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 0. Seed Master Roles
        Role::create([
            'name' => 'admin',
            'display_name' => 'Administrator',
            'description' => 'Akses tertinggi untuk mengelola seluruh aspek sistem, pengguna, role, dan data master.',
        ]);
        Role::create([
            'name' => 'bendahara',
            'display_name' => 'Bendahara',
            'description' => 'Mencatat pemasukan/pengeluaran kas RT, menjurnal tagihan bulanan warga, dan memproses iuran.',
        ]);
        Role::create([
            'name' => 'sekretaris',
            'display_name' => 'Sekretaris',
            'description' => 'Mengarsipkan surat masuk/keluar, menulis notulen hasil rapat koordinasi, dan mengumumkan agenda kegiatan.',
        ]);
        Role::create([
            'name' => 'pimpinan',
            'display_name' => 'Ketua RT (Pimpinan)',
            'description' => 'Melihat status keuangan, memverifikasi anggaran operasional, dan meninjau laporan kependudukan warga.',
        ]);
        Role::create([
            'name' => 'warga',
            'display_name' => 'Warga',
            'description' => 'Melihat tagihan pribadi, mengunggah bukti pembayaran transfer iuran, melihat agenda kegiatan, dan melayangkan pengaduan.',
        ]);

        // 1. Create Core Role Users
        $admin = User::create([
            'name' => 'Aditya Pratama (Admin)',
            'email' => 'admin@simakom.id',
            'username' => 'admin',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        $bendahara = User::create([
            'name' => 'Budi Santoso (Bendahara)',
            'email' => 'bendahara@simakom.id',
            'username' => 'bendahara',
            'password' => Hash::make('password'),
            'role' => 'bendahara',
        ]);

        $sekretaris = User::create([
            'name' => 'Siti Aminah (Sekretaris)',
            'email' => 'sekretaris@simakom.id',
            'username' => 'sekretaris',
            'password' => Hash::make('password'),
            'role' => 'sekretaris',
        ]);

        $pimpinan = User::create([
            'name' => 'H. Rahmat Hidayat (Ketua RT)',
            'email' => 'ketua@simakom.id',
            'username' => 'ketua',
            'password' => Hash::make('password'),
            'role' => 'pimpinan',
        ]);

        $properties = [];
        $blocks = ['A', 'B', 'C', 'D'];
        
        foreach ($blocks as $block) {
            for ($num = 1; $num <= 10; $num++) {
                $status = 'occupied';
                if ($num == 5) $status = 'empty';
                if ($num == 8) $status = 'rent';
                
                $properties[] = Property::create([
                    'block' => $block,
                    'number' => sprintf('%02d', $num),
                    'status' => $status,
                    'owner_name' => $status !== 'empty' ? 'Bpk/Ibu Pemilik Blok ' . $block . '-' . sprintf('%02d', $num) : null,
                    'owner_phone' => $status !== 'empty' ? '0812' . sprintf('%08d', rand(10000000, 99999999)) : null,
                    'electricity_meter' => $status !== 'empty' ? '530098' . sprintf('%06d', rand(100000, 999999)) : null,
                    'water_meter' => $status !== 'empty' ? 'PAM99' . sprintf('%06d', rand(100000, 999999)) : null,
                    'surface_area' => 120 + ($num * 5),
                    'building_area' => 80 + ($num * 2),
                    'notes' => $status === 'rent' ? 'Unit dikontrakkan oleh pemilik' : ($status === 'empty' ? 'Rumah kosong ditinggal pemilik' : 'Rumah ditempati oleh pemilik langsung'),
                ]);
            }
        }

        // 3. Seed Warga (Residents) and create User accounts for them
        $wargaNames = [
            'Eko Prasetyo', 'Dewi Lestari', 'Fajar Ramadhan', 'Gita Gutawa',
            'Hendra Wijaya', 'Indah Permata', 'Joko Susilo', 'Kartika Sari',
            'Lilik Sulistyo', 'Mega Utami', 'Nugroho Adi', 'Olivia Putri'
        ];

        $residents = [];
        $now = Carbon::now();

        foreach ($wargaNames as $index => $name) {
            // Create user account for resident
            $username = 'warga' . ($index + 1);
            $user = User::create([
                'name' => $name,
                'email' => $username . '@warga.id',
                'username' => $username,
                'password' => Hash::make('password'),
                'role' => 'warga',
            ]);

            // Match to property (Skip property 4, which is Block A 05 - empty)
            $property = $properties[$index < 4 ? $index : $index + 1];

            $residents[] = Resident::create([
                'user_id' => $user->id,
                'property_id' => $property->id,
                'name' => $name,
                'nik' => '327501' . sprintf('%010d', rand(1000000000, 9999999999)),
                'phone' => '0812' . sprintf('%08d', rand(10000000, 99999999)),
                'status' => 'aktif',
                'is_head_of_family' => true,
                'family_card_number' => '327502' . sprintf('%010d', rand(1000000000, 9999999999)),
                'gender' => $index % 2 == 0 ? 'laki-laki' : 'perempuan',
            ]);
        }

        // 4. Seed Dues Bills & Payments for past 3 months
        // Iuran bulanan Rp 150.000
        // We want EXACTLY 35 approved dues payments = Rp 5.250.000 total pemasukan.
        $duesAmount = 150000.00;
        $months = [
            ['m' => 3, 'y' => 2026],
            ['m' => 4, 'y' => 2026],
            ['m' => 5, 'y' => 2026],
        ];

        foreach ($residents as $resIndex => $resident) {
            foreach ($months as $monthInfo) {
                // Determine paid status to make exactly 35 approved payments
                // 12 in March + 12 in April + 11 in May = 35 payments
                $isPaid = true;
                if ($monthInfo['m'] == 5 && $resIndex == 11) {
                    $isPaid = false; // Last resident is unpaid for May
                }

                $bill = DuesBill::create([
                    'resident_id' => $resident->id,
                    'amount' => $duesAmount,
                    'month' => $monthInfo['m'],
                    'year' => $monthInfo['y'],
                    'status' => $isPaid ? 'paid' : 'unpaid',
                ]);

                if ($isPaid) {
                    Payment::create([
                        'dues_bill_id' => $bill->id,
                        'resident_id' => $resident->id,
                        'amount' => $duesAmount,
                        'payment_date' => Carbon::create($monthInfo['y'], $monthInfo['m'], rand(1, 10)),
                        'payment_method' => rand(0, 1) == 0 ? 'transfer' : 'cash',
                        'status' => 'approved',
                        'notes' => 'Pembayaran iuran bulan ' . $monthInfo['m'] . '/' . $monthInfo['y'],
                    ]);
                }
            }
        }

        // 5. Seed operational expenses (Pengeluaran)
        // Total = 1.200.000 + 800.000 + 350.000 = Rp 2.350.000
        // Net RT Treasury reserves = 5.250.000 - 2.350.000 = Rp 2.900.000 (Exactly matches Image 1!)
        Expense::create([
            'title' => 'Honor Petugas Keamanan',
            'amount' => 1200000.00,
            'description' => 'Gaji 2 petugas keamanan bulan April 2026',
            'expense_date' => Carbon::create(2026, 4, 30),
            'approved_by' => $pimpinan->id,
        ]);

        Expense::create([
            'title' => 'Honor Petugas Kebersihan',
            'amount' => 800000.00,
            'description' => 'Angkut sampah warga dan kebersihan lingkungan April 2026',
            'expense_date' => Carbon::create(2026, 4, 30),
            'approved_by' => $pimpinan->id,
        ]);

        Expense::create([
            'title' => 'Perbaikan Lampu Jalan Block B',
            'amount' => 350000.00,
            'description' => 'Pembelian 3 lampu LED dan jasa teknisi listrik',
            'expense_date' => Carbon::create(2026, 5, 12),
            'approved_by' => $pimpinan->id,
        ]);

        // 6. Seed Announcements
        Announcement::create([
            'title' => 'Kerja Bakti Massal Bulan Mei',
            'content' => 'Diberitahukan kepada seluruh warga Perumahan Bumi Citra Alam, bahwa kerja bakti rutin bulanan akan dilaksanakan pada hari Minggu, 31 Mei 2026 pukul 07.00 WIB. Mohon kehadiran dan partisipasinya untuk membersihkan saluran air menjelang musim hujan.',
            'author_id' => $sekretaris->id,
            'created_at' => Carbon::create(2026, 5, 20),
        ]);

        Announcement::create([
            'title' => 'Peningkatan Keamanan Lingkungan',
            'content' => 'Sehubungan dengan maraknya laporan kehilangan di perumahan sekitar, diimbau kepada warga untuk memastikan pagar rumah terkunci rapat pada malam hari. Petugas keamanan akan mengintensifkan patroli keliling setiap 2 jam sekali.',
            'author_id' => $admin->id,
            'created_at' => Carbon::create(2026, 5, 25),
        ]);

        // 7. Seed Agendas
        Agenda::create([
            'title' => 'Rapat Koordinasi RT & Warga',
            'description' => 'Membahas penyusunan anggaran kegiatan Agustusan dan evaluasi sistem keamanan baru.',
            'event_date' => Carbon::create(2026, 6, 5, 19, 30, 0),
            'location' => 'Balai Warga Perumahan BCA',
        ]);

        Agenda::create([
            'title' => 'Posyandu Balita & Lansia',
            'description' => 'Pemeriksaan rutin tumbuh kembang anak, imunisasi, dan pemeriksaan kesehatan gratis untuk lansia.',
            'event_date' => Carbon::create(2026, 6, 12, 8, 0, 0),
            'location' => 'Balai Warga Perumahan BCA',
        ]);

        // 8. Seed Complaints (All in_progress or resolved so "Pengaduan Open" count is exactly 0!)
        Complaint::create([
            'resident_id' => $residents[0]->id,
            'title' => 'Genangan Air di Depan Rumah',
            'content' => 'Setiap hujan deras, saluran air di depan rumah saya (Blok A-01) meluap dan menggenangi jalan. Sepertinya tersumbat sampah atau lumpur. Mohon dibantu solusinya.',
            'status' => 'in_progress',
            'response' => 'Terima kasih atas masukannya. Masalah saluran air ini akan dimasukkan ke agenda kerja bakti tanggal 31 Mei besok untuk dibersihkan bersama.',
        ]);

        Complaint::create([
            'resident_id' => $residents[2]->id,
            'title' => 'Lampu Jalan Mati di Dekat Blok C-03',
            'content' => 'Sudah 3 malam ini lampu jalan di depan rumah no 3 mati. Jalan menjadi gelap gulita saat malam hari dan rawan kecelakaan/pencurian.',
            'status' => 'resolved',
            'response' => 'Lampu LED baru sudah dibeli dan telah diganti oleh petugas pada tanggal 12 Mei 2026.',
        ]);

        // 9. Seed Documents (Letters and Meeting Minutes)
        Document::create([
            'title' => 'Surat Edaran Kerja Bakti Mei 2026',
            'document_number' => '05/SE-RT/V/2026',
            'description' => 'Surat edaran resmi pelaksanaan kerja bakti membersihkan got perumahan Bumi Citra Alam.',
            'document_date' => Carbon::create(2026, 5, 20),
            'type' => 'surat_edaran',
            'author_id' => $sekretaris->id,
            'file_path' => null,
        ]);

        Document::create([
            'title' => 'Notulen Rapat Bulanan RT 04 - Evaluasi Keamanan',
            'document_number' => '01/NR-RT/V/2026',
            'description' => 'Notulen rapat koordinasi pengurus RT membahas maraknya pencurian dan perbaikan pos satpam.',
            'document_date' => Carbon::create(2026, 5, 10),
            'type' => 'notulen_rapat',
            'notulen_meeting_date' => Carbon::create(2026, 5, 10, 19, 30, 0),
            'notulen_attendees' => 'Aditya Pratama, Budi Santoso, Siti Aminah, H. Rahmat Hidayat, Joko Susilo, Kartika Sari',
            'notulen_notes' => "1. Disepakati perbaikan pos satpam gerbang utama dimulai tanggal 15 Mei 2026.\n2. Anggaran pos satpam maksimal Rp 500.000 diambil dari kas RT.\n3. Peningkatan patroli malam oleh satpam perumahan.",
            'author_id' => $sekretaris->id,
            'file_path' => null,
        ]);

        Document::create([
            'title' => 'Surat Pengantar Pengurusan KTP - Olivia Putri',
            'document_number' => '12/SP-RT/V/2026',
            'description' => 'Surat pengantar RT untuk pembuatan KTP warga baru Olivia Putri.',
            'document_date' => Carbon::create(2026, 5, 22),
            'type' => 'surat_keluar',
            'author_id' => $sekretaris->id,
            'file_path' => null,
        ]);
    }
}
