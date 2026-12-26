/**
 * Cosa dire sopra l'elenco della coda.
 *
 * Sta qui e non dentro la schermata perche' e' la parte che decide se
 * l'app sta dicendo la verita': con lo shuffle nativo l'elenco che si
 * vede non e' l'ordine di ascolto, e stabilire quando ammetterlo si
 * verifica senza un dispositivo. Stesso motivo di `playbackPolicy` e
 * `federation`.
 *
 * Perche' non mostriamo semplicemente l'ordine giusto: lo shuffle nativo
 * tiene a parte la sua permutazione e il contratto del player non la
 * espone (vedi `setShuffleModeEnabled` in `@/player`). La coda canonica e
 * l'indice attivo restano quelli di partenza. Finche' resta cosi',
 * l'unica scelta onesta e' dichiarare che l'elenco non e' l'ordine.
 *
 * Nota: il pulsante "Casuale" delle raccolte e' un'altra cosa. Quello
 * mescola l'array prima di caricarlo (vedi `shuffled`), quindi la coda
 * canonica *e'* gia' l'ordine di ascolto e qui non c'e' niente da
 * avvertire. Il caso ambiguo e' solo l'interruttore del player.
 */

export interface QueueSummary {
  /** Riga sotto il titolo. */
  subtitle: string;
  /** Avviso, presente solo quando l'elenco non e' l'ordine di ascolto. */
  notice?: string;
  /** Azione di svuotamento; assente quando non c'e' niente da togliere. */
  clearLabel?: string;
  /**
   * Se attenuare le tracce prima di quella attiva.
   *
   * Con lo shuffle l'indice canonico non dice niente su cosa e' stato
   * ascoltato: marcarle come gia' sentite era la meta' piu' ingannevole
   * del difetto, perche' inventava una cronologia mai avvenuta.
   */
  dimPlayed: boolean;
}

export interface QueueState {
  length: number;
  /**
   * Posizione della traccia attiva nell'elenco mostrato (canonica o secondo
   * `playOrder`), `null` se ignota.
   */
  activeIndex: number | null;
  shuffle: boolean;
  /**
   * `true` quando l'elenco mostrato segue gia' l'ordine reale di ascolto
   * (letto dalla `Timeline` di Media3). `false` (default) mantiene il
   * comportamento prudente se l'ordine non e' noto.
   */
  ordered?: boolean;
}

const brani = (n: number): string => `${n} ${n === 1 ? 'brano' : 'brani'}`;

const ORDINE_CASUALE = "L'elenco è l'ordine originale: il prossimo brano non è quello sotto.";

/** Verifica che `playOrder` sia una permutazione completa e valida di `0..length-1`. */
export function isValidPlayOrder(length: number, playOrder?: readonly number[]): boolean {
  if (!playOrder || playOrder.length !== length) return false;
  const seen = new Set<number>();
  for (const idx of playOrder) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= length || seen.has(idx)) return false;
    seen.add(idx);
  }
  return true;
}

/**
 * Restituisce gli indici canonici nell'ordine in cui vanno mostrati a schermo:
 * `playOrder` quando e' una permutazione valida, altrimenti `0..length-1`.
 */
export function buildDisplayOrder(length: number, playOrder?: readonly number[]): number[] {
  if (length <= 0) return [];
  if (isValidPlayOrder(length, playOrder)) return [...playOrder!];
  return Array.from({ length }, (_, i) => i);
}

/**
 * Raggruppa un insieme di indici canonici in intervalli `[from, to)` ordinati
 * dal piu' alto al piu' basso, cosi' rimuovere i brani futuri con lo shuffle
 * acceso non fa slittare gli indici rimanenti.
 */
export function descendingRanges(indices: readonly number[]): [number, number][] {
  const unique = [...new Set(indices)].sort((a, b) => b - a);
  const ranges: [number, number][] = [];
  for (const idx of unique) {
    const last = ranges.at(-1);
    if (last && idx === last[0] - 1) {
      last[0] = idx;
    } else {
      ranges.push([idx, idx + 1]);
    }
  }
  return ranges;
}

export function describeQueue({
  length,
  activeIndex,
  shuffle,
  ordered = false,
}: QueueState): QueueSummary {
  if (length === 0) return { subtitle: '', dimPlayed: false };

  // Coda carica ma nessuna traccia attiva: non esiste un "questo" a cui
  // riferirsi, quindi niente "dopo questo" e niente svuotamento — quello
  // taglia a partire dall'indice attivo, che qui non c'e'.
  if (activeIndex === null) {
    return {
      subtitle: shuffle ? `${brani(length)} in coda · ordine casuale` : `${brani(length)} in coda`,
      notice: shuffle && !ordered ? ORDINE_CASUALE : undefined,
      dimPlayed: false,
    };
  }

  // C'e' qualcosa sotto la riga attiva? Vale in entrambi i modi: e'
  // una proprieta' dell'elenco a schermo.
  const below = length - activeIndex - 1;

  if (shuffle && !ordered) {
    return {
      subtitle: `${brani(length)} in coda · ordine casuale`,
      notice: ORDINE_CASUALE,
      // Non "i successivi": con ordine ignoto toglie quello che sta sotto
      // nell'elenco, e l'etichetta dice quello.
      clearLabel: below > 0 ? 'Svuota da qui in giù' : undefined,
      dimPlayed: false,
    };
  }

  if (shuffle) {
    return {
      subtitle:
        below > 0
          ? `${brani(below)} dopo questo · ordine casuale`
          : 'Ultimo brano · ordine casuale',
      clearLabel: below > 0 ? 'Svuota i successivi' : undefined,
      dimPlayed: true,
    };
  }

  return {
    subtitle: below > 0 ? `${brani(below)} dopo questo` : 'Ultimo brano',
    clearLabel: below > 0 ? 'Svuota i successivi' : undefined,
    dimPlayed: true,
  };
}
