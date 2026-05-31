
# Client — Technical Documentation

React SPA built with Vite, TypeScript, and Tailwind CSS v4. No router — the entire app lives in a single page, with state controlling which view is shown. No component library; everything is built with inline styles and Tailwind arbitrary values to keep the dark design system tight and consistent.

---

## Entry Points

### `main.tsx`
Mounts `<App />` into `#root`. Imports Tailwind's global CSS.

### `App.tsx`
The root component. On mount it calls `GET /user/me` to determine auth state:
- **Loading** — full-screen spinner
- **Unauthenticated** — renders `<Landing />`
- **Authenticated** — renders `<StudyApp user={...} />`

State flows downward via props. `onUserChange` propagates updated user objects back up so every panel stays in sync after a save.

---

## Component Tree

```
App
├── Landing                  # Unauthenticated home
│   ├── AuthPanel            # Sign in / sign up slide-in card
│   └── HowItWorks           # Animated data-flow modal
└── StudyApp                 # Authenticated shell
    ├── Sidebar              # 64px icon rail (Tests · Schedule · Profile · Logout)
    └── main
        ├── Session          # Always mounted — study timer + owl + camera
        └── (AnimatePresence)
            ├── TestPanel    # Slides in from right when "tests" is active
            ├── SchedulePanel
            └── ProfilePanel
```

Panels are overlays (`absolute inset-y-0 right-0 w-96`) that slide in from the right. `AnimatePresence` handles mount/unmount animations. Only one panel is open at a time; clicking the active sidebar icon closes it.

---

## Components

### `Landing.tsx`
- Two animated radial gradient orbs drift in the background (Framer Motion `animate` scale + opacity loop)
- Hero headline, subtitle, CTA buttons, and three stat pills
- Opens `<AuthPanel>` on either "Start Learning" or "Sign In"
- Opens `<HowItWorks>` popup

### `HowItWorks.tsx`
Animated SVG diagram showing the data pipeline:
- **5 input nodes** (eye tracking · face pose · OCEAN · chronotype · ASRS) animate in on mount
- **Bezier paths** draw from inputs to a central engine node using `pathLength` animation
- **Particle dots** travel the paths using `<animateMotion>` + `<mpath>`
- **Spinning engine rings** (counter-rotating dashed circles) activate after paths draw
- **4 output cards** (peak hours · session length · method mix · break rhythm) slide in last

### `StudyApp.tsx`
Thin wrapper. Holds `activePanel` state. Passes `toggle(panel)` to the sidebar and individual `onClose` handlers to each panel.

### `Sidebar.tsx`
- 64px fixed left rail, `#0a0e1a` background
- Active pill indicator uses `layoutId="sidebar-pill"` for smooth repositioning
- Hover tooltips appear to the right of each button
- Logout calls `POST /auth/logout` then `onLogout()`

### `Session.tsx`
The main study interface. Always mounted in the background even when a panel is open.

**State:**
- `running` — whether the timer is ticking
- `elapsed` — seconds since session start
- `cameraOn` — whether MediaPipe is actively processing frames
- `showFeed` — whether the 200×150 camera preview is visible to the user
- `subject` — the currently selected subject name

**Camera architecture:** The `<video>` element is always mounted when `cameraOn` is true so MediaPipe always has a valid DOM node to attach to. CSS controls visibility (`width: 2px, opacity: 0` when hidden). This avoids the race condition where toggling the camera would unmount the video mid-stream.

**Session recording:** Every second while running, `recordFrame({ ts, focus, yaw, pitch })` appends a frame to `localStorage`. On stop (if elapsed > 10s), `flushSession(subject)` compresses frames into a `DaySummary` and clears the raw frame buffer.

### `Owl.tsx`
Three.js scene mounted into a 360×360 div. The scene is built once in a `useEffect` and updated each frame via a `stateRef` (avoids stale closure without re-creating the scene).

**Materials:**
| Part | Color |
|---|---|
| Body / wings / tufts | `#f088b8` (pink) |
| Chest feathers | `#ffd4e8` (light pink) |
| Eye rims | `#d060a0` (hot pink) |
| Iris | `#88eeff` with emissive `#55ddff` (aqua-blue) |
| Beak | `#ff9f43` (orange) |
| Glasses frames | `#ffcc44` (gold, metalness 0.9) |

**Glasses:** Two `TorusGeometry(0.155, 0.016)` rings at `z=0.385`, one per eye center, plus a `BoxGeometry(0.08, ...)` bridge connecting them.

**Pose tracking:** `headGroup.rotation` smoothly lerps toward the face pose (`* 0.1` each frame). The body rotates slightly with yaw (`* 0.15`, lerp `0.06`).

**Eye glow:** `emissiveIntensity` is mapped from focus score: `0.3 + (focusScore / 100) * 1.2`. Low focus = dim eyes, high focus = bright eyes.

**Blink:** Every 4 seconds, `scale.y` of iris + highlight meshes is crushed to 0.05 and back using a sine envelope.

**Idle mode:** When no camera is active, the body breathes (`scale.y` sine wave) and the head sways gently.

---

## Hooks

### `useFaceTracking(active: boolean)`
Manages the MediaPipe FaceMesh + Camera lifecycle.

**Returns:** `{ videoRef, focusScore, headPose, cameraReady, cameraError }`

**How it works:**
1. When `active` becomes true, a `FaceMesh` instance is created (model files loaded from jsDelivr CDN)
2. `Camera` captures frames from the video element and pipes them to `mesh.send()`
3. `onResults` fires per frame:
   - **Eye Aspect Ratio** — `(dist(p2,p6) + dist(p3,p5)) / (2 * dist(p1,p4))` across 6 landmark indices per eye
   - **Head pose** — derived from 2D landmark geometry (nose vs. cheek boundaries for yaw, eye-to-nose vs. nose-to-chin ratio for pitch, eye corner angle for roll)
   - **Distraction check** — any of: EAR < 0.20, pitch > 0.12, |yaw| > 0.30 → score drains 3/s; else score recovers 0.5/s
4. Cleanup on `active → false`: stops camera, closes mesh

**Sensitivity thresholds:**
| Signal | Threshold | Meaning |
|---|---|---|
| EAR | < 0.20 | Eyes closed / blinking |
| pitch | > 0.12 | Head tilted down (phone, keyboard) |
| \|yaw\| | > 0.30 | Looking significantly sideways |

---

## Panels

### `TestPanel.tsx`
Three tests, three states:

**Test menu** — lists OCEAN, ASRS, MCTQ with time estimates and a checkmark if already completed.

**`QuestionRunner`** — generic animated question stepper used for OCEAN and ASRS. Questions slide left/right with `AnimatePresence mode="wait"`. Answer tapping auto-advances.

**OCEAN scoring (`scoreOcean`):**
- Groups questions by domain (O/C/E/A/N) and keyed direction (plus/minus)
- Averages all answers per domain, scales to 0–100
- Builds a 5-character type string (`OCEaN` = high O, C, E, A, low N)
- Matches type string against the `results` metadata array from the server (title, description, domain summary)

**ASRS scoring (`scoreAsrs`):**
- Counts answers ≥ the question's `safe` threshold
- Splits by question type (1 = inattentive, 2 = impulsive)
- Assessment: ≥ 4 total = "Likely ADHD"

**MCTQ (`MctqForm`):**
- Simple form — chronotype radio, work/free day time pickers, energy sliders
- Derives `productivity` and `energy` fields from chronotype selection
- No question loop — submits directly

### `SchedulePanel.tsx`
**Data sources:**
- `generateSchedule(user)` — client-side block generator (see `lib/schedule.ts`)
- `getChronotypeLabel(user)`, `getPeakHours(user)`, `getOceanProfile(user)` — profile summary helpers
- `getFocusInsights()` — reads `ss_summaries` from localStorage, aggregates by hour

**Focus History chart:**
An inline SVG (`viewBox="0 0 320 80"`, `preserveAspectRatio="none"`) renders one bar per hour that has data. Bar height = `(avgFocus / 100) * 58px`. Color: green > 70, orange 40–70, red < 40. Hour axis labels at 12am / 6am / 12pm / 6pm. Peak hour and average focus shown below.

**Weekly grid:**
Days loop over `DAYS = ["Mon"..."Sun"]`. Each day shows blocks sorted by start time with a color dot, subject name, session type, and start time.

### `ProfilePanel.tsx`
- **Language switcher** — instantly updates localStorage via `setLang()`, shows a toast
- **Camera auto-start toggle** — animated spring toggle, saved to server on "Save Profile"
- **Subject editor** — add/remove subjects; per-subject: toggle active days (1–7), toggle study flow types (6 options); all changes are local until "Save Profile" is hit
- **Delete account** — two-step confirm (shows warning card before the final delete button)

### `AuthPanel.tsx`
Slide-in card over the landing page. Two modes: `signin` / `signup`. Switches between them via a link. On success, calls `onLogin(user)` which sets the user in `App.tsx` state.

---

## Libraries

### `lib/schedule.ts`
Pure function `generateSchedule(user): ScheduleBlock[]`. No server calls, no side effects.

Logic:
- Reads `user.mctq.type` → looks up peak and secondary time windows
- Reads `user.ocean.score` domain C → determines session duration (90/60/45 min)
- Iterates subjects → active days → assigns peak window first, secondary window second
- Returns flat array of `{ day, start, end, subject, type, color }`

### `lib/sessionStore.ts`
Three exports used by `Session.tsx` and `SchedulePanel.tsx`:

**`recordFrame(f)`** — appends to `ss_frames` in localStorage (max 3600 entries / ~1 hour)

**`flushSession(subject)`** — reads `ss_frames`, groups by hour, computes per-hour average focus and frame count, finds peak hour, writes a `DaySummary` to `ss_summaries` (max 30 entries / ~30 days), clears `ss_frames`

**`getFocusInsights()`** — reads all summaries, aggregates per hour across all days, returns `{ hour, avgFocus }[]` sorted by hour. Used by `SchedulePanel` to render the focus history chart.

**`getPeakFocusHours(n)`** — returns the top-N hours by average focus. Available for future use (schedule generation could incorporate real focus data).

### `lib/i18n.ts`
Simple key-value translation map for three languages (English, Korean, Russian). Language preference stored in `ss_lang` localStorage key. `t(key)` always falls back to English.

---

## API Client (`api.ts`)

Thin typed wrapper around `fetch`. All requests go to `VITE_API_URL` (defaults to `http://localhost:3003`). Credentials are sent as cookies (`credentials: "include"`). Error responses throw with the server's `message` field.

```ts
api.auth.signup(email, password)     // POST /auth/signup
api.auth.signin(email, password)     // POST /auth/signin → { user }
api.auth.logout()                    // POST /auth/logout

api.user.me()                        // GET  /user/me → { user }
api.user.update(patch)               // PUT  /user/me → { user }
api.user.delete()                    // DELETE /user/me

api.test.questions()                 // GET  /test/questions?lang=en
api.test.saveOcean(result)           // POST /test/ocean → { user }
api.test.saveAsrs(result)            // POST /test/asrs  → { user }
api.test.saveMctq(result)            // POST /test/mctq  → { user }
```

---

## Type Reference (`types.ts`)

```ts
User {
  _id, email, username?, did?
  camera: { status: boolean; auto: boolean }
  subjects: Subject[]
  ocean: OceanResult
  asrs: AsrsResult
  mctq: MctqResult
  createdAt, modifiedAt
}

Subject {
  name, type, study_flow: string[]
  week: Record<string, boolean>   // 1=Mon … 7=Sun
  time_available, time_spent, added
}

OceanResult {
  start, end
  type: string                    // 5-char e.g. "OCEaN"
  title, domains, desc
  score: { domain, facets, score }[]
}

AsrsResult {
  start, end
  assessment: string              // "Likely ADHD" | "Unlikely ADHD"
  inattentive, impulsive
  combined: boolean
}

MctqResult {
  start, end
  type: "Morning Lark" | "Night Owl" | "Intermediate Person"
  cycle: { work_days: { bed, wake }; free_days: { bed, wake } }
  productivity: { peak_focus, low_focus, best_work }
  energy: { morning_alertness, afternoon_sleepiness, evening_energy }
}

Panel = "tests" | "schedule" | "profile" | null

ScheduleBlock { day, start, end, subject, type, color }
```

---

## Local Storage Keys

| Key | Contents | Written by | Read by |
|---|---|---|---|
| `ss_lang` | `"en"` \| `"ko"` \| `"ru"` | `lib/i18n.ts` | `lib/i18n.ts` |
| `ss_frames` | `Frame[]` — raw per-second focus frames | `sessionStore.recordFrame` | `sessionStore.flushSession` |
| `ss_summaries` | `DaySummary[]` — compressed daily records | `sessionStore.flushSession` | `sessionStore.getFocusInsights` |

---

## Dev Commands

```bash
npm run dev      # Vite HMR dev server on :5173
npm run build    # tsc + vite build → dist/
npm run preview  # serve dist/ locally
```
