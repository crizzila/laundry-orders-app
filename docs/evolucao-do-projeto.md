# Evolução do projeto

Este documento conta como o app chegou à versão atual: o problema que motivou cada etapa, o que mudou e onde está no código. Cada etapa corresponde a um grupo de commits na `main` (`git log --oneline`). As duas entregas da disciplina estão marcadas com as tags `ado-2` e `ado-3`.

| Etapa | Foco | Telas | Chaves no AsyncStorage | Bibliotecas novas |
| --- | --- | --- | --- | --- |
| 1 · ADO 2 | planejamento, componentes e telas estáticas | 5 (com dados fixos) | — | navegação, fontes |
| 2 · ADO 3 | navegação, lista, formulário e validação | 5 | — | — |
| 3 · Versão 1 | persistência, resumo, A LavaSec e APK | 5 | `orders` | `async-storage` |
| 4 · Versão 2 | rotina real do balcão e orçamentos em PDF | 9 | `orders`, `quotes` | `expo-print`, `expo-sharing`, `expo-file-system` |
| 5 · Versão 2.1 | liberdade para o atendente e Pix | 10 | `orders`, `quotes`, `catalog` | `expo-clipboard` |
| 6 · Versão 2.2 | fotos das peças | 10 | `orders`, `quotes`, `catalog` (+ pasta de fotos) | `expo-image-picker` |

## Etapa 1 · ADO 2: planejamento e telas estáticas

**Problema:** a LavaSec controlava os pedidos em papel. Isso dificultava responder ao cliente que pergunta se a roupa já está pronta.

**O que foi feito:**
- modelo do dado ([`data-model.md`](data-model.md));
- wireframes de 5 telas ([`wireframes/`](wireframes/));
- fluxo de navegação;
- tema com a identidade da LavaSec (cores, fontes e logo);
- componentes reutilizáveis;
- telas com dados fixos.

**Relatório:** [`ado-2.md`](ado-2.md).

**Commits:** do `chore: create expo project…` até `docs: add ado-2 report…` (tag `ado-2`).

## Etapa 2 · ADO 3: navegação, lista e formulário

**O que foi feito:**
- **Navegação:** stack com abas, e o `orderId` passa em `route.params`.
- **Lista:** `FlatList` com busca e filtro por status.
- **Formulário de pedido:** validação por campo, máscaras e teclado adequado a cada campo.
- **Análise de UX/UI.**

**Relatório:** [`ado-3.md`](ado-3.md).

**Commits:** de `feat: add stack and tab navigation…` até `docs: add ado-3 report…` (tag `ado-3`).

## Etapa 3 · Versão 1: persistência e entrega

**O que foi feito:**
- os pedidos passam a ser salvos no AsyncStorage;
- excluir pede confirmação;
- o status avança com um toque;
- tela Resumo;
- tela A LavaSec com mapa, Instagram e tabela de preços;
- perfil do EAS para gerar o APK;
- README.

**Commits:** de `feat: persist orders with async storage` até `docs: write readme…`.

## Etapa 4 · Versão 2: a rotina real do balcão

**Problema:** nos testes no celular, o app pareceu "cru". Faltava o que o balcão faz todo dia:
- só havia 4 serviços, e um por pedido;
- não tinha como avisar o cliente;
- não havia controle de pagamento nem de entrega;
- o mapa apontava para a casa vizinha;
- o orçamento em PDF era feito fora do app.

**O que foi feito:**
- catálogo com 22 serviços em 5 categorias, e pedido com vários itens;
- coleta e entrega com taxa;
- pagamento por Pix, Dinheiro ou Cartão;
- aviso no WhatsApp;
- Home com o resumo do dia;
- aba Clientes;
- orçamentos em PDF no modelo da LavaSec.

Os pedidos antigos são convertidos na leitura, sem mudar o valor total.

**Documentação:** seções 1 a 8 de [`melhorias-v2.md`](melhorias-v2.md).

**Commits:** de `chore: add expo-print…` até `docs: document v2 features…`.

## Etapa 5 · Versão 2.1: liberdade para o atendente

**Problema:** a tabela fixa não cobria tudo. Às vezes faltava uma categoria, às vezes era um serviço feito só de vez em quando. O campo único de observações também não dava conta de "3 pares de tênis, cada um de uma marca e de um tamanho". E a chave Pix tinha que ser digitada toda vez.

**O que foi feito:**
- categorias e serviços criados no app, mais o serviço avulso;
- detalhes por item (cor, marca, modelo, tamanho), que também entram na busca;
- cartão Pix com "copiar chave" e "copiar mensagem";
- horário e WhatsApp reais da loja.

**Documentação:** seções 9 a 11 de [`melhorias-v2.md`](melhorias-v2.md).

**Commits:** de `feat: set store whatsapp, pix key and opening hours` até `docs: document custom catalog, item details and pix card`.

## Etapa 6 · Versão 2.2: fotos das peças

**Problema:** detalhes em texto ajudam, mas a foto mostra na hora qual é a peça. Ela também registra o estado da peça ao chegar (mancha, estrago, cor exata). O atendente pediu para tirar a foto do tênis no momento de fazer a notinha.

**O que foi feito:**
- cada serviço do pedido ganhou a seção **Fotos (opcional)**, com os botões **Câmera** e **Galeria**, até 6 fotos;
- as fotos aparecem em miniatura no detalhe do pedido e abrem em tela cheia;
- o card da lista mostra quantas fotos o pedido tem.

**Documentação:** seção 12 de [`melhorias-v2.md`](melhorias-v2.md).

**Commits:** `chore: add expo-image-picker…`, `feat: attach optional photos…` e `docs: document item photos…`.

## Como o formulário de pedido evoluiu

| ADO 2 / ADO 3 | Versão 2.2 |
| --- | --- |
| ![Formulário original](wireframes/03-order-form.svg) | ![Item com detalhes e fotos](wireframes/11-order-item-details-photos.svg) |
| um serviço por pedido, escolhido em 4 cartões, e um campo de observações | vários serviços do catálogo (fixo, personalizado ou avulso); cada um com quantidade, detalhes por unidade e fotos |

## Como o dado evoluiu

| Versão | Item do pedido |
| --- | --- |
| 1 | `serviceType` + `quantity` direto no pedido (um serviço só) |
| 2 | `items[]` com `serviceKey`, `label`, `unit`, `quantity` e `unitPrice` |
| 2.1 | + `details[]` (cor, marca, modelo, tamanho, outros) e `icon`; `serviceKey: null` em serviço avulso |
| 2.2 | + `photos[]` (`id`, `uri`, `createdAt`) |

Todas as versões são lidas por `normalizeOrder()` em `src/storage/order-storage.js`. Um pedido salvo em qualquer versão anterior abre normalmente: os campos novos entram vazios. Os detalhes estão em [`data-model.md`](data-model.md).
