<?php

namespace App\Http\Requests\Konsumen;

use App\Enums\DeliveryMethod;
use App\Models\SystemParameter;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreTextileSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $minWeight = (int) SystemParameter::getValue('min_pickup_weight_grams', 3000);
        $weight = (int) $this->input('estimated_weight_grams', 0);

        if ($this->input('delivery_method') === 'dropoff' || ($weight > 0 && $weight < $minWeight)) {
            $this->merge([
                'delivery_method' => DeliveryMethod::SELF_DROPOFF->value,
            ]);
        }

        if ($this->input('delivery_method') === DeliveryMethod::SELF_DROPOFF->value) {
            $this->merge([
                'pickup_address' => null,
                'pickup_latitude' => null,
                'pickup_longitude' => null,
                'pickup_schedule' => null,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'textile_category_id' => ['required', 'integer', 'exists:textile_categories,id'],
            'delivery_method' => ['required', Rule::enum(DeliveryMethod::class)],
            'estimated_weight_grams' => ['required', 'integer', 'min:500', 'max:100000'],
            'sorting_hub_id' => [
                Rule::requiredIf(fn () => $this->input('delivery_method') === DeliveryMethod::SELF_DROPOFF->value),
                'nullable',
                'integer',
                'exists:sorting_hubs,id',
            ],
            'pickup_address' => [
                Rule::requiredIf(fn () => $this->input('delivery_method') === DeliveryMethod::PICKUP->value),
                'nullable',
                'string',
                'min:10',
                'max:500',
            ],
            'pickup_latitude' => ['nullable', 'numeric'],
            'pickup_longitude' => ['nullable', 'numeric'],
            'pickup_schedule' => [
                Rule::requiredIf(fn () => $this->input('delivery_method') === DeliveryMethod::PICKUP->value),
                'nullable',
                'string',
                'max:50',
            ],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($this->input('delivery_method') === DeliveryMethod::PICKUP->value) {
                    $minWeight = (int) SystemParameter::getValue('min_pickup_weight_grams', 3000);
                    $weight = (int) $this->input('estimated_weight_grams', 0);

                    if ($weight < $minWeight) {
                        $minKg = number_format($minWeight / 1000, 1);
                        $validator->errors()->add(
                            'estimated_weight_grams',
                            "Metode Penjemputan Kurir memerlukan berat minimal {$minWeight} gram ({$minKg} kg). Gunakan metode Antar Mandiri ke Sorting Hub untuk berat di bawah batas tersebut."
                        );
                    }
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'textile_category_id.required' => 'Pilih jenis kategori tekstil terlebih dahulu.',
            'delivery_method.required' => 'Pilih metode penyerahan tekstil.',
            'delivery_method.Illuminate\Validation\Rules\Enum' => 'Metode penyerahan tidak valid.',
            'estimated_weight_grams.required' => 'Masukkan estimasi berat paket tekstil.',
            'estimated_weight_grams.min' => 'Berat minimal penyerahan adalah 500 gram (0,5 kg).',
            'sorting_hub_id.required' => 'Pilih lokasi Sorting Hub tujuan untuk antar mandiri.',
            'pickup_address.required' => 'Alamat penjemputan wajib diisi untuk layanan pickup kurir.',
            'pickup_address.min' => 'Alamat penjemputan terlalu singkat, sertakan patokan atau detail jalan.',
            'pickup_schedule.required' => 'Pilih jadwal tanggal dan sesi penjemputan kurir.',
            'photo.image' => 'File bukti tekstil harus berupa gambar (JPG, PNG, atau WEBP).',
            'photo.max' => 'Ukuran foto maksimal 3 MB.',
        ];
    }
}