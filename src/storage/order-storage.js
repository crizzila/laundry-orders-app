import AsyncStorage from '@react-native-async-storage/async-storage';

// Único arquivo do app que acessa o AsyncStorage. As telas só chamam estas funções.
const STORAGE_KEY = '@laundry-orders:orders';

export async function getOrders() {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  return json ? JSON.parse(json) : [];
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
