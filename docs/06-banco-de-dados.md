# 6. Banco de dados

## 6.1 Tecnologia e migrações

O banco é PostgreSQL. No Docker Compose é utilizada a imagem `postgres:16-alpine`. A API usa o driver `pg` e um pool de conexões. O esquema é criado/evoluído por scripts SQL em `apps/api/src/db/migrations`.

Migrações identificadas:
1. `001_initial.sql`: tabelas principais, restrições, índices, triggers e extensão `pgcrypto`.
2. `002_city_and_availability.sql`: evolução de cidade e disponibilidade.
3. `003_default_availability.sql`: disponibilidade inicial padrão.

A execução efetiva de cada migração deve ser confirmada na tabela de controle mantida pelo migrador e nos logs de inicialização.

## 6.2 Entidades e atributos

| Tabela | Finalidade | Campos/constraints relevantes |
|---|---|---|
| `usuarios` | Dados comuns e autenticação | UUID, nome, e-mail único, hash da senha, telefone, cidade obrigatória, tipo tutor/dogwalker, timestamps. |
| `tutores` | Perfil Tutor | `usuario_id` como PK/FK para `usuarios`, exclusão em cascata. |
| `dogwalkers` | Perfil profissional | `usuario_id`, área de atuação, experiência, preço-base não negativo, nota média entre 0 e 5. |
| `caes` | Animais cadastrados | Tutor, nome, raça, porte (pequeno/médio/grande), idade, nível de energia e restrições. |
| `disponibilidades` | Disponibilidade semanal | DogWalker, dia da semana, indicador disponível; unicidade por profissional/dia. |
| `passeios` | Solicitações e serviços | Tutor, DogWalker, cão, data, hora, duração positiva, local, status, exclusividade e valor. |
| `avaliacoes` | Feedback entre participantes | Passeio, autor, destinatário, nota 1–5, comentário; unicidade passeio/autor e autor diferente do destinatário. |

## 6.3 Relacionamentos

- Usuário pode ter perfil Tutor ou DogWalker, conforme seu tipo.
- Tutor possui vários cães.
- Tutor solicita vários passeios.
- DogWalker realiza vários passeios e define vários registros de disponibilidade.
- Cada passeio referencia um Tutor, um DogWalker e um cão.
- Um passeio pode receber avaliações dos participantes, respeitando a restrição de uma avaliação por autor.

## 6.4 Integridade e índices

O esquema utiliza chaves primárias UUID, chaves estrangeiras, `CHECK`, `UNIQUE` e índices para cidade/tipo, histórico por tutor/profissional, solicitações pendentes, avaliações por destinatário e disponibilidade por profissional.

Triggers identificadas na migração inicial:
- Atualização automática de `atualizado_em` em usuários e passeios.
- Atualização da nota média do DogWalker após inserção de avaliação.

## 6.5 Persistência e backup

O serviço `db` monta o volume Docker `cascao_pgdata`. `docker compose down` preserva o volume; `docker compose down -v` o remove e apaga os dados persistidos. Antes de remover volumes, realizar backup quando houver dados que devam ser preservados.

Exemplo de backup (com serviço em execução):

```bash
docker compose exec -T db pg_dump -U cascao cascao > backup-cascao.sql
```

O usuário, banco e senha reais devem corresponder às variáveis do ambiente. Testar restauração é necessário antes de confiar no backup.

## 6.6 Dados legados

A documentação anterior descreve registros demonstrativos e dados mantidos no AsyncStorage local (`@cascao:data-v1`). Dados criados em dispositivos/navegadores específicos não estão necessariamente no Git. Não existe garantia de migração automática desses dados para o PostgreSQL. Exportar do dispositivo antigo antes de limpar armazenamento ou desinstalar o aplicativo.
