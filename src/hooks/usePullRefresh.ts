import { useCallback, useState } from 'react';
import { runPullRefresh } from '@/services/queryClient';

/**
 * Stato e handler per il pull-to-refresh delle schermate di catalogo.
 * Passa da `runPullRefresh` cosi' da offline lo spinner non resta bloccato
 * in attesa che torni la rete.
 */
export function usePullRefresh(refetch: () => Promise<unknown>): {
  refreshing: boolean;
  onRefresh: () => Promise<void>;
} {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await runPullRefresh(refetch);
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return { refreshing, onRefresh };
}
