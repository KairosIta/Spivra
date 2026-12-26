import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { CatalogError } from '@/components/CatalogError';
import { CollectionHeader } from '@/components/CollectionHeader';
import { Screen } from '@/components/Screen';
import { CollectionSkeleton } from '@/components/Skeleton';
import { Empty, ErrorNotice } from '@/components/StateViews';
import { TrackList } from '@/components/TrackList';
import { useInfiniteTracks } from '@/hooks/useInfiniteTracks';
import { usePullRefresh } from '@/hooks/usePullRefresh';
import { useQueue } from '@/hooks/useQueue';
import { GENRES } from '@/services/genres';
import { useIsOnline } from '@/services/queryClient';
import { activeSourceLabels, trendingAll } from '@/services/sources';
import { describeCatalogProblem } from '@/services/sources/catalogErrors';
import { failureNotice } from '@/services/sources/meta';
import { colors, spacing } from '@/theme';
import { shuffled } from '@/utils/shuffle';

const PAGE = 20;

/**
 * Il trending di un genere, federato, con lo scroll infinito. Stessa
 * chiave di cache dei vecchi chip di Scopri: chi aveva gia' aperto un
 * genere lo ritrova da disco.
 */
export default function GenreScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const genre = GENRES.find((g) => g.key === key);
  const { playList } = useQueue();
  const isOnline = useIsOnline();

  const {
    tracks,
    failed,
    loadMore,
    retry,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isOfflinePaused,
    error,
  } = useInfiniteTracks(
    ['trending', key ?? ''],
    (cursor, signal) => trendingAll({ limit: PAGE, cursor, signal, genreKey: key }),
    { enabled: Boolean(genre) },
  );

  const { refreshing, onRefresh } = usePullRefresh(retry);

  // Un deep link con una chiave ignota: si dice, non si apre "Tutti".
  if (!genre) {
    return (
      <Screen>
        <Empty title="Genere sconosciuto" hint={`"${key}" non è fra i generi di Spivra.`} />
      </Screen>
    );
  }

  if (isLoading) {
    return (
      <Screen>
        <CollectionSkeleton media="none" rows={8} />
      </Screen>
    );
  }

  const problem = describeCatalogProblem({
    error,
    paused: isOfflinePaused,
    fallbackTitle: 'Nessuna connessione alle sorgenti',
    offline: !isOnline,
  });

  return (
    <Screen>
      <TrackList
        tracks={tracks}
        onEndReached={loadMore}
        refreshing={refreshing}
        onRefresh={onRefresh}
        header={
          <View>
            <CollectionHeader
              title={genre.label}
              subtitle={`Di tendenza su ${activeSourceLabels()}`}
              count={tracks.length}
              onPlay={() => playList(tracks, 0)}
              onShuffle={() => playList(shuffled(tracks), 0)}
            />
            {failed.map((f) => (
              <ErrorNotice key={f.source} message={failureNotice(f)} />
            ))}
          </View>
        }
        footer={
          isFetchingNextPage ? (
            <ActivityIndicator style={styles.more} color={colors.textMuted} />
          ) : null
        }
        empty={
          problem ? (
            <CatalogError problem={problem} onRetry={retry} busy={isFetching} />
          ) : (
            <Empty
              title={`Niente di tendenza in ${genre.label}`}
              hint="Le sorgenti non hanno brani con questo genere adesso."
            />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  more: { paddingVertical: spacing.lg },
});
