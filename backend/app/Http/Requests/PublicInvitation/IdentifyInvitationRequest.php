<?php

namespace App\Http\Requests\PublicInvitation;

use App\Support\BrazilPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class IdentifyInvitationRequest extends FormRequest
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
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! BrazilPhone::isValid($this->input('phone'))) {
                $validator->errors()->add('phone', 'Informe um telefone BR valido.');
            }
        });
    }
}
