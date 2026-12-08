// Detalhes de um item do pedido: características que ajudam a achar a peça
// na loja (cor, marca, modelo, tamanho...). Um item pode ter vários detalhes,
// cada um valendo para uma ou mais unidades. Ex.: 3 pares de tênis →
// "1× Preto · Nike · Air Max · 42" e "2× Branco · Adidas · 38".

export const DETAIL_FIELDS = [
  { key: 'color', label: 'Cor', placeholder: 'Ex.: Vermelho' },
  { key: 'brand', label: 'Marca', placeholder: 'Ex.: Nike' },
  { key: 'model', label: 'Modelo', placeholder: 'Ex.: Air Max' },
  { key: 'size', label: 'Tamanho / medida', placeholder: 'Ex.: 42 ou 2 x 3 m' },
  { key: 'note', label: 'Outros detalhes', placeholder: 'Ex.: Mancha na sola, cadarço à parte' },
];

export const DETAIL_TEXT_MAX = 60;

export function createDetailId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function hasDetailContent(detail) {
  return DETAIL_FIELDS.some((field) => (detail[field.key] || '').trim());
}

// "Vermelho · Nike · Air Max · Tam. 42 · Mancha na sola"
export function formatDetail(detail) {
  return DETAIL_FIELDS.map((field) => {
    const value = (detail[field.key] || '').trim();
    if (!value) return '';
    return field.key === 'size' ? `Tam. ${value}` : value;
  })
    .filter(Boolean)
    .join(' · ');
}

// Quantas unidades os detalhes já descrevem (só para itens contados por unidade).
export function countDetailUnits(details = []) {
  return details.reduce((sum, detail) => sum + (Number(detail.quantity) || 0), 0);
}

// Texto corrido para a busca da lista de pedidos.
export function detailsSearchText(items = []) {
  return items
    .flatMap((item) => item.details || [])
    .map((detail) => DETAIL_FIELDS.map((field) => detail[field.key] || '').join(' '))
    .join(' ')
    .toLowerCase();
}

// Limpa espaços e descarta detalhes vazios antes de salvar.
export function cleanDetails(details = [], decimal = false) {
  return details
    .map((detail) => {
      const clean = { id: detail.id || createDetailId(), quantity: decimal ? null : Number(detail.quantity) || 1 };
      DETAIL_FIELDS.forEach((field) => {
        clean[field.key] = (detail[field.key] || '').trim();
      });
      return clean;
    })
    .filter(hasDetailContent);
}
