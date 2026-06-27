<?php

namespace App\Listeners;

use App\Events\PaymentApproved;
use App\Models\DuesBill;

class UpdateDuesBillOnPaymentApproval
{
    /**
     * Handle the event.
     */
    public function handle(PaymentApproved $event): void
    {
        $payment = $event->payment;
        if ($payment->dues_bill_id) {
            DuesBill::where('id', $payment->dues_bill_id)->update(['status' => 'paid']);
        }
    }
}
