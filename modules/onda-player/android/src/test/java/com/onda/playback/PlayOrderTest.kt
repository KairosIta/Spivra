package com.onda.playback

import androidx.media3.common.C
import org.junit.Assert.assertEquals
import org.junit.Test

class PlayOrderTest {
  @Test
  fun `segue la catena di indici della timeline con shuffle`() {
    val chain = mapOf(2 to 0, 0 to 3, 3 to 1, 1 to C.INDEX_UNSET)
    val order = PlayOrder.resolve(count = 4, first = { 2 }, next = { chain[it] ?: C.INDEX_UNSET })
    assertEquals(listOf(2, 0, 3, 1), order)
  }

  @Test
  fun `coda vuota restituisce lista vuota`() {
    assertEquals(emptyList<Int>(), PlayOrder.resolve(count = 0, first = { 0 }, next = { C.INDEX_UNSET }))
  }

  @Test
  fun `protegge da cicli e completa indici mancanti senza duplicati`() {
    // Ciclo 1 -> 2 -> 1 su una coda di 4 elementi: accoda 0 e 3 senza loop infinito.
    val order = PlayOrder.resolve(count = 4, first = { 1 }, next = { if (it == 1) 2 else 1 })
    assertEquals(listOf(1, 2, 0, 3), order)
  }
}
