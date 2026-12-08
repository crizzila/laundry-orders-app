import { parseDecimal } from './format';
import { validateName, validatePhone } from './validate-order';

export const QUOTE_ITEMS_MAX = 30;
const QUANTITY_MAX = 10000;

// Converte "1.234,50", "R$ 7,00" ou "7.5" em número.
export function parseMoney(text) {
  let value = String(text ?? '').replace(/[^\d,.]/g, '');
  if (!value) return NaN;
  if (value.includes(',')) value = value.replace(/\./g, '').replace(',', '.');
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

export function validateQuote(values) {
  const errors = {};

  const nameError = validateName(values.clientName);
  if (nameError) errors.clientName = nameError;

  const phoneError = validatePhone(values.clientPhone, { required: false });
  if (phoneError) errors.clientPhone = phoneError;

  if (values.items.length === 0) {
    errors.items = 'Adicione pelo menos um item ao orçamento.';
  } else if (values.items.length > QUOTE_ITEMS_MAX) {
    errors.items = `Um orçamento pode ter até ${QUOTE_ITEMS_MAX} itens.`;
  } else {
    const itemErrors = {};
    values.items.forEach((item, index) => {
      const quantity = parseDecimal(item.quantityText);
      const unitPrice = parseMoney(item.unitPriceText);
      if (!item.description.trim()) {
        itemErrors[index] = 'Descreva a peça ou o serviço.';
      } else if (Number.isNaN(quantity) || quantity <= 0 || quantity > QUANTITY_MAX) {
        itemErrors[index] = 'Quantidade inválida.';
      } else if (Number.isNaN(unitPrice)) {
        itemErrors[index] = 'Preço unitário inválido.';
      }
    });
    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  return errors;
}
