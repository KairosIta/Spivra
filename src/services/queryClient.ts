import {
  type DehydratedState,
  QueryClient,
  defaultShouldDehydrateQuery,
  dehydrate,
  focusManager,
  hydrate,
  onlineManager,
} from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { player } from '@/player';
import {
  QUERY_CACHE_MAX_AGE_MS,
  isPersistableKey,
  loadQueryCache,
  pruneQueryCache,
} from './queryPersistenceSchema';
import { queryRetryDelay, shouldRetryQuery } from './sources/catalogErrors';
import { readJSON, writeJSON } from './storage';

/**
 * Il client di React Query con la cache che sopravvive alla chiusura,
 * collegato a `AppState` e allo stato di rete Android del modulo nativo.
 *
 * Senza cache su disco ogni avvio a freddo era una sagoma finche' Audius e
 * Jamendo non rispondevano. Ora il trending e le pagine gia' aperte tornano
 * da MMKV prima del primo render — MMKV e' sincrono, quindi la reidratazione
 * avviene qui, al caricamento del modulo, e nessuna query fa in tempo a
 * partire vuota — mentre `staleTime` le manda comunque a rinfrescarsi.
 * I dati Audius restano solo in memoria: i loro termini ammettono una
 * cache di sessione e basta (`SESSION_ONLY_SOURCES`).
 *
 * Fatto a mano con `dehydrate`/`hydrate` invece del pacchetto persister
 * ufficiale: quello e' pensato per storage asincroni e porta un provider
 * che sospende il render; con MMKV bastano trenta righe e zero dipendenze.
 */

const KEY = 'query-cache.v1';
/** Le scritture si accorpano: una pagina che arriva e' tre eventi di cache. */
const WRITE_DELAY_MS = 1000;

/**
 * Politica di freschezza esplicita del catalogo:
 * - elenchi e trending: 5 minuti;
 * - vetrine editoriali di Scopri: 30 minuti (non si spostano sotto il dito);
 * - schede artista e album: 15 minuti.
 * Il pull-to-refresh forza comunque un aggiornamento immediato.
 */
export const QUERY_POLICY = {
  catalogStaleTimeMs: 5 * 60_000,
  spotlightStaleTimeMs: 30 * 60_000,
  detailStaleTimeMs: 15 * 60_000,
  gcTimeMs: QUERY_CACHE_MAX_AGE_MS,
} as const;

export function createQueryClient(): QueryClient {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_POLICY.catalogStaleTimeMs,
        retry: shouldRetryQuery,
        retryDelay: queryRetryDelay,
        // Pari all'eta' massima su disco: una query sfrattata dalla
        // memoria sparirebbe anche dal file al salvataggio successivo.
        gcTime: QUERY_POLICY.gcTimeMs,
      },
    },
  });

  const saved = loadQueryCache(readJSON(KEY), Date.now());
  // `queryPersistenceSchema` sta fuori da TanStack apposta, cosi' la
  // potatura si verifica in Node: descrive i campi che legge, non tutta la
  // forma disidratata. Da 5.102 `hydrate` non accetta piu' `unknown` e
  // pretende quella forma intera, che sul disco c'e' davvero — l'ha
  // scritta `dehydrate` — ma che il tipo del modulo puro non dichiara. Il
  // cast dice esattamente questo; a garantire il contenuto e' il controllo
  // di forma che `loadQueryCache` fa a ogni voce.
  if (saved) hydrate(client, saved as unknown as DehydratedState);

  persist(client);
  bindFocus();
  bindOnline();
  return client;
}

function persist(client: QueryClient): void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = (): void => {
    timer = null;
    const state = dehydrate(client, {
      shouldDehydrateQuery: (query) =>
        defaultShouldDehydrateQuery(query) && isPersistableKey(query.queryKey),
    });
    writeJSON(KEY, pruneQueryCache(state, { now: Date.now() }));
  };

  client.getQueryCache().subscribe((event) => {
    if (event.type !== 'added' && event.type !== 'updated' && event.type !== 'removed') return;
    if (!isPersistableKey(event.query.queryKey)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, WRITE_DELAY_MS);
  });

  // In uscita dall'app non si aspetta il ritardo: se il processo muore
  // subito dopo, l'ultima pagina arrivata resterebbe fuori dal file.
  AppState.addEventListener('change', (status) => {
    if (status !== 'active' && timer) {
      clearTimeout(timer);
      flush();
    }
  });
}

/**
 * React Query non sa cos'e' "tornare in primo piano" su un telefono:
 * glielo dice AppState. Cosi' un trending scaduto mentre l'app era dietro
 * si rinfresca da solo appena si riapre, senza pull-to-refresh.
 */
function bindFocus(): void {
  focusManager.setEventListener((handleFocus) => {
    const sub = AppState.addEventListener('change', (status) => {
      handleFocus(status === 'active');
    });
    return () => sub.remove();
  });
}

/**
 * Collega `onlineManager` al monitor Android di `modules/onda-player`.
 * Senza rete le query vanno in pausa invece di fallire a vuoto; appena la
 * rete torna (o al ritorno in primo piano) riprendono automaticamente.
 */
function bindOnline(): void {
  onlineManager.setEventListener((setOnline) => {
    setOnline(player.isOnline());
    const unsubNetwork = player.subscribe('networkChanged', ({ online }) => {
      setOnline(online);
    });
    const appSub = AppState.addEventListener('change', (status) => {
      if (status === 'active') setOnline(player.isOnline());
    });
    return () => {
      unsubNetwork();
      appSub.remove();
    };
  });
}

/**
 * Riallinea subito `onlineManager` allo stato nativo Android e dice se siamo
 * online. Utile su azioni esplicite (pull-to-refresh, Riprova) prima di
 * lanciare un `refetch()` che da offline resterebbe in pausa.
 */
export function syncOnlineState(): boolean {
  const online = player.isOnline();
  onlineManager.setOnline(online);
  return online;
}

/**
 * Esegue un pull-to-refresh solo se il dispositivo risulta online.
 * In React Query v5 con `networkMode: 'online'`, chiamare `refetch()` da
 * offline mette la query in `paused` e la Promise resta appesa finche' non
 * torna la rete: qui la fermiamo subito per non bloccare lo spinner.
 */
export async function runPullRefresh(refetch: () => Promise<unknown>): Promise<boolean> {
  if (!syncOnlineState()) return false;
  await refetch();
  return true;
}

const subscribeOnline = (listener: () => void): (() => void) =>
  onlineManager.subscribe(() => listener());
const getOnline = (): boolean => onlineManager.isOnline();

/** Stato di connettivita' reattivo per i messaggi di stato delle schermate. */
export function useIsOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, getOnline, getOnline);
}
