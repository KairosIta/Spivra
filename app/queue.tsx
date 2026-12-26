import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  type AccessibilityActionEvent,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Artwork } from '@/components/Artwork';
import { PressableScale } from '@/components/PressableScale';
import { type Snack, Snackbar } from '@/components/Snackbar';
import { Empty } from '@/components/StateViews';
import { ResumeMusicLink } from '@/components/LiveRadioPlayer';
import { isLiveRadioId } from '@/services/liveRadio';
import { thumbnailArtworkOf } from '@/services/mediaItems';
import { useNowPlaying, useRadioMusicQueue } from '@/store/session';
import { type MediaItem, player } from '@/player';
import { onAppActive } from '@/services/appState';
import { haptics } from '@/services/haptics';
import { usePlaybackPrefs } from '@/store/playback';
import { colors, formatTime, motion, spacing, touch, type } from '@/theme';
import {
  buildDisplayOrder,
  descendingRanges,
  describeQueue,
  isValidPlayOrder,
} from '@/utils/queueSummary';
import { dropIndex, rowShift } from '@/utils/reorder';
import { parseUid } from '@/types/track';

/** Copertina da 44 piu' 8 di padding sopra e sotto: fissa, cosi' il riordino e' aritmetica. */
const ROW_HEIGHT = 44 + spacing.sm * 2;
const LIST_TOP = spacing.md;
const SHIFT = { duration: 120, reduceMotion: ReduceMotion.System };

const REORDER_ACTIONS = [
  { name: 'moveUp', label: 'Sposta su' },
  { name: 'moveDown', label: 'Sposta giù' },
  { name: 'remove', label: 'Togli dalla coda' },
];
const REMOVE_ONLY_ACTIONS = [{ name: 'remove', label: 'Togli dalla coda' }];

interface DragState {
  /** Indice della riga trascinata, -1 quando nessuna. */
  from: SharedValue<number>;
  /** Posizione su cui la riga trascinata sta passando. */
  to: SharedValue<number>;
  /** Corsa del dito dalla partenza. */
  y: SharedValue<number>;
  length: SharedValue<number>;
}

interface RowProps {
  item: MediaItem;
  /** Posizione a schermo (usata da drag e animazioni). */
  index: number;
  /** Indice canonico nella coda Media3 (usato da skip e rimozione). */
  queueIndex: number;
  canReorder: boolean;
  isActive: boolean;
  isPast: boolean;
  drag: DragState;
  onPress: (queueIndex: number) => void;
  onRemove: (queueIndex: number) => void;
  onMove: (from: number, to: number) => void;
  onDragStart: () => void;
}

/**
 * Una riga della coda. Si riordina con la maniglia a destra: il gesto sta
 * solo li', cosi' il resto della riga continua a rispondere al tocco e la
 * lista a scorrere. Le righe fra la partenza e l'arrivo scalano di un
 * posto (`rowShift`), la riga trascinata segue il dito.
 *
 * Per TalkBack, che non trascina, le stesse mosse sono azioni della riga.
 */
const QueueRow = memo(function QueueRow({
  item,
  index,
  queueIndex,
  canReorder,
  isActive,
  isPast,
  drag,
  onPress,
  onRemove,
  onMove,
  onDragStart,
}: RowProps) {
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(canReorder)
        .activeOffsetY([-2, 2])
        .onBegin(() => {
          drag.from.set(index);
          drag.to.set(index);
          drag.y.set(0);
          scheduleOnRN(onDragStart);
        })
        .onUpdate((e) => {
          drag.y.set(e.translationY);
          drag.to.set(dropIndex(index, e.translationY, ROW_HEIGHT, drag.length.get()));
        })
        .onFinalize(() => {
          const from = drag.from.get();
          const to = drag.to.get();
          drag.from.set(-1);
          drag.to.set(-1);
          drag.y.set(0);
          scheduleOnRN(onMove, from, to);
        }),
    [canReorder, drag, index, onDragStart, onMove],
  );

  const animated = useAnimatedStyle(() => {
    const from = drag.from.get();
    if (from < 0) return { transform: [{ translateY: 0 }], zIndex: 0 };
    if (from === index) {
      return { transform: [{ translateY: drag.y.get() }, { scale: 1.02 }], zIndex: 10 };
    }
    return {
      transform: [
        { translateY: withTiming(rowShift(index, from, drag.to.get(), ROW_HEIGHT), SHIFT) },
      ],
      zIndex: 0,
    };
  });

  const onAction = useCallback(
    ({ nativeEvent }: AccessibilityActionEvent) => {
      if (canReorder && nativeEvent.actionName === 'moveUp') onMove(index, index - 1);
      else if (canReorder && nativeEvent.actionName === 'moveDown') onMove(index, index + 1);
      else if (nativeEvent.actionName === 'remove' && !isActive) onRemove(queueIndex);
    },
    [canReorder, index, isActive, onMove, onRemove, queueIndex],
  );

  return (
    <Animated.View style={[styles.rowWrap, animated]}>
      <Pressable
        style={({ pressed }) => [styles.row, pressed && styles.pressed, isPast && styles.past]}
        onPress={() => onPress(queueIndex)}
        accessibilityLabel={`Passa a ${item.title}`}
        accessibilityActions={canReorder ? REORDER_ACTIONS : REMOVE_ONLY_ACTIONS}
        onAccessibilityAction={onAction}
      >
        <Artwork
          source={parseUid(item.mediaId)?.source}
          uri={thumbnailArtworkOf(item)}
          size={44}
          recyclingKey={item.mediaId + ':' + queueIndex}
          fade={false}
        />

        <View style={styles.meta}>
          <Text numberOfLines={1} style={[styles.rowTitle, isActive && styles.rowTitleActive]}>
            {item.title}
          </Text>
          <Text numberOfLines={1} style={styles.rowArtist}>
            {item.artist}
          </Text>
        </View>

        <Text style={styles.duration}>{formatTime(item.duration ?? 0)}</Text>

        {/* Il brano in riproduzione non si toglie da qui. Togliere un
            brano vibra `reject` come in playlist: stessa azione, stesso
            feedback. */}
        <Pressable
          disabled={isActive}
          style={({ pressed }) => [touch.target, pressed && styles.textPressed]}
          onPress={() => onRemove(queueIndex)}
          accessibilityRole="button"
          accessibilityLabel={`Togli ${item.title} dalla coda`}
        >
          <Ionicons name="close" size={20} color={isActive ? colors.border : colors.textMuted} />
        </Pressable>

        {canReorder ? (
          <GestureDetector gesture={pan}>
            <View
              style={[styles.handle, touch.target]}
              accessible={false}
              importantForAccessibility="no-hide-descendants"
            >
              <Ionicons name="reorder-three" size={22} color={colors.textMuted} />
            </View>
          </GestureDetector>
        ) : null}
      </Pressable>
    </Animated.View>
  );
});

/**
 * La coda vive nel player nativo, non in uno store nostro: e' l'unica fonte
 * di verita' anche quando i comandi arrivano dalla notifica. Qui la si
 * legge e basta, ricaricandola a ogni cambio di traccia.
 */
export default function QueueRoute() {
  const { item } = useNowPlaying();
  return isLiveRadioId(item?.mediaId) ? <PausedMusicQueue /> : <QueueScreen />;
}

function PausedMusicQueue() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queue = useRadioMusicQueue();
  return (
    <View style={[styles.screen, { paddingHorizontal: spacing.lg, paddingBottom: insets.bottom }]}>
      <Pressable
        style={[touch.target, { alignSelf: 'flex-start' }]}
        accessibilityRole="button"
        accessibilityLabel="Chiudi"
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-down" size={28} color={colors.textMuted} />
      </Pressable>
      <Text style={styles.title}>In coda</Text>
      <Text style={styles.subtitle}>La radio è in diretta</Text>
      <ResumeMusicLink />
      <FlatList
        data={queue?.tracks ?? []}
        keyExtractor={(t, i) => t.uid + ':' + i}
        ListEmptyComponent={
          <Empty title="Coda vuota" hint="Puoi accodare brani mentre ascolti la radio." />
        }
        renderItem={({ item, index }) => (
          <View style={styles.row}>
            <Artwork uri={item.artworkUrl} source={item.source} size={44} recyclingKey={item.uid} />
            <View style={styles.meta}>
              <Text
                numberOfLines={1}
                style={[styles.rowTitle, index === queue?.index && styles.rowTitleActive]}
              >
                {item.title}
              </Text>
              <Text numberOfLines={1} style={styles.rowArtist}>
                {item.artist}
              </Text>
            </View>
            <Text style={styles.duration}>{formatTime(item.durationSec)}</Text>
          </View>
        )}
      />
    </View>
  );
}

function QueueScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { shuffle } = usePlaybackPrefs();
  const [items, setItems] = useState<MediaItem[]>(() => player.getQueue());
  const [playOrder, setPlayOrder] = useState<number[]>(() => player.getPlayOrder());
  const [activeIndex, setActiveIndex] = useState<number | null>(() => player.getActiveIndex());
  const [snack, setSnack] = useState<Snack | null>(null);
  // La lista non scorre mentre una riga e' in mano: lo scroll e il
  // trascinamento sullo stesso asse si ruberebbero il gesto a vicenda.
  const [dragging, setDragging] = useState(false);

  const dragFrom = useSharedValue(-1);
  const dragTo = useSharedValue(-1);
  const dragY = useSharedValue(0);
  const dragLength = useSharedValue(0);
  const drag = useMemo<DragState>(
    () => ({ from: dragFrom, to: dragTo, y: dragY, length: dragLength }),
    [dragFrom, dragTo, dragY, dragLength],
  );

  const load = useCallback(() => {
    setItems(player.getQueue());
    setPlayOrder(player.getPlayOrder());
    setActiveIndex(player.getActiveIndex());
  }, []);

  useEffect(() => {
    drag.length.set(items.length);
  }, [drag, items.length]);

  // Il player non emette "coda cambiata" a ogni transizione (Media3 no): il
  // cambio di traccia e' il momento in cui vale la pena rileggerla. Quando
  // cambia lo shuffle, Media3 emette `queueChanged` con la nuova Timeline. In
  // background gli eventi vanno al gestore headless, non qui: al ritorno si
  // rilegge.
  useEffect(() => {
    const stopQueue = player.subscribe('queueChanged', load);
    const stopTrack = player.subscribe('mediaItemTransition', load);
    const stopForeground = onAppActive(load);
    return () => {
      stopQueue();
      stopTrack();
      stopForeground();
    };
  }, [load]);

  const ordered = !shuffle || isValidPlayOrder(items.length, playOrder);
  const order = useMemo(
    () => buildDisplayOrder(items.length, playOrder),
    [items.length, playOrder],
  );
  const displayItems = useMemo(
    () => order.map((queueIndex) => ({ item: items[queueIndex], queueIndex })),
    [items, order],
  );
  const activePos = activeIndex === null ? -1 : order.indexOf(activeIndex);
  const displayActiveIndex = activePos === -1 ? null : activePos;

  const summary = describeQueue({
    length: items.length,
    activeIndex: displayActiveIndex,
    shuffle,
    ordered,
  });

  const dismissSnack = useCallback(() => setSnack(null), []);

  /**
   * Svuotare non e' definitivo: i brani tolti restano in mano per
   * qualche secondo e "Annulla" li rimette dopo il brano che suona
   * adesso — che nel frattempo puo' essere cambiato, per questo l'indice
   * si rilegge al momento. Con lo shuffle rimuove i veri successivi
   * nell'ordine di ascolto, dal piu' alto al piu' basso per non far
   * slittare gli indici canonici.
   */
  const clearBelow = () => {
    if (displayActiveIndex === null) return;
    if (displayActiveIndex >= order.length - 1) return;
    haptics.reject();
    const indices = order.slice(displayActiveIndex + 1);
    const removed = indices.map((qi) => items[qi]);
    for (const [from, to] of descendingRanges(indices)) {
      player.removeMediaItems(from, to);
    }
    load();
    setSnack({
      message: `${removed.length} ${removed.length === 1 ? 'brano tolto' : 'brani tolti'} dalla coda`,
      action: {
        label: 'Annulla',
        onPress: () => {
          const current = player.getActiveIndex() ?? -1;
          player.insertMediaItems(current + 1, removed);
          haptics.success();
          load();
        },
      },
    });
  };

  const onPress = useCallback(
    (queueIndex: number) => {
      haptics.tap();
      player.skipToIndex(queueIndex);
      player.play();
      load();
    },
    [load],
  );

  const onRemove = useCallback(
    (queueIndex: number) => {
      haptics.reject();
      player.removeMediaItem(queueIndex);
      load();
    },
    [load],
  );

  const onDragStart = useCallback(() => setDragging(true), []);

  const onMove = useCallback(
    (from: number, to: number) => {
      setDragging(false);
      if (shuffle) return;
      const length = player.getQueue().length;
      if (from < 0 || to < 0 || from >= length || to >= length || from === to) return;
      haptics.gestureEnd();
      // Media3 sposta l'elemento senza toccare quello in riproduzione.
      player.moveMediaItem(from, to);
      load();
    },
    [load, shuffle],
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <PressableScale
          onPress={() => router.back()}
          containerStyle={touch.target}
          scaleTo={motion.iconPressScale}
          accessibilityRole="button"
          accessibilityLabel="Chiudi"
        >
          <Ionicons name="chevron-down" size={28} color={colors.textMuted} />
        </PressableScale>
        {summary.clearLabel ? (
          <Pressable
            onPress={clearBelow}
            style={({ pressed }) => [touch.target, pressed && styles.textPressed]}
            accessibilityRole="button"
          >
            <Text style={styles.clear}>{summary.clearLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.title}>In coda</Text>
      <Text style={styles.subtitle}>{summary.subtitle}</Text>
      {summary.notice ? <Text style={styles.notice}>{summary.notice}</Text> : null}

      <FlatList
        data={displayItems}
        keyExtractor={(entry) => `${entry.item.mediaId}:${entry.queueIndex}`}
        scrollEnabled={!dragging}
        getItemLayout={(_, index) => ({
          length: ROW_HEIGHT,
          offset: LIST_TOP + ROW_HEIGHT * index,
          index,
        })}
        // La coda e' una modale sopra lo Stack: il SafeAreaView radice
        // copre solo il bordo alto, quindi il fondo se lo paga da se'.
        // Va nel contentContainerStyle e non sullo schermo, altrimenti la
        // lista smetterebbe di scorrere sotto la navigation bar e l'ultima
        // riga resterebbe comunque irraggiungibile con la X di rimozione.
        contentContainerStyle={[styles.list, { paddingBottom: spacing.xxl + insets.bottom }]}
        ListEmptyComponent={<Empty title="Coda vuota" hint="Scegli un brano per iniziare." />}
        renderItem={({ item: entry, index }) => (
          <QueueRow
            item={entry.item}
            index={index}
            queueIndex={entry.queueIndex}
            canReorder={!shuffle}
            isActive={entry.queueIndex === activeIndex}
            isPast={summary.dimPlayed && displayActiveIndex !== null && index < displayActiveIndex}
            drag={drag}
            onPress={onPress}
            onRemove={onRemove}
            onMove={onMove}
            onDragStart={onDragStart}
          />
        )}
      />

      <Snackbar snack={snack} onDismiss={dismissSnack} bottom={insets.bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingTop: spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  clear: { ...type.caption, color: colors.accent },
  // Testo e icone dentro le righe: evidenziazione, non scala, come le righe.
  textPressed: { opacity: 0.5 },
  title: {
    ...type.display,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  subtitle: { ...type.caption, color: colors.textMuted, paddingHorizontal: spacing.lg },
  notice: {
    ...type.caption,
    color: colors.accent,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  list: { paddingTop: LIST_TOP, flexGrow: 1 },
  rowWrap: { backgroundColor: colors.bg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    height: ROW_HEIGHT,
  },
  pressed: { backgroundColor: colors.surface },
  past: { opacity: 0.45 },
  meta: { flex: 1, gap: 2 },
  rowTitle: { ...type.body, color: colors.text },
  rowTitleActive: { color: colors.accent },
  rowArtist: { ...type.caption, color: colors.textMuted },
  duration: {
    ...type.caption,
    ...type.tabular,
    color: colors.textMuted,
  },
  handle: { paddingLeft: spacing.xs },
});
