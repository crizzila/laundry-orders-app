# ADO 3 · Navegação, lista, formulário e análise de UX/UI

> Este relatório descreve a entrega da ADO 3 e foi atualizado com as imagens das telas. O que mudou depois da entrega (catálogo, pagamentos, clientes e orçamentos em PDF) está em [`melhorias-v2.md`](melhorias-v2.md) e resumido no fim deste arquivo.

## Navegação com parâmetros

![Mapa de navegação do app](diagrams/navigation-map.svg)

*Mapa de navegação da versão atual. Cada seta mostra o parâmetro enviado em `route.params`.*

- `AppNavigator.js` cria um **stack navigator** na raiz e, dentro dele, as **abas inferiores**. Na entrega da ADO 3 eram Pedidos, Resumo e A LavaSec; na versão 2 entraram Orçamentos e Clientes.
- A lista abre o detalhe com `navigation.navigate('OrderDetails', { orderId: item.id })`.
- O detalhe lê o id com `const { orderId } = route.params;` e abre a edição com `navigation.navigate('OrderForm', { orderId })`.
- O formulário usa `route.params?.orderId`: sem id, cria um pedido (título "Novo pedido"); com id, abre preenchido (título "Editar pedido").
- Nenhum dado passa por variável global.

| Lista → detalhe → edição |  |  |
| --- | --- | --- |
| ![Lista de pedidos](prints/01-home.png) | ![Detalhes do pedido](prints/02-order-details.png) | ![Formulário em modo edição](prints/03-order-form.png) |
| `HomeScreen` envia `{ orderId }` | `OrderDetailsScreen` lê `route.params.orderId` | `OrderFormScreen` recebe o mesmo `orderId` |

## Lista com `FlatList`

| Wireframe (ADO 2) | Tela pronta |
| --- | --- |
| ![Wireframe da lista](wireframes/01-home.svg) | ![Lista de pedidos no app](prints/01-home.png) |

- `keyExtractor` usa o `id` do pedido.
- Busca por nome do cliente, telefone ou número do pedido, com `useState` controlando o texto.
- Filtro por status em chips horizontais, cada um com a contagem de pedidos.
- A lista exibida é **calculada** a partir do estado (`useMemo`), sem um estado duplicado só para o resultado filtrado.
- `ListEmptyComponent` tem duas mensagens: "Nenhum pedido ainda" (com botão para cadastrar) e "Nada encontrado" (com botão para limpar os filtros).

## Formulário com validação

| Wireframe (ADO 2) | Formulário | Erros de validação |
| --- | --- | --- |
| ![Wireframe do formulário](wireframes/03-order-form.svg) | ![Formulário de pedido](prints/03-order-form.png) | ![Formulário com erros](prints/04-form-validation.png) |

As regras ficam em `src/utils/validate-order.js`, separadas da tela. Na entrega da ADO 3:

| Campo | Regra | Teclado |
| --- | --- | --- |
| Nome do cliente | obrigatório, 3 a 60 caracteres | padrão, com maiúscula nas palavras |
| Telefone | obrigatório, 10 ou 11 dígitos, com máscara `(11) 98765-4321` | `phone-pad` |
| Serviço | uma das 4 opções da tabela | — |
| Quantidade | de 1 a 200; peças só inteiras, quilos aceitam decimal | `number-pad` ou `decimal-pad` |
| Entrega | data real em DD/MM/AAAA, não pode ser passada em pedido novo, até 60 dias | `number-pad` com máscara |
| Observações | opcional, até 200 caracteres, com contador | padrão, multilinha |

O erro aparece **logo abaixo do campo**, com ícone e borda vermelha, e some quando o usuário corrige o campo. O total é calculado na hora (preço do serviço × quantidade). Ao salvar com sucesso, um `Alert` confirma o pedido e volta para a tela anterior. `KeyboardAvoidingView` com `ScrollView` impede que o teclado cubra o botão de salvar.

## Análise de UX/UI

| Resumo | A LavaSec |
| --- | --- |
| ![Resumo](prints/05-stats.png) | ![A LavaSec](prints/06-about.png) |

**Parecer um app, não uma página web.** A navegação principal fica em abas inferiores com ícones. O cabeçalho é fixo com o título de cada tela. A ação principal da lista (novo pedido) é um botão flutuante no canto inferior direito, ao alcance do polegar. Não há links de texto nem tabelas.

**Identidade visual.** Cores, fontes e logo vêm da identidade que a LavaSec já usa no modelo de orçamento: verde-azulado `#0E7C72`, fundos menta, League Spartan nos títulos e Figtree nos textos. Tudo fica centralizado em `src/theme/`.

**Status fácil de ler.** Cada status tem cor, ícone e nome próprios (Recebido, Lavando, Passando, Pronto, Entregue). Assim o atendente não depende só da cor para identificar a etapa, o que também ajuda pessoas com daltonismo.

**Informação de prazo.** O card mostra "Entrega hoje", "Entrega amanhã" ou "Atrasado X dias" em vermelho, em vez de só a data. Isso responde direto à pergunta mais comum do balcão.

**Formulário em blocos.** Os campos estão agrupados em seções (Cliente, Serviço, Quantidade e entrega, Status, Observações). O serviço é escolhido por cartões grandes com ícone e preço, e não por uma lista suspensa.

**Acessibilidade.**
- Botões com área de toque de pelo menos 48 pt.
- O botão flutuante, que só tem ícone, tem `accessibilityLabel`.
- Chips e cartões informam o estado selecionado com `accessibilityState`.
- Texto escuro `#15302D` sobre fundo claro e texto branco sobre o verde da marca, ambos com bom contraste.
- O conteúdo respeita a safe area pelo `SafeAreaProvider` e pelos headers do React Navigation.

**Pontos a melhorar observados nesta etapa.** A data de entrega é digitada com máscara, e um seletor de calendário seria mais rápido. A busca não ignora acentos.

## Depois da ADO 3: versão 2

Os testes no celular mostraram o que faltava para o uso real no balcão. A versão 2 trouxe:

- **Catálogo com 22 serviços em 5 categorias**, e cada pedido pode ter vários itens.
- **Pagamento:** a receber ou pago, via Pix, Dinheiro ou Cartão.
- **Coleta e entrega**, com endereço e taxa.
- **Aviso ao cliente no WhatsApp**, com a mensagem pronta para cada etapa.
- **Aba Clientes**, com o histórico de cada um.
- **Orçamentos em PDF** no modelo da LavaSec, enviados pelo WhatsApp.

Depois vieram as categorias e serviços personalizados, os detalhes por item (cor, marca, modelo, tamanho), o cartão Pix e as fotos das peças pela câmera. Os detalhes estão em [`melhorias-v2.md`](melhorias-v2.md), e a linha do tempo completa em [`evolucao-do-projeto.md`](evolucao-do-projeto.md).

| Orçamentos | Orçamento | PDF gerado | Clientes | Cliente |
| --- | --- | --- | --- | --- |
| ![Lista de orçamentos](prints/07-quotes.png) | ![Detalhe do orçamento](prints/08-quote-details.png) | ![PDF do orçamento](prints/09-quote-pdf.png) | ![Clientes](prints/10-clients.png) | ![Detalhe do cliente](prints/11-client-details.png) |

![Fluxo do orçamento](diagrams/quote-flow.svg)

Com isso, o formulário de pedido mudou. As novas regras de validação são:

| Campo | Regra |
| --- | --- |
| Serviços | de 1 a 20 itens do catálogo; quantidade maior que zero e até 200; peça, par e jogo só inteiros, kg e m² aceitam decimal |
| Endereço | obrigatório (mínimo de 8 caracteres) quando o pedido é de coleta e entrega |
| Forma de pagamento | obrigatória quando o pedido é marcado como pago |
| Orçamento: cliente | nome obrigatório (3 a 60 caracteres); telefone opcional, mas com 10 ou 11 dígitos se preenchido |
| Orçamento: itens | de 1 a 30; descrição obrigatória, quantidade maior que zero e preço válido em cada linha |

Dos pontos a melhorar listados acima, a busca ainda não ignora acentos e a data continua digitada com máscara.
