# SmartScheduler

> **Study Smart. Not Hard.**

SmartScheduler is a personal study intelligence platform that watches how you study, learns who you are, and builds a schedule around your brain — not someone else's. It tracks your focus in real time using your webcam, runs three validated psychological assessments, and generates a weekly study plan calibrated to your chronotype, personality, and attention profile.

The core insight behind it: 30 minutes of extreme focus beats 3 hours of distracted grinding. SmartScheduler makes that possible every day.

---

![Landing page](screenshots/s1.png)
*The landing page — dark, minimal, direct. No noise.*

---

## What It Does

| Feature | How it works |
|---|---|
| **Real-time focus tracking** | MediaPipe FaceMesh detects eye aspect ratio, head pitch, and yaw every frame. Distraction drains your score; sustained gaze restores it. |
| **3D Owl companion** | A pink Three.js owl mirrors your head pose live. Its eyes glow brighter when you're focused and dim when you drift. It wears gold glasses. |
| **OCEAN personality test** | 60-question Big Five assessment. Scores map to 32 personality types and directly influence your suggested session length. |
| **ASRS attention screening** | 18-question ADHD attention and impulsivity screener. Results inform focus expectations and session pacing. |
| **MCTQ chronotype form** | Identifies whether you're a Morning Lark, Night Owl, or Intermediate — determines which hours of the day your schedule targets. |
| **Adaptive schedule** | Fully client-side schedule generation. Assigns your subjects to your peak and secondary focus windows, with session types drawn from your study flow. |
| **Focus history graph** | Every session is compressed into an hourly summary stored in localStorage. The Schedule panel renders your historical focus by hour as a colour-coded bar chart. |
| **i18n** | English, Korean, and Russian — switchable instantly from your profile. |

---

## Screenshots

![How It Works diagram](screenshots/s2.png)
*The "How It Works" modal — an animated data-flow diagram showing the five inputs flowing into the adaptive engine and producing four outputs.*

![Sign up / Sign in](screenshots/s3.png)
*The auth panel slides in from the right over the landing page. Email + password, no email verification, no friction.*

![Study session — owl idle](screenshots/s4.png)
*The study session before the camera is on. The pink owl breathes gently and sways in idle mode. Timer is stopped.*

![Study session — camera active, focus score live](screenshots/s5.png)
*Camera on, session running. The owl tracks your head pose. The focus score badge shows live. Distraction (looking down, sideways, or eyes closed) drains the score in real time.*

![Personality tests panel](screenshots/s6.png)
*The Tests panel listing all three assessments with completion checkmarks, time estimates, and colour-coded entry buttons.*

![OCEAN test in progress](screenshots/s7.png)
*The OCEAN question runner — animated question transitions, colour-matched choice buttons, live progress bar.*

![MCTQ chronotype form](screenshots/s8.png)
*The MCTQ form — chronotype selector, sleep schedule time pickers, and energy level sliders.*

![Schedule panel with focus history chart](screenshots/s9.png)
*The Schedule panel. Top: OCEAN trait bars and chronotype card. Middle: focus history bar chart with per-hour averages from your past sessions. Bottom: suggested weekly plan blocks.*

![Profile panel — subject management](screenshots/s10.png)
*The Profile panel — add subjects, toggle study days (M–S buttons), pick study flow types (learning / practice / review / research / memorization / discussion), and flip the camera auto-start toggle.*

---

## Tech Stack

### Server
- **Runtime:** Bun
- **Framework:** Express.js
- **Database:** MongoDB via Mongoose
- **Auth:** JWT in an httpOnly cookie + device fingerprint (UUID cookie)
- **Password hashing:** Bun's built-in `Bun.password` (Argon2)

### Client (Web)
- **Framework:** React 18 (no router — single-page, state-driven)
- **Build:** Vite + TypeScript
- **Styling:** Tailwind CSS v4 + inline styles (no component library)
- **Animation:** Framer Motion
- **3D owl:** Three.js
- **Face tracking:** MediaPipe FaceMesh (CDN, loaded via `<script>` in `index.html`)
- **Persistence:** `localStorage` for session frames, daily summaries, and language preference

### Mobile (iOS & Android)
- **Framework:** React Native 0.74 via Expo SDK 51
- **Navigation:** React Navigation 6 (native stack + bottom tabs)
- **Auth storage:** `expo-secure-store` for JWT token and device ID (header-based, no cookies)
- **Face tracking:** `expo-face-detector` — eye-open probability + yaw angle via native ML (Apple Vision / MLKit)
- **2D Owl:** SVG owl built with `react-native-svg`, breathing animation via `Animated`
- **Session storage:** `@react-native-async-storage/async-storage` for focus frames and summaries
- **Charts:** `react-native-svg` for the hourly focus bar chart on the Schedule screen

---

## Project Structure

```
smart-scheduler/
├── mobile/                  # React Native app (Expo SDK 51)
│   ├── App.tsx               # Root — lang init, auth check, navigation container
│   ├── app.json              # Expo config (camera + face-detector permissions)
│   ├── package.json          # Expo + React Navigation + react-native-svg deps
│   └── src/
│       ├── api.ts            # Header-based auth (Access + deviceid headers, SecureStore)
│       ├── types.ts          # Shared types (same shape as web)
│       ├── constants/colors.ts    # Design tokens matching the web palette
│       ├── navigation/AppNavigator.tsx  # Stack + bottom tab navigator + UserContext
│       ├── components/OwlCanvas.tsx     # SVG pink owl with gold glasses, animated pupils
│       ├── screens/
│       │   ├── LandingScreen.tsx    # Animated hero with floating orbs
│       │   ├── AuthScreen.tsx       # Sign in / Sign up form
│       │   ├── SessionScreen.tsx    # Timer · camera · focus score · owl
│       │   ├── TestsScreen.tsx      # Test list with completion badges
│       │   ├── OceanTestScreen.tsx  # OCEAN question runner + scoring
│       │   ├── AsrsTestScreen.tsx   # ASRS question runner + scoring
│       │   ├── MctqTestScreen.tsx   # MCTQ form (chronotype · sleep times · energy sliders)
│       │   ├── ScheduleScreen.tsx   # OCEAN bars · focus chart · weekly plan blocks
│       │   └── ProfileScreen.tsx    # Subjects · days · flows · lang · camera · delete
│       └── lib/
│           ├── i18n.ts        # en / ko / ru (AsyncStorage-backed, sync getLang())
│           ├── schedule.ts    # Client-side schedule generation (same logic as web)
│           └── sessionStore.ts# AsyncStorage frame recorder + daily summary compressor
│
├── client/                  # React SPA (web)
│   └── src/
│       ├── App.tsx           # Root — auth gate, user state
│       ├── api.ts            # Typed fetch wrapper (cookie-based, no token storage)
│       ├── types.ts          # User, Subject, OceanResult, MctqResult, AsrsResult
│       ├── components/
│       │   ├── Landing.tsx   # Hero page with animated orbs + stats
│       │   ├── HowItWorks.tsx# Animated SVG data-flow diagram
│       │   ├── StudyApp.tsx  # Authenticated shell (sidebar + session + panels)
│       │   ├── Sidebar.tsx   # Icon rail — Tests / Schedule / Profile + logout
│       │   ├── Session.tsx   # Study timer, owl, camera toggle, subject picker
│       │   ├── Owl.tsx       # Three.js 3D owl (pink, gold glasses, pose-reactive)
│       │   └── panels/
│       │       ├── AuthPanel.tsx     # Sign in / Sign up slide-in card
│       │       ├── TestPanel.tsx     # OCEAN · ASRS · MCTQ runners
│       │       ├── SchedulePanel.tsx # Profile summary + focus chart + weekly plan
│       │       └── ProfilePanel.tsx  # Subjects · language · camera · delete account
│       ├── hooks/
│       │   └── useFaceTracking.ts   # MediaPipe loop → EAR + head pose → focus score
│       └── lib/
│           ├── schedule.ts    # Client-side schedule generation
│           ├── sessionStore.ts# localStorage frame recorder + daily summary compressor
│           └── i18n.ts        # en / ko / ru translation map
│
└── server/                  # Bun + Express API
    ├── index.ts              # App bootstrap, MongoDB connect
    ├── models/user.ts        # Mongoose user schema
    ├── plugins/auth.ts       # JWT sign/verify, DID cookie helpers, auth middleware
    ├── routes/
    │   ├── auth.ts           # POST /auth/signup · signin · logout
    │   ├── user.ts           # GET/PUT/DELETE /user/me
    │   └── test.ts           # GET /test/questions · POST /test/ocean·asrs·mctq
    └── assets/
        ├── ocean.json        # OCEAN questions + 32 personality type metadata (en/ko/ru)
        ├── asrs.json         # ASRS screening questions (en/ko/ru)
        └── mctq.json         # MCTQ questions (en/ko/ru)
```

---

## Getting Started

### Prerequisites
- [Bun](https://bun.sh) ≥ 1.0
- MongoDB running locally or a connection string (Atlas works)
- Node.js ≥ 18 (for the client Vite build)
- For mobile: [Expo CLI](https://docs.expo.dev/get-started/installation/) + physical device or emulator

### 1. Clone

```bash
git clone <repo-url>
cd smart-scheduler
```

### 2. Start the server

```bash
cd server
bun install
bun run dev        # watches for changes
```

The server starts on **port 3003** by default.

**Environment variables** (optional — all have sensible defaults for local dev):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3003` | HTTP port |
| `MONGO_URI` | `mongodb://localhost:27017/smart-scheduler` | MongoDB connection string |
| `JWT_SECRET` | `dev-secret-change-in-production` | JWT signing secret — **change this in production** |
| `ORIGIN` | `http://localhost:5173` | CORS allowed origin |

### 3. Start the client

```bash
cd client
npm install
npm run dev        # Vite dev server on :5173
```

Open `http://localhost:5173`.

### 4. Run the mobile app

```bash
cd mobile
npm install
npx expo start       # scan QR with Expo Go, or press 'i'/'a' for simulators
```

> **Note:** Face detection (`expo-face-detector`) requires a **custom dev build** — it does not work in Expo Go. Run `npx expo run:ios` or `npx expo run:android` to build locally, or use EAS Build.

Set the API URL for your device (replace with your machine's local IP):

```bash
EXPO_PUBLIC_API_URL=http://192.168.x.x:3003 npx expo start
```

### 5. Sign up

Create an account from the landing page (web) or landing screen (mobile). No email verification required.

---

## How the Focus Score Works

Every second during a session, `useFaceTracking` runs three checks on the live camera frame:

1. **Eyes closed** — Eye Aspect Ratio (EAR) below 0.20 → distracted
2. **Looking down** — head pitch above 0.12 (phone in lap, keyboard stare) → distracted
3. **Looking sideways** — head yaw magnitude above 0.30 → distracted

If any check fires, the score drains by 3 points. If none fire, it recovers by 0.5 points. No face detected drains 2 points per second.

At session end (Stop button, minimum 10 seconds), frames are compressed into an hourly `DaySummary` and saved to `localStorage`. The Schedule panel reads this history to show your focus patterns by hour and peak focus time.

---

## How the Schedule Is Generated

All schedule logic runs in the browser — no server round-trip.

1. **Chronotype** (from MCTQ) determines your primary and secondary focus windows.
2. **Conscientiousness score** (from OCEAN domain C) determines session length: high C → 90 min, mid → 60 min, low → 45 min.
3. Each subject's active days and study flow (`learning → practice → review → ...`) are mapped to the peak windows.
4. Result: a grid of named blocks with colour-coded types, rendered day by day in the Schedule panel.

---

## Design System

| Token | Value |
|---|---|
| Background | `#080b14` |
| Surface | `#0f1628` / `#0a0e1a` |
| Blue accent | `#4f8ef7` |
| Purple | `#7c6af5` |
| Green (focused) | `#10d9a0` |
| Orange (mid) | `#f7a14f` |
| Red (distracted) | `#ff4d6a` |
| Muted text | `#8899bb` |

All components use inline styles and Tailwind arbitrary values. No shadcn, no component library.

---

## Philosophy

> "30 minutes of extreme focus and real interest beats 2 hours of grinding."

This project exists because conventional advice — study more, study harder — doesn't account for the individual. SmartScheduler is built on the opposite premise: learn when your brain peaks, study in the style that matches your personality, and let the data tell you when you're actually focused vs. when you're just sitting at a desk.

The platform watches. It learns. It adapts.
