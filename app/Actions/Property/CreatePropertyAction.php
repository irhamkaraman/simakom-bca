<?php

namespace App\Actions\Property;

use App\Models\Property;
use App\DTOs\Property\PropertyData;
use Illuminate\Support\Facades\DB;

class CreatePropertyAction
{
    /**
     * Execute property creation in transaction boundary.
     */
    public function execute(PropertyData $dto): Property
    {
        return DB::transaction(function () use ($dto) {
            return Property::create([
                'block' => $dto->block,
                'number' => $dto->number,
                'status' => $dto->status,
                'owner_name' => $dto->owner_name,
                'owner_phone' => $dto->owner_phone,
                'electricity_meter' => $dto->electricity_meter,
                'water_meter' => $dto->water_meter,
                'surface_area' => $dto->surface_area,
                'building_area' => $dto->building_area,
                'notes' => $dto->notes,
            ]);
        });
    }
}
