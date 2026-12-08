import AsyncStorage from '@react-native-async-storage/async-storage';

// Categorias e serviços criados pelo atendente. O catálogo fixo fica em
// constants/services.js; aqui ficam só os acréscimos, salvos no aparelho.
const STORAGE_KEY = '@laundry-orders:catalog';

const EMPTY_CATALOG = { categories: [], services: [] };

function newKey(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function getCustomCatalog() {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  if (!json) return EMPTY_CATALOG;
  const data = JSON.parse(json);
  return { categories: data.categories || [], services: data.services || [] };
}

async function saveCustomCatalog(catalog) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
}

export async function createCategory({ label, icon }) {
  const catalog = await getCustomCatalog();
  const category = { key: newKey('category'), label, icon, custom: true };
  await saveCustomCatalog({ ...catalog, categories: [...catalog.categories, category] });
  return category;
}

export async function updateCategory(categoryKey, changes) {
  const catalog = await getCustomCatalog();
  await saveCustomCatalog({
    ...catalog,
    categories: catalog.categories.map((category) => (category.key === categoryKey ? { ...category, ...changes } : category)),
  });
}

// Apagar uma categoria apaga os serviços personalizados dela.
// Pedidos já feitos não mudam, porque cada item guarda uma cópia do serviço.
export async function deleteCategory(categoryKey) {
  const catalog = await getCustomCatalog();
  await saveCustomCatalog({
    categories: catalog.categories.filter((category) => category.key !== categoryKey),
    services: catalog.services.filter((service) => service.category !== categoryKey),
  });
}

// Cria (sem key) ou altera (com key) um serviço personalizado.
export async function saveService(serviceData) {
  const catalog = await getCustomCatalog();
  if (serviceData.key) {
    const service = { ...serviceData, custom: true };
    await saveCustomCatalog({
      ...catalog,
      services: catalog.services.map((item) => (item.key === service.key ? service : item)),
    });
    return service;
  }
  const service = { ...serviceData, key: newKey('service'), custom: true };
  await saveCustomCatalog({ ...catalog, services: [...catalog.services, service] });
  return service;
}

export async function deleteService(serviceKey) {
  const catalog = await getCustomCatalog();
  await saveCustomCatalog({ ...catalog, services: catalog.services.filter((service) => service.key !== serviceKey) });
}
