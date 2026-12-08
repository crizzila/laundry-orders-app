# ADO 2 · Planejamento, componentes e telas estáticas

## Tema

**LavaSec · Gestão de pedidos** é um app para o balcão da Lavanderia LavaSec registrar as roupas que os clientes deixam e acompanhar cada pedido até a entrega. Em uma frase: *um app para cadastrar os pedidos da lavanderia e saber em que etapa cada um está (recebido, lavando, passando, pronto ou entregue)*.

Hoje o controle costuma ser feito em papel ou planilha, o que dificulta responder rápido quando o cliente liga perguntando se a roupa já está pronta. O app resolve isso com uma lista pesquisável e com o status visível em cada pedido.

## Dados guardados

Cada pedido tem cliente, telefone, serviço, quantidade, status, data de entrega, observações e valor total. O modelo completo, com tipos e exemplo, está em [`data-model.md`](data-model.md).

## Wireframes

Os wireframes de baixa fidelidade ficam em [`wireframes/`](wireframes/):

| Tela | Arquivo |
| --- | --- |
| Lista de pedidos | [`01-home.svg`](wireframes/01-home.svg) |
| Detalhes do pedido | [`02-order-details.svg`](wireframes/02-order-details.svg) |
| Formulário (novo/editar) | [`03-order-form.svg`](wireframes/03-order-form.svg) |
| Resumo | [`04-stats.svg`](wireframes/04-stats.svg) |
| A LavaSec | [`05-about.svg`](wireframes/05-about.svg) |

## Fluxo de navegação

O diagrama e a tabela de rotas e parâmetros estão em [`navigation-flow.md`](navigation-flow.md). Resumo: a lista abre o detalhe levando o `orderId`, o detalhe abre o formulário levando o mesmo `orderId`, e o botão "+" abre o formulário sem parâmetro para criar um pedido.

## Componentes reutilizáveis

| Componente | Props principais | Onde é usado |
| --- | --- | --- |
| `OrderCard` | `order`, `onPress` | lista de pedidos |
| `StatusBadge` | `status`, `large` | card, detalhe |
| `PrimaryButton` | `title`, `onPress`, `icon`, `variant`, `disabled` | detalhe, formulário, estado vazio |
| `EmptyState` | `icon`, `title`, `message`, `actionLabel`, `onAction` | lista |
| `FilterChip` | `label`, `count`, `selected`, `onPress` | lista |
| `InfoRow` | `icon`, `label`, `value` | detalhe, A LavaSec |
| `StatusTimeline` | `status` | detalhe |
| `FloatingActionButton` | `icon`, `onPress`, `accessibilityLabel` | lista |

## Identidade visual

As cores, as fontes (League Spartan e Figtree) e a logo seguem a identidade que a LavaSec já usa no seu modelo de orçamento. Cores, espaçamentos e fontes ficam centralizados em `src/theme/` e são reaproveitados em todos os estilos.

## Telas estáticas

Nesta etapa as telas usam dados fixos de `src/data/mock-orders.js`, ainda sem navegação. Isso permite validar o layout antes de ligar estado e persistência.
