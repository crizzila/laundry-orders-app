# Fluxo de navegação

O app usa um **stack navigator** na raiz. A primeira tela do stack é um conjunto de **cinco abas inferiores**: Pedidos, Orçamentos, Clientes, Resumo e A LavaSec. As telas de detalhe e de formulário ficam no stack, por cima das abas, com seta de voltar no cabeçalho.

![Mapa de navegação](diagrams/navigation-map.svg)

```mermaid
flowchart LR
  subgraph Tabs["Abas (MainTabs)"]
    Home["HomeScreen<br/>Pedidos"]
    Quotes["QuotesScreen<br/>Orçamentos"]
    Clients["ClientsScreen<br/>Clientes"]
    Stats["StatsScreen<br/>Resumo"]
    About["AboutScreen<br/>A LavaSec"]
  end
  Home -- "card · { orderId }" --> Details["OrderDetailsScreen"]
  Home -- "botão + (sem parâmetro)" --> Form["OrderFormScreen"]
  Details -- "Editar · { orderId }" --> Form
  Details -- "Gerar orçamento · { fromOrderId }" --> QForm["QuoteFormScreen"]
  Quotes -- "card · { quoteId }" --> QDetails["QuoteDetailsScreen"]
  Quotes -- "botão + (sem parâmetro)" --> QForm
  QDetails -- "Editar · { quoteId }" --> QForm
  QDetails -- "Virar pedido · { fromQuoteId }" --> Form
  QDetails -- "Ver pedido · { orderId }" --> Details
  Clients -- "card · { clientKey }" --> CDetails["ClientDetailsScreen"]
  CDetails -- "Pedido · { prefill }" --> Form
  CDetails -- "Orçamento · { prefill }" --> QForm
  CDetails -- "card do histórico · { orderId }" --> Details
  About -- "Gerenciar catálogo" --> Catalog["CatalogScreen"]
  Form -. "janela de serviços → Gerenciar catálogo" .-> Catalog
```

| Rota | Tela | Parâmetros | Título no header |
| --- | --- | --- | --- |
| `MainTabs` | abas `Home`, `Quotes`, `Clients`, `Stats`, `About` | — | Pedidos / Orçamentos / Clientes / Resumo / A LavaSec |
| `OrderDetails` | `OrderDetailsScreen` | `{ orderId }` | Detalhes do pedido |
| `OrderForm` | `OrderFormScreen` | `{ orderId }` para editar, ou `{ prefill }` / `{ fromQuoteId }` para criar já preenchido | Novo pedido ou Editar pedido |
| `QuoteDetails` | `QuoteDetailsScreen` | `{ quoteId }` | Orçamento |
| `QuoteForm` | `QuoteFormScreen` | `{ quoteId }` para editar, ou `{ fromOrderId }` / `{ prefill }` para criar já preenchido | Novo orçamento ou Editar orçamento |
| `ClientDetails` | `ClientDetailsScreen` | `{ clientKey }` (telefone só com dígitos) | Cliente |
| `Catalog` | `CatalogScreen` | — | Catálogo de serviços |

A tela **Catálogo de serviços** abre por dois caminhos: o botão "Gerenciar catálogo e categorias" em A LavaSec, e o botão "Gerenciar catálogo" na janela de serviços dos formulários (a janela fecha antes de navegar). Ela não recebe parâmetros. Ao voltar, a janela de serviços recarrega o catálogo quando é aberta de novo.

## O que cada parâmetro faz

| Parâmetro | Quem envia | O que a tela de destino faz |
| --- | --- | --- |
| `orderId` | lista, histórico do cliente, orçamento aprovado | carrega o pedido do AsyncStorage |
| `quoteId` | lista de orçamentos | carrega o orçamento |
| `clientKey` | lista de clientes | refaz a lista de clientes e pega a do telefone |
| `prefill` | detalhe do cliente | preenche nome, telefone e endereço |
| `fromOrderId` | detalhe do pedido | copia cliente, itens e taxa de entrega para um orçamento |
| `fromQuoteId` | detalhe do orçamento | copia cliente e itens para um pedido e, ao salvar, marca o orçamento como "Virou pedido" |

## Como as telas voltam

- **Salvar pedido:** `Alert` de confirmação e `goBack()`.
- **Salvar orçamento novo:** `navigation.replace('QuoteDetails', { quoteId })`. O formulário sai da pilha, então "voltar" leva para a lista, e não de novo para o formulário.
- **Salvar edição de orçamento:** `goBack()`.
- **Excluir:** `Alert` com "Cancelar" e "Excluir", depois `goBack()`.

Todos os parâmetros passam por `route.params`. As telas recarregam os dados do AsyncStorage quando ganham foco (`navigation.addListener('focus', ...)`), então voltar de uma edição mostra o dado atualizado.
