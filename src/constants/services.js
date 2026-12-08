// Tabela de serviços e preços da LavaSec.
export const SERVICES = [
  {
    key: 'washAndIron',
    label: 'Lavar e passar',
    description: 'Camisas, calças, vestidos',
    unit: 'peça',
    unitPlural: 'peças',
    price: 7,
    icon: 'tshirt-crew',
  },
  {
    key: 'washByKilo',
    label: 'Lavagem por quilo',
    description: 'Roupas do dia a dia no cesto',
    unit: 'kg',
    unitPlural: 'kg',
    price: 18,
    icon: 'basket-outline',
  },
  {
    key: 'dryCleaning',
    label: 'Lavagem a seco',
    description: 'Ternos, blazers, peças delicadas',
    unit: 'peça',
    unitPlural: 'peças',
    price: 25,
    icon: 'hanger',
  },
  {
    key: 'specialCare',
    label: 'Cuidados especiais',
    description: 'Edredons, tênis, manchas difíceis',
    unit: 'peça',
    unitPlural: 'peças',
    price: 45,
    icon: 'shoe-sneaker',
  },
];

export function getService(serviceKey) {
  return SERVICES.find((service) => service.key === serviceKey) || SERVICES[0];
}

export function getUnitLabel(serviceKey, quantity) {
  const service = getService(serviceKey);
  return Number(quantity) === 1 ? service.unit : service.unitPlural;
}

export function calculateTotalPrice(serviceKey, quantity) {
  const amount = Number(quantity);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }
  return getService(serviceKey).price * amount;
}
