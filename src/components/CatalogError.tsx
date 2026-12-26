import { useRouter } from 'expo-router';
import { syncOnlineState } from '@/services/queryClient';
import type { CatalogErrorPresentation } from '@/services/sources/catalogErrors';
import { Empty } from './StateViews';

/**
 * Stato di errore o offline condiviso dalle schermate di catalogo: mostra la
 * causa distinta e offre il tasto giusto (Apri Sorgenti per credenziali,
 * Riprova riallineando `onlineManager` per tutto il resto).
 */
export function CatalogError({
  problem,
  onRetry,
  busy = false,
}: {
  problem: CatalogErrorPresentation;
  onRetry: () => void;
  busy?: boolean;
}) {
  const router = useRouter();
  return (
    <Empty
      title={problem.title}
      hint={problem.hint}
      action={
        problem.openSources
          ? { label: 'Apri Sorgenti', onPress: () => router.push('/sources') }
          : {
              label: busy ? 'Riprovo...' : 'Riprova',
              onPress: () => {
                if (syncOnlineState()) onRetry();
              },
              busy,
            }
      }
    />
  );
}
