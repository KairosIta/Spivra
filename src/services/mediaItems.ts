import type { MediaItem } from '@/player';
import { parseUid, type Track } from '@/types/track';
import { currentCredentials } from './sources/access';
import { tagAudiusStream } from './sources/audius';
import { stripJamendoAppTag, tagJamendoStream } from './sources/jamendoStream';

/**
 * L'URL con cui il player suona davvero. Quello salvato nel brano non
 * porta credenziali. Qui Jamendo riceve il Client ID corrente e gli stream
 * Audius salvati con il nome storico ricevono il nome attuale dell'app.
 */
export function playbackUrl(t: Track): string {
  if (t.source === 'audius') return tagAudiusStream(t.streamUrl);
  return tagJamendoStream(t.streamUrl, currentCredentials().jamendoClientId);
}

/** Converte il nostro modello in quello che si aspetta il player. */
export const toMediaItem = (t: Track): MediaItem => ({
  mediaId: t.uid,
  url: playbackUrl(t),
  title: t.title,
  artist: t.artist,
  // La misura grande: questa immagine finisce sul lockscreen e nella
  // notifica espansa, dove viene disegnata molto piu' grande di una riga.
  artworkUrl: t.artworkLargeUrl ?? t.artworkUrl,
  duration: t.durationSec,
  extras: { track: t },
});

/**
 * Copertina leggera per mini-player e coda: il `MediaItem` porta la misura
 * grande per lock screen e player, ma `extras.track` conserva gia' la misura
 * da lista (`artworkUrl`), spesso gia' in cache dopo la navigazione. Se manca
 * (per esempio un elemento nato da Android Auto), ripiega su `item.artworkUrl`.
 */
export function thumbnailArtworkOf(item: MediaItem): string | undefined {
  const embedded = item.extras?.track as Track | undefined;
  if (embedded?.uid === item.mediaId && embedded.artworkUrl) {
    return embedded.artworkUrl;
  }
  return item.artworkUrl;
}

/**
 * La strada inversa. Il player conserva solo i campi che gli abbiamo dato:
 * la copia intera del nostro modello viaggia in `extras`, e se manca (un
 * elemento non nostro) si ricostruisce il minimo indispensabile dall'uid.
 * L'URL del player porta il Client ID: nel brano, che poi si salva, no.
 *
 * Un uid di una sorgente che non conosciamo non diventa un brano: prima
 * finiva attribuito ad Audius, con una pagina artista e un'attribuzione
 * sbagliate.
 */
export function trackFromMediaItem(item: MediaItem): Track | null {
  const uid = item.mediaId;
  if (!uid) return null;
  const embedded = item.extras?.track as Track | undefined;
  if (embedded?.uid === uid) return embedded;

  const parsed = parseUid(uid);
  if (!parsed) return null;
  return {
    uid,
    source: parsed.source,
    id: parsed.id,
    title: item.title ?? '',
    artist: item.artist ?? '',
    artworkUrl: item.artworkUrl,
    durationSec: item.duration ?? 0,
    streamUrl: stripJamendoAppTag(item.url),
  };
}
