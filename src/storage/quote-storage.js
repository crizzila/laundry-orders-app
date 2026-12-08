import AsyncStorage from '@react-native-async-storage/async-storage';

// Orçamentos ficam em uma chave separada dos pedidos.
const STORAGE_KEY = '@laundry-orders:quotes';

export async function getQuotes() {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  return json ? JSON.parse(json) : [];
}

async function saveQuotes(quotes) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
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
