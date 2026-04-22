# MathQuiz — Real-Time Multiplayer Math Battle

A fast-paced multiplayer math quiz game with real-time scoring. Race your friends to answer math questions before time runs out!

## Tech Stack

| Layer    | Tech                          |
|----------|-------------------------------|
| Frontend | React + Vite + Plain CSS      |
| Backend  | Node.js + Express + Socket.IO |
| Hosting  | Netlify (client) + Render (server) |

---

## Local Development

### Prerequisites
- Node.js 18+
- npm

### 1. Clone & Setup

```bash
git clone https://github.com/ajju-ai05/mathQuizGame
cd mathquiz
```

### 2. Start the Backend

```bash
cd server
npm install

# Create your local .env
cp .env.example .env
# Edit .env: set PORT=5000, CLIENT_URL=http://localhost:5173

npm run dev   # uses nodemon for hot reload
# OR
npm start     # plain node
```

Server runs at: `http://localhost:5000`

### 3. Start the Frontend

```bash
cd ../client
npm install

# Create your local .env
cp .env.example .env.local
# Edit .env.local:
#   VITE_API_URL=http://localhost:5000
#   VITE_SOCKET_URL=http://localhost:5000

npm run dev
```

Frontend runs at: `http://localhost:5173`

Open **two browser tabs** to test multiplayer locally!

---

## Environment Variables

### Server (`server/.env`)

| Variable     | Description                          | Example                                  |
|--------------|--------------------------------------|------------------------------------------|
| `PORT`       | Port for the Express server          | `5000`                                   |
| `CLIENT_URL` | Deployed frontend URL (for CORS)     | `https://your-app.netlify.app`           |

### Client (`client/.env.local`)

| Variable          | Description                  | Example                               |
|-------------------|------------------------------|---------------------------------------|
| `VITE_API_URL`    | Backend REST URL             | `https://your-backend.onrender.com`   |
| `VITE_SOCKET_URL` | Backend Socket.IO URL        | `https://your-backend.onrender.com`   |

---

## Deployment

### Step 1 — Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2 — Deploy Backend on Render

1. Go to [render.com](https://render.com) → **New Web Service**
2. Connect your GitHub repo
3. Set **Root Directory**: `server`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Add **Environment Variables**:
   - `CLIENT_URL` = *(leave blank for now, fill after Netlify deploy)*
   - `PORT` = `5000` *(Render overrides this automatically)*
7. Deploy → copy your Render URL (e.g. `https://mathquiz-api.onrender.com`)

### Step 3 — Deploy Frontend on Netlify

1. Go to [netlify.com](https://netlify.com) → **Add New Site → Import from Git**
2. Connect your GitHub repo
3. Set **Base directory**: `client`
4. Set **Build command**: `npm run build`
5. Set **Publish directory**: `client/dist`
6. Add **Environment Variables**:
   - `VITE_API_URL` = `https://mathquiz-api.onrender.com`
   - `VITE_SOCKET_URL` = `https://mathquiz-api.onrender.com`
7. Deploy → copy your Netlify URL (e.g. `https://mathquiz.netlify.app`)

### Step 4 — Update Render with Netlify URL

1. Go back to Render → your service → **Environment**
2. Update `CLIENT_URL` = `https://mathquiz.netlify.app`
3. Save → Render will redeploy automatically

---

## How It Works

### Frontend ↔ Backend Connection
- The frontend connects to the backend via Socket.IO using `VITE_SOCKET_URL`
- All game state lives on the server — clients are pure UI
- `GameContext.jsx` manages the single persistent socket connection

### Real-Time Sync Flow
```
Player A creates room → server assigns 6-char code → Player B joins with code
Host configures settings (time, difficulty, mode, question count)
Host clicks Start → server generates questions → broadcasts to all players
Each question: configurable countdown on SERVER (15/30/60s) → auto-advances
Player answers → server validates → updates score → broadcasts live leaderboard
All questions done → server emits gameEnd with sorted final scores
```

### Scoring
- Correct answer: **500–1000 points** (based on how fast you answered)
- Wrong answer: **0 points**
- Formula: `points = round(1000 × (0.5 + 0.5 × (1 − timeTaken / timeLimit)))`

---

## Common Deployment Issues

| Problem | Fix |
|---|---|
| Socket.IO connection fails | Ensure `CLIENT_URL` on Render matches your exact Netlify URL (no trailing slash) |
| CORS error in browser | Set `CLIENT_URL` env var on Render to your Netlify domain |
| 404 on page refresh | `netlify.toml` redirects handle this — make sure the file is in `client/` |
| Render goes to sleep | Free tier sleeps after 15min inactivity — first load is slow, upgrade to paid for always-on |
| Env vars not working | Vite requires `VITE_` prefix; rebuild after changing env vars |

---

## Project Structure

```
mathquiz/
├── README.md
├── client/                        # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── netlify.toml               # SPA redirect rule for Netlify
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                # Router + GameProvider
│       ├── index.css              # All styles (plain CSS, no framework)
│       ├── context/
│       │   └── GameContext.jsx    # Socket.IO lifecycle + global state
│       ├── pages/
│       │   ├── AuthPage.jsx       # Login / signup / guest skip
│       │   ├── LoginPage.jsx      # Username entry + create/join room
│       │   ├── LobbyPage.jsx      # Room lobby + settings panel
│       │   ├── GamePage.jsx       # Live game (question, timer, leaderboard)
│       │   └── ResultsPage.jsx    # Final scores + play again
│       └── components/
│           ├── Timer.jsx          # SVG circular countdown (rAF)
│           ├── Leaderboard.jsx    # Live score table
│           ├── PlayerList.jsx     # Connected players with avatars
│           └── SettingsPanel.jsx  # Game configuration UI
└── server/                        # Node.js + Socket.IO backend
    ├── server.js                  # All server logic (single file)
    ├── .env.example
    └── package.json
```
