import { colors } from '../theme/colors';

// Situação do pagamento de um pedido.
export const PAYMENT_STATUSES = {
  pending: { key: 'pending', label: 'A receber', icon: 'cash-clock', color: colors.warning, softColor: colors.warningSoft },
  paid: { key: 'paid', label: 'Pago', icon: 'cash-check', color: colors.brand, softColor: colors.mint },
};

export const PAYMENT_METHODS = [
  { key: 'pix', label: 'Pix', icon: 'qrcode' },
  { key: 'cash', label: 'Dinheiro', icon: 'cash' },
  { key: 'card', label: 'Cartão', icon: 'credit-card-outline' },
];

export function getPaymentMethod(methodKey) {
  return PAYMENT_METHODS.find((method) => method.key === methodKey) || null;
}

// Como o cliente recebe as roupas de volta.
export const DELIVERY_TYPES = [
  { key: 'pickup', label: 'Retira no balcão', shortLabel: 'Balcão', icon: 'storefront-outline' },
  { key: 'delivery', label: 'Coleta e entrega', shortLabel: 'Entrega', icon: 'truck-delivery-outline' },
];

export function getDeliveryType(typeKey) {
  return DELIVERY_TYPES.find((type) => type.key === typeKey) || DELIVERY_TYPES[0];
}
