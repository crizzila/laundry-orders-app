// Dados fixos da LavaSec usados nas telas e no PDF do orçamento.
export const LAVASEC_INFO = {
  name: 'Lavanderia LavaSec',
  tagline: 'Lavagem · Passadoria · Coleta',
  street: 'Rua Belisário Ferreira Lima, 382',
  district: 'Jardim Bela Vista',
  city: 'São Paulo – SP',
  zipCode: 'CEP 04829-020',
  instagramHandle: '@lavasec.lavanderia',
  instagramUrl: 'https://www.instagram.com/lavasec.lavanderia/',
  // Link da página da própria lavanderia no Google Maps (com nome e fotos),
  // em vez de uma busca pelo endereço, que caía em casas vizinhas.
  mapsUrl: 'https://maps.app.goo.gl/QxHrgBzQjaAD2T7t6',
  // WhatsApp da loja com DDD, só números. Vazio esconde o botão.
  whatsapp: '11967518464',
  // Chave Pix da loja (o mesmo número de celular). Usada no cartão "Copiar Pix".
  pixKey: '11967518464',
};

// Horário de funcionamento. day: 0 = domingo ... 6 = sábado. Horas em "HH:MM".
export const OPENING_HOURS = [
  { day: 1, open: '09:00', close: '18:00' },
  { day: 2, open: '09:00', close: '18:00' },
  { day: 3, open: '09:00', close: '18:00' },
  { day: 4, open: '09:00', close: '18:00' },
  { day: 5, open: '09:00', close: '18:00' },
  { day: 6, open: '09:00', close: '15:00' },
];

const WEEKDAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatHour(time) {
  const [hours, minutes] = time.split(':');
  return minutes === '00' ? `${Number(hours)}h` : `${Number(hours)}h${minutes}`;
}

// Agrupa os dias com o mesmo horário: "Segunda a Sexta · 8h às 19h".
export function getOpeningHoursRows() {
  const rows = [];
  for (let day = 1; day <= 7; day += 1) {
    const weekday = day % 7;
    const hours = OPENING_HOURS.find((item) => item.day === weekday);
    const text = hours ? `${formatHour(hours.open)} às ${formatHour(hours.close)}` : 'Fechado';
    const last = rows[rows.length - 1];
    if (last && last.text === text) {
      last.lastDay = weekday;
    } else {
      rows.push({ firstDay: weekday, lastDay: weekday, text });
    }
  }
  return rows.map((row) => ({
    days: row.firstDay === row.lastDay ? WEEKDAY_NAMES[row.firstDay] : `${WEEKDAY_NAMES[row.firstDay]} a ${WEEKDAY_NAMES[row.lastDay]}`,
    text: row.text,
  }));
}

// Diz se a loja está aberta agora e quando abre ou fecha.
export function getOpenStatus(now = new Date()) {
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const today = OPENING_HOURS.find((item) => item.day === now.getDay());

  if (today && minutesNow >= toMinutes(today.open) && minutesNow < toMinutes(today.close)) {
    return { isOpen: true, text: `Aberto agora · fecha às ${formatHour(today.close)}` };
  }

  if (today && minutesNow < toMinutes(today.open)) {
    return { isOpen: false, text: `Fechado · abre hoje às ${formatHour(today.open)}` };
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const weekday = (now.getDay() + offset) % 7;
    const next = OPENING_HOURS.find((item) => item.day === weekday);
    if (next) {
      const when = offset === 1 ? 'amanhã' : WEEKDAY_NAMES[weekday].toLowerCase();
      return { isOpen: false, text: `Fechado · abre ${when} às ${formatHour(next.open)}` };
    }
  }

  return { isOpen: false, text: 'Fechado' };
}
