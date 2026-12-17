# 11. Limitações, riscos e evolução

## 11.1 Limitações conhecidas

- Busca por cidade, sem geolocalização, raio ou ordenação por distância.
- Sem rastreamento de localização durante o passeio.
- Sem pagamento integrado; negociação direta entre as partes.
- Sem verificação documental, antecedentes ou painel administrativo.
- Sem chat e notificações push.
- Sem mecanismo de mediação de conflitos, seguro ou garantia de serviço.
- Compatibilidade e desempenho precisam de testes em dispositivos e navegadores-alvo.
- Dados legados do AsyncStorage podem permanecer apenas no dispositivo antigo; não há importação automática.
- A execução de testes e o status de implantação devem ser atualizados com evidências da CI.

## 11.2 Riscos

| Risco | Impacto | Mitigação sugerida |
|---|---|---|
| Profissionais sem verificação | Confiança e segurança dos usuários | Processo administrativo/documental futuro e termos claros |
| Dados locais não migrados | Perda de histórico legado | Exportação manual antes de limpar dados |
| Conflitos de agenda | Falha operacional | Regras centralizadas na API e testes concorrentes |
| Exposição de credenciais | Comprometimento de contas | Segredos fortes, HTTPS, rotação e rate limit |
| Indisponibilidade do banco | Interrupção do serviço | Backups, healthchecks e plano de recuperação |
| Pagamento externo | Disputas entre as partes | Comunicação explícita de que a plataforma não intermedeia pagamento |

## 11.3 Evoluções possíveis

1. Geolocalização opcional e busca por raio, com consentimento e minimização de dados.
2. Verificação documental e moderação.
3. Notificações push.
4. Chat entre participantes.
5. Pagamentos integrados, somente após análise jurídica, operacional e de segurança.
6. Painel administrativo e trilha de auditoria.
7. Cancelamento/remarcação com política formal e regras de reembolso (se houver pagamento futuro).
8. Testes unitários, integração, concorrência e segurança mais abrangentes.
9. Especificação OpenAPI/Swagger gerada a partir dos contratos reais.
10. Observabilidade, métricas, logs estruturados e alertas.

## 11.4 Critério de evolução

Toda nova funcionalidade deve atualizar requisitos, regras de negócio, diagramas, esquema de dados, API, testes e este registro de limitações. Requisitos antigos não devem ser reativados implicitamente sem decisão de escopo.
