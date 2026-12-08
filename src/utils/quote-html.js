import { LAVASEC_INFO } from '../constants/lavasec-info';
import { LOGO_BASE64 } from '../constants/logo-base64';
import { formatCurrency, formatOrderCode, formatPhone, formatQuantity, formatQuoteDate } from './format';

// Monta o HTML do orçamento a partir do modelo "Orçamento LavaSec" que a lavanderia
// já usava no navegador: cabeçalho em onda com o logo, bloco do cliente, lista de
// serviços, tabela de custos e total em destaque. O expo-print transforma este HTML em PDF.

export const DEFAULT_QUOTE_SERVICES = ['Lavagem e passadoria das peças.', 'Retirada e entrega das peças.'];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

// Mantém as quebras de linha digitadas pelo usuário.
function multiline(value) {
  return escapeHtml(value).replace(/\n/g, '<br>');
}

export function calculateQuoteItemTotal(item) {
  return Math.round((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0) * 100) / 100;
}

export function calculateQuoteTotal(items = []) {
  return items.reduce((sum, item) => sum + calculateQuoteItemTotal(item), 0);
}

function countPieces(items) {
  return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

const ICONS = {
  calendar:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/></svg>',
  client:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5 4 3h8l1.5 3.5"/><path d="M3 6.5v6.5h10V6.5"/><path d="M2.5 6.5h11"/><path d="M6.5 13v-3.5h3V13"/></svg>',
  pin: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.2s5-4.3 5-8.2A5 5 0 0 0 3 6c0 3.9 5 8.2 5 8.2Z"/><circle cx="8" cy="6" r="1.8"/></svg>',
  shirt:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5 4.5 2 1.5 4l1.2 2.6L4 6v7.5h8V6l1.3.6L14.5 4l-3-2-1.5.5a2 2 0 0 1-4 0Z"/></svg>',
  receipt:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 1.8h9v12.4l-1.8-1.1-1.5 1.1-1.2-1.1-1.2 1.1-1.5-1.1-1.8 1.1Z"/><path d="M6 5.5h4M6 8.5h4"/></svg>',
  check:
    '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3 5 8.6l4.5-5"/></svg>',
};

const STYLES = `
  @page { size: A4; margin: 14mm 0 12mm; }
  @page :first { margin-top: 0; }
  :root {
    --brand: #0E7C72; --brand-deep: #0A5E57; --brand-bright: #04AA9E;
    --mint: #E7F4F2; --mint-2: #F3FAF9; --ink: #15302D; --ink-soft: #4F6764; --rule: #D5E7E4;
    --f-display: "League Spartan", "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif;
    --f-body: "Figtree", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  .sheet { width: 100%; color: var(--ink); font-family: var(--f-body); font-size: 13px; line-height: 1.45; font-variant-numeric: tabular-nums; }

  .head { position: relative; height: 232px; color: #fff; }
  .head svg.wave { position: absolute; inset: 0; width: 100%; height: 100%; }
  .head-inner { position: relative; display: flex; align-items: center; gap: 26px; padding: 30px 56px 0 48px; }
  .logo { width: 150px; height: 150px; border-radius: 50%; background: #fff; flex: none; box-shadow: 0 0 0 7px rgba(255,255,255,.22); display: flex; align-items: center; justify-content: center; }
  .logo img { width: 142px; height: 142px; display: block; }
  .eyebrow { font: 600 10.5px/1 var(--f-body); letter-spacing: .22em; text-transform: uppercase; opacity: .8; }
  .name { font: 800 30px/1 var(--f-display); letter-spacing: .02em; margin-top: 8px; text-transform: uppercase; }
  .addr { font-size: 12.5px; opacity: .92; margin-top: 10px; line-height: 1.5; }

  .titlebar { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; padding: 10px 56px 0; }
  .titlebar h2 { font: 800 32px/1.02 var(--f-display); color: var(--brand); margin: 0; text-transform: uppercase; }
  .titlebar h2 small { display: block; font: 600 11px/1 var(--f-body); letter-spacing: .24em; color: var(--brand-bright); margin-bottom: 8px; }
  .datecard { display: flex; align-items: center; gap: 10px; text-align: right; }
  .datecard .ic { width: 34px; height: 34px; border-radius: 10px; background: var(--mint); color: var(--brand); display: flex; align-items: center; justify-content: center; flex: none; }
  .datecard .ic svg { width: 16px; height: 16px; }
  .k { font: 600 9.5px/1 var(--f-body); letter-spacing: .18em; text-transform: uppercase; color: var(--ink-soft); }
  .datecard .v { font: 600 13.5px/1.2 var(--f-body); color: var(--ink); margin-top: 5px; white-space: nowrap; }
  .datecard .code { font: 700 11px/1 var(--f-body); color: var(--brand); margin-top: 6px; letter-spacing: .08em; }

  .section { margin-top: 30px; padding: 0 56px; }
  .tab { display: flex; align-items: center; gap: 12px; break-after: avoid; }
  .tab .ti { width: 32px; height: 32px; border-radius: 10px; flex: none; display: flex; align-items: center; justify-content: center; color: #fff; background: linear-gradient(140deg, var(--brand-bright), var(--brand)); }
  .tab .ti svg { width: 16px; height: 16px; }
  .tab h3 { margin: 0; font: 700 17px/1 var(--f-display); color: var(--brand-deep); letter-spacing: .03em; text-transform: uppercase; padding-top: 3px; }
  .body { padding-top: 14px; }

  .client { background: var(--mint); border-radius: 16px; padding: 18px 20px 20px; break-inside: avoid; }
  .cname { font: 700 21px/1.15 var(--f-display); color: var(--brand-deep); text-transform: uppercase; }
  .cphone { font-size: 13px; color: var(--ink-soft); margin-top: 4px; }
  .addrbox { margin-top: 12px; background: #fff; border-radius: 12px; padding: 12px 14px; display: flex; gap: 12px; align-items: flex-start; }
  .addrbox .pin { width: 30px; height: 30px; border-radius: 50%; background: var(--mint); color: var(--brand); display: flex; align-items: center; justify-content: center; flex: none; }
  .addrbox .pin svg { width: 15px; height: 15px; }
  .addrbox .k { color: var(--brand-bright); margin-bottom: 5px; }
  .caddr { color: var(--ink); font-size: 13.5px; font-weight: 500; }
  .cref { color: var(--ink-soft); font-size: 12.5px; margin-top: 3px; }

  .services { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .services li { display: flex; gap: 10px; align-items: center; border: 1px solid var(--rule); border-radius: 12px; padding: 11px 14px; font-size: 13.5px; font-weight: 500; break-inside: avoid; }
  .services .ck { width: 20px; height: 20px; border-radius: 50%; background: var(--mint); color: var(--brand); display: flex; align-items: center; justify-content: center; flex: none; }
  .services .ck svg { width: 12px; height: 12px; }

  .tablewrap { border: 1px solid var(--rule); border-radius: 14px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  thead th { background: var(--brand); color: #fff; font: 600 10.5px/1.25 var(--f-body); letter-spacing: .12em; text-transform: uppercase; padding: 13px 14px; text-align: left; }
  tbody td { padding: 12px 14px; border-top: 1px solid var(--rule); vertical-align: top; font-size: 13.5px; }
  tbody tr { break-inside: avoid; }
  tbody tr:nth-child(even) td { background: var(--mint-2); }
  .num { text-align: right; } .mid { text-align: center; }
  td.strong { font-weight: 700; color: var(--brand-deep); }
  td.first { font-weight: 600; }
  tfoot td { padding: 10px 14px; border-top: 1px solid var(--rule); background: var(--mint); font-size: 12px; color: var(--ink-soft); font-weight: 600; }

  .totalrow { display: flex; justify-content: flex-end; margin-top: 22px; break-inside: avoid; }
  .total { display: flex; align-items: stretch; border-radius: 14px; overflow: hidden; }
  .total .lbl { background: var(--brand); color: #fff; padding: 11px 18px 9px; display: flex; flex-direction: column; justify-content: center; }
  .total .lbl b { font: 800 21px/1 var(--f-display); }
  .total .lbl i { font-style: normal; font-size: 10.5px; opacity: .85; margin-top: 4px; }
  .total .val { background: var(--mint); color: var(--brand-deep); padding: 11px 22px 9px; font: 800 26px/1 var(--f-display); display: flex; align-items: center; white-space: nowrap; }

  .notes { margin-top: 20px; color: var(--ink-soft); font-size: 12px; break-inside: avoid; }
  .foot { padding: 34px 56px 26px; break-inside: avoid; }
  .foot-inner { border-top: 2px solid var(--brand); padding-top: 12px; display: flex; justify-content: space-between; gap: 16px; font-size: 11.5px; color: var(--ink-soft); }
  .foot-inner b { color: var(--brand); font-family: var(--f-display); font-weight: 700; letter-spacing: .06em; }
`;

const WAVE = `
  <svg class="wave" viewBox="0 0 794 232" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A5E57"/><stop offset=".55" stop-color="#0E7C72"/><stop offset="1" stop-color="#0E8F84"/></linearGradient></defs>
    <path d="M0 0H794V176C640 226 470 186 330 200C200 213 90 236 0 214Z" fill="url(#g)"/>
    <path d="M0 214C90 236 200 213 330 200C470 186 640 226 794 176V190C640 238 470 198 330 212C200 225 90 246 0 226Z" fill="#04AA9E" opacity=".55"/>
    <circle cx="690" cy="40" r="70" fill="#fff" opacity=".05"/><circle cx="742" cy="118" r="34" fill="#fff" opacity=".06"/>
    <circle cx="610" cy="128" r="16" fill="#fff" opacity=".07"/><circle cx="560" cy="34" r="9" fill="#fff" opacity=".08"/>
  </svg>`;

export function buildQuoteHtml(quote) {
  const items = quote.items || [];
  const services = (quote.services || []).filter((service) => service.trim());
  const total = calculateQuoteTotal(items);
  const pieces = countPieces(items);
  // Com itens em kg ou m² a soma vira fração e "peças" deixa de fazer sentido.
  const piecesText = Number.isInteger(pieces)
    ? `${formatQuantity(pieces)} ${pieces === 1 ? 'peça' : 'peças'}`
    : `${items.length} ${items.length === 1 ? 'item' : 'itens'}`;
  const contact = [LAVASEC_INFO.whatsapp ? `WhatsApp ${formatPhone(LAVASEC_INFO.whatsapp)}` : '', `Instagram ${LAVASEC_INFO.instagramHandle}`]
    .filter(Boolean)
    .join(' · ');

  const rows = items
    .map(
      (item) => `
        <tr>
          <td class="first">${escapeHtml(item.description)}</td>
          <td>${escapeHtml(item.color) || '—'}</td>
          <td class="mid">${formatQuantity(item.quantity)}</td>
          <td class="num">${formatCurrency(item.unitPrice)}</td>
          <td class="num strong">${formatCurrency(calculateQuoteItemTotal(item))}</td>
        </tr>`
    )
    .join('');

  const address = quote.clientAddress
    ? `<div class="addrbox">
        <span class="pin">${ICONS.pin}</span>
        <div style="min-width:0;flex:1">
          <div class="k">Endereço</div>
          <div class="caddr">${multiline(quote.clientAddress)}</div>
          ${quote.clientReference ? `<div class="cref">${escapeHtml(quote.clientReference)}</div>` : ''}
        </div>
      </div>`
    : '';

  const servicesSection = services.length
    ? `<section class="section">
        <div class="tab"><span class="ti">${ICONS.shirt}</span><h3>Descrição dos serviços</h3></div>
        <div class="body"><ul class="services">${services
          .map((service) => `<li><span class="ck">${ICONS.check}</span><span>${escapeHtml(service)}</span></li>`)
          .join('')}</ul></div>
      </section>`
    : '';

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Orçamento ${escapeHtml(quote.clientName)}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap">
  <style>${STYLES}</style>
</head>
<body>
  <article class="sheet">
    <div class="head">
      ${WAVE}
      <div class="head-inner">
        <div class="logo"><img alt="Logo LavaSec" src="${LOGO_BASE64}"></div>
        <div>
          <div class="eyebrow">${escapeHtml(LAVASEC_INFO.tagline)}</div>
          <div class="name">${escapeHtml(LAVASEC_INFO.name)}</div>
          <div class="addr">${escapeHtml(LAVASEC_INFO.street)} · ${escapeHtml(LAVASEC_INFO.district)}<br>${escapeHtml(LAVASEC_INFO.city)} · ${escapeHtml(LAVASEC_INFO.zipCode)}</div>
        </div>
      </div>
    </div>

    <div class="titlebar">
      <h2><small>Proposta comercial</small>Orçamento de serviços</h2>
      <div class="datecard">
        <div>
          <div class="k">Emitido em</div>
          <div class="v">${escapeHtml(formatQuoteDate(quote.createdAt))}</div>
          ${quote.code ? `<div class="code">Nº ${formatOrderCode(quote.code)}</div>` : ''}
        </div>
        <div class="ic">${ICONS.calendar}</div>
      </div>
    </div>

    <section class="section">
      <div class="tab"><span class="ti">${ICONS.client}</span><h3>Cliente</h3></div>
      <div class="body">
        <div class="client">
          <div class="cname">${escapeHtml(quote.clientName)}</div>
          ${quote.clientPhone ? `<div class="cphone">${escapeHtml(formatPhone(quote.clientPhone))}</div>` : ''}
          ${address}
        </div>
      </div>
    </section>

    ${servicesSection}

    <section class="section">
      <div class="tab"><span class="ti">${ICONS.receipt}</span><h3>Custo detalhado</h3></div>
      <div class="body">
        <div class="tablewrap">
          <table>
            <thead><tr><th style="width:34%">Item</th><th>Cor</th><th class="mid">Quant.</th><th class="num">Preço unitário</th><th class="num">Preço final</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td colspan="5">${items.length} ${items.length === 1 ? 'item' : 'itens'}${Number.isInteger(pieces) ? ` · ${piecesText}` : ''} no total</td></tr></tfoot>
          </table>
        </div>
        <div class="totalrow">
          <div class="total">
            <div class="lbl"><b>Total</b><i>${piecesText}</i></div>
            <div class="val">${formatCurrency(total)}</div>
          </div>
        </div>
        ${quote.notes ? `<div class="notes">${multiline(quote.notes)}</div>` : ''}
      </div>
    </section>

    <footer class="foot">
      <div class="foot-inner">
        <span><b>LAVASEC</b> &nbsp;Lavanderia</span>
        <span>${escapeHtml(contact)}</span>
      </div>
    </footer>
  </article>
</body>
</html>`;
}

// Orcamento_Mariana_Souza_2026-12-08.pdf
export function buildQuoteFileName(quote) {
  const client =
    String(quote.clientName || 'cliente')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\w]+/g, '_')
      .replace(/^_|_$/g, '') || 'cliente';
  const date = new Date(quote.createdAt || Date.now());
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return `Orcamento_${client}_${day}.pdf`;
}
