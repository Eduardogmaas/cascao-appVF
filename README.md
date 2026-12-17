# CasCão — monorepo

Aplicativo Expo (Android/Web), API REST Node.js/Express e PostgreSQL. O frontend original foi preservado em `cascao-app/`; o backend fica em `apps/api/`.

## Requisitos

- Docker Desktop + Docker Compose v2 (recomendado).
- Para desenvolvimento local: Node.js 20+ e PostgreSQL 15+.

## Inicialização completa

1. Copie `.env.example` para `.env`.
2. Altere `POSTGRES_PASSWORD` e `JWT_SECRET` para valores fortes (JWT com pelo menos 32 caracteres).
3. Execute:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

Acesse o app web em http://localhost:8080, a API em http://localhost:3000/health e o PostgreSQL em localhost:5432. Os dados persistem no volume `cascao_pgdata`.

## Contas de demonstração

Após iniciar os serviços, execute:

```bash
docker compose exec api node src/db/seed.js
```

- Tutor: tutor@cascao.com / 123456
- DogWalker: dogwalker@cascao.com / 123456

Contas demonstrativas devem ser removidas ou ter suas senhas alteradas antes de implantação pública.

## Desenvolvimento local

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run dev:api
```

Em outro terminal:

```bash
cd cascao-app
npm install
npx expo start
```

Para testar no celular físico, configure `EXPO_PUBLIC_API_URL` com o IP LAN do computador, por exemplo `http://192.168.0.10:3000/api`. Não use localhost no celular. Libere a porta 3000 no firewall.

## Estrutura

- `cascao-app/`: aplicativo Expo original (Android e Web).
- `apps/api/`: API REST, autenticação JWT, validação Zod, autorização por perfil e migrações SQL.
- `docker-compose.yml`: frontend web, API e PostgreSQL com healthchecks e volume persistente.

## Rotas

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET/POST/DELETE /api/dogs` (JWT; tutor)
- `GET /api/dogwalkers/search?lat=&lng=&raioKm=`
- `GET /api/dogwalkers/:id`
- `POST /api/walks`, `GET /api/walks/history`, `GET /api/walks/pending`
- `PUT /api/walks/:id/respond` (decision: accept/reject)
- `PUT /api/walks/:id/start`, `finish`, `cancel`
- `POST /api/walks/:id/review`

As respostas seguem `{ ok: true, data: ... }`; erros seguem `{ ok: false, message }`.

## Segurança e operação

Não versione `.env`, credenciais, tokens ou dados pessoais reais. A API usa bcrypt, JWT, Helmet, CORS configurável, rate limit no login/cadastro, consultas parametrizadas, validação de entrada e verificação de propriedade/perfil. Antes de produção, configure HTTPS, backups, política de retenção, logs/monitoramento e gestão de segredos. O fluxo operacional de verificação documental de DogWalkers, pagamentos e notificações ainda exige implementação.
