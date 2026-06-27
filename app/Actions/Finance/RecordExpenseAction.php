<?php

namespace App\Actions\Finance;

use App\Models\Expense;
use Carbon\Carbon;

class RecordExpenseAction
{
    /**
     * Record an operational expense.
     *
     * @param array $data
     * @return Expense
     */
    public function execute(array $data): Expense
    {
        return Expense::create([
            'title' => $data['title'],
            'amount' => $data['amount'],
            'description' => $data['description'] ?? null,
            'expense_date' => $data['expense_date'] ?? Carbon::now(),
            'approved_by' => $data['approved_by'] ?? null,
        ]);
    }
}
