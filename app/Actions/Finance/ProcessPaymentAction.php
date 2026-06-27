<?php

namespace App\Actions\Finance;

use App\Models\Payment;
use App\Models\DuesBill;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ProcessPaymentAction
{
    /**
     * Log a payment and update the related dues bill status.
     *
     * @param array $data
     * @return Payment
     */
    public function execute(array $data): Payment
    {
        return DB::transaction(function () use ($data) {
            $payment = Payment::create([
                'dues_bill_id' => $data['dues_bill_id'] ?? null,
                'resident_id' => $data['resident_id'],
                'amount' => $data['amount'],
                'payment_date' => $data['payment_date'] ?? Carbon::now(),
                'payment_method' => $data['payment_method'] ?? 'transfer',
                'status' => $data['status'] ?? 'pending',
                'receipt_path' => $data['receipt_path'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            if ($payment->dues_bill_id && $payment->status === 'approved') {
                DuesBill::where('id', $payment->dues_bill_id)->update(['status' => 'paid']);
            } elseif ($payment->dues_bill_id && $payment->status === 'pending') {
                DuesBill::where('id', $payment->dues_bill_id)->update(['status' => 'pending']);
            }

            return $payment;
        });
    }
}
