<?php

namespace App\Services;

use App\Models\EventInvitation;
use App\Support\BrazilPhone;
use Illuminate\Support\Str;

class InvitationLinkService
{
    public function generateToken(): string
    {
        return (string) Str::lower(Str::ulid());
    }

    public function invitationUrl(EventInvitation $invitation): string
    {
        return rtrim(config('app.frontend_url', config('app.url')), '/').'/convite/'.$invitation->invite_token;
    }

    public function eventImageUrl(EventInvitation $invitation): ?string
    {
        $imageUrl = $invitation->event->invite_image_url;

        if (! $imageUrl) {
            return null;
        }

        if (str_starts_with($imageUrl, 'http://') || str_starts_with($imageUrl, 'https://')) {
            return $imageUrl;
        }

        return rtrim(config('app.frontend_url', config('app.url')), '/').'/'.ltrim($imageUrl, '/');
    }

    public function whatsappText(EventInvitation $invitation): string
    {
        $lines = [
            '🎉🌽 ARRAIÁ DA AAPH 2026 🌽🎉',
            '',
            'Ocê tá convidado para a festança mais animada do ano!',
            '',
            'Vista seu traje caipira, reúna a família e venha aproveitar uma tarde cheia de alegria, comidas típicas, brincadeiras e muita diversão!',
            '',
            '📅 Data: 11 de julho',
            '🕐 Horário: A partir das 14h',
            '📍 Local: Churrasqueira 1 e 4 da AAPH',
            '',
            '✨ Teremos:',
            '',
            '🔥 Quentão',
            '🌰 Pinhão',
            '🥟 Pastéis',
            '🎯 Brincadeiras para crianças',
            '🎁 Brindes',
            '🎟 Bingo com premiações',
            '🎶 Muito forró, animação e diversão para toda a família',
            '',
            '👨‍👩‍👧‍👦 Associados:',
            'Entrada gratuita',
            '',
            '🎫 Convidados:',
            'R$ 20,00 por pessoa',
            '',
            '📋 Importante:',
            'Para melhor organização do evento, informe previamente o nome e a idade dos convidados.',
            '',
            '🌽 Venha celebrar conosco e fazer parte dessa grande festa!',
            'Esperamos você para uma tarde inesquecível de confraternização, amizade e muita alegria!',
            '',
            '✨ AAPH – Associação dos Amigos do Parque Hípico ✨',
            '',
            '"Quem não vem pro Arraiá da AAPH perde a melhor festa junina do pedaço!"',
            '',
            sprintf('👤 Convite destinado a: %s', $invitation->guest_name),
            sprintf('🔗 Confirme sua lista aqui: %s', $this->invitationUrl($invitation)),
        ];

        if ($this->eventImageUrl($invitation)) {
            $lines[] = sprintf('🖼 Arte do evento: %s', $this->eventImageUrl($invitation));
        }

        return implode("\n", $lines);
    }

    public function whatsappShareUrl(EventInvitation $invitation): string
    {
        $phone = BrazilPhone::normalize($invitation->guest_phone);
        $text = rawurlencode($this->whatsappText($invitation));

        return sprintf('https://wa.me/55%s?text=%s', $phone, $text);
    }
}
