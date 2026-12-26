/// <reference types="node" />

import assert from 'node:assert/strict';
import test from 'node:test';
import { thumbnailArtworkOf, toMediaItem } from '@/services/mediaItems';
import { describePlaybackFault } from '@/services/playbackStatus';
import {
  classifyCatalogError,
  describeCatalogError,
  describeCatalogProblem,
  describeFailure,
  queryRetryDelay,
  shouldRetryQuery,
} from '@/services/sources/catalogErrors';
import { cancelledError, HttpError } from '@/services/sources/http';
import { JAMENDO_FAILURE_MESSAGES } from '@/services/sourceSettings';
import {
  clearPlaybackFault,
  hasPlaybackFault,
  markPlaybackFault,
  playbackFaultCode,
} from '@/store/playbackFault';
import type { Track } from '@/types/track';

test('classifica e descrive distintamente offline, quota, credenziali, 404 e 5xx', () => {
  const net = new Error('fetch failed: java.net.UnknownHostException');
  assert.equal(classifyCatalogError(net), 'offline');
  assert.equal(describeFailure(net), 'rete non raggiungibile');
  assert.equal(
    describeCatalogError(net, { fallbackTitle: 'Errore', offline: true }).title,
    'Sei offline',
  );
  assert.equal(
    describeCatalogError(net, { fallbackTitle: 'Errore', offline: false }).title,
    'Rete non raggiungibile',
  );

  const quota = new HttpError('Audius', 429);
  assert.equal(quota.message, 'Audius ha risposto 429');
  assert.equal(classifyCatalogError(quota), 'quota');
  assert.equal(describeFailure(quota), 'Audius ha risposto 429');
  assert.equal(
    describeCatalogError(quota, { fallbackTitle: 'Errore' }).title,
    'Limite di richieste raggiunto',
  );

  // Il messaggio di quota Jamendo nomina anche "Client ID": deve restare `quota`.
  const jamendoQuota = new Error(JAMENDO_FAILURE_MESSAGES['rate-limited']);
  assert.equal(classifyCatalogError(jamendoQuota), 'quota');
  assert.equal(
    describeCatalogError(jamendoQuota, { fallbackTitle: 'Errore' }).openSources,
    undefined,
  );

  const jamendoInvalid = new Error(JAMENDO_FAILURE_MESSAGES.invalid);
  assert.equal(classifyCatalogError(jamendoInvalid), 'credentials');
  const credUi = describeCatalogError(jamendoInvalid, { fallbackTitle: 'Errore' });
  assert.equal(credUi.openSources, true);
  assert.match(credUi.hint, /Client ID/i);

  const authHttp = new HttpError('Jamendo', 403);
  assert.equal(classifyCatalogError(authHttp), 'credentials');
  assert.equal(describeCatalogError(authHttp, { fallbackTitle: 'Errore' }).openSources, true);

  const notFound = new HttpError('Audius', 404);
  assert.equal(classifyCatalogError(notFound), 'not_found');
  assert.equal(describeFailure(notFound), 'Audius ha risposto 404');
  assert.equal(
    describeCatalogError(notFound, { fallbackTitle: 'Errore' }).title,
    'Contenuto non disponibile',
  );

  const server = new HttpError('Audius', 503);
  assert.equal(classifyCatalogError(server), 'server');
  assert.equal(describeFailure(server), 'Audius ha risposto 503');
  assert.equal(
    describeCatalogError(server, { fallbackTitle: 'Errore' }).title,
    'Catalogo temporaneamente non disponibile',
  );

  const unknown = new Error('risposta inattesa');
  assert.equal(classifyCatalogError(unknown), 'unknown');
  const unknownUi = describeCatalogError(unknown, { fallbackTitle: 'Impossibile caricare' });
  assert.equal(unknownUi.title, 'Impossibile caricare');
  assert.match(unknownUi.hint, /risposta inattesa/);

  // Query messa in pausa da `onlineManager` senza cache: deve mostrare "Sei offline"
  // invece di un falso stato vuoto.
  const pausedUi = describeCatalogProblem({
    error: null,
    paused: true,
    fallbackTitle: 'Errore',
    offline: true,
  });
  assert.equal(pausedUi?.kind, 'offline');
  assert.equal(pausedUi?.title, 'Sei offline');
  assert.equal(
    describeCatalogProblem({ error: null, paused: false, fallbackTitle: 'Errore' }),
    null,
  );
});

test('politica di retry React Query: niente retry su abort o errori definitivi, backoff cauto su 429', () => {
  assert.equal(shouldRetryQuery(0, cancelledError('Audius')), false);
  assert.equal(shouldRetryQuery(0, new HttpError('Jamendo', 401)), false);
  assert.equal(shouldRetryQuery(0, new HttpError('Jamendo', 403)), false);
  assert.equal(shouldRetryQuery(0, new HttpError('Audius', 404)), false);
  assert.equal(shouldRetryQuery(0, new HttpError('Jamendo', 400)), false);
  assert.equal(shouldRetryQuery(0, new Error(JAMENDO_FAILURE_MESSAGES.invalid)), false);

  assert.equal(shouldRetryQuery(0, new HttpError('Audius', 429)), true);
  assert.equal(shouldRetryQuery(1, new HttpError('Audius', 429)), false);
  assert.equal(shouldRetryQuery(0, new HttpError('Audius', 503)), true);
  assert.equal(shouldRetryQuery(0, new Error('Network request failed')), true);

  assert.ok(
    queryRetryDelay(0, new HttpError('Audius', 429)) >
      queryRetryDelay(0, new HttpError('Audius', 503)),
    'la quota aspetta piu di un guasto 5xx',
  );
});

test('thumbnailArtworkOf usa la copertina leggera da lista, tenendo la grande sul MediaItem', () => {
  const track: Track = {
    uid: 'audius:t1',
    source: 'audius',
    id: 't1',
    title: 'Brano',
    artist: 'Artista',
    artworkUrl: 'https://cdn.example/480x480.jpg',
    artworkLargeUrl: 'https://cdn.example/1000x1000.jpg',
    durationSec: 210,
    streamUrl: 'https://api.audius.co/v1/tracks/t1/stream?app_name=Spivra',
  };

  const item = toMediaItem(track);
  assert.equal(
    item.artworkUrl,
    'https://cdn.example/1000x1000.jpg',
    'player e notifica tengono la grande',
  );
  assert.equal(
    thumbnailArtworkOf(item),
    'https://cdn.example/480x480.jpg',
    'mini-player e coda usano la thumbnail',
  );

  // Elemento ricostruito senza extras (per esempio Android Auto): ripiega su artworkUrl del MediaItem.
  assert.equal(
    thumbnailArtworkOf({ ...item, extras: undefined }),
    'https://cdn.example/1000x1000.jpg',
  );
});

test('playbackFault conserva la causa dell errore per distinguere rete e brano non riproducibile', () => {
  clearPlaybackFault();
  assert.equal(hasPlaybackFault(), false);
  assert.equal(playbackFaultCode(), null);

  markPlaybackFault('source');
  assert.equal(hasPlaybackFault(), true);
  assert.equal(playbackFaultCode(), 'source');
  assert.equal(describePlaybackFault('source').icon, 'alert-circle-outline');
  assert.match(describePlaybackFault('source').message, /non è riproducibile/i);

  markPlaybackFault('network');
  assert.equal(describePlaybackFault('network').icon, 'cloud-offline-outline');
  assert.match(describePlaybackFault('network').message, /Rete non raggiungibile/i);

  assert.equal(describePlaybackFault('renderer').icon, 'volume-mute-outline');

  clearPlaybackFault();
  assert.equal(hasPlaybackFault(), false);
  assert.equal(playbackFaultCode(), null);
});
