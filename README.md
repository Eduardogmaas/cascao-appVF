# CasCão — monorepo

Aplicativo Expo (Android/Web), API REST Node.js/Express e PostgreSQL. O frontend original foi preservado em `cascao-app/`; o backend fica em `apps/api/`.

## Requisitos

- Docker Desktop + Docker Compose v2 (recomendado).
- Para desenvolvimento local: Node.js 20+ e PostgreSQL 15+.

## Inicialização com Docker

1. Copie `.env.example` para `.env`.
2. Altere `POSTGRES_PASSWORD` e `JWT_SECRET` para valores fortes (JWT com pelo menos 32 caracteres).
3. Execute:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

Acesse o app web em http://localhost:8080, a API em http://localhost:3000/health e o PostgreSQL em localhost:5433. As portas podem ser alteradas por `WEB_PORT`, `API_PORT` e `DB_PORT` no arquivo `.env`; se mudar a porta pública da API, ajuste também `EXPO_PUBLIC_API_URL`. Os dados do PostgreSQL persistem no volume `cascao_pgdata`.

### Serviços do Docker Compose

- **db:** PostgreSQL 16 Alpine, volume persistente e healthcheck com `pg_isready`.
- **api:** Node.js 22 Alpine, API Express na porta 3000. Aguarda o banco ficar saudável, executa as migrações SQL e inicia o servidor. Healthcheck em `/health`.
- **web:** compila o Expo para web e serve os arquivos estáticos por Nginx na porta 8080. A URL pública da API é configurada em tempo de build por `EXPO_PUBLIC_API_URL`.

Para parar sem apagar os dados: `docker compose down`. Para apagar também o banco persistido: `docker compose down -v` (isso elimina os registros; use com cuidado).

## Contas de demonstração

Após iniciar os serviços, execute:

```bash
docker compose exec api node src/db/seed.js
```

- Tutor: `tutor@cascao.com` / senha `123456`
- DogWalker: `dogwalker@cascao.com` / senha `123456`

As contas são apenas para demonstração. Altere as senhas ou remova-as antes de qualquer implantação pública.

## Desenvolvimento local

```bash
cp .env.example .env
# A API local lê POSTGRES_DB/POSTGRES_USER/POSTGRES_PASSWORD do .env e conecta em localhost:5432 por padrão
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

Para executar o Expo localmente, crie também `cascao-app/.env` com `EXPO_PUBLIC_API_URL=http://localhost:3000/api`. Para testar no celular físico, use nesse arquivo o IP LAN do computador, por exemplo `EXPO_PUBLIC_API_URL=http://192.168.0.10:3000/api`; não use localhost no celular. Libere a porta 3000 no firewall e inclua a origem web do Expo em `CORS_ORIGIN`.

## Funcionalidades ligadas à API

- Cadastro e login de tutor e DogWalker, com cidade obrigatória.
- Cadastro, listagem e remoção dos cães do tutor.
- Listagem de DogWalkers da mesma cidade do tutor; não há busca por GPS, distância ou geocodificação nesta versão.
- Perfil do DogWalker com cidade, área de atuação, experiência, preço base e avaliações.
- Disponibilidade semanal do DogWalker (dias úteis ativos por padrão), validada pela API tanto na solicitação quanto no aceite.
- Solicitação, aceite/recusa, cancelamento, início e finalização de passeios, com validação de propriedade e transições permitidas.
- Conflitos de horário são verificados no servidor: passeios comuns podem coincidir conforme a regra da interface; um passeio exclusivo impede sobreposição com outros passeios confirmados.
- O valor é calculado pela API a partir do preço-base cadastrado e da duração, com adicional fixo de R$ 15,00 para exclusividade.
- Histórico dos dois perfis, incluindo solicitações recusadas pelo DogWalker, e avaliações após a conclusão.

O preço é apenas uma informação do passeio. **Não há processamento de pagamentos no aplicativo**: tutor e DogWalker combinam o pagamento diretamente entre si. Verificação documental e notificações push também ficam para trabalhos futuros.

## Rotas principais

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET/POST/DELETE /api/dogs` (JWT; tutor)
- `GET /api/dogwalkers` (JWT; DogWalkers da mesma cidade do tutor)
- `GET /api/dogwalkers/:id`
- `GET/PUT /api/dogwalkers/availability` (JWT; DogWalker)
- `POST /api/walks`, `GET /api/walks/history`, `GET /api/walks/pending`
- `PUT /api/walks/:id/respond` (decision: accept/reject)
- `PUT /api/walks/:id/start`, `finish`, `cancel`
- `POST /api/walks/:id/review`

As respostas seguem `{ ok: true, data: ... }`; erros seguem `{ ok: false, message }`.

## Dados anteriores do DataContext

O inventário dos registros demonstrativos definidos no DataContext anterior está em `LEGACY_DATA_EXPORT.txt`. Registros adicionais criados em instalações locais eram mantidos no AsyncStorage do respectivo navegador/celular, na chave `@cascao:data-v1`; eles não são armazenados no GitHub e precisam ser exportados do dispositivo antes de limpar os dados do app. A nova versão usa UUIDs do PostgreSQL, portanto IDs locais antigos não devem ser enviados diretamente à API.

## Segurança e operação

Não versione `.env`, credenciais, tokens ou dados pessoais reais. A API usa bcrypt, JWT, Helmet, CORS configurável, rate limit no login/cadastro, consultas parametrizadas, validação de entrada, verificação de propriedade/perfil e bloqueio transacional para evitar conflitos de reservas exclusivas. Antes de produção, configure HTTPS, backups, política de retenção, logs/monitoramento e gestão de segredos.
