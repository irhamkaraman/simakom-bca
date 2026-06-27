<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $title }} - SIMAKOM BCA</title>
    <style>
        body {
            font-family: 'Times New Roman', Times, serif, sans-serif;
            color: #000;
            background-color: #fff;
            margin: 0;
            padding: 20px;
            font-size: 12px;
            line-height: 1.5;
        }
        .kop-surat {
            border-bottom: 3px double #000;
            padding-bottom: 10px;
            margin-bottom: 20px;
            text-align: center;
            position: relative;
        }
        .kop-surat h1 {
            font-size: 16px;
            margin: 0;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: bold;
        }
        .kop-surat h2 {
            font-size: 14px;
            margin: 4px 0 0 0;
            text-transform: uppercase;
            font-weight: bold;
        }
        .kop-surat p {
            font-size: 10px;
            margin: 4px 0 0 0;
            font-style: italic;
        }
        .title-report {
            text-align: center;
            text-transform: uppercase;
            font-size: 14px;
            font-weight: bold;
            margin-top: 15px;
            margin-bottom: 5px;
            text-decoration: underline;
        }
        .subtitle-report {
            text-align: center;
            font-size: 11px;
            margin-bottom: 25px;
        }
        .meta-table {
            width: 100%;
            margin-bottom: 15px;
            font-size: 11px;
        }
        .meta-table td {
            padding: 3px 0;
        }
        .main-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .main-table th, .main-table td {
            border: 1px solid #000;
            padding: 6px 8px;
            text-align: left;
        }
        .main-table th {
            background-color: #f2f2f2;
            font-weight: bold;
            text-align: center;
            text-transform: uppercase;
            font-size: 10px;
        }
        .text-right {
            text-align: right !important;
        }
        .text-center {
            text-align: center !important;
        }
        .font-bold {
            font-weight: bold;
        }
        .total-row {
            background-color: #fafafa;
            font-weight: bold;
        }
        .signature-container {
            margin-top: 50px;
            width: 100%;
            page-break-inside: avoid;
        }
        .signature-box {
            width: 45%;
            float: left;
            text-align: center;
        }
        .signature-box.right {
            float: right;
        }
        .signature-space {
            height: 70px;
        }
        .clear {
            clear: both;
        }
        .badge {
            display: inline-block;
            padding: 3px 6px;
            font-size: 9px;
            font-weight: bold;
            border: 1px solid #000;
            border-radius: 3px;
            text-transform: uppercase;
        }
        .card-stats {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            border: 1px solid #000;
            padding: 10px;
            background-color: #f9f9f9;
        }
        .card-stats-item {
            text-align: center;
            flex: 1;
        }
        .card-stats-item:not(:last-child) {
            border-right: 1px solid #000;
        }
        .card-stats-item div:first-child {
            font-size: 9px;
            text-transform: uppercase;
            font-weight: bold;
            margin-bottom: 4px;
        }
        .card-stats-item div:last-child {
            font-size: 14px;
            font-weight: bold;
        }
        @media print {
            body {
                padding: 0;
                margin: 0;
            }
            .no-print {
                display: none;
            }
            .page-break {
                page-break-after: always;
            }
        }
    </style>
</head>
<body>

    <!-- Kancing Cetak Cepat (Hanya Muncul di Browser) -->
    <div class="no-print" style="background-color: #f3f4f6; padding: 12px; border: 1px solid #d1d5db; margin-bottom: 20px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; font-family: sans-serif;">
        <div>
            <strong>Mode Pratinjau Dokumen Resmi</strong>
            <p style="margin: 2px 0 0 0; font-size: 11px; color: #4b5563;">Halaman ini dioptimalkan untuk cetak kertas A4 / ekspor PDF browser.</p>
        </div>
        <div style="display: flex; gap: 8px;">
            <button onclick="window.print()" style="background-color: #2563eb; color: white; border: none; padding: 8px 16px; font-weight: bold; border-radius: 4px; cursor: pointer;">Cetak Laporan / Simpan PDF</button>
            <button onclick="window.close()" style="background-color: white; color: #374151; border: 1px solid #d1d5db; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Tutup</button>
        </div>
    </div>

    <!-- KOP SURAT RESMI -->
    <div class="kop-surat">
        <h1>RUKUN TETANGGA 04 RUKUN WARGA 12</h1>
        <h2>PERUMAHAN BUMI CITRA ALAM (SIMAKOM BCA)</h2>
        <p>Sekretariat: Blok A - D, Perumahan Bumi Citra Alam, Ciomas, Kabupaten Bogor, Jawa Barat 16610</p>
    </div>

    <!-- JUDUL LAPORAN -->
    <div class="title-report">{{ $title }}</div>
    <div class="subtitle-report">
        @if($type === 'dues')
            Periode Bulan: {{ $data['month_name'] }} {{ $data['year'] }}
        @else
            Periode Tanggal: {{ $start_date }} s.d. {{ $end_date }}
        @endif
    </div>

    <!-- DOKUMEN METADATA -->
    <table class="meta-table">
        <tr>
            <td style="width: 15%">Nomor Dokumen</td>
            <td style="width: 2%">:</td>
            <td style="width: 48%">{{ sprintf('LPR/%s/%s/%04d', strtoupper($type), now()->format('m/Y'), rand(100, 999)) }}</td>
            <td style="width: 15%">Dicetak Oleh</td>
            <td style="width: 2%">:</td>
            <td style="width: 18%">{{ $printed_by }}</td>
        </tr>
        <tr>
            <td>Klasifikasi</td>
            <td>:</td>
            <td>Dokumen Administrasi Perumahan</td>
            <td>Tanggal Cetak</td>
            <td>:</td>
            <td>{{ $printed_at }}</td>
        </tr>
    </table>

    <!-- RENDER DETAIL LAPORAN BERDASARKAN JENISNYA -->

    @if($type === 'financial')
        <!-- SUMMARY STATS -->
        <div class="card-stats">
            <div class="card-stats-item">
                <div>Saldo Awal Kas</div>
                <div>Rp{{ number_format($data['saldo_awal'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Total Pemasukan</div>
                <div>Rp{{ number_format($data['total_pemasukan'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Total Pengeluaran</div>
                <div>Rp{{ number_format($data['total_pengeluaran'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Saldo Akhir (Reserves)</div>
                <div>Rp{{ number_format($data['saldo_awal'] + $data['total_pemasukan'] - $data['total_pengeluaran'], 0, ',', '.') }}</div>
            </div>
        </div>

        <h3 style="font-size: 11px; text-transform: uppercase; margin-bottom: 5px;">A. Rincian Pemasukan Iuran</h3>
        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 15%">Tanggal</th>
                    <th style="width: 30%">Nama Pembayar (Warga)</th>
                    <th style="width: 20%">Metode</th>
                    <th style="width: 30%">Jumlah</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['pemasukan'] as $idx => $p)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td>{{ \Carbon\Carbon::parse($p->payment_date)->translatedFormat('d M Y') }}</td>
                        <td>
                            {{ $p->resident->name }}
                            @if($p->resident->property)
                                (Blok {{ $p->resident->property->block }}-{{ $p->resident->property->number }})
                            @endif
                        </td>
                        <td class="text-center" style="text-transform: uppercase;">{{ $p->payment_method }}</td>
                        <td class="text-right">Rp{{ number_format($p->amount, 0, ',', '.') }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="font-style: italic;">Tidak ada transaksi pemasukan pada periode ini.</td>
                    </tr>
                @endforelse
                <tr class="total-row">
                    <td colspan="4" class="text-right">Subtotal Pemasukan :</td>
                    <td class="text-right">Rp{{ number_format($data['total_pemasukan'], 0, ',', '.') }}</td>
                </tr>
            </tbody>
        </table>

        <h3 style="font-size: 11px; text-transform: uppercase; margin-bottom: 5px; margin-top: 20px;">B. Rincian Pengeluaran Kas</h3>
        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 15%">Tanggal</th>
                    <th style="width: 40%">Keperluan / Uraian Kegiatan</th>
                    <th style="width: 20%">Disetujui Oleh</th>
                    <th style="width: 20%">Jumlah</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['pengeluaran'] as $idx => $e)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td>{{ \Carbon\Carbon::parse($e->expense_date)->translatedFormat('d M Y') }}</td>
                        <td>
                            <span class="font-bold">{{ $e->title }}</span><br>
                            <span style="font-size: 10px; color: #444;">{{ $e->description }}</span>
                        </td>
                        <td>{{ $e->approvedBy ? $e->approvedBy->name : '-' }}</td>
                        <td class="text-right">Rp{{ number_format($e->amount, 0, ',', '.') }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="font-style: italic;">Tidak ada transaksi pengeluaran pada periode ini.</td>
                    </tr>
                @endforelse
                <tr class="total-row">
                    <td colspan="4" class="text-right">Subtotal Pengeluaran :</td>
                    <td class="text-right">Rp{{ number_format($data['total_pengeluaran'], 0, ',', '.') }}</td>
                </tr>
            </tbody>
        </table>

    @elseif($type === 'dues')
        <!-- DUES SUMMARY -->
        <div class="card-stats">
            <div class="card-stats-item">
                <div>Total Wajib Iuran</div>
                <div>Rp{{ number_format($data['total_tagihan'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Total Realisasi (Lunas)</div>
                <div>Rp{{ number_format($data['total_lunas'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Total Tunggakan (Belum Bayar)</div>
                <div>Rp{{ number_format($data['total_tunggakan'], 0, ',', '.') }}</div>
            </div>
            <div class="card-stats-item">
                <div>Tingkat Kepatuhan Warga</div>
                <div>{{ $data['total_tagihan'] > 0 ? round(($data['total_lunas'] / $data['total_tagihan']) * 100) : 0 }}%</div>
            </div>
        </div>

        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 30%">Nama Warga</th>
                    <th style="width: 20%">Unit Properti</th>
                    <th style="width: 20%">Jumlah Wajib</th>
                    <th style="width: 25%">Status Pembayaran</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['bills'] as $idx => $b)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td class="font-bold">{{ $b->resident ? $b->resident->name : 'Warga Terhapus' }}</td>
                        <td>
                            @if($b->resident && $b->resident->property)
                                Blok {{ $b->resident->property->block }} - No. {{ $b->resident->property->number }}
                            @else
                                -
                            @endif
                        </td>
                        <td class="text-right">Rp{{ number_format($b->amount, 0, ',', '.') }}</td>
                        <td class="text-center">
                            @if($b->status === 'paid')
                                <span class="badge" style="border-color: green; color: green;">Lunas</span>
                            @elseif($b->status === 'pending')
                                <span class="badge" style="border-color: orange; color: orange;">Menunggu Konfirmasi</span>
                            @else
                                <span class="badge" style="border-color: red; color: red;">Belum Lunas</span>
                            @endif
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="font-style: italic;">Tidak ada data tagihan iuran pada periode ini.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

    @elseif($type === 'residents')
        <!-- SENSUS METRICS -->
        <div class="card-stats">
            <div class="card-stats-item">
                <div>Total Warga Terdaftar</div>
                <div>{{ $data['total_warga'] }} Jiwa</div>
            </div>
            <div class="card-stats-item">
                <div>Jumlah Kepala Keluarga</div>
                <div>{{ $data['total_kk'] }} KK</div>
            </div>
            <div class="card-stats-item">
                <div>Unit Terisi</div>
                <div>{{ $data['properties_occupied'] }} Unit</div>
            </div>
            <div class="card-stats-item">
                <div>Unit Kosong / Kontrak</div>
                <div>{{ $data['properties_empty'] }} Kosong / {{ $data['properties_rent'] }} Kontrak</div>
            </div>
        </div>

        <h3 style="font-size: 11px; text-transform: uppercase; margin-bottom: 5px;">A. Daftar Warga Perumahan</h3>
        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 25%">Nama Lengkap</th>
                    <th style="width: 20%">NIK</th>
                    <th style="width: 20%">No. Kartu Keluarga</th>
                    <th style="width: 15%">Unit</th>
                    <th style="width: 15%">Hubungan</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['residents'] as $idx => $r)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td class="font-bold">{{ $r->name }}</td>
                        <td>{{ $r->nik }}</td>
                        <td>{{ $r->family_card_number }}</td>
                        <td>
                            @if($r->property)
                                Blok {{ $r->property->block }}-{{ $r->property->number }}
                            @else
                                -
                            @endif
                        </td>
                        <td class="text-center">
                            {{ $r->is_head_of_family ? 'Kepala Keluarga' : 'Anggota Keluarga' }}
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="6" class="text-center" style="font-style: italic;">Tidak ada data kependudukan terdaftar.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

    @elseif($type === 'agendas')
        <h3 style="font-size: 11px; text-transform: uppercase; margin-bottom: 5px;">A. Daftar Agenda Kegiatan Komunitas</h3>
        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 25%">Kegiatan</th>
                    <th style="width: 20%">Waktu Pelaksanaan</th>
                    <th style="width: 20%">Lokasi</th>
                    <th style="width: 30%">Deskripsi / Agenda Pembahasan</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['agendas'] as $idx => $a)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td class="font-bold">{{ $a->title }}</td>
                        <td>{{ \Carbon\Carbon::parse($a->event_date)->translatedFormat('d F Y, H:i') }} WIB</td>
                        <td>{{ $a->location }}</td>
                        <td>{{ $a->description }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="font-style: italic;">Tidak ada agenda kegiatan terencana pada periode ini.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <h3 style="font-size: 11px; text-transform: uppercase; margin-bottom: 5px; margin-top: 20px;">B. Arsip Notulen Rapat Koordinasi</h3>
        @forelse($data['notulens'] as $idx => $n)
            <div style="border: 1px solid #000; padding: 12px; margin-bottom: 15px; background-color: #fafafa;">
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 8px;">
                    <strong>{{ $n->title }}</strong>
                    <span style="font-size: 10px;">No: {{ $n->document_number }}</span>
                </div>
                <table style="width: 100%; font-size: 11px; margin-bottom: 8px;">
                    <tr>
                        <td style="width: 15%">Waktu Rapat</td>
                        <td style="width: 2%">:</td>
                        <td style="width: 83%">{{ \Carbon\Carbon::parse($n->notulen_meeting_date)->translatedFormat('d F Y, H:i') }} WIB</td>
                    </tr>
                    <tr>
                        <td>Daftar Hadir</td>
                        <td>:</td>
                        <td>{{ $n->notulen_attendees }}</td>
                    </tr>
                </table>
                <strong>Hasil Keputusan Rapat:</strong>
                <p style="margin: 4px 0 0 0; white-space: pre-line; font-size: 11px;">{{ $n->notulen_notes }}</p>
            </div>
        @empty
            <div style="border: 1px solid #000; padding: 12px; text-align: center; font-style: italic;">Tidak ada notulen rapat diarsipkan pada periode ini.</div>
        @endforelse

    @elseif($type === 'complaints')
        <!-- COMPLAINTS SUMMARY -->
        <div class="card-stats">
            <div class="card-stats-item">
                <div>Total Pengaduan Masuk</div>
                <div>{{ $data['total_aduan'] }} Aduan</div>
            </div>
            <div class="card-stats-item">
                <div>Selesai Ditindaklanjuti</div>
                <div style="color: green;">{{ $data['resolved'] }} Aduan</div>
            </div>
            <div class="card-stats-item">
                <div>Dalam Proses Pengerjaan</div>
                <div style="color: orange;">{{ $data['in_progress'] }} Aduan</div>
            </div>
            <div class="card-stats-item">
                <div>Belum Diproses (Open)</div>
                <div style="color: red;">{{ $data['open'] }} Aduan</div>
            </div>
        </div>

        <table class="main-table">
            <thead>
                <tr>
                    <th style="width: 5%">No</th>
                    <th style="width: 20%">Warga Pengadu</th>
                    <th style="width: 25%">Topik Pengaduan</th>
                    <th style="width: 30%">Deskripsi / Tanggapan Pengurus</th>
                    <th style="width: 20%">Status</th>
                </tr>
            </thead>
            <tbody>
                @forelse($data['complaints'] as $idx => $c)
                    <tr>
                        <td class="text-center">{{ $idx + 1 }}</td>
                        <td>
                            <span class="font-bold">{{ $c->resident ? $c->resident->name : 'Warga Terhapus' }}</span><br>
                            <span style="font-size: 9px; color: #444;">
                                @if($c->resident && $c->resident->property)
                                    Blok {{ $c->resident->property->block }}-{{ $c->resident->property->number }}
                                @endif
                            </span>
                        </td>
                        <td class="font-bold">{{ $c->title }}</td>
                        <td>
                            <span class="font-bold">Aduan:</span> {{ $c->content }}<br><br>
                            @if($c->response)
                                <span class="font-bold" style="color: green;">Tanggapan:</span> {{ $c->response }}
                            @else
                                <span style="font-style: italic; color: #666;">Belum ada tanggapan pengurus.</span>
                            @endif
                        </td>
                        <td class="text-center">
                            @if($c->status === 'resolved')
                                <span class="badge" style="border-color: green; color: green;">Selesai</span>
                            @elseif($c->status === 'in_progress')
                                <span class="badge" style="border-color: orange; color: orange;">Proses</span>
                            @else
                                <span class="badge" style="border-color: red; color: red;">Diterima</span>
                            @endif
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="font-style: italic;">Tidak ada pengaduan warga dilaporkan pada periode ini.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    @endif

    <!-- SIGNATURE BLOCKS (PENGESAHAN) -->
    <div class="signature-container">
        <div class="signature-box">
            <p>Mengetahui,</p>
            <p class="font-bold" style="text-transform: uppercase;">Ketua RT 04 Bumi Citra Alam</p>
            <div class="signature-space"></div>
            <p class="font-bold" style="text-decoration: underline;">H. RAHMAT HIDAYAT</p>
            <p style="font-size: 10px; margin-top: 2px;">NIP. RT.04.12.001</p>
        </div>
        <div class="signature-box right">
            <p>Bogor, {{ now()->translatedFormat('d F Y') }}</p>
            <p class="font-bold" style="text-transform: uppercase;">
                @if($type === 'financial' || $type === 'dues')
                    Bendahara RT 04
                @else
                    Sekretaris RT 04
                @endif
            </p>
            <div class="signature-space"></div>
            <p class="font-bold" style="text-decoration: underline;">
                @if($type === 'financial' || $type === 'dues')
                    BUDI SANTOSO
                @else
                    SITI AMINAH
                @endif
            </p>
            <p style="font-size: 10px; margin-top: 2px;">NIP. RT.04.12.002</p>
        </div>
        <div class="clear"></div>
    </div>

    <!-- NOTULEN NOTE ON BOTTOM -->
    <div style="margin-top: 40px; text-align: center; font-size: 9px; font-style: italic; border-top: 1px dotted #000; padding-top: 8px;" class="no-print">
        Laporan ini digenerate secara otomatis oleh Rukun Tetangga melalui Sistem Informasi Manajemen Komunitas (SIMAKOM BCA).
    </div>

</body>
</html>
