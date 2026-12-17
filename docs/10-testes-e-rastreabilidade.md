# 10. Testes, qualidade e rastreabilidade

## 10.1 Estratégia

A qualidade deve ser verificada em camadas:

1. **Validação estática:** revisão de código, lint/format quando configurados e inspeção de configuração.
2. **Build:** instalação de dependências e construção das imagens frontend/API.
3. **Integração:** API conectada ao PostgreSQL e migrações aplicadas.
4. **Smoke funcional:** fluxo ponta a ponta com dados isolados.
5. **Regressão:** reexecução após alterações em rotas, regras ou esquema.
6. **Segurança:** autorização, validação, rate limit e acesso indevido.

## 10.2 Testes funcionais previstos no script

O arquivo `scripts/functional-smoke.mjs` cobre o fluxo principal:
- cadastro de Tutor e DogWalker;
- login;
- busca por cidade e isolamento de profissionais de outra cidade;
- cadastro de cão;
- atualização e consulta de disponibilidade;
- solicitação de passeio;
- consulta de pendências;
- aceite, início e finalização;
- consulta de histórico;
- avaliação e prevenção de avaliação duplicada;
- consulta de perfil/nota;
- bloqueio de exclusão de cão com passeio vinculado;
- rejeição de operações incompatíveis com o perfil.

A existência do script significa que o cenário foi automatizado, não que tenha passado. O resultado deve ser preenchido somente após a execução da etapa correspondente no GitHub Actions.

## 10.3 Matriz de rastreabilidade inicial

| Requisito | Regra associada | Evidência/teste |
|---|---|---|
| RF01–RF02 | RN01–RN02 | Cadastro e login no smoke test |
| RF03 | RN03, RN17 | Cadastro/listagem e exclusão de cão |
| RF04–RF05 | RN02 | Busca por cidade e perfil |
| RF06 | RN05 | Atualização/consulta de disponibilidade |
| RF07 | RN04, RN13–RN14 | Solicitação e validações no servidor |
| RF08–RF09 | RN06, RN08 | Pendências e resposta |
| RF10–RF12 | RN07, RN09–RN10 | Cancelamento/início/finalização |
| RF13 | RN16 | Histórico por perfil |
| RF14–RF15 | RN11–RN12 | Avaliação, duplicidade e nota média |
| RF16 | RN14 | Cenários de conflito e exclusividade |

## 10.4 Registro de execução

| Verificação | Evidência atual | Resultado |
|---|---|---|
| Instalação npm na pipeline | Etapa de instalação da CI reportada como concluída | Sucesso reportado |
| `node --test` da API | Comando terminou sem erro, mas não foram identificados arquivos próprios de testes unitários no diretório da API | Não equivale a cobertura unitária |
| Build e subida Docker | Pipeline criada; última informação disponível indicava execução em andamento | A confirmar |
| Healthcheck API/Web | Aguardando execução na última consulta | A confirmar |
| Smoke funcional | Script criado; execução ainda não confirmada | A confirmar |
| Migrações | Etapa de verificação prevista na pipeline | A confirmar |

**Atenção:** não marcar o projeto como aprovado em testes até que o workflow conclua com sucesso as etapas de build, healthcheck, smoke test e confirmação das migrações. Registrar URL da execução, data, commit e conclusão nesta seção.

## 10.5 Critérios mínimos de aceite

- [ ] Instalação reproduzível a partir do README.
- [ ] Todas as migrações aplicadas em banco limpo.
- [ ] Healthcheck da API responde.
- [ ] Frontend web é servido.
- [ ] Tutor e DogWalker conseguem cadastrar e autenticar.
- [ ] Regras de propriedade e perfil são respeitadas.
- [ ] Fluxo de passeio chega a realizado.
- [ ] Avaliação é persistida e não pode ser duplicada pelo mesmo autor.
- [ ] Conflitos de exclusividade são rejeitados no servidor.
- [ ] Reinício dos containers preserva dados no volume.
