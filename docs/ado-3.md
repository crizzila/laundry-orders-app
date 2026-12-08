# ADO 3 · Navegação, lista, formulário e análise de UX/UI

## Navegação com parâmetros

- `AppNavigator.js` cria um **stack navigator** na raiz e, dentro dele, as **abas inferiores** (Pedidos, Resumo e A LavaSec).
- A lista abre o detalhe com `navigation.navigate('OrderDetails', { orderId: item.id })`.
- O detalhe lê o id com `const { orderId } = route.params;` e abre a edição com `navigation.navigate('OrderForm', { orderId })`.
- O formulário usa `route.params?.orderId`: sem id, cria um pedido (título "Novo pedido"); com id, abre preenchido (título "Editar pedido").
- Nenhum dado passa por variável global.

## Lista com `FlatList`

- `keyExtractor` usa o `id` do pedido.
- Busca por nome do cliente, telefone ou número do pedido, com `useState` controlando o texto.
- Filtro por status em chips horizontais, cada um com a contagem de pedidos.
- A lista exibida é **calculada** a partir do estado (`useMemo`), sem um estado duplicado só para o resultado filtrado.
- `ListEmptyComponent` tem duas mensagens: "Nenhum pedido ainda" (com botão para cadastrar) e "Nada encontrado" (com botão para limpar os filtros).

## Formulário com validação

As regras ficam em `src/utils/validate-order.js`, separadas da tela:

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
