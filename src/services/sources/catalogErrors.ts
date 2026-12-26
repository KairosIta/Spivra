import { HttpError } from './http';

/**
 * Classificazione pura degli errori di catalogo e politica di retry delle
 * query. Separata da React Native e dalle schermate cosi' ogni caso — rete
 * assente, quota, credenziali, contenuto non disponibile, errore del server —
 * si prova in Node senza dispositivo.
 */

export type CatalogErrorKind =
  'offline' | 'quota' | 'credentials' | 'not_found' | 'server' | 'unknown';

export interface CatalogErrorPresentation {
  kind: CatalogErrorKind;
  title: string;
  hint: string;
  /** Quando ha senso portare subito alla schermata Libreria > Sorgenti. */
  openSources?: boolean;
}

const NETWORK =
  /unknownhost|unable to resolve host|network request failed|fetch failed|timeout|econnrefused|failed to connect|rete non raggiungibile|offline/iu;

const QUOTA = /\b429\b|quota|rate[- ]?limit|limite di richieste|troppe richieste/iu;

const CREDENTIALS =
  /\b(401|403)\b|client id|libreria\s*[›>]\s*sorgenti|applicazione sospesa|credenzial|unauthorized|forbidden/iu;

const NOT_FOUND = /\b(404|410)\b|non trovato|non disponibile nel catalogo|not found/iu;

const SERVER = /ha risposto 5\d\d\b|\b50[0234]\b|bad gateway|service unavailable/iu;

const messageOf = (reason: unknown): string =>
  (reason instanceof Error ? reason.message : String(reason ?? '')).trim();

const statusOf = (reason: unknown): number | null => {
  if (reason instanceof HttpError) return reason.status;
  if (
    typeof reason === 'object' &&
    reason !== null &&
    'status' in reason &&
    typeof (reason as { status: unknown }).status === 'number'
  ) {
    return (reason as { status: number }).status;
  }
  return null;
};

export const isAbortError = (reason: unknown): boolean =>
  reason instanceof Error && reason.name === 'AbortError';

/**
 * Classifica un errore di catalogo.
 *
 * L'ordine conta: il messaggio Jamendo per la quota ("limite di richieste del
 * Client ID superato") nomina anche "Client ID", quindi `quota` va controllato
 * prima di `credentials`.
 */
export function classifyCatalogError(
  reason: unknown,
  { offline = false }: { offline?: boolean } = {},
): CatalogErrorKind {
  const status = statusOf(reason);
  if (status === 429) return 'quota';
  if (status === 401 || status === 403) return 'credentials';
  if (status === 404 || status === 410) return 'not_found';
  if (status !== null && status >= 500 && status <= 599) return 'server';

  const message = messageOf(reason);
  if (QUOTA.test(message)) return 'quota';
  if (CREDENTIALS.test(message)) return 'credentials';
  if (NOT_FOUND.test(message)) return 'not_found';
  if (SERVER.test(message)) return 'server';
  if (offline || NETWORK.test(message)) return 'offline';
  return 'unknown';
}

/**
 * Breve descrizione per gli avvisi di una singola sorgente (`ErrorNotice`) e
 * per comporre errori multipli in `federation.combine`.
 *
 * I guasti di rete Android arrivano come eccezioni Java lunghe sei righe e si
 * riducono a «rete non raggiungibile»; gli altri messaggi (429, 503, Client ID)
 * restano interi per restare leggibili e classificabili.
 */
export function describeFailure(reason: unknown): string {
  const message = messageOf(reason);
  if (!message) return 'errore sconosciuto';
  return classifyCatalogError(reason) === 'offline' ? 'rete non raggiungibile' : message;
}

/**
 * Titolo e spiegazione da mostrare nello stato vuoto/errore di una schermata,
 * distinguendo rete assente, quota, credenziali, contenuto assente e guasto
 * del servizio.
 */
export function describeCatalogError(
  reason: unknown,
  { fallbackTitle, offline = false }: { fallbackTitle: string; offline?: boolean },
): CatalogErrorPresentation {
  const kind = classifyCatalogError(reason, { offline });
  const message = messageOf(reason);

  switch (kind) {
    case 'offline':
      return {
        kind,
        title: offline ? 'Sei offline' : 'Rete non raggiungibile',
        hint: 'Controlla la connessione e riprova.',
      };
    case 'quota':
      return {
        kind,
        title: 'Limite di richieste raggiunto',
        hint: 'La sorgente ha limitato temporaneamente le richieste. Riprova tra qualche minuto.',
      };
    case 'credentials':
      return {
        kind,
        title: 'Credenziali sorgente da verificare',
        hint: /client id|sorgenti/iu.test(message)
          ? message
          : 'Controlla il Client ID o le credenziali in Libreria › Sorgenti.',
        openSources: true,
      };
    case 'not_found':
      return {
        kind,
        title: 'Contenuto non disponibile',
        hint: 'Questo elemento non è più disponibile nel catalogo.',
      };
    case 'server':
      return {
        kind,
        title: 'Catalogo temporaneamente non disponibile',
        hint: 'Il servizio esterno non risponde al momento. Riprova fra poco.',
      };
    default:
      return {
        kind: 'unknown',
        title: fallbackTitle,
        hint: message ? `Riprova fra poco.\n${message}` : 'Riprova fra poco.',
      };
  }
}

/**
 * Risolve il problema da mostrare nello stato vuoto di una schermata:
 * oltre agli errori veri, intercetta le query messe in pausa da React Query
 * quando si apre una pagina offline senza cache (`isPending && isPaused`),
 * evitando di mostrare falsi "nessun risultato" o "album vuoto".
 */
export function describeCatalogProblem({
  error,
  paused = false,
  fallbackTitle,
  offline = false,
}: {
  error: unknown;
  paused?: boolean;
  fallbackTitle: string;
  offline?: boolean;
}): CatalogErrorPresentation | null {
  if (error) return describeCatalogError(error, { fallbackTitle, offline });
  if (paused) {
    return {
      kind: 'offline',
      title: 'Sei offline',
      hint: 'Controlla la connessione. I contenuti arriveranno appena torna la rete.',
    };
  }
  return null;
}

/**
 * Politica di retry di React Query:
 * - mai ritentare richieste annullate (`AbortError`), errori di credenziali
 *   (401/403), contenuti inesistenti (404/410) o altri 4xx permanenti;
 * - al massimo 1 tentativo automatico per rete, 5xx, 408 e 429, cosi' non si
 *   moltiplica il traffico sulle API di terzi.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  if (isAbortError(error)) return false;

  const status = statusOf(error);
  if (status !== null && status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return false;
  }

  const kind = classifyCatalogError(error);
  if (kind === 'credentials' || kind === 'not_found') return false;
  return true;
}

/** Attesa prima del retry automatico: piu' cauta su quota (429) che su 5xx/rete. */
export function queryRetryDelay(attemptIndex: number, error: unknown): number {
  const base = classifyCatalogError(error) === 'quota' ? 2500 : 1000;
  return Math.min(base * 2 ** attemptIndex, 10_000);
}
