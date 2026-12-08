import { colors } from '../theme/colors';

// Situação de um orçamento.
export const QUOTE_STATUSES = {
  draft: { key: 'draft', label: 'Rascunho', icon: 'file-edit-outline', color: colors.inkSoft, softColor: '#EDF1F0' },
  sent: { key: 'sent', label: 'Enviado', icon: 'send-check-outline', color: colors.info, softColor: colors.infoSoft },
  approved: { key: 'approved', label: 'Virou pedido', icon: 'check-decagram', color: colors.brand, softColor: colors.mint },
};

export function getQuoteStatus(statusKey) {
  return QUOTE_STATUSES[statusKey] || QUOTE_STATUSES.draft;
}
