import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { cacheDirectory, copyAsync, deleteAsync } from 'expo-file-system/legacy';

import { buildQuoteFileName, buildQuoteHtml } from './quote-html';

// Tamanho A4 em pontos (1/72 de polegada), como o expo-print espera.
const A4 = { width: 595, height: 842 };

// Gera o PDF e copia para um arquivo com nome legível,
// para o cliente receber "Orcamento_Mariana_Souza_2026-12-08.pdf" no WhatsApp.
export async function createQuotePdf(quote) {
  const { uri } = await Print.printToFileAsync({ html: buildQuoteHtml(quote), ...A4 });
  if (!cacheDirectory) return uri;

  const target = `${cacheDirectory}${buildQuoteFileName(quote)}`;
  try {
    await deleteAsync(target, { idempotent: true });
    await copyAsync({ from: uri, to: target });
    return target;
  } catch (error) {
    return uri;
  }
}

// Abre o menu de compartilhar do celular (WhatsApp, e-mail, Drive, salvar em arquivos...).
export async function shareQuotePdf(quote) {
  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('O compartilhamento não está disponível neste aparelho.');
  }
  const uri = await createQuotePdf(quote);
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Enviar orçamento',
    UTI: 'com.adobe.pdf',
  });
}

// Abre a visualização de impressão do sistema, onde também dá para "Salvar como PDF".
export async function printQuote(quote) {
  await Print.printAsync({ html: buildQuoteHtml(quote), ...A4 });
}
