<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

/** Data master supplier (Tahap 6B). Hanya admin (dijaga rute). */
class SupplierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'contact' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:500'],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nama',
            'contact' => 'kontak',
            'address' => 'alamat',
            'note' => 'catatan',
        ];
    }

    /**
     * Data tervalidasi untuk SaveSupplier.
     *
     * Nilainya sama dengan validated(); hanya dibaca ulang dengan tipe yang jelas
     * (Tahap B7b, phpstan).
     *
     * @return array{name: string, contact: string|null, address: string|null, note: string|null}
     */
    public function supplierData(): array
    {
        return [
            'name' => $this->string('name')->toString(),
            'contact' => $this->filled('contact') ? $this->string('contact')->toString() : null,
            'address' => $this->filled('address') ? $this->string('address')->toString() : null,
            'note' => $this->filled('note') ? $this->string('note')->toString() : null,
        ];
    }
}
