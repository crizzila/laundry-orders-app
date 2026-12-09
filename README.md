# LavaSec · Gestão de pedidos

App mobile em React Native com Expo para a **Lavanderia LavaSec** cadastrar e acompanhar as ordens de serviço do balcão: quem deixou as roupas, quais serviços foram pedidos, quanto custa, se já foi pago, quando deve ficar pronto e em que etapa o pedido está. Também gera **orçamentos em PDF** no modelo da LavaSec, prontos para enviar pelo WhatsApp.

## Sobre o projeto

**Tema:** controle de pedidos de uma lavanderia de bairro.

**Para quem:** atendentes e donos de lavanderias pequenas que ainda anotam os pedidos em papel ou planilha e precisam responder rápido quando o cliente pergunta "minha roupa já está pronta?".

**Por que este tema:** a LavaSec é uma lavanderia real, com identidade visual própria (logo, cores e fontes). O app usa essa identidade e resolve um problema concreto do dia a dia dela: saber, em poucos toques, quais pedidos estão atrasados, quais estão prontos para retirada e quanto há para receber.

**O que o app faz:**

- cadastra, lista, mostra, edita e exclui pedidos, com dados salvos no próprio celular;
- monta cada pedido com vários serviços de um catálogo de 22 itens em 5 categorias (roupas do dia a dia, sociais, cama e banho, tênis e tapetes, extras), cobrados por peça, par, jogo, kg ou m²;
- permite criar **categorias e serviços próprios** no app, ou lançar um **serviço avulso** só para aquele pedido;
- registra **detalhes de cada item** (cor, marca, modelo, tamanho e outros), por unidade ou para o item todo, e encontra o pedido pela busca ("adidas", "vermelho");
- anexa **fotos das peças** pela câmera ou pela galeria (opcional, até 6 por serviço), para reconhecer a peça e registrar como ela chegou;
- busca por cliente, telefone ou número do pedido e filtra por status;
- acompanha cada pedido em cinco etapas: Recebido → Lavando → Passando → Pronto → Entregue;
- registra **retirada no balcão ou coleta e entrega** (com endereço e taxa) e o **pagamento** (a receber ou pago via Pix, Dinheiro ou Cartão);
- **avisa o cliente no WhatsApp** com uma mensagem pronta para a etapa do pedido;
- copia a **chave Pix** da loja (ou uma mensagem pronta com ela) e envia o Pix no WhatsApp do cliente;
- gera **orçamentos em PDF** no modelo da LavaSec, envia pelo WhatsApp e transforma o orçamento aprovado em pedido;
- lista os **clientes** com histórico de pedidos, total gasto e atalhos para WhatsApp, ligação, novo pedido e novo orçamento;
- abre com uma saudação e o resumo do dia (em andamento, prontos, para hoje e atrasados);
- mostra um resumo com valores recebidos e a receber, formas de pagamento e serviços mais pedidos;
- traz a página da LavaSec com horário, "aberto agora", rota no Google Maps, Instagram e tabela de preços.

As mudanças feitas depois da ADO 3 estão explicadas em [`docs/melhorias-v2.md`](docs/melhorias-v2.md). A linha do tempo do projeto, com o motivo de cada etapa, está em [`docs/evolucao-do-projeto.md`](docs/evolucao-do-projeto.md).

## Telas

| Pedidos | Detalhes | Formulário |
| --- | --- | --- |
| ![Lista de pedidos](docs/prints/01-home.png) | ![Detalhes do pedido](docs/prints/02-order-details.png) | ![Formulário de pedido](docs/prints/03-order-form.png) |

| Validação | Resumo | A LavaSec |
| --- | --- | --- |
| ![Formulário com erros de validação](docs/prints/04-form-validation.png) | ![Resumo](docs/prints/05-stats.png) | ![A LavaSec](docs/prints/06-about.png) |

| Orçamentos | Orçamento | PDF gerado |
| --- | --- | --- |
| ![Lista de orçamentos](docs/prints/07-quotes.png) | ![Detalhe do orçamento](docs/prints/08-quote-details.png) | ![PDF do orçamento](docs/prints/09-quote-pdf.png) |

| Clientes | Cliente |  |
| --- | --- | --- |
| ![Clientes](docs/prints/10-clients.png) | ![Detalhe do cliente](docs/prints/11-client-details.png) |  |

Os prints foram tirados do app instalado pelo APK. Os wireframes estão em [`docs/wireframes/`](docs/wireframes/), e um exemplo de orçamento gerado pelo app está em [`docs/images/orcamento-exemplo.pdf`](docs/images/orcamento-exemplo.pdf).

## Como rodar

**Pré-requisitos:** Node.js 20 ou superior, npm e o app **Expo Go** no celular (ou um emulador Android).

```bash
git clone https://github.com/crizzila/laundry-orders-app.git
cd laundry-orders-app
npm install
npx expo start
```

Leia o QR Code com o Expo Go (Android) ou com a câmera (iOS).

## Download do APK

**[Baixar o APK (versão 1.0.0)](https://expo.dev/artifacts/eas/cqWRbR8c5D_84Eejn3sV9Pm9nZIWnPAu4ijdJ3kYt-0.apk)**

Página do build no Expo, com o QR Code para instalar: [expo.dev/…/builds/0464077d](https://expo.dev/accounts/crizzila/projects/laundry-orders-app/builds/0464077d-178c-4478-8bcc-37af46c26f94)

Para instalar no Android:

1. Abra o link no celular e baixe o arquivo `.apk`.
2. Toque no arquivo baixado. Se o Android pedir, permita a instalação de apps desta fonte.
3. Abra o app **LavaSec**. Ele funciona sem internet e sem o servidor do Expo.

O APK é gerado com EAS Build pelo perfil `preview` do `eas.json`:

```bash
eas build -p android --profile preview
```

## Navegação

O app usa React Navigation com um **stack navigator** na raiz e **cinco abas inferiores** dentro dele.

![Mapa de navegação](docs/diagrams/navigation-map.svg)

| Rota | Tela | Recebe | Título |
| --- | --- | --- | --- |
| `MainTabs` → `Home` | `HomeScreen` | — | Pedidos |
| `MainTabs` → `Quotes` | `QuotesScreen` | — | Orçamentos |
| `MainTabs` → `Clients` | `ClientsScreen` | — | Clientes |
| `MainTabs` → `Stats` | `StatsScreen` | — | Resumo |
| `MainTabs` → `About` | `AboutScreen` | — | A LavaSec |
| `OrderDetails` | `OrderDetailsScreen` | `orderId` (obrigatório) | Detalhes do pedido |
| `OrderForm` | `OrderFormScreen` | `orderId`, `prefill` ou `fromQuoteId` (opcionais) | Novo pedido / Editar pedido |
| `QuoteDetails` | `QuoteDetailsScreen` | `quoteId` (obrigatório) | Orçamento |
| `QuoteForm` | `QuoteFormScreen` | `quoteId`, `fromOrderId` ou `prefill` (opcionais) | Novo orçamento / Editar orçamento |
| `ClientDetails` | `ClientDetailsScreen` | `clientKey` (obrigatório) | Cliente |
| `Catalog` | `CatalogScreen` | — | Catálogo de serviços |

```jsx
// HomeScreen.js
navigation.navigate('OrderDetails', { orderId: item.id });

// OrderDetailsScreen.js
const { orderId } = route.params;
```

As telas recarregam os dados quando ganham foco, então voltar da edição mostra o dado atualizado. O diagrama em Mermaid e a explicação de cada parâmetro estão em [`docs/navigation-flow.md`](docs/navigation-flow.md).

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
  melhorias-v2.md           o que mudou depois da ADO 3
  evolucao-do-projeto.md    linha do tempo do projeto, etapa por etapa
  data-model.md             modelo do dado (pedido, orçamento e migração)
  navigation-flow.md        fluxo de navegação
  diagrams/                 mapa de navegação e fluxo do orçamento
  images/                   exemplo de orçamento em PDF
  wireframes/               wireframes das telas e do item com detalhes e fotos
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
    FloatingActionButton.js botão flutuante de novo pedido / orçamento
    ServicePickerModal.js   catálogo de serviços por categoria
    OrderItemRow.js         linha de serviço do pedido com quantidade
    QuoteItemEditor.js      linha do "Custo detalhado" do orçamento
    SegmentedControl.js     escolha entre duas ou mais opções
    PaymentBadge.js         etiqueta "Pago" ou "A receber"
    ServiceForm.js          formulário de serviço personalizado ou avulso
    ItemDetailsEditor.js    detalhes de cada item (cor, marca, modelo, tamanho)
    PixCard.js              chave Pix com botões de copiar
    ItemPhotos.js           fotos da peça: câmera, galeria e miniaturas
    PhotoViewer.js          foto em tela cheia
  constants/
    order-status.js         etapas do pedido, cores e ícones
    services.js             catálogo de serviços, categorias e preços
    payment.js              situações e formas de pagamento, tipos de entrega
    quote-status.js         situações do orçamento
    lavasec-info.js         endereço, Instagram, WhatsApp, Pix, horário e link do mapa
    logo-base64.js          logo embutida no PDF do orçamento
  hooks/
    use-catalog.js          catálogo fixo + personalizado
  navigation/
    AppNavigator.js         stack + abas
  screens/
    HomeScreen.js           saudação, resumo do dia, lista com busca e filtro
    OrderDetailsScreen.js   detalhe, WhatsApp, pagamento, avançar status, editar e excluir
    OrderFormScreen.js      criar e editar pedido
    QuotesScreen.js         lista de orçamentos
    QuoteFormScreen.js      criar e editar orçamento
    QuoteDetailsScreen.js   enviar PDF, imprimir, virar pedido
    ClientsScreen.js        lista de clientes
    ClientDetailsScreen.js  histórico e atalhos do cliente
    CatalogScreen.js        categorias e serviços personalizados
    StatsScreen.js          resumo (tela livre)
    AboutScreen.js          página da LavaSec (tela livre)
  storage/
    storage-client.js       único arquivo que importa o AsyncStorage (chaves, readJson e writeJson)
    order-storage.js        pedidos (com migração das versões anteriores)
    quote-storage.js        orçamentos
    catalog-storage.js      categorias e serviços criados no app
    photo-storage.js        câmera, galeria e pasta de fotos dos pedidos
  theme/
    colors.js               cores da marca
    spacing.js              espaçamentos, raios, sombra e área de toque
    typography.js           fontes e tamanhos
  utils/
    format.js               moeda, telefone, datas, máscaras e link do WhatsApp
    validate-order.js       regras de validação do pedido
    validate-quote.js       regras de validação do orçamento
    order-helpers.js        resumo de itens, mensagem do WhatsApp e lista de clientes
    quote-html.js           HTML do orçamento no modelo da LavaSec
    quote-pdf.js            gera, compartilha e imprime o PDF
    item-details.js         campos e formatação dos detalhes de cada item
    pix.js                  chave Pix e mensagem pronta
```

## Persistência

Os dados são salvos com `@react-native-async-storage/async-storage`, em JSON, em três chaves:

| Chave | Conteúdo | Arquivo |
| --- | --- | --- |
| `@laundry-orders:orders` | pedidos | [`src/storage/order-storage.js`](src/storage/order-storage.js) |
| `@laundry-orders:quotes` | orçamentos | [`src/storage/quote-storage.js`](src/storage/quote-storage.js) |
| `@laundry-orders:catalog` | categorias e serviços personalizados | [`src/storage/catalog-storage.js`](src/storage/catalog-storage.js) |

**Todo acesso ao AsyncStorage fica em um único arquivo**, [`src/storage/storage-client.js`](src/storage/storage-client.js). Ele reúne as três chaves e duas funções: `readJson(key, fallback)`, que lê e converte o JSON, e `writeJson(key, value)`, que grava. Os arquivos de pedidos, orçamentos e catálogo usam só essas duas funções, e as telas só chamam as funções desses arquivos:

| Função | O que faz |
| --- | --- |
| `getOrders()` | lê os pedidos salvos (ou `[]`) e converte os da versão 1 para o formato novo |
| `getOrderById(orderId)` | busca um pedido |
| `createOrder(orderData)` | gera `id`, número sequencial e datas, e salva |
| `updateOrder(orderId, changes)` | altera um pedido e atualiza `updatedAt` |
| `deleteOrder(orderId)` | remove um pedido |
| `getQuotes()`, `getQuoteById()`, `createQuote()`, `updateQuote()`, `deleteQuote()` | o mesmo para os orçamentos, com numeração própria |
| `getCustomCatalog()`, `createCategory()`, `saveService()`, `deleteCategory()`, `deleteService()` | categorias e serviços criados pelo atendente |

Os clientes não têm chave própria: a aba Clientes agrupa os pedidos pelo telefone.

As **fotos das peças** não ficam no AsyncStorage. Elas são copiadas para a pasta `order-photos/` do app, e o pedido guarda só o endereço de cada arquivo. Fotos que nenhum pedido usa são apagadas quando a lista de pedidos carrega.

Formato de um pedido (os campos, o orçamento e a migração estão em [`docs/data-model.md`](docs/data-model.md)):

```json
{
  "id": "1765224000000",
  "code": 42,
  "customerName": "Mariana Souza",
  "customerPhone": "11987654321",
  "items": [
    { "serviceKey": "washAndIron", "label": "Lavar e passar", "unit": "peça", "unitPlural": "peças", "decimal": false, "quantity": 12, "unitPrice": 7, "details": [] },
    {
      "serviceKey": "sneakers", "label": "Tênis", "unit": "par", "unitPlural": "pares", "decimal": false, "quantity": 2, "unitPrice": 45,
      "details": [
        { "id": "1765224100000-a1b2c", "quantity": 1, "color": "Preto", "brand": "Nike", "model": "Air Max", "size": "42", "note": "" },
        { "id": "1765224100001-d3e4f", "quantity": 1, "color": "Branco", "brand": "Adidas", "model": "", "size": "38", "note": "" }
      ]
    }
  ],
  "deliveryType": "delivery",
  "deliveryAddress": "Rua das Flores, 120 – Jardim Bela Vista",
  "deliveryFee": 10,
  "status": "washing",
  "dueDate": "2026-12-10",
  "paymentStatus": "pending",
  "paymentMethod": null,
  "notes": "Mancha de vinho na manga direita",
  "totalPrice": 184,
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
- **Liberdade para o balcão:** o atendente não fica preso à tabela. Ele pode criar categorias e serviços, lançar um serviço avulso e descrever cada peça com cor, marca, modelo e tamanho. Isso facilita achar a peça certa na hora da entrega.
- **Menos digitação:** serviços escolhidos de um catálogo com preço, atalhos do cliente que já abrem pedido e orçamento preenchidos, e orçamento aprovado que vira pedido com um toque.
- **WhatsApp no centro:** a lavanderia conversa com os clientes pelo WhatsApp, então o aviso de etapa e o envio do orçamento em PDF abrem direto o app, com a mensagem ou o arquivo prontos. Nada é enviado sem o atendente confirmar.
- **Orçamento com a cara da LavaSec:** o PDF segue o modelo que a lavanderia já mandava aos clientes, com logo, cores e tabela "Custo detalhado", e funciona sem internet.
- **Acessibilidade:** área de toque de 48 pt ou mais, `accessibilityLabel` no botão que só tem ícone, `accessibilityState` em chips e cartões selecionáveis, bom contraste entre texto e fundo e conteúdo dentro da safe area. A ação principal de cada tela fica na parte de baixo, ao alcance do polegar.

A análise completa está em [`docs/ado-3.md`](docs/ado-3.md).

## Referências

ESCUDELARIO, B.; PINHO, D. **React Native**: desenvolvimento de aplicativos mobile com React. São Paulo: Casa do Código, 2021.

EXPO. **Build APKs for Android Emulators and devices**. Disponível em: https://docs.expo.dev/build-reference/apk/. Acesso em: 8 dez. 2026.

EXPO. **ImagePicker**. Disponível em: https://docs.expo.dev/versions/latest/sdk/imagepicker/. Acesso em: 8 dez. 2026.

EXPO. **Print**. Disponível em: https://docs.expo.dev/versions/latest/sdk/print/. Acesso em: 8 dez. 2026.

REACT NATIVE. **FlatList**. Disponível em: https://reactnative.dev/docs/flatlist. Acesso em: 8 dez. 2026.

REACT NATIVE ASYNC STORAGE. **Usage**. Disponível em: https://react-native-async-storage.github.io/async-storage/docs/usage. Acesso em: 8 dez. 2026.

REACT NAVIGATION. **Passing parameters to routes**. Disponível em: https://reactnavigation.org/docs/params. Acesso em: 8 dez. 2026.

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

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: dúvidas sobre Git e GitHub ao publicar o repositório: por que os commits não apareciam vinculados ao perfil do autor (o GitHub vincula pelo e-mail, não pelo nome), o que significam as datas dos commits e onde fica o código de login do GitHub CLI.
Arquivos impactados: nenhum arquivo do app (configuração do Git e histórico do repositório)

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: apoio na implementação das melhorias da versão 2, definidas pelo autor depois de testar o app no celular e achar a primeira versão limitada para o balcão: catálogo com categorias, pedidos com vários itens, pagamento, coleta e entrega, aviso ao cliente no WhatsApp e aba Clientes. O autor definiu as regras, corrigiu o link do mapa e validou cada tela no Expo Go.
Arquivos impactados: src/constants/, src/components/, src/screens/, src/storage/order-storage.js, src/utils/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: adaptação, para dentro do app, do modelo de orçamento em PDF que o autor já usava com os clientes da LavaSec, mantendo o layout original e acrescentando o envio pelo WhatsApp e a conversão do orçamento aprovado em pedido.
Arquivos impactados: src/utils/quote-html.js, src/utils/quote-pdf.js, src/storage/quote-storage.js, src/screens/QuotesScreen.js, src/screens/QuoteFormScreen.js, src/screens/QuoteDetailsScreen.js

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: apoio na implementação das funções propostas pelo autor a partir da rotina da lavanderia: categorias e serviços personalizados, serviço avulso, detalhes por item (cor, marca, modelo e tamanho), cartão para copiar a chave Pix e fotos das peças pela câmera ou galeria. O autor descreveu cada necessidade, forneceu os dados da loja (WhatsApp, horário e chave Pix) e testou as funções no celular.
Arquivos impactados: src/screens/CatalogScreen.js, src/components/, src/storage/catalog-storage.js, src/storage/photo-storage.js, src/hooks/use-catalog.js, src/utils/item-details.js, src/utils/pix.js

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: dúvida sobre usar JavaScript ou TypeScript; o autor conferiu no enunciado que o projeto deve usar o template blank em JavaScript. Em seguida, revisão do projeto em relação ao enunciado: todo acesso ao AsyncStorage em um único arquivo, nomes de arquivos em kebab-case e áreas de toque mínimas.
Arquivos impactados: src/storage/storage-client.js, src/storage/, src/hooks/use-catalog.js, src/components/

ANTHROPIC. Claude (Claude Opus 5.5). Ferramenta de inteligência artificial generativa.
Finalidade: redação da documentação da evolução do projeto, dos novos diagramas e wireframes e da atualização deste README, a partir das decisões e dos testes do autor.
Arquivos impactados: docs/, README.md

GOOGLE. Gemini (modelo automático, versão padrão). Ferramenta de inteligência artificial generativa.
Finalidade: esclarecimento de dúvidas conceituais durante o desenvolvimento: diferença entre testar o app no Expo Go e instalar o APK gerado pelo EAS Build, e papel do perfil "preview" no eas.json.
Arquivos impactados: eas.json, app.json

GOOGLE. Gemini (modelo automático, versão padrão). Ferramenta de inteligência artificial generativa.
Finalidade: dúvida sobre por que a lista não mostrava o pedido atualizado ao voltar do formulário, e sobre recarregar os dados com useEffect e o evento de foco da navegação.
Arquivos impactados: src/screens/HomeScreen.js, src/screens/OrderDetailsScreen.js

GOOGLE. Gemini (modelo automático, versão padrão). Ferramenta de inteligência artificial generativa.
Finalidade: dúvida sobre como o AsyncStorage guarda os dados (pares de chave e valor em texto) e por que os objetos precisam passar por JSON.stringify e JSON.parse.
Arquivos impactados: src/storage/storage-client.js

GOOGLE. Gemini (modelo automático, versão padrão). Ferramenta de inteligência artificial generativa.
Finalidade: dúvida sobre por que o teclado cobria o botão de salvar no formulário, e sobre a diferença entre KeyboardAvoidingView e ScrollView para resolver isso no Android e no iOS.
Arquivos impactados: src/screens/OrderFormScreen.js

GOOGLE. Gemini (modelo automático, versão padrão). Ferramenta de inteligência artificial generativa.
Finalidade: dúvida sobre a configuração do ícone, do ícone adaptativo do Android e da splash screen no app.json, e sobre os tamanhos de imagem recomendados para cada um.
Arquivos impactados: app.json, assets/
```

Ficaram a cargo do autor:

- **Tema e regras do negócio:** a escolha do tema e das regras de negócio da lavanderia.
- **Identidade visual:** logo, cores e fontes da LavaSec, além do modelo de orçamento em PDF que deu origem à função de orçamentos.
- **Melhorias da versão 2 em diante:** a definição de cada uma a partir do uso real no balcão, como a falta de categorias, os detalhes das peças, a chave Pix e as fotos.
- **Dados da loja:** WhatsApp, horário de funcionamento, chave Pix e o link da página no Google Maps.
- **Revisão e testes:** a revisão do código gerado e os testes de cada versão no Expo Go e no celular.
- **Decisões de projeto:** por exemplo, manter JavaScript conforme o enunciado.
- **Publicação e entrega:** a publicação do repositório, a geração do APK e a apresentação.
