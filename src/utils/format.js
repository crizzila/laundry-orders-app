const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0);
}

export function formatOrderCode(code) {
  return `#${String(code).padStart(4, '0')}`;
}

export function onlyDigits(text) {
  return String(text || '').replace(/\D/g, '');
}

// (11) 98765-4321 enquanto o usuário digita.
export function formatPhone(text) {
  const digits = onlyDigits(text).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

// DD/MM/AAAA enquanto o usuário digita.
export function maskDate(text) {
  const digits = onlyDigits(text).slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

// "10/12/2026" -> "2026-12-10" ou null quando a data não existe.
export function brDateToIso(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text || '');
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const isRealDate =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day);
  return isRealDate ? `${year}-${month}-${day}` : null;
}

// "2026-12-10" -> "10/12/2026"
export function isoDateToBr(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function daysFromToday(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

// Texto curto para a data de entrega: "Entrega hoje", "Atrasado 2 dias"...
export function describeDueDate(isoDate) {
  if (!isoDate) return { text: 'Sem data', isLate: false };
  const diff = daysFromToday(isoDate);
  if (diff === 0) return { text: 'Entrega hoje', isLate: false };
  if (diff === 1) return { text: 'Entrega amanhã', isLate: false };
  if (diff > 1) return { text: `Entrega ${isoDateToBr(isoDate).slice(0, 5)}`, isLate: false };
  const lateDays = Math.abs(diff);
  return { text: `Atrasado ${lateDays} ${lateDays === 1 ? 'dia' : 'dias'}`, isLate: true };
}

export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '';
  const date = new Date(isoDateTime);
  return date.toLocaleDateString('pt-BR');
}

// 6.5 -> "6,5"
export function formatQuantity(quantity) {
  return String(quantity).replace('.', ',');
}

// Aceita "6", "6,5" ou "6.5". Devolve NaN quando não é número.
export function parseDecimal(text) {
  const normalized = String(text ?? '').trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return NaN;
  return Number(normalized);
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

// "segunda-feira, 8 de dezembro"
export function formatLongDate(date = new Date()) {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

// "São Paulo, 8 de dezembro de 2026"
export function formatQuoteDate(isoDateTime) {
  const date = isoDateTime ? new Date(isoDateTime) : new Date();
  return `São Paulo, ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Primeiro nome, para mensagens mais próximas.
export function firstName(fullName) {
  return String(fullName || '').trim().split(/\s+/)[0] || '';
}

// Link que abre uma conversa no WhatsApp com a mensagem já escrita.
// Números brasileiros recebem o código do país (55) quando ele não foi digitado.
export function buildWhatsAppUrl(phone, message = '') {
  let digits = onlyDigits(phone);
  if (digits.length === 10 || digits.length === 11) {
    digits = `55${digits}`;
  }
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}
