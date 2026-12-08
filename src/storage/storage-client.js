import AsyncStorage from '@react-native-async-storage/async-storage';

// Único arquivo do app que importa o AsyncStorage.
// order-storage.js, quote-storage.js e catalog-storage.js usam só estas duas funções,
// e as telas usam só as funções daqueles arquivos.

// Chaves do AsyncStorage, todas reunidas aqui.
export const STORAGE_KEYS = {
  ORDERS: '@laundry-orders:orders',
  QUOTES: '@laundry-orders:quotes',
  CATALOG: '@laundry-orders:catalog',
};

// Lê e converte o JSON salvo. Sem nada salvo, devolve o valor padrão.
export async function readJson(key, fallback) {
  const json = await AsyncStorage.getItem(key);
  return json ? JSON.parse(json) : fallback;
}

export async function writeJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}
