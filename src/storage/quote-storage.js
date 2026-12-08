import { STORAGE_KEYS, readJson, writeJson } from './storage-client';

// Orçamentos ficam em uma chave separada dos pedidos.
const STORAGE_KEY = STORAGE_KEYS.QUOTES;

export async function getQuotes() {
  return readJson(STORAGE_KEY, []);
}

async function saveQuotes(quotes) {
  await writeJson(STORAGE_KEY, quotes);
}

export async function getQuoteById(quoteId) {
  const quotes = await getQuotes();
  return quotes.find((quote) => quote.id === quoteId) || null;
}

export async function createQuote(quoteData) {
  const quotes = await getQuotes();
  const lastCode = quotes.reduce((max, quote) => Math.max(max, quote.code || 0), 0);
  const now = new Date().toISOString();

  const newQuote = {
    ...quoteData,
    id: String(Date.now()),
    code: lastCode + 1,
    createdAt: now,
    updatedAt: now,
  };

  await saveQuotes([newQuote, ...quotes]);
  return newQuote;
}

export async function updateQuote(quoteId, changes) {
  const quotes = await getQuotes();
  let updatedQuote = null;

  const updatedQuotes = quotes.map((quote) => {
    if (quote.id !== quoteId) return quote;
    updatedQuote = { ...quote, ...changes, updatedAt: new Date().toISOString() };
    return updatedQuote;
  });

  if (!updatedQuote) {
    throw new Error('Orçamento não encontrado.');
  }

  await saveQuotes(updatedQuotes);
  return updatedQuote;
}

export async function deleteQuote(quoteId) {
  const quotes = await getQuotes();
  await saveQuotes(quotes.filter((quote) => quote.id !== quoteId));
}
