/// <reference types="node" />

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cancelSleepTimer,
  getSleepTimerState,
  startSleepAtEndOfTrack,
  startSleepTimer,
} from '@/store/sleepTimer';
import {
  buildDisplayOrder,
  descendingRanges,
  describeQueue,
  isValidPlayOrder,
} from '@/utils/queueSummary';
import { describeUpNext } from '@/utils/upNext';
import { fakePlayer } from './doubles/player';

test('describeUpNext con playOrder reale nomina il vero brano successivo in shuffle', () => {
  const items = [
    { title: 'Zero', artist: 'A' },
    { title: 'Uno', artist: 'B' },
    { title: 'Due', artist: 'C' },
    { title: 'Tre', artist: 'D' },
  ];
  const playOrder = [2, 0, 3, 1];

  // Su 2 il prossimo vero e' 0, non 3.
  assert.deepEqual(
    describeUpNext({ items, activeIndex: 2, shuffle: true, repeat: 'off', playOrder }),
    { kind: 'track', index: 0, title: 'Zero', artist: 'A' },
  );

  // Sull'ultimo dell'ordine shuffle (1): senza repeat e' fine coda, con repeat=all torna a 2.
  assert.deepEqual(
    describeUpNext({ items, activeIndex: 1, shuffle: true, repeat: 'off', playOrder }),
    { kind: 'end' },
  );
  assert.deepEqual(
    describeUpNext({ items, activeIndex: 1, shuffle: true, repeat: 'all', playOrder }),
    { kind: 'track', index: 2, title: 'Due', artist: 'C' },
  );

  // repeat=one vince sempre, anche con playOrder noto.
  assert.deepEqual(
    describeUpNext({ items, activeIndex: 2, shuffle: true, repeat: 'one', playOrder }),
    { kind: 'repeat-one' },
  );

  // Senza playOrder (coda ripristinata ancora in attesa) resta onesto: ordine casuale.
  assert.deepEqual(describeUpNext({ items, activeIndex: 2, shuffle: true, repeat: 'off' }), {
    kind: 'shuffle',
  });
});

test('describeQueue con ordine reale di Media3 mostra i veri successivi senza avviso di scusa', () => {
  const mid = describeQueue({ length: 10, activeIndex: 3, shuffle: true, ordered: true });
  assert.equal(mid.subtitle, '6 brani dopo questo · ordine casuale');
  assert.equal(mid.notice, undefined);
  assert.equal(mid.clearLabel, 'Svuota i successivi');
  assert.equal(mid.dimPlayed, true);

  const last = describeQueue({ length: 10, activeIndex: 9, shuffle: true, ordered: true });
  assert.equal(last.subtitle, 'Ultimo brano · ordine casuale');
  assert.equal(last.clearLabel, undefined);
  assert.equal(last.notice, undefined);
  assert.equal(last.dimPlayed, true);
});

test('buildDisplayOrder valida le permutazioni e descendingRanges raggruppa gli indici da rimuovere', () => {
  assert.equal(isValidPlayOrder(4, [2, 0, 3, 1]), true);
  assert.equal(isValidPlayOrder(4, [2, 0, 2, 1]), false);
  assert.equal(isValidPlayOrder(4, [0, 1, 2]), false);
  assert.deepEqual(buildDisplayOrder(4, [2, 0, 3, 1]), [2, 0, 3, 1]);
  assert.deepEqual(buildDisplayOrder(4, [0, 0, 1, 2]), [0, 1, 2, 3]);

  // Indici futuri sparsi: raggruppati in range contigui dal piu' alto al piu' basso.
  assert.deepEqual(descendingRanges([1, 4, 5, 2, 7]), [
    [7, 8],
    [4, 6],
    [1, 3],
  ]);
  assert.deepEqual(descendingRanges([]), []);
});

test('sleepTimer: fine brano chiama il nativo, sostituisce il timer a minuti e si spegne su sleepTimerEnded', () => {
  fakePlayer.clearCalls();
  try {
    cancelSleepTimer();
    assert.deepEqual(getSleepTimerState(), { kind: 'off' });

    startSleepAtEndOfTrack();
    assert.deepEqual(getSleepTimerState(), { kind: 'end-of-track' });
    assert.equal(fakePlayer.calls().at(-1), 'sleepAtEndOfTrack');

    // L'evento dal nativo (anche arrivato in background/Doze) spegne lo store.
    fakePlayer.emit({ type: 'sleepTimerEnded' });
    assert.deepEqual(getSleepTimerState(), { kind: 'off' });

    // Sostituzione timer a minuti <-> fine brano.
    startSleepTimer(15);
    assert.equal(getSleepTimerState().kind, 'timed');
    startSleepAtEndOfTrack();
    assert.deepEqual(getSleepTimerState(), { kind: 'end-of-track' });
  } finally {
    cancelSleepTimer();
  }
});
