<!DOCTYPE html>
<html lang="pt-BR">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>404 | EventHorizon</title>
        <style>
            :root {
                color-scheme: dark;
                --pink: #ff4fd8;
                --orange: #ff8744;
                --yellow: #ffe45c;
                --night: #0f0b1a;
                --night-soft: #211937;
                --cream: #fff9ef;
            }
            * { box-sizing: border-box; }
            body {
                margin: 0;
                min-height: 100vh;
                display: grid;
                place-items: center;
                padding: 24px;
                color: var(--cream);
                font-family: Arial, sans-serif;
                background:
                    radial-gradient(circle at top left, rgba(255, 79, 216, 0.22), transparent 32%),
                    radial-gradient(circle at bottom right, rgba(255, 135, 68, 0.16), transparent 30%),
                    linear-gradient(180deg, #120d1f 0%, var(--night) 100%);
            }
            .card {
                width: min(100%, 720px);
                padding: 32px;
                border: 1px solid rgba(255,255,255,0.12);
                border-radius: 28px;
                background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04));
                text-align: center;
            }
            img {
                width: 132px;
                height: 132px;
                border-radius: 28px;
                box-shadow: 0 0 45px rgba(255, 79, 216, 0.22);
            }
            p { color: rgba(255,249,239,0.78); line-height: 1.6; }
            .eyebrow { color: var(--yellow); letter-spacing: .18em; text-transform: uppercase; font-size: 12px; font-weight: bold; }
            h1 { margin: 12px 0; font-size: clamp(36px, 6vw, 62px); line-height: 1; }
            a {
                display: inline-block;
                margin-top: 10px;
                padding: 14px 20px;
                border-radius: 999px;
                color: var(--cream);
                text-decoration: none;
                background: linear-gradient(135deg, var(--pink), var(--orange));
            }
        </style>
    </head>
    <body>
        <section class="card">
            <img alt="EventHorizon" src="{{ asset('brand/eventhorizon-icon.png') }}">
            <p class="eyebrow">Rota fora do lineup</p>
            <h1>404</h1>
            <p>Essa pagina saiu do mapa do festival. Volte para o painel e siga a operacao pelo backstage oficial do EventHorizon.</p>
            <a href="{{ url('/') }}">Voltar ao painel</a>
        </section>
    </body>
</html>
