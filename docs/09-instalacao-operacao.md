# 9. Instalação, configuração e operação

## 9.1 Requisitos

- Docker Desktop com Docker Compose v2 (recomendado).
- Alternativa local: Node.js 20 ou superior e PostgreSQL 15 ou superior.
- Git para obter o repositório.

## 9.2 Docker Compose

Na raiz do repositório:

```bash
cp .env.example .env
```

Edite `.env`, definindo pelo menos `POSTGRES_PASSWORD` e `JWT_SECRET` fortes. Não use os exemplos em implantação pública.

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

Endereços padrão:
- Frontend web: http://localhost:8080
- Healthcheck da API: http://localhost:3000/health
- API: http://localhost:3000/api
- PostgreSQL no host: localhost:5433 (internamente, serviço `db:5432`).

Variáveis de porta e URL são descritas em `.env.example` e no README da raiz. Quando alterar a URL pública da API, reconstruir o frontend para incorporar `EXPO_PUBLIC_API_URL`.

## 9.3 Serviços

| Serviço | Imagem/construção | Porta host:container | Dependência |
|---|---|---|---|
| db | postgres:16-alpine | 5433:5432 | — |
| api | apps/api/Dockerfile | 3000:3000 | db saudável |
| web | cascao-app/Dockerfile + Nginx | 8080:80 | API saudável |

## 9.4 Comandos operacionais

```bash
# Ver estado
docker compose ps

# Acompanhar logs
docker compose logs -f api

# Parar sem apagar dados
docker compose down

# Reiniciar/reconstruir
docker compose up --build -d

# Apagar containers e volume (APAGA O BANCO)
docker compose down -v
```

## 9.5 Desenvolvimento local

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

Criar `cascao-app/.env` com `EXPO_PUBLIC_API_URL=http://localhost:3000/api`. Para dispositivo físico, substituir localhost pelo IP LAN do computador e permitir a porta da API no firewall. O dispositivo e o computador precisam estar na mesma rede.

## 9.6 Seed de demonstração

O README da raiz descreve execução:

```bash
docker compose exec api node src/db/seed.js
```

As contas de demonstração e senhas listadas no README são exclusivamente para ambiente de demonstração. Não manter essas credenciais em ambiente público.

## 9.7 Dados persistentes e migrações

O serviço API executa migrações SQL durante inicialização conforme configuração do container. Confirmar logs e tabela de controle de migrações. O volume `cascao_pgdata` persiste o banco entre reinicializações. Nunca executar `down -v` sem compreender a perda de dados.
