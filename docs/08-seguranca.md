# 8. Segurança e privacidade

## 8.1 Controles presentes no backend

- Hash de senhas com bcryptjs.
- Autenticação por JWT e middleware de proteção.
- Verificação de perfil para restringir rotas Tutor/DogWalker.
- Verificação de propriedade de recursos, como cães e passeios.
- Consultas parametrizadas por meio do driver PostgreSQL.
- Helmet para cabeçalhos HTTP.
- CORS configurável por variável de ambiente.
- Rate limit em rotas de autenticação/cadastro.
- Validação de entrada com Zod nas rotas aplicáveis.
- Restrições de integridade e transações para operações sensíveis.

A presença do controle no código não substitui testes de segurança nem auditoria independente.

## 8.2 Segredos e configuração

- Manter `.env` fora do Git.
- Usar `.env.example` somente com valores ilustrativos.
- Gerar `JWT_SECRET` forte, exclusivo por ambiente, com pelo menos 32 caracteres aleatórios conforme README.
- Alterar credenciais demonstrativas antes de qualquer exposição pública.
- Não compartilhar logs contendo tokens, e-mails ou dados pessoais.
- Restringir acesso ao banco; não expor PostgreSQL publicamente sem necessidade.

## 8.3 LGPD e dados pessoais

O sistema trata nome, e-mail, telefone, cidade e informações relacionadas aos cães e passeios. O projeto deve adotar finalidade explícita, minimização, controle de acesso, retenção adequada e canal para solicitações dos titulares.

A proposta anterior previa localização; como GPS não integra o escopo atual, não se deve declarar coleta de coordenadas pela versão documentada. A cidade cadastrada é dado de perfil e deve ser protegida como dado pessoal contextual.

Antes de operação real, definir:
- controlador e operadores de dados;
- aviso de privacidade e bases legais;
- prazos de retenção e descarte;
- processo de atendimento aos titulares;
- plano de resposta a incidentes;
- backups protegidos e controle de acesso.

## 8.4 Limites de segurança conhecidos

Não há verificação documental de DogWalkers, checagem de antecedentes, mediação de disputas, seguro, pagamento protegido ou monitoramento de localização. Esses limites precisam ser comunicados aos usuários caso o sistema seja disponibilizado fora de demonstração acadêmica.

## 8.5 Checklist antes de produção

- HTTPS e domínio configurados.
- Segredos gerenciados fora do repositório.
- Senhas de demonstração removidas.
- Política de backup e restauração testada.
- Logs sem credenciais ou dados excessivos.
- Rate limits e CORS revisados para o domínio real.
- Dependências auditadas e atualizadas.
- Testes de autorização horizontal/vertical executados.
- Política de privacidade e termos revisados.
