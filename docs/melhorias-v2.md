# Versão 2 · O que mudou no app

Depois da entrega da ADO 3, o app foi testado no Expo Go e no celular. A primeira versão cumpria o CRUD, mas parecia "crua" para o dia a dia do balcão. Ela tinha só 4 serviços, nenhum jeito de avisar o cliente, nenhum controle de pagamento, e o link do mapa apontava para as casas vizinhas. Esta versão resolve esses pontos e integra ao app o **modelo de orçamento em PDF** que a LavaSec já usava.

| # | Melhoria | Telas | Arquivos principais |
| --- | --- | --- | --- |
| 1 | Catálogo com 22 serviços em 5 categorias e pedido com vários itens | Formulário, Detalhe, A LavaSec | `constants/services.js`, `components/ServicePickerModal.js`, `components/OrderItemRow.js` |
| 2 | Avisar o cliente no WhatsApp com mensagem pronta | Detalhe do pedido, Cliente | `utils/order-helpers.js` (`buildCustomerMessage`), `utils/format.js` (`buildWhatsAppUrl`) |
| 3 | Situação e forma de pagamento | Formulário, Detalhe, Card, Resumo | `constants/payment.js`, `components/PaymentBadge.js` |
| 4 | Home com saudação e resumo do dia | Pedidos | `screens/HomeScreen.js` |
| 5 | A LavaSec com horário, "aberto agora" e link certo do Maps | A LavaSec | `constants/lavasec-info.js`, `screens/AboutScreen.js` |
| 6 | Clientes com histórico | Clientes, Cliente | `screens/ClientsScreen.js`, `screens/ClientDetailsScreen.js` |
| 7 | Balcão ou coleta e entrega, com endereço e taxa | Formulário, Detalhe, Card | `constants/payment.js` (`DELIVERY_TYPES`), `components/SegmentedControl.js` |
| 8 | Orçamentos em PDF no modelo da LavaSec, enviados pelo WhatsApp | Orçamentos, Orçamento, Novo orçamento | `screens/Quote*.js`, `utils/quote-html.js`, `utils/quote-pdf.js`, `storage/quote-storage.js` |

## 1. Catálogo de serviços com categorias

**Antes:** 4 serviços fixos (lavar e passar, por quilo, a seco, cuidados especiais), e cada pedido só podia ter um deles.

**Agora:** 22 serviços em 5 categorias: Dia a dia, Sociais e delicadas, Cama e banho, Tênis e tapetes, Extras. Eles cobrem o que a LavaSec atende: roupas do dia a dia, ternos, vestidos, cobertores, edredons, travesseiros, toalhas, tênis, tapetes, cortinas, mochilas e pelúcias. Cada serviço tem a sua unidade de cobrança:

- **peça**, **par** (tênis) e **jogo** (lençol): só números inteiros;
- **kg** e **m²** (tapete, cortina): aceitam decimal, como `6,5`.

No formulário, o botão **"Adicionar serviço"** abre um modal com abas de categoria. Cada serviço escolhido vira uma linha com:

- botões − e + e campo de quantidade;
- subtotal;
- botão de remover.

Escolher de novo um serviço que já está no pedido só aumenta a quantidade dele.

A tabela de preços completa está em [`data-model.md`](data-model.md#catálogo-de-serviços). **A LavaSec não tinha uma tabela fixa, então os preços são de referência** (média de lavanderias de bairro) e podem ser ajustados em `src/constants/services.js` sem mexer nas telas.

## 2. Avisar o cliente no WhatsApp

O detalhe do pedido tem um botão verde, **"Avisar cliente no WhatsApp"**. Ele abre a conversa com o cliente e já deixa uma mensagem pronta, que muda conforme a etapa do pedido:

- **Recebido:** confirma o pedido, a data prevista e o valor (ou que o pagamento já está confirmado).
- **Lavando / Passando:** avisa que o pedido está em andamento e repete a data prevista.
- **Pronto:** avisa que está pronto. Se o pedido é de coleta e entrega, diz que logo sai para entrega; se não, informa que pode retirar. Se ainda não foi pago, informa o valor.
- **Entregue:** agradece pela preferência.

O link usa `https://wa.me/55<telefone>?text=...`, que funciona com o WhatsApp instalado ou no navegador. Nenhum dado sai do aparelho sem o atendente tocar em "Enviar" no próprio WhatsApp.

## 3. Pagamento

- **No formulário:** "A receber" ou "Pago". Se for "Pago", é obrigatório escolher **Pix, Dinheiro ou Cartão**.
- **No detalhe:** o card do total mostra a situação. Para um pedido a receber, três botões registram o pagamento na hora, depois de uma confirmação em `Alert`. Um pedido pago mostra "Pago via Pix em 10/12 às 17:00" e permite desfazer.
- **Na lista:** o card mostra a etiqueta "A receber" quando falta pagar.
- **No Resumo:** os valores se dividem em **recebido** e **a receber**, com quanto entrou por Pix, Dinheiro e Cartão.

## 4. Home com saudação e resumo do dia

O topo da lista agora mostra:

- "Bom dia / Boa tarde / Boa noite", com a data por extenso e a logo;
- os números do dia, em pílulas: **em andamento**, **prontos**, **para hoje** e **atrasados** (só aparece se houver atraso, em vermelho).

Assim, ao abrir o app, o atendente já sabe o que precisa de atenção, antes mesmo de rolar a lista.

## 5. Tela A LavaSec

- **Link do Maps corrigido.** O link anterior era uma busca pelo endereço e caía nas casas vizinhas. Agora usa o link da própria página da LavaSec no Google Maps (`https://maps.app.goo.gl/QxHrgBzQjaAD2T7t6`).
- **Horário de funcionamento:** tabela com os dias da semana.
- **"Aberto agora · fecha às 19h" ou "Fechado · abre hoje às 8h"**, calculado pelo horário do celular.
- **Botão do WhatsApp da loja:** aparece quando o número é preenchido em `lavasec-info.js`.
- **Tabela de preços:** agrupada por categoria. Cada categoria abre e fecha ao toque, e só uma fica aberta por vez.
- **Taxa de coleta e entrega:** informada na tela.

## 6. Clientes

A nova aba **Clientes** lista todas as pessoas que já fizeram pedido. Não existe um cadastro à parte: a lista é montada a partir dos pedidos, agrupando pelo telefone. Por isso ela não fica desatualizada nem duplicada.

- **Na lista:** iniciais, nome, telefone, quantidade de pedidos, data do último, total gasto e a etiqueta "X em aberto". Há busca por nome ou telefone.
- **No detalhe do cliente:**
  - pedidos, total gasto e média por pedido;
  - atalhos: **WhatsApp**, **Ligar**, **Novo pedido** e **Novo orçamento**. Os dois últimos já vêm com nome, telefone e endereço preenchidos;
  - histórico de pedidos, que abre o detalhe de cada um.

## 7. Coleta e entrega

No formulário, um seletor escolhe entre **"Retira no balcão"** e **"Coleta e entrega"**. Na coleta e entrega:

- o endereço passa a ser obrigatório (mínimo de 8 caracteres);
- a taxa fixa de **R$ 10,00** entra no total. O resumo do formulário mostra "Serviços + Coleta e entrega = Total".

O card da lista mostra um ícone de caminhão. O detalhe mostra o endereço e a taxa separada dos serviços.

## 8. Orçamentos em PDF

O app agora inclui o **modelo de orçamento que a LavaSec já usava**, que antes era uma página HTML separada feita com o Claude. O layout foi refeito em `src/utils/quote-html.js` com a mesma estrutura e o mesmo visual:

- cabeçalho verde em onda, com logo, nome e endereço;
- "Proposta comercial · Orçamento de serviços", com data por extenso e número;
- bloco **Cliente** (nome, telefone, endereço e referência);
- **Descrição dos serviços**, em lista com check;
- tabela **Custo detalhado**: Item, Cor, Quant., Preço unitário, Preço final;
- caixa de **Total** e observações;
- rodapé com o Instagram e o WhatsApp da loja.

![Fluxo do orçamento](diagrams/quote-flow.svg)

**Como usar:**

1. Aba **Orçamentos** → botão **+**. Também dá para começar pelo detalhe de um pedido ("Gerar orçamento em PDF") ou de um cliente ("Orçamento").
2. Preencha o cliente. Os itens vêm **do catálogo**, já com o preço da tabela, ou como **item livre**, para peças fora da tabela ou preços combinados.
3. Toque em **"Salvar e ver o orçamento"**.
4. **"Enviar PDF pelo WhatsApp"** gera o PDF em A4 e abre o menu de compartilhar do celular. Lá dá para escolher o WhatsApp e o contato, ou também e-mail, Drive ou "Salvar em arquivos". O arquivo chega com um nome legível, por exemplo `Orcamento_Restaurante_Sabor_da_Vila_2026-12-08.pdf`. O orçamento passa de **Rascunho** para **Enviado**.
5. **"Visualizar / imprimir PDF"** abre a pré-visualização do sistema, que também permite imprimir ou salvar.
6. Quando o cliente aprova, **"Cliente aprovou: virar pedido"** abre o formulário de pedido já preenchido. Ao salvar, o orçamento fica como **Virou pedido** e ganha o botão "Ver pedido gerado".

Exemplo de PDF gerado pelo app: [`images/orcamento-exemplo.pdf`](images/orcamento-exemplo.pdf).

![Exemplo de orçamento em PDF](images/orcamento-exemplo.png)

**Bibliotecas adicionadas** (instaladas com `npx expo install`, compatíveis com o SDK do projeto):

| Biblioteca | Para quê |
| --- | --- |
| `expo-print` | transforma o HTML do orçamento em PDF (`printToFileAsync`) e abre a impressão (`printAsync`) |
| `expo-sharing` | abre o menu de compartilhar com o PDF (`shareAsync`) |
| `expo-file-system` | copia o PDF para um arquivo com nome legível antes de compartilhar |

A logo vai **embutida no HTML** em base64 (`src/constants/logo-base64.js`). Assim, o PDF sai completo mesmo sem internet. As fontes League Spartan e Figtree são carregadas do Google Fonts quando há conexão. Sem conexão, o PDF usa fontes parecidas do sistema.

## Compatibilidade com os dados da versão 1

Os pedidos cadastrados na primeira versão continuam funcionando. Ao ler, `normalizeOrder()` converte cada um para o formato novo, sem mudar o valor total. Os detalhes estão em [`data-model.md`](data-model.md#migração-dos-pedidos-antigos).

## Componentes novos

| Componente | Props principais | Onde é usado |
| --- | --- | --- |
| `ServicePickerModal` | `visible`, `onClose`, `onSelect`, `selectedKeys` | formulários de pedido e de orçamento |
| `OrderItemRow` | `item`, `onChangeQuantity`, `onRemove`, `error` | formulário de pedido |
| `SegmentedControl` | `options`, `value`, `onChange` | entrega e pagamento no formulário |
| `PaymentBadge` | `status` | card e detalhe do pedido |
| `QuoteItemEditor` | `item`, `index`, `error`, `onChange`, `onRemove` | formulário de orçamento |

## Wireframes das telas novas

| Orçamentos | Novo orçamento | Orçamento | Clientes | Cliente |
| --- | --- | --- | --- | --- |
| ![](wireframes/06-quotes.svg) | ![](wireframes/07-quote-form.svg) | ![](wireframes/08-quote-details.svg) | ![](wireframes/09-clients.svg) | ![](wireframes/10-client-details.svg) |

## Pendências

- **WhatsApp da loja:** preencher `whatsapp` em `src/constants/lavasec-info.js`, só com dígitos e DDD. Enquanto estiver vazio, o botão da loja não aparece na tela A LavaSec nem no rodapé do PDF.
- **Horário de funcionamento:** os horários em `OPENING_HOURS` são provisórios (segunda a sexta, 8h–19h; sábado, 8h–14h) e devem ser confirmados.
- **Preços:** os valores do catálogo são de referência e podem ser ajustados.
