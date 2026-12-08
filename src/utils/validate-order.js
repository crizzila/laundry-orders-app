import { ORDER_STATUSES } from '../constants/order-status';
import { PAYMENT_METHODS } from '../constants/payment';
import { brDateToIso, formatQuantity, onlyDigits, parseDecimal, todayIso } from './format';
import { countDetailUnits } from './item-details';

export const QUANTITY_MAX = 200;
export const ITEMS_MAX = 20;
export const NOTES_MAX_LENGTH = 200;
const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 60;
const ADDRESS_MIN_LENGTH = 8;
const MAX_DAYS_AHEAD = 60;

// Mantido com este nome porque outras partes do app já usam.
export const parseQuantity = parseDecimal;

function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function validateName(value) {
  const name = String(value || '').trim();
  if (!name) return 'Informe o nome do cliente.';
  if (name.length < NAME_MIN_LENGTH) return `O nome precisa ter pelo menos ${NAME_MIN_LENGTH} letras.`;
  if (name.length > NAME_MAX_LENGTH) return `Use no máximo ${NAME_MAX_LENGTH} caracteres.`;
  return null;
}

export function validatePhone(value, { required = true } = {}) {
  const digits = onlyDigits(value);
  if (!digits) return required ? 'Informe um telefone para avisar o cliente.' : null;
  if (digits.length < 10 || digits.length > 11) return 'Telefone com DDD: 10 ou 11 números.';
  return null;
}

// Valida a quantidade de um item conforme a unidade do serviço.
export function validateItemQuantity(item) {
  const text = String(item.quantityText ?? '').trim();
  const quantity = parseDecimal(text);
  if (!text) return 'Informe a quantidade.';
  if (Number.isNaN(quantity)) return 'Use apenas números.';
  if (quantity <= 0) return 'A quantidade precisa ser maior que zero.';
  if (quantity > QUANTITY_MAX) return `No máximo ${QUANTITY_MAX} ${item.unitPlural}.`;
  if (!item.decimal && !Number.isInteger(quantity)) return `Use um número inteiro de ${item.unitPlural}.`;
  if (!item.decimal) {
    const described = countDetailUnits(item.details);
    if (described > quantity) {
      return `Os detalhes somam ${described} ${item.unitPlural}, mas o item tem ${formatQuantity(quantity)}. Ajuste a quantidade ou os detalhes.`;
    }
  }
  return null;
}

// Recebe os valores do formulário (como texto) e devolve um objeto de erros.
// Um objeto vazio significa que o pedido pode ser salvo.
export function validateOrder(values, { isNewOrder = true } = {}) {
  const errors = {};

  const nameError = validateName(values.customerName);
  if (nameError) errors.customerName = nameError;

  const phoneError = validatePhone(values.customerPhone);
  if (phoneError) errors.customerPhone = phoneError;

  if (!values.items || values.items.length === 0) {
    errors.items = 'Adicione pelo menos um serviço ao pedido.';
  } else if (values.items.length > ITEMS_MAX) {
    errors.items = `Um pedido pode ter até ${ITEMS_MAX} serviços.`;
  } else {
    const itemErrors = {};
    values.items.forEach((item, index) => {
      const error = validateItemQuantity(item);
      if (error) itemErrors[index] = error;
    });
    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  const dueDateIso = brDateToIso(values.dueDate);
  const today = todayIso();
  if (!values.dueDate.trim()) {
    errors.dueDate = 'Informe a data de entrega.';
  } else if (!dueDateIso) {
    errors.dueDate = 'Data inválida. Use DD/MM/AAAA.';
  } else if (isNewOrder && dueDateIso < today) {
    errors.dueDate = 'A entrega não pode ser em uma data passada.';
  } else if (dueDateIso > addDays(today, MAX_DAYS_AHEAD)) {
    errors.dueDate = `Agende em até ${MAX_DAYS_AHEAD} dias.`;
  }

  if (values.deliveryType === 'delivery' && values.deliveryAddress.trim().length < ADDRESS_MIN_LENGTH) {
    errors.deliveryAddress = 'Informe o endereço para a coleta e entrega.';
  }

  if (values.paymentStatus === 'paid' && !PAYMENT_METHODS.some((method) => method.key === values.paymentMethod)) {
    errors.paymentMethod = 'Escolha como o cliente pagou.';
  }

  if (!ORDER_STATUSES.some((status) => status.key === values.status)) {
    errors.status = 'Escolha o status do pedido.';
  }

  if (values.notes.length > NOTES_MAX_LENGTH) {
    errors.notes = `Use no máximo ${NOTES_MAX_LENGTH} caracteres.`;
  }

  return errors;
}
