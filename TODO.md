# Roadmap di Spivra

Ultimo aggiornamento il **26 dicembre 2026**, con lo stato di rete nativo per React Query, il pull-to-refresh, i messaggi di errore distinti, le thumbnail leggere, l'ordine shuffle reale in Coda/Prossimo e il timer di spegnimento a fine brano.

Qui restano le voci aperte. Le prove datate (la baseline) e le voci chiuse,
ciascuna con la sua evidenza, stanno nel
[registro dei collaudi](docs/VERIFICATION_LOG.md): sono la memoria di cosa è
stato verificato e come, e la base per non regredire.

Questa non è una lista di idee generica: descrive ciò che Spivra offre oggi e
il lavoro necessario per mantenere pubblico il sorgente e, separatamente,
arrivare a un'eventuale release binaria affidabile.

## Come leggere questa roadmap

- **P0** — blocca una distribuzione pubblica o la sua riproducibilità;
- **P1** — protegge riproduzione, dati, accessibilità e fiducia dell'utente;
- **P2** — migliora qualità, prestazioni e manutenzione;
- **P3** — introduce nuove capacità di prodotto.

Stati usati:

- `[x]` completato e verificato con la prova indicata;
- `[ ]` da fare;
- **Implementato, da collaudare** significa che il codice esiste, ma manca
  ancora una prova proporzionata al rischio su una build reale;
- **Collaudato in parte** significa che una build reale ha confermato il
  comportamento principale, e la voce dice cosa resta da provare.

Una voce si chiude soltanto quando è soddisfatto il relativo **Done**; chiusa,
passa nel registro dei collaudi con la sua prova.

---

## Cosa offre Spivra oggi

### Scoperta e navigazione

- [x] Catalogo federato Audius + Jamendo, alternato invece che concatenato.
- [x] Trending, 13 filtri per genere e scroll infinito.
- [x] Ricerca federata con debounce e paginazione.
- [x] Ordinamento per titolo, artista e versione, con durata selezionabile.
      **Playlist da questo brano** propone fino a cinque corrispondenze della
      durata scelta. Il collaudo del 22 novembre è nel registro.
- [x] Risultati parziali se cade una sola sorgente; errore recuperabile con
      **Riprova** se cadono entrambe.
- [x] Pagine artista su Audius e Jamendo, con biografia/dettagli quando
      disponibili.
- [x] Pagine album Jamendo con ordine delle tracce; Audius non espone album
      navigabili in modo abbastanza affidabile per mostrarli.
- [x] Home a sezioni con il carosello «In ascesa questa settimana» (trending
      settimanale Audius e `popularity_week` Jamendo), «Riprendi da qui»,
      «Voci nuove» (trending underground Audius e ultime uscite Jamendo),
      griglia dei generi e trending federato. Le vetrine consultano le sorgenti
      che implementano `spotlight`. Sul Motorola Edge 50 Neo con Android 16
      sono stati verificati i due cataloghi nelle vetrine il 9 settembre e
      lo swipe del nuovo carosello il 16 novembre 2026. Le prove in dettaglio
      sono nel registro dei collaudi.
- [x] Ricerca di artisti e album oltre ai brani, con le ultime otto ricerche
      da rifare con un tocco. Il 9 settembre 2026 «love» ha mostrato artisti
      di entrambe le sorgenti, album Jamendo e brani. Il tocco su un artista
      ha aperto la sua pagina. Il 22 novembre sul Samsung è stata riaperta
      una ricerca recente con l'intervallo originale, anche quando la durata
      esatta lasciava risultati solo in **Artisti e album**. La prova è nel
      [registro dei collaudi](docs/VERIFICATION_LOG.md).
- [ ] Apertura senza attese: trending, pagine artista e album consultate di
      recente tornano da disco prima del primo render e si rinfrescano in
      background. **Implementato il 9 settembre 2026, da collaudare**: la cache
      di React Query si disidrata su MMKV (`src/services/queryClient.ts`),
      potata alle trenta query più fresche, due pagine per elenco e tre giorni
      (`queryPersistenceSchema.ts`, quattro test); la ricerca resta fuori. Al
      ritorno in primo piano le query scadute si rinfrescano da sole. Dal 9
      ottobre 2026 la migrazione dello storage 2 → 3 scarta una volta gli
      elenchi salvati con l'offset unico, che non sapevano da dove riprendere.
      Dal 10 ottobre 2026 i dati Audius non vanno su disco, perché i loro
      termini API ammettono solo una cache di sessione. Profili e album Audius
      restano fuori; gli elenchi federati tornano con i soli brani Jamendo e si
      ricaricano subito (`SESSION_ONLY_SOURCES`, tre test), e la migrazione
      3 → 4 toglie i dati salvati prima, anche dal backup. Collaudato il 10
      ottobre 2026 su device (vedi il registro dei collaudi): migrazione
      eseguita sui dati esistenti, vetrina riaperta a rete spenta con i soli
      brani Jamendo e completa con la rete.

### Radio in diretta

- [x] Dieci emittenti italiane in evidenza in **Scopri › Radio in diretta**
      (m2o, Radio Ibiza, Radio Italia, Virgin Radio, RTL 102.5, RDS, Radio
      Deejay, Radio 105, Rai Radio 1 e Radio Capital), identificate da UUID
      stabili anche quando cambia l'URL dello stream, con le grafiche
      ufficiali caricate dai siti delle emittenti. La ricerca per nome o
      genere consulta il catalogo comunitario Radio Browser e le stazioni
      preferite restano salvate sul telefono. Collaudato il 22 novembre 2026
      sul Galaxy A13: grafiche delle dieci emittenti visibili, griglia a due
      colonne al 100% e a una al 160% di scala del testo, cuore con
      bersaglio da 48 × 48 dp, salvarlo non avvia la diretta, la ricerca
      «jazz» mostra le stazioni del catalogo. La prova è nel
      [registro dei collaudi](docs/VERIFICATION_LOG.md).
- [x] Riproduzione delle dirette in HLS o MP3 con pausa e ripresa dai
      controlli Android, persistenza a schermo spento, riavvio automatico
      dopo un errore di rete e titolo del brano in onda dai metadati ICY/ID3.
      In modalità radio niente seek, shuffle o ripetizione
      (`MEDIA_TYPE_RADIO_STATION` nel modulo Media3). Collaudato il 22
      novembre 2026 sul Galaxy A13: tutte le dieci dirette in riproduzione,
      pausa e riavvio di RTL 102.5 dai controlli, a schermo spento la
      sessione resta attiva, senza Wi-Fi l'errore compare dopo circa 12 s e
      la diretta riparte da sola dopo circa 24 s dal ritorno della rete. La
      prova è nel [registro dei collaudi](docs/VERIFICATION_LOG.md).
- [x] **Riprendi la mia coda**: durante una diretta la coda musicale resta
      consultabile e accodabile, viene parcheggiata con la posizione di
      ascolto (`interruptedByRadio`) e torna al brano e al secondo esatti.
      Collaudato il 22 novembre 2026: durante m2o il pulsante riportava al
      brano precedente a 0:57 su 3:06. La prova è nel
      [registro dei collaudi](docs/VERIFICATION_LOG.md).

### Riproduzione

Il primo collaudo del backend Media3, il 13 ottobre 2026, conferma upgrade
con Libreria conservata, ripristino della coda, play/pausa, seek, cambio
traccia, comandi media Android in background, apertura del player dal
tap sulla notifica, recupero automatico della rete a schermo spento,
esaurimento dei tre retry, Riprova manuale e pausa durante il recupero
(registro dei collaudi).
Il 17 novembre 2026 il Desktop Head Unit ha mostrato Spivra, aperto Preferiti
e Playlist e riprodotto un brano scelto dalla playlist. Play, pausa e il
comando Bluetooth di pausa sono verificati su Media3. Restano i casi aperti
nella checklist, compresi il focus audio, la coda, shuffle e ripetizione.

- [x] Player nativo Android con play/pausa, seek, precedente e successivo.
- [x] Riproduzione in background, media session, notifica, lock screen e
      comandi media.
- [x] Coda unica fra le sorgenti: riproduci elenco, riproduci dopo, accoda,
      passa a una traccia, rimuovi e svuota i successivi.
- [x] Repeat off/traccia/coda persistito.
- [x] Shuffle nativo sulla coda corrente. **Collaudato il 30 agosto 2026 sul
      backend precedente**, Android 16: il toggle attiva davvero l'ordine casuale — dopo _Peak_ il
      player è passato all'indice 8, non all'1 — la traccia corrente resta al suo
      posto e la preferenza sopravvive a `force-stop`.
      La schermata **In coda** mentiva: mostrava l'ordine della timeline
      dichiarando «31 brani dopo questo» e attenuando 8 brani come già ascoltati
      quando ne era stato riprodotto uno solo, cioè inventando una cronologia mai
      avvenuta. Chiuso lo stesso giorno con la seconda alternativa del criterio:
      mostrare l'ordine vero non era possibile, perché RNTP teneva la permutazione
      in un `playOrder` privato e non esponeva alcun accessore su nessun backend —
      `isShuffleEnabled` diceva soltanto se era attivo. Quindi la schermata lo
      dichiara: sottotitolo «N brani in coda · ordine casuale», riga in accento
      «L'elenco è l'ordine originale: il prossimo brano non è quello sotto»,
      nessuna attenuazione delle righe sopra quella attiva, e l'azione passa da
      «Svuota i successivi» a «Svuota da qui in giù», che è quello che fa davvero
      quando l'ordine di ascolto è ignoto. La decisione sta in `describeQueue`
      (`src/utils/queueSummary.ts`), modulo puro con cinque test.
      **Verificato a schermo** sullo stesso brano attivo (_БЛЮЗ_, indice 2 di
      93): con lo shuffle le due righe sopra restano a piena luminosità e compare
      l'avvertenza; senza, tornano attenuate e il sottotitolo dice «90 brani dopo
      questo».
      Nota: il pulsante **Casuale** delle raccolte è un meccanismo diverso —
      mescola l'array prima di caricarlo, quindi la coda canonica è già l'ordine
      di ascolto e lì non c'era niente da correggere. I commenti in
      `src/store/playback.ts` e `src/utils/shuffle.ts` che dichiaravano «RNTP non
      ha uno shuffle nativo» erano rimasti indietro e sono stati riscritti.
- [x] Ordine vero dello shuffle nella Coda e nella riga «Prossimo». Con RNTP
      non si poteva leggere; Media3 lo tiene nella `Timeline` (primo e
      successivo con lo shuffle acceso). **Collaudato il 26 dicembre 2026**
      su Motorola Edge 50 Neo, Android 16: `PlayOrder.kt` e `getPlayOrder()`
      in `modules/onda-player` espongono la permutazione reale dalla `Timeline`;
      `useUpNext` / `describeUpNext` nominano il vero brano successivo anche in
      shuffle e `app/queue.tsx` mostra l'ordine reale con attenuazione dei
      brani passati e «Svuota i successivi» sugli indici canonici giusti
      (riordino a maniglia nascosto con shuffle attivo). La prova è nel
      [registro dei collaudi](docs/VERIFICATION_LOG.md).
- [x] Timer di spegnimento nativo da 15 a 90 minuti. **Collaudato il 30 agosto
      2026 sul backend precedente**, Android 16 in Doze profondo (`deviceidle force-idle`, batteria
      simulata scollegata, schermo spento): armato alle 11:36:19 su 15 minuti, un
      campionamento ogni 30 secondi ha visto `PLAYING` con `doze=IDLE` per
      ventinove volte di fila e `PAUSED` alle 11:51:19, cioè a 15:00 esatti. La
      pausa è nativa e Doze non la sposta. Al risveglio il player era coerente:
      luna tornata inattiva e nessuna etichetta «Pausa tra N min» residua.
      L'unica cosa non osservabile è la coerenza della UI _durante_ Doze, perché
      `endsAt` lo azzera un `setTimeout` JS che il sistema differisce: a schermo
      spento però non c'è UI da leggere, e al risveglio i timer vengono smaltiti
      prima che la schermata torni visibile.
- [ ] Ripresa da Bluetooth o dalla scheda multimediale di sistema dopo la
      chiusura del processo. Media3 la offre con un `MediaButtonReceiver` e
      `onPlaybackResumption`, che restituisce coda e posizione salvate; oggi
      il receiver non c'è e un tasto play a processo morto non fa niente.
      **Done:** play dalle cuffie e dalla scheda di sistema dopo un riavvio,
      senza aprire Spivra, con il brano e la posizione salvati.
- [x] Ripresa dell'ascolto all'avvio: coda e posizione nel brano sopravvivono
      alla chiusura dell'app e il mini-player riparte da dove era, in pausa,
      senza aprire lo stream né mostrare la notifica finché non si preme play.
      **Collaudato il 9 e il 10 settembre 2026** con `am force-stop` e dopo un
      riavvio del telefono: zero byte di rete prima del play e ripresa a due
      millisecondi dalla posizione salvata (registro dei collaudi). La coda si
      fotografa
      su MMKV a ogni transizione e cambio coda, anche dal gestore headless, in
      una finestra di 200 brani intorno a quello attivo; la posizione arriva dal
      timer nativo di posizione del player ogni cinque secondi e alla pausa, più
      un salvataggio all'uscita dall'app. All'avvio la coda resta «in attesa»
      (`src/store/session.ts`) e il player nativo la riceve al primo play, skip,
      accodamento o apertura della Coda. Nove test coprono finestra,
      validazione, scadenza a trenta giorni e la regola dei titoli di coda.
- [ ] Stato di riproduzione unico e visibile: spinner nel tasto play durante il
      caricamento, porzione bufferizzata sulla barra del mini-player e dietro lo
      slider del player, avviso con **Riprova** quando il brano non risponde.
      **Collaudato in parte il 9 settembre 2026**: in modalità aereo a metà
      brano compaiono l'avviso e Riprova, che riparte dalla stessa posizione;
      resta la verifica della porzione bufferizzata con rete lenta.
      Il 14 novembre 2026, su Samsung Galaxy A13 / Android 14, sono stati
      verificati spinner, pausa e ripresa durante il buffering nel mini-player
      e nel player, inclusa la pausa da un controller Android in background.
      Prova con stream limitato a 2 KiB/s nel registro dei collaudi. La tabella sta in
      `src/services/playbackStatus.ts` (tre test) e i comandi di trasporto
      passano da `playerCommands.ts`, che sa cosa vuol dire play in ogni stato.
- [ ] Coda riordinabile trascinando la maniglia a destra di ogni riga, con le
      stesse mosse come azioni TalkBack (Sposta su, Sposta giù, Togli), e
      «Svuota da qui in giù» con **Annulla** per quattro secondi.
      **Collaudato in parte il 9 settembre 2026**: la riga trascinata si sposta
      di tre posti, le altre fanno posto, il brano continua e Annulla rimette
      i 19 brani svuotati; restano le azioni TalkBack e i casi della checklist
      device. Righe ad altezza
      fissa e geometria in `utils/reorder.ts` (due test, gira come worklet);
      lo scroll della lista si spegne mentre una riga è in mano;
      `moveMediaItem` del player fa lo spostamento e l'annullamento rimette i
      brani dopo quello che suona in quel momento. Manca lo scorrimento
      automatico ai bordi: una coda più lunga dello schermo si riordina in
      più passaggi.
- [ ] Riga «Prossimo» nel player, sotto i controlli: il brano che viene dopo,
      oppure «ordine casuale», «questo brano, di nuovo» o «fine della coda».
      **Collaudato in parte il 9 settembre 2026**: la riga mostra il brano
      seguente e apre la Coda; restano shuffle, ripetizione e coda in attesa.
      La regola sta in `utils/upNext.ts` (due test).
- [ ] Android Auto mostra preferiti, playlist e ascolti recenti sul display.
      `services/browseTree.ts` costruisce l'albero dalla libreria e
      `browseTreeSync` lo aggiorna quando cambia. Il config plugin aggiunge
      `automotive_app_desc` e il modulo Media3 risponde al binding legacy.
      `QueueRequest` costruisce la coda con i brani della cartella e rifiuta
      le richieste vuote (test JVM). **Collaudato in parte il 17 novembre
      2026** con Desktop Head Unit su Android 16. Spivra compare tra le app
      media, Preferiti e Playlist si aprono, un brano scelto nella playlist
      parte e play e pausa funzionano. **Done:** completare la checklist
      sotto e provare il comportamento della ricerca vocale.
- [ ] Copertine in Android Auto. L'auto non scarica le copertine da un URL
      https: le vuole come `content://`. Serve un ContentProvider nel modulo
      del player che le prenda dalla rete con una cache piccola.
      **Done:** copertine visibili nel Desktop Head Unit per preferiti,
      playlist e ascolti recenti.
- [ ] Ricerca vocale: «metti jazz su Spivra» dall'Assistant o dal display
      dell'auto cerca nelle sorgenti e fa partire i risultati. Servono
      l'intent filter `MEDIA_PLAY_FROM_SEARCH` sull'attività, un modulo Expo
      locale che legga la query dall'intent di avvio e da `onNewIntent`, e un
      gestore JS che federi la ricerca e riempia la coda. Ora che il player è
      nostro c'è anche la via della sessione media: le richieste di ricerca di
      Media3 (`onSearch`, `onSetMediaItems` con la query) inoltrate al JS.
      Fino ad allora `with-android-auto.js` tace il controllo Lint
      corrispondente, con il motivo scritto accanto.

### Libreria locale

- [x] Preferiti, cronologia e playlist persistiti con MMKV.
- [x] Creazione, rinomina ed eliminazione playlist.
- [x] Aggiunta/rimozione brani e riordino accessibile tramite frecce.
- [x] Riproduzione e shuffle di preferiti, cronologia, playlist, artisti e
      album.
- [x] Export/import della libreria in JSON versionato, con anteprima dei
      delta e merge additivo. Il salvataggio usa il selettore di cartelle di
      sistema e non fa uscire il file dal telefono; la condivisione resta
      disponibile come seconda strada, dichiarata.
- [x] Schema MMKV versionato, con migrazioni, backup e quarantena dei dati
      illeggibili (chiuso il 10 settembre 2026, registro dei collaudi); oggi
      alla versione 5: la 4 (10 ottobre 2026) rimuove il catalogo Audius
      persistito anche dai backup interni, la 5 (18 ottobre 2026) toglie il
      Client ID Jamendo dagli URL di stream salvati.

### Progetto e distribuzione

- [x] Android, tema scuro, icona legacy/adaptive/monochrome e UI edge-to-edge.
- [x] Expo SDK 57, React Native 0.86, TypeScript 6 e AndroidX Media3 1.11 nel
      modulo nostro `modules/onda-player`.
- [x] Codice e documentazione sotto licenza MIT; contenuti, marchi e
      credenziali esclusi in `THIRD_PARTY_CONTENT.md`.
- [x] Build release minificata e firmabile tramite config plugin.
- [x] Modello source-only: nessun APK/AAB pubblico e nessuna pubblicazione su
      store.
- [x] Splash e privacy policy in-app sono implementati e verificati.
- [x] Nessuna credenziale nell'APK: al primo avvio un benvenuto chiede il
      Client ID Jamendo, che si può saltare e che un invito in Scopri ricorda;
      la schermata Sorgenti, da Libreria, accende e spegne Audius e Jamendo, e
      le credenziali stanno in expo-secure-store. Una sorgente spenta esce dal
      catalogo e dalla riproduzione, mentre i suoi brani restano in Libreria.
      **Collaudato il 10 ottobre 2026** su Motorola Edge 50 Neo, Android 16
      (registro dei collaudi).
      Dal 13 ottobre 2026 la rimozione attende il Keystore e un fallimento
      conserva lo stato precedente, con errore e possibilità di riprovare.
      Quattro test in Node; la verifica dopo un riavvio sul telefono resta
      nella checklist device.
- [x] CI su Ubuntu e Windows per ogni push su `main` e ogni PR. Il workflow
      manuale `Verify personal build` compila e verifica l'APK personale su
      entrambe le piattaforme e controlla il nome dell'artefatto con Node.
      La build del commit Spivra `0e393e1` è passata il 17 novembre 2026 su
      entrambe le piattaforme. [Verifica della build personale](https://github.com/KairosIta/Spivra/actions/runs/44171156087).
      Il job `native-player` della CI ordinaria compila il Kotlin ed esegue
      i test JVM su Ubuntu e Windows, con il comando condiviso
      `npm run android:test:player` usato anche dalla build personale.
      Dal 24 ottobre 2026 Dependabot propone in una sola PR le patch dei
      pacchetti che l'SDK Expo fissa con un intervallo e aspetta sette
      giorni dalla pubblicazione per tutte le altre dipendenze; le versioni
      esatte dell'SDK (React, React Native, Reanimated, Worklets, slider) si
      muovono solo con `npx expo install --fix` (guida, «Dependabot»).
- [ ] Tipografia con Righteous per marchio e titoli di navigazione e Manrope
      per metadati e comandi. Nell'APK del 16 novembre 2026 sono stati
      verificati il font Righteous incorporato e la firma Spivra in Scopri
      e Informazioni. Le prove con caratteri ingranditi e TalkBack sono nella
      checklist, insieme a copertine, aptica, pressioni e sagome.

### Limiti dichiarati

- solo Android e build nativa personale; Expo Go non è supportato;
- Jamendo richiede un Client ID personale, che ognuno inserisce nell'app;
- nessun account utente, sincronizzazione cloud o backend Spivra;
- nessun ascolto offline;
- attribuzione e provenienza sono visibili, ma la distribuzione federata resta
  bloccata dalle conferme dei fornitori descritte nella nota di conformità.

---

## P0 — Prima di una release binaria ufficiale

- [ ] **Chiudere il gate legale e di attribuzione.** La MIT copre il codice,
      non i cataloghi. La nota di conformità versionata registra fonti,
      attribuzioni implementate, profilo non commerciale e richieste pronte per
      i fornitori. La build federata resta bloccata: Jamendo deve confermare il
      modello con il Client ID inserito da ogni utente (implementato e
      collaudato il 10 ottobre 2026, vedi il registro dei collaudi); per Audius va
      archiviata la copia leggibile degli API Terms (il PDF del 2 luglio 2025,
      leggibile dal 10 ottobre 2026), confermata la rappresentazione dei valori
      di attribuzione mancanti e chiarito se la libreria locale rientra nella
      clausola sulla cache di sessione. I dati di catalogo Audius restano già
      solo in memoria. Per il gate 5, `npm run notices` genera l'elenco dei
      259 componenti incorporati, compresi Ionicons, Material Symbols,
      Manrope e Righteous, in `assets/legal/third-party-notices.json`.
      La CI verifica il file e la schermata «Licenze di terze parti», in
      Informazioni › Musica e licenze, mostra titolari, licenze e NOTICE
      senza rete. La consultazione è stata collaudata in modalità aereo il
      25 ottobre 2026. Righteous è incluso dal 16 novembre.
      **Done:** nota di conformità versionata, privacy policy, nome della sorgente,
      backlink originale e licenza/restrizione di ogni brano visibili; piano e
      quota Jamendo confermati; decisione documentata su Client ID/proxy per una
      distribuzione pubblica.

- [ ] **Completare il collaudo del modulo Media3.** La sostituzione è
      implementata dall'11 ottobre 2026: `modules/onda-player` è un modulo
      Expo originale Spivra sotto MIT, su Media3 1.11.1 (Apache 2.0), scritto
      senza consultare l'implementazione di RNTP. `@rntp/player` è uscito da
      dipendenze, lockfile e APK. Contratto, scelta e architettura sono in
      `docs/DEVELOPMENT.md`; le note di licenza sono aggiornate.
      **Collaudato in parte il 13 ottobre 2026** su Motorola Edge 50 Neo,
      Android 16: Libreria conservata, ripristino della coda, play/pausa,
      seek, precedente/successivo, comandi Android in background e tap sulla
      notifica. Verificati anche recupero automatico della rete a schermo
      spento, esaurimento dei retry, Riprova manuale e rispetto della pausa
      durante il recupero. Build personale Linux, compilazione Kotlin e
      test JVM superati; dal 18 ottobre i job Ubuntu/Windows su GitHub sono
      verdi a ogni PR e dal 24 ottobre sono obbligatori per fondere.
      Restano timer in Doze, Bluetooth/cuffie e focus audio, Android Auto,
      regressioni complete di coda, shuffle, repeat e ripresa della sessione,
      oltre all'HTTP 416 dopo un seek avanzato su Audius.
      **Done:** questi casi superati sul backend Media3 con prove nel registro.
      Licenze e avvisi incorporati nell'APK restano nel gate legale separato
      sopra.

- [ ] **Definire privacy e backup Android.** La libreria è locale, ma una
      release Android può includere MMKV nel backup di sistema. Backup disabilitato
      nel manifest, esclusioni complete cloud/D2D, policy v1.5 e schermata in-app
      sono implementati. La release su Android 16 risponde `Backup is not allowed`;
      backup e restore negativi sono provati anche su AVD Android 11. Resta un
      trasferimento D2D reale su Android 12+, che richiede due dispositivi e può
      variare fra produttori.
      **Done:** scegliere backup disabilitato, esclusioni MMKV o backup cifrato;
      configurare il manifest, pubblicare una privacy policy coerente e provare il
      restore su Android 11 e Android 12+.

---

## P1 — Affidabilità del prodotto

- [ ] **Collaudare su Android le correzioni dell'audit del 24 ottobre.**
      Implementate con regressioni automatiche (registro dei collaudi): un
      controller soltanto fidato, come un'app con l'accesso alle notifiche,
      comanda il trasporto ma non può sostituire la coda; gli host Jamendo si
      riconoscono solo con etichette di lettere, cifre e trattini.
      **Done:** un controller di terzi con accesso alle notifiche vede
      rifiutato `setMediaItem`, mentre notifica, schermata di blocco e Android
      Auto funzionano come prima; un brano Jamendo suona ancora con il tag
      dell'app.
- [ ] **Collaudare su Android le correzioni dell'audit del 18 ottobre.**
      Implementate con regressioni automatiche (registro dei collaudi):
      il Client ID Jamendo non entra piu' negli URL di stream salvati in
      libreria, coda, cache ed export, e il player lo riceve con il valore
      corrente (migrazione dello storage 4 → 5); una lettura fallita del
      Keystore all'avvio non cancella piu' la credenziale; la libreria di
      Android Auto si sfoglia solo da Spivra, Auto e Automotive, mentre i
      controller fidati del sistema comandano soltanto il trasporto; le
      risposte di Audius e Jamendo si leggono campo per campo e gli id nei
      percorsi Audius sono codificati; dal player si aprono solo URL web.
      **Done:** aggiornamento da una build precedente con libreria e coda
      Jamendo: brani ancora riproducibili, export senza Client ID, log della
      migrazione 4 → 5; Android Auto o Desktop Head Unit che sfoglia la
      libreria mentre la schermata di blocco comanda ancora, anche a freddo
      con un brano Jamendo, e file dell'albero senza Client ID; cambio del
      Client ID da Sorgenti seguito da una riproduzione Jamendo; dopo lo
      swipe dai recenti, play da Bluetooth o Auto e poi un 404 che salta
      al brano seguente.
- [ ] **Collaudare su Android le protezioni dell'audit del 15 ottobre.**
      Implementate con regressioni automatiche: connessione e letture della
      libreria negate ai controller non autorizzati; recupero degli errori
      atomico che rispetta la pausa; controllo di tutti i file `.env.*` e
      loro esclusione da Git; artwork Audius solo in memoria con rimozione
      una tantum della vecchia cache mista prima delle schermate.
      **Done:** app chiamante non fidata respinta anche con id noti,
      controller di sistema e Android Auto ancora funzionanti; errore 404
      tardivo dopo pausa senza ripartenza; aggiornamento da una build con
      immagini gia' in cache, senza residui Audius su disco, con immagini
      Jamendo ancora disponibili. Verifiche automatiche nel registro.

### Riproduzione e rete

- [ ] **Unificare gli stati del player e gestire i comandi in volo.** Dal
      9 settembre 2026 lo stato è uno solo (idle, buffering, playing, paused,
      ended, error), ricavato in `src/services/playbackStatus.ts` e usato da
      entrambi i tasti play: il caricamento mostra uno spinner, l'errore un
      avviso con Riprova (`retry()` seguito da play) e la coda finita riparte
      dal brano corrente. Il modulo Media3 accoda già i comandi su un
      `Handler` del main thread. Restano le prove di tocchi rapidi e comandi
      concorrenti da UI e controller Android, con controlli disabilitati
      quando necessario e verifica delle rejection nei log.
      Collaudo del 9 settembre 2026 su Motorola Edge 50 Neo: RNTP su Android
      non emette mai lo stato `error` (dopo un errore ExoPlayer torna `idle`),
      quindi l'avviso non compariva; ora lo alza `store/playbackFault` sull'evento
      di errore. Il salto automatico dopo uno stream 404 spostava l'indice senza
      ripreparare il player e la riproduzione moriva in silenzio: aggiunto
      `retry()` fra skip e play.
      Dal 13 ottobre 2026 anche il gestore in background elabora i cambi di
      stato: un retry sullo stesso brano pulisce l'avviso quando riprende il
      caricamento, come in primo piano. Test di regressione in Node e prova
      su Media3 reale il 13 ottobre: dati mobili interrotti fino all'errore,
      ripresa automatica dello stesso brano a schermo spento e ritorno al
      player senza un avviso Riprova residuo (registro dei collaudi).
      **Done:** comandi serializzati o disabilitati quando necessario e zero
      rejection non gestite nei log, provati su device.

- [ ] **Rendere recuperabile il setup del player.** **Implementato il 10
      settembre 2026, da collaudare**: al posto del banner una schermata
      intera con Riprova (che richiama davvero `setupPlayer`, perché dopo un
      errore si lascia richiamare) e il messaggio selezionabile; finché il
      player non è pronto lo Stack non viene montato, quindi non c'è niente
      da disabilitare. Manca solo la prova con un guasto vero all'avvio.
      **Done:** azione Riprova, controlli disabilitati finché il player non è
      pronto e diagnostica tecnica copiabile.

### Dati locali

- [ ] **Risoluzione fresca degli stream Jamendo salvati.** Preferiti e
      playlist persistono l'URL audio ricevuto dall'API, che può diventare obsoleto.
      Priorità abbassata il 30 agosto 2026: il parametro `from` nell'URL Jamendo
      non è una credenziale a scadenza. Provate quattro varianti sullo stesso
      brano — token valido, token assente, token manomesso e token di un altro
      brano — e tutte hanno risposto `206 audio/mpeg`. Il rischio residuo è che
      cambi l'host o sparisca il brano, non che il link scada.
      **Done:** risoluzione al play da `source + id`, cache con scadenza e test su
      elementi salvati da tempo.

### Accessibilità e layout

- [ ] **Portare target tattili e focus ad almeno 48×48 dp.** Dal 10 settembre
      2026 ogni controllo a icona ha `touch.target` (48×48 dp) sul contenitore
      che riceve il tocco, al posto di `hitSlop`: player, mini-player, righe,
      coda, playlist, intestazioni, snackbar, stati vuoti. **Misurato su
      device** con `uiautomator dump`: tutti i controlli del player, la riga
      «Prossimo» e i bottoni «Opzioni» delle righe riportano 48 dp di altezza. Restano i link di
      testo dell'attribuzione (inline, con `hitSlop`) e la prova con
      Accessibility Scanner e Switch Access.
      **Done:** wrapper non sovrapposti, Accessibility Scanner e Switch Access.

- [ ] **Completare la semantica TalkBack.** Icone decorative, repeat,
      preferito/attivo, durata, heading, toast ed errori non hanno ancora una
      semantica completa.
      **Done:** label/state/hint/live region e percorso manuale a occhi chiusi.

---

## P2 — Qualità e manutenzione

### Prestazioni e rete

- [ ] Condividere un solo observer di progresso, non interrogare il bridge
      senza traccia e usare frequenze diverse per mini-player e player aperto.
      **Implementato il 9 settembre 2026, da collaudare**: `src/store/progress.ts`
      tiene un solo timer per tutta l'app, a 500 ms in riproduzione e 2 s in
      pausa, fermo senza brano, senza lettori o con l'app in background
      (`progressPolicy.ts`, un test); mini-player e player leggono da lì.
      Dal 9 ottobre 2026 anche il player legge il progresso in un figlio
      memoizzato (`SeekBar` in `app/player.tsx`), come `MiniProgress` nel
      mini-player: prima `useProgress` stava in cima alla schermata e ogni
      tick ridisegnava tutto il player. Da collaudare con «Highlight updates»
      di React DevTools a player aperto: in riproduzione deve lampeggiare
      solo la riga dello slider, non copertina e controlli.

- [ ] Usare thumbnail nei mini-player e nella Coda invece dell'artwork grande
      destinato a lock screen e player. **Implementato il 26 dicembre 2026, da
      collaudare**: `thumbnailArtworkOf` in `src/services/mediaItems.ts` legge
      la copertina leggera da `extras.track.artworkUrl` (riuso della cache di
      lista) in `MiniPlayer.tsx` e `app/queue.tsx`, lasciando l'alta risoluzione
      su `MediaItem.artworkUrl` per player, notifica e lock screen.

- [ ] Aggiungere timeout e `AbortSignal` fino agli adapter; le ricerche
      superate continuano oggi a consumare rete e quota. **Implementato il
      9 ottobre 2026, da collaudare**: il timeout c'era gia' (15 s in
      `sources/http.ts`); ora il segnale di React Query arriva da ogni
      schermata fino a `fetch` (`ListParams.signal`), quindi una ricerca
      superata o una schermata chiusa mentre carica annullano le richieste
      in volo, i tentativi Jamendo ancora da fare e le pagine di un album
      non ancora scaricate. Un annullamento non e' un guasto: ha un errore
      suo (`AbortError`) e non diventa «rete non raggiungibile». Test con
      `fetch` finto: richiesta appesa annullata, segnale gia' scattato che
      non apre la connessione, ricerca annullata fra due tentativi Jamendo,
      segnale che arriva a ogni sorgente. Su device: digitando in Cerca con
      pause oltre i 400 ms del debounce, nel logcat di rete le ricerche
      superate devono interrompersi.

- [ ] Definire retry/backoff per 429 e 5xx. Jamendo ritenta tre volte ogni
      risposta vuota e React Query può moltiplicare ulteriormente le chiamate.
      Dal 9 ottobre 2026 le vetrine di artisti e album della ricerca ne
      fanno due (`NAME_SEARCH_ATTEMPTS`): li' la lista vuota e' il caso
      normale e i tre tentativi costavano due chiamate e 600 ms a ogni
      ricerca, tenendo fermi anche gli artisti Audius. Gli elenchi di brani
      restano a tre, perche' una vuota per errore toglierebbe Jamendo
      dall'elenco.

- [ ] Collegare React Query ad AppState/stato rete e aggiungere
      pull-to-refresh con una policy esplicita per trending e cache.
      **Implementato il 26 dicembre 2026, da collaudare**: AppState è collegato
      dal 9 settembre 2026 (`focusManager` in `queryClient.ts`) e la cache è
      persistita; dal 26 dicembre 2026 anche `onlineManager` è collegato al
      monitor nativo `ConnectivityManager` in `modules/onda-player`
      (`NetworkMonitor.kt`, `NetworkState.kt`, `ACCESS_NETWORK_STATE`, zero
      dipendenze esterne), `QUERY_POLICY` + `shouldRetryQuery` / `queryRetryDelay`
      esplicitano freschezza e retry selettivo (niente retry su `AbortError`,
      401/403/404; backoff più cauto su 429) e il pull-to-refresh è attivo su
      Scopri, Genere, Artista, Album e Radio in diretta.

- [ ] Misurare in release cold/warm start, PSS/RSS, frame lenti, rete e
      batteria per 60 minuti.

### Test e toolchain

- [ ] Estendere i test unitari a shuffle e migrazioni complete. Coperti oggi
      (313 test Node e 38 test JVM): validazione, repeat,
      cursore per sorgente e paginazione federata con sorgenti finte,
      composizione della federazione (anche di artisti e album), annullamento
      delle richieste e tentativi Jamendo, entità HTML Jamendo, budget di
      salti, export/import, riepilogo della coda, sessione di ascolto, stato
      del player, politica di lettura del progresso, potatura della cache,
      dati Audius esclusi dal disco, migrazioni dello storage fino alla 4, ricerche recenti, geometria del
      riordino, prossimo brano, albero per Android Auto, regola dell'audit
      delle dipendenze, elenco delle sorgenti con descrizione e attribuzione,
      versione della cache di Metro, sorgenti accese e credenziali, verifica
      del Client ID Jamendo, API key Audius solo nell'header, brani di una
      sorgente spenta fuori dalla coda e da Android Auto e nessuna variabile
      `EXPO_PUBLIC_*` letta dal codice dell'app. Dal 24 ottobre 2026 anche le
      mutazioni dello store della libreria con la potatura del catalogo e
      l'import, le preferenze di riproduzione verso player e disco, il
      cablaggio della cache di React Query su MMKV e il tetto di 8 MB
      all'import della libreria.

- [ ] Portare nel repository test deterministici della federazione con fetch
      mockato; la composizione e la propagazione degli errori sono già coperte da
      `federation.ts`, manca il livello fetch. Lo smoke live resta separato perché
      dipende da servizi esterni. Dal 9 ottobre 2026 `fetchJSON` e i tentativi
      di Jamendo hanno test con `fetch` finto; manca ancora il parsing completo
      delle risposte Audius e Jamendo.

- [ ] Rivedere entro il 15 gennaio 2027 le eccezioni dichiarate in
      `scripts/audit-policy.ts` (`zod`, senza versione corretta installabile
      al 28 ottobre 2026; `node-forge` è uscita dall'elenco lo stesso giorno,
      con il lockfile aggiornato alla 1.4.2 che corregge l'avviso): dopo
      quella data `npm run check:audit`
      torna rosso. Se nel frattempo è uscita una correzione compatibile, la
      strada è un override; altrimenti motivo e data si riscrivono. Un avviso
      ritirato da GitHub, come `braces` il 23 ottobre 2026, rende l'eccezione
      inutile e il controllo lo segnala: si toglie.

- [ ] **Valutare il passaggio a `react-native-mmkv` 4.** La 3.x è ferma alla
      3.3.3 del 18 settembre 2025 e le release successive sono tutte della 4
      (4.3.2 a giugno 2026), riscritta su Nitro Modules: richiede la dipendenza
      nativa `react-native-nitro-modules` e cambia l'API (`createMMKV()` al
      posto di `new MMKV()`, `remove()` al posto di `delete()`), per questo
      l'aggiornamento proposto da Dependabot non passava il typecheck. Il codice
      da toccare sta in `src/services/storage.ts`; il rischio è sui dati già
      salvati sul telefono, che devono sopravvivere all'aggiornamento. A favore
      pesa la manutenzione: una 3.x senza release resta indietro rispetto alle
      prossime versioni di React Native ed Expo.
      **Done:** decisione motivata; se si migra, libreria, preferiti, playlist,
      sessione e cache delle query rilette su device dopo l'aggiornamento da una
      build con la 3.x.

- [ ] Rimuovere l'esclusione Android Lint per Worklets/Reanimated quando la
      combinazione Expo/AGP correggerà il crash interno KaModule/VirtualFile;
      fino ad allora `npm run android:lint` controlla l'app e le altre dipendenze
      senza nascondere l'eccezione.

- [ ] Archiviare APK/AAB, SHA-256, mapping R8, sourcemap Hermes, dipendenze e
      commit sorgente come un unico artefatto di release.

- [ ] Verificare il manifest release e bloccare eventuali permessi transitivi
      non necessari.

### Esperienza e identità

- [ ] Scegliere consapevolmente font di sistema o tipografia di brand, con
      scaling e fallback accessibili. **Implementato il 9 settembre 2026, da
      collaudare**: Manrope (SIL OFL 1.1, `assets/fonts/`) in quattro pesi
      500/600/700/800, incorporata come famiglia XML Android dal config plugin
      di expo-font e usata soltanto tramite i token `type.*` di
      `src/theme.ts`, tab bar compresa. Il font segue la scala di sistema e,
      se il file mancasse, Android ricadrebbe da solo sul font predefinito.
      Durate e tempi usano cifre tabulari (`type.tabular`). Il prebuild
      genera `res/font/xml_manrope.xml` con i quattro pesi e la registrazione
      in `MainApplication.kt`. Su device Manrope è verificata il 9 settembre
      2026 e il player a font scale 1.0 e 2.0 il 10 settembre; restano 1.3,
      1.5 e le altre schermate.

- [ ] Aggiungere pressed/ripple, loading e feedback non solo cromatico a ogni
      azione. **Implementato il 9 settembre 2026, da collaudare**:
      `PressableScale` ritrae bottoni, chip, schede e icone con una molla
      condivisa (`motion.press`, due scale: piena e da icona) e rispetta
      «Rimuovi animazioni»; le righe di lista tengono l'evidenziazione di
      sfondo, che su Android è la convenzione giusta. Il feedback tattile passa
      da `src/services/haptics.ts`, che usa le costanti di sistema e quindi
      l'impostazione «Vibrazione al tocco», con una regola per azione: `tap`
      su avvio brano e bottoni, `toggle` su preferito/shuffle/ripetizione/
      riordino, `longPress` sul menu contestuale, `success` su accodamenti,
      creazioni e salvataggi riusciti, `reject` su rimozioni ed eliminazioni,
      `gestureEnd` sulla chiusura del player; niente vibrazione ad aprire o
      chiudere schermate e finestre. Il player si chiude trascinandolo verso
      il basso (route `transparentModal`, scrim che si schiarisce, molla senza
      rimbalzo), la copertina si ritrae in pausa e il mini-player entra ed
      esce in dissolvenza con una barra di avanzamento continua. Restano il
      collaudo su dispositivo e con TalkBack, e due rilievi della revisione
      rimandati perché senza correzione sicura senza prova: la tab bar si
      riposiziona di colpo mentre il mini-player sfuma in uscita, e durante
      il trascinamento la fascia della status bar non è coperta dallo scrim.

- [ ] Migliorare placeholder, errori artwork, skeleton e messaggi distinti per
      offline, quota, vuoto e contenuto non riproducibile. **Implementato il 9
      settembre 2026, da collaudare** per placeholder, errori artwork e
      skeleton: ogni copertina passa da `src/components/Artwork.tsx`
      (expo-image) con dissolvenza breve, cache memory-disk, `recyclingKey`
      nelle liste, dissolvenza spenta nelle righe riciclate e una nota
      musicale su fondo neutro quando l'artwork manca o l'URL è rotto.
      `TrackListSkeleton` e `CollectionSkeleton` sostituiscono le rotelle in
      Scopri, Cerca, artista e album, ricalcano la geometria delle righe e
      delle intestazioni vere e sono annunciate a TalkBack come un solo
      «Caricamento in corso». **Implementato il 26 dicembre 2026, da
      collaudare** anche per i messaggi distinti: `HttpError` e
      `src/services/sources/catalogErrors.ts` distinguono offline, quota (429 e
      limite Jamendo), credenziali (con accesso diretto a Sorgenti), contenuto
      non disponibile (404/410) e guasto del servizio (5xx) in Scopri, Cerca,
      Genere, Artista, Album e Radio; `playbackFault` conserva il codice errore
      del player (`network`, `source`, `renderer`) per il banner di `player.tsx`.

- [ ] Completare Impostazioni/Informazioni: versione, sorgenti, privacy, licenze
      di terze parti e collegamenti ufficiali sono presenti; restano diagnostica
      ed export.

- [ ] Documentare qualità e consumo dati oppure offrire una modalità risparmio
      dati compatibile con le sorgenti.

---

## Checklist device ancora aperta

- [ ] Salvataggio della libreria: annullare il selettore di cartelle chiude
      senza avvisi. Il 18 ottobre 2026 l'annullamento, incartato da Expo in
      un errore generico, era mostrato come guasto; corretto in Node il 24
      ottobre (`services/pickerErrors`, due test), da riprovare su device.
- [ ] Sorgenti: rimuovere una credenziale dall'app, verificare l'esito e
      riavviare Spivra; il valore rimosso non deve ricomparire. Il fallimento
      del Keystore e il nuovo tentativo sono coperti in Node, con valori
      finti. Le credenziali reali le gestisce la persona nell'app.
- [ ] Shuffle attivato/disattivato durante una coda: traccia e posizione
      correnti restano stabili e la schermata Coda si aggiorna. Con lo
      shuffle acceso un brano rotto in coda si salta anche quando il suo
      indice lineare e' l'ultimo (regola corretta il 24 ottobre 2026).
- [ ] Timer da 90 minuti sotto Doze e timer mentre il player è in pausa.
      Il 17 novembre 2026 il timer diagnostico da due minuti è scattato in
      `IDLE` con uscita sull'altoparlante. Con l'accessorio Bluetooth
      collegato, due tentativi da 15 minuti si sono fermati prima della
      scadenza. Resta da isolare quella pausa anticipata.
- [ ] Percorso completo con TalkBack: tab, righe, menu, slider, modali,
      playlist, toast ed errori.
- [ ] Font scale 1.0/1.3/1.5/2.0 e display size piccolo/grande. Il player a
      1.0 e 2.0 è verificato il 10 settembre 2026. Restano 1.3, 1.5, le altre
      schermate e il display size. Nel nuovo carosello di Scopri, avanti e
      indietro tramite azioni di accessibilità a 2.0 sono verificati il
      17 novembre 2026.
- [ ] Schermo 360×640 dp, gesture navigation e three-button navigation. Il
      player a 360×640 dp è verificato il 10 settembre 2026 (scorre); il
      telefono usa la navigazione a tre pulsanti, resta quella a gesti.
- [ ] Rete rimossa a metà brano, rete lenta, captive portal, cambio Wi-Fi/5G e
      singola sorgente che cade durante la terza pagina.
      Il recupero automatico a schermo spento, i tre retry esauriti,
      Riprova manuale e pausa durante il recupero (sia nel caricamento
      sia fra due tentativi) sono verificati su Media3 il 13 ottobre 2026.
      Restano gli altri casi indicati.
- [ ] Ripresa dopo un seek avanzato nei brani Audius lunghi. Nel collaudo
      del 13 ottobre 2026, su un mix da 1:26:48 la ripresa a 1:07:00
      riceve HTTP 416 e il player passa al brano seguente. Ripetere con
      uno stream fresco e verificare durata, posizione richiesta e
      risposta del server prima di attribuire la causa; dal 24 ottobre il
      log dell'errore porta stato HTTP, posizione e durata dichiarata. Il
      17 novembre un 416 simulato ha confermato il salto al brano seguente
      e un altro mix Audius ha risposto HTTP 206 al 77% dei byte. Se
      il file reale è più corto della durata, il passo seguente è trattare
      il 416 come fine del brano, senza consumare il budget di salti.
- [ ] Chiamata in arrivo, audio focus di un'altra app, cuffie scollegate,
      Bluetooth e Android Auto. La pausa col tasto dell'accessorio Bluetooth
      è verificata il 17 novembre 2026 su Motorola Edge 50 Neo, Android 16.
- [ ] Un'ora di riproduzione: batteria, temperatura, memoria, coda da 100 e
      scroll di almeno 1000 risultati.
- [ ] Release minificata: ricerca, player, notifica, background, deep link,
      preferiti, playlist e persistenza dopo `am force-stop`.
- [ ] Splash standalone su più dispositivi reali e themed icon su più maschere;
      telefono Android 16 e form factor tablet virtuale sono già verificati.
- [ ] Sprint «sensazione» del 9 settembre 2026. Manrope ovunque, tab bar
      compresa, e cifre tabulari nelle durate sono verificati il 9 settembre
      2026 (se un giorno compare Roboto la famiglia XML non è nel pacchetto:
      rifare il prebuild); restano font scale 1.3 e 2.0 fuori dal player.
- [ ] Player: la chiusura oltre la soglia e il ritorno sotto la soglia sono
      verificati il 9 settembre 2026, l'attribuzione raggiungibile a 360×640
      dp il 10 settembre. Restano: chiusura con uno strappo, lo slider che non
      muove il foglio, la schermata precedente scurita sotto il foglio,
      chevron e tasto back senza fasce scure, copertina a 0,92 in pausa.
      Il tap sulla notifica con l'app in background è verificato sul modulo
      Media3 il 13 ottobre 2026 (registro dei collaudi).
- [ ] Coda in attesa: trascinare lo slider e poi premere play; «Riproduci
      dopo» e «Accoda» dal menu di un brano; apertura della Coda dal player.
      In ogni caso il mini-player non deve sparire e il player non deve
      chiudersi da solo. Lo skip avanti dal mini-player è verificato il 9
      settembre 2026.
- [ ] Buffering ed errore: con rete lenta lo spinner compare nel tasto play e
      la porzione bufferizzata si vede sulla barra del mini-player e dietro lo
      slider, allineata alla traccia nativa (rientro 16 dp, altezza 4 dp). La
      modalità aereo a metà brano, con l'avviso e Riprova che riparte dallo
      stesso punto, è verificata il 9 settembre 2026.
- [ ] Cache: aprire Scopri, un artista e un album, chiudere, togliere la rete
      e riaprire: i dati Jamendo conservati compaiono senza sagome, quelli
      Audius non devono tornare da disco dopo la chiusura del processo.
      Con la rete gli elenchi si rinfrescano e nessun brano risulta duplicato
      o mancante nelle prime due pagine.
- [ ] Sprint «scoperta e coda» del 9 settembre 2026. Scopri a sezioni,
      vetrine con entrambe le sorgenti che partono al tocco, griglia dei
      generi e «Riproduci»/«Casuale» sono verificati il 9 settembre 2026;
      resta che scorrendo la home non scattino pressioni sulle schede.
- [ ] Cerca: «love» con artisti tondi e album quadrati sopra i brani, il tocco
      che apre la pagina giusta e la ricerca recente a casella vuota con
      Cancella sono verificati il 9 settembre 2026. Restano: una ricerca senza
      risultati di brani ma con artisti non mostra «Nessun risultato», e una
      ricerca recente si rifà con un tocco.
- [ ] Coda: lo spostamento dalla maniglia, le righe che fanno posto, il brano
      che continua e Annulla dopo «Svuota i successivi» sono verificati il 9
      settembre 2026. Restano: lo scroll non parte durante il trascinamento,
      un tocco sulla maniglia senza movimento non cambia nulla, TalkBack
      espone Sposta su/giù/Togli, e «Svuota da qui in giù» con lo shuffle
      attivo mostra la snackbar e Annulla rimette i brani dopo quello
      corrente.
- [ ] Player: la riga «Prossimo», verificata il 9 settembre 2026 col brano
      seguente e l'apertura della Coda, cambia con skip, shuffle e
      ripetizione; con la coda in attesa mostra il brano dopo quello salvato.
- [ ] Android Auto: verificare apertura di Ascoltati di recente, ordine
      completo della coda ricavata dalla playlist e aggiornamento della
      cronologia sul telefono. Ripetere la prova con un'unità reale.
- [ ] Mini-player: entra ed esce in dissolvenza sopra la tab bar; la barra
      avanza in modo continuo e salta a zero su seek indietro o cambio brano;
      nessuna seconda dissolvenza aprendo playlist, artista o album con un
      brano in corso.
- [ ] Aptica: `tap` su righe e bottoni, `toggle` su cuore, shuffle,
      ripetizione e riordino, `success` su accodamenti, creazioni e
      salvataggi, `reject` su rimozioni, svuota ed elimina; nessuna
      vibrazione ad aprire o chiudere schermate e finestre; con «Vibrazione
      al tocco» spenta niente vibra; sotto Android 11 e 14 le costanti
      mancanti ricadono sul click di contesto.
- [ ] Sagome: Scopri (vetrine e elenco sotto una testata stabile), Cerca (input a
      fuoco e tastiera aperta), artista e album senza salto all'arrivo dei
      dati; ferme con «Rimuovi animazioni»; TalkBack annuncia «Caricamento in
      corso».
- [ ] Copertine: nessuna copertina di un'altra traccia nelle righe riciclate
      a scroll veloce; nota musicale su artwork mancante o URL rotto; avatar
      tondo dell'artista ritagliato correttamente.
- [ ] Pressioni: chip e schede recenti non guizzano all'inizio di uno scroll
      orizzontale (`pressDelay` 70 ms); bottoni disabilitati non si ritraggono
      né vibrano; i link di Informazioni mostrano l'opacità da premuto anche
      con «Rimuovi animazioni».

---

## P3 — Evoluzione del prodotto

- [ ] **Offline**, solo per sorgenti e licenze che lo consentono. I termini
      Jamendo vietano applicazioni progettate per offrire accesso offline: quella
      sorgente resta esclusa salvo accordo dedicato.
- [ ] **Ricerche salvate** per ritrovare un genere e la sua durata anche
      dopo che sono usciti dalle otto ricerche recenti.
- [ ] **Segnalibri nei mix** per salvare più punti di ascolto in un brano lungo.
- [ ] **Sessione a tempo** per comporre una coda vicina alla durata totale scelta.
- [ ] **Shuffle con più varietà tra artisti** per distanziare i brani dello
      stesso artista dove la coda lo permette.
- [ ] **Continua ad ascoltare** quando la coda finisce, su scelta della persona.
- [ ] **Playlist pubbliche Audius** con pagine autore e raccolta.
- [ ] **Terza sorgente** dopo aver generalizzato `SourceId`, licenze, refresh
      stream, cursori e fallback. Dal 10 ottobre 2026 `SourceId`, licenze e
      cursori sono generalizzati: un solo elenco (`SOURCE_IDS`), la
      descrizione con sigla e attribuzione in `services/sources/meta.ts`, il
      cursore per sorgente; aggiungerne una fa segnalare a TypeScript le
      tabelle da completare (procedura in `docs/DEVELOPMENT.md`, «Prossimi
      passi»). Restano il refresh degli stream salvati e i testi legali.
- [ ] **Ripresa della coda all'avvio** con posizione, repeat/shuffle e URL
      scaduti. Coda, posizione e preferenze sono implementate dal 9 settembre
      2026 e collaudate il 10 settembre (vedi «Ripresa dell'ascolto»); resta la
      risoluzione fresca degli URL scaduti.
- [ ] **Riordino della coda**, salvataggio come playlist e cronologia per data.
      Il riordino a trascinamento è implementato dal 9 settembre 2026 (vedi
      «Coda riordinabile»); restano salvataggio come playlist e cronologia per
      data.
- [x] **Timer a fine brano**, oltre a quelli a minuti. **Collaudato il 26
      dicembre 2026** su Motorola Edge 50 Neo, Android 16: `sleepAtEndOfTrack()`
      usa `setPauseAtEndOfMediaItems(true)` nativo di Media3 in modalità
      one-shot (preciso anche sotto Doze), mette in pausa esattamente a fine
      brano e si disarma da solo emettendo `sleepTimerEnded` (anche in
      background). Selezionabile dal foglio «Timer di spegnimento» in
      `app/player.tsx` come **Fine brano**. La prova è nel
      [registro dei collaudi](docs/VERIFICATION_LOG.md).
- [ ] **ReplayGain, gapless e crossfade** soltanto dopo misure e verifica del
      supporto del motore audio.

---

## Registro dei collaudi

Le voci chiuse di P0, P1, P2 e della checklist device, la baseline datata e
l'elenco di ciò che non deve regredire stanno nel
[registro dei collaudi](docs/VERIFICATION_LOG.md).
