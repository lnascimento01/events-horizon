<?php

namespace App\Http\Requests\Event;

use App\Support\BrazilPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreEventRequest extends FormRequest
{
    private const DEFAULT_INVITE_IMAGE_MAX_KB = 5120;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'organizer_phone' => BrazilPhone::normalize($this->string('organizer_phone')->toString()),
            'event_type' => $this->filled('event_type') ? $this->input('event_type') : null,
            'event_type_other' => $this->filled('event_type_other') ? $this->input('event_type_other') : null,
            'event_time' => $this->filled('event_time') ? $this->input('event_time') : null,
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'event_type' => ['nullable', Rule::in(array_keys(config('event-types')))],
            'event_type_other' => ['nullable', 'string', 'max:255'],
            'organizer_phone' => ['required', 'string'],
            'event_date' => ['required', 'date'],
            'event_time' => ['nullable', 'date_format:H:i'],
            'invite_image' => ['nullable', 'image', 'max:'.$this->inviteImageMaxKilobytes()],
        ];
    }

    public function messages(): array
    {
        return [
            'invite_image.image' => 'Envie uma imagem valida para o convite.',
            'invite_image.max' => sprintf(
                'Envie uma imagem de ate %d MB para o convite.',
                $this->inviteImageMaxMegabytes()
            ),
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! BrazilPhone::isValid($this->input('organizer_phone'))) {
                $validator->errors()->add('organizer_phone', 'Informe um telefone BR valido.');
            }

            if ($this->input('event_type') === 'outro' && ! $this->filled('event_type_other')) {
                $validator->errors()->add('event_type_other', 'Descreva o tipo do evento quando selecionar outro.');
            }
        });
    }

    private function inviteImageMaxKilobytes(): int
    {
        return (int) config('uploads.event_invite_max_kb', self::DEFAULT_INVITE_IMAGE_MAX_KB);
    }

    private function inviteImageMaxMegabytes(): int
    {
        return (int) ceil($this->inviteImageMaxKilobytes() / 1024);
    }
}
