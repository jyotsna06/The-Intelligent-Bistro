# The Intelligent Bistro

A full-stack conversational restaurant ordering experience: browse a polished mobile menu, manage a cart, and place orders by **typing or speaking** to an AI assistant. The backend turns natural language into structured cart actions (add, remove, update, clear) as JSON.

**Repository:** [github.com/jyotsna06/The-Intelligent-Bistro](https://github.com/jyotsna06/The-Intelligent-Bistro)

---

## Architecture

```mermaid
flowchart TB
  subgraph Mobile["Mobile App (Expo + React Native)"]
    Menu["Menu Tab\nbrowse · search · add"]
    Assistant["Assistant Tab\nchat · voice mic"]
    Cart["Cart Tab\nquantities · totals"]
    Store["Zustand Cart Store"]
    Menu --> Store
    Assistant --> Store
    Cart --> Store
  end

  subgraph Voice["Voice Input (platform-dependent)"]
    WebSpeech["Expo Go Android\nWeb Speech API"]
    NativeSTT["Dev build\non-device speech"]
    ServerSTT["Fallback\nserver Whisper + polish"]
  end

  Assistant --> WebSpeech
  Assistant --> NativeSTT
  Assistant --> ServerSTT

  subgraph Backend["Node.js API :3001"]
    API["Express"]
    Chat["POST /api/chat\norder parser"]
    Transcribe["POST /api/transcribe\nspeech → text"]
    MenuAPI["GET /api/menu"]
    Rules["Rule-based parser\nfallback"]
    Claude["Anthropic Claude\noptional"]
    Whisper["Local Whisper\noptional fallback"]
    API --> MenuAPI
    API --> Chat
    API --> Transcribe
    Chat --> Rules
    Chat --> Claude
    Transcribe --> Whisper
    Transcribe --> Claude
  end

  WebSpeech -->|"text"| Chat
  NativeSTT -->|"text"| Chat
  ServerSTT --> Transcribe
  Transcribe -->|"text"| Chat
  Assistant -->|"POST message + cart"| Chat
  Menu -->|"GET menu"| MenuAPI
  Chat -->|"actions JSON"| Store
```

### Request flow (text or voice)

```mermaid
sequenceDiagram
  participant U as User
  participant A as Assistant UI
  participant V as Voice layer
  participant B as Backend
  participant C as Claude / Rules
  participant S as Cart store

  U->>A: "Add two spicy chicken sandwiches"
  opt Voice path
    U->>V: Tap mic · speak
    V->>A: Transcript text
  end
  A->>B: POST /api/chat { message, cart }
  B->>C: Parse intent + menu context
  C-->>B: { message, actions[] }
  B-->>A: JSON response
  A->>S: applyActions(ADD, …)
  A-->>U: Confirmation + updated cart
```

### Component overview

| Layer | Responsibility |
|-------|----------------|
| **mobile/** | Expo 54 UI — Menu, Assistant, Cart tabs; NativeWind styling; Zustand state |
| **backend/** | REST API — menu data, NLP → cart actions, optional transcription |
| **Anthropic Claude** | Smarter order parsing + optional transcript cleanup (`ANTHROPIC_API_KEY`) |
| **Rule-based parser** | Works offline when no API key is set |
| **Voice** | Expo Go (Android): on-device Web Speech; dev build: native STT; optional server Whisper |

---

## Project structure

```
The-Intelligent-Bistro/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express server
│   │   ├── data/menu.js          # Menu catalog
│   │   ├── routes/               # menu, chat, transcribe
│   │   └── services/             # orderParser, anthropicClient
│   └── .env.example
├── mobile/
│   ├── app/(tabs)/               # Menu, Assistant, Cart screens
│   ├── src/
│   │   ├── api/client.ts         # API + LAN IP detection
│   │   ├── store/cartStore.ts    # Cart state
│   │   ├── hooks/useVoiceInput.ts
│   │   └── components/
│   └── .env.example
└── README.md
```

---

## Quick start

### Prerequisites

- Node.js 18+
- npm
- [Expo Go](https://expo.dev/go) on your phone (or Android emulator)
- Anthropic API key (recommended) — [console.anthropic.com](https://console.anthropic.com/)

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env   # Windows; use cp on macOS/Linux
```

Edit `backend/.env`:

```env
PORT=3001
ANTHROPIC_API_KEY=sk-ant-your-key-here
ANTHROPIC_MODEL=claude-3-5-haiku-latest
```

```bash
npm start
```

Verify:

- http://localhost:3001/health
- http://localhost:3001/api/menu

### 2. Mobile

```bash
cd mobile
npm install --legacy-peer-deps
```

For a **physical device**, create `mobile/.env` with your PC’s Wi‑Fi IP (same network as phone):

```env
EXPO_PUBLIC_API_URL=http://192.168.x.x:3001
```

```bash
npm start
```

Scan the QR code with Expo Go. Use `npm start` (runs `expo start --offline`) if campus Wi‑Fi blocks Expo’s servers.

---

## Using the app

| Tab | What you can do |
|-----|------------------|
| **Menu** | Browse by category, search, pick variants, add to cart |
| **Assistant** | Type or tap mic — e.g. *“Add two spicy chicken sandwiches and a large water”* |
| **Cart** | Change quantities, remove items, view totals |

### Voice (Assistant mic)

1. Tap the **microphone**.
2. Speak your order clearly, then **pause**.
3. The transcript is sent to the backend; cart updates automatically.

- **Expo Go on Android:** uses on-device Web Speech (no Whisper download on PC).
- **Dev build** (`npx expo run:android`): can use native speech recognition.
- **Typing** always works and uses the same AI pipeline.

---

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/api/menu` | Full menu |
| `POST` | `/api/chat` | Natural language → `{ message, actions }` |
| `POST` | `/api/transcribe` | Audio upload → `{ text }` (optional fallback) |

### Example: chat

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d "{\"message\":\"Add two spicy chicken sandwiches and a large water\",\"cart\":[]}"
```

```json
{
  "message": "Added 2× Spicy Chicken Sandwich and 1× Still Water (Large).",
  "actions": [
    { "type": "ADD", "itemId": "spicy-chicken-sandwich", "quantity": 2 },
    { "type": "ADD", "itemId": "water", "quantity": 1, "variantId": "large" }
  ]
}
```

### Cart action types

`ADD` · `REMOVE` · `UPDATE` · `CLEAR` · `VIEW_CART` · `VIEW_MENU` · `UNKNOWN`

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| Mobile | Expo 54, Expo Router, React Native, NativeWind, Zustand |
| Backend | Node.js, Express, Multer |
| AI | Anthropic Claude (optional), rule-based fallback |
| Voice | Web Speech (Expo Go), expo-speech-recognition (dev build), local Whisper (optional) |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| App can’t reach server | Backend running; phone and PC on same Wi‑Fi; set `EXPO_PUBLIC_API_URL` |
| Expo `fetch failed` on start | Use `npm start` (offline mode) |
| Expo Go 500 / bundler error | `cd mobile && npm install --legacy-peer-deps`, restart with `npm start` |
| Voice / transcribe errors | Use Android Expo Go Web Speech; or type the order |
| `ANTHROPIC_API_KEY` | Set in `backend/.env` only — never commit `.env` |

---

## License

MIT — see course/project requirements as applicable.
