# The Intelligent Bistro — Submission Guide

**GitHub:** https://github.com/jyotsna06/The-Intelligent-Bistro

Use this document for your **5-minute Loom walkthrough** and application checklist.

---

## Submission checklist

| Requirement | Status | Notes |
|-------------|--------|--------|
| GitHub repo (frontend + backend) | ✅ | `mobile/` (Expo) + `backend/` (Node/Express) |
| 5-min Loom video | ⬜ You record | Follow script below (~5:00) |
| UI experience & usability | ⬜ Demo in video | Menu, cart, checkout, confirmation |
| AI-driven cart interactions | ⬜ Demo in video | Assistant tab — type or voice |
| Code structure + AI tools overview | ⬜ Demo in video | Last ~90 seconds |

**Before recording:** Backend running (`cd backend && npm start`), Expo app running (`cd mobile && npm start`), phone on same Wi‑Fi with `EXPO_PUBLIC_API_URL` set in `mobile/.env`.

---

## 5-minute Loom script (read naturally — don’t rush)

**Total target: 4:45–5:15**

---

### [0:00–0:30] Introduction

> “Hi, I’m [Your Name]. This is **The Intelligent Bistro** — a full-stack mobile ordering app I built for [course/role name].
>
> The idea is simple: guests browse a restaurant menu on their phone, but they can also **order in plain English** using an AI assistant — by typing or speaking. The backend turns that language into **structured cart actions** — add, remove, update — and the app applies them reliably. There’s also a normal menu UI, a cart, and a full checkout flow with order confirmation.
>
> The repo is on GitHub — frontend in `mobile/`, API in `backend/`. I’ll walk through the product first, then the architecture.”

---

### [0:30–2:00] UI experience & usability (~90 sec)

**Screen: Menu tab**

> “On the **Menu** tab, users can search dishes, filter by category — Starters, Mains, Drinks — and add items with optional variants like drink size. Everything uses a consistent bistro design system — warm colors, clear typography, food imagery.”

**Action:** Tap a category chip → scroll → tap **Add to cart** on one item.

> “Cart state is managed with **Zustand** on the device, so adds are instant with no page reload.”

**Screen: Cart tab**

> “The **Cart** tab shows line items with quantity steppers, subtotal, tax, and total. I can clear the cart or place an order.”

**Action:** Tap **Place order**.

**Screen: Order confirmation**

> “Checkout calls `POST /api/orders`. The server validates items against the menu and returns an order ID — like **B-1043** — plus an estimated ready time. The confirmation screen summarizes everything, and the last order is saved locally with **AsyncStorage** so users can reopen it from an empty cart.”

**Action:** Tap **Back to menu**.

---

### [2:00–3:30] AI-driven cart interactions (~90 sec)

**Screen: Assistant tab**

> “This is the differentiator — the **AI concierge**. I can type a natural order or use the microphone.”

**Action (typed — use a reliable phrase):**

Type: `Add two spicy chicken sandwiches and a large water` → Send.

> “The app sends my message **plus the current cart** to `POST /api/chat`. The backend uses **Anthropic Claude** when an API key is configured, with a **rule-based parser as fallback** so the demo still works offline or without a key.
>
> The model doesn’t mutate the cart directly — it returns JSON **actions** like `ADD` with `itemId`, `quantity`, and `variantId`. The mobile client runs those through a single `applyActions` function in the cart store. That separation keeps ordering **predictable and testable**.”

**Action:** Open **Cart** — show items were added.

**Optional (if time — voice, ~20 sec):**

> “On Android Expo Go, voice uses the **Web Speech API** via a small WebView bridge. Dev builds can use native speech recognition, and there’s an optional server transcription route with Whisper.”

Tap mic → say a short order → pause.

---

### [3:30–4:45] Code structure & AI tools (~75 sec)

**Screen: GitHub or IDE — project root**

> “Repo layout is intentional:
>
> - **`backend/`** — Express API: `routes/` for menu, chat, orders, transcribe; `services/orderParser.js` for NLP → actions; `services/orderService.js` for checkout.
> - **`mobile/`** — Expo Router app: `app/(tabs)/` for Menu, Assistant, Cart; `src/store/` for Zustand; `src/api/client.ts` for all HTTP calls with automatic LAN IP detection for physical devices.
>
> **AI tools I used:**
> - **Anthropic Claude** (`claude-3-5-haiku` or similar) for conversational order parsing and optional transcript cleanup.
> - **Cursor** as my IDE — for scaffolding, debugging NativeWind navigation issues, and iterating on UI.
> - **Rule-based fallback** I wrote myself — word numbers, menu keyword matching — so the system degrades gracefully.
>
> Key design choice: **structured actions, not free-form cart edits** — the LLM suggests operations; the app enforces business rules and prices from the menu catalog.”

**Optional quick file flash (~15 sec):**

- `backend/src/services/orderParser.js`
- `mobile/src/store/cartStore.ts` → `applyActions`
- `mobile/app/(tabs)/chat.tsx`

---

### [4:45–5:00] Closing

> “To run it locally: start the backend on port 3001, set `EXPO_PUBLIC_API_URL` to your PC’s IP in `mobile/.env`, and run Expo. README has full setup steps.
>
> Thanks for watching — happy to discuss the parser design, voice pipeline, or how I’d add payments and order history in production.”

---

## Demo phrases that work reliably

Use these during the Loom if live AI is slow:

| Say or type | Expected result |
|-------------|-----------------|
| `Add two spicy chicken sandwiches and a large water` | Adds 2 sandwiches + 1 large water |
| `Add a classic burger and truffle fries` | Adds burger + fries |
| `Show my cart` | Assistant replies; may navigate to cart |
| `Clear my cart` | Empties cart |

---

## One-paragraph project summary (for cover letter / form)

> The Intelligent Bistro is a React Native (Expo) mobile app with a Node.js/Express backend that lets users browse a restaurant menu and place orders via traditional UI or natural-language AI. Speech and text requests are parsed into structured cart actions (ADD/REMOVE/UPDATE/CLEAR) using Anthropic Claude with a rule-based fallback. The app features category filtering, variant selection, Zustand cart state, voice input on Expo Go, server-side order validation at checkout, and a confirmation screen with persisted order details.

---

## Tech stack (quick reference)

| Layer | Stack |
|-------|--------|
| Mobile | Expo 54, Expo Router, React Native, NativeWind, Zustand, AsyncStorage |
| Backend | Node.js, Express, Anthropic SDK |
| AI | Claude (order parsing), rule-based fallback |
| Voice | Web Speech (Expo Go), expo-speech-recognition (dev build), optional Whisper |

---

## Loom recording tips

1. **Portrait or landscape** — landscape is easier for split IDE demos; portrait matches the app.
2. **Mute notifications**; close unrelated tabs.
3. **Pre-load the app** and add one item before recording so the cart isn’t empty.
4. If the network fails, say: “The app falls back to local order creation so checkout still completes” — then show Place order anyway.
5. Keep the GitHub URL in the video description.

---

## API endpoints (if asked)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/menu` | Menu catalog |
| POST | `/api/chat` | NL → `{ message, actions }` |
| POST | `/api/orders` | Place order → `{ order }` |
| POST | `/api/transcribe` | Audio → text (optional) |
| GET | `/health` | Health check |
