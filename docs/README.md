# Documentação de Engenharia de Software — CasCão

**Projeto:** CasCão — Plataforma de intermediação de serviços de DogWalker  
**Versão documental:** 1.0 (17/12/2026)  
**Repositório:** [cascao-appVF](https://github.com/Eduardogmaas/cascao-appVF)  
**Branch documentada:** `feat/monorepo-api-docker`

Esta documentação consolida a proposta acadêmica anterior (Projeto Integrador 2026, IFPR Campus Cascavel), a evolução do escopo e a implementação atualmente presente nesta branch. A documentação não substitui a validação do código em execução.

## Índice

1. [Visão geral, escopo e premissas](01-visao-geral.md)
2. [Requisitos funcionais e não funcionais](02-requisitos.md)
3. [Regras de negócio](03-regras-de-negocio.md)
4. [Arquitetura e componentes](04-arquitetura.md)
5. [Modelagem e diagramas](05-modelagem.md)
6. [Banco de dados](06-banco-de-dados.md)
7. [API REST](07-api.md)
8. [Segurança e privacidade](08-seguranca.md)
9. [Instalação, configuração e operação](09-instalacao-operacao.md)
10. [Testes, qualidade e rastreabilidade](10-testes-e-rastreabilidade.md)
11. [Limitações, riscos e evolução](11-limitacoes-e-evolucao.md)

## Como interpretar os estados

- **Implementado no código:** existe implementação identificada no repositório.
- **Validado:** há evidência de execução bem-sucedida do teste correspondente.
- **Planejado/futuro:** não integra o produto atual ou depende de evolução.

Não se deve interpretar a existência de um endpoint ou arquivo como prova de que o fluxo foi validado em ambiente real. Resultados de CI devem ser registrados em 10-testes-e-rastreabilidade.md após a execução completa.

## Fontes de consolidação

- Documento anterior: *CasCão — Plataforma de Intermediação de Serviços de DogWalker*, Projeto Integrador 2026, 24 páginas.
- Artigo acadêmico anterior em formato SBC (arquivo `main(1).tex` e PDF `main.pdf`).
- Código e configuração versionados nesta branch, especialmente `README.md`, `docker-compose.yml`, `apps/api/src` e migrações SQL.
- Decisões de escopo e resultados de auditoria discutidos durante a evolução do projeto.

## Convenções

Os diagramas são escritos em Mermaid para permanecerem versionáveis. Podem ser visualizados diretamente no GitHub ou exportados para SVG/PNG. A documentação deve ser atualizada quando contratos da API, regras, esquema SQL ou infraestrutura forem alterados.
