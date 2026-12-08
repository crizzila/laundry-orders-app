import { colors } from '../theme/colors';

// Etapas de um pedido, na ordem em que acontecem na lavanderia.
export const ORDER_STATUSES = [
  { key: 'received', label: 'Recebido', icon: 'inbox-arrow-down', color: colors.warning, softColor: colors.warningSoft },
  { key: 'washing', label: 'Lavando', icon: 'washing-machine', color: colors.info, softColor: colors.infoSoft },
  { key: 'ironing', label: 'Passando', icon: 'iron', color: colors.violet, softColor: colors.violetSoft },
  { key: 'ready', label: 'Pronto', icon: 'check-circle', color: colors.brand, softColor: colors.mint },
  { key: 'delivered', label: 'Entregue', icon: 'truck-delivery', color: colors.inkSoft, softColor: '#EDF1F0' },
];

export const DEFAULT_STATUS = 'received';

export function getStatusInfo(statusKey) {
  return ORDER_STATUSES.find((status) => status.key === statusKey) || ORDER_STATUSES[0];
}

export function getStatusIndex(statusKey) {
  return ORDER_STATUSES.findIndex((status) => status.key === statusKey);
}

// Retorna a próxima etapa ou null quando o pedido já foi entregue.
export function getNextStatus(statusKey) {
  const nextStatus = ORDER_STATUSES[getStatusIndex(statusKey) + 1];
  return nextStatus || null;
}
