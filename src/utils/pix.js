import { LAVASEC_INFO } from '../constants/lavasec-info';
import { firstName, formatCurrency, formatOrderCode, formatPhone } from './format';

// Chave Pix da loja exatamente como o banco espera (só números, com DDD).
export function getPixKey() {
  return LAVASEC_INFO.pixKey || '';
}

// Chave formatada para leitura na tela: (11) 96751-8464.
export function getPixKeyLabel() {
  return formatPhone(getPixKey());
}

// Mensagem pronta para colar no WhatsApp. Com pedido, inclui número e valor.
export function buildPixMessage({ customerName, orderCode, amount } = {}) {
  const greeting = customerName ? `Oi, ${firstName(customerName)}! 💚` : 'Oi! 💚';
  const orderPart = orderCode ? ` do pedido ${formatOrderCode(orderCode)}` : '';
  const amountPart = Number.isFinite(amount) && amount > 0 ? ` no valor de ${formatCurrency(amount)}` : '';

  return [
    `${greeting} Aqui é da Lavanderia LavaSec 🧺✨`,
    `Segue a nossa chave Pix (celular) para o pagamento${orderPart}${amountPart}:`,
    '',
    `📲 ${getPixKey()}`,
    '',
    'Assim que pagar, é só mandar o comprovante por aqui. Agradecemos o carinho! 🧼💧',
  ].join('\n');
}
