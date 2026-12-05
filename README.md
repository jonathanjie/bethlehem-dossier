# The Bethlehem Dossier: Herod's Desk, 4 BC

A two-screen Christmas party tabletop thriller (45–60 minutes, 2–6 players) built for a **Laptop/Projector Main Board** (`/host`) and **Mobile Web Tool Trays** (`/play`).

## How the Two-Screen Tool Trays Work
- **Shared Desk Tray Pool (Soft-Lock Claiming):** In Act 2, four Tool Trays (`A`, `B`, `C`, `D`) sit on Herod's Desk. Players tap any **Open** tray on their phone to claim full interactive control.
- **Peek & Take Over:** If another player holds a tray, anyone else can still **Peek** (live read-only view, ideal for 5–6 players) or tap **Take Over** to swap trays cleanly without losing dial/scroll progress.
- **Phone-to-TV Coupling:** Players never hold their phone over the TV. Instead, each phone acts as a handheld instrument (e.g., Tray B's **rotatable SVG brass astrolabe** or Tray D's **balance scale tare inspector**). Pinning a verified finding slams the artifact onto the TV war-room board and updates shared visuals (compass rose bearing, lantern glow, red-string pins).

## Quick Start (Instant Local Testing — Zero Backend Needed)
```bash
npm install
npm run dev
```
Open **two browser tabs** at `http://localhost:5173`:
1. Tab 1: Click **Open Projector Board (`/host`)**.
2. Tab 2 (and Tab 3, 4...): Click **Join on Mobile (`/play`)** and enter the 4-letter Room Code.

When `VITE_PARTYKIT_HOST` is not set, the app automatically uses the browser's `BroadcastChannel` API so you can test the full game locally across multiple tabs immediately.

## Real Living-Room Play (Laptop + Real Phones via PartyKit)
1. Run PartyKit locally in a second terminal:
   ```bash
   npm run dev:party
   ```
2. Create `.env.local`:
   ```env
   VITE_PARTYKIT_HOST=localhost:1999
   ```
3. For a real Christmas party on Cloudflare (`$0/month` free tier):
   ```bash
   npm run deploy:party
   ```
   Then deploy the Vite frontend (`dist/`) to **Cloudflare Pages** or **Vercel** with `VITE_PARTYKIT_HOST=<your-project>.<your-user>.partykit.dev`.

## Pushing to GitHub
```bash
git init
git add .
git commit -m "Initial scaffold: The Bethlehem Dossier two-screen prototype"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Host Keyboard Shortcuts (on `/host`)
- `H` — Toggle Host Control Drawer (Pause, ±5 min, Courier Burst-In, Fog Over Judea, Auto-Pin, Reset)
- `Space` — Pause / Resume Timer
