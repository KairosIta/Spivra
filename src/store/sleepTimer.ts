import { useSyncExternalStore } from 'react';
import { player } from '@/player';

/**
 * Timer di spegnimento. Non persistito: un timer sopravvissuto al
 * riavvio dell'app metterebbe in pausa la musica senza che nessuno
 * capisca perche'.
 *
 * Supporta due modalita' native, precise anche sotto Doze:
 * - a minuti (`sleepAfter`);
 * - a fine brano (`sleepAtEndOfTrack`, one-shot su `setPauseAtEndOfMediaItems`).
 * Quando il nativo scatta o chiude il timer emette `sleepTimerEnded`, che
 * riallinea lo store anche se l'app era in background.
 */

export type SleepTimerState =
  { kind: 'off' } | { kind: 'timed'; endsAt: number } | { kind: 'end-of-track' };

const OFF: SleepTimerState = { kind: 'off' };

let state: SleepTimerState = OFF;
let handle: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((l) => l());
}

function clearLocal(): void {
  if (handle) {
    clearTimeout(handle);
    handle = null;
  }
  if (state.kind === 'off') return;
  state = OFF;
  notify();
}

// Sincronizza lo spegnimento del timer nativo (anche quando scatta in Doze).
player.subscribe('sleepTimerEnded', clearLocal);

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function getSleepTimerState(): SleepTimerState {
  return state;
}

/** Stato corrente del timer di spegnimento. */
export function useSleepTimer(): SleepTimerState {
  return useSyncExternalStore(subscribe, getSleepTimerState, getSleepTimerState);
}

export function startSleepTimer(minutes: number): void {
  if (handle) {
    clearTimeout(handle);
    handle = null;
  }
  const ms = minutes * 60_000;
  state = { kind: 'timed', endsAt: Date.now() + ms };
  player.sleepAfter(minutes * 60);
  handle = setTimeout(() => {
    clearLocal();
  }, ms);
  notify();
}

export function startSleepAtEndOfTrack(): void {
  if (handle) {
    clearTimeout(handle);
    handle = null;
  }
  state = { kind: 'end-of-track' };
  player.sleepAtEndOfTrack();
  notify();
}

export function cancelSleepTimer(): void {
  if (handle) {
    clearTimeout(handle);
    handle = null;
  }
  player.cancelSleep();
  state = OFF;
  notify();
}
