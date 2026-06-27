<?php

namespace App\Actions\Property;

use App\Models\Property;
use Illuminate\Support\Facades\DB;

class DeletePropertyAction
{
    /**
     * Execute property delete, nullifying resident relationships.
     */
    public function execute(Property $property): void
    {
        DB::transaction(function () use ($property) {
            $property->residents()->update(['property_id' => null]);
            $property->delete();
        });
    }
}
