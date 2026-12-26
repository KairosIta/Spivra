@file:OptIn(UnstableApi::class)

package com.onda.playback

import android.content.ComponentName
import android.content.Context
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import androidx.annotation.OptIn
import androidx.core.os.HandlerCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Metadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.util.UnstableApi
import androidx.media3.common.util.Util
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.datasource.HttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.extractor.metadata.icy.IcyInfo
import androidx.media3.extractor.metadata.id3.TextInformationFrame
import androidx.media3.session.MediaController
import androidx.media3.session.MediaLibraryService.MediaLibrarySession
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import java.io.File
import java.util.concurrent.Executor
import java.util.concurrent.FutureTask
import java.util.concurrent.TimeUnit

/**
 * Il player di Onda, uno per processo, sul main thread: la strada che Media3
 * documenta per notifica, servizio e controller come Android Auto.
 *
 * Il player nasce solo quando serve: al primo comando di coda o di play
 * dall'app, o quando Android Auto avvia il servizio a freddo. Fino ad allora
 * non c'e' sessione, servizio ne' notifica, e all'avvio la coda ripristinata
 * resta in attesa senza aprire lo stream (`store/session`).
 *
 * Il JS chiama da un altro thread: [post] accoda i comandi in ordine e
 * torna subito, [read] passa dalla stessa coda e aspetta. Cosi' una lettura
 * vede tutti i comandi dati prima, perche' ExoPlayer aggiorna lo stato
 * visibile appena riceve un comando.
 */
internal object PlaybackCore {
  private const val TAG = "OndaPlayback"
  private const val READ_TIMEOUT_MS = 2_000L
  private const val TREE_FILE = "onda-browse-tree.json"

  private val handler = HandlerCompat.createAsync(Looper.getMainLooper())
  private val mainExecutor = Executor { handler.post(it) }
  private lateinit var context: Context
  private lateinit var prefs: PlaybackPrefs

  /** Chi riceve gli eventi: il modulo Expo, finche' c'e' un JS. */
  @Volatile var events: ((Map<String, Any?>) -> Unit)? = null

  /** La sessione del servizio, finche' il servizio e' vivo. */
  var session: MediaLibrarySession? = null

  /**
   * Audio in uscita, richiesta di play e stato, come li ha annunciati
   * l'ultimo evento: si leggono da qualunque thread senza aspettare il main.
   * Servono alle schermate e al JS appena caricato. La richiesta di play
   * resta distinta dall'audio: il buffering puo' continuare anche in pausa.
   */
  @Volatile
  var playingNow = false
    private set

  @Volatile
  var playWhenReadyNow = false
    private set

  @Volatile
  var stateNow = "idle"
    private set

  private var player: ExoPlayer? = null
  private var controller: ListenableFuture<MediaController>? = null
  private var tree: BrowseTree? = null
  private var progressIntervalMs = 5_000L
  private val sleepTimer = SleepTimer(SystemClock::elapsedRealtime)
  private var pendingRetry: Runnable? = null
  private var liveTitle: String? = null
  private var radioMode = false

  private fun MediaItem?.isRadio() = this?.mediaMetadata?.mediaType == MediaMetadata.MEDIA_TYPE_RADIO_STATION

  /**
   * L'app e' stata tolta dai recenti: la musica si e' fermata e non deve
   * ripartire da sola (per esempio da un tentativo dopo un errore) finche'
   * l'utente non torna in Onda.
   */
  private var stoppedByUser = false

  @Synchronized
  fun init(context: Context) {
    if (::context.isInitialized) return
    this.context = context.applicationContext
    prefs = PlaybackPrefs(this.context)
    progressIntervalMs = prefs.progressIntervalMs
  }

  // --- thread -----------------------------------------------------------

  fun post(command: PlaybackCore.() -> Unit) {
    handler.post {
      try {
        command()
      } catch (e: RuntimeException) {
        Log.e(TAG, "Comando del player non eseguito", e)
      }
    }
  }

  /**
   * Una lettura dal JS. Il main thread di solito risponde in meno di un
   * millisecondo; se non risponde in due secondi e' un guasto da
   * correggere, e intanto si ripiega su un valore neutro, mai su uno vecchio.
   */
  fun <T> read(fallback: T, query: PlaybackCore.() -> T): T {
    if (Looper.myLooper() == Looper.getMainLooper()) return query()
    val task = FutureTask { query() }
    handler.post(task)
    return try {
      task.get(READ_TIMEOUT_MS, TimeUnit.MILLISECONDS)
    } catch (e: Exception) {
      task.cancel(false)
      Log.e(TAG, "Lettura del player non riuscita", e)
      fallback
    }
  }

  // --- player e servizio ------------------------------------------------

  fun ensurePlayer(): ExoPlayer = player ?: createPlayer().also { player = it }

  private fun createPlayer(): ExoPlayer {
    val http =
      DefaultHttpDataSource.Factory()
        .setUserAgent(Util.getUserAgent(context, "Spivra"))
        .setAllowCrossProtocolRedirects(true)
    val audio =
      AudioAttributes.Builder()
        .setUsage(C.USAGE_MEDIA)
        .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
        .build()
    return ExoPlayer.Builder(context)
      .setAudioAttributes(audio, /* handleAudioFocus= */ true)
      .setHandleAudioBecomingNoisy(true)
      // Gli stream passano dalla rete: CPU e Wi-Fi svegli a schermo spento.
      .setWakeMode(C.WAKE_MODE_NETWORK)
      .setMediaSourceFactory(DefaultMediaSourceFactory(DefaultDataSource.Factory(context, http)))
      .build()
      .apply {
        repeatMode = prefs.repeatMode
        shuffleModeEnabled = prefs.shuffle
        pauseAtEndOfMediaItems = sleepTimer.isEndOfTrackArmed
        addListener(listener)
      }
  }

  /**
   * Avvia il servizio e ci resta legato: cosi' la sessione esiste quando la
   * musica parte, e Media3 ne fa un foreground service con la notifica. I
   * comandi vanno comunque direttamente al player.
   */
  private fun bindService() {
    if (controller != null) return
    val token = SessionToken(context, ComponentName(context, PlaybackService::class.java))
    val future =
      MediaController.Builder(context, token)
        .setListener(
          object : MediaController.Listener {
            override fun onDisconnected(controller: MediaController) {
              this@PlaybackCore.controller = null
            }
          }
        )
        .buildAsync()
    controller = future
    future.addListener(
      { if (controller === future && runCatching { future.get() }.isFailure) controller = null },
      mainExecutor,
    )
  }

  private fun releaseController() {
    controller?.let(MediaController::releaseFuture)
    controller = null
  }

  fun remoteCommands(): List<String> = prefs.remoteCommands

  /** Lo swipe dai recenti, prima che il servizio si fermi. */
  fun onTaskRemoved() {
    stoppedByUser = true
    cancelRetry()
    releaseController()
  }

  /**
   * Il servizio e' finito, il processo e il JS forse no: coda e posizione
   * restano, cosi' riaprendo l'app il mini-player le mostra in pausa.
   */
  fun onServiceDestroyed() {
    session = null
    player?.stop()
  }

  /**
   * Riapre la porta ai comandi del JS. Succede anche quando un controller
   * esterno (notifica, Android Auto, Bluetooth) fa ripartire la musica, vedi
   * `onPlayWhenReadyChanged`: chi ascolta di nuovo vuole anche il recupero
   * automatico degli errori.
   */
  fun onAppForeground() {
    stoppedByUser = false
  }

  // --- comandi ------------------------------------------------------------

  fun setup(progressIntervalSeconds: Double, commands: List<String>) {
    progressIntervalMs = (progressIntervalSeconds * 1000).toLong().coerceAtLeast(1_000)
    prefs.progressIntervalMs = progressIntervalMs
    // Valgono alla prossima connessione di un controller: i tasti non
    // cambiano mentre l'app gira.
    prefs.remoteCommands = commands
  }

  /**
   * Prepara il player se e' fermo in `idle`, anche dopo un errore: l'errore
   * resta attaccato al player finche' non lo si riprepara, pure se nel
   * frattempo la coda e' cambiata.
   */
  fun play() {
    if (stoppedByUser) return
    val p = player ?: return
    bindService()
    if (p.currentMediaItem.isRadio() && p.playbackState == Player.STATE_ENDED) retry()
    if (p.playbackState == Player.STATE_IDLE && p.mediaItemCount > 0) p.prepare()
    p.play()
  }

  fun pause() {
    cancelRetry()
    player?.pause()
  }

  fun seekTo(seconds: Double) {
    val p = player ?: return
    if (p.currentMediaItem.isRadio()) p.seekToDefaultPosition() else p.seekTo((seconds * 1000).toLong())
  }

  fun skipToNext() {
    player?.seekToNextMediaItem()
  }

  /** Un solo comando: nessun play JS puo' scavalcare una pausa arrivata nel frattempo. */
  fun skipToNextAfterError(): Boolean {
    val p = player ?: return false
    return SourceRecovery.skip(
      playRequested = p.playWhenReady && !stoppedByUser,
      hasError = p.playerError != null,
      hasNext = p.hasNextMediaItem(),
    ) {
      p.seekToNextMediaItem()
      retry()
      play()
    }
  }

  /** Oltre i primi 3 secondi riavvolge (`maxSeekToPreviousPosition` di Media3). */
  fun skipToPrevious() {
    player?.seekToPrevious()
  }

  fun skipToIndex(index: Int) {
    val p = player ?: return
    if (index in 0 until p.mediaItemCount) p.seekToDefaultPosition(index)
  }

  /** Dopo un errore il player e' fermo in `idle`: lo si riprepara, senza ripartire. */
  fun retry() {
    val p = player ?: return
    if (p.currentMediaItem.isRadio() && (p.playerError != null || p.playbackState == Player.STATE_ENDED)) {
      p.stop()
      p.seekToDefaultPosition()
      p.prepare()
      return
    }
    if (p.playerError == null) return
    p.playWhenReady = false
    p.prepare()
  }

  fun scheduleRetry(seconds: Double) {
    cancelRetry()
    // Un errore puo' arrivare dopo la pausa, mentre finisce un caricamento.
    if (player?.playWhenReady != true) return
    val attempt = Runnable {
      pendingRetry = null
      if (player?.playWhenReady != true) return@Runnable
      retry()
      play()
    }
    pendingRetry = attempt
    handler.postDelayed(attempt, (seconds * 1000).toLong().coerceAtLeast(0))
  }

  fun cancelRetry() {
    pendingRetry?.let { handler.removeCallbacks(it) }
    pendingRetry = null
  }

  /**
   * Non prepara: lo fa `play()`. L'app carica la coda ripristinata anche
   * senza suonare (per inserirci un brano o aprire la Coda), e allora non
   * deve aprire servizio e notifica ne' scaricare niente.
   */
  fun setMediaItems(items: List<MediaItem>, startIndex: Int) {
    val index = startIndex.coerceIn(0, maxOf(items.size - 1, 0))
    val start = if (items.getOrNull(index).isRadio()) C.TIME_UNSET else 0L
    ensurePlayer().setMediaItems(items, index, start)
  }

  fun insertMediaItems(index: Int, items: List<MediaItem>) {
    val p = ensurePlayer()
    p.addMediaItems(index.coerceIn(0, p.mediaItemCount), items)
  }

  fun addMediaItem(item: MediaItem) {
    ensurePlayer().addMediaItem(item)
  }

  fun removeMediaItems(from: Int, to: Int) {
    val p = player ?: return
    if (from < 0 || to <= from) return
    p.removeMediaItems(from, minOf(to, p.mediaItemCount))
  }

  fun moveMediaItem(from: Int, to: Int) {
    val p = player ?: return
    val range = 0 until p.mediaItemCount
    if (from in range && to in range) p.moveMediaItem(from, to)
  }

  fun setRepeatMode(mode: Int) {
    prefs.repeatMode = mode
    if (!radioMode) player?.repeatMode = mode
  }

  fun setShuffleModeEnabled(enabled: Boolean) {
    prefs.shuffle = enabled
    if (!radioMode) player?.shuffleModeEnabled = enabled
  }

  fun sleepAfter(seconds: Double) {
    handler.removeCallbacks(sleepTick)
    player?.pauseAtEndOfMediaItems = false
    handler.postDelayed(sleepTick, sleepTimer.start(seconds))
  }

  fun sleepAtEndOfTrack() {
    handler.removeCallbacks(sleepTick)
    sleepTimer.armEndOfTrack()
    player?.pauseAtEndOfMediaItems = true
  }

  fun cancelSleep() {
    sleepTimer.cancel()
    handler.removeCallbacks(sleepTick)
    player?.pauseAtEndOfMediaItems = false
  }

  // --- letture ------------------------------------------------------------

  fun queue(): List<Map<String, Any?>> {
    val p = player ?: return emptyList()
    return (0 until p.mediaItemCount).map { ItemCodec.toJs(p.getMediaItemAt(it)) }
  }

  fun playOrder(): List<Int> {
    val p = player ?: return emptyList()
    val timeline = p.currentTimeline
    if (timeline.isEmpty) return (0 until p.mediaItemCount).toList()
    return PlayOrder.fromTimeline(timeline, p.shuffleModeEnabled)
  }

  fun activeIndex(): Int? = player?.takeIf { it.mediaItemCount > 0 }?.currentMediaItemIndex

  fun activeItem(): Map<String, Any?>? = player?.currentMediaItem?.let {
    val item = ItemCodec.toJs(it)
    if (it.isRadio()) item + ("liveTitle" to liveTitle) else item
  }

  fun progress(): Map<String, Double> {
    val p = player ?: return mapOf("position" to 0.0, "duration" to 0.0, "buffered" to 0.0)
    return mapOf(
      "position" to p.currentPosition / 1000.0,
      "duration" to durationSec(p),
      "buffered" to p.bufferedPosition / 1000.0,
    )
  }

  // --- Android Auto -------------------------------------------------------

  fun browseTree(): BrowseTree = tree ?: loadTree().also { tree = it }

  /**
   * Salva l'albero per il servizio a freddo e lo ritorna gia' letto. Gira sul
   * thread del JS: il file e' piccolo, e un JSON sbagliato fallisce qui,
   * davanti a chi lo ha mandato. Su disco va senza il Client ID Jamendo
   * negli URL: in memoria resta l'albero come arriva, con gli URL di
   * riproduzione.
   */
  fun storeBrowseTree(json: String): BrowseTree {
    val parsed = BrowseTree.parse(json)
    val file = File(context.filesDir, TREE_FILE)
    val partial = File(context.filesDir, "$TREE_FILE.tmp")
    partial.writeText(BrowseTree.withoutStreamCredentials(json))
    if (!partial.renameTo(file)) Log.w(TAG, "Albero di Android Auto non salvato")
    return parsed
  }

  fun applyBrowseTree(parsed: BrowseTree) {
    tree = parsed
    val s = session ?: return
    s.notifyChildrenChanged(BrowseTree.ROOT_ID, parsed.categories.size, null)
    parsed.folderIds().forEach { id ->
      s.notifyChildrenChanged(id, parsed.children(id)?.size ?: 0, null)
    }
  }

  private fun loadTree(): BrowseTree {
    val file = File(context.filesDir, TREE_FILE)
    if (!file.exists()) return BrowseTree.EMPTY
    return try {
      BrowseTree.parse(file.readText())
    } catch (e: Exception) {
      Log.w(TAG, "Albero di Android Auto illeggibile", e)
      BrowseTree.EMPTY
    }
  }

  // --- eventi -------------------------------------------------------------

  private fun emit(type: String, vararg payload: Pair<String, Any?>) {
    events?.invoke(mapOf("type" to type, *payload))
  }

  private fun emitProgress() {
    val p = player ?: return
    val item = p.currentMediaItem ?: return
    emit(
      "progressUpdated",
      "mediaId" to item.mediaId,
      "position" to p.currentPosition / 1000.0,
      "duration" to durationSec(p),
    )
  }

  private val progressTick =
    object : Runnable {
      override fun run() {
        emitProgress()
        handler.postDelayed(this, progressIntervalMs)
      }
    }

  private val sleepTick =
    object : Runnable {
      override fun run() {
        // Uno scatto in anticipo sull'orologio si ripianifica per il resto.
        if (sleepTimer.onFire()) {
          pause()
          emit("sleepTimerEnded")
        } else {
          sleepTimer.remainingMs()?.let { handler.postDelayed(this, it) }
        }
      }
    }

  private val listener =
    object : Player.Listener {
      override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) {
        // Notifica e controller chiamano ExoPlayer direttamente, anche quando
        // non suona gia' piu': onIsPlayingChanged non annuncerebbe la pausa.
        // Un play da fuori, dopo lo swipe dai recenti, vale come un ritorno:
        // il JS non puo' arrivare qui da solo, perche' `play()` lo ferma.
        if (playWhenReady) stoppedByUser = false else cancelRetry()
        playWhenReadyNow = playWhenReady
        emit("playWhenReadyChanged", "playWhenReady" to playWhenReady)
        val p = player ?: return
        if (!playWhenReady && reason == Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM) {
          if (sleepTimer.onEndOfMediaItemReached()) {
            p.pauseAtEndOfMediaItems = false
            emit("sleepTimerEnded")
          }
        }
        if (p.currentMediaItem.isRadio() && !playWhenReady && reason == Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST) {
          // Rilascia anche lo stream progressivo: il prossimo play si collega all'onda corrente.
          p.stop()
          p.seekToDefaultPosition()
          liveTitle = null
          emit("mediaMetadataChanged")
        }
      }

      override fun onIsPlayingChanged(isPlaying: Boolean) {
        playingNow = isPlaying
        emit("isPlayingChanged", "playing" to isPlaying)
        handler.removeCallbacks(progressTick)
        if (isPlaying) {
          if (sleepTimer.onPlaybackResumed()) emit("sleepTimerEnded")
          if (!sleepTimer.isTimedArmed) handler.removeCallbacks(sleepTick)
          handler.postDelayed(progressTick, progressIntervalMs)
        } else {
          // Un ultimo colpo alla pausa: e' la posizione da cui riprendere.
          emitProgress()
        }
      }

      override fun onPlaybackStateChanged(playbackState: Int) {
        stateNow = stateName(playbackState)
        if (playbackState == Player.STATE_ENDED && sleepTimer.onEndOfMediaItemReached()) {
          player?.pauseAtEndOfMediaItems = false
          emit("sleepTimerEnded")
        }
        emit("playbackStateChanged", "state" to stateNow)
      }

      override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
        cancelRetry()
        liveTitle = null
        val radio = mediaItem.isRadio()
        if (radio != radioMode) {
          radioMode = radio
          player?.repeatMode = if (radio) Player.REPEAT_MODE_OFF else prefs.repeatMode
          player?.shuffleModeEnabled = !radio && prefs.shuffle
        }
        if (radio && sleepTimer.isEndOfTrackArmed) {
          sleepTimer.cancel()
          player?.pauseAtEndOfMediaItems = false
          emit("sleepTimerEnded")
        }
        emit("mediaItemTransition", "item" to mediaItem?.let(ItemCodec::toJs))
      }

      override fun onMediaMetadataChanged(mediaMetadata: MediaMetadata) {
        emit("mediaMetadataChanged")
      }

      override fun onMetadata(metadata: Metadata) {
        if (player?.currentMediaItem.isRadio()) {
          for (i in 0 until metadata.length()) {
            val title = when (val entry = metadata[i]) {
              is IcyInfo -> entry.title
              is TextInformationFrame -> if (entry.id == "TIT2") entry.values.firstOrNull() else null
              else -> null
            } ?: continue
            if (title != liveTitle) {
              liveTitle = title
              emit("mediaMetadataChanged")
            }
          }
        }
      }

      override fun onTimelineChanged(timeline: Timeline, reason: Int) {
        if (reason == Player.TIMELINE_CHANGE_REASON_PLAYLIST_CHANGED) emit("queueChanged")
      }

      override fun onShuffleModeEnabledChanged(shuffleModeEnabled: Boolean) {
        emit("queueChanged")
      }

      override fun onPlayerError(error: PlaybackException) {
        val status = (error.cause as? HttpDataSource.InvalidResponseCodeException)?.responseCode
        val p = player
        emit(
          "playbackError",
          "code" to ErrorCategory.of(error.errorCode, status),
          "message" to
            ErrorCategory.describe(
              error.message,
              error.errorCodeName,
              status,
              positionSec = p?.currentPosition?.let { it / 1000.0 } ?: 0.0,
              durationSec = p?.let(::durationSec) ?: 0.0,
            ),
        )
      }
    }

  private fun durationSec(p: Player): Double =
    p.duration.let { if (it == C.TIME_UNSET || it < 0) 0.0 else it / 1000.0 }

  private fun stateName(state: Int): String =
    when (state) {
      Player.STATE_BUFFERING -> "buffering"
      Player.STATE_READY -> "ready"
      Player.STATE_ENDED -> "ended"
      // Anche dopo un errore: il contratto lo dice, ed e' cio' che fa Media3.
      else -> "idle"
    }
}
