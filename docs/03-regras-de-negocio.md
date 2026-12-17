# 3. Regras de negócio

As regras consolidam o comportamento observado no código e as decisões atualizadas do projeto. Regras herdadas do documento anterior que foram substituídas estão explicitamente identificadas.

| Código | Regra |
|---|---|
| RN01 | Todo usuário pertence a um tipo: `tutor` ou `dogwalker`. |
| RN02 | A cidade é obrigatória no cadastro e é utilizada como critério da busca de profissionais. |
| RN03 | Um Tutor só pode consultar/gerenciar cães vinculados à própria conta. |
| RN04 | Um passeio só pode ser solicitado por Tutor autenticado e para cão pertencente a esse Tutor. |
| RN05 | O DogWalker selecionado deve pertencer à cidade considerada pela busca e estar disponível no dia solicitado; a API também revalida a disponibilidade no aceite. |
| RN06 | Apenas DogWalker pode aceitar ou recusar uma solicitação recebida. |
| RN07 | Apenas o DogWalker associado ao passeio pode iniciar e finalizar o serviço. |
| RN08 | A solicitação começa no estado `pendente`; a resposta do profissional conduz a `aceito` ou `recusado`. |
| RN09 | Um passeio aceito pode ser iniciado, passando a `em_andamento`; somente o passeio em andamento pode ser finalizado, passando a `realizado`. |
| RN10 | O cancelamento é permitido apenas nas situações previstas pelas validações da API; não se deve cancelar passeio já concluído ou em andamento. |
| RN11 | A avaliação exige passeio concluído e participação/autorização do usuário; a restrição única impede mais de uma avaliação por autor para o mesmo passeio. |
| RN12 | A nota do DogWalker é mantida como média das avaliações recebidas, com atualização por trigger no PostgreSQL. |
| RN13 | O valor é calculado no servidor com base no preço-base e na duração, acrescido de R$ 15,00 para exclusividade, conforme a implementação descrita no README. |
| RN14 | Passeios comuns podem coincidir conforme a regra de capacidade; passeio marcado como exclusivo não pode sobrepor outro passeio confirmado. A API é a autoridade final para essa validação. |
| RN15 | A exclusividade representa uma condição comercial/operacional, não um pagamento processado pela plataforma. |
| RN16 | O histórico não deve ser interpretado como agenda de rastreamento; não há GPS nem acompanhamento de localização em tempo real. |
| RN17 | Um cão que possui passeio vinculado não pode ser removido enquanto a integridade referencial impedir a exclusão. |

## 3.1 Máquina de estados do passeio

Estados persistidos: `pendente`, `aceito`, `em_andamento`, `realizado`, `recusado` e `cancelado`.

Transições válidas documentadas:

- `pendente → aceito` ou `pendente → recusado`: resposta do DogWalker.
- `pendente → cancelado`: cancelamento autorizado antes da aceitação.
- `aceito → em_andamento`: início pelo DogWalker.
- `aceito → cancelado`: quando permitido pelas validações de cancelamento.
- `em_andamento → realizado`: finalização pelo DogWalker.

Não se deve inferir que remarcação está disponível na versão atual apenas porque aparecia no documento acadêmico anterior. A implementação e seus endpoints devem ser a fonte de verdade.

## 3.2 Regras substituídas da proposta anterior

- A proposta original previa verificação documental obrigatória antes de listar profissionais; isso não está implementado.
- A busca por proximidade e a priorização por distância foram substituídas por busca por cidade.
- A proposta antiga descrevia passeio simultâneo como escolha do DogWalker e exclusividade por valor adicional; a implementação atual verifica conflitos no servidor e aplica bloqueio quando há exclusividade.
- O pagamento in-app foi removido; não existe checkout, carteira ou repasse.
- Histórico e cancelamento devem seguir o comportamento efetivo das rotas atuais, não descrições antigas.
