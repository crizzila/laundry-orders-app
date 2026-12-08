# Fluxo de navegação

O app usa um **stack navigator** na raiz. A primeira tela do stack é um conjunto de **abas inferiores** (Pedidos, Resumo e A LavaSec). As telas de detalhe e de formulário ficam no stack, por cima das abas.

```mermaid
flowchart LR
  subgraph Tabs["Abas (MainTabs)"]
    Home["HomeScreen<br/>Pedidos"]
    Stats["StatsScreen<br/>Resumo"]
    About["AboutScreen<br/>A LavaSec"]
  end
  Home -- "toque no card<br/>{ orderId }" --> Details["OrderDetailsScreen<br/>Detalhes do pedido"]
  Home -- "botão +<br/>(sem parâmetro)" --> Form["OrderFormScreen<br/>Novo pedido"]
  Details -- "Editar<br/>{ orderId }" --> FormEdit["OrderFormScreen<br/>Editar pedido"]
  Form -- "Salvar → goBack()" --> Home
  FormEdit -- "Salvar → goBack()" --> Details
  Details -- "Excluir (Alert) → goBack()" --> Home
```

| Rota | Tela | Parâmetros | Título no header |
| --- | --- | --- | --- |
| `MainTabs` | abas `Home`, `Stats`, `About` | — | Pedidos / Resumo / A LavaSec |
| `OrderDetails` | `OrderDetailsScreen` | `{ orderId }` | Detalhes do pedido |
| `OrderForm` | `OrderFormScreen` | `{ orderId }` opcional | Novo pedido ou Editar pedido |

Os parâmetros sempre passam por `route.params`. As telas recarregam os dados do AsyncStorage quando ganham foco, então voltar da edição mostra o pedido atualizado.
