<?php

namespace App\Http\Requests\Document;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDocumentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return in_array(auth()->user()->role, ['admin', 'sekretaris']);
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'document_number' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'document_date' => ['required', 'date'],
            'type' => ['required', 'string', 'in:surat_masuk,surat_keluar,notulen_rapat,surat_edaran'],
            
            'notulen_meeting_date' => ['required_if:type,notulen_rapat', 'nullable', 'date'],
            'notulen_attendees' => ['required_if:type,notulen_rapat', 'nullable', 'string'],
            'notulen_notes' => ['required_if:type,notulen_rapat', 'nullable', 'string'],
        ];
    }
}
