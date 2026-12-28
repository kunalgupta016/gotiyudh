# GOTI YUDH – 3D Indian Village Board Game

A realistic-stylized 3D strategy board game set in a traditional Indian village courtyard (**Bharatiya Gaav Chaupal**), built with **React, TypeScript, Three.js (React Three Fiber), Tailwind CSS, WebSockets, and PWA** support.

- **Play on Web / PWA:** https://gotiyudh.vercel.app
- **Play on itch.io:** https://kunalgupta.itch.io/goti-yudh

---

## Features

- **Authentic 3D Village Courtyard (*Chaupal*)**
  - Warm sunset lighting, natural shadows, mud-plastered (*lipai*) walls, carved wooden door, glowing shuttered window, woven *charpai*, terracotta *matka* pots, flickering brass lanterns, handwoven *dari* rug, and drifting evening dust motes.
- **Handcrafted 3D Wooden Board & 18 Gotis**
  - Exact 21-intersection geometry (`A1`–`A9`, `ML`, `C`, `MR`, `B1`–`B9`) with recessed dark-ebony & brass-inlaid lines and carved intersection sockets.
  - 9 glossy Red gotis vs 9 glossy Blue gotis sharing a consistent lathe-turned 3D profile, with parabolic jump arcs, landing bounce, selection glow, and capture particle bursts.
- **Three Game Modes**
  - **Local 2-Player (Pass & Play):** Customizable team names and first-move selection.
  - **vs Computer (Bot AI):** Choose **Easy**, **Medium**, or **Hard** (Alpha-Beta Minimax) and play as Red or Blue.
  - **Online Multiplayer:** **Public Matchmaking** or **Private Room Code** (6-character invite code) synced in real time over WebSockets.
- **Bilingual Rules (English & Hinglish)**
  - In-game **How to Play** modal with visual diagrams and a one-tap **English / Hinglish** toggle.
- **Offline Procedural Audio**
  - Built-in Web Audio synthesizer for wooden taps, captures, turn chimes, victory arpeggios, and peaceful rural *bansuri/tanpura* ambience with independent Music and SFX controls.
- **Installable Mobile-First PWA**
  - Responsive portrait & landscape camera framing, touch-friendly targets, custom app icons, web manifest, and Workbox service worker for offline local & vs-Bot play.

---

## Exact Game Rules

1. **Setup:** Red starts with 9 gotis at the top (`A1`–`A9`), Blue starts with 9 gotis at the bottom (`B1`–`B9`), and the 3 middle intersections (`ML`, `C`, `MR`) start empty.
2. **Normal Movement:** Players take turns moving one goti by **one step** along a connected engraved line to an adjacent empty intersection. No skipping or moving onto occupied points.
3. **Capture & Chain Jumps:** Jump over an adjacent opponent goti along a **straight connected line** to land on the empty intersection immediately beyond it.
   - Capturing is **optional** (never compulsory).
   - If another capture is available from the landing intersection, you may chain **multiple captures** in the same turn or click **End Turn** to stop.
   - Own pieces cannot be jumped over.
4. **Winning:** The first player to capture all 9 opponent gotis wins. No kings, promotions, or special powers.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Multiplayer:** Node.js HTTP + `ws` WebSocket server (proxied at `/ws`)
- **PWA:** `vite-plugin-pwa` (Workbox precaching & standalone manifest)
- **Testing:** Vitest

---

## Project Structure

```text
gotiyudh/
├── public/                     # PWA icons (icon.svg, pwa-192x192.png, pwa-512x512.png, apple-touch-icon.png)
├── server/
│   └── multiplayerServer.mjs   # WebSocket server for public matchmaking & private rooms
├── src/
│   ├── audio/
│   │   └── soundEngine.ts      # Procedural Web Audio SFX & village ambience
│   ├── components/
│   │   ├── GameHUD.tsx         # Turn indicator, scores, pause menu & controls
│   │   ├── GameModeScreen.tsx  # 2-Player, vs Bot & Online Lobby UI
│   │   ├── HomeScreen.tsx      # Main menu & PWA install prompt
│   │   ├── HowToPlayModal.tsx  # English / Hinglish rules with diagrams
│   │   ├── SettingsModal.tsx   # Music, SFX & 3D graphics quality settings
│   │   └── VictoryModal.tsx    # Match summary & celebration screen
│   ├── game/
│   │   ├── __tests__/          # Unit tests for rules engine & Bot AI
│   │   ├── boardGeometry.ts    # Exact 21 nodes, 36 edges & collinear jump table
│   │   ├── botAI.ts            # Easy, Medium & Hard (Minimax) AI
│   │   ├── engine.ts           # Pure game rules, move validation & turn logic
│   │   └── types.ts            # Core TypeScript types
│   ├── multiplayer/
│   │   └── multiplayerClient.ts # Browser WebSocket client
│   ├── three/
│   │   ├── boardScale.ts       # Grid-to-3D world coordinate mapping
│   │   ├── CameraController.tsx # Aspect-aware OrbitControls & camera reset
│   │   ├── GameBoard3D.tsx     # 3D wooden board, inlays, sockets & move indicators
│   │   ├── GotiPiece3D.tsx     # 3D goti mesh, animations & capture particles
│   │   ├── GotiYudhScene.tsx   # R3F Canvas & quality configuration
│   │   ├── proceduralTextures.ts # Canvas-generated wood, mud, courtyard & charpai textures
│   │   └── VillageEnvironment.tsx # Chaupal architecture, lanterns, pots, charpai & sky
│   ├── utils/
│   │   └── storage.ts          # LocalStorage persistence for settings
│   ├── App.tsx                 # Root game controller
│   └── index.css               # Global Tailwind & mobile viewport styles
├── index.html
├── package.json
└── vite.config.ts              # Vite, Tailwind, PWA & /ws proxy config
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development
Start the multiplayer WebSocket server in one terminal and the Vite dev server in another:
```bash
# Terminal 1 – Multiplayer server (port 8080)
npm run server

# Terminal 2 – Frontend dev server
npm run dev
```

### 3. Production Build & Preview
```bash
npm run build
npm run server
npm run preview -- --port 4173
```

### 4. Share Online with Cloudflare Tunnel
Make sure `npm run server` and `npm run preview -- --port 4173` are running, then expose port `4173` over HTTPS:
```bash
cloudflared tunnel --url http://localhost:4173
```

### 5. Run Tests
```bash
npx vitest run
```
