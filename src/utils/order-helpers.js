import { UNITS, getService, getUnitKey } from '../constants/services';
import { firstName, formatCurrency, formatOrderCode, formatQuantity, isoDateToBr, onlyDigits } from './format';
import { countDetailUnits, createDetailId, formatDetail } from './item-details';

// "Lavar e passar" ou "Lavar e passar + 2 serviços"
export function summarizeItems(items = []) {
  if (items.length === 0) return 'Sem serviços';
  const [first, ...others] = items;
  if (others.length === 0) return first.label;
  return `${first.label} + ${others.length} ${others.length === 1 ? 'serviço' : 'serviços'}`;
}

// "12 peças · 3 kg"
export function summarizeQuantities(items = []) {
  const byUnit = {};
  items.forEach((item) => {
    byUnit[item.unit] = (byUnit[item.unit] || { amount: 0, item });
    byUnit[item.unit].amount += Number(item.quantity) || 0;
  });
  return Object.values(byUnit)
    .map(({ amount, item }) => `${formatQuantity(amount)} ${amount === 1 ? item.unit : item.unitPlural}`)
    .join(' · ');
}

// Ícone do primeiro serviço, usado no card da lista.
export function getOrderIcon(order) {
  const first = order.items?.[0];
  const service = first ? getService(first.serviceKey) : null;
  if (service) return service.icon;
  return first?.icon || 'tshirt-crew-outline';
}

// Mensagem do WhatsApp para o cliente, de acordo com a etapa do pedido.
export function buildCustomerMessage(order) {
  const name = firstName(order.customerName);
  const code = formatOrderCode(order.code);
  const total = formatCurrency(order.totalPrice);
  const isPaid = order.paymentStatus === 'paid';
  const payment = isPaid ? 'O pagamento já está confirmado.' : `Valor: ${total}.`;
  const isDelivery = order.deliveryType === 'delivery';

  switch (order.status) {
    case 'ready':
      return isDelivery
        ? `Olá, ${name}! Seu pedido ${code} na Lavanderia LavaSec está pronto e logo sai para entrega. ${payment}`
        : `Olá, ${name}! Seu pedido ${code} na Lavanderia LavaSec está pronto para retirada. ${payment} Te esperamos!`;
    case 'delivered':
      return `Olá, ${name}! Obrigado por escolher a Lavanderia LavaSec. Seu pedido ${code} foi entregue. Qualquer coisa, é só chamar!`;
    case 'received':
      return `Olá, ${name}! Recebemos seu pedido ${code} na Lavanderia LavaSec. A previsão de entrega é ${isoDateToBr(order.dueDate)}. ${payment}`;
    default:
      return `Olá, ${name}! Seu pedido ${code} na Lavanderia LavaSec está em andamento. A previsão de entrega é ${isoDateToBr(order.dueDate)}.`;
  }
}

// Clientes não têm cadastro próprio: são montados a partir dos pedidos,
// agrupando pelo telefone (ou pelo nome, quando não há telefone).
export function buildClients(orders) {
  const map = new Map();

  orders.forEach((order) => {
    const phone = onlyDigits(order.customerPhone);
    const key = phone || order.customerName.trim().toLowerCase();
    const current = map.get(key) || {
      key,
      name: order.customerName,
      phone,
      address: '',
      orders: [],
      totalSpent: 0,
      openCount: 0,
      lastOrderAt: null,
    };

    current.orders.push(order);
    current.totalSpent += Number(order.totalPrice) || 0;
    if (order.status !== 'delivered') current.openCount += 1;
    if (!current.lastOrderAt || order.createdAt > current.lastOrderAt) {
      current.lastOrderAt = order.createdAt;
      current.name = order.customerName;
      if (order.deliveryAddress) current.address = order.deliveryAddress;
    }
    map.set(key, current);
  });

  return Array.from(map.values())
    .map((client) => ({ ...client, orders: client.orders.sort((a, b) => b.code - a.code) }))
    .sort((a, b) => (b.lastOrderAt || '').localeCompare(a.lastOrderAt || ''));
}

// Converte os itens de um pedido em itens de orçamento (descrição, cor, quantidade e preço).
// Itens com detalhes viram uma linha por detalhe: "Tênis – Nike Air Max, Tam. 42", cor "Preto".
export function orderItemsToQuoteItems(items = []) {
  const lines = [];
  items.forEach((item, index) => {
    const base = {
      serviceKey: item.serviceKey || null,
      unit: item.unit,
      unitPrice: Number(item.unitPrice) || 0,
    };
    const quantity = Number(item.quantity) || 1;
    const details = item.details || [];

    if (details.length === 0 || item.decimal) {
      const summary = details.map(formatDetail).join('; ');
      lines.push({ ...base, id: `${Date.now()}-${index}`, description: summary ? `${item.label} – ${summary}` : item.label, color: '', quantity });
      return;
    }

    details.forEach((detail, detailIndex) => {
      const { color, ...rest } = detail;
      const extra = formatDetail({ ...rest, color: '' });
      lines.push({
        ...base,
        id: `${Date.now()}-${index}-${detailIndex}`,
        description: extra ? `${item.label} – ${extra}` : item.label,
        color: color || '',
        quantity: Number(detail.quantity) || 1,
      });
    });
    const leftover = quantity - countDetailUnits(details);
    if (leftover > 0) {
      lines.push({ ...base, id: `${Date.now()}-${index}-rest`, description: item.label, color: '', quantity: leftover });
    }
  });
  return lines;
}

// Converte os itens de um orçamento em itens de pedido.
export function quoteItemsToOrderItems(items = []) {
  return items.map((item) => {
    const service = getService(item.serviceKey);
    // Serviço do catálogo fixo, ou a unidade gravada no orçamento (peça, par, jogo, kg, m²).
    const unitInfo = service || UNITS[getUnitKey(item.unit || 'peça')];
    return {
      serviceKey: item.serviceKey || null,
      label: item.description,
      icon: service ? service.icon : undefined,
      unit: unitInfo.unit,
      unitPlural: unitInfo.unitPlural,
      decimal: unitInfo.decimal || !Number.isInteger(Number(item.quantity)),
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
      // A cor do orçamento vira um detalhe do item no pedido.
      details: item.color
        ? [{ id: createDetailId(), quantity: Number.isInteger(Number(item.quantity)) ? Number(item.quantity) : null, color: item.color, brand: '', model: '', size: '', note: '' }]
        : [],
    };
  });
}
