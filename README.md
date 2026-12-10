# Kanban App

Applicazione web per organizzare attività (task) in una board Kanban, sviluppata in **React** come progetto d'esame del corso *Frontend Programming* (Epicode Institute of Technology).

Ogni utente gestisce i propri task in tre colonne (da fare, in corso, completati). Un amministratore ha una dashboard con statistiche, può vedere e gestire i task di tutti gli utenti e gestire gli utenti stessi.

## Funzionalità

**Per tutti gli utenti autenticati**

- Registrazione, login e logout (autenticazione simulata, vedi la sezione dedicata)
- Board Kanban personale con cambio di stato dei task
- Creazione, modifica ed eliminazione dei task tramite form validato
- Elenco dei task con ricerca, filtri per stato e priorità, ordinamento e paginazione
- Pagina di dettaglio di un task, con modifica ed eliminazione
- Profilo: modifica di nome ed email, cambio password

**Solo per l'amministratore**

- Dashboard con statistiche (utenti, task totali, percentuale di completamento, task per stato e per priorità)
- Tabella di tutti gli utenti con il numero di task di ciascuno
- Visualizzazione e gestione della board e dell'elenco task di qualsiasi utente
- Creazione, modifica (nome, email, ruolo) ed eliminazione degli utenti; eliminando un utente vengono eliminati anche i suoi task

**Regole di accesso**

- Un utente normale vede e gestisce solo i propri task
- Le pagine riservate agli admin non sono raggiungibili dagli utenti normali, nemmeno scrivendo l'indirizzo nel browser
- L'admin non può modificare né eliminare il proprio account dalla tabella utenti (per il proprio account usa la pagina Profilo)

## Tecnologie utilizzate

| Tecnologia | Uso |
|---|---|
| [React 19](https://react.dev) | interfaccia a componenti, hook `useState`, `useEffect`, `useMemo` |
| [Vite](https://vite.dev) | ambiente di sviluppo e build |
| [Redux Toolkit](https://redux-toolkit.js.org) + React Redux | stato globale (`auth`, `tasks`, `users`) e thunk asincroni con `createAsyncThunk` |
| [React Router 7](https://reactrouter.com) (`react-router-dom`) | navigazione, route dinamiche e route protette |
| [JSON Server 0.17.4](https://github.com/typicode/json-server/tree/v0.17.4) | API REST simulata a partire dal file `db.json` |
| ESLint | controllo della qualità del codice |
| CSS | stile dell'interfaccia (`src/index.css`) |

## Requisiti

- [Node.js](https://nodejs.org) in una versione LTS recente (richiesta da Vite) e npm
- Git (per clonare il repository)

## Come avviare il progetto

```bash
git clone https://github.com/Tostaucheballa/kanban-app.git
cd kanban-app
npm install
npm start
```

`npm start` avvia insieme:

- l'**API** (JSON Server) su <http://localhost:3001>
- l'**applicazione** (Vite) su <http://localhost:5173>

Apri l'indirizzo dell'applicazione nel browser.

Gli script disponibili:

| Comando | Cosa fa |
|---|---|
| `npm start` | avvia API e applicazione insieme |
| `npm run api` | avvia solo l'API (JSON Server) |
| `npm run dev` | avvia solo l'applicazione |
| `npm run build` | crea la versione di produzione in `dist/` |
| `npm run preview` | mostra in locale la versione di produzione |
| `npm run lint` | esegue ESLint |

> **Importante:** l'applicazione ha bisogno dell'API per funzionare. Se vedi errori di caricamento, controlla che JSON Server sia in esecuzione sulla porta 3001.

### Ripristinare i dati iniziali

L'applicazione scrive direttamente su `db.json` (creazione, modifica ed eliminazione di task e utenti). Per tornare ai dati originali:

```bash
git checkout db.json
```

## Credenziali di prova

| Ruolo | Email | Password |
|---|---|---|
| Admin | `admin@kanban.it` | `admin123` |
| Utente | `maria@kanban.it` | `user123` |
| Utente | `luca@kanban.it` | `user123` |
| Utente | `giulia@kanban.it` | `user123` |
| Utente | `paolo@kanban.it` | `user123` |

Si può anche creare un nuovo utente dalla pagina di registrazione (viene creato sempre con ruolo *utente*).

## Pagine e route

| Pagina | Route | Accesso |
|---|---|---|
| Home | `/` | tutti |
| Login | `/login` | non autenticati |
| Registrazione | `/register` | non autenticati |
| Board Kanban | `/board` | utenti autenticati |
| Elenco task (filtri e paginazione) | `/tasks` | utenti autenticati |
| Dettaglio task | `/tasks/:id` | proprietario del task o admin |
| Profilo | `/profile` | utenti autenticati |
| Dashboard admin | `/admin` | solo admin |
| Dettaglio utente | `/admin/users/:id` | solo admin |
| Pagina non trovata | `*` | tutti |

## Form con validazione

Tutti i form sono controllati (il valore di ogni campo è nello stato di React) e validati prima dell'invio.

| Form | Dove | Controlli principali |
|---|---|---|
| Login | `/login` | email obbligatoria e valida, password obbligatoria, errore se le credenziali non sono corrette |
| Registrazione | `/register` | nome (min. 2 caratteri), email valida e non già registrata, password (min. 6), conferma password uguale |
| Task (creazione e modifica) | Board e dettaglio task | titolo obbligatorio (3-60 caratteri), descrizione (max. 200), priorità valida, scadenza non nel passato |
| Profilo | `/profile` | nome (2-40 caratteri), email valida e non usata da un altro utente |
| Cambio password | `/profile` | password attuale corretta, nuova password di almeno 6 caratteri e diversa dalla precedente, conferma uguale |
| Utente (creazione e modifica) | `/admin` | nome, email valida e univoca, ruolo valido, password iniziale in creazione |

## Struttura del progetto

```
kanban/
├── db.json                 dati dell'API (utenti e task)
├── index.html
├── package.json
└── src/
    ├── main.jsx            punto di ingresso: Provider Redux e BrowserRouter
    ├── App.jsx             navbar e definizione delle route
    ├── index.css           stili
    ├── api/
    │   └── client.js       funzione unica per le chiamate all'API
    ├── components/         componenti riutilizzabili
    │   ├── Navbar.jsx
    │   ├── Column.jsx
    │   ├── TaskCard.jsx
    │   ├── TaskForm.jsx
    │   ├── Pagination.jsx
    │   ├── PasswordForm.jsx
    │   ├── StatBar.jsx
    │   └── UserForm.jsx
    ├── pages/              un componente per ogni pagina
    ├── redux/
    │   ├── store.js
    │   ├── authSlice.js    utente loggato, login, registrazione, profilo, password
    │   ├── tasksSlice.js   elenco task e operazioni CRUD
    │   ├── usersSlice.js   elenco utenti e operazioni CRUD (admin)
    │   └── helpers.js
    ├── routes/
    │   ├── ProtectedRoute.jsx   richiede il login
    │   └── RoleRoute.jsx        richiede un ruolo specifico
    └── utils/              costanti, formattazione date, validazione
```

## API utilizzata (JSON Server)

L'API è generata automaticamente da `db.json`, che contiene due risorse: `users` e `tasks`.

| Metodo | Endpoint | Uso nell'applicazione |
|---|---|---|
| GET | `/users?email=...&password=...` | login |
| GET | `/users`, `/users/:id` | elenco utenti (admin), dettaglio utente |
| POST | `/users` | registrazione, creazione utente da parte dell'admin |
| PATCH | `/users/:id` | modifica profilo, cambio password, modifica utente |
| DELETE | `/users/:id` | eliminazione utente |
| GET | `/tasks`, `/tasks?userId=...` | tutti i task (admin) o i task di un utente |
| GET | `/tasks/:id` | dettaglio di un task |
| POST | `/tasks` | creazione task |
| PATCH | `/tasks/:id` | modifica task, cambio di stato |
| DELETE | `/tasks/:id` | eliminazione task |

**Modello dei dati**

```json
// utente
{ "id": 2, "name": "Maria", "email": "maria@kanban.it", "password": "user123", "role": "user" }

// task
{ "id": 1, "userId": 2, "title": "Preparare slide riunione", "description": "...",
  "status": "todo", "priority": "high", "dueDate": "2026-12-20", "createdAt": "2026-11-28" }
```

I valori possibili sono `status`: `todo`, `doing`, `done`; `priority`: `low`, `medium`, `high`; `role`: `user`, `admin`.

## Gestione dello stato

- **Stato locale** (`useState`, `useEffect`): valori e errori dei form, filtri e pagina corrente, apertura dei form, caricamento del singolo task nella pagina di dettaglio.
- **Stato globale** (Redux Toolkit), tre slice:
  - `auth`: utente loggato (salvato anche in `localStorage` per sopravvivere al ricaricamento della pagina)
  - `tasks`: elenco dei task caricati
  - `users`: elenco degli utenti (usato dall'admin)
- **Operazioni asincrone**: tutte le chiamate all'API passano da thunk creati con `createAsyncThunk`. Lo stato registra `loading` ed `error` per mostrare indicatori di caricamento e messaggi.

## Autenticazione e sicurezza: cosa è simulato

L'autenticazione è **simulata**, come consentito dalla traccia. In particolare:

- JSON Server non verifica l'identità di chi fa le richieste: il login consiste in una ricerca dell'utente per email e password.
- Le password sono salvate **in chiaro** in `db.json` (solo a scopo dimostrativo). La password non viene mai conservata nello stato Redux né in `localStorage`.
- I controlli sui ruoli e sulla proprietà dei task sono fatti **solo dal frontend** (route protette, filtri per `userId`, controlli nelle pagine). Chi usa gli strumenti del browser o chiama direttamente l'API può aggirarli.

In un sistema reale questi controlli andrebbero spostati sul server: password con hash, token (ad esempio JWT) emesso al login e verificato a ogni richiesta, autorizzazione per ruolo e proprietà dei dati sul server, validazione dei dati lato server e connessione HTTPS.

## Corrispondenza con i requisiti dell'esame

| Requisito | Dove è soddisfatto |
|---|---|
| Componenti riutilizzabili, rendering condizionale, composizione | `Board` → `Column` → `TaskCard`; `TaskForm` riusato in creazione e modifica; `Board` e `TaskList` riusate dall'admin; colonne vuote, caricamenti ed errori |
| `useState` e `useEffect` | form, filtri, caricamento dei dati all'apertura delle pagine |
| Redux e Thunk | slice `auth`, `tasks`, `users` e relative thunk |
| Almeno 6 pagine, con elenco filtrato e paginato, dashboard e dettaglio | 10 pagine; `/tasks` (filtri e paginazione), `/admin` (dashboard), `/tasks/:id` e `/admin/users/:id` (dettaglio) |
| React Router con routing dinamico | `App.jsx`, `ProtectedRoute`, `RoleRoute`, `useParams` |
| Login simulato e almeno 2 ruoli con viste diverse | ruoli `user` e `admin`, navbar e pagine diverse |
| API esterna o JSON Server | JSON Server con `db.json` |
| Almeno 4 form controllati con validazione | 6 form (vedi la tabella dei form) |
| README | questo file |

## Limiti noti e possibili sviluppi

- Filtri, ordinamento e paginazione sono eseguiti nel browser sui task già scaricati: adatto a poche decine di task; con molti dati andrebbero spostati sul server.
- Nessun aggiornamento in tempo reale: se due utenti modificano gli stessi dati, vedono i cambiamenti solo ricaricando.
- Se un admin elimina un utente connesso su un altro browser, la sessione di quest'ultimo resta valida fino al logout, perché non esistono sessioni lato server.
- Possibili miglioramenti: drag and drop dei task tra le colonne, caricamento differito delle pagine (`React.lazy`), `React.memo` sulle card, backend reale con autenticazione JWT.

## Autore

Antonio Angelo Mele — progetto d'esame del corso Frontend Programming, Epicode Institute of Technology.
AA 2026/27
