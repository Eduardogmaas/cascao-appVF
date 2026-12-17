# 4. Arquitetura e componentes

## 4.1 Visão arquitetural

A solução utiliza arquitetura cliente-servidor em três camadas lógicas: frontend, API REST e banco relacional. A branch documentada organiza o projeto como monorepo.

- **Frontend:** Expo/React Native, preservado em `cascao-app/`; compilação web servida por Nginx no Compose.
- **Backend:** Node.js com Express, em `apps/api/`.
- **Persistência:** PostgreSQL 16 no ambiente Docker.
- **Autenticação:** bcryptjs para hash de senha e JSON Web Token para sessões.
- **Infraestrutura:** Docker Compose coordena banco, API e aplicação web.

## 4.2 Componentes

| Componente | Responsabilidade |
|---|---|
| Aplicativo Expo | Interface dos perfis Tutor e DogWalker; envia requisições HTTP para API. |
| API Express | Autenticação, validação, autorização, regras de negócio e respostas. |
| Middleware JWT | Verifica token e disponibiliza identidade/perfil ao controlador de rota. |
| Rotas auth/dogs/dogwalkers/walks | Agrupam operações por domínio. |
| Camada PostgreSQL (`pg`) | Pool de conexões e consultas parametrizadas. |
| Migrações SQL | Criam e evoluem esquema do banco de forma versionada. |
| PostgreSQL | Armazena usuários, perfis, cães, disponibilidade, passeios e avaliações. |
| Nginx | Entrega os artefatos web produzidos pelo Expo. |

## 4.3 Organização relevante do repositório

```text
/
├── cascao-app/                 # Frontend Expo (Android/Web)
├── apps/
│   └── api/
│       ├── src/
│       │   ├── db/              # pool, migrações e seed
│       │   ├── middleware/      # autenticação e erros
│       │   ├── routes/          # auth, dogs, dogwalkers, walks
│       │   └── server.js
│       └── Dockerfile
├── scripts/
│   └── functional-smoke.mjs
├── .github/workflows/
│   └── cascao-ci.yml
├── docker-compose.yml
├── .env.example
└── docs/
```

## 4.4 Comunicação

O frontend realiza chamadas HTTP para endpoints sob `/api`. O token JWT é enviado nas operações protegidas. A API valida a entrada, verifica o perfil e a propriedade dos recursos, aplica as regras e consulta/atualiza PostgreSQL. As respostas JSON seguem envelope de sucesso ou erro descrito em [API REST](07-api.md).

## 4.5 Decisões arquiteturais

- Monorepo mantém frontend e backend versionados no mesmo repositório.
- O banco é acessado pela API, não diretamente pelo cliente.
- As migrações SQL são a fonte versionada do esquema.
- A API centraliza regras críticas para que não dependam apenas da interface.
- A configuração por ambiente permite separar endereços/segredos de desenvolvimento e implantação.

## 4.6 Implantação lógica

O Compose declara três serviços: `db`, `api` e `web`. O serviço API depende do healthcheck do banco; o web depende da saúde da API. O volume `cascao_pgdata` persiste os dados do PostgreSQL.
