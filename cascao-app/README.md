# CasCão 🐾

Aplicativo de intermediação de serviços de DogWalker (React Native + Expo).
Roda **no navegador** e no Android, com o mesmo código.

## Rodar no navegador (recomendado)

```bash
npm install
npm run web
```

O navegador abre em http://localhost:8081. O app aparece em uma coluna do tamanho de um celular.

> Se a porta 8081 estiver ocupada, o Expo pergunta se pode usar outra. Responda `y`.

## Modo demonstração

Por padrão `USE_MOCK = true` (`src/constants/config.js`). Nesse modo **não precisa de backend**:
tudo (contas, cães, passeios, avaliações) fica salvo no navegador e sobrevive a recarregar a página.

Contas de teste (senha `123456`), com botão de acesso rápido na tela de login:

| Perfil    | E-mail                 |
|-----------|------------------------|
| Tutor     | tutor@cascao.com       |
| DogWalker | dogwalker@cascao.com   |

### Roteiro de teste do fluxo completo

1. Entre como **Tutor** → aba **Buscar** → filtre/ordene → abra um DogWalker (escolha **Carlos Eduardo**).
2. **Agendar passeio** → escolha o cão, data, horário e local. Teste o switch de **exclusividade** (+R$ 15).
3. Aba **Passeios**: o pedido aparece como "Aguardando resposta". Clique em **Sair**.
4. Entre como **DogWalker** → aba **Solicitações** → **Aceitar** (ou recusar).
5. Aba **Passeios** → **Iniciar** → **Finalizar** o passeio.
6. Saia e entre como **Tutor** de novo → **Passeios** → **Avaliar DogWalker**.
7. Na busca, a nota do DogWalker foi atualizada (RN06) e a avaliação aparece no perfil.

Para testar a RN05 (passeios simultâneos), crie dois pedidos no mesmo dia e horário e aceite os dois como DogWalker.

Botão **Restaurar dados de demonstração** na tela de login volta tudo ao estado inicial.

## Usar o backend real

1. Suba o `cascao-api` (porta 3000).
2. Em `src/constants/config.js`: `USE_MOCK = false` e `API_URL` com o endereço da API.

> A integração das telas com a API real (busca, passeios, avaliações) ainda será feita; hoje só o
> login/cadastro já tem a chamada real preparada em `src/services/authService.js`.

## Estrutura

```
App.js                       ponto de entrada (centraliza o app no navegador)
src/
├── navigation/              Auth, Tutor (abas) e DogWalker (abas)
├── screens/{auth,tutor,dogwalker}/
├── components/              botão, campos, chips, estrelas, cards, formulário de avaliação
├── context/                 AuthContext (sessão) e DataContext (dados do modo demo)
├── services/                api, authService, walkService, locationService
├── constants/               config, tema, status
└── utils/                   alert (web + mobile), validadores, datas
```
