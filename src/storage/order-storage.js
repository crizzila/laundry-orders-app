import AsyncStorage from '@react-native-async-storage/async-storage';

import { getService } from '../constants/services';

// Os arquivos da pasta storage/ são os únicos que acessam o AsyncStorage.
// As telas só chamam estas funções.
const STORAGE_KEY = '@laundry-orders:orders';

// A versão 1 do app guardava um único serviço por pedido (serviceType + quantity).
// A versão 2 guarda uma lista de itens, além de pagamento e entrega.
// Esta função converte pedidos antigos na leitura, sem perder nenhum dado.
export function normalizeOrder(order) {
  const { serviceType, quantity, ...rest } = order;

  let items = Array.isArray(order.items) ? order.items : null;
  if (!items || items.length === 0) {
    const service = getService(serviceType);
    const amount = Number(quantity) || 1;
    items = [
      {
        serviceKey: serviceType || null,
        label: service ? service.label : 'Serviço',
        unit: service ? service.unit : 'peça',
        unitPlural: service ? service.unitPlural : 'peças',
        decimal: service ? service.decimal : false,
        quantity: amount,
        // Usa o valor que foi salvo, para o total antigo continuar igual.
        unitPrice: order.totalPrice ? Math.round((order.totalPrice / amount) * 100) / 100 : service?.price || 0,
      },
    ];
  }

  // Versão 3: cada item pode ter detalhes (cor, marca, modelo, tamanho...) e fotos.
  items = items.map((item) => ({
    ...item,
    details: Array.isArray(item.details) ? item.details : [],
    photos: Array.isArray(item.photos) ? item.photos : [],
  }));

  return {
    ...rest,
    items,
    deliveryType: order.deliveryType || 'pickup',
    deliveryAddress: order.deliveryAddress || '',
    deliveryFee: Number(order.deliveryFee) || 0,
    // Pedidos antigos já entregues são considerados pagos.
    paymentStatus: order.paymentStatus || (order.status === 'delivered' ? 'paid' : 'pending'),
    paymentMethod: order.paymentMethod || null,
    notes: order.notes || '',
  };
}

export async function getOrders() {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  const orders = json ? JSON.parse(json) : [];
  return orders.map(normalizeOrder);
}

export async function saveOrders(orders) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export async function getOrderById(orderId) {
  const orders = await getOrders();
  return orders.find((order) => order.id === orderId) || null;
}

export async function createOrder(orderData) {
  const orders = await getOrders();
  const lastCode = orders.reduce((max, order) => Math.max(max, order.code || 0), 0);
  const now = new Date().toISOString();

  const newOrder = {
    ...orderData,
    id: String(Date.now()),
    code: lastCode + 1,
    createdAt: now,
    updatedAt: now,
  };

  await saveOrders([newOrder, ...orders]);
  return newOrder;
}

export async function updateOrder(orderId, changes) {
  const orders = await getOrders();
  let updatedOrder = null;

  const updatedOrders = orders.map((order) => {
    if (order.id !== orderId) return order;
    updatedOrder = { ...order, ...changes, updatedAt: new Date().toISOString() };
    return updatedOrder;
  });

  if (!updatedOrder) {
    throw new Error('Pedido não encontrado.');
  }

  await saveOrders(updatedOrders);
  return updatedOrder;
}

export async function deleteOrder(orderId) {
  const orders = await getOrders();
  await saveOrders(orders.filter((order) => order.id !== orderId));
}
