import { SERVICES, getService } from '../constants/services';
import { ORDER_STATUSES } from '../constants/order-status';
import { brDateToIso, onlyDigits, todayIso } from './format';

export const QUANTITY_MIN = 1;
export const QUANTITY_MAX = 200;
export const NOTES_MAX_LENGTH = 200;
const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 60;
const MAX_DAYS_AHEAD = 60;

// Aceita "6", "6,5" ou "6.5".
export function parseQuantity(text) {
  const normalized = String(text || '').trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return NaN;
  return Number(normalized);
}

function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Recebe os valores do formulário (como texto) e devolve um objeto de erros.
// Um objeto vazio significa que o pedido pode ser salvo.
export function validateOrder(values, { isNewOrder = true } = {}) {
  const errors = {};

  const name = values.customerName.trim();
  if (!name) {
    errors.customerName = 'Informe o nome do cliente.';
  } else if (name.length < NAME_MIN_LENGTH) {
    errors.customerName = `O nome precisa ter pelo menos ${NAME_MIN_LENGTH} letras.`;
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.customerName = `Use no máximo ${NAME_MAX_LENGTH} caracteres.`;
  }

  const phoneDigits = onlyDigits(values.customerPhone);
  if (!phoneDigits) {
    errors.customerPhone = 'Informe um telefone para avisar o cliente.';
  } else if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errors.customerPhone = 'Telefone com DDD: 10 ou 11 números.';
  }

  if (!SERVICES.some((service) => service.key === values.serviceType)) {
    errors.serviceType = 'Escolha um tipo de serviço.';
  }

  const quantity = parseQuantity(values.quantity);
  const service = getService(values.serviceType);
  if (!String(values.quantity).trim()) {
    errors.quantity = 'Informe a quantidade.';
  } else if (Number.isNaN(quantity)) {
    errors.quantity = 'Use apenas números.';
  } else if (quantity < QUANTITY_MIN || quantity > QUANTITY_MAX) {
    errors.quantity = `Entre ${QUANTITY_MIN} e ${QUANTITY_MAX} ${service.unitPlural}.`;
  } else if (service.unit === 'peça' && !Number.isInteger(quantity)) {
    errors.quantity = 'Quantidade de peças deve ser um número inteiro.';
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

  if (!ORDER_STATUSES.some((status) => status.key === values.status)) {
    errors.status = 'Escolha o status do pedido.';
  }

  if (values.notes.length > NOTES_MAX_LENGTH) {
    errors.notes = `Use no máximo ${NOTES_MAX_LENGTH} caracteres.`;
  }

  return errors;
}
