# LavaSec · Gestão de pedidos

App mobile em React Native com Expo para a **Lavanderia LavaSec** cadastrar e acompanhar as ordens de serviço do balcão: quem deixou as roupas, qual serviço foi pedido, quanto custa, quando deve ficar pronto e em que etapa o pedido está.

## Sobre o projeto

**Tema:** controle de pedidos de uma lavanderia de bairro.

**Para quem:** atendentes e donos de lavanderias pequenas que ainda anotam os pedidos em papel ou planilha e precisam responder rápido quando o cliente pergunta "minha roupa já está pronta?".

**Por que este tema:** a LavaSec é uma lavanderia real, com identidade visual própria (logo, cores e fontes). O app usa essa identidade e resolve um problema concreto do dia a dia dela: saber, em poucos toques, quais pedidos estão atrasados, quais estão prontos para retirada e quanto há para receber.

**O que o app faz:**

- cadastra, lista, mostra, edita e exclui pedidos, com dados salvos no próprio celular;
- busca por cliente, telefone ou número do pedido e filtra por status;
- acompanha cada pedido em cinco etapas: Recebido → Lavando → Passando → Pronto → Entregue;
- calcula o valor pela tabela de preços (por peça ou por quilo);
- mostra um resumo com pedidos em andamento, atrasados, entregas do dia e valores;
- traz a página da LavaSec com endereço, rota no Google Maps, Instagram e tabela de preços.

## Telas

| Pedidos | Detalhes | Formulário |
| --- | --- | --- |
| ![Lista de pedidos](docs/prints/01-home.png) | ![Detalhes do pedido](docs/prints/02-order-details.png) | ![Formulário de pedido](docs/prints/03-order-form.png) |

| Validação | Resumo | A LavaSec |
| --- | --- | --- |
| ![Formulário com erros de validação](docs/prints/04-form-validation.png) | ![Resumo](docs/prints/05-stats.png) | ![A LavaSec](docs/prints/06-about.png) |

Os prints foram tirados do app instalado pelo APK. Os wireframes estão em [`docs/wireframes/`](docs/wireframes/).

## Como rodar

**Pré-requisitos:** Node.js 20 ou superior, npm e o app **Expo Go** no celular (ou um emulador Android).

```bash
git clone https://github.com/SEU-USUARIO/laundry-orders-app.git
cd laundry-orders-app
npm install
npx expo start
```

Leia o QR Code com o Expo Go (Android) ou com a câmera (iOS).

## Download do APK

**[Baixar o APK](LINK-DO-APK-AQUI)**

Para instalar no Android:

1. Abra o link no celular e baixe o arquivo `.apk`.
2. Toque no arquivo baixado. Se o Android pedir, permita a instalação de apps desta fonte.
3. Abra o app **LavaSec**. Ele funciona sem internet e sem o servidor do Expo.

O APK é gerado com EAS Build pelo perfil `preview` do `eas.json`:

```bash
eas build -p android --profile preview
```

## Navegação

O app usa React Navigation com um **stack navigator** na raiz e **abas inferiores** dentro dele.

```mermaid
flowchart LR
  subgraph Tabs["Abas"]
    Home["Pedidos<br/>HomeScreen"]
    Stats["Resumo<br/>StatsScreen"]
    About["A LavaSec<br/>AboutScreen"]
  end
  Home -- "card · { orderId }" --> Details["Detalhes<br/>OrderDetailsScreen"]
  Home -- "botão + · sem parâmetro" --> Form["Formulário<br/>OrderFormScreen"]
  Details -- "Editar · { orderId }" --> Form
  Details -- "Excluir (Alert) · goBack()" --> Home
```

| Rota | Tela | Recebe | Título |
| --- | --- | --- | --- |
| `MainTabs` → `Home` | `HomeScreen` | — | Pedidos |
| `MainTabs` → `Stats` | `StatsScreen` | — | Resumo |
| `MainTabs` → `About` | `AboutScreen` | — | A LavaSec |
| `OrderDetails` | `OrderDetailsScreen` | `orderId` (obrigatório) | Detalhes do pedido |
| `OrderForm` | `OrderFormScreen` | `orderId` (opcional) | Novo pedido / Editar pedido |

```jsx
// HomeScreen.js
navigation.navigate('OrderDetails', { orderId: item.id });

// OrderDetailsScreen.js
const { orderId } = route.params;
```

As telas recarregam os dados quando ganham foco, então voltar da edição mostra o pedido atualizado. Mais detalhes em [`docs/navigation-flow.md`](docs/navigation-flow.md).

## Estrutura de pastas

```
README.md
App.js                      ponto de entrada: fontes, splash e navegação
app.json                    nome, ícone, splash e android.package
eas.json                    perfil "preview" que gera o APK
assets/
  icon.png                  ícone do app
  adaptive-icon.png         ícone adaptável do Android
  splash.png                imagem da splash
  images/logo.png           logo da LavaSec (usada na tela A LavaSec)
docs/
  ado-2.md                  tema, wireframes e componentes
  ado-3.md                  navegação, lista, formulário e análise de UX
  data-model.md             modelo do dado
  navigation-flow.md        fluxo de navegação
  wireframes/               wireframes das 5 telas
  prints/                   prints do app instalado
src/
  components/               componentes reutilizáveis com props
    OrderCard.js            card do pedido na lista
    PrimaryButton.js        botão usado no formulário, detalhe e estados vazios
    EmptyState.js           mensagem de lista vazia ou de erro
    StatusBadge.js          etiqueta colorida de status
    StatusTimeline.js       linha do tempo das etapas
    StatusSelector.js       escolha do status no formulário
    FilterChip.js           filtro por status
    FormField.js            campo de texto com rótulo e mensagem de erro
    OptionCard.js           cartão de escolha do serviço
    InfoRow.js              linha de informação do detalhe
    StatCard.js             indicador do resumo
    FloatingActionButton.js botão flutuante de novo pedido
  constants/
    order-status.js         etapas do pedido, cores e ícones
    services.js             tabela de serviços e preços
    lavasec-info.js         endereço, Instagram e link do mapa
  navigation/
    AppNavigator.js         stack + abas
  screens/
    HomeScreen.js           lista com busca e filtro
    OrderDetailsScreen.js   detalhe, avançar status, editar e excluir
    OrderFormScreen.js      criar e editar
    StatsScreen.js          resumo (tela livre)
    AboutScreen.js          página da LavaSec (tela livre)
  storage/
    order-storage.js        único arquivo que acessa o AsyncStorage
  theme/
    colors.js               cores da marca
    spacing.js              espaçamentos, raios, sombra e área de toque
    typography.js           fontes e tamanhos
  utils/
    format.js               moeda, telefone, datas e máscaras
    validate-order.js       regras de validação do formulário
```

## Persistência

Os pedidos são salvos com `@react-native-async-storage/async-storage`, como um array em JSON na chave `@laundry-orders:orders`. Todo acesso fica em [`src/storage/order-storage.js`](src/storage/order-storage.js), e as telas só chamam as funções dele:

| Função | O que faz |
| --- | --- |
| `getOrders()` | lê o array salvo (ou `[]`) |
| `saveOrders(orders)` | grava o array inteiro |
| `getOrderById(orderId)` | busca um pedido |
| `createOrder(orderData)` | gera `id`, número sequencial e datas, e salva |
| `updateOrder(orderId, changes)` | altera um pedido e atualiza `updatedAt` |
| `deleteOrder(orderId)` | remove um pedido |

Formato de um registro (detalhado em [`docs/data-model.md`](docs/data-model.md)):

```json
{
  "id": "1765224000000",
  "code": 42,
  "customerName": "Mariana Souza",
  "customerPhone": "11987654321",
  "serviceType": "washAndIron",
  "quantity": 12,
  "status": "washing",
  "dueDate": "2026-12-10",
  "notes": "Mancha de vinho na manga direita",
  "totalPrice": 84,
  "createdAt": "2026-12-08T14:30:00.000Z",
  "updatedAt": "2026-12-08T15:10:00.000Z"
}
```

Toda leitura e gravação nas telas fica dentro de `try/catch`. Se algo falhar, o usuário vê um `Alert` ou uma mensagem com o botão "Tentar de novo", e o app não fecha. Os dados continuam no aparelho depois que o app é fechado e aberto de novo.

## Decisões de interface

- **Cara de app, não de site:** abas inferiores com ícones, cabeçalho fixo com o título da tela, botão flutuante para a ação principal e cards no lugar de tabelas.
- **Identidade da LavaSec:** verde-azulado `#0E7C72`, fundos menta, League Spartan nos títulos e Figtree nos textos, as mesmas do material da lavanderia. Tudo centralizado em `src/theme/`.
- **Status sem depender só de cor:** cada etapa tem cor, ícone e nome. A linha do tempo no detalhe mostra o progresso, e o botão "Avançar para…" muda a etapa com um toque.
- **Prazo em linguagem natural:** "Entrega hoje", "Entrega amanhã" e "Atrasado 1 dia" (em vermelho) no lugar de só a data.
- **Formulário guiado:** campos em blocos, serviço escolhido por cartões com ícone e preço, máscaras de telefone e data, teclado adequado a cada campo, total calculado na hora, erro logo abaixo do campo e `Alert` de confirmação ao salvar.
- **Segurança contra engano:** excluir pede confirmação em um `Alert` com "Cancelar" e "Excluir".
- **Acessibilidade:** área de toque de 48 pt ou mais, `accessibilityLabel` no botão que só tem ícone, `accessibilityState` em chips e cartões selecionáveis, bom contraste entre texto e fundo e conteúdo dentro da safe area. A ação principal de cada tela fica na parte de baixo, ao alcance do polegar.

A análise completa está em [`docs/ado-3.md`](docs/ado-3.md).

## Referências

ESCUDELARIO, B.; PINHO, D. **React Native**: desenvolvimento de aplicativos mobile com React. São Paulo: Casa do Código, 2021.

EXPO. **Build APKs for Android Emulators and devices**. Disponível em: https://docs.expo.dev/build-reference/apk/. Acesso em: 8 dez. 2026.

REACT NATIVE. **FlatList**. Disponível em: https://reactnative.dev/docs/flatlist. Acesso em: 8 dez. 2026.

REACT NAVIGATION. **Passing parameters to routes**. Disponível em: https://reactnavigation.org/docs/params. Acesso em: 8 dez. 2026.

REACT NATIVE ASYNC STORAGE. **Usage**. Disponível em: https://react-native-async-storage.github.io/async-storage/docs/usage. Acesso em: 8 dez. 2026.

## Declaração de uso de IA

```
ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: planejamento do modelo de dados, dos wireframes e do fluxo de navegação a partir do tema e das regras definidas pelo autor.
Arquivos impactados: docs/data-model.md, docs/navigation-flow.md, docs/wireframes/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: geração do código dos componentes, do tema e das telas, seguindo a identidade visual da LavaSec fornecida pelo autor.
Arquivos impactados: src/components/, src/theme/, src/constants/, src/screens/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: geração do código da navegação com parâmetros, da lista com busca e filtro e da validação do formulário.
Arquivos impactados: src/navigation/AppNavigator.js, src/screens/HomeScreen.js, src/screens/OrderFormScreen.js, src/utils/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: geração da camada de persistência com AsyncStorage e do tratamento de erros nas telas.
Arquivos impactados: src/storage/order-storage.js, src/screens/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: configuração do app.json e do eas.json e redação dos relatórios e deste README.
Arquivos impactados: app.json, eas.json, assets/, docs/ado-2.md, docs/ado-3.md, README.md
```

Ficaram a cargo do autor: a escolha do tema e das regras de negócio da lavanderia, a identidade visual (logo, cores e fontes da LavaSec), a revisão do código gerado, os testes no celular, a geração do APK e a publicação do repositório.
