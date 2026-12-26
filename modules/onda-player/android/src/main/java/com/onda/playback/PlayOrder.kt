package com.onda.playback

import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.common.Timeline

/**
 * Ricostruisce l'ordine reale di ascolto della coda dalla `Timeline` di
 * Media3. Senza shuffle e' `0 until count`; con lo shuffle acceso segue
 * `getFirstWindowIndex(true)` e `getNextWindowIndex(..., REPEAT_MODE_OFF, true)`,
 * cioe' la stessa permutazione che ExoPlayer usa per i salti.
 *
 * La parte [resolve] e' separata da `Timeline` per poterla provare in JVM
 * senza costruire un `ExoPlayer`.
 */
internal object PlayOrder {
  fun resolve(count: Int, first: () -> Int, next: (Int) -> Int): List<Int> {
    if (count <= 0) return emptyList()
    val out = ArrayList<Int>(count)
    val seen = BooleanArray(count)
    var index = first()
    while (index != C.INDEX_UNSET && index in 0 until count && !seen[index]) {
      seen[index] = true
      out.add(index)
      index = next(index)
    }
    // Difensivo: se una timeline incompleta lasciasse fuori qualche elemento,
    // lo accodiamo in ordine canonico per non nascondere mai brani della coda.
    if (out.size < count) {
      for (i in 0 until count) {
        if (!seen[i]) out.add(i)
      }
    }
    return out
  }

  fun fromTimeline(timeline: Timeline, shuffle: Boolean): List<Int> {
    val count = timeline.windowCount
    if (count <= 0) return emptyList()
    if (!shuffle) return (0 until count).toList()
    return resolve(
      count = count,
      first = { timeline.getFirstWindowIndex(/* shuffleModeEnabled= */ true) },
      next = { i ->
        timeline.getNextWindowIndex(
          i,
          Player.REPEAT_MODE_OFF,
          /* shuffleModeEnabled= */ true,
        )
      },
    )
  }
}
