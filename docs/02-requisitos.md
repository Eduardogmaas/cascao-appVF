# 2. Requisitos funcionais e não funcionais

Os requisitos abaixo descrevem o comportamento do produto presente nesta branch. A numeração RF/RNF é uma consolidação documental atual; códigos RF01–RF19 do documento acadêmico anterior foram preservados como referência histórica, mas seu conteúdo não deve ser confundido com o escopo implementado.

## 2.1 Requisitos funcionais

| Código | Requisito | Ator | Situação |
|---|---|---|---|
| RF01 | Criar conta como Tutor ou DogWalker, informando dados obrigatórios e cidade. | Ambos | Implementado no código |
| RF02 | Autenticar por e-mail e senha e receber credencial JWT. | Ambos | Implementado no código |
| RF03 | Cadastrar, listar e remover cães associados ao Tutor autenticado. | Tutor | Implementado no código |
| RF04 | Consultar DogWalkers da mesma cidade do Tutor. | Tutor | Implementado no código |
| RF05 | Consultar perfil público do DogWalker, incluindo informações profissionais, preço e avaliações. | Ambos | Implementado no código |
| RF06 | Consultar e atualizar disponibilidade semanal. | DogWalker | Implementado no código |
| RF07 | Solicitar passeio para cão pertencente ao Tutor, com data, horário, duração, local e opção de exclusividade. | Tutor | Implementado no código |
| RF08 | Consultar solicitações pendentes recebidas. | DogWalker | Implementado no código |
| RF09 | Aceitar ou recusar solicitação. | DogWalker | Implementado no código |
| RF10 | Cancelar passeio permitido pelas transições de estado. | Tutor/DogWalker | Implementado no código |
| RF11 | Iniciar passeio aceito. | DogWalker | Implementado no código |
| RF12 | Finalizar passeio em andamento. | DogWalker | Implementado no código |
| RF13 | Consultar histórico de passeios conforme perfil. | Ambos | Implementado no código |
| RF14 | Registrar avaliação de passeio concluído, respeitando unicidade por autor e passeio. | Participantes autorizados | Implementado no código |
| RF15 | Exibir média de avaliações do DogWalker. | Ambos | Implementado no código |
| RF16 | Verificar conflitos de horários e exclusividade no servidor. | API | Implementado no código |

## 2.2 Requisitos não funcionais

| Código | Requisito | Critério/observação |
|---|---|---|
| RNF01 | Segurança de credenciais | Senhas armazenadas como hash bcrypt; nunca em texto puro. |
| RNF02 | Autenticação | Rotas privadas protegidas por JWT. |
| RNF03 | Autorização | Operações verificam perfil e vínculo de propriedade dos recursos. |
| RNF04 | Persistência | Dados transacionais mantidos em PostgreSQL. |
| RNF05 | Integridade | Chaves estrangeiras, restrições CHECK/UNIQUE e transações no banco. |
| RNF06 | Portabilidade de ambiente | Serviços empacotados com Docker Compose; execução local requer Node.js e PostgreSQL. |
| RNF07 | Manutenibilidade | Frontend, API, migrações e infraestrutura separados em diretórios próprios. |
| RNF08 | Compatibilidade | Frontend Expo para Android e Web; matriz real de versões/dispositivos deve ser validada. |
| RNF09 | Configurabilidade | Segredos, portas, CORS e URL pública da API configurados por variáveis de ambiente. |
| RNF10 | Tratamento de erros | Respostas HTTP padronizadas no formato `ok/data` ou `ok/message`. |

## 2.3 Requisitos históricos não incluídos no MVP

| Código antigo | Requisito da proposta anterior | Situação atual |
|---|---|---|
| RF10 antigo | Rastreamento em tempo real | Fora do escopo |
| RF13 antigo | Push notifications | Futuro |
| RF14 antigo | Chat | Futuro |
| RF17 antigo | Pagamento in-app | Removido do escopo |
| RF18 antigo | Painel administrativo/verificação | Futuro |
| RF05 antigo | Busca por proximidade/raio | Substituída por busca por cidade |
| RF06 antigo | Ordenação por distância/preço/porte | Não assumir integralmente implementado; revisar interface atual |

## 2.4 Restrições

- A busca depende da cidade textual cadastrada.
- Não há garantia de disponibilidade comercial 24/7 nem SLA de 99%; metas do documento acadêmico anterior não são compromissos operacionais.
- Desempenho, acessibilidade e compatibilidade devem ser medidos antes de declarar conformidade.
- Não há integração financeira.
