const ADDRESS_QUERY = 'Rua Belisário Ferreira Lima, 382, Jardim Bela Vista, São Paulo - SP, 04829-020';

export const LAVASEC_INFO = {
  name: 'Lavanderia LavaSec',
  tagline: 'Lavagem · Passadoria · Coleta',
  street: 'Rua Belisário Ferreira Lima, 382',
  district: 'Jardim Bela Vista',
  city: 'São Paulo – SP',
  zipCode: 'CEP 04829-020',
  instagramHandle: '@lavasec.lavanderia',
  instagramUrl: 'https://www.instagram.com/lavasec.lavanderia/',
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_QUERY)}`,
};
