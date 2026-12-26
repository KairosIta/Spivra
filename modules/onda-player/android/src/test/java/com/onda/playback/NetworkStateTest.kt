package com.onda.playback

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class NetworkStateTest {
  @Test
  fun usableInternetRequiresInternetWithoutCaptivePortal() {
    assertTrue(isUsableInternet(hasInternet = true, isCaptivePortal = false))
    assertFalse(isUsableInternet(hasInternet = false, isCaptivePortal = false))
    assertFalse(isUsableInternet(hasInternet = true, isCaptivePortal = true))
    assertFalse(isUsableInternet(hasInternet = false, isCaptivePortal = true))
  }

  @Test
  fun trackerNotifiesOnlyWhenStateActuallyChanges() {
    val tracker = NetworkStateTracker(initialOnline = true)
    assertTrue(tracker.online)
    assertFalse(tracker.update(true))

    assertTrue(tracker.update(false))
    assertFalse(tracker.online)
    assertFalse(tracker.update(false))

    assertTrue(tracker.update(true))
    assertTrue(tracker.online)
    assertEquals(true, tracker.online)
  }
}
