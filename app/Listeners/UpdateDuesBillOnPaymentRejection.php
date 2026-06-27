<?php

namespace App\Listeners;

use App\Events\PaymentRejected;
use App\Models\DuesBill;

class UpdateDuesBillOnPaymentRejection
{
    /**
     * Handle the event.
     */
    public function handle(PaymentRejected $event): void
    {
        $payment = $event->payment;
        if ($payment->dues_bill_id) {
            DuesBill::where('id', $payment->dues_bill_id)->update(['status' => 'unpaid']);
        }
    }
}
