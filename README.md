# 🥷 Recipes For Ninjas — Full Stack Application

Una full-stack application nata dal tutorial di **Tailwind CSS** del canale *Net Ninja*,
trasformata in un'app completa con **backend** (FastAPI + SQLModel + SQLite + JWT) e
**frontend** (React + Tailwind CSS).

L'app mostra una collezione di ricette ("Recipes For Ninjas"), permette di registrarci,
fare login, aggiungere nuove ricette con **upload di un'immagine dal disco** e gestire
i propri dati. Il database parte **già popolato** con ricette di esempio e utenti demo.

---

## 📁 Struttura del progetto

```
recipes-for-ninjas/
├── backend/                    # API REST (Python)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # App FastAPI, rotte, upload
│   │   ├── database.py         # Engine SQLite + creazione tabelle
│   │   ├── models.py           # Modelli SQLModel (User, Recipe)
│   │   ├── schemas.py          # Schemi Pydantic (validazione input/output)
│   │   ├── security.py         # JWT, bcrypt, dipendenze auth
│   │   ├── seed.py             # Dati iniziali (ricette + utenti demo)
│   │   └── seed_images/        # Immagini delle ricette seed
│   ├── requirements.txt
│   └── venv/                   # Virtualenv (non versionato)
│
├── frontend/                   # SPA React + Vite + Tailwind
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js          # Proxy verso il backend
│   └── src/
│       ├── main.jsx            # Entry point React
│       ├── App.jsx             # Routing
│       ├── api.js              # Client HTTP verso il backend
│       ├── auth.jsx            # Context di autenticazione (JWT via cookie)
│       ├── index.css           # Tailwind + stili custom (card, badge, btn)
│       ├── components/
│       │   ├── Layout.jsx      # Navbar laterale + header autenticazione
│       │   └── RecipeCard.jsx  # Card ricetta (stile originale)
│       └── pages/
│           ├── Home.jsx        # Lista ricette (Latest / Most Popular)
│           ├── RecipeDetail.jsx# Dettaglio singola ricetta
│           ├── EditRecipe.jsx  # Modifica ricetta (solo proprietario)
│           ├── AddRecipe.jsx   # Nuova ricetta + upload immagine
│           ├── Login.jsx
│           ├── Signup.jsx
│           ├── About.jsx
│           └── Contact.jsx
│
└── README.md
```

---

## 🛠️ Tecnologie

| Livello | Tecnologia | Ruolo |
|--------|-----------|-------|
| Backend | **Python 3.11+** | Linguaggio |
| Backend | **FastAPI** | Framework REST |
| Backend | **SQLModel** | ORM (tabelle + validazione) |
| Backend | **Pydantic v2** | Validazione e serializzazione dei dati |
| Backend | **SQLite** | Database file-based |
| Backend | **PyJWT** | Token JWT per l'autenticazione |
| Backend | **bcrypt** | Hash delle password |
| Frontend | **React 18** | UI |
| Frontend | **Vite** | Build / dev server |
| Frontend | **Tailwind CSS v3** | Stili (grafica originale preservata) |
| Frontend | **react-router-dom** | Routing SPA |

---

## 🚀 Avvio rapido

### 1. Backend (porta 8000)

```bash
cd backend

# crea il virtualenv (una volta sola)
python3 -m venv venv

# installa le dipendenze (una volta sola)
./venv/bin/pip install -r requirements.txt

# avvia l'API
./venv/bin/uvicorn app.main:app --reload --port 8000
```

All'avvio l'app:
- crea il database `backend/foodninja.db`;
- **popola automaticamente il database** con 10 ricette e 4 utenti demo (vedi sezione "Dati iniziali");
- copia le immagini seed in `backend/uploads/`.

### 2. Frontend (porta 5173)

```bash
cd frontend

# installa le dipendenze (una volta sola)
npm install

# avvia il dev server
npm run dev
```

Apri <http://localhost:5173>. Il dev server di Vite **proxya** `/api` e `/uploads` verso
il backend su `http://localhost:8000`, quindi non servono configurazioni CORS particolari.

> Le credenziali di default per un login immediato:
> - `ninja` / `ninja123`
> - `mario` / `mario123`
> - `sakura` / `sakura123`
> - `diego` / `diego123`

### Build di produzione

```bash
cd frontend
npm run build        # genera dist/
npm run preview      # serve la build locale
```

---

## 🔑 Autenticazione (JWT + Cookie)

Il flusso è completamente basato su **cookie httpOnly**:

1. `POST /api/register` crea l'utente (password salvata **hashata con bcrypt**).
2. `POST /api/login` verifica le credenziali e imposta un cookie httpOnly
   `access_token` contenente un **JWT** firmato con `HS256` (scadenza 24h).
3. Il cookie viene inviato automaticamente dal browser ad ogni richiesta;
   il frontend usa `credentials: 'include'`.
4. `GET /api/me` restituisce l'utente corrente leggendo il token dal cookie.
5. `POST /api/logout` elimina il cookie.

Il backend accetta anche l'header `Authorization: Bearer <token>` come alternativa al cookie
(torna utile per testare con cURL o per client non-browser).

La chiave segreta JWT è definita in `backend/app/security.py` (`SECRET_KEY`):
**in produzione va cambiata** e spostata in una variabile d'ambiente.

---

## 🍽️ API — Rotte disponibili

Documentazione interattiva generata da FastAPI: <http://localhost:8000/docs>

### Autenticazione
| Metodo | Endpoint | Descrizione | Auth |
|--------|----------|-------------|------|
| POST | `/api/register` | Registrazione (`username`, `email`, `password`) | — |
| POST | `/api/login` | Login, imposta il cookie JWT | — |
| POST | `/api/logout` | Logout, elimina il cookie | — |
| GET | `/api/me` | Utente corrente | ✅ |
| DELETE | `/api/account` | Cancella l'account e tutte le sue ricette (con le relative immagini upload) | ✅ |

### Ricette
| Metodo | Endpoint | Descrizione | Auth |
|--------|----------|-------------|------|
| GET | `/api/recipes` | Elenco di tutte le ricette | — |
| GET | `/api/recipes/{id}` | Dettaglio ricetta | — |
| POST | `/api/recipes` | Crea ricetta (**multipart/form-data**, campi `ingredients`/`instructions`, campo `image` opzionale) | ✅ |
| PUT | `/api/recipes/{id}` | Modifica ricetta (JSON) | ✅ (solo proprie) |
| DELETE | `/api/recipes/{id}` | Elimina ricetta | ✅ (solo proprie) |

### Esempio di creazione con cURL

```bash
curl -X POST http://localhost:8000/api/recipes \
  -b cookies.txt \
  -F "title=Dragon Fire Tacos" \
  -F "ingredients=Tofu
Tortillas
Avocado
Lime" \
  -F "instructions=1. Season and fry the tofu.
2. Warm the tortillas and fill them." \
  -F "cook_time=20" \
  -F "category=latest" \
  -F "image=@/percorso/immagine.jpg"
```

### Upload immagini

- L'immagine viene salvata in `backend/uploads/` con nome univoco (timestamp).
- L'URL restituito (`/uploads/<nome>`) viene servito come file statico.
- **Se l'immagine non viene caricata**, il frontend usa un'immagine di fallback:
  `https://placehold.co/400x260` (servizio gratuito). Alcune ricette seed usano
  direttamente foto da **Unsplash** come fallback dimostrativo.

---

## 🧬 Dati iniziali (seed)

L'applicazione **non parte mai con il database vuoto**: al primo avvio viene eseguito
il seeding automatico (funzione `seed_all()` in `backend/app/seed.py`).

Contenuto:
- **10 ricette** distribuite tra le categorie `latest` e `popular`
  (le prime 6 con le immagini originali del tutorial, 4 con foto di Unsplash);
- **4 utenti demo**: `ninja/ninja123`, `mario/mario123`, `sakura/sakura123`,
  `diego/diego123`;
- ogni ricetta è **collegata** al proprio autore tramite `user_id` (Mario → `mario`,
  Sakura → `sakura`, Diego → `diego`), quindi modificabile/cancellabile da quel profilo.

Il seeding è **idempotente**: se i dati esistono già, non vengono duplicati.

### Re-seed manuale

Per ricreare il database da zero (utile in sviluppo):

```bash
cd backend
rm -f foodninja.db uploads/*.jpg
./venv/bin/python -m app.seed
```

---

## 🌐 Pagine del frontend

| Rotte | Pagina | Descrizione |
|-------|--------|-------------|
| `/` | Home | Ricette in "Latest" e "Most Popular" (grafica originale del tutorial) |
| `/recipes/:id` | Dettaglio | Immagine, tempo di cottura, autore, descrizione, bottoni Edit/Delete (se proprietario) |
| `/recipes/:id/edit` | Modifica | Form precompilato per aggiornare la ricetta (solo proprietario) |
| `/add` | Nuova ricetta | Form con upload immagine dal disco (richiede login) |
| `/login` | Login | Autenticazione |
| `/signup` | Registrazione | Crea account |
| `/about` | About | Info sull'app |
| `/contact` | Contact | Modulo di contatto (frontend-only) |

> I bottoni **Edit** e **Delete** nel dettaglio ricetta compaiono solo al
> proprietario (ricette create dall'utente loggato). Le ricette seed sono
> collegate agli utenti demo tramite `user_id` (Mario → `mario`, Sakura →
> `sakura`, Diego → `diego`).

La grafica originale (colori `primary: #FF6363`, font **Nunito**, card/badge/btn custom)
è stata preservata in `frontend/src/index.css` e `tailwind.config.js`.

---

## 🔧 Risoluzione problemi

- **Porta 8000 già occupata** → cambia porta: `uvicorn app.main:app --port 8001`
  e aggiorna il target nel proxy di `frontend/vite.config.js`.
- **Login non funziona** → assicurati che il cookie sia stato accettato
  (stesso dominio/origine per frontend e API, oppure usa il proxy di Vite).
- **Immagine non visibile** → controlla che `backend/uploads/` esista e che il file
  sia presente; altrimenti viene mostrato il fallback.
- **Voglio resettare tutto** → `rm -f backend/foodninja.db backend/uploads/*.jpg`
  e riavvia il backend (il seed riparte automaticamente).