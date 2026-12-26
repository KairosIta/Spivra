/**
 * Cosa viene dopo il brano corrente, per la riga "Prossimo" del player.
 * Modulo puro: la coda arriva come elenco di titoli, le preferenze come
 * stringhe, e la regola si verifica senza player.
 */

export interface UpNextInput {
  items: { title: string; artist: string }[];
  activeIndex: number | null;
  shuffle: boolean;
  repeat: 'off' | 'one' | 'all';
  /**
   * Ordine reale di riproduzione degli indici nella coda (letto dalla
   * `Timeline` di Media3). Quando presente e coerente con `items`, permette
   * di nominare il vero brano successivo anche con lo shuffle attivo.
   */
  playOrder?: readonly number[];
}

export type UpNext =
  | { kind: 'track'; index: number; title: string; artist: string }
  /** Quando l'ordine shuffle non e' ancora noto (es. coda in attesa da disco). */
  | { kind: 'shuffle' }
  | { kind: 'repeat-one' }
  /** Ultimo brano senza ripetizione: dopo, silenzio. */
  | { kind: 'end' }
  | { kind: 'none' };

export function describeUpNext({
  items,
  activeIndex,
  shuffle,
  repeat,
  playOrder,
}: UpNextInput): UpNext {
  if (activeIndex === null || items.length === 0) return { kind: 'none' };
  if (repeat === 'one') return { kind: 'repeat-one' };

  if (playOrder && playOrder.length === items.length) {
    const pos = playOrder.indexOf(activeIndex);
    if (pos !== -1) {
      if (pos + 1 < playOrder.length) {
        const nextIndex = playOrder[pos + 1];
        const track = items[nextIndex];
        if (track) return { kind: 'track', index: nextIndex, ...track };
      }
      if (repeat === 'all' && playOrder.length > 1) {
        const firstIndex = playOrder[0];
        const track = items[firstIndex];
        if (track) return { kind: 'track', index: firstIndex, ...track };
      }
      if (repeat === 'all') return { kind: 'repeat-one' };
      return { kind: 'end' };
    }
  }

  if (shuffle) return { kind: 'shuffle' };

  const next = activeIndex + 1;
  if (next < items.length) return { kind: 'track', index: next, ...items[next] };
  if (repeat === 'all' && items.length > 1) return { kind: 'track', index: 0, ...items[0] };
  if (repeat === 'all') return { kind: 'repeat-one' };
  return { kind: 'end' };
}

/** Testo della riga "Prossimo" nel player; vuoto quando non c'e' niente da dire. */
export function upNextLabel(next: UpNext): string {
  switch (next.kind) {
    case 'track':
      return `${next.title} · ${next.artist}`;
    case 'shuffle':
      return 'ordine casuale';
    case 'repeat-one':
      return 'questo brano, di nuovo';
    case 'end':
      return 'fine della coda';
    default:
      return '';
  }
}
