<!DOCTYPE html>
<html lang="pt-BR">
    <head>
        @php
            $appName = 'EventHorizon';
            $description = 'Plataforma premium para gestao de eventos, convites e backstage com energia de festival.';
            $url = rtrim(config('app.url', url('/')), '/');
            $icon = asset('brand/eventhorizon-icon.png');
            $favicon16 = asset('brand/favicon-16x16.png');
            $favicon32 = asset('brand/favicon-32x32.png');
            $favicon48 = asset('brand/favicon-48x48.png');
            $appleTouch = asset('brand/apple-touch-icon.png');
            $ogImage = asset('brand/og-image.png');
            $twitterImage = asset('brand/twitter-card.png');
            $eventInviteMaxKb = (int) config('uploads.event_invite_max_kb', 5120);
        @endphp
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="application-name" content="{{ $appName }}">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="{{ $appName }}">
        <meta name="description" content="{{ $description }}">
        <meta name="format-detection" content="telephone=no">
        <meta name="msapplication-config" content="{{ asset('browserconfig.xml') }}">
        <meta name="msapplication-TileColor" content="#0f0b1a">
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0f0b1a">
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff9ef">

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $appName }}">
        <meta property="og:title" content="{{ $appName }}">
        <meta property="og:description" content="{{ $description }}">
        <meta property="og:url" content="{{ $url }}">
        <meta property="og:image" content="{{ $ogImage }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">

        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $appName }}">
        <meta name="twitter:description" content="{{ $description }}">
        <meta name="twitter:image" content="{{ $twitterImage }}">

        <link rel="canonical" href="{{ $url }}">
        <link rel="icon" href="{{ asset('brand/favicon.ico') }}" sizes="any">
        <link rel="icon" type="image/png" sizes="16x16" href="{{ $favicon16 }}">
        <link rel="icon" type="image/png" sizes="32x32" href="{{ $favicon32 }}">
        <link rel="icon" type="image/png" sizes="48x48" href="{{ $favicon48 }}">
        <link rel="apple-touch-icon" sizes="180x180" href="{{ $appleTouch }}">
        <link rel="manifest" href="{{ asset('site.webmanifest') }}">

        <title>{{ $appName }}</title>
        <script>
            window.EventHorizonConfig = @json([
                'uploads' => [
                    'eventInviteMaxKb' => $eventInviteMaxKb,
                    'eventInviteMaxBytes' => $eventInviteMaxKb * 1024,
                    'eventInviteMaxLabel' => ceil($eventInviteMaxKb / 1024).' MB',
                ],
            ]);
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body>
        <div id="app"></div>
    </body>
</html>
