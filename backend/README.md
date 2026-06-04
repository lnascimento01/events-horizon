# EventHorizon

Painel de eventos mobile-first com Laravel 13, React 19, Sanctum e fluxo publico de lista por convite.

## Stack

- Laravel 13
- React 19.2
- Sanctum para autenticacao SPA
- MySQL 8.4
- Docker Compose

## Fluxos entregues

- Login e cadastro de usuarios com Sanctum
- Painel de eventos com destaque para o proximo evento
- Criacao e edicao de evento com:
  - nome
  - tipo pre-definido ou outro
  - telefone do organizador
  - data obrigatoria
  - horario opcional
  - convite visual opcional com preview
- Gestao de evento separada da tela de edicao com:
  - adicionar convidados-base
  - gerar link individual
  - abrir compartilhamento no WhatsApp
  - listar nomes confirmados
- Link publico do convidado com:
  - identificacao apenas por telefone BR
  - cache local do telefone por link
  - adicao automatica de nomes
  - exclusao de nomes ja salvos
  - classificacao por associado/convidado e adulto/crianca

## Subir com Docker

Com o Docker Desktop ligado:

```bash
docker compose up --build
```

Aplicacao:

- http://localhost:8000

Banco MySQL:

- host: `127.0.0.1`
- porta: `3307`
- database: `eventhorizon`
- user: `eventhorizon`
- password: `eventhorizon`

## Usuario inicial

- email: `admin@eventhorizon.local`
- senha: `password`

## Estrutura principal

- `app/Http/Controllers/Api`: endpoints da autenticacao, eventos e convites
- `app/Http/Requests`: validacoes isoladas por fluxo
- `app/Http/Resources`: saida padronizada da API
- `app/Services/InvitationLinkService.php`: geracao dos links e share de WhatsApp
- `resources/js`: SPA React
- `resources/css/app.css`: identidade visual customizada do produto
