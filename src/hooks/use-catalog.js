import { useCallback, useEffect, useState } from 'react';

import { buildCatalog } from '../constants/services';
import { getCustomCatalog } from '../storage/catalog-storage';

// Catálogo completo (fixo + personalizado). Recarrega quando "active" muda para true,
// por exemplo ao abrir a janela de serviços ou ao focar a tela.
export default function useCatalog(active = true) {
  const [catalog, setCatalog] = useState(() => buildCatalog());

  const reload = useCallback(async () => {
    try {
      setCatalog(buildCatalog(await getCustomCatalog()));
    } catch (error) {
      // Se a leitura falhar, o catálogo fixo continua disponível.
      setCatalog(buildCatalog());
    }
  }, []);

  useEffect(() => {
    if (active) reload();
  }, [active, reload]);

  return { ...catalog, reload };
}
