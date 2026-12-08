# Modelo do dado

O app guarda **pedidos (ordens de serviço)** da Lavanderia LavaSec. Cada pedido é um objeto salvo no AsyncStorage, dentro de um array, na chave `@laundry-orders:orders`.

| Campo | Tipo | Obrigatório | Exemplo | Regra |
| --- | --- | --- | --- | --- |
| `id` | string | sim (gerado) | `"1765224000000"` | `Date.now()` em texto |
| `code` | number | sim (gerado) | `42` | número sequencial exibido como `#0042` |
| `customerName` | string | sim | `"Mariana Souza"` | mínimo de 3 caracteres |
| `customerPhone` | string | sim | `"11987654321"` | só dígitos, 10 ou 11 números |
| `serviceType` | string | sim | `"washAndIron"` | `washAndIron`, `washByKilo`, `dryCleaning` ou `specialCare` |
| `quantity` | number | sim | `12` | peças ou quilos, de 1 a 200 |
| `status` | string | sim | `"washing"` | `received`, `washing`, `ironing`, `ready` ou `delivered` |
| `dueDate` | string | sim | `"2026-12-10"` | data válida no formato ISO, digitada como DD/MM/AAAA |
| `notes` | string | não | `"Mancha de vinho na manga direita"` | até 200 caracteres |
| `totalPrice` | number | sim (calculado) | `84` | preço do serviço × quantidade, calculado ao salvar |
| `createdAt` | string | sim (gerado) | `"2026-12-08T14:30:00.000Z"` | data de criação |
| `updatedAt` | string | sim (gerado) | `"2026-12-08T15:10:00.000Z"` | data da última alteração |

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

## Fluxo de status

```
received → washing → ironing → ready → delivered
Recebido   Lavando   Passando   Pronto   Entregue
```

## Tabela de serviços

| `serviceType` | Nome na tela | Unidade | Preço |
| --- | --- | --- | --- |
| `washAndIron` | Lavar e passar | peça | R$ 7,00 |
| `washByKilo` | Lavagem por quilo | kg | R$ 18,00 |
| `dryCleaning` | Lavagem a seco | peça | R$ 25,00 |
| `specialCare` | Cuidados especiais (edredom, tênis, estofado) | peça | R$ 45,00 |
