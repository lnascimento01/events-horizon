<?php

namespace App\Http\Requests\Event;

use App\Support\BrazilPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'guest_phone' => BrazilPhone::normalize($this->string('guest_phone')->toString()),
        ]);
    }

    public function rules(): array
    {
        return [
            'guest_name' => ['required', 'string', 'max:255'],
            'guest_phone' => ['required', 'string'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! BrazilPhone::isValid($this->input('guest_phone'))) {
                $validator->errors()->add('guest_phone', 'Informe um telefone BR valido.');
            }
        });
    }
}
