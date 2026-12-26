import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useNowPlaying } from '@/store/session';
import { usePlaybackStatus } from '@/hooks/usePlaybackStatus';
import {
  describePlayButton,
  describeRadioButton,
  radioStatusText,
} from '@/services/playbackStatus';
import { isLiveRadioId, liveStationOf } from '@/services/liveRadio';
import { thumbnailArtworkOf } from '@/services/mediaItems';
import { skipToNext, togglePlayback } from '@/services/playerCommands';
import { useProgress } from '@/store/progress';
import { colors, motion, radius, spacing, touch, type } from '@/theme';
import { Artwork } from './Artwork';
import { RadioArtwork } from './RadioArtwork';
import { PressableScale } from './PressableScale';
import { parseUid } from '@/types/track';

const ENTERING = FadeInDown.duration(220).reduceMotion(ReduceMotion.System);
const EXITING = FadeOutDown.duration(160).reduceMotion(ReduceMotion.System);

/**
 * L'osservatore condiviso legge ogni mezzo secondo in riproduzione: la
 * barra insegue il nuovo valore in altrettanto tempo, lineare, cosi' i
 * tick non si vedono come scatti ma come un movimento continuo.
 */
const TIMING = { duration: 500, easing: Easing.linear, reduceMotion: ReduceMotion.System };

/**
 * La barra di avanzamento vive in un figlio memoizzato: il progresso
 * cambia ogni mezzo secondo, e cosi' il tick ridisegna solo questa View
 * da 2dp, non copertina e bottoni del mini-player (che possono essere
 * due, tab bar e `Screen`).
 *
 * Tre livelli, tutti nella famiglia dell'accento: suonato (pieno),
 * scaricato (spento), da scaricare (superficie). La porzione bufferizzata
 * dice a colpo d'occhio se un buco di rete e' in arrivo.
 */
const MiniProgress = memo(function MiniProgress() {
  const { position, duration, buffered } = useProgress();
  const pct = duration > 0 ? Math.min(1, position / duration) : 0;
  const bufferedPct = duration > 0 ? Math.min(1, Math.max(0, buffered / duration)) : 0;
  const progress = useSharedValue(pct);
  // Ultimo valore inviato. Il confronto si fa su questo e non su
  // `progress.get()`: dal thread JS quella e' una lettura sincrona verso
  // il thread UI, un costo inutile due volte al secondo.
  const last = useRef(pct);

  useEffect(() => {
    // Indietro (seek, cambio brano) si salta: una barra che si ritira in
    // mezzo secondo racconterebbe un riavvolgimento che non c'e'.
    if (pct < last.current) progress.set(pct);
    else progress.set(withTiming(pct, TIMING));
    last.current = pct;
  }, [pct, progress]);

  // Scala e non larghezza: la trasformazione resta sul thread UI senza
  // rifare il layout a ogni frame, e con l'origine a sinistra non serve
  // conoscere la larghezza della barra.
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));

  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressBuffered, { transform: [{ scaleX: bufferedPct }] }]} />
      <Animated.View style={[styles.progressFill, fill]} />
    </View>
  );
});

/**
 * Vive nella tab bar custom di (tabs)/_layout.tsx e dentro `Screen` per le
 * schermate spinte sullo Stack. In entrambi i casi il genitore e' una View
 * che resta montata: il `return null` di quando non c'e' traccia toglie
 * solo il contenuto, e l'animazione di uscita ha il tempo di finire.
 *
 * L'ingresso si anima solo quando una traccia compare, non quando una
 * schermata si monta con un brano gia' in corso: li' il mini-player e'
 * parte della schermata che arriva, e farlo salire da sotto mentre lo
 * Stack scorre sarebbe un secondo movimento senza significato.
 *
 * Dopo un riavvio il brano arriva dalla coda ripristinata (`useNowPlaying`)
 * e il mini-player c'e' gia' al primo frame, in pausa: il player nativo lo
 * riceve al primo tocco su play, tramite `playerCommands`.
 */
export function MiniPlayer() {
  const router = useRouter();
  const { item: track } = useNowPlaying();
  const status = usePlaybackStatus();

  // Stato derivato nel render: si arma quando la traccia manca, cosi' la
  // prossima che arriva entra animata. Montato con un brano in corso
  // resta disarmato finche' il brano non finisce.
  const [enterArmed, setEnterArmed] = useState(!track);
  if (!track && !enterArmed) setEnterArmed(true);

  if (!track) return null;

  const radio = isLiveRadioId(track.mediaId);
  const play = radio ? describeRadioButton(status) : describePlayButton(status);

  return (
    <Animated.View
      style={styles.wrap}
      entering={enterArmed ? ENTERING : undefined}
      exiting={EXITING}
    >
      <View style={styles.card}>
        {/* Apre una schermata: evidenziazione come le righe di lista, non
          scala, cosi' un bersaglio largo non sembra un bottone. */}
        <Pressable
          style={({ pressed }) => [styles.body, pressed && styles.bodyPressed]}
          onPress={() => router.push('/player')}
          accessibilityRole="button"
          accessibilityLabel={
            radio
              ? 'Apri la diretta di ' + track.title
              : `Apri il player: ${track.title} di ${track.artist}`
          }
        >
          {radio ? (
            <RadioArtwork station={liveStationOf(track)} variant="tile" />
          ) : (
            <Artwork
              source={parseUid(track.mediaId)?.source}
              uri={thumbnailArtworkOf(track)}
              size={44}
              radius={radius.md}
              recyclingKey={track.mediaId}
            />
          )}

          <View style={styles.meta}>
            <Text numberOfLines={1} style={styles.title}>
              {track.title}
            </Text>
            <Text numberOfLines={1} style={styles.artist}>
              {radio
                ? [radioStatusText(status), status === 'playing' && track.liveTitle]
                    .filter(Boolean)
                    .join(' · ')
                : track.artist}
            </Text>
          </View>

          {/* Lo slot ha misura fissa: spinner e icona si alternano senza che
            il tasto accanto si sposti. */}
          <PressableScale
            scaleTo={motion.iconPressScale}
            haptic="tap"
            containerStyle={touch.target}
            onPress={() => togglePlayback(status)}
            accessibilityRole="button"
            accessibilityLabel={play.label}
            accessibilityState={{ busy: play.busy }}
          >
            <View style={styles.playSlot}>
              {play.busy ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <Ionicons
                  name={play.icon}
                  size={26}
                  color={status === 'error' ? colors.danger : colors.text}
                />
              )}
            </View>
          </PressableScale>

          {!radio && (
            <PressableScale
              scaleTo={motion.iconPressScale}
              haptic="tap"
              containerStyle={touch.target}
              onPress={skipToNext}
              accessibilityRole="button"
              accessibilityLabel="Traccia successiva"
            >
              <Ionicons name="play-skip-forward" size={22} color={colors.textMuted} />
            </PressableScale>
          )}
        </Pressable>
        {!radio && <MiniProgress />}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  card: {
    backgroundColor: colors.surfaceFloating,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressTrack: {
    height: 2,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.surfaceHigh,
  },
  progressBuffered: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 2,
    backgroundColor: colors.accentDim,
    transformOrigin: 'left',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 2,
    backgroundColor: colors.accent,
    transformOrigin: 'left',
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  bodyPressed: { backgroundColor: colors.border },
  meta: { flex: 1, gap: 2 },
  title: { ...type.label, fontSize: 14, color: colors.text },
  artist: { ...type.caption, color: colors.textMuted },
  playSlot: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
});
