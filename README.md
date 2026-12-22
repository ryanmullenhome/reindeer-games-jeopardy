# 🦌 Reindeer Games: Christmas Geometry Jeopardy

A festive, multiplayer **Christmas Geometry Jeopardy** classroom web app built for **GitHub Pages** — zero build step, zero server required!

## 🚪 Separate Student & Teacher Portals
- **Student Page (`index.html`)** — Share your main GitHub Pages URL (`https://<user>.github.io/<repo>/`) with students. It shows **only** the clean Student Room Code join screen, live questions, math symbol keypad, answer submission box, and live scoreboard (no teacher controls).
- **Teacher Host Dashboard (`teacher.html`)** — Open `https://<user>.github.io/<repo>/teacher.html` on your teacher computer/projector to start new game sessions, run the 5×5 board, view & grade live student answers, launch Reindeer Games challenges, and log student results to Google Sheets.

---

## ✨ Features
- **Teacher Host Dashboard (`teacher.html`):**
  - **🆕 Start New Game** button right in the top bar and footer to launch a brand-new session with a fresh 4-character Room Code, fresh teams, and clean response log anytime.
  - Custom team setup (2–6 teams, custom names, festive icons, instant `+100`/`-100` score adjustments).
  - Full **5×5 Jeopardy Board** (25 Christmas Geometry questions + KaTeX math rendering + 12 custom inline SVG diagrams).
  - **📥 Live Student Responses Panel:** See every student's submitted answer in real time, keep answers hidden on the projector until you click **Show Answers**, and review auto-checked `✓` / `✗` grades with 1-click overrides.
  - **📊 Google Sheets Performance Tracking:** Auto-log every student's answers & accuracy straight to a Google Sheet, push a per-student Session Summary tab, or download a 1-click CSV backup.
  - **5 Hidden "Reindeer Games" Challenges** (1 per category), including the built-in **Blind 5-Second Stopwatch** for the Five Second Challenge (hides after `1.5s`, stops on click or Spacebar, tracks closest to `5.00s`).
- **Student Portal (`index.html`):**
  - Clean distraction-free mobile & Chromebook screen.
  - Enter the 4-character Room Code + Name to join.
  - Submit typed math answers (with quick-insert buttons for `°`, `√`, `=`, `<`, `/`, `−`) before the teacher reveals the official answer.

---

## 🚀 Hosting on GitHub Pages

1. Create a GitHub repository (e.g., `reindeer-games-jeopardy`).
2. Upload all files (`index.html`, `teacher.html`, `styles.css`, `js/`, `google-apps-script.gs`, `.nojekyll`, `README.md`) to the repository root.
3. Go to **Settings → Pages → Source**, select **Deploy from a branch** (`main` / `/ (root)`), and click **Save**.
4. Share `https://<your-username>.github.io/reindeer-games-jeopardy/` with students, and bookmark `https://<your-username>.github.io/reindeer-games-jeopardy/teacher.html` for yourself!

---

## 📊 Linking to a Google Sheet (2-Minute Setup)

1. Create or open a Google Sheet where you want to track student performance.
2. Click **Extensions → Apps Script**.
3. Copy the entire script from `google-apps-script.gs` (or click **📊 Sheets → Copy Apps Script Code** inside `teacher.html`), paste it in, and save.
4. Click **Deploy → New deployment → Select type: Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**, authorize once, and copy the Web App URL (`https://script.google.com/macros/s/.../exec`).
6. Paste that URL into **`teacher.html` → 📊 Sheets** (or set `googleSheetsWebhookUrl` in `js/config.js` before pushing to GitHub Pages).

The script automatically creates two tabs in your Google Sheet:
- **`Responses`** — Every student's answer per problem (`Timestamp`, `Room Code`, `Category`, `Points`, `Question ID`, `Student Name`, `Team`, `Student Answer`, `Official Answer`, `Result`, `Score`).
- **`Session Summary`** — Per-student accuracy rollup (`Student Name`, `Team`, `Attempted`, `Correct`, `Accuracy (%)`, `Team Score`).

---

## 📡 Multiplayer Sync Modes

1. **Zero-Config Online Mode (Default):** Uses **PeerJS WebRTC** + local `BroadcastChannel` automatically — no setup needed!
2. **Firebase Realtime Database (Recommended for Strict School Wi-Fi / 25+ Chromebooks):** Create a free Firebase Realtime Database and paste its URL into `js/config.js` (`firebaseConfig.databaseURL`) or inside `teacher.html` → **📡 Sync**.
