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
| 9 | Categorias e serviços personalizados, e serviço avulso | Catálogo de serviços, janela de serviços, A LavaSec | `screens/CatalogScreen.js`, `components/ServiceForm.js`, `storage/catalog-storage.js`, `hooks/use-catalog.js` |
| 10 | Detalhes de cada item (cor, marca, modelo, tamanho) | Formulário, Detalhe, Card, busca | `components/ItemDetailsEditor.js`, `utils/item-details.js` |
| 11 | Chave Pix para copiar, com mensagem pronta | A LavaSec, Detalhe do pedido | `components/PixCard.js`, `utils/pix.js` |
| 12 | Fotos das peças pela câmera ou galeria (opcional) | Formulário, Detalhe, Card | `components/ItemPhotos.js`, `components/PhotoViewer.js`, `storage/photo-storage.js` |

A ordem em que cada melhoria entrou, e o motivo de cada uma, está em [`evolucao-do-projeto.md`](evolucao-do-projeto.md).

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
- **Botão do WhatsApp da loja:** (11) 96751-8464. Abre uma conversa com a loja.
- **Horário:** segunda a sexta, das 9h às 18h; sábado, das 9h às 15h; domingo fechado.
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
| `expo-clipboard` | copia a chave Pix e a mensagem pronta (seção 11) |
| `expo-image-picker` | abre a câmera e a galeria para as fotos das peças (seção 12) |

A logo vai **embutida no HTML** em base64 (`src/constants/logo-base64.js`). Assim, o PDF sai completo mesmo sem internet. As fontes League Spartan e Figtree são carregadas do Google Fonts quando há conexão. Sem conexão, o PDF usa fontes parecidas do sistema.

## 9. Catálogo personalizado e serviço avulso

A tabela fixa nem sempre cobre tudo. Às vezes falta uma categoria inteira; às vezes é um serviço especial, feito de vez em quando. Para isso há dois caminhos:

**Serviço avulso (só para este pedido ou orçamento).** Na janela "Adicionar serviço", o botão **"Serviço avulso"** abre um formulário curto:

- nome e descrição;
- unidade de cobrança (peça, par, jogo, kg ou m²);
- preço.

O serviço entra no pedido sem mexer no catálogo. Se ele for se repetir, basta ligar **"Salvar no catálogo"** e escolher a categoria.

**Catálogo de serviços (fica salvo no aparelho).** A tela abre pelo botão **"Gerenciar catálogo"** na janela de serviços, ou por **"Gerenciar catálogo e categorias"** em A LavaSec. Nela é possível:

- **criar categorias**, com nome e um ícone escolhido entre 16 opções. Exemplos: "Artigos de bebê", "Pet", "Estofados";
- **renomear e excluir** categorias personalizadas;
- **adicionar serviços** em qualquer categoria, inclusive nas da tabela LavaSec;
- **editar e excluir** serviços personalizados.

Os serviços da tabela LavaSec ficam fixos. As categorias e os serviços novos aparecem na janela de serviços, na tabela de preços de A LavaSec e nos orçamentos, marcados como "Personalizado".

Excluir um serviço ou uma categoria **não altera pedidos já feitos**, porque cada item do pedido guarda uma cópia do nome, da unidade e do preço.

## 10. Detalhes de cada item

O campo de observações valia para o pedido inteiro. Com ele, era difícil registrar, por exemplo, "3 pares de tênis, cada um de uma marca e de um tamanho". Agora cada serviço do pedido tem **"Adicionar detalhes (cor, marca, modelo, tamanho)"**, com estes campos, todos opcionais:

| Campo | Exemplo |
| --- | --- |
| Cor | Vermelho |
| Marca | Nike |
| Modelo | Air Max |
| Tamanho / medida | 42, ou 2 x 3 m para um tapete |
| Outros detalhes | Mancha na sola, cadarço à parte |

Para itens contados por unidade (peça, par, jogo), cada detalhe diz **a quantas unidades se aplica**. Assim dá para descrever os 3 pares de uma vez ("3× Preto · Nike") ou um a um:

```
Tênis · 3 pares
  1× Preto · Nike · Air Max · Tam. 42
  2× Branco · Adidas · Tam. 38
```

O card mostra quantas unidades já têm detalhes ("2 de 3 pares com detalhes"). A validação não deixa os detalhes somarem mais unidades do que o item tem. Para itens em kg ou m² não há contagem de unidades: o detalhe descreve o item todo ("Vermelho · Persa · Tam. 2 x 3 m").

Os detalhes aparecem em vários lugares:

- **Detalhe do pedido:** abaixo de cada serviço.
- **Lista de pedidos:** no card, em uma linha com etiqueta.
- **Busca:** dá para procurar por "adidas" ou "vermelho" e achar o pedido na hora.
- **Orçamento:** ao gerar o orçamento de um pedido, cada detalhe vira uma linha da tabela "Custo detalhado", com a cor na coluna Cor.
- **Pedido vindo de orçamento:** a cor de cada linha do orçamento vira um detalhe do item.

O campo de observações continua no fim do formulário, agora como **"Observações gerais"**, para o que vale para o pedido inteiro (ex.: "entregar após as 17h").

## 11. Chave Pix para copiar

A chave Pix da loja é o celular (11) 96751-8464. Para não precisar digitar o número toda vez:

- **Em A LavaSec**, a seção **"Pix da LavaSec"** mostra a chave e dois botões:
  - **Copiar chave:** copia só os números (`11967518464`), para colar no app do banco ou no WhatsApp;
  - **Copiar mensagem:** copia um texto pronto com a chave, para colar na conversa.
- **No detalhe de um pedido a receber**, o mesmo cartão aparece com a mensagem já incluindo o nome do cliente, o número do pedido e o valor. Ele também tem o botão **"Enviar Pix no WhatsApp do cliente"**, que abre a conversa com o texto pronto.

Exemplo da mensagem:

```
Oi, Mariana! 💚 Aqui é da Lavanderia LavaSec 🧺✨
Segue a nossa chave Pix (celular) para o pagamento do pedido #0042 no valor de R$ 94,00:

📲 11967518464

Assim que pagar, é só mandar o comprovante por aqui. Agradecemos o carinho! 🧼💧
```

A cópia usa a biblioteca `expo-clipboard`. A chave fica em `pixKey`, no arquivo `src/constants/lavasec-info.js`.

## 12. Fotos das peças

**Por quê:** a foto mostra na hora qual é a peça do cliente. Ela também registra como a peça chegou (cor exata, mancha, estrago), o que ajuda na entrega e evita discussão depois. Na prática, o atendente fotografa o tênis ou o tapete enquanto monta a notinha.

**Como usar:** cada serviço do formulário de pedido tem a seção de fotos, logo abaixo dos detalhes.

1. Toque em **Câmera** para fotografar a peça na hora, ou em **Galeria** para escolher fotos já tiradas (dá para marcar várias de uma vez).
2. As fotos aparecem em miniatura. Tocar em uma abre a foto em tela cheia, com setas para passar entre elas.
3. O **×** vermelho remove a foto (com confirmação).
4. Ao salvar o pedido, as fotos ficam guardadas junto com ele.

As fotos são **opcionais**: nenhum pedido exige foto, e a validação do formulário não muda. O limite é de **6 fotos por serviço**.

**Onde as fotos aparecem:**
- **Detalhe do pedido:** miniaturas abaixo de cada serviço, que abrem em tela cheia com o nome do serviço, a data e a hora da foto.
- **Lista de pedidos:** etiqueta com um ícone de câmera e o número de fotos do pedido.

![Item com detalhes e fotos](wireframes/11-order-item-details-photos.svg)

**Como as fotos são guardadas:**

- A câmera e a galeria devolvem um arquivo temporário. `photo-storage.js` copia esse arquivo para a pasta `order-photos/` dentro da área do app (`documentDirectory`), que não é apagada quando o app fecha.
- O pedido guarda só o endereço do arquivo (`uri`), nunca a imagem. Assim o AsyncStorage continua leve.
- As fotos são comprimidas (qualidade 0,6) e ficam com algumas centenas de KB cada.
- **Limpeza automática:** sempre que a lista de pedidos é carregada, `cleanupOrphanPhotos()` apaga da pasta as fotos que nenhum pedido usa mais. São fotos removidas na edição, tiradas em um formulário que não foi salvo, ou de pedidos excluídos.
- As fotos **ficam só neste aparelho**, como o resto dos dados. Elas não vão para o PDF do orçamento nem para nenhum servidor.

**Permissões:** na primeira vez, o Android ou o iOS pede acesso à câmera ou às fotos. Os textos desse pedido estão no plugin `expo-image-picker` do `app.json`. O app **não** pede acesso ao microfone. Se o acesso for negado, um aviso explica o motivo e oferece o botão "Abrir configurações".

| Arquivo | Papel |
| --- | --- |
| `src/storage/photo-storage.js` | abre câmera e galeria, copia as fotos para a pasta do app e apaga as que sobraram |
| `src/components/ItemPhotos.js` | miniaturas, botões Câmera e Galeria, remover foto |
| `src/components/PhotoViewer.js` | foto em tela cheia, com setas |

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
| `ServiceForm` | `initialService`, `categories`, `showSaveToggle`, `onSubmit`, `onCancel` | catálogo e serviço avulso |
| `ItemDetailsEditor` | `item`, `itemQuantity`, `details`, `onChange` | linha de serviço do pedido |
| `PixCard` | `order`, `onSendWhatsApp`, `compact` | A LavaSec e detalhe do pedido |
| `ItemPhotos` | `item`, `photos`, `onChange` (sem ele, só exibe) | linha de serviço do pedido e detalhe do pedido |
| `PhotoViewer` | `photos`, `initialIndex`, `title`, `visible`, `onClose` | dentro de `ItemPhotos` |

## Wireframes das telas novas

| Orçamentos | Novo orçamento | Orçamento | Clientes | Cliente | Item com detalhes e fotos |
| --- | --- | --- | --- | --- | --- |
| ![](wireframes/06-quotes.svg) | ![](wireframes/07-quote-form.svg) | ![](wireframes/08-quote-details.svg) | ![](wireframes/09-clients.svg) | ![](wireframes/10-client-details.svg) | ![](wireframes/11-order-item-details-photos.svg) |

## Ajustes

- **Preços:** os valores do catálogo fixo são de referência e podem ser ajustados em `src/constants/services.js`. Serviços e preços novos podem ser criados direto no app, na tela Catálogo de serviços.
- **Horário, WhatsApp e Pix:** ficam em `src/constants/lavasec-info.js`.
