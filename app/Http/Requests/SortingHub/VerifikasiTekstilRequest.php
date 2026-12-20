<?php
namespace App\Http\Requests\SortingHub;
use Illuminate\Foundation\Http\FormRequest;

class VerifikasiTekstilRequest extends FormRequest {
    public function authorize(): bool { return true; }
    public function rules(): array {
        return [
            'berat_aktual' => 'required|numeric|min:0.1',
            'catatan_tambahan' => 'nullable|string',
        ];
    }
}
