<?php

namespace App\Http\Requests\PublicInvitation;

use App\Support\BrazilPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreGuestEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => BrazilPhone::normalize($this->string('phone')->toString()),
        ]);
    }

    public function rules(): array
    {
        return [
            'phone' => ['required', 'string'],
            'guest_name' => ['required', 'string', 'max:255'],
            'guest_type' => ['required', Rule::in(['associate', 'guest'])],
            'age_group' => ['required', Rule::in(['adult', 'child'])],
            'child_age' => ['nullable', 'integer', 'min:0', 'max:17'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! BrazilPhone::isValid($this->input('phone'))) {
                $validator->errors()->add('phone', 'Informe um telefone BR valido.');
            }

            if ($this->input('age_group') === 'child' && ! $this->filled('child_age')) {
                $validator->errors()->add('child_age', 'A idade e obrigatoria para criancas.');
            }
        });
    }
}
