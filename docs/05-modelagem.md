# 5. Modelagem e diagramas

Os diagramas abaixo descrevem o escopo atual. São modelos de comunicação e não substituem a inspeção do código ou o esquema SQL. Mermaid pode ser visualizado no GitHub.

## 5.1 Casos de uso

```mermaid
flowchart LR
  Tutor([Tutor])
  Walker([DogWalker])
  subgraph Sistema["CasCão"]
    UC1((Cadastrar / autenticar))
    UC2((Gerenciar cães))
    UC3((Buscar profissionais por cidade))
    UC4((Consultar perfil))
    UC5((Solicitar passeio))
    UC6((Consultar histórico))
    UC7((Avaliar passeio concluído))
    UC8((Gerenciar disponibilidade))
    UC9((Responder solicitação))
    UC10((Iniciar passeio))
    UC11((Finalizar passeio))
  end
  Tutor --> UC1
  Tutor --> UC2
  Tutor --> UC3
  Tutor --> UC4
  Tutor --> UC5
  Tutor --> UC6
  Tutor --> UC7
  Walker --> UC1
  Walker --> UC4
  Walker --> UC6
  Walker --> UC8
  Walker --> UC9
  Walker --> UC10
  Walker --> UC11
```

## 5.2 Arquitetura de componentes

```mermaid
flowchart TB
  Client["Aplicativo Expo / React Native<br/>Android e Web"]
  Web["Nginx<br/>arquivos web compilados"]
  API["API REST<br/>Node.js + Express"]
  Auth["Middleware JWT / autorização"]
  Routes["Rotas de domínio<br/>auth · dogs · dogwalkers · walks"]
  DBLayer["Pool PostgreSQL / consultas parametrizadas"]
  DB[("PostgreSQL")]
  Client -->|"HTTP/JSON"| API
  Web -->|"entrega frontend"| Client
  API --> Auth
  Auth --> Routes
  Routes --> DBLayer
  DBLayer --> DB
```

## 5.3 Sequência — solicitação e aceite

```mermaid
sequenceDiagram
  actor T as Tutor
  participant UI as Aplicativo
  participant API as API Express
  participant DB as PostgreSQL
  actor D as DogWalker
  T->>UI: Preenche dados do passeio
  UI->>API: POST /api/walks (JWT)
  API->>API: Valida perfil e propriedade do cão
  API->>DB: Verifica disponibilidade/conflitos
  API->>DB: Insere passeio pendente
  DB-->>API: Identificador e registro
  API-->>UI: 201 / dados do passeio
  D->>UI: Consulta solicitações
  UI->>API: GET /api/walks/pending (JWT)
  API->>DB: Consulta pendências do DogWalker
  DB-->>API: Lista
  API-->>UI: Solicitações
  D->>UI: Aceita solicitação
  UI->>API: PUT /api/walks/:id/respond
  API->>API: Revalida disponibilidade e conflito
  API->>DB: Atualiza estado para aceito
  API-->>UI: Passeio atualizado
```

## 5.4 Atividade — ciclo do passeio

```mermaid
flowchart TD
  A([Início]) --> B[Tutor solicita passeio]
  B --> C{Dados válidos e cão pertence ao Tutor?}
  C -- Não --> X[Retornar erro]
  C -- Sim --> D{Disponibilidade e conflito válidos?}
  D -- Não --> X
  D -- Sim --> E[Registrar como pendente]
  E --> F{DogWalker responde}
  F -- Recusa --> G[Estado recusado]
  F -- Aceita --> H[Estado aceito]
  H --> I{Cancelamento permitido?}
  I -- Sim --> J[Estado cancelado]
  I -- Não --> K[DogWalker inicia]
  K --> L[Estado em andamento]
  L --> M[DogWalker finaliza]
  M --> N[Estado realizado]
  N --> O[Tutor registra avaliação]
  O --> P([Fim])
  G --> P
  J --> P
  X --> P
```

## 5.5 Estados

```mermaid
stateDiagram-v2
  [*] --> pendente
  pendente --> aceito: DogWalker aceita
  pendente --> recusado: DogWalker recusa
  pendente --> cancelado: cancelamento autorizado
  aceito --> em_andamento: DogWalker inicia
  aceito --> cancelado: cancelamento permitido
  em_andamento --> realizado: DogWalker finaliza
  realizado --> [*]
  recusado --> [*]
  cancelado --> [*]
```

## 5.6 Modelo conceitual de dados

```mermaid
erDiagram
  USUARIOS ||--o| TUTORES : especializa
  USUARIOS ||--o| DOGWALKERS : especializa
  TUTORES ||--o{ CAES : possui
  TUTORES ||--o{ PASSEIOS : solicita
  DOGWALKERS ||--o{ PASSEIOS : realiza
  DOGWALKERS ||--o{ DISPONIBILIDADES : define
  CAES ||--o{ PASSEIOS : participa
  PASSEIOS ||--o{ AVALIACOES : recebe
  USUARIOS ||--o{ AVALIACOES : autor
  USUARIOS ||--o{ AVALIACOES : destinatario
```

## 5.7 Implantação Docker

```mermaid
flowchart TB
  Browser["Navegador / dispositivo"]
  subgraph Compose["Docker Compose"]
    Web["web · Nginx :80"]
    API["api · Express :3000"]
    DB[("db · PostgreSQL :5432")]
    Volume[("volume cascao_pgdata")]
    Web --> API
    API --> DB
    DB --- Volume
  end
  Browser -->|"porta publicada 8080"| Web
  Browser -->|"API porta publicada 3000"| API
```

## 5.8 Observação sobre modelo de classes

O documento acadêmico anterior apresentava classes conceituais `Usuario`, `Tutor`, `DogWalker`, `Cao`, `Passeio`, `Avaliacao` e `Disponibilidade`. Na implementação atual, Tutor e DogWalker são perfis/tipos relacionados a `usuarios`, e não se deve presumir herança orientada a objetos no código JavaScript. O diagrama ER e as migrações SQL são a referência estrutural.
