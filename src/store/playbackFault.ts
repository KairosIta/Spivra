import { useSyncExternalStore } from 'react';
import type { PlaybackErrorCode } from '@/player';

/**
 * Il brano corrente e' morto e il player e' fermo. Su Android lo stato
 * `error` non arriva mai (vedi `PlaybackState` in `@/player`): dopo un
 * errore ExoPlayer torna `idle`, che per la tabella del tasto play e' una
 * pausa qualunque. Senza questo flag l'avviso con Riprova non compare mai
 * e il tasto play, che chiama solo `play()` senza ripreparare la sorgente,
 * non fa niente.
 *
 * Lo alza `playbackService` quando decide di non saltare, conservando la
 * categoria dell'errore (`network`, `source`, `renderer`, `unknown`) cosi'
 * il player puo' distinguere una rete caduta da un brano non riproducibile;
 * lo abbassa il primo segnale di vita del player (caricamento, cambio brano).
 */

let faultCode: PlaybackErrorCode | null = null;
const listeners = new Set<() => void>();

function set(next: PlaybackErrorCode | null): void {
  if (faultCode === next) return;
  faultCode = next;
  listeners.forEach((l) => l());
}

export const markPlaybackFault = (code: PlaybackErrorCode = 'unknown'): void => set(code);
export const clearPlaybackFault = (): void => set(null);
export const hasPlaybackFault = (): boolean => faultCode !== null;
export const playbackFaultCode = (): PlaybackErrorCode | null => faultCode;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePlaybackFault(): boolean {
  return useSyncExternalStore(subscribe, hasPlaybackFault, hasPlaybackFault);
}

export function usePlaybackFaultCode(): PlaybackErrorCode | null {
  return useSyncExternalStore(subscribe, playbackFaultCode, playbackFaultCode);
}
