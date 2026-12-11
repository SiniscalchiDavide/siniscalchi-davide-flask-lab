### 1. Perché Flask si definisce un microframework? Quali pacchetti hai aggiunto in questo laboratorio e a che cosa serve ciascuno?
Flask si definisce un **microframework** perché fornisce solo gli strumenti essenziali per creare un'applicazione web (gestione del routing, richieste HTTP e risposte), lasciando allo sviluppatore la libertà di aggiungere solo le librerie esterne di cui ha realmente bisogno, senza imporre strutture pesanti o vincoli su database e template.

In questo laboratorio abbiamo aggiunto tre pacchetti:
* **`flask`**: il framework principale per creare il server web e definire gli endpoint REST (`@app.get(...)`).
* **`flask-cors`**: un'estensione che aggiunge automaticamente gli header HTTP necessari (come `Access-Control-Allow-Origin`) per permettere al frontend Angular (su un'altra porta/origine) di leggere le risposte del server.
* **`pandas`**: una libreria per l'analisi e la manipolazione di dati tabellari, usata qui per leggere il file `dati.csv` in un DataFrame e convertirlo in una struttura adatta al JSON.

---

### 2. Descrivi che cosa succede davvero quando Angular fa la GET a `/api/profilo`: dal `subscribe()` alla pagina aggiornata. In quale punto interviene CORS?
1. Quando viene chiamato `.subscribe()` sull'`Observable` restituito da `HttpClient.get()`, Angular avvia la richiesta HTTP GET verso l'URL del backend Flask.
2. Il browser invia la richiesta aggiungendo l'header `Origin` (che indica l'indirizzo da cui proviene l'app Angular, es. `http://localhost:4200` o l'URL Codespace della porta 4200).
3. Il server Flask riceve la richiesta, esegue la funzione `profilo()` e restituisce i dati in formato JSON con stato `200 OK`.
4. **Punto in cui interviene CORS:** Prima di consegnare i dati al codice JavaScript/Angular, **il browser controlla gli header della risposta**. Verifica che sia presente l'header `Access-Control-Allow-Origin` e che autorizzi l'origine del frontend. Se manca, il browser blocca la risposta; se è presente e valido, la passa ad Angular.
5. Angular esegue la callback `next: (dati) => ...` dentro il `subscribe()`, chiamando `this.profilo.set(dati)`.
6. L'aggiornamento del `signal` notifica ad Angular che lo stato è cambiato: il framework ridisegna automaticamente la parte del template HTML che legge `profilo()`, sostituendo il messaggio di attesa con la card del profilo.

---

### 3. Perché con la proprietà semplice la pagina restava “In attesa dei dati” anche se la console mostrava il profilo? Perché premendo Ricarica il profilo compariva? Perché i signal risolvono il problema?
* **Perché restava "In attesa dei dati":** Le versioni moderne di Angular sono *zoneless* (non usano più `Zone.js` per intercettare ogni evento asincrono) e usano la strategia di rilevamento modifiche `OnPush` per impostazione predefinita. Quando arriva la risposta HTTP e si esegue `this.profilo = dati`, il valore della variabile cambia in memoria (infatti `console.log` lo stampa), ma una normale proprietà TypeScript non ha modo di avvisare Angular che deve aggiornare la vista.
* **Perché premendo Ricarica compariva:** Il clic su un pulsante gestito nel template (`(click)="carica()"`) è un evento dell'interfaccia che attiva il ciclo di controllo delle modifiche di Angular. Ridisegnando il componente al momento del clic, Angular legge il valore di `this.profilo` che era stato salvato dalla richiesta precedente e lo mostra "in ritardo di un clic".
* **Perché i signal risolvono il problema:** Un `signal` è un contenitore reattivo: quando si chiama `this.profilo.set(dati)`, il signal avvisa esplicitamente Angular che il suo valore è cambiato e che tutti i punti del template che lo leggono (`profilo()`) devono essere ridisegnati immediatamente.

---

### 4. Al Passo 8 il browser segnalava un errore, ma il terminale di Flask registrava `200`. Come si spiega? Che cosa dimostra su chi applica la regola CORS?
Si spiega perché la richiesta HTTP parte regolarmente dal browser, arriva al server Flask, viene elaborata con successo e Flask risponde correttamente con stato `200 OK` (registrandolo nel proprio log). Tuttavia, quando la risposta torna indietro, il browser nota che proviene da un'origine diversa (porta `5000` invece di `4200`) e che manca l'header `Access-Control-Allow-Origin`, quindi **blocca l'accesso ai dati** al codice Angular restituendo uno stato `0` e un errore CORS in console.

Questo dimostra che **la regola CORS è una misura di sicurezza applicata esclusivamente dal browser** (lato client) per proteggere l'utente, non dal server: il server riceve ed esegue comunque la richiesta, ma è il browser a decidere se mostrare o nascondere la risposta all'applicazione web.

---

### 5. Perché in Codespaces la porta 5000 deve essere Public, mentre la 4200 può restare privata?
* **La porta 4200 (Angular)** viene aperta direttamente dall'utente nella barra degli indirizzi del browser, dove l'utente ha già effettuato l'accesso al proprio account GitHub: il proxy di Codespaces riconosce i cookie di autenticazione e lascia passare la richiesta.
* **La porta 5000 (Flask)**, invece, viene contattata tramite chiamate `fetch`/`HttpClient` originate dal codice JavaScript in esecuzione su un'altra origine (la porta 4200). Per ragioni di sicurezza, il browser non invia i cookie di autenticazione di GitHub nelle richieste cross-origin verso la porta 5000; se la porta 5000 restasse *Private*, il proxy di Codespaces bloccherebbe la chiamata prima ancora che arrivi a Flask (restituendo un errore 401/CORS). Rendendola *Public*, l'API diventa raggiungibile senza autenticazione GitHub.

---

### 6. Perché l’indirizzo del backend sta nei file di environment e non direttamente nel servizio? Perché qui questi file possono andare su GitHub, mentre nel laboratorio 04.02 no?
* **Perché nei file di environment:** L'indirizzo del server cambia in base al contesto in cui gira l'applicazione (ad esempio `http://localhost:5000/api` in locale, un URL temporaneo in Codespaces, oppure un dominio reale in produzione). Centralizzarlo nei file di `environment` permette di modificarlo in un unico punto senza dover cercare e riscrivere gli URL dentro tutti i servizi Angular.
* **Perché qui possono andare su GitHub:** In questo laboratorio il file `environment.ts` contiene solo un URL pubblico dell'API, che non è un dato riservato. Nel laboratorio 04.02, invece, i file di environment contenevano delle **API Key private** (chiavi segrete personali per accedere a servizi esterni): caricarle su un repository pubblico su GitHub esporrebbe le proprie credenziali a chiunque.

---

### 7. Che cosa restituisce `df.to_dict(orient="records")`? Perché questa forma è comoda per il frontend?
`df.to_dict(orient="records")` trasforma il DataFrame di pandas in una **lista Python di dizionari**, dove ogni dizionario rappresenta una singola riga della tabella con le intestazioni delle colonne come chiavi (es. `[{"citta": "Roma", "regione": "Lazio", "popolazione": 2748000}, ...]`).

Questa forma è particolarmente comoda per il frontend perché, una volta serializzata con `jsonify()`, diventa un **array JSON di oggetti**, che corrisponde esattamente a un array tipizzato in TypeScript (`Citta[]`). In questo modo Angular può iterarlo direttamente nel template con il blocco `@for` accedendo alle proprietà (`c.citta`, `c.regione`, `c.popolazione`) senza dover fare alcuna conversione.

---

### 8. Perché `cittaFiltrate` è un `computed` e non un metodo che modifica il signal `citta`?
Ci sono due motivi principali:
1. **Preservare i dati originali:** Il signal `citta` funge da *fonte di verità* e deve mantenere sempre l'elenco completo delle città scaricate dal server. Se un metodo sovrascrivesse `citta` filtrandolo, quando l'utente cancella il testo dalla barra di ricerca i dati scartati sarebbero persi e bisognerebbe richiederli nuovamente al backend.
2. **Efficienza e reattività automatica:** Un `computed` crea un valore derivato in sola lettura che memorizza il risultato in cache e si ricalcola **automaticamente** solo quando cambia uno dei signal da cui dipende (`citta()` o `filtro()`), evitando di rieseguire inutilmente il filtro ad ogni ciclo di controllo del template come accadrebbe con un normale metodo.

---

### 9. Che cosa contiene il tuo `requirements.txt`? Scrivi i comandi con cui un compagno ricrea l’ambiente del backend dopo aver clonato il repository.
Il file `backend/requirements.txt` contiene l'elenco dei pacchetti Python necessari al progetto:
```text
flask
flask-cors
pandas
```

Per ricreare l'ambiente virtuale e installare le dipendenze dopo aver clonato il repository, un compagno deve eseguire:

**Su Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```
