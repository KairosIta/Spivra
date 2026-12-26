package com.onda.playback

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities

/**
 * Osserva la rete attiva di Android con [ConnectivityManager.registerDefaultNetworkCallback]
 * e segnala al JS solo i cambi di stato (`online` true/false).
 *
 * Se il servizio di sistema non risponde o nega l'accesso, ripiega su `true`
 * per non bloccare mai l'app offline a causa di un'eccezione locale.
 */
internal class NetworkMonitor(
  context: Context,
  private val onChanged: (Boolean) -> Unit,
) {
  private val manager =
    context.applicationContext.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
  private val tracker = NetworkStateTracker(initialOnline = readOnline())
  private var registered = false

  val isOnline: Boolean
    get() = tracker.online

  private val callback =
    object : ConnectivityManager.NetworkCallback() {
      override fun onAvailable(network: Network) {
        val caps =
          try {
            manager?.getNetworkCapabilities(network)
          } catch (_: RuntimeException) {
            null
          }
        if (caps != null) apply(isUsable(caps)) else refresh()
      }

      override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
        apply(isUsable(capabilities))
      }

      override fun onLost(network: Network) {
        // Se la rete persa coincide ancora con `activeNetwork` (o non c'e' piu'
        // una rete di default) andiamo subito offline; se invece Android ha gia'
        // promosso un'altra rete (es. Wi-Fi <-> 5G), rileggiamo la nuova.
        val cm = manager
        if (cm == null) {
          apply(true)
          return
        }
        val active =
          try {
            cm.activeNetwork
          } catch (_: RuntimeException) {
            null
          }
        if (active == null || active == network) apply(false) else refresh()
      }

      override fun onUnavailable() {
        apply(false)
      }
    }

  @Synchronized
  fun start() {
    val cm = manager ?: return
    if (registered) return
    try {
      cm.registerDefaultNetworkCallback(callback)
      registered = true
      refresh()
    } catch (_: RuntimeException) {
      apply(true)
    }
  }

  @Synchronized
  fun stop() {
    val cm = manager ?: return
    if (!registered) return
    registered = false
    try {
      cm.unregisterNetworkCallback(callback)
    } catch (_: RuntimeException) {
      // Gia' scollegato dal sistema.
    }
  }

  private fun refresh() {
    apply(readOnline())
  }

  private fun apply(nextOnline: Boolean) {
    if (tracker.update(nextOnline)) onChanged(nextOnline)
  }

  private fun isUsable(caps: NetworkCapabilities): Boolean =
    isUsableInternet(
      hasInternet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET),
      isCaptivePortal = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL),
    )

  private fun readOnline(): Boolean {
    val cm = manager ?: return true
    return try {
      val active = cm.activeNetwork ?: return false
      val caps = cm.getNetworkCapabilities(active) ?: return false
      isUsable(caps)
    } catch (_: RuntimeException) {
      true
    }
  }
}
