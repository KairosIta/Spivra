import type { PlaybackErrorCode, PlaybackState } from '@/player';

/**
 * Un solo stato per il tasto play, ricavato dai segnali che il player
 * espone separatamente: lo stato del player (`idle/ready/buffering/ended/
 * error`), se e' richiesto il play, se sta davvero uscendo audio e se c'e'
 * un brano caricato.
 *
 * Modulo puro: i due tasti play dell'app (mini-player e player) leggono lo
 * stesso stato e reagiscono allo stesso modo, e la tabella si verifica
 * senza device.
 */

export type PlaybackStatus =
  /** Nessun brano: il mini-player non c'e'. */
  | 'idle'
  /** Sta caricando, all'avvio del brano o dopo un buco di rete. */
  | 'buffering'
  | 'playing'
  | 'paused'
  /** Coda finita: play riparte dal brano corrente. */
  | 'ended'
  /** Il brano non risponde: play ritenta. */
  | 'error';

export interface PlaybackSignals {
  state: PlaybackState;
  playing: boolean;
  /** Il play e' richiesto anche quando la rete non ha ancora fornito audio. */
  playWhenReady: boolean;
  hasItem: boolean;
  /** Coda ripristinata dal disco ma non ancora caricata nel player. */
  pending: boolean;
  /**
   * L'ultimo errore ha fermato il player. Serve perche' su Android lo
   * stato `error` non arriva mai: dopo un errore il player riporta `idle`.
   */
  fault: boolean;
}

export function derivePlaybackStatus({
  state,
  playing,
  playWhenReady,
  hasItem,
  pending,
  fault,
}: PlaybackSignals): PlaybackStatus {
  // La coda in attesa e' un brano in pausa a tutti gli effetti: il player
  // nativo non lo sa ancora, ma per chi guarda lo schermo non cambia niente.
  if (pending) return 'paused';
  if (!hasItem) return 'idle';
  // Gli stati eccezionali vincono su `playing`, che durante un buffering
  // e' comunque falso: ExoPlayer considera "playing" solo l'audio che esce.
  if (state === 'error' || fault) return 'error';
  // Una pausa non termina il buffering nativo: il tasto deve comunque
  // tornare a play, anche se la rete non ha ancora riempito il buffer.
  if (state === 'buffering') return playWhenReady ? 'buffering' : 'paused';
  if (state === 'ended') return 'ended';
  return playing ? 'playing' : 'paused';
}

export interface PlayButton {
  icon: 'play' | 'pause' | 'refresh';
  label: string;
  /** Sta caricando: l'icona lascia il posto a un indicatore. */
  busy: boolean;
}

export function radioStatusText(status: PlaybackStatus): string {
  if (status === 'playing') return 'In diretta';
  if (status === 'buffering') return 'Connessione…';
  if (status === 'error' || status === 'ended') return 'Diretta interrotta';
  return 'In pausa';
}

export function describeRadioButton(status: PlaybackStatus): PlayButton {
  if (status === 'error' || status === 'ended') {
    return { icon: 'refresh', label: 'Riprova la diretta', busy: false };
  }
  return describePlayButton(status);
}

export interface PlaybackFaultNotice {
  icon: 'cloud-offline-outline' | 'alert-circle-outline' | 'volume-mute-outline';
  message: string;
}

/**
 * Messaggio e icona nel banner del player quando un brano si ferma in errore:
 * distingue una rete caduta da un brano non riproducibile o da un errore audio.
 */
export function describePlaybackFault(code: PlaybackErrorCode | null): PlaybackFaultNotice {
  switch (code) {
    case 'network':
      return {
        icon: 'cloud-offline-outline',
        message: 'Rete non raggiungibile. Il brano non risponde.',
      };
    case 'source':
      return {
        icon: 'alert-circle-outline',
        message: 'Questo brano non è riproducibile al momento.',
      };
    case 'renderer':
      return {
        icon: 'volume-mute-outline',
        message: 'Errore audio su questo brano.',
      };
    default:
      return {
        icon: 'alert-circle-outline',
        message: 'Impossibile riprodurre questo brano.',
      };
  }
}

/**
 * Icona ed etichetta del tasto play per ogni stato. Durante il buffering
 * il tasto resta "pausa": chi tocca uno spinner vuole fermare il
 * caricamento, non farlo ripartire.
 */
export function describePlayButton(status: PlaybackStatus): PlayButton {
  switch (status) {
    case 'playing':
      return { icon: 'pause', label: 'Metti in pausa', busy: false };
    case 'buffering':
      return { icon: 'pause', label: 'Caricamento, tocca per mettere in pausa', busy: true };
    case 'error':
      return { icon: 'refresh', label: 'Il brano non risponde, riprova', busy: false };
    case 'ended':
      return { icon: 'play', label: 'Riascolta', busy: false };
    default:
      return { icon: 'play', label: 'Riprendi', busy: false };
  }
}
