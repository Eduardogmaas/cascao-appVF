# 1. Visão geral, escopo e premissas

## 1.1 Propósito

O CasCão é uma aplicação que aproxima tutores de cães e profissionais que oferecem serviços de passeio (DogWalkers). O sistema oferece cadastro, descoberta de profissionais por cidade, gestão de cães, disponibilidade, solicitação e acompanhamento do ciclo administrativo do passeio, histórico e avaliações.

A motivação original, registrada no Projeto Integrador 2026, considera a dificuldade de tutores em encontrar profissionais e a necessidade de os profissionais apresentarem seus serviços e reputação. O estudo de viabilidade anterior foi qualitativo e não incluiu pesquisa de campo; essa limitação permanece válida.

## 1.2 Objetivo

Disponibilizar um fluxo digital para que um Tutor encontre um DogWalker na mesma cidade, solicite um passeio para um cão cadastrado e acompanhe a resposta e a conclusão do serviço. O DogWalker administra sua disponibilidade e responde às solicitações.

## 1.3 Atores

| Ator | Responsabilidades no escopo atual |
|---|---|
| Tutor | Cadastrar-se, autenticar-se, cadastrar cães, buscar profissionais, solicitar/cancelar passeio, consultar histórico e avaliar após conclusão. |
| DogWalker | Cadastrar-se, autenticar-se, manter perfil e disponibilidade, consultar solicitações, aceitar/recusar, iniciar/finalizar passeio e consultar histórico. |
| Administrador | Não há painel administrativo implementado. Verificação documental e moderação são possibilidades futuras. |

## 1.4 Escopo funcional atual

- Cadastro e login de Tutor e DogWalker.
- Cidade obrigatória no cadastro.
- Cadastro, consulta e remoção de cães pelo Tutor.
- Busca de DogWalkers limitada à mesma cidade do Tutor.
- Perfil profissional com cidade, área de atuação, experiência, preço-base e avaliações.
- Disponibilidade semanal.
- Solicitação e resposta a passeios.
- Cancelamento, início e finalização, sujeitos às regras de estado e autorização.
- Histórico para os dois perfis.
- Avaliação após passeio realizado.
- Cálculo de valor pela API, com adicional documentado para exclusividade.

## 1.5 Fora do escopo atual

- GPS, cálculo de distância, geocodificação e rastreamento em tempo real.
- Pagamento ou carteira dentro do aplicativo.
- Verificação de documentos e selo de profissional verificado.
- Chat interno.
- Notificações push.
- Aplicativo iOS como alvo validado.
- Painel administrativo.
- Confirmação de identidade ou antecedentes.

O pagamento é combinado diretamente entre Tutor e DogWalker. O valor exibido no passeio não significa cobrança ou liquidação financeira pela plataforma.

## 1.6 Plataformas e público

O projeto foi concebido para Android e navegador web (demonstração/prototipação). O frontend usa Expo/React Native. A compatibilidade efetiva deve ser confirmada por testes nos dispositivos e navegadores definidos para entrega.

## 1.7 Premissas e restrições

- A aplicação depende de conexão de rede para consumir a API.
- A API e o banco precisam estar disponíveis para operações persistentes.
- A busca atual usa cidade cadastrada, não coordenadas.
- Os dados antigos que existiam apenas no AsyncStorage de instalações individuais não são automaticamente migrados para PostgreSQL.
- O projeto foi desenvolvido em contexto acadêmico, com escopo de MVP.
