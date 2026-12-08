# Modelo do dado

O app guarda dois tipos de registro no AsyncStorage, cada um em sua chave:

| Chave | Conteúdo | Funções em |
| --- | --- | --- |
| `@laundry-orders:orders` | array de **pedidos** (ordens de serviço) | `src/storage/order-storage.js` |
| `@laundry-orders:quotes` | array de **orçamentos** | `src/storage/quote-storage.js` |
| `@laundry-orders:catalog` | **categorias e serviços personalizados** | `src/storage/catalog-storage.js` |

O AsyncStorage é importado em um único arquivo, `src/storage/storage-client.js`, que reúne as chaves (`STORAGE_KEYS`) e as funções `readJson` e `writeJson`. Os três arquivos acima usam só essas funções, e as telas usam só as funções deles.

**Clientes** não têm uma chave própria. A tela Clientes monta a lista a partir dos pedidos, agrupando pelo telefone (`buildClients` em `src/utils/order-helpers.js`). Assim não existe cadastro duplicado para manter em dia.

## Pedido (versão 2)

| Campo | Tipo | Obrigatório | Exemplo | Regra |
| --- | --- | --- | --- | --- |
| `id` | string | sim (gerado) | `"1765224000000"` | `Date.now()` em texto |
| `code` | number | sim (gerado) | `42` | número sequencial exibido como `#0042` |
| `customerName` | string | sim | `"Mariana Souza"` | de 3 a 60 caracteres |
| `customerPhone` | string | sim | `"11987654321"` | só dígitos, 10 ou 11 números |
| `items` | array | sim | ver abaixo | de 1 a 20 serviços |
| `deliveryType` | string | sim | `"delivery"` | `pickup` (retira no balcão) ou `delivery` (coleta e entrega) |
| `deliveryAddress` | string | se `delivery` | `"Rua das Flores, 120"` | mínimo de 8 caracteres quando há entrega |
| `deliveryFee` | number | sim (calculado) | `10` | `10` com coleta e entrega, `0` no balcão |
| `status` | string | sim | `"washing"` | `received`, `washing`, `ironing`, `ready` ou `delivered` |
| `dueDate` | string | sim | `"2026-12-10"` | data ISO, digitada como DD/MM/AAAA, até 60 dias à frente |
| `paymentStatus` | string | sim | `"pending"` | `pending` (a receber) ou `paid` (pago) |
| `paymentMethod` | string \| null | se pago | `"pix"` | `pix`, `cash` ou `card` |
| `paidAt` | string \| null | não | `"2026-12-10T17:00:00.000Z"` | quando o pagamento foi registrado no detalhe |
| `notes` | string | não | `"Mancha de vinho na manga"` | até 200 caracteres |
| `totalPrice` | number | sim (calculado) | `94` | soma dos itens + taxa de entrega |
| `fromQuoteId` | string \| null | não | `"1765230000000"` | orçamento que originou o pedido |
| `createdAt` / `updatedAt` | string | sim (gerado) | `"2026-12-08T14:30:00.000Z"` | criação e última alteração |

Cada **item** do pedido guarda uma cópia do nome, da unidade e do preço do serviço no momento do pedido. Assim, se a tabela de preços mudar, os pedidos antigos continuam com o valor combinado.

| Campo do item | Exemplo | Regra |
| --- | --- | --- |
| `serviceKey` | `"washAndIron"` | chave do serviço no catálogo |
| `label` | `"Lavar e passar"` | nome exibido |
| `unit` / `unitPlural` | `"peça"` / `"peças"` | unidade de cobrança |
| `decimal` | `false` | `true` para kg e m² (aceita 6,5) |
| `quantity` | `12` | maior que zero e até 200 |
| `unitPrice` | `7` | preço por unidade |
| `icon` | `"tshirt-crew"` | ícone do serviço (usado em serviços personalizados e avulsos) |
| `details` | ver abaixo | lista de detalhes do item; pode ser vazia |
| `photos` | ver abaixo | fotos da peça; opcional, até 6 por item |

`serviceKey` é `null` em um **serviço avulso**, criado só para aquele pedido.

Cada **foto** guarda só o endereço do arquivo, nunca a imagem. O arquivo fica na pasta `order-photos/` do app:

| Campo da foto | Exemplo | Regra |
| --- | --- | --- |
| `id` | `"1765224200000-k3l4m"` | gerado ao anexar |
| `uri` | `"file:///.../order-photos/1765224200000-k3l4m.jpg"` | arquivo copiado para a pasta permanente do app |
| `createdAt` | `"2026-12-08T14:31:00.000Z"` | quando a foto foi anexada |

Arquivos da pasta que nenhum pedido usa são apagados por `cleanupOrphanPhotos()` quando a lista de pedidos carrega.

Cada **detalhe** descreve uma ou mais unidades do item. Todos os campos de texto são opcionais, mas pelo menos um precisa estar preenchido:

| Campo do detalhe | Exemplo | Regra |
| --- | --- | --- |
| `id` | `"1765224100000-a1b2c"` | gerado no formulário |
| `quantity` | `2` | quantas unidades o detalhe descreve; `null` em kg e m². A soma não passa da quantidade do item |
| `color` | `"Branco"` | até 60 caracteres |
| `brand` | `"Adidas"` | até 60 caracteres |
| `model` | `"Superstar"` | até 60 caracteres |
| `size` | `"38"` ou `"2 x 3 m"` | tamanho ou medida, até 60 caracteres |
| `note` | `"Mancha na sola"` | outros detalhes, até 60 caracteres |

```json
{
  "id": "1765224000000",
  "code": 42,
  "customerName": "Mariana Souza",
  "customerPhone": "11987654321",
  "items": [
    { "serviceKey": "washAndIron", "label": "Lavar e passar", "unit": "peça", "unitPlural": "peças", "decimal": false, "quantity": 12, "unitPrice": 7, "details": [] },
    {
      "serviceKey": "sneakers", "label": "Tênis", "unit": "par", "unitPlural": "pares", "decimal": false, "quantity": 1, "unitPrice": 45,
      "details": [
        { "id": "1765224100000-a1b2c", "quantity": 1, "color": "Preto", "brand": "Nike", "model": "Air Max", "size": "42", "note": "" }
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
  "paidAt": null,
  "notes": "Mancha de vinho na manga direita",
  "totalPrice": 139,
  "fromQuoteId": null,
  "createdAt": "2026-12-08T14:30:00.000Z",
  "updatedAt": "2026-12-08T15:10:00.000Z"
}
```

### Migração dos pedidos antigos

Na primeira versão, cada pedido tinha um único serviço (`serviceType` + `quantity`). Esses pedidos **não são apagados nem regravados**: `normalizeOrder()` em `order-storage.js` converte cada um ao ler.

| Campo antigo | Vira |
| --- | --- |
| `serviceType` + `quantity` | um item em `items`, com `unitPrice = totalPrice / quantity` (o total não muda) |
| sem `deliveryType` | `pickup`, `deliveryAddress: ""`, `deliveryFee: 0` |
| sem `paymentStatus` | `paid` se o pedido já foi entregue, senão `pending` |

Itens sem `details` ou `photos` (salvos antes de esses campos existirem) ganham `details: []` e `photos: []`.

Na próxima vez que o pedido é salvo, ele é gravado já no formato novo.

## Orçamento

Segue o modelo de orçamento em PDF que a LavaSec já usa: cliente, descrição dos serviços, tabela "Custo detalhado" (item, cor, quantidade, preço unitário e preço final) e total.

| Campo | Tipo | Obrigatório | Exemplo | Regra |
| --- | --- | --- | --- | --- |
| `id` | string | sim (gerado) | `"1765230000000"` | `Date.now()` em texto |
| `code` | number | sim (gerado) | `7` | sequencial próprio dos orçamentos, exibido como `#0007` |
| `clientName` | string | sim | `"Restaurante Sabor da Vila"` | de 3 a 60 caracteres (pessoa ou empresa) |
| `clientPhone` | string | não | `"11987654321"` | se preenchido, 10 ou 11 dígitos |
| `clientAddress` | string | não | `"Rua das Flores, 120"` | até 160 caracteres |
| `clientReference` | string | não | `"Entrada pela lateral"` | até 80 caracteres |
| `services` | string[] | não | `["Lavagem e passadoria das peças."]` | linhas da "Descrição dos serviços" |
| `items` | array | sim | ver abaixo | de 1 a 30 itens |
| `notes` | string | não | `"Prazo de 3 dias úteis."` | até 400 caracteres |
| `status` | string | sim | `"sent"` | `draft` (rascunho), `sent` (enviado) ou `approved` (virou pedido) |
| `sentAt` | string | não | `"2026-12-08T16:00:00.000Z"` | quando o PDF foi compartilhado pela primeira vez |
| `orderId` | string | não | `"1765240000000"` | pedido criado a partir deste orçamento |
| `fromOrderId` | string \| null | não | `"1765224000000"` | pedido usado para preencher o orçamento |
| `createdAt` / `updatedAt` | string | sim (gerado) | — | criação e última alteração |

| Campo do item | Exemplo | Regra |
| --- | --- | --- |
| `id` | `"1765230000000-x1y2z"` | gerado no formulário |
| `serviceKey` | `"washAndIron"` ou `null` | `null` em item livre |
| `description` | `"Uniforme de cozinha"` | obrigatório |
| `color` | `"Azul"` | opcional |
| `quantity` | `40` | maior que zero; aceita decimal (kg, m²) |
| `unit` | `"peça"` | unidade usada na conversão para pedido |
| `unitPrice` | `7` | aceita zero (cortesia) |

## Catálogo personalizado

Fica em `@laundry-orders:catalog` e guarda só o que o atendente criou. A tabela fixa continua no código. `buildCatalog()` junta as duas partes para as telas.

```json
{
  "categories": [
    { "key": "category-1765300000000-x1y2", "label": "Artigos de bebê", "icon": "baby-face-outline", "custom": true }
  ],
  "services": [
    {
      "key": "service-1765300100000-z9w8", "category": "category-1765300000000-x1y2",
      "label": "Carrinho de bebê", "description": "Tecido e estrutura", "price": 80,
      "unit": "peça", "unitPlural": "peças", "decimal": false, "icon": "tag-outline", "custom": true
    }
  ]
}
```

Um serviço personalizado pode ficar em uma categoria personalizada ou em uma categoria da tabela LavaSec. Excluir uma categoria personalizada exclui também os serviços dela.

## Fluxo de status

```
Pedido:      received → washing → ironing → ready → delivered
             Recebido   Lavando   Passando   Pronto   Entregue

Pagamento:   pending (A receber) ⇄ paid (Pago via Pix, Dinheiro ou Cartão)

Orçamento:   draft (Rascunho) → sent (Enviado) → approved (Virou pedido)
```

## Catálogo de serviços

Os preços ficam em `src/constants/services.js`. São valores de referência criados para o app (a LavaSec ainda não tinha uma tabela fixa) e podem ser ajustados nesse arquivo sem mexer nas telas.

| Categoria | Serviço | Unidade | Preço |
| --- | --- | --- | --- |
| Dia a dia | Lavagem por quilo | kg | R$ 18,00 |
| Dia a dia | Lavar e passar por quilo | kg | R$ 28,00 |
| Dia a dia | Lavar e passar | peça | R$ 7,00 |
| Dia a dia | Só passar | peça | R$ 4,50 |
| Sociais e delicadas | Lavagem a seco | peça | R$ 25,00 |
| Sociais e delicadas | Terno completo | peça | R$ 45,00 |
| Sociais e delicadas | Vestido de festa | peça | R$ 60,00 |
| Sociais e delicadas | Lã e tricô | peça | R$ 22,00 |
| Cama e banho | Jogo de lençol | jogo | R$ 22,00 |
| Cama e banho | Cobertor ou manta | peça | R$ 40,00 |
| Cama e banho | Edredom solteiro | peça | R$ 45,00 |
| Cama e banho | Edredom casal ou queen | peça | R$ 60,00 |
| Cama e banho | Edredom king | peça | R$ 75,00 |
| Cama e banho | Travesseiro | peça | R$ 30,00 |
| Cama e banho | Toalhas e roupões | kg | R$ 20,00 |
| Tênis e tapetes | Tênis | par | R$ 45,00 |
| Tênis e tapetes | Tapete | m² | R$ 35,00 |
| Tênis e tapetes | Cortina | m² | R$ 18,00 |
| Tênis e tapetes | Mochila ou bolsa | peça | R$ 40,00 |
| Tênis e tapetes | Bicho de pelúcia | peça | R$ 35,00 |
| Extras | Remoção de manchas | peça | R$ 15,00 |
| Extras | Cuidados especiais | peça | R$ 45,00 |
| — | Coleta e entrega (taxa fixa) | pedido | R$ 10,00 |
