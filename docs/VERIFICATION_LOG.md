# Registro dei collaudi di Spivra (già Onda)

Qui sta l'evidenza: cosa è stato verificato, quando, su quale dispositivo o
build e con quale prova. La [roadmap](../TODO.md) tiene solo le voci aperte;
quando una si chiude passa qui con la sua prova, così niente di ciò che è
stato verificato si perde e si sa che cosa non deve regredire.

Le voci sono riportate come erano nella roadmap al momento della chiusura:
date, misure, conteggi di test e nomi di file si riferiscono a quel momento.
Anche eventuali limiti e passi successivi citati nelle prove storiche
descrivono quella build: per lo stato corrente vale la roadmap. Le prove
RNTP anteriori alla sostituzione dell'11 ottobre 2026 non certificano Media3.

---

## Baseline verificata

### 26 dicembre 2026 — Ordine shuffle reale e timer «Fine brano» sul Motorola Edge 50 Neo

Sul Motorola Edge 50 Neo (Android 16) sono stati verificati l’ordine reale
dello shuffle letto dalla `Timeline` di Media3 (`PlayOrder.kt`, `getPlayOrder()`)
e il timer di spegnimento nativo **Fine brano** (`sleepAtEndOfTrack()` su
`setPauseAtEndOfMediaItems(true)`).

Con lo shuffle spento la riga **Prossimo** del player indicava
`Phonk Music · Soundore`. Attivando lo shuffle, **Prossimo** si è aggiornata
subito a `Phonk Song · SyncLab Music`. Aprendo **In coda**, l’intestazione
mostrava `35 brani dopo questo · ordine casuale` con il pulsante
**Svuota i successivi**, senza avviso di ordine ignoto, con le righe precedenti
attenuate e la maniglia di riordino lineare nascosta. Premendo **Traccia
successiva** nel player è passato esattamente a `Phonk Song` di `SyncLab Music`
e **Prossimo** si è aggiornata a `Music Phonk · Waveloom`.

Nel foglio **Timer di spegnimento** la scelta **Fine brano** ha acceso l’icona
della luna e mostrato la nota `Pausa a fine brano`. Avviando `Phonk Song`
(1:47) e portando lo slider negli ultimi secondi, al raggiungimento di
`1:47 / 1:47` Media3 ha messo in pausa automaticamente senza passare al brano
successivo (`Phonk Music · VibeDepot`), e l’evento `sleepTimerEnded` ha spento
la luna e rimosso `Pausa a fine brano` (comportamento one-shot confermato).
Il logcat non ha riportato errori applicativi o eccezioni.

Nella stessa sessione (sulla build personale della PR #108) sono stati anche
verificati su dispositivo reale il permesso `ACCESS_NETWORK_STATE`, il
pull-to-refresh su Scopri, Radio in diretta e Genere Lo-Fi, e le thumbnail
leggere in mini-player e Coda a fronte dell’artwork ad alta risoluzione nel
player; resta da provare a rete spenta/modalità aereo la transizione
offline → online (il dispositivo era usato in tethering).

La build personale ha superato 313 test Node, 38 test JVM Kotlin, TypeScript,
ESLint, Prettier e Android Lint (SHA-256
`4611243b427d5801045ffd267314b2203b94802935ef639dc8efd50812fe04a2`).

### 22 novembre 2026 — Grafiche ufficiali della radio sul Galaxy A13

Sul Samsung Galaxy A13 sono visibili le grafiche delle dieci emittenti in
evidenza. Alla scala del testo di sistema del 100% la griglia mostra due
colonne. Al 160% passa a una colonna e torna a due ripristinando la scala
iniziale. Il cuore di Radio Ibiza ha un bersaglio da 48 × 48 dp. Salvarla
la sposta nelle preferite senza avviare la diretta e toglierla la riporta
in evidenza. La ricerca per `jazz` mostra le stazioni del catalogo in righe
a tutta larghezza.

La sessione Android ha riprodotto m2o. Il banner del player e la miniatura
del mini-player mostrano il marchio di m2o. Il comando di pausa funziona e
**Riprendi la mia coda** indica ancora il brano precedente a 0:57. La build
ha superato 301 test JavaScript, TypeScript, ESLint, Prettier, i controlli
del player Android (32 test Kotlin) e Android Lint. L’APK installato sul
Samsung e il file personale hanno lo stesso SHA-256
(`84cf8c14c411333bfdde972f419ad633464ed5a0cf4770107df10a5cfbf409b5`).

### 22 novembre 2026 — Radio in diretta sul Galaxy A13

Sul Galaxy A13 la sessione Android è entrata in riproduzione per tutte le
dieci dirette di Scopri. Oltre a m2o, Radio Ibiza di Napoli, Radio Italia,
Virgin Radio e RTL 102.5, sono state provate RDS, Radio Deejay, Radio 105,
Rai Radio 1 e Radio Capital. Il cuore di Radio Ibiza è rimasto selezionato
dopo l’aggiornamento. La ricerca per `jazz` ha mostrato altre emittenti italiane.
Nel player della diretta i controlli Android hanno messo in pausa e riavviato
RTL 102.5. A schermo spento la sessione è rimasta in riproduzione. Sul Samsung
senza SIM, disattivando il Wi-Fi è comparso un errore dopo circa 12 secondi.
Al ritorno della rete la diretta è ripartita da sola dopo circa 24 secondi.
**Riprendi la mia coda** ha riportato allo stesso brano a 0:57 su 3:06.
La build personale ha superato 298 test JavaScript e 32 test Kotlin. L’APK
installato e il file locale hanno lo stesso SHA-256
(`f4532b0c685a54e4f5048ca8bd3018191f1b52c68e4de16c5732a3dba5a4438d`).

### 22 novembre 2026 — Playlist da questo brano sul Galaxy A13

Il nuovo nome compare nelle opzioni di un risultato, nel menu del player,
nel titolo del pannello dei suggerimenti e nella spiegazione del filtro durata.
Sul Samsung il pulsante del menu espone l’etichetta accessibile completa.
Con `deep house da 4 a 7 minuti` il pannello mostrava l’intervallo scelto,
cinque suggerimenti e **Accoda 5 brani**. L’APK installato corrisponde alla
build personale (SHA-256 `f12986cefc2f6a6737e3dace9b3e96131258acdf530ba732f3770c0013ec8ce1`).

### 22 novembre 2026 — Ordine dei caricamenti live e remix

Nei test di Cerca, fra due copie dello stesso live o remix, quella da 4:32
precede l’estratto da 0:24. Con `anteprima` la copia breve passa avanti.
Una prova su due pagine verifica anche la posizione di un remix diverso e
di un caricamento con durata sconosciuta.

La build ha superato 290 test Node, 31 test JVM, TypeScript, ESLint, Prettier
e Android Lint. Sul Galaxy A13 entrambe le ricerche `jazz live` e `remix preview`
hanno mostrato risultati. Sul Motorola Edge 50 Neo è stato verificato l’avvio.
Su entrambi i telefoni l’APK installato ha lo stesso SHA-256 della build
personale (`bb2bb274f85afef0518b56e54793f685e9b3f5062a96b21868952835ae93b150`).

### 22 novembre 2026 — Cerca e Radio, confronto visivo sul Galaxy A13

Con la stessa ricerca su Android 14, la **×** del filtro ha tolto la durata
da `deep house da 4 a 7 minuti` lasciando `deep house` nel campo. È stato
possibile passare a 5–8 minuti compilando i due limiti a tastiera aperta.
Durante la modifica la scelta rapida precedente ha perso la spunta.
Con i caratteri di Android al 150% le quattro scelte rapide sono passate
a una colonna e i due campi con il pulsante **Applica intervallo** erano
raggiungibili. Scorrendo la radio ingrandita si raggiungevano tutti e cinque
i suggerimenti con il comando di coda sempre visibile. Dopo la prova è
stata ripristinata la dimensione iniziale.

Nel confronto prima e dopo si è aperta la radio dello stesso risultato
Audius di `deep house da 4 a 7 minuti`. La build finale ha mostrato gli
stessi cinque brani, con copertine e durate da 4:27 a 5:21. A dimensione
standard i quattro pulsanti del filtro avevano la stessa altezza e tutte
le etichette occupavano una riga. L'APK sul Samsung corrisponde alla build
personale locale (SHA-256 `c7dcb1b660196d54643e0c81626b6f05927eec1ed85afea973a2b8952ac4b930`).

Sul Samsung, la radio del primo risultato da 5–8 minuti ha mostrato le
copertine, i titoli su due righe e cinque durate comprese fra 5:15 e 5:50.
Dopo un'aggiunta singola, **Accoda 5 brani** è diventato **Accoda 4 brani**.
Dopo il tocco su quel pulsante, **Tutti in coda** risultava disabilitato e
le cinque spunte erano presenti anche riaprendo la radio. Nella coda del
player sono stati verificati artista, durata e ordine dei cinque brani.
Le sole aggiunte del collaudo sono state rimosse.

La build personale ha superato 287 test Node, 31 test JVM, TypeScript,
ESLint, Prettier e Android Lint. Le nuove prove automatiche coprono il
doppio tocco, una sorgente disattivata, il nuovo tentativo dopo un
inserimento mancato e la coda ripristinata con la sua posizione di ascolto.

### 22 novembre 2026 — filtro visibile in Cerca sul Samsung Galaxy A13

Sul Galaxy A13 con Android 14, Cerca presenta il filtro **Durata dei brani**
e i due esempi prima di digitare. Toccando `deep house da 4 a 7 minuti` sono
comparsi brani da 4:15 e 4:44. Un minimo di 8 con un massimo di 7 ha
disabilitato **Applica intervallo**. Chiudendo il pannello è rimasta attiva
la scelta precedente.

Nel primo collaudo la tastiera Samsung copriva il campo **Massimo**. Con il
pannello nella finestra principale di Android è stato possibile toccare e
compilare entrambi i campi e applicare 5–8 minuti a tastiera aperta. Nei
risultati era visibile un brano da 5:51. La sua radio ha restituito cinque
suggerimenti da 5:15, 5:24, 5:20, 5:36 e 5:50.

Il tocco sulla ricerca recente `deep house, da 5 a 8 minuti` ha ripristinato
l'intervallo. L'esempio `jazz live` ha poi riaperto la ricerca a durata
libera. Cercando `deep house da 57 a 57 minuti` nei cataloghi reali, la
sezione **Artisti e album** si apriva anche con zero brani nelle pagine
caricate. La ricerca è comparsa nelle recenti e il tocco ha ripristinato
anche quell'intervallo esatto.

Una prova del menu con risposte simulate del player ha verificato il recupero
dopo un errore, l'avviso per la sorgente disattivata e una sola aggiunta in
coda con un doppio tocco. La build personale ha superato 284 test Node, 31
test JVM, TypeScript, ESLint, Prettier e Android Lint. L'APK installato sul
Samsung ha lo stesso SHA-256 della build locale.

### 22 novembre 2026 — ricerca per durata e radio

Sul Motorola Edge 50 Neo, dalla ricerca `deep house da 4 a 7 minuti`, la
radio ha restituito cinque brani Audius da 4:27 a 5:21. Per il primo
risultato Jamendo i simili diretti e il catalogo dell'artista davano
zero corrispondenze. La ricerca aggiuntiva per tag del brano ha restituito
cinque suggerimenti da 4:04 a 5:00 sullo stesso risultato. La build
personale ha superato 282 test Node e 31 test JVM del player, TypeScript,
ESLint, Prettier e Android Lint.

### 17 novembre 2026 — rifiniture Spivra e collaudi Android

Aggiornati i messaggi Gradle e l'icona della notifica Media3, che usa la S
monocromatica del marchio. I brani Audius salvati con `app_name=Onda`
usano `app_name=Spivra` quando passano al player o all'albero di Android
Auto. Due test verificano il cambio sugli stream ufficiali e la conservazione
degli altri parametri, degli URL esterni e dei dati salvati.

Passati 267 test Node, TypeScript, ESLint e Prettier. La build Android
dimostrativa, compilata offline su Linux con JDK 17 e SDK 36, ha superato
31 test JVM del player e Android Lint. Le catture di Scopri, Player e Coda
sono state acquisite su Motorola Edge 50 Neo, Android 16, con un catalogo e
audio dimostrativi in un package di prova separato. Il link della notifica
ha aperto il player. Con caratteri al 200%, dopo aver portato l'indicatore
in vista, le azioni di accessibilità hanno fatto avanzare il carosello da
«Brano 1 di 8» a «Brano 2 di 8» e tornare alla prima scheda.

Il pulsante play/pausa dell'accessorio Bluetooth ha portato la sessione
Media3 da `PLAYING` a `PAUSED` sullo stesso brano dimostrativo. Un server
locale ha risposto HTTP 416 a una richiesta `Range` dopo un seek. Media3
ha saltato il brano in errore e ha avviato quello successivo nella coda.

Android Auto ha mostrato Spivra nel Desktop Head Unit 2.0 su Linux via USB
in modalità accessorio. Si sono aperti Preferiti e la playlist «Rotte
notturne». Il tocco su «Senza Confini» ha avviato la traccia dimostrativa e
i comandi play e pausa dal display hanno aggiornato la riproduzione.

In Doze forzato, con l'accessorio Bluetooth collegato, la riproduzione è
andata in pausa entro pochi secondi in due tentativi, prima della scadenza
del timer da 15 minuti. La causa della pausa resta da verificare. In una
variante diagnostica con uscita sull'altoparlante, il timer è scattato a
120 secondi esatti e Media3 è passato a `PAUSED` mentre Android riportava
ancora `IDLE`.

Il workflow `Verify personal build` sul commit pubblico `0e393e1` ha
prodotto e verificato `Spivra-personal.apk` sia su Ubuntu sia su Windows.
Gli APK sono rimasti sui runner. [Run 44171156087](https://github.com/KairosIta/Spivra/actions/runs/44171156087).

Un mix pubblico Audius da 5.391 secondi ha risposto HTTP 206 a due
richieste da 1 KiB, all'inizio e al 77% dei byte dichiarati. È una prova
HTTP su un campione fresco. Il seek del mix del 13 ottobre rimane aperto.

### 16 novembre 2026 — repository GitHub rinominato Spivra

Il repository GitHub è stato rinominato in `KairosIta/Spivra`, mantenendo
l'ID `1343096026`, il ramo predefinito `main` e la visibilità pubblica.
Aggiornati descrizione GitHub, remote `origin`, URL del progetto e dei
documenti nell'app, comandi di clonazione e riferimenti nella documentazione.
Il vecchio indirizzo web reindirizza al nuovo; `git ls-remote origin HEAD`
conferma l'accesso al repository rinominato.

Passati 265 test Node, `npm run typecheck`, `npm run lint`,
`npm run format:check` e `git diff --check`. Il package Android, gli ID di
archiviazione, i collegamenti delle notifiche e la firma personale conservano
la loro identità storica. Questa verifica dei riferimenti non produce un
nuovo APK: quello collaudato sotto resta la build personale installata.

### 16 novembre 2026 — Spivra by Andrea Spina, aggiornamento personale

Applicati il nome Spivra, il segno originale S a onda sonora, icone Android
adattiva e monocromatica, splash e firma nelle schermate Scopri, benvenuto e
Informazioni. Righteous è incorporato per marchio e titoli di navigazione;
Manrope resta sui brani e sui comandi. I master SVG, compresa la composizione
monocromatica per la stampa, sono in `assets/brand/`.

Eseguiti `npm ci`, `npm run doctor`, `npm run prebuild -- --no-install`,
`npm run notices` e `npm run install:personal` su Linux, Node 24.21.0, JDK 17,
Platform 36 e Build-Tools 36.0.0. Passati 265 test Node, TypeScript, ESLint,
Prettier, 31 test JVM del player e Android Lint. Gli avvisi incorporano ora
anche Righteous/OFL-1.1; nessuna versione di dipendenza npm è cambiata.
Il TTF Righteous nell'APK coincide byte per byte con il file sorgente.

La prima compilazione è stata interrotta da SIGTERM dopo i controlli;
la pipeline completa, rilanciata in una sessione con PTY, è terminata con
successo e ha installato l'aggiornamento sul Motorola Edge 50 Neo, Android 16.

Prove sul dispositivo:

- nome Android «Spivra», marchio e firma leggibili in Scopri e Informazioni;
- 4 preferiti e 96 ascolti recenti conservati; nessuna playlist, come prima;
- stesso brano e posizione visibile nel mini-player, ancora in pausa;
- swipe dalla prima alla seconda card, indicatore «Brano 2 di 20», poi
  ritorno alla prima; nessuna freccia e nessun cambio di riproduzione;
- il collegamento storico `onda://notification.click` apre ancora il player;
- package `com.onda.player` e certificato personale locale conservati;
- hash dell'APK installato uguale a quello dell'artefatto compilato.

Artefatto locale `dist/personal/Spivra-personal.apk`, versione
`0.2.0+f942b04.dirty`, SHA-256
`29dc141e2d05ce671311b1ad33bb5388ec07c8d0dce2612a073837853cb839b2`.
Firma debug personale; APK non destinato alla ridistribuzione. I test di
regressione verificano inoltre l'importazione del formato storico
`onda.library`, con preferiti, cronologia e playlist.

### 14 novembre 2026 — paginazione Audius oltre le pagine non riproducibili

Verifica automatica su Linux con Node.js 24.21.0, usando risposte HTTP
sintetiche e gli adapter reali. Le tre regressioni per ricerca, trending
per genere e brani artista fallivano prima della correzione: una pagina di
20 brani non riproducibili restituiva una lista vuota e impediva di arrivare
ai brani validi all'offset 20.

Ora `SourceTrackPage.hasMore` conserva la continuazione della risposta
originale, prima dei filtri. La federazione attraversa le pagine interamente
filtrate e restituisce i brani validi con il cursore aggiornato. I nove test
in `scripts/audius-pagination.test.ts` verificano anche pagine filtrate
consecutive dopo risultati validi, fine reale del catalogo, ripresa dopo
errore, annullamento, Jamendo non raggiungibile e limiti di pagina non validi.

Passati `npm ci`, `npm run doctor`, tutti i 261 test Node, `npm run typecheck`,
`npm run lint` e `npm run format:check`. Questa prova riguarda il catalogo
e la paginazione in Node; non comprende una nuova build o un collaudo Android.

### 14 novembre 2026 — pausa e ripresa durante il buffering su Samsung Android 14

La build personale `0.2.0+cd655ca` è stata compilata su Linux con Node.js
24.21.0 e JDK 17 e installata con `npm run install:personal` su Samsung
Galaxy A13 (SM-A137F), Android 14 / API 34. Onda non era presente sul telefono.
Il comando è stato eseguito senza `ANDROID_HOME` e `ANDROID_SDK_ROOT`.
Sono passati 252 test Node, 31 test JVM, TypeScript, ESLint, Prettier e
Android Lint; firma personale e bundle standalone sono stati verificati.
Lo SHA-256 dell'APK letto dal dispositivo coincideva con quello del manifest:
`ed654b4d381f308bf5556b32c8a0e13756fef639f3467b6bb2edfba1580274f0`.

Il difetto nasceva dalla confusione fra lo stato di caricamento e la richiesta
di riproduzione: Media3 può restare in `BUFFERING` anche dopo una pausa.
Ora `playWhenReady` arriva dal modulo nativo agli hook, compresi i cambi
richiesti da un controller Android. Il test di regressione in
`scripts/player-commands.test.ts` falliva prima della correzione perché
otteneva ancora `buffering` dopo la pausa; ora verifica il ritorno del tasto
Riprendi e la sequenza di comandi `pause`, `play`. Altri due test verificano
il segnale indipendente dall'audio e l'evento in background.

Il collaudo ha usato una playlist temporanea con un brano Audius pubblico,
senza credenziali. Un proxy locale attraverso ADB ha limitato il solo tunnel
HTTPS dello stream a 2 KiB/s (circa 16 kbit/s), senza decifrare il traffico.
Gerarchie UI, schermate e stato della media session hanno confermato:

1. Nel mini-player, dal caricamento la pausa mostra subito Riprendi,
   con posizione ancora a zero. Il secondo tocco riprende lo stesso brano
   anche mentre la rete resta lenta.
2. Nel player completo funziona la stessa sequenza: pausa, Riprendi,
   nuovo caricamento e avanzamento senza selezionare nuovamente il brano.
3. Un comando Android `media_session dispatch pause`, inviato con Onda in
   background durante `BUFFERING`, lascia al ritorno il player in pausa e
   il pulsante Riprendi visibile.
4. Tolto il limite di rete, la posizione resta ferma a 5.311 ms finché
   non si preme Riprendi. Dopo il tocco la sessione passa a `PLAYING`,
   velocità 1, e la posizione avanza oltre 46 secondi.

Nel processo della prova non sono comparsi crash, errori dei comandi nativi
o errori di riproduzione. Al termine sono stati ripristinati proxy e volume
originali, rimossi il collegamento ADB del proxy, la playlist e i file
temporanei sul telefono; la build personale è rimasta installata in pausa.

### 13 novembre 2026 — build personale con rilevamento automatico dell'SDK Android

Su Linux, con l'SDK nella directory standard `$HOME/Android/Sdk`, `doctor`
trovava la piattaforma 36 e i Build-Tools 36.0.0. Prima della correzione
Gradle si fermava con `SDK location not found` durante i test del player.
Sul commit `f0a2423`, con Node.js 24.21.0 e JDK 17, la build personale è
riuscita eseguendo questo comando:

```sh
env -u ANDROID_HOME -u ANDROID_SDK_ROOT npm run build:personal
```

Il prebuild pulito ha rigenerato il progetto Android. Gradle ha ricevuto il
percorso selezionato da `doctor` e ha completato i 31 test JVM del player,
Android Lint e l'assemblaggio. Il file `android/local.properties` era assente
anche al termine della prova. Sono passati tutti i 249 test Node, TypeScript,
ESLint e Prettier. Il [test di regressione](../scripts/build-environment.test.ts)
verifica il percorso ricevuto dal wrapper Gradle sia con una directory standard
contenente spazi sia con il solo `ANDROID_SDK_ROOT` impostato.

La build ha verificato la firma personale e la presenza del bundle JavaScript
nell'APK `0.2.0+f0a2423`. Lo SHA-256 ricalcolato sul file coincideva con
quello del manifest:
`288a8d7c8ceaf8aec7026cdf4a22ff596a937a90be210808db4301552838ae78`.

### 13 novembre 2026 — ripristino di 1.001 playlist su Android 16

Su Motorola Edge 50 Neo (API 36), la build personale `0.2.0+bcf5fc9`
ha ripristinato tutte le 1.001 playlist su una libreria vuota. L'APK
installato aveva lo stesso SHA-256 del manifest di build:
`4064d43784eff7bbc2d911f42be66bd6d5a8d186ba5d0e1c20070dd6b0b7f7d7`.

1. In un utente Android temporaneo, da **Libreria › Importa una libreria**,
   abbiamo importato due backup v1 sintetici da 501 e 500 playlist. Con
   **Salva la libreria** abbiamo scritto il file unito sul telefono e
   confrontato il suo contenuto con i dati attesi dai due file iniziali.
2. Dopo aver cancellato i soli dati di Onda nell'utente di prova, la Libreria
   mostrava «Nessuna playlist». L'anteprima del file unito indicava
   «1001 nuove playlist» e la conferma ha completato il ripristino.
3. Dopo l'arresto forzato e la riapertura dell'app, abbiamo salvato una
   seconda copia. I due JSON coincidevano in ogni campo tranne `exportedAt`.
   Il confronto ha verificato ordine delle playlist e dei brani, metadati
   dei 6 brani, 4 preferiti e 4 voci di cronologia.

Al termine abbiamo rimosso l'utente di prova. La regressione automatica
è coperta da [library-backup.test.ts](../scripts/library-backup.test.ts).

### Verificato il 28 ottobre 2026: il controllo degli avvisi fallisce subito se un artefatto non si scarica, senza device

- [x] Il 28 ottobre `npm run notices:check` in CI e' rimasto bloccato tre
      volte nel passo «Classpath di release da Gradle»: 35 minuti su Ubuntu
      per la PR degli script Windows, due volte, e 40 minuti su Windows per
      il run di `main` a 73109e8, fino al timeout del job. Nello stesso
      momento altri run passavano in 6 minuti: un problema di rete verso un
      repository Maven, non del codice. L'init script risolveva gli artefatti
      in modalita' `lenient`: un artefatto che non si scarica spariva in
      silenzio mentre Gradle esauriva i tentativi su ognuno, e alla fine il
      controllo si lamentava di un override «inutile» per `com.facebook.react`,
      un messaggio che non diceva la causa. Ora la risoluzione non e'
      lenient: il primo artefatto che non si scarica ferma il task con
      l'errore di Gradle, che `notices.ts` stampa per intero.
- [x] Con la rete normale il controllo passa come prima: 258 componenti
      (175 android, 3 font, 80 npm), senza l'ambiguita' di varianti che
      aveva motivato `lenient`, perche' i progetti sono gia' esclusi dal
      filtro sui componenti. Con un proxy morto e una cache Gradle vuota il
      controllo fallisce in 14 secondi con «BUILD FAILED» e «What went wrong»
      a schermo, invece di mezz'ora e un messaggio fuorviante.
- [x] Il job Media3 e la build personale in CI scaricavano a ogni run piu'
      di un gigabyte di dipendenze Gradle, ed e' li' che la rete cedeva.
      `actions/cache`, fissata allo SHA come le altre azioni, conserva
      `~/.gradle/caches` e `~/.gradle/wrapper` con chiave dal lockfile e dai
      file Gradle del progetto: meno download, meno occasioni di timeout. La
      prova e' la CI della PR stessa, prima a cache vuota e poi con la cache
      ripristinata.

### Verificato il 28 ottobre 2026: azioni di GitHub fissate allo SHA, senza device

- [x] I due workflow usavano le azioni per tag di major
      (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/setup-java@v6`,
      `android-actions/setup-android@v4`): un tag si puo' spostare, e il
      codice che gira sul runner cambierebbe senza una modifica nel
      repository. Ogni azione e' ora fissata allo SHA del commit a cui il tag
      puntava il 28 ottobre 2026, con la versione esatta accanto (v7.0.1,
      v7.1.0, v6.1.0, v4.0.4), risolti con l'API di GitHub. Dependabot, gia'
      configurato per `github-actions`, aggiorna SHA e commento insieme. E' il
      prerequisito dell'impostazione del repository «Require actions to be
      pinned to a full-length commit SHA».
- [x] Prettier pulito; la prova e' la CI della PR stessa, che gira con le
      azioni fissate.

### Verificato il 28 ottobre 2026: credenziale mascherata a due caratteri e tetti interni all'import, senza device

- [x] La schermata Sorgenti mostrava gli ultimi quattro caratteri della
      credenziale salvata: un Client ID Jamendo ne ha otto, quindi uno
      screenshot o uno sguardo ne scopriva meta'. `maskCredential` ne mostra
      due, abbastanza per riconoscere quale e' salvato; test aggiornato.
- [x] L'import aveva il tetto di 8 MB ma nessun tetto dentro il file: in 8 MB
      stanno centomila playlist vuote, e dopo l'import ogni cuoricino avrebbe
      riserializzato la libreria intera sul thread JS, la Libreria avrebbe
      elencato centomila righe e, siccome la fusione non toglie mai niente,
      l'unico rimedio sarebbe stato cancellare i dati dell'app. `parseExport`
      rifiuta ora, con il motivo, un file con piu' di 1000 playlist, piu' di
      20.000 brani o un campo (chiavi comprese) oltre 4096 caratteri
      (`IMPORT_LIMITS`, `importLimitExceeded`, scansione iterativa cosi' un
      file annidato apposta non sfonda lo stack). Un test nuovo copre i tre
      tetti, il caso al limite e una libreria assente.
- [x] `npm test` 245 verdi (1 nuovo), typecheck, ESLint e Prettier puliti.

### Verificato il 28 ottobre 2026: argomenti con spazi su Windows ed expo-doctor nel lockfile, senza device

- [x] Su Windows gli script lanciavano `npm.cmd`, `npx.cmd`, `gradlew.bat` e
      `apksigner.bat` con `shell: true` e gli argomenti in un array: Node li
      incolla con uno spazio e senza virgolette, quindi un percorso con uno
      spazio, come `C:\Users\Mario Rossi\Onda`, diventava due argomenti e
      cmd.exe cercava `C:\Users\Mario`. `build:personal` falliva su
      `gradlew.bat` o, con il repository altrove, su apksigner con un
      messaggio fuorviante, e Node 24 segnalava DEP0190. La CI su
      windows-latest non lo vedeva perche' il suo percorso non ha spazi. Ora
      `commandSpec` compone la riga di comando con ogni pezzo fra virgolette
      quando serve e la passa intera, senza argomenti; virgolette e a capo
      negli argomenti si rifiutano. Un test nuovo in
      `scripts/personal.test.ts` copre il percorso con spazi, `&`, `%` e i
      casi rifiutati. Su Linux e macOS niente cambia: nessuna shell.
- [x] `npx expo-doctor` in CI scaricava a ogni run l'ultima versione
      pubblicata, fuori dal lockfile. `expo-doctor` 1.21.5 e' nelle
      devDependencies, cosi' `npx` usa la copia del lockfile; il pattern
      `expo-*` di Dependabot lo copre, con le minor che seguono il passaggio
      di SDK.
- [x] `npm test` 244 verdi (1 nuovo), typecheck, ESLint e Prettier puliti;
      `check:audit` verde con la sola eccezione `zod`; `expo-doctor` 21/21
      dalla copia locale; `npm run doctor`, `npm run android:test:player` e
      `npm run notices:check` passano dal nuovo `commandSpec` su Linux. La
      prova su Windows e' il workflow `Verify personal build`, lanciato a
      mano sul branch: `build:personal` completo su windows-latest.

### Verificato il 28 ottobre 2026: node-forge corretta a monte, eccezione tolta, senza device

- [x] `node-forge` 1.4.1 del 27 ottobre 2026 corregge GHSA-86w9-cpqp-85rv
      (CVE-2026-85393, firma RSA PKCS#1 v1.5 con campi extra in
      DigestAlgorithm), accettata in `scripts/audit-policy.ts` dal 24
      ottobre perche' allora senza versione corretta. L'intervallo `^1.3.3`
      di `@expo/cli` e `@expo/code-signing-certificates` la accetta:
      `npm update node-forge` porta il lockfile alla 1.4.2 (la 1.4.1 aveva
      rotto `pem.decode` su input `Buffer`), tre righe cambiate, nessun
      override. L'eccezione esce dalla policy nello stesso commit: lasciata,
      il controllo l'avrebbe segnalata come inutile e sarebbe fallito.
      L'avviso GitHub non indica ancora la versione corretta, quindi
      Dependabot non l'aveva proposta.
- [x] `npm run check:audit` verde con la sola eccezione `zod`; `npm test` 243
      verdi, typecheck, ESLint e Prettier puliti; `npm run notices:check`
      conferma 258 componenti invariati: il pacchetto non entra nell'APK.

### Verificato il 28 ottobre 2026: binding legacy di Android Auto e richieste di coda vuote, senza device

Audit a tutto campo di `main` (`5220c4d`) con tre revisioni indipendenti
(modulo nativo, livello TypeScript, script di build). Qui le due correzioni
al modulo del player; gli altri rilievi restano nella roadmap.

- [x] Android Auto non riusciva a collegarsi al servizio. Dal 18 ottobre
      `onGetSession` consegnava la sessione solo ai controller riconosciuti,
      ma per il binding con l'azione `android.media.browse.MediaBrowserService`,
      quello di Android Auto, Automotive e dei comandi Bluetooth, Media3
      1.11.1 chiama `onGetSession` con un segnaposto (package
      `android.media.session.MediaController`, non fidato) e senza sessione
      non restituisce nessun binder: Onda sarebbe comparsa fra le app media
      senza aprirsi mai. Verificato con `javap` sul bytecode di
      `media3-session-1.11.1` (`MediaSessionService.onBind`,
      `ControllerInfo.createLegacyControllerInfo`); lo stesso bytecode
      conferma che i browser legacy passano comunque da `onConnect` con il
      controller vero (`MediaSessionServiceLegacyStub.onGetRoot`,
      `isTrustedForMediaControl`, `onConnectOnHandler`). Ora `onGetSession`
      consegna sempre la sessione e il confine resta in `onConnect`, che
      non cambia: chi non e' Onda, notifica, Auto, Automotive o fidato e'
      respinto come prima, e chi non sfoglia la libreria non manda code.
      Il segnaposto non si costruisce in un test JVM puro (passa da
      `TextUtils`, uno stub di android.jar), quindi la prova e' con il
      Desktop Head Unit, ancora aperta nella roadmap.
- [x] Una richiesta di coda senza brani riconosciuti svuotava la coda in
      ascolto: `onSetMediaItems` rispondeva con una lista vuota, che Media3
      applica al player (`setMediaItems([])`). Raggiungibile da Auto con
      una ricerca vocale, che arriva senza id ne' URL, o con un id rimasto
      indietro rispetto all'albero. La decisione e' ora in `QueueRequest`,
      pura: un brano scelto in macchina porta la sua cartella, gli elementi
      con URL restano e quelli senza si cercano, e senza nessun brano la
      richiesta fallisce lasciando la coda com'e'. Tre test JVM.
- [x] `npm test` 243 verdi, typecheck, ESLint e Prettier puliti;
      compilazione Kotlin e 31 test JVM (3 nuovi), 0 falliti;
      `npm run build:personal` completo con Android Lint.

### Verificato il 25 ottobre 2026: licenze di terze parti su device, in modalita' aereo

Collaudo del gate 5 su Motorola Edge 50 Neo, Android 16, build personale
di release 0.2.0+0338e83 installata con `npm run install:personal`, con la
modalita' aereo attiva e nessuna rete per tutto il giro, guidato da adb
(uiautomator per i tocchi, screencap per le prove).

- [x] Libreria › Informazioni e privacy › «Licenze di terze parti»: la riga
      dice «258 componenti: 175 librerie Android, 80 pacchetti npm e 3 font»
      e l'elenco si apre con lo stesso riepilogo e le licenze per numero;
      scorrendo, l'intestazione «Librerie Android 175» resta fissa in alto.
- [x] Una voce dall'elenco (androidx.activity:activity) apre la scheda con
      versione, licenza Apache 2.0, titolare The Android Open Source
      Project, dove sta nell'APK e il sito del progetto.
- [x] `onda://licenses/74` apre androidx.media3:media3-exoplayer 1.11.1 con
      il testo Apache 2.0 per esteso; `onda://licenses/157` apre
      commons-codec con il testo della licenza e la sezione «Avviso
      (NOTICE)»; `onda://licenses/9999` mostra «Componente non trovato» con
      «Torna alle licenze». Nel logcat nessun errore JS o nativo.
- [x] Trovato e corretto nello stesso giorno: i testi arrivano impaginati
      per 80 colonne e, in carattere a spaziatura fissa, ogni riga andava a
      capo una seconda volta, con una parola orfana per riga. Ora
      `reflowLicenseText` ricompone i paragrafi (restano a capo i blocchi di
      righe corte, le voci di elenco e cio' che segue i due punti) e il
      testo usa il carattere dell'app. Verificato su una seconda build con
      le stesse schede: il testo Apache scorre come un documento e la NOTICE
      conserva titolo, riga di copyright e separatori. 1 test Node nuovo
      (243 in tutto) sul testo Apache del file: titolo su tre righe,
      paragrafi in un flusso unico, nessun rientro, stesse parole.

Il gate 5 della nota di conformita' e' coperto: nell'APK solo i font usati,
elenco generato dalle dipendenze reali e verificato dalla CI, schermata che
lo mostra senza rete. La decisione di release dipende dagli altri gate.

### Verificato il 25 ottobre 2026: le licenze di terze parti si leggono dall'app, senza device

Terzo passo del gate 5. La schermata «Licenze di terze parti», da
Informazioni › Musica e licenze, mostra il file generato da
`npm run notices`: Metro lo incorpora nel bundle come modulo, quindi
licenza, titolare, testo per esteso e NOTICE di ogni componente si leggono
senza rete e senza file system.

- [x] `app/licenses/index.tsx`: elenco per sezioni (librerie Android,
      pacchetti npm, font) con intestazioni fisse e riepilogo per tipo e per
      licenza; `app/licenses/[id].tsx`: un componente con licenza,
      titolare, dove sta nell'APK, sito del progetto e i testi per esteso,
      selezionabili. Informazioni ha la riga che porta all'elenco. Le regole
      pure stanno in `src/legal/notices.ts`.
- [x] Bundle Android esportato con `expo export`, source map e senza
      bytecode: il JSON degli avvisi e le due schermate sono moduli del
      bundle; i 74 pacchetti npm che la source map elenca sotto
      `node_modules/` coincidono uno a uno con i 75 che il file segna nel
      bundle JS (react-is c'e' in due versioni); i font registrati restano 2.
      Il JS esportato pesa 3,2 MB, di cui 0,2 il file degli avvisi.
- [x] 6 test Node nuovi (242 in tutto) sul file committato: ogni componente
      finisce in una sezione e ogni id di testo si risolve; il testo Apache
      2.0 di Media3 ExoPlayer c'e' per esteso e commons-codec porta la sua
      NOTICE; il parametro della route rifiuta tutto cio' che non e' una
      posizione esistente; etichette delle licenze, riepiloghi e origine nel
      file. Typecheck con le rotte tipizzate rigenerate, ESLint e Prettier
      verdi. Nessuna modifica nativa.

Resta per il gate 5 il collaudo su device: aprire l'elenco, un componente
Media3 con il testo Apache 2.0 e uno con NOTICE, in modalita' aereo.

### Verificato il 25 ottobre 2026: elenco degli avvisi generato dalle dipendenze reali, senza device

Secondo passo del gate 5. `npm run notices` scrive
`assets/legal/third-party-notices.json` leggendo due fonti: la source map del
bundle Android esportato da Metro (quali pacchetti npm entrano davvero nel
JS) e il classpath di release di Gradle tramite l'init script
`scripts/gradle/notices.init.gradle` (artefatti Maven, moduli nativi
compilati dai sorgenti e AAR precompilati di Expo, con i POM fino al primo
che dichiara la licenza e i file META-INF/LICENSE e NOTICE degli archivi).

- [x] 258 componenti: 175 artefatti Maven, 80 pacchetti npm (75 nel bundle,
      22 anche come modulo nativo, 5 solo nativi come expo-splash-screen) e
      i font Ionicons, Material Symbols e Manrope; 59 testi distinti, 201 KB,
      nessun percorso locale. Licenze: 137 Apache 2.0, 107 MIT, 6 Glide
      (Apache 2.0 e BSD 2-Clause), 2 ISC, 2 BSD 3-Clause, 1 BSD 2-Clause,
      1 OFL 1.1, piu' le espressioni composte di react-native-mmkv e
      Material Symbols.
- [x] Le decisioni che POM e package.json non permettono stanno in
      `scripts/notices/overrides.json`, con i testi verbatim dai repository
      ufficiali in `scripts/notices/texts/`: i pacchetti dei monorepo React
      Native ed Expo senza LICENSE nel tarball, slider, mmkv (con la licenza
      BSD di Tencent), standard-navigation, Fresco, Hermes, Yoga, Infer,
      pika, Brotli, Bolts 1.4.0, libavif, Glide. Un componente senza licenza
      o senza testo, o un override non piu' usato, fermano il generatore
      elencando ogni caso.
- [x] `npm run notices:check` rigenera e confronta: una seconda esecuzione
      ha prodotto lo stesso file byte per byte. Il controllo gira nei job
      Media3 della CI, dopo il prebuild, su Ubuntu e Windows.
- [x] 9 test Node nuovi su lettura dei POM, normalizzazione SPDX, mappatura
      dei percorsi a pacchetti npm, composizione, errori e confronto; 236
      test Node, typecheck, ESLint e Prettier verdi. Nessuna modifica nativa
      all'app: l'init script aggiunge solo un task a `:app`.

Resta per il gate 5 la schermata «Licenze di terze parti» che legge il file
dall'app, con il testo Apache 2.0 incorporato, e il suo collaudo su device.

### Verificato il 25 ottobre 2026: nell'APK solo i font di icone usati, senza device

Primo passo del gate 5 della nota di conformita' (avvisi delle dipendenze
incorporate, leggibili senza rete). Misurando il bundle Android esportato con
la source map e' emerso che `import { Ionicons } from '@expo/vector-icons'`
registra tutti i set del pacchetto: venti font di icone nell'APK per usarne
uno.

- [x] I 17 file dell'app importano `Ionicons` da
      `@expo/vector-icons/Ionicons`; una regola ESLint rifiuta il barrel in
      `app/` e `src/`. Il doppio della UI nel test di `Artwork` segue il nuovo
      percorso.
- [x] Bundle esportato prima e dopo con `expo export`, source map e senza
      bytecode: i font registrati passano da 20 a 2 (Ionicons, MIT; Material
      Symbols 400 Regular, Apache 2.0, portato da expo-router), gli asset
      esportati da 5,0 MB a 1,5 MB, i pacchetti npm nel bundle restano 75.
      Escono dall'APK, e dagli avvisi da incorporare, Entypo (CC BY-SA 4.0),
      FontAwesome (OFL 1.1 e CC BY 4.0) e gli altri sedici set.
- [x] 227 test Node, typecheck, ESLint e Prettier verdi. Nessuna modifica
      nativa.

Restano per il gate 5 il generatore degli avvisi, circa duecento artefatti
Maven del classpath di release e i 75 pacchetti npm del bundle, e la
schermata «Licenze di terze parti» con il testo Apache 2.0 incorporato.

### Verificato il 24 ottobre 2026: Dependabot per le patch Expo, senza device

Decisione sulla manutenzione delle dipendenze dopo la CI rossa del 23
ottobre: `npx expo-doctor` in CI confronta il progetto con le ultime patch
pubblicate dell'SDK 57, quindi `main` e ogni PR diventano rossi appena Expo
pubblica una patch, finche' qualcuno la prende. Finora i pacchetti Expo
erano tutti esclusi da Dependabot e il riallineamento era manuale.

- [x] `.github/dependabot.yml`: le patch dei pacchetti che l'SDK fissa con
      un intervallo (`expo`, `expo-*`, `@expo/*`, `eslint-config-expo`,
      gesture-handler, safe-area-context, screens) arrivano in una sola PR
      del gruppo `expo-sdk-patch`, cosi' expo-doctor le valida insieme;
      minor e major restano esclusi e arrivano solo con il passaggio di SDK.
      Le versioni esatte dell'SDK (`react`, `react-dom`, `react-native`,
      `react-native-reanimated`, `react-native-worklets`,
      `@react-native-community/slider`) restano fuori da Dependabot: le
      muove solo `npx expo install --fix`.
- [x] Controllo giornaliero nei giorni feriali e quarantena di sette giorni
      dalla pubblicazione per tutte le altre dipendenze (`cooldown`), esclusi
      i pacchetti dell'SDK, che servono subito; gli aggiornamenti di
      sicurezza non aspettano, per regola di GitHub.
- [x] File validato in locale contro lo schema `dependabot-2.0` di
      SchemaStore con ajv; Prettier, ESLint, typecheck e 227 test Node
      verdi. L'esecuzione reale di Dependabot si osserva alla prossima patch
      Expo: la prima PR del gruppo e' il collaudo.

Non tocca il codice dell'app ne' l'APK.

### Verificato il 24 ottobre 2026: salto dopo errore con shuffle e ripeti tutto, e 416 leggibile, senza device

Gli ultimi due rilievi, bassi, delle revisioni dell'audit del 24 ottobre.

- [x] `playbackPolicy.decideSkip` guardava l'indice lineare della coda per
      decidere se esistesse un brano dopo: con lo shuffle, che segue il suo
      ordine, e con «ripeti tutto», che torna al primo, fermava la coda con
      un brano ancora da suonare. Ora decide solo rete e budget; se ci sia
      un dopo lo dice `skipToNextAfterError` sul main thread, e un salto non
      eseguito non consuma budget. Il player finto segue `hasNextMediaItem`
      di Media3 anche con «ripeti tutto». Regressioni: l'ultimo brano rotto
      si ferma senza consumare budget; con «ripeti tutto» passa al primo.
- [x] HTTP 416 dopo un seek: il brano si salta come prima, ma il messaggio
      dell'errore porta stato HTTP, posizione e durata dichiarata
      (`ErrorCategory.describe`), cosi' il prossimo collaudo attribuisce la
      causa. Il comportamento resta invariato finche' la causa non e'
      accertata: se il file reale e' piu' corto della durata, il passo
      seguente e' trattare il 416 come fine del brano. Un test JVM nuovo.
- [x] `npm run build:personal` completa con Node 24.21.0, JDK 17, SDK 36 e
      Build-Tools 36.0.0: 227 test Node, typecheck, ESLint, Prettier,
      prebuild pulito, compilazione Kotlin, 28 test JVM, Android Lint, R8 e
      APK standalone con firma personale verificata. APK non installato ne'
      pubblicato, SHA-256
      `573eccebe3f63a4207cf4f33ad67f01ece23143aa2274edd2b32766d8d42e737`.

Restano su device la ripresa dopo un seek avanzato su un brano Audius lungo
e il salto di un brano rotto con lo shuffle acceso (checklist della roadmap).

### Verificato il 24 ottobre 2026: smoke con il Client ID personale, senza device

`npm run smoke` eseguito dal maintainer con il proprio Client ID
nell'ambiente, senza file `.env`: «TUTTO OK» su Audius, Jamendo,
federazione e tredici generi. Lo script stampa solo conteggi e stati HTTP.

- [x] Osservata la risposta reale di Jamendo lasciata aperta il 18 ottobre:
      3 URL di stream su 3 portano `from=` nella risposta grezza di
      `/tracks`; `stripJamendoAppTag` li ripulisce tutti e `playbackUrl`
      rimette il Client ID corrente. Il primo chilobyte risponde `206` sia
      con il tag sia senza: il tag serve all'attribuzione degli ascolti, non
      all'accesso, come gia' misurato il 30 agosto sul parametro `from`.
- [x] Audius: trending, ricerca, paginazione senza ripetizioni, pagina
      artista, vetrine, ricerca artisti e 5 stream su 5 vivi con `Range`.
      Jamendo: le stesse prove piu' album e tracce d'album; 4 stream su 5
      vivi, coerente con il brano senza file gia' noto nel catalogo.
      Federazione «jazz» con 11 brani alternati fra le due sorgenti; tutti e
      tredici i generi con risultati da entrambe.

### Verificato il 24 ottobre 2026: documentazione riallineata e avviso Media3, senza device

- [x] La schermata Informazioni nomina AndroidX Media3 e collega il progetto
      e il testo della licenza Apache 2.0 (`src/config/legal.ts`): un passo
      del gate 5 della nota di conformita'; per un APK ufficiale resta
      l'elenco completo degli avvisi incorporato nell'app.
- [x] Guida, roadmap, CONTRIBUTING e nota di conformita' allineate allo
      stato del 24 ottobre: i job nativi su GitHub sono verdi dal 18 ottobre
      e obbligatori dal 24, l'albero dei file copre export e import della
      libreria, informazioni di build, script di audit e di build personale
      e i plugin di privacy e qualita'; la roadmap porta la data di oggi.
- [x] Test, typecheck, ESLint e Prettier verdi.

### Verificato il 24 ottobre 2026: test degli store e tetto all'import, senza device

Le lacune di copertura segnalate dalle revisioni dell'audit del 24 ottobre:
lo store della libreria e il cablaggio della cache di React Query non
avevano test, e l'import della libreria non aveva un tetto di dimensione.

- [x] `scripts/library-store.test.ts`, sullo store vero con l'MMKV finto:
      ogni mutazione lascia su disco lo stato che i componenti leggono; il
      catalogo persistito tiene solo le tracce ancora referenziate; la
      cronologia entra una volta in testa, si ferma a cento e si svuota; il
      catalogo di sessione ha un tetto ma una traccia salvata si risolve
      sempre; le playlist si creano, rinominano, riordinano nei limiti e
      si ripuliscono; l'import fonde senza togliere, avvisa una volta e a
      file gia' importato non scrive. Sei test.
- [x] `scripts/playback-store.test.ts`: shuffle e ripetizione vanno al
      player e su disco a ogni cambio, il ciclo e' coda, brano, niente, e
      `applyRepeat` rimanda entrambe le preferenze. Tre test.
- [x] `scripts/query-client.test.ts`, sul client vero: su disco vanno solo
      le chiavi persistibili, i brani Audius restano in memoria e l'elenco
      e' segnato da rinfrescare; all'avvio si rilegge solo cio' che e'
      ancora fresco. Due test. Le query si tolgono alla fine perche' i timer
      di garbage collection di tre giorni terrebbero vivo il processo.
- [x] Tetto di 8 MB all'import (`EXPORT_MAX_BYTES`): `pickBackup` lo
      controlla sulla dimensione del file prima di leggerlo e `parseExport`
      sul testo prima di analizzarlo, con un messaggio che dice il limite.
      Un test.
- [x] 226 test Node, typecheck, ESLint e Prettier verdi.

### Verificato il 24 ottobre 2026: controller fidati e host Jamendo, senza device

Due rilievi delle revisioni indipendenti dell'audit del 24 ottobre,
corretti con regressioni automatiche.

- [x] La sessione concedeva a ogni controller fidato i comandi predefiniti
      di Media3 meno i soli tasti non richiesti: restavano quelli che
      impostano e cambiano gli elementi, quindi un'app con l'accesso alle
      notifiche poteva far suonare a Onda un URL qualsiasi, con titolo e
      copertina scelti da lei, o mettere in coda una cartella della libreria
      indovinandone l'id. `RemoteCommands.withheld` ora toglie
      `COMMAND_SET_MEDIA_ITEM` e `COMMAND_CHANGE_MEDIA_ITEMS` a chi non
      sfoglia la libreria, e `onSetMediaItems` e `onAddMediaItems`
      rifiutano comunque senza toccare il player. Un test JVM nuovo: il
      controller soltanto fidato tiene il trasporto e perde la coda, chi
      sfoglia tiene tutto.
- [x] Il riconoscimento degli host Jamendo (`sources/jamendoStream` e
      `BrowseTree`) accettava qualunque carattere prima di `jamendo.com`:
      `https://evil.test\@.jamendo.com/` passava, e un parser che legge la
      barra rovesciata come fine dell'host avrebbe mandato il Client ID a un
      estraneo. Le etichette dell'host ammettono solo lettere, cifre e
      trattini. Regressioni in `scripts/stream-urls.test.ts` (barra
      rovesciata, chiocciola, host legittimi) e in `BrowseTreeTest`.
- [x] `npm run build:personal` completa con Node 24.21.0, JDK 17, SDK 36 e
      Build-Tools 36.0.0: 215 test Node, typecheck, ESLint, Prettier,
      prebuild pulito, compilazione Kotlin, 27 test JVM, Android Lint, R8 e
      APK standalone con firma personale verificata. APK non installato ne'
      pubblicato, SHA-256 `5c60e0a50451c898cfb5f2d4d1e7563c3a80a1237613001eaba5a7bea4305208`.

Resta il collaudo su device con un controller di terzi che ha l'accesso
alle notifiche (roadmap, P1 del 24 ottobre).

### Verificato il 24 ottobre 2026: annullamento del selettore di cartelle, senza device

Il 18 ottobre 2026, su device con Android 16 ed expo-file-system 57.0.7,
annullare il selettore di cartelle di «Salva la libreria» mostrava un
errore. expo-modules-core incarta `PickerCancelledException` in «Call to
function 'FileSystem.pickDirectoryAsync' has been rejected. → Caused by: The
file picker was cancelled by the user», con codice `ERR_FUNCTION_CALL`, e
`saveLibrary` riconosceva soltanto il codice `ERR_PICKER_CANCELLED`.

- [x] `services/pickerErrors.isPickerCancelled` guarda codice, messaggio e
      catena delle cause fino a cinque livelli, senza entrare in loop su una
      catena circolare; `saveLibrary` lo usa. Due test in
      `scripts/picker-errors.test.ts`: le tre forme dell'annullamento (codice
      nudo, errore incartato visto su device, codice nella causa) e i guasti
      veri che restano errori da mostrare.
- [x] 215 test Node, typecheck, ESLint e Prettier verdi.

Resta la prova su device dopo la correzione, nella checklist della roadmap.

### Verificato il 24 ottobre 2026: CI riallineata, senza device

La CI di `main` era rossa dal 23 ottobre per tre cause esterne al codice,
tutte visibili sulla PR Dependabot #50: GitHub ha ritirato l'avviso
`braces` (GHSA-vfj7-8cjw-p6xm) e l'eccezione in `scripts/audit-policy.ts`,
rimasta senza avviso, faceva fallire `check:audit` come previsto; un nuovo
avviso alto su `zod` (GHSA-mrhx-c7xc-m3w5) era bloccante; Expo Doctor
segnalava tre patch dell'SDK 57 non ancora prese.

- [x] Eccezione `braces` tolta; eccezione `zod` aggiunta fino al 15 gennaio
      2027: la correzione esiste solo nella 4.6.6, `@expo/cli` richiede la
      3.x e il pacchetto non entra nell'APK. Il commento della policy ora
      copre anche il caso della versione corretta che chi la richiede non
      accetta e quello dell'avviso ritirato.
- [x] `expo` 57.0.30 → 57.0.31, `expo-router` 57.0.28 → 57.0.29,
      `expo-sharing` 57.0.23 → 57.0.24 con `npx expo install --fix`. Il
      lockfile e' rigenerato da quello di `main` con `--prefer-dedupe`:
      cambiano solo le versioni richieste dalle tre patch, e npm sposta
      `@expo/cli` sotto `expo/node_modules/` senza cambiarne la versione.
- [x] Da clone riallineato con `npm ci`: 213 test Node del ramo verdi (215
      in locale, con i due del selettore di cartelle ancora da committare),
      typecheck, ESLint e Prettier puliti; `check:audit` verde con le due
      eccezioni dichiarate; Expo Doctor 21/21; `npx expo install --check`
      senza differenze. Nessun job GitHub eseguito prima della PR.

- [x] Protezione di `main` aggiornata lo stesso giorno: obbligatori tutti e
      cinque i job del workflow Quality (prima solo i due di qualita'),
      firme verificate e storia lineare; gli admin restano esenti. I commit
      recenti, Dependabot compreso, risultavano gia' verificati da GitHub.

Queste sono prove automatiche locali: non toccano il codice dell'app e non
sostituiscono i collaudi su device ancora aperti nella roadmap.

### Verificato il 18 ottobre 2026: audit del repository, senza device

Audit a tutto campo del worktree `feat/media3-player` (stato, architettura,
qualita' statica, test, sicurezza operativa, coerenza della documentazione),
con due revisioni indipendenti del modulo Media3 e del flusso credenziali e
dati. Correzioni ai rilievi, tutte con regressioni automatiche.

- [x] Client ID Jamendo negli URL di stream. Jamendo restituisce lo stream
      con `from=app-<client_id>`, e Onda lo salvava cosi' com'era in
      libreria, coda, cache di React Query ed export. Ora l'adapter toglie
      il parametro (`sources/jamendoStream`), `mediaItems.playbackUrl`
      rimette il Client ID corrente solo nell'URL dato al player e all'albero
      di Android Auto, `parseTrack` ripulisce in lettura e la migrazione
      dello storage 4 → 5 ripulisce i dati gia' scritti, backup compreso.
      Sette test in `scripts/stream-urls.test.ts`: adapter, player, ritorno
      dal player, export, albero di Auto, migrazione e assenza del valore
      in tutto cio' che si salva. Conferma del formato dell'URL dalla
      documentazione Jamendo e da client pubblici; una risposta reale
      resta da osservare con `npm run smoke`.
- [x] Lettura delle credenziali: un'eccezione del Keystore all'avvio non
      cancella piu' la voce. Le chiavi invalidate o fuori sincrono le
      gestisce gia' expo-secure-store, verificato nel suo sorgente Android.
- [x] Sessione Media3: `isTrusted` comprende ogni app con un servizio di
      ascolto delle notifiche attivo, non solo il sistema. Il commento lo
      dice e la libreria privata si sfoglia solo da Onda, Android Auto e
      Automotive (`canBrowse`); i controller fidati comandano il trasporto.
- [x] Risposte API lette campo per campo: una voce senza id, titolo o
      stream si salta senza far cadere la pagina; gli id nei percorsi
      Audius sono codificati; dal player si aprono solo URL `http(s)`.
- [x] `npm test` 213 verdi (7 nuovi), typecheck, ESLint e Prettier puliti;
      compilazione Kotlin e 24 test JVM rieseguiti da zero, 0 falliti;
      Expo Doctor 21/21; `check:audit` verde con le due eccezioni note.
- [x] Review indipendente della PR #47, nove rilievi, cinque corretti qui:
      l'albero di Android Auto va su disco senza il Client ID Jamendo
      (`BrowseTree.withoutStreamCredentials`, due test JVM); un fallimento
      della pulizia della cache artwork non ferma piu' l'avvio, tiene le
      copertine in memoria e si ritenta al prossimo avvio; le chiavi degli
      elementi del player portano un prefisso per istanza, cosi' una
      ricarica del solo JS non sovrascrive un brano ancora in coda (test di
      regressione, fallito prima); un play da un controller esterno dopo lo
      swipe dai recenti riapre il recupero automatico degli errori; AGENTS.md
      distingue le cartelle generate da `modules/*/android/`. Gli altri tre
      sono nella PR successiva: il gestore in background diventa sincrono
      per contratto, senza il timer di guardia che Android non avrebbe fatto
      scattare (test: eventi consegnati subito e in ordine, un errore non
      ferma i successivi); `queueChanged` non rilegge piu' la coda intera
      dal bridge, la potatura della cache viaggia con la prima lettura di chi
      la chiede (test sul numero di letture); `utils/validate` e
      `services/appState.onAppActive` tolgono otto copie di `isRecord`, i
      validatori di stringhe degli adapter e tre cablaggi del ritorno in
      primo piano. 213 test Node, typecheck, ESLint e Prettier verdi.
- [x] Primo giro su GitHub del job `native-player` (PR #47): i runner Ubuntu e
      Windows si fermavano in `android-actions/setup-android@v3`, che chiede
      di default il pacchetto `tools`, non piu' servito da Google. Entrambi i
      workflow passano alla v4 e chiedono solo platform-tools, Platform 36 e
      Build-Tools 36.0.0; il passo `sdkmanager` separato non serve piu'.
- [x] Rilevato e lasciato aperto: la CI di `main` fallisce dal 17 ottobre
      sul passo `expo-doctor` delle PR Dependabot, perche' `main` ha ancora
      le sei patch Expo precedenti. Il riallineamento e' in questo branch.

Queste sono prove automatiche locali. Restano su device l'aggiornamento da
una build precedente con libreria Jamendo, la navigazione da Android Auto
con la libreria ristretta e il cambio del Client ID seguito da una
riproduzione Jamendo (roadmap, P1).

### Verificato il 15 ottobre 2026: riallineamento Expo, senza device

Aggiornate soltanto le sei dipendenze dirette segnalate da Expo Doctor:
`expo` 57.0.27 → 57.0.30, `expo-constants` 57.0.21 → 57.0.22,
`expo-linking` 57.0.12 → 57.0.13, `expo-router` 57.0.25 → 57.0.28,
`expo-sharing` 57.0.22 → 57.0.23 e `expo-splash-screen` 57.0.9 → 57.0.10.
Il lockfile aggiorna anche le 13 dipendenze transitive richieste dalle nuove
versioni; conserva tutte le altre versioni e la struttura dell'albero.
Le modifiche locali precedenti, incluse le quattro correzioni P1, sono
preservate: il confronto degli hash dei file conferma cambiamenti soltanto
nei due manifest npm e in questo registro.

- [x] `npm ci --no-audit --no-fund`, `npm ls --all`, doctor Onda ed Expo
      Doctor completati: **21/21 controlli Expo superati**, senza esclusioni
      o modifiche alla configurazione dei controlli.
- [x] Pipeline `npm run build:personal` completa con Node 24.21.0, JDK 17,
      SDK 36 e Build-Tools 36.0.0: 206 test JavaScript e 24 test JVM passati,
      nessuno fallito o saltato; typecheck, ESLint e Prettier superati.
      Prebuild Android pulito, Android Lint con zero segnalazioni e le due
      esclusioni gia' documentate per worklets/reanimated, R8 e APK standalone
      completati. Firma debug personale verificata, identica alla precedente
      e distinta da quella ufficiale; nessuna installazione o pubblicazione.
- [x] APK `dist/personal/Onda-personal.apk`, SHA-256
      `91dbd35ceea1d38d081bbc4317354ff27618e2c01127cb42e2c3a68ad1ec6b8c`,
      con manifest locale di provenienza. Non ridistribuibile.
- [x] `npm run check:audit` passato con le due eccezioni gia' dichiarate
      (`braces`, `node-forge`), da riesaminare entro il 15 gennaio 2027.

Restano i collaudi su device e Windows descritti nelle voci precedenti;
questa verifica non li sostituisce e non esegue nuovi job GitHub.

### Verificato il 15 ottobre 2026, senza device

Correzioni dei quattro P1 dell'audit sul worktree `feat/media3-player`,
preservando le modifiche locali gia' presenti.

- [x] Accesso alla libreria: il test JVM con un chiamante non autorizzato
      e id noti di preferiti, cronologia e playlist fallisce con il solo
      controllo della radice e passa con `LibraryAccess` su tutte le letture.
      La sessione rifiuta anche connessioni non autorizzate. Navigazione,
      metadati e paginazione dei chiamanti autorizzati restano coperti.
- [x] Errori tardivi dopo la pausa: sei regressioni JS (source, renderer,
      unknown; primo piano e background) falliscono prima e passano dopo il
      recupero atomico `skipToNextAfterError`. Il nativo controlla sul main
      thread intenzione di play, errore ancora presente e brano successivo;
      solo un recupero eseguito consuma il budget. Coperti anche buffering e
      assenza di un errore ancora valido nei test JVM.
- [x] Credenziali: regressioni su otto varianti dotenv, valori oscurati da
      precedenze, valori multilinea e ambiente esplicito. `doctor` provato
      in un progetto interamente temporaneo con una credenziale fittizia in
      `.env.production`: ora rifiuta il file e non stampa il valore. Git
      ignora tutte le varianti; la stessa lettura serve build e release.
- [x] Artwork: policy Audius/provenienza sconosciuta solo memoria, Jamendo
      memoria e disco, chiavi distinte anche a URL uguale. Test sulla policy,
      sul componente reale renderizzato in Node con il bordo nativo finto,
      e sulla migrazione della cache: cancellazione attesa prima di confermare
      la versione, fallimento recuperabile e nessuna nuova pulizia dopo il
      successo. Le regressioni della policy falliscono prima della correzione.
- [x] `npm ci --offline --no-audit` completato; lockfile invariato.
      Pipeline `npm run build:personal` completa con Node 24.21.0, JDK 17,
      SDK 36 e Build-Tools 36.0.0: 206 test Node, typecheck, ESLint,
      Prettier, prebuild pulito, compilazione Kotlin, 24 test JVM, Android
      Lint, R8 e APK standalone con firma personale verificata. Nessun test
      fallito o saltato. APK non installato e non pubblicato, SHA-256
      `1388397859a1a32aed982b426d762addaaabd2e94673ece3efb15dea333444b9`.
- [x] `doctor` e `check:audit` passano; restano le due eccezioni dichiarate
      (`braces`, `node-forge`) fino al 15 gennaio 2027. Expo Doctor resta a
      20/21: sei patch Expo da riallineare, gia' segnalate nell'audit e fuori
      dalle quattro correzioni. La privacy passa alla versione 1.5 per
      descrivere la cache degli artwork.

Queste sono prove automatiche locali. Restano il collaudo tra app Android
reali dei permessi, compatibilita' dei controller/Android Auto, errore
tardivo dopo una pausa su device e aggiornamento da una build con immagini
gia' in cache. Non sono stati eseguiti nuovi job GitHub o collaudi Windows.

### Verificato il 13 ottobre 2026 su Motorola Edge 50 Neo, Android 16

Build personale del branch `feat/media3-player`, versione
`0.2.0+45ecaaa.dirty`: comprende le modifiche locali al recupero della rete,
alla cancellazione delle credenziali e alla CI del modulo nativo. L'APK
usato per queste prove aveva l'hash SHA-256
`4deaea512985d5e205aac2c99337e739dd43c0535a825f2a18bf98923f4ddc0d`.

- [x] `npm ci`, doctor e pipeline `npm run install:personal` completati:
      189 test JavaScript, typecheck, ESLint, Prettier, prebuild pulito,
      compilazione Kotlin, 18 test JVM e Android Lint superati. Un primo
      processo è terminato con SIGTERM durante l'assemblaggio, prima
      dell'installazione; il secondo ha prodotto e verificato l'APK
      standalone con firma personale, poi `adb install -r` ha risposto
      `Success`. `npm run check:installed` conferma la versione indicata.
- [x] Firma confrontata con la copia precedente prima dell'aggiornamento.
      Conteggi e contenuto visibile della Libreria e dei Preferiti identici
      subito dopo l'installazione: 1 preferito, 42 ascolti recenti, nessuna
      playlist. Durante il collaudo i recenti salgono a 43 per un nuovo
      ascolto; il preferito resta presente.
- [x] Coda ripristinata in pausa, sul brano Audius precedente a 27:40;
      nessuna sessione media Onda prima del play. Al play la sessione
      Media3 passa a `PLAYING` dalla posizione salvata e conserva 47 brani.
      Audio regolare confermato dall'utente. Questa prova non misura i
      byte di rete prima del play.
- [x] Play/pausa e seek sulla build reale: in pausa la posizione resta
      a 1.729.671 ms fra due letture; il trascinamento dello slider la
      porta a 528.961 ms mantenendo `PAUSED`, e il play riparte da lì.
      Successivo passa al brano seguente senza alterare la coda;
      precedente riavvolge un brano oltre i primi tre secondi e, premuto
      di nuovo a posizione zero, torna alla traccia precedente in pausa.
- [x] Comandi media di sistema via ADB: play con Onda sulla Home porta
      la sessione a `PLAYING`; la posizione avanza da zero a 60.834 ms
      con l'app in background. Pausa la ferma a 61.696 ms sullo stesso
      brano, con 47 elementi in coda e nessun errore della sessione.
      La prova usa i comandi Android, senza cuffie Bluetooth collegate.
- [x] Apertura del player dal tap sulla notifica, implementata l'11 ottobre
      2026 con `onda://notification.click` e `app/+native-intent.ts`.
      Onda portata sulla Libreria, poi sulla Home e rimessa in riproduzione;
      l'utente conferma che il tap sulla scheda multimediale nel pannello
      notifiche apre direttamente il player con il brano corrente.
      Prova con l'app in background e il processo attivo.
- [x] Recupero automatico della rete a schermo spento sulla stessa build,
      alle 13:32–13:37 (Europe/Rome). Wi-Fi già spento e dati mobili
      interrotti via ADB; Android conferma nessuna rete predefinita attiva.
      Onda resta sulla Home con `mWakefulness=Asleep`; dopo l'esaurimento
      dell'audio già ricevuto, la sessione passa a `ERROR` a 506.696 ms
      e il gestore registra un errore `network`. Riattivati i dati al primo
      errore, senza premere play né Riprova: `BUFFERING`, poi la prima
      lettura `PLAYING` circa 6,5 secondi dopo, a 506.708 ms. Le letture
      successive confermano che la posizione avanza. Stesso brano Audius
      e stessa coda di 47 elementi, schermo ancora spento.
- [x] Ritorno al player dopo quel retry: sessione `PLAYING`, tempo che
      avanza, pulsante pausa e nessun avviso Riprova residuo nella
      schermata catturata via ADB. Connessioni ripristinate allo stato
      iniziale (Wi-Fi spento, dati mobili attivi, modalità aereo spenta);
      Onda rimessa in pausa al termine, come prima della prova.
- [x] Interruzione prolungata dei dati mobili a schermo spento sulla stessa
      build, alle 14:42–14:46 (Europe/Rome). Dopo l'audio già ricevuto,
      un errore iniziale e tre retry producono quattro errori `network`;
      i tentativi successivi rispettano le attese di 2, 5 e 10 secondi,
      più il tempo del caricamento fallito. La sessione resta in `ERROR`
      a 1.082.861 ms sullo stesso brano e con 47 elementi in coda.
      Nessun quinto tentativo per oltre 16 secondi senza rete e per
      altri 16 dopo la riattivazione dei dati mobili.
- [x] Riprova manuale dopo l'esaurimento dei retry, alle 14:51–14:52.
      Il player mostra l'avviso di rete e i pulsanti Riprova; il tocco
      sul comando principale porta la sessione a `BUFFERING` dalla
      posizione ferma, poi a `PLAYING` con la posizione che avanza.
      Restano il brano corrente e la coda di 47 elementi.

È il primo collaudo del backend Media3. La pausa durante un tentativo è
verificata sulla build successiva dello stesso giorno, riportata sotto.
Restano cambio Wi-Fi/dati mobili, timer in Doze, Android Auto e comandi
Bluetooth; le prove storiche del backend precedente non le sostituiscono.

### Verificato il 13 ottobre 2026: pausa durante il recupero, su Media3

Sulla build precedente, alle 15:11 (Europe/Rome), la pausa Android durante
il caricamento del primo retry viene accettata: la sessione passa da
`BUFFERING` a `PAUSED`. Il caricamento poi fallisce e il retry successivo
fa ripartire la musica al ritorno della rete, senza un nuovo comando play.
Il difetto è riprodotto sul telefono prima della correzione.

`PlaybackCore` ora annulla il retry quando `playWhenReady` diventa falso,
anche per una pausa dai controller Android. Controlla la stessa intenzione
quando arma il timer e quando lo esegue: un errore arrivato dopo la pausa
non può programmare una ripartenza.

Nuova build personale `0.2.0+45ecaaa.dirty`, compilata alle 15:17 e
installata sullo stesso Motorola Edge 50 Neo, Android 16. Il nome di
versione è uguale perché entrambe le build hanno modifiche locali; l'APK
aggiornato è distinto dall'hash SHA-256
`2bf30415d04fe963adbeb0d95402913e3990af525a8aaf6a4fbe28b2f6ec80ca`,
nel manifest locale `dist/personal/Onda-personal.json`.

- [x] `npm ci`, doctor e `npm run install:personal` completati: suite
      JavaScript, typecheck, ESLint, Prettier, prebuild, compilazione Kotlin,
      18 test JVM e Android Lint superati. Bundle standalone e firma
      personale verificati; stesso certificato locale della build precedente,
      aggiornamento con `adb install -r` concluso con `Success`.
- [x] Dopo l'aggiornamento la Libreria conserva 1 preferito, 43 ascolti
      recenti e nessuna playlist. Il player ritrova il brano precedente
      a 48:16; il primo play consegna la coda di 47 elementi, prima
      assente dalla sessione media.
- [x] Pausa con il secondo retry in attesa, alle 15:57–15:58. Dopo il
      primo tentativo fallito, comando Android pausa prima dei cinque
      secondi previsti per il successivo. Dati mobili riattivati e rete
      predefinita attiva confermata da Android: per oltre 25 secondi la
      posizione resta a 8.358 ms, nessun terzo errore `network` e nessuna
      ripartenza. Stesso brano, stessa coda di 47 elementi, schermo spento.
- [x] Pausa durante il caricamento del primo retry, alle 15:59–16:00,
      ripetuta senza seek: buffer svuotato con stop e nuova preparazione
      sulla posizione corrente. Pausa accettata con passaggio da
      `BUFFERING` a `PAUSED`; il caricamento già avviato produce ancora
      un errore di rete, ma non arma un nuovo tentativo. Dopo il ritorno
      della rete, confermata attiva da Android, oltre 25 secondi senza
      ripartenze né altri errori: posizione ferma a 15.705 ms, stesso
      brano e 47 elementi in coda, schermo spento.
- [x] Riprova nell'app dopo la pausa durante il recupero, alle 16:02–16:03.
      Tocco sull'avviso Riprova: `BUFFERING`, poi `PLAYING` dallo stesso
      punto; la posizione avanza fino a 22.895 ms sullo stesso brano.
      Pausa finale stabile a 24.039 ms, coda di 47 elementi, nessun errore
      della sessione. Il player mostra Riprendi e non conserva l'avviso
      Riprova. Dati mobili attivi, Wi-Fi e modalità aereo spenti, come
      prima della prova.

Anomalia da approfondire: nella prima ripetizione, dopo un seek avanzato
sul mix Audius da 1:26:48, la pausa resta rispettata a 1:07:00; alla
successiva ripresa esplicita lo stream risponde HTTP 416. Onda classifica
l'errore come `source` e passa al brano seguente, conservando i 47 elementi
in coda. Questo non verifica la ripresa sulla posizione avanzata: va
ripetuto su uno stream fresco e confrontato con durata e risposta del
server. Le due prove di pausa senza seek usano il brano seguente.

### Verificato il 13 ottobre 2026, senza device

Recupero della rete in background con il modulo Media3: il gestore di
`playbackService` elabora `playbackStateChanged` con la stessa regola del
primo piano. Prima ignorava l'evento e, dopo un retry sullo stesso brano,
il flag di errore poteva lasciare Riprova visibile mentre la musica suonava.

- [x] Test di regressione in `scripts/playback-errors.test.ts`: fallisce
      prima della correzione e passa dopo. L'errore resta in `idle`, si
      pulisce al buffering e lo stato visibile torna `playing` alla
      ripresa; nessun salto di brano e un nuovo errore riparte dal primo
      tentativo.

Cancellazione delle credenziali: `saveCredential` e i moduli di Sorgenti
attendono il Keystore prima di confermare la rimozione. Un fallimento
conserva lo stato precedente e mostra un errore specifico; durante
l'operazione il pulsante mostra l'attesa e i controlli del modulo sono
disabilitati.

- [x] Quattro test di regressione in `scripts/credentials.test.ts`, tutti
      falliti prima della correzione e superati dopo: Client ID Jamendo e
      API key Audius con cancellazione differita o rifiutata. Nessun
      aggiornamento anticipato delle sorgenti, nessuna notifica di
      successo sul fallimento, valore assente dal Keystore al completamento
      e nuovo tentativo riuscito dopo un errore.

Workflow manuale della build personale: rimosse le variabili
`EXPO_PUBLIC_JAMENDO_CLIENT_ID` e `EXPO_PUBLIC_AUDIUS_APP_NAME` rimaste dal
modello precedente. La prima faceva fallire il controllo sulle credenziali
prima della compilazione. Il controllo del file APK usa Node, già presente
su entrambi i runner, con la shell predefinita di Ubuntu e Windows.

- [x] YAML letto e ambiente del workflow verificato con
      `embeddedCredentialErrors`: segnalava la credenziale prima della
      correzione e non ne segnala dopo. Restano entrambi i runner, `npm ci`
      e `npm run build:personal`; nessun caricamento dell'APK.

La compilazione del workflow aggiornato su GitHub non è stata eseguita:
le prove di build Ubuntu/Windows già registrate sono quelle storiche.

CI ordinaria del player nativo: il job `native-player` del workflow Quality
prepara JDK 17 e Android SDK su Ubuntu e Windows, rigenera Android e lancia
`npm run android:test:player`. Il comando, condiviso con la build personale,
controlla l'ambiente con doctor e richiede a Gradle compilazione Kotlin e
test JVM del modulo; un errore termina il job. Firma debug forzata e nessun
APK assemblato dal controllo.

- [x] Su Linux locale, `npm ci`, prebuild Android pulito e il nuovo comando
      completati con JDK 17, Platform 36 e Build-Tools 36.0.0 già presenti.
      `:onda-player:compileReleaseKotlin` e
      `:onda-player:testReleaseUnitTest` eseguiti: 18 test JVM superati,
      zero errori e zero test saltati (albero di Auto 6, categorie d'errore
      4, comandi esterni 3, timer 5).
- [x] YAML della CI verificato: PR e push su `main`, entrambi i runner,
      prebuild prima dei test, nessuna credenziale e nessun
      `continue-on-error` nel job nativo. Passano anche `npm test`,
      typecheck, ESLint e Prettier.

I nuovi job su GitHub restano da eseguire. Le prove di recupero della rete
e cancellazione riguardano la logica JS con player e Keystore finti; i test
JVM coprono le parti pure del modulo. Il recupero della rete a schermo
spento e il ritorno al player sono verificati nella prova device dello
stesso giorno riportata sopra; la rimozione delle credenziali seguita da
un riavvio resta da collaudare su device nella roadmap.

Allineamento della documentazione del 13 ottobre 2026:

- [x] README, roadmap e guide aggiornati al modulo Media3 e alle prove
      raccolte oggi, distinguendole da quelle del backend precedente.
      Corrette versione dello storage (4), privacy policy (1.4), stato
      dei nuovi job CI e lista delle eccezioni della policy di audit.
- [x] Esplicitati i limiti dello smoke sui primi byte dello stream e del
      confronto di `check:installed` fra build con lo stesso commit `.dirty`.
      HTTP 416 ancora aperto, senza attribuirgli una causa non verificata.
      La nota di conformità distingue compatibilità del player e gate
      ancora aperti per distribuire l'app completa.
- [x] Dopo le modifiche documentali passano `npm test`,
      `npm run typecheck`, `npm run lint` e `npm run format:check`.

### Verificato l'11 ottobre 2026 su Motorola Edge 50 Neo, Android 16

Build personale del branch `refactor/player-facade`, all'ultimo commit
(`61af16c`): l'app usa il player soltanto dalla facciata `src/player/`.

- [x] `npm run install:personal` completo, sopra la build precedente e con la
      Libreria intatta; `npm run check:installed` conferma sul dispositivo
      `0.2.0+61af16c`.
- [x] Sorgente spenta mentre suona un suo brano: con un brano Jamendo in
      riproduzione e brani Audius dopo di lui in coda, spegnere Jamendo in
      Sorgenti fa partire da solo il primo brano Audius che segue. La sessione
      media resta `PLAYING`, senza errore. È la prova sul player vero della
      regola del contratto: tolto il brano attivo, diventa attivo il primo che
      resta dopo di lui.
- [x] «Riproduci dopo» dopo un riavvio: messa in pausa la coda e tolta Onda
      dai recenti, alla riapertura il mini-player mostra il brano ripristinato
      in pausa, e Onda non ha sessione media, servizio né notifica. «Riproduci
      dopo» su un altro brano, senza premere play, lo mette nella Coda subito
      dopo quello ripristinato; la musica non parte e il mini-player resta.

### Verificato il 10 ottobre 2026 su Motorola Edge 50 Neo, Android 16

Build personale del branch della PR #30, all'ultimo commit di codice
(`409bb56`).

- [x] Ambiente preparato da zero con JDK 17 (Temurin 17.0.20.1) e Android
      SDK (command-line tools 23, platform-tools 37.0.1, Platform 36,
      Build-Tools 36.0.0); `npm ci` e `npm run doctor` verdi. Le
      command-line tools 23 sostituiscono `sdkmanager` con «Android CLI»,
      che registra la licenza dell'SDK in `licenses/` durante
      l'installazione.
- [x] `npm run install:personal` completo: test, typecheck, ESLint,
      Prettier, prebuild, Android Lint, APK da 55.468.617 byte e
      installazione; `npm run check:installed` conferma sul dispositivo la
      build di quel commit. Installazione pulita: la migrazione 2 → 3 non è
      stata esercitata su dati esistenti.
- [x] Jamendo guasto, con un Client ID finto passato da terminale: in Scopri
      compare l'avviso «Jamendo non risponde» e lo scroll di «Di tendenza» va
      oltre i primi venti brani con le pagine di Audius. È la prova su device
      del cursore per sorgente.
- [x] Prove manuali sulla stessa build, superate: navigazione fra tab,
      pagine e modali dopo l'aggiornamento di expo-router alla 57.0.25,
      attribuzione nel player per brani Audius e Jamendo, ricerca.
- [x] Trovato durante la stessa prova: la cache delle trasformazioni di Metro
      (`/tmp/metro-cache`) conserva i valori `EXPO_PUBLIC_*` della build
      precedente. A cache intatta la build con il Client ID finto conteneva
      ancora quello vero; a cache svuotata il bundle aveva quello finto, e la
      build normale successiva, di nuovo a cache svuotata, quello vero.
      Verificato contando le occorrenze nell'APK, senza esporre il valore.
      Corretto lo stesso giorno: voce chiusa in P2.
- [x] Correzione della cache di Metro verificata sulla pipeline vera: due
      `npm run build:personal` di fila senza svuotare la cache, la prima con
      un Client ID finto e la seconda con quello di `.env`. Ogni APK contiene
      solo il proprio valore.
- [x] Cache di sessione per Audius, con la build del branch della PR #41
      (`d5d081f`) installata sopra la precedente, dati compresi. Al primo
      avvio il log riporta la migrazione dello storage 3 → 4
      (`query-cache.v1: via i dati Audius`). Riaperta a rete spenta, la
      vetrina «In ascesa questa settimana» torna da disco con i soli brani
      Jamendo, mentre «Ascoltati di recente» e il mini-player conservano il
      brano Audius della libreria. Con la rete la vetrina torna con brani di
      entrambe le sorgenti.
- [x] Credenziali inserite dall'utente, con la build del branch della PR #42
      (`7969cda`) installata sopra la precedente, dati compresi, e nessun
      `.env` nel progetto: `npm run doctor` verde anche su «Credenziali nel
      bundle». Al primo avvio compare il benvenuto e la Libreria resta intatta.
      Un Client ID inventato viene rifiutato; quello vero si salva, compare
      mascherato e porta Jamendo in Scopri. Superati anche gli interruttori di
      Audius e Jamendo, l'invito in Scopri (compare togliendo il Client ID, si
      chiude e non torna) e il riavvio dell'app.
- [x] Nel bundle Hermes di quell'APK non resta nessuna variabile
      `EXPO_PUBLIC_` di Onda: l'unica è `EXPO_PUBLIC_USE_RN_FETCH_PREVIEW_ENABLED`
      di Expo, presente anche nella build precedente. Compaiono i nomi delle
      chiavi del Keystore e l'header `x-api-key`, nessun valore. Il conteggio
      del Client ID vero nei due APK non è stato eseguito: nel bytecode il
      valore è una stringa senza contesto, riconoscibile solo da chi lo
      conosce. Nel log di sistema dell'intera prova (dalle 21:06 alle 22:32,
      557 righe di Onda) `client_id`, `api.jamendo.com`, `x-api-key` e le
      chiavi del Keystore compaiono zero volte.
- [x] Trovato durante la stessa prova: un preferito Jamendo suonava anche con
      Jamendo spenta, perché il brano salvato porta il proprio stream.
      Corretto in `55640e4` e riverificato su quella build, con Jamendo e con
      Audius: i brani della sorgente spenta restano in Libreria attenuati, il
      tocco mostra l'avviso con «Sorgenti», il menu non offre coda né pagine
      del catalogo, «Riproduci» li salta, Scopri non li mostra e un brano in
      riproduzione esce dalla coda allo spegnimento. Riaccesa la sorgente,
      tornano suonabili.

### Verificato il 9 ottobre 2026, senza device

Controlli automatici sul lavoro della PR #30: cursore per sorgente, annullamento delle
richieste, vetrine di nomi, player, audit e patch dell'SDK 57. Nessuna build
installata su un telefono: le prove device di questi cambi stanno nelle voci
aperte della roadmap.

- [x] 123 test, typecheck, ESLint, Prettier, Expo Doctor 21/21 e prebuild
      Android passano; `npx expo export --platform android` genera il bundle
      Hermes.
- [x] CI verde su `ubuntu-latest`, `windows-latest` e controllo delle
      dipendenze sull'ultimo commit della PR.
- [x] `npm run check:audit` blocca sul lockfile precedente (brace-expansion,
      compression, shell-quote critico, source-map-js) e passa dopo gli
      override, con `braces` e `node-forge` accettati fino al 15 gennaio 2027.
- [x] Prova di mutazione: con la regola vecchia del cursore («una sorgente
      caduta ferma tutte») tre test diventano rossi.

### Verificato il 9 settembre 2026 su Motorola Edge 50 Neo, Android 16

Build personale dal branch degli sprint di settembre, comandata via ADB dal
computer (tocchi, screenshot, `dumpsys media_session`, logcat).

- [x] Manrope ovunque, tab bar compresa; cifre tabulari nelle durate.
- [x] Scopri a sezioni: recenti, «In ascesa questa settimana» e «Voci nuove»
      con brani di entrambe le sorgenti, griglia dei generi e pagina Jazz con
      Riproduci/Casuale; un tocco su una vetrina fa partire il brano con la
      vetrina come coda e i recenti si aggiornano subito.
- [x] Ripresa: pausa a 36 s, `am force-stop`, riapertura: mini-player con lo
      stesso brano, nessuna notifica, player nativo senza `prepare`; al play
      riparte da 36,5 s e la Coda mostra tutti e 20 i brani.
- [x] Coda in attesa: skip avanti dal mini-player carica la coda salvata e
      passa al brano seguente senza far sparire il mini-player.
- [x] Stream morto (Jamendo 404) a metà coda: il salto automatico arriva al
      brano dopo e suona. Trovato e corretto stasera: prima l'indice si
      spostava ma il player restava `idle` in silenzio.
- [x] Modalità aereo a metà brano: avviso «Il brano non risponde» con Riprova,
      tasto play rosso; tornata la rete, Riprova riparte dalla stessa
      posizione. Trovato e corretto stasera: su Android lo stato `error` non
      arriva mai e l'avviso non compariva.
- [x] Coda: trascinare dalla maniglia sposta la riga di tre posti, le altre
      fanno posto e il brano continua; «Svuota i successivi» e Annulla entro
      quattro secondi rimettono i 19 brani nello stesso ordine.
- [x] Cerca «love»: artisti tondi da entrambe le sorgenti, album Jamendo,
      brani sotto; a casella vuota il chip della ricerca recente con Cancella;
      il tocco su un artista apre la sua pagina anche con la tastiera aperta
      (corretto stasera: le strisce annidate chiudevano solo la tastiera).
- [x] Player: trascinamento sotto la soglia torna su, oltre chiude; la riga
      «Prossimo» mostra il brano seguente e apre la Coda.
- [x] L'APK contiene `xml/automotive_app_desc` e il meta-data per Android
      Auto; nessuna prova con un'unità o con il Desktop Head Unit.

### Verificato il 10 settembre 2026 su Motorola Edge 50 Neo, Android 16

Cinque build personali in sequenza, comandate via ADB; le prove sono
descritte nelle voci che chiudono (permesso notifiche, route e not-found,
stati errore/vuoto, snackbar del menu, cronologia a soglia, migrazione MMKV,
player adattivo, bersagli da 48 dp).

- [x] Il dump di `uiautomator` fallisce con «could not get idle state» mentre
      la barra del mini-player avanza: si mette in pausa dalla sessione media
      (`cmd media_session dispatch pause`) e poi si misura.
- [x] Ripresa, le due varianti che mancavano al 9 settembre. Swipe dai
      recenti: il processo sopravvive sia in riproduzione sia in pausa, perché
      il foreground service (`isForeground=true`, `types=0x2`) lo protegge, e
      nemmeno `am kill` lo scalfisce; quindi lo swipe da solo non dimostra
      niente sulla persistenza. Dopo un riavvio del telefono, con RAM azzerata
      e pid nuovo: mini-player con lo stesso brano, zero notifiche, **zero
      byte** di rete misurati su `dumpsys netstats` per uid 10542, sessione
      media `NONE(0) position=0`; al play la sequenza è `PAUSED 0` →
      `PAUSED 71158` → `BUFFERING` → `PLAYING 71160`, cioè due millisecondi
      di scarto dalla posizione salvata prima del riavvio. Con il force-stop
      lo scarto era di sette millisecondi. Buffering di 6 s a rete fredda
      contro 1,4 s a rete già stabilita.
- [x] Cronologia e avanzamento durante la stessa prova: un brano ascoltato
      oltre la soglia finisce in «Ascoltati di recente», e a fine traccia la
      coda avanza da sola al brano seguente.

### Verificato il 22 agosto 2026

- [x] 25 test, typecheck, ESLint, Prettier ed Expo Doctor 21/21 passano.
- [x] `npm run doctor` verifica Linux/Windows, Node, JDK 17, SDK 36,
      Build-Tools 36.0.0, ADB, dipendenze e Client ID Jamendo.
- [x] `npm run build:personal` completa prebuild, Android Lint, bundle
      standalone, R8 e APK da 52.640.322 byte su Linux.
- [x] La firma personale persistente è diversa dall'identità ufficiale; la
      pipeline verifica firma, certificato e presenza del bundle JS.
- [x] Screenshot con artwork reali sostituiti da contenuti dimostrativi
      originali; documentazione source-only, Windows, Codex e Claude aggiunta.
- [x] Build manuale completa su GitHub Actions (`Verify personal build`,
      [run 32597197344](https://github.com/KairosIta/Spivra/actions/runs/32597197344))
      passata su `ubuntu-latest` in circa 21 minuti e su `windows-latest` in
      circa 38, dopo il primo push pubblico.

### Verificato il 7 agosto 2026

- [x] `npm run typecheck` passa.
- [x] Smoke live Audius + Jamendo passa: trending, ricerca, paginazione,
      artista, album Jamendo, federazione, alternanza e 13 generi.
- [x] Campione stream: Audius **5/5** vivi; Jamendo **4/5** vivi; tutti gli
      stream vivi supportano richieste `Range`.
- [x] Git contiene uno storico e un remote `origin`.
- [x] README, guida sviluppatori, MIT e note sui contenuti terzi sono presenti.

### Verificato il 10-11 agosto 2026 sul worktree locale

- [x] Ventuno test unitari passano: validazione della libreria, preferenze
      playback, migrazione dei vecchi repeat, cursore federato e identità di
      firma della release.
- [x] Typecheck, ESLint, Prettier ed Expo Doctor 20/20 passano.
- [x] Smoke live completo: Audius 5/5 e Jamendo 4/5 stream vivi, tutti con
      `Range`; federazione funzionante, 12 generi alimentati da entrambe le
      sorgenti e Hip-Hop oggi disponibile solo da Audius.
- [x] APK release con R8/resource shrinking da **52.653.176 byte**, ABI
      `arm64-v8a` + `armeabi-v7a`, firma `CN=Onda` RSA 4096 e schema APK v2.
- [x] Android Lint dell'app passa con **0 errori e 0 warning** dopo la triage
      dell'11 agosto; resta un'esclusione temporanea e dichiarata dei task
      `lintAnalyzeRelease` di Worklets/Reanimated, che fanno crashare il motore
      Lint su `build.gradle.kts` prima di produrre segnalazioni.
- [x] Pipeline `npm run release:android` provata end-to-end su snapshot Git
      pulito: preflight, test, prebuild, Lint, R8, firma, confronto certificato,
      ABI e archiviazione di APK/mapping/manifest completati. Il test ha prodotto
      un APK da **52.654.226 byte** con certificato Onda atteso.
- [x] Clone pulito da GitHub al commit `c093ec7`: `npm ci`, 20 test originari,
      typecheck, ESLint, Prettier, Expo Doctor 20/20 e prebuild Android senza
      `.env` completati; worktree del clone rimasto pulito.
- [x] Backup offline della firma creato su volume separato `ONDA_BACKUP` come
      archivio GPG AES-256. Decifratura, confronto byte-per-byte e
      `npm run verify:signing` sulla copia ripristinata passano; l'archivio
      persiste dopo remount con SHA-256
      `ddb43f42a6d669e14208178d68046294e6f7534b625a3ab7494653a713c85605`.

Le prove device complete del 5 agosto non sono ancora state ripetute in ogni
scenario sull'APK dell'11 agosto. Il nuovo artefatto non è quindi un candidato
pubblico collaudato.

### Verificato il 10-11 agosto 2026 su Motorola Edge 50 Neo, Android 16

- [x] Upgrade release con `adb install -r`: firma accettata, data della prima
      installazione invariata al 5 agosto e cronologia/libreria conservate.
- [x] Quattro cold start standalone fra 247 e 315 ms; catalogo federato e artwork
      caricati senza eccezioni JavaScript o crash nativi.
- [x] Riproduzione, pausa/play, successivo, coda da 12 brani, background e
      dieci secondi a schermo realmente spento verificati via media session.
- [x] Slider e tempi di player/mini-player aggiornati ogni mezzo secondo: sul
      device il tempo passa da 2:09 a 2:16 e si azzera a 0:01 cambiando brano.
- [x] Qualità audio, shuffle senza riavvio del brano e timer da 15 minuti con
      countdown/annullamento confermati manualmente.
- [x] Notifica Media3 con artwork, metadati e tre controlli verificata nello
      storico. La patch usata allora non è più distribuita; resta da ripristinare
      l'apertura diretta tramite API pubblica o autorizzazione RNTP.
- [x] Dati locali e catalogo tornano dopo `am force-stop` e cold start.
- [x] APK dell'11 agosto installato in-place; rotazione orizzontale funzionante,
      schermata Scopri integra e nessun crash o errore React Native nei log.

Restano manuali il timer sotto Doze prolungato, la coda durante lo shuffle,
TalkBack e gli scenari di rete/accessibilità della checklist completa.

### Evidenza device/build del 5 agosto 2026

- [x] Typecheck, Expo Doctor 20/20, build release con R8/resource shrinking e
      Android Lint senza issue.
- [x] APK da **52.130.403 byte**, ABI `arm64-v8a` + `armeabi-v7a`, certificato
      `CN=Onda`, RSA 4096 e schema APK v2.
- [x] Debug su Motorola Edge 50 Neo, Android 16: catalogo, seek, background,
      notifica, schermo spento, tasti media, preferiti/cronologia e pagine
      artista/album funzionanti.
- [x] Release standalone: cold start misurato a 303 ms, catalogo federato,
      primo stream in `PLAYING`, metadati e coda da 40 brani.
- [x] Contrasto principale misurato: testo 16.41:1, secondario 6.21:1,
      accento 10.38:1; release senza cleartext HTTP.

Queste prove device non sono state ripetute il 7 agosto. TalkBack, consumi e
trasferimento D2D reale restano aperti; percorso release e restore legacy sono
stati verificati successivamente.

### Verificato l'11 agosto 2026 su AVD Android 11/API 30

- [x] Immagine Google APIs x86_64 e AVD `onda_api30` creati per esercitare il
      ramo legacy `fullBackupContent`, distinto dalle regole Android 12+.
- [x] Release temporanea x86_64 firmata col certificato Onda; APK verificato con
      `allowBackup=false`, `fullBackupContent` e `dataExtractionRules` presenti.
- [x] Con Backup Manager attivo e transport locale, un marker sintetico nei dati
      dell'app non viene acquisito: `backupnow` risponde `Backup is not allowed`.
- [x] Dopo disinstallazione e reinstallazione il marker resta assente; il restore
      manuale del set locale segnala `restoreStarting: 0 packages` e non crea
      dati. AVD spento ordinatamente e conservato per regressioni future.

---

## Voci chiuse della roadmap

### P0 — Prima di una release binaria ufficiale

- [x] **Rendere la build di distribuzione fail-closed.** Il comando unico
      controlla worktree, ambiente, API, keystore e proprieta', mentre Gradle
      blocca direttamente una release priva di credenziali. Il fallback debug
      richiede `ONDA_ALLOW_DEBUG_RELEASE=1` ed e' escluso dalla pipeline di
      distribuzione. Package e impronta pubblica del certificato Onda sono ora
      fissati in `release/identity.json`; `npm run verify:signing` controlla
      anche una chiave ripristinata senza creare un APK.
      **Done:** un comando di distribuzione fallisce se manca il keystore, una sua
      proprietà o la configurazione API; il fallback debug resta disponibile solo
      con un flag locale esplicito e non può produrre un artefatto pubblicabile.

- [x] **Aggiungere uno splash Onda.** Il plugin ufficiale usa il marchio Onda
      sullo stesso sfondo scuro della UI, con risorse native normal/night e una
      correzione API-safe riproducibile nel prebuild. Verificato sulla release
      firmata Android 16 in tema chiaro/scuro, sul display del telefono e in una
      configurazione tablet virtuale; il dispositivo e' stato poi ripristinato.
      **Done:** splash scuro coordinato al brand, senza salto cromatico, verificato
      in release su tema chiaro/scuro e più form factor.

- [x] **Verificare repository e backup.** Account, copyright e remote sono
      allineati a `KairosIta`. Clone/bootstrap/prebuild puliti da GitHub sono
      provati al commit `c093ec7`; la chiave locale coincide con l'impronta
      pubblica attesa. La copia offline cifrata di keystore, properties e
      identità pubblica è stata decifrata, confrontata e verificata con
      `keytool`, poi il supporto è stato smontato e spento logicamente.
      **Done:** clone pulito riproducibile, restore provato e keystore recuperabile
      da backup offline.

### P1 — Affidabilità del prodotto

#### Riproduzione e rete

- [x] **Classificare gli errori stream senza consumare la coda.** Il budget di
      salti è ora per fallimenti _consecutivi_ e si ricarica su `IsPlayingChanged`
      (`playbackPolicy.ts`, cinque test); prima era per processo, quindi dopo tre
      salti sparsi la coda restava bloccata. Dal 10 settembre 2026 un errore
      di rete riprova da solo tre volte (2, 5 e 10 secondi,
      `NETWORK_RETRY_DELAYS_MS`) prima di lasciare l'avviso con Riprova; i
      tentativi si azzerano quando il player torna a suonare. **Verificato su
      device**: in modalità aereo tre skip di fila arrivano a un brano non
      precaricato, il logcat riporta `[player] network: Source error` e il
      player resta in buffering; tornata la rete entro il secondo tentativo
      il brano parte da solo, senza toccare Riprova. Nota per chi ripete la
      prova: un solo skip non basta, ExoPlayer precarica il brano seguente.
      **Done:** retry/backoff per rete, skip solo per stream definitivamente morto
      e test device togliendo la rete a metà brano.

- [x] **Richiedere il permesso notifiche al momento giusto.** Fatto il 10
      settembre 2026. La richiesta parte al primo play (`useQueue.playList`,
      `playerCommands.togglePlayback`), una volta per avvio; le regole stanno
      in `services/notificationPolicy` (testate), lo stato in
      `store/notificationPermission`, riletto a ogni ritorno in primo piano.
      Il player mostra «Notifiche disattivate: niente controlli nella
      schermata di blocco» con «Consenti» finché il sistema chiede ancora e
      «Impostazioni» quando è bloccato. **Verificato su Motorola Edge 50 Neo,
      Android 16**: permesso revocato via `pm revoke`, nessuna finestra
      all'avvio, finestra al play con la musica già partita; negato → avviso
      con Consenti; Consenti riapre la finestra; negato di nuovo → Android
      blocca e il tasto diventa Impostazioni, che apre la pagina dell'app;
      concesso da lì e tornati indietro l'avviso sparisce e la notifica media
      compare.

- [x] **Completare il collaudo della paginazione dopo un guasto parziale.**
      **Chiusa il 10 ottobre 2026.** Implementata il 9: il cursore e' per
      sorgente (`SourceCursor` in `services/sources/federation.ts`). Prima
      l'offset era uno solo e una sorgente caduta lo fermava per tutte: con
      Jamendo giu' a lungo ogni scroll richiedeva ad Audius la stessa pagina e
      l'elenco restava ai primi venti brani. Ora chi risponde avanza, chi cade
      richiede la sua stessa pagina alla volta dopo e, quando torna, riparte da
      dove era. Test deterministici con sorgenti finte: Jamendo giu' per sempre
      (Audius arriva in fondo), Jamendo giu' e poi di nuovo su (75 brani su 75,
      nessun doppione, ordine del catalogo), artista con una richiesta caduta.
      La migrazione 2 → 3 toglie dalla cache su disco gli elenchi salvati con
      l'offset unico. **Verificato su device il 10 ottobre 2026** (Motorola
      Edge 50 Neo, Android 16, build della PR #30 con un Client ID Jamendo
      volutamente sbagliato): l'avviso «Jamendo non risponde» compare e resta
      visibile, e lo scroll di «Di tendenza» va oltre i primi venti brani con
      le pagine di Audius. Il rientro di Jamendo dopo il guasto resta coperto
      dal test deterministico.
      **Done:** cursore per sorgente o retry reale dello stesso offset, nessun buco
      o duplicato, stato corrente del banner e test deterministico caduta/rientro.

#### Dati locali

- [x] **Versionare, validare e migrare MMKV.** Fatto il 10 settembre 2026.
      `services/storageSchema` (puro, quattro test) tiene la versione in
      `schema.version`: dati senza versione valgono 1, telefono vuoto parte
      alla corrente; prima di migrare ogni chiave nota va in `backup.*` e
      una migrazione che lancia ripristina tutto senza avanzare; una
      versione più nuova non si tocca; un valore illeggibile finisce in
      `quarantine.*` invece di sparire. Prima migrazione reale (1 → 2): il
      repeat numerico su disco diventa `off/one/all`. Test: da 1 a 2 con
      backup, idempotenza, dato troncato, versione più nuova, quarantena.
      **Verificato su device**: primo avvio della build con dati vecchi
      scrive `[storage] schema 1 → 2` nel logcat e libreria e cronologia
      restano intatte (2 preferiti, 86 recenti); al secondo avvio nessuna
      migrazione.

- [x] **Aggiungere export/import della libreria.** Fatto il 30 agosto 2026.
      `src/store/libraryExport.ts` costruisce e rilegge un JSON `onda.library`
      versionato (`EXPORT_VERSION = 1`, rifiuta versioni future); il merge e'
      additivo — unione di preferiti, playlist e cronologia, i metadati locali
      vincono sui brani gia' noti — e `previewImport` conta i delta reali, non
      il contenuto del file. Il trasporto sta in `src/services/libraryBackup.ts`
      (expo-file-system per scrivere e scegliere, expo-sharing per consegnare).
      Collaudato in release sul dispositivo: import di un file da
      `/sdcard/Download` con anteprima corretta, condivisione dell'export senza
      `FileUriExposedException` e reimport idempotente che dichiara «Il file non
      aggiunge niente: e' gia' tutto in libreria» con il pulsante disattivato.
      Le due permission di storage che `expo-file-system` dichiara nel proprio
      manifest restano fuori dal merged manifest grazie a `blockedPermissions`.
      Il round trip e' stato chiuso il 30 agosto 2026 su un export reale: il
      file riletto da `parseExport` conserva conteggi e integrita' referenziale,
      riesportarlo da' lo stesso stato e reimportarlo non aggiunge nulla.
      Sempre il 30 agosto e' stato aggiunto `saveLibrary`, che scrive nella
      cartella scelta con `Directory.pickDirectoryAsync` senza dipendenze nuove:
      prima l'unica uscita era la share sheet, e su un telefono senza gestore
      file ogni destinazione era un'app che portava la libreria fuori.
      La voce sopra, le migrazioni versionate dello schema, è chiusa il 10
      settembre 2026.

- [x] **Registrare una riproduzione reale, non una transizione.** La cronologia
      viene aggiornata appena cambia media item. Dal 9 settembre 2026 la
      posizione viene salvata e ripristinata (vedi «Ripresa dell'ascolto») e la
      striscia di Scopri si chiama «Ascoltati di recente», che è quello che
      mostra davvero. Dal 10 settembre 2026 la cronologia si aggiorna al
      tick di progresso quando si supera la soglia di `services/historyPolicy`
      (trenta secondi, o metà se il brano dura meno di un minuto), una volta
      per brano; il catalogo volatile viene avvisato subito al cambio di
      brano e di nuovo alla soglia, dal media item. **Verificato su device**:
      brano saltato dopo 8 s assente dai recenti, il seguente ascoltato 48 s
      in testa.
      **Done:** registrazione dopo una soglia di ascolto.

#### Navigazione e correttezza UI

- [x] **Validare tutte le route.** Fatto il 10 settembre 2026. `utils/routes`
      (testato) accetta solo `favorites`/`history` come raccolta e un id
      singolo non vuoto per artista e album; il resto mostra «Raccolta
      sconosciuta», «Artista/Album non indicato». Un URL che non corrisponde
      a nessuna route apre `app/+not-found.tsx` («Pagina non trovata», con
      «Torna a Scopri» via `router.navigate`, che non azzera lo stato dei
      tab) al posto della «Unmatched Route» di Expo. **Verificato su device**
      con `am start -d onda://collection/bogus`, `onda://artist/audius/%20`,
      `onda://album/jamendo/` e `onda://nothing/here`.

- [x] **Separare errori e contenuto vuoto per artista/album.** Fatto il 10
      settembre 2026. A lista vuota parla solo lo stato vuoto: con un errore
      di profilo o di lista mostra «Non sono riuscito a caricare
      l'artista/l'album» e un solo Riprova che rilancia ciò che è caduto;
      con dei brani a schermo gli errori si dicono in testa con `ErrorNotice`,
      ciascuno con il suo Riprova (anche `albumInfo`, prima muto).
      **Verificato su device** con id inesistenti su Audius e Jamendo.

- [x] **Paginare gli album Jamendo.** Risolto il 30 agosto 2026. `albumTracks`
      chiede pagine da 200 — il massimo che l'API accetta — finché non ne torna
      una corta, con un tetto di 10 pagine perché una risposta anomala non
      diventi un ciclo di richieste. La schermata album non passa più
      `limit: 100`: era quel parametro a troncare in silenzio. L'ordine si
      calcola su tutte le pagine insieme (`orderAlbum`) e non pagina per pagina,
      altrimenti la traccia 3 arrivata nella seconda richiesta finirebbe dopo la 200. Deduplica per id, perché con offset fisso una traccia rimossa fra due
      richieste fa ripresentare la successiva. Quattro test coprono 250 tracce su
      tre pagine, la sovrapposizione, le tracce senza stream e le posizioni
      mancanti. **Verificato sull'API vera** lo stesso giorno con l'album
      Jamendo 87675 («LISTEN UP ANTHOLOGY», 93 tracce): `dumpsys media_session`
      riporta `size=93` e la schermata Coda dichiara «92 brani dopo questo»
      nell'ordine del disco. Con il vecchio `limit: 100` un album da 93 passava
      per caso; oltre le 100 tracce veniva troncato senza dirlo.

- [x] **Formattare correttamente durate oltre un'ora.** Risolto il 30 agosto 2026. Il campo ore compare solo quando serve: `3:07` resta `3:07`, mentre
      `7525` diventa `2:05:25` e le due tracce del trending Audius passano da
      `61:51` e `70:01` a `1:01:51` e `1:10:01`. Oltre l'ora i minuti passano a
      due cifre, altrimenti `1:5:09` sarebbe ambiguo. Due test coprono il
      confine dei 3600 secondi, il troncamento dei decimali e `NaN`/infiniti.
      **Verificato a schermo** lo stesso giorno su Android 16: cercando «Enough
      Records Radio Show» la lista mostra `2:00:00` e `1:59:59` accanto a `28:04`
      e `6:19`, e il player del brano da due ore stampa `0:22` / `2:00:00` senza
      che nessuna riga vada a capo.

#### Accessibilità e layout

- [x] **Correggere la safe area della Coda.** Risolto il 30 agosto 2026. La
      coda è una modale sopra lo Stack e il `SafeAreaView` radice copre solo il
      bordo alto, quindi il fondo se lo paga da sé come già fa il player.
      L'inset va nel `contentContainerStyle` della lista e non sullo schermo:
      messo sullo schermo la lista smetterebbe di scorrere sotto la navigation
      bar e l'ultima riga resterebbe comunque irraggiungibile con la X di
      rimozione. **Verificato a schermo** lo stesso giorno su Android 16 con
      navigazione a tre pulsanti: in fondo a una coda da 93 brani l'ultima riga
      e la sua X restano interamente sopra la barra di sistema.

- [x] **Rendere il player responsivo.** Fatto il 10 settembre 2026.
      `services/playerLayout` (testato) ricava la misura della copertina da
      quel che resta dello schermo tolti insets, parte fissa e parte di
      testo scalata con `fontScale`; sotto i 160 dp la copertina resta al
      minimo e il pannello diventa scorrevole. Sul Motorola (427×949 dp)
      la copertina passa da 379 a 355 dp. **Verificato su device**: a
      360×640 dp (`wm size` + `wm density 160`) copertina da 160 dp e
      controlli e licenza raggiungibili scorrendo; a font scale 2.0 tutto
      entra senza scorrere. Restano 1.3 e 1.5, che stanno in mezzo.

- [x] **Alzare il contrasto dei metadati piccoli.** Fatto il 10 settembre
      2026: le sigle AUD/JAM usano `textMuted` pieno a 11 dp invece del 60% a
      10 dp. `#8B94A7` su `#0E1116` misura circa 6.2:1 (prima 3.0:1) e resta
      sopra 4.5:1 anche su `surface`. Verificato a schermo che le sigle si
      leggono nelle righe di Cerca.

### P2 — Qualità e manutenzione

#### Prestazioni e rete

- [x] Tetto di 500 voci sul catalogo volatile `session`, con sfratto del più
      vecchio e reinserimento in coda a ogni accesso in scrittura: prima cresceva
      per tutta la vita del processo. Sfrattare è sicuro perché ciò che l'utente
      salva sta anche in `state.tracks`, dove `resolve` ricade.

#### Test e toolchain

- [x] CI Ubuntu/Windows con `npm ci`, test, typecheck, ESLint, Prettier, Expo
      Doctor e prebuild; workflow manuale separato per la build personale
      completa. Lo smoke live resta locale perché usa un Client ID personale.

- [x] Comando release riproducibile collaudato end-to-end: imposta l'ambiente,
      rifiuta un worktree sporco, esegue prebuild/build/firma/verifica e archivia
      APK, mapping R8 e manifest con hash, certificato, ABI e commit.

- [x] Patch RNTP e `patch-package` rimossi dal repository pubblico. L'apertura
      diretta dal tap resta sospesa finché esiste un'API pubblica o
      un'autorizzazione del fornitore.

- [x] Advisory npm transitivi risolti con aggiornamenti Expo compatibili e
      override Metro 0.84.5 verificato da Expo Doctor e build, senza
      `audit fix --force`; `npm audit` riporta zero vulnerabilità.

- [x] Svuotare la cache di Metro prima del bundle nella build personale e in
      quella di release. La cache delle trasformazioni (`metro-cache` in
      `os.tmpdir()`) conserva i valori `EXPO_PUBLIC_*` già scritti nel codice:
      chi corregge il Client ID Jamendo in `.env` e ricompila può ritrovarsi
      nell'APK quello vecchio, senza nessun avviso. Confermato il 10 ottobre
      2026 su una build reale (registro dei collaudi).
      **Done:** gli script svuotano la cache, o passano `--reset-cache`, prima
      del bundle, e una build dopo un cambio di `.env` porta il valore nuovo.
      **Chiusa il 10 ottobre 2026**, senza svuotare la cache:
      `metro.config.js` estende la configurazione di Expo e mette in
      `cacheVersion` un'impronta dei valori `EXPO_PUBLIC_*`
      (`scripts/metro-cache-version.cjs`, quattro test). La cache si rinnova
      solo quando quei valori cambiano e la cartella condivisa con gli altri
      progetti resta intatta. Riprodotto prima con due `expo export` di fila,
      il secondo con il valore del primo, e verificato dopo sulla pipeline
      vera (baseline del 10 ottobre).

#### Esperienza e identità

- [x] Correggere apostrofi ASCII e copy italiano (`e'`, `piu'`, `Modalita'`),
      uniformando tono e plurali. Fatto il 10 settembre 2026 per tutto il
      testo visibile ed etichette di accessibilità (uno scanner delle
      stringhe non trova più accenti ASCII); i commenti nel codice restano
      ASCII di proposito.

- [x] Sostituire il toast da 550 ms con snackbar accessibile da 2–4 secondi.
      Fatto il 10 settembre 2026: il menu contestuale chiude subito e
      riferisce l'esito a `TrackList`, che mostra la `Snackbar` da quattro
      secondi sopra il mini-player con un'azione utile («Coda» per gli
      accodamenti, «Annulla» per i preferiti, «Apri» per le playlist).
      **Verificato su device**: «Accodata · Coda» apre la Coda con il brano
      in fondo.

- [x] Aggiungere undo o conferma per “Svuota i successivi”. Snackbar da
      quattro secondi con Annulla (`components/Snackbar.tsx`), annunciata a
      TalkBack; **verificata su device il 9 settembre 2026** (Annulla rimette
      i 19 brani). Il toast del menu contestuale è sostituito, vedi sopra.

### Checklist device

- [x] Permesso notifiche: concedi, nega, nega definitivamente e riabilita da
      Impostazioni. Verificato il 10 settembre 2026, vedi P1.
- [x] Upgrade `adb install -r` fra release con stessa firma e dati conservati.
- [x] Sprint «continuità» del 9 settembre 2026. Ripresa con `am force-stop`,
      togliendo l'app dai recenti e dopo un riavvio del telefono: verificato
      il 10 settembre 2026, vedi la baseline. Il traffico nullo prima del play
      è misurato, non dedotto.

---

## Completato e da non regredire

- [x] Dipendenze allineate a Expo SDK 57 e versioni riproducibili con lockfile.
- [x] Migrazione dal vecchio `react-native-track-player` a `@rntp/player` 5.8.
- [x] Icona Onda legacy/adaptive/monochrome al posto dell'icona predefinita.
- [x] Firma e shrinking release conservati in un config plugin rigenerabile.
- [x] Modello unificato `Track`, UID `source:id` e registro delle sorgenti.
- [x] Caduta totale della federazione distinta dalla fine del catalogo.
- [x] Errori Android di rete ridotti a messaggi leggibili e deduplicati.
- [x] Entità HTML Jamendo decodificate in un solo punto.
- [x] Tracce Audius gated/non riproducibili filtrate prima della UI.
- [x] Artwork lista/player separati nel modello.
- [x] Error boundary radice con retry del render e stack solo in debug.
- [x] Licenza MIT per codice/documentazione e separazione esplicita dei
      contenuti e marchi di terze parti.
