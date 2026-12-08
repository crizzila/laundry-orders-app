// Catálogo de serviços e preços da LavaSec, agrupado por categoria.
// Os preços são de referência (média de lavanderias de bairro em São Paulo)
// e podem ser ajustados aqui sem mexer nas telas.

export const SERVICE_CATEGORIES = [
  { key: 'everyday', label: 'Dia a dia', icon: 'tshirt-crew' },
  { key: 'delicate', label: 'Sociais e delicadas', icon: 'hanger' },
  { key: 'bedBath', label: 'Cama e banho', icon: 'bed-outline' },
  { key: 'shoesRugs', label: 'Tênis e tapetes', icon: 'shoe-sneaker' },
  { key: 'extras', label: 'Extras', icon: 'star-four-points-outline' },
];

// unit: como o serviço é cobrado. decimal: aceita quantidade quebrada (ex.: 6,5 kg).
export const UNITS = {
  piece: { unit: 'peça', unitPlural: 'peças', decimal: false },
  pair: { unit: 'par', unitPlural: 'pares', decimal: false },
  set: { unit: 'jogo', unitPlural: 'jogos', decimal: false },
  kilo: { unit: 'kg', unitPlural: 'kg', decimal: true },
  squareMeter: { unit: 'm²', unitPlural: 'm²', decimal: true },
};

// Opções de unidade nos formulários de serviço personalizado e avulso.
export const UNIT_OPTIONS = [
  { key: 'piece', label: 'Peça' },
  { key: 'pair', label: 'Par' },
  { key: 'set', label: 'Jogo' },
  { key: 'kilo', label: 'Kg' },
  { key: 'squareMeter', label: 'm²' },
];

export function getUnitKey(unit) {
  const entry = Object.entries(UNITS).find(([, info]) => info.unit === unit);
  return entry ? entry[0] : 'piece';
}

// Ícones que o atendente pode escolher para uma categoria nova.
export const CATEGORY_ICON_OPTIONS = [
  'tag-outline',
  'star-outline',
  'tshirt-crew-outline',
  'hanger',
  'shoe-sneaker',
  'bed-outline',
  'rug',
  'bag-personal-outline',
  'baby-face-outline',
  'dog',
  'car-outline',
  'sofa-outline',
  'curtains',
  'briefcase-outline',
  'heart-outline',
  'snowflake',
];

// Serviço avulso ou personalizado sem ícone próprio.
export const CUSTOM_SERVICE_ICON = 'tag-outline';

export const SERVICES = [
  // Dia a dia
  { key: 'washByKilo', category: 'everyday', label: 'Lavagem por quilo', description: 'Roupas do dia a dia, lavadas e secas', price: 18, icon: 'basket-outline', ...UNITS.kilo },
  { key: 'washIronByKilo', category: 'everyday', label: 'Lavar e passar por quilo', description: 'Cesto lavado, seco e passado', price: 28, icon: 'basket-check-outline', ...UNITS.kilo },
  { key: 'washAndIron', category: 'everyday', label: 'Lavar e passar', description: 'Camisas, calças, vestidos', price: 7, icon: 'tshirt-crew', ...UNITS.piece },
  { key: 'ironOnly', category: 'everyday', label: 'Só passar', description: 'Peças já lavadas', price: 4.5, icon: 'iron-outline', ...UNITS.piece },

  // Sociais e delicadas
  { key: 'dryCleaning', category: 'delicate', label: 'Lavagem a seco', description: 'Blazers, saias, peças delicadas', price: 25, icon: 'hanger', ...UNITS.piece },
  { key: 'suit', category: 'delicate', label: 'Terno completo', description: 'Paletó e calça', price: 45, icon: 'tie', ...UNITS.piece },
  { key: 'partyDress', category: 'delicate', label: 'Vestido de festa', description: 'Tecidos finos e bordados', price: 60, icon: 'human-female', ...UNITS.piece },
  { key: 'woolKnit', category: 'delicate', label: 'Lã e tricô', description: 'Casacos e malhas', price: 22, icon: 'tshirt-v-outline', ...UNITS.piece },

  // Cama e banho
  { key: 'sheetSet', category: 'bedBath', label: 'Jogo de lençol', description: 'Lençol, elástico e fronhas', price: 22, icon: 'bed-outline', ...UNITS.set },
  { key: 'blanket', category: 'bedBath', label: 'Cobertor ou manta', description: 'Solteiro ou casal', price: 40, icon: 'layers-outline', ...UNITS.piece },
  { key: 'comforterSingle', category: 'bedBath', label: 'Edredom solteiro', description: 'Lavado e higienizado', price: 45, icon: 'bed-single-outline', ...UNITS.piece },
  { key: 'comforterDouble', category: 'bedBath', label: 'Edredom casal ou queen', description: 'Lavado e higienizado', price: 60, icon: 'bed-double-outline', ...UNITS.piece },
  { key: 'comforterKing', category: 'bedBath', label: 'Edredom king', description: 'Lavado e higienizado', price: 75, icon: 'bed-king-outline', ...UNITS.piece },
  { key: 'pillow', category: 'bedBath', label: 'Travesseiro', description: 'Fibra ou pena', price: 30, icon: 'sleep', ...UNITS.piece },
  { key: 'towelsByKilo', category: 'bedBath', label: 'Toalhas e roupões', description: 'Cobrado por quilo', price: 20, icon: 'paper-roll-outline', ...UNITS.kilo },

  // Tênis e tapetes
  { key: 'sneakers', category: 'shoesRugs', label: 'Tênis', description: 'Lavagem e higienização', price: 45, icon: 'shoe-sneaker', ...UNITS.pair },
  { key: 'rug', category: 'shoesRugs', label: 'Tapete', description: 'Cobrado por metro quadrado', price: 35, icon: 'rug', ...UNITS.squareMeter },
  { key: 'curtain', category: 'shoesRugs', label: 'Cortina', description: 'Cobrado por metro quadrado', price: 18, icon: 'curtains', ...UNITS.squareMeter },
  { key: 'backpack', category: 'shoesRugs', label: 'Mochila ou bolsa', description: 'Tecido e lona', price: 40, icon: 'bag-personal-outline', ...UNITS.piece },
  { key: 'plushToy', category: 'shoesRugs', label: 'Bicho de pelúcia', description: 'Lavado e higienizado', price: 35, icon: 'teddy-bear', ...UNITS.piece },

  // Extras
  { key: 'stainRemoval', category: 'extras', label: 'Remoção de manchas', description: 'Por peça tratada', price: 15, icon: 'water-off-outline', ...UNITS.piece },
  { key: 'specialCare', category: 'extras', label: 'Cuidados especiais', description: 'Peças com pedras, couro ou bordado', price: 45, icon: 'diamond-stone', ...UNITS.piece },
];

// Taxa cobrada quando o pedido tem coleta e entrega em casa.
export const DELIVERY_FEE = 10;

export function getService(serviceKey) {
  return SERVICES.find((service) => service.key === serviceKey) || null;
}

export function getServicesByCategory(categoryKey, services = SERVICES) {
  return services.filter((service) => service.category === categoryKey);
}

// Junta o catálogo fixo com as categorias e serviços criados pelo atendente.
export function buildCatalog(custom = { categories: [], services: [] }) {
  return {
    categories: [...SERVICE_CATEGORIES, ...(custom.categories || [])],
    services: [...SERVICES, ...(custom.services || [])],
  };
}

export function getUnitLabel(unitInfo, quantity) {
  if (!unitInfo) return '';
  return Number(quantity) === 1 ? unitInfo.unit : unitInfo.unitPlural;
}

// Cria um item de pedido a partir do catálogo. Nome, unidade e preço são copiados
// para o item, assim uma mudança futura na tabela não altera pedidos antigos.
export function createItemFromService(service, quantity = 1) {
  return {
    serviceKey: service.key || null,
    label: service.label,
    icon: service.icon || CUSTOM_SERVICE_ICON,
    unit: service.unit,
    unitPlural: service.unitPlural,
    decimal: service.decimal,
    quantity,
    unitPrice: service.price,
    details: [],
    photos: [],
  };
}

export function calculateItemSubtotal(item) {
  const quantity = Number(item.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) return 0;
  return Math.round(quantity * Number(item.unitPrice) * 100) / 100;
}

export function calculateItemsTotal(items) {
  return items.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
}
