# 7. API REST

## 7.1 Convenções

- Base local: `http://localhost:3000/api`.
- Protocolo: HTTP/JSON em desenvolvimento; produção deve usar HTTPS.
- Rotas privadas recebem JWT no cabeçalho `Authorization: Bearer <token>`.
- Sucesso: `{ "ok": true, "data": ... }`.
- Erro: `{ "ok": false, "message": "..." }`.
- Healthcheck: `GET /health`.

## 7.2 Endpoints identificados

| Método | Caminho | Acesso/uso |
|---|---|---|
| POST | `/api/auth/register` | Cadastro Tutor ou DogWalker |
| POST | `/api/auth/login` | Autenticação |
| GET | `/api/dogs` | Tutor autenticado lista cães |
| POST | `/api/dogs` | Tutor cadastra cão |
| DELETE | `/api/dogs/:id` | Tutor remove cão próprio, sujeito a vínculos |
| GET | `/api/dogwalkers` | Busca por cidade conforme perfil autenticado |
| GET | `/api/dogwalkers/:id` | Consulta perfil profissional |
| GET | `/api/dogwalkers/availability` | DogWalker consulta disponibilidade |
| PUT | `/api/dogwalkers/availability` | DogWalker atualiza disponibilidade |
| POST | `/api/walks` | Tutor solicita passeio |
| GET | `/api/walks/history` | Histórico conforme identidade/perfil |
| GET | `/api/walks/pending` | DogWalker consulta pendências |
| PUT | `/api/walks/:id/respond` | DogWalker aceita ou recusa |
| PUT | `/api/walks/:id/start` | DogWalker inicia |
| PUT | `/api/walks/:id/finish` | DogWalker finaliza |
| PUT | `/api/walks/:id/cancel` | Participante autorizado cancela |
| POST | `/api/walks/:id/review` | Registra avaliação após conclusão |

## 7.3 Observações de contrato

A tabela é um catálogo inicial derivado do README e das rotas do backend. Parâmetros exatos, schemas de corpo, códigos HTTP e exemplos de resposta devem ser mantidos sincronizados com `apps/api/src/routes/*.js`. Antes de publicar documentação OpenAPI definitiva, extrair e conferir cada schema diretamente dos handlers.

## 7.4 Exemplo de autenticação

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "tutor@example.com",
  "senha": "senha-de-exemplo"
}
```

O retorno contém os dados necessários à sessão e o token JWT, conforme implementação atual. Nunca registrar tokens ou senhas reais em exemplos, issues ou logs.

## 7.5 Erros esperados

- 400: entrada ausente ou inválida.
- 401: token ausente/inválido ou credencial não autenticada.
- 403: perfil sem autorização para a operação.
- 404: recurso não encontrado ou não acessível ao usuário.
- 409: conflito de estado, disponibilidade ou exclusividade, quando aplicável.
- 500: falha inesperada no servidor.

Os códigos efetivos devem ser confirmados em cada handler; a lista é uma referência de categorias, não uma garantia de que todos os casos já estejam mapeados uniformemente.
