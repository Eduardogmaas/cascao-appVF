# Matriz de rastreabilidade

Esta matriz liga requisito, regra, componente e evidência de teste. Ela é inicial e deve ser refinada quando a execução de CI e a inspeção completa dos handlers forem concluídas.

| Requisito | Regra | Componente principal | Cenário de teste |
|---|---|---|---|
| RF01 | RN01–RN02 | `routes/auth.js` | Cadastro por tipo e cidade obrigatória |
| RF02 | RN01 | `routes/auth.js`, middleware JWT | Login e acesso autenticado |
| RF03 | RN03, RN17 | `routes/dogs.js` | CRUD limitado ao Tutor proprietário |
| RF04–RF05 | RN02 | `routes/dogwalkers.js` | Busca por cidade e perfil |
| RF06 | RN05 | `routes/dogwalkers.js` | Alterar/consultar disponibilidade |
| RF07 | RN04–RN05, RN13–RN14 | `routes/walks.js` | Solicitar passeio válido e rejeitar conflito |
| RF08–RF09 | RN06, RN08 | `routes/walks.js` | Lista pendente, aceite e recusa |
| RF10–RF12 | RN07, RN09–RN10 | `routes/walks.js` | Cancelar/iniciar/finalizar conforme estado |
| RF13 | RN16 | `routes/walks.js` | Histórico isolado por perfil |
| RF14–RF15 | RN11–RN12 | `routes/walks.js`, trigger SQL | Avaliação e média |
| RF16 | RN14 | `routes/walks.js` | Sobreposição e exclusividade |

## Evidências pendentes

- URL da execução completa do workflow GitHub Actions.
- Commit SHA avaliado.
- Logs de migração.
- Saída do smoke test.
- Testes manuais em Android físico e navegadores.
- Testes de segurança e concorrência.
