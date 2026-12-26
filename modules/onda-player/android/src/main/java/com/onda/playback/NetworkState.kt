package com.onda.playback

/**
 * Regole pure per lo stato di rete esposto al JS (React Query `onlineManager`).
 * Separate da `ConnectivityManager` per provarle in JVM senza Android.
 *
 * Un captive portal viene trattato come offline finche' il sistema non lo
 * risolve: evita di sparare richieste di catalogo che tornerebbero HTML.
 * Non pretendiamo invece `NET_CAPABILITY_VALIDATED`, che su reti locali o
 * emulatori senza probe Google puo' restare falso anche con rete utilizzabile.
 */
internal fun isUsableInternet(hasInternet: Boolean, isCaptivePortal: Boolean): Boolean =
  hasInternet && !isCaptivePortal

/**
 * Tiene l'ultimo stato noto e notifica solo le transizioni vere, cosi' un
 * cambio di capacita' sulla stessa rete non genera eventi ripetuti sul bridge.
 */
internal class NetworkStateTracker(initialOnline: Boolean = true) {
  @Volatile
  var online: Boolean = initialOnline
    private set

  @Synchronized
  fun update(nextOnline: Boolean): Boolean {
    if (online == nextOnline) return false
    online = nextOnline
    return true
  }
}
