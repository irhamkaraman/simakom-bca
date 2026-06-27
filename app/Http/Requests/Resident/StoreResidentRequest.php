<?php

namespace App\Http\Requests\Resident;

use Illuminate\Foundation\Http\FormRequest;

class StoreResidentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Protected by middleware, but allow here
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'nik' => ['required', 'string', 'size:16', 'unique:residents,nik'],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['required', 'string', 'in:aktif,pindah,meninggal'],
            'is_head_of_family' => ['required', 'boolean'],
            'family_card_number' => ['required', 'string', 'size:16'],
            'gender' => ['required', 'string', 'in:laki-laki,perempuan'],
            'property_id' => ['nullable', 'exists:properties,id'],
            'email' => ['nullable', 'email', 'max:255', 'unique:users,email'],
            'username' => ['nullable', 'string', 'alpha_num', 'min:3', 'max:50', 'unique:users,username'],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['nullable', 'string', 'in:warga,admin,bendahara,sekretaris,pimpinan'],
        ];
    }
}
