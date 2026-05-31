
# Server — Technical Documentation

Express.js API running on Bun. Handles authentication, user data persistence, and test question serving. Stateless beyond JWT + device fingerprint cookies.

---

## Runtime & Framework

| Layer | Technology |
|---|---|
| **Runtime** | Bun ≥ 1.0 |
| **HTTP framework** | Express.js |
| **Database** | MongoDB via Mongoose |
| **Auth** | JWT (jsonwebtoken) in httpOnly cookies |
| **Password hashing** | `Bun.password` (Argon2 by default) |
| **CORS** | cors middleware with `credentials: true` |

---

## Environment Variables

All variables have safe local defaults. Override in production.

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `3003` | TCP port |
| `MONGO_URI` | `mongodb://localhost:27017/smart-scheduler` | Any valid Mongoose URI works (Atlas, local, replica set) |
| `JWT_SECRET` | `dev-secret-change-in-production` | **Change this.** Used to sign and verify all access tokens. |
| `ORIGIN` | `http://localhost:5173` | CORS allowed origin. Set to your production frontend URL. |

---

## Startup (`index.ts`)

```
app
 ├── cors({ origin, credentials: true })
 ├── cookieParser()
 ├── express.json()
 ├── /auth   → authRoutes
 ├── /user   → userRoutes
 ├── /test   → testRoutes
 └── global error handler (catches unhandled async errors, returns 500 JSON)

mongoose.connect(MONGO_URI)
app.listen(PORT)
```

The global error handler prevents uncaught promise rejections from crashing the Bun process.

---

## Authentication (`plugins/auth.ts`)

SmartScheduler uses a **two-cookie** auth scheme:

### Access cookie (`Access`)
- **Type:** httpOnly, Secure, SameSite=None
- **Value:** JWT signed with `JWT_SECRET`
- **Payload:** `{ id: string, did: string }`
- **Expiry:** 12 hours
- Set on sign-in. Cleared on logout.

### Device cookie (`DID`)
- **Type:** non-httpOnly (readable by JS), Secure, SameSite=None
- **Value:** UUID v4
- **Expiry:** 365 days
- Set on sign-up and on sign-in if the device is new or unrecognised.
- Sent on every request as either a cookie or a `deviceid` header.

### Auth flow

**Sign-up:**
1. Generate DID → set `DID` cookie
2. Hash password with `Bun.password.hash()`
3. Store user with `deviceId = DID`

**Sign-in:**
1. Read DID from cookie or `deviceid` header
2. Fetch user by email
3. Verify password with `Bun.password.verify()`
4. If DID differs or is missing, issue a fresh DID cookie
5. Sign JWT with `{ id, did }` → set `Access` cookie
6. Return user object (password stripped)

**Auth middleware (`check`):**
1. Read DID (cookie or header) — reject 400 if absent
2. Read JWT from `Access` cookie or `Access` header — reject 401 if absent
3. Verify JWT signature — reject 401 if invalid
4. Confirm `decoded.did === did` — reject 403 if mismatched (device changed)
5. Attach `req.userId` and `req.deviceId`, call `next()`

The DID check is a lightweight anti-token-theft measure: a stolen `Access` cookie is useless without the matching `DID` cookie.

---

## Routes

### `POST /auth/signup`
Creates a new account.

| Input | Validation |
|---|---|
| `email` | Required, stored lowercase |
| `password` | Required |

- Returns 409 if email already registered
- Sets `DID` cookie (persists 1 year)
- Hashes password with Argon2 via Bun
- Returns `201 { message: "Account created" }`

### `POST /auth/signin`
Authenticates an existing user.

| Input | Validation |
|---|---|
| `email` | Required |
| `password` | Required |

- Returns 404 if user not found
- Returns 401 if password invalid
- Sets/refreshes `DID` cookie if device changed
- Sets `Access` JWT cookie (12h expiry)
- Returns `200 { user }` (password field omitted)

### `POST /auth/logout`
- Clears the `Access` cookie
- Returns `200 { message: "Logged out" }`
- `DID` cookie is intentionally preserved (device identity persists)

---

### `GET /user/me` *(auth required)*
Returns the authenticated user's full profile.

- Queries by `req.userId` (set by auth middleware)
- Excludes `password` field (`.select("-password")`)
- Returns `200 { user }`

### `PUT /user/me` *(auth required)*
Partial update of the user's profile.

Accepted fields: `username`, `camera`, `subjects`

- Only explicitly provided fields are patched (`$set`)
- `modifiedAt` is always updated
- Returns the updated user (`{ user }`)

### `DELETE /user/me` *(auth required)*
Permanently deletes the account.

- `User.findByIdAndDelete(req.userId)`
- Returns `200 { message: "Account deleted" }`
- Client is responsible for clearing local state and redirecting

---

### `GET /test/questions` *(auth required)*
Returns all three test question sets in the requested language.

**Query params:**
- `lang` — `en` | `ko` | `ru` (defaults to `en` if absent or invalid)

**Response:**
```json
{
  "ocean": {
    "questions": [...],
    "choices": { "plus": [...], "minus": [...] },
    "results": [...]        // 32 personality type metadata entries
  },
  "asrs": {
    "questions": [...],
    "options": [...]
  },
  "mctq": { ... }
}
```

The `results` array in the OCEAN response is sourced from `ocean.json`'s metadata section and is used by the client's `scoreOcean()` function to match the computed type string to a title and description.

### `POST /test/ocean` *(auth required)*
Saves an OCEAN result to the user document.

**Body:** `{ result: OceanResult }`

Updates `user.ocean` via `$set` and returns the updated user.

### `POST /test/asrs` *(auth required)*
Saves an ASRS result to the user document.

**Body:** `{ result: AsrsResult }`

Updates `user.asrs` via `$set` and returns the updated user.

### `POST /test/mctq` *(auth required)*
Saves an MCTQ result to the user document.

**Body:** `{ result: MctqResult }`

Updates `user.mctq` via `$set` and returns the updated user.

---

## Data Model (`models/user.ts`)

```
User {
  email:     String, unique, required, lowercase
  password:  String, required  (Argon2 hash — never returned to client)
  created:   Number            (ms timestamp, immutable)
  modified:  Number            (ms timestamp, updated on PUT)
  username:  String?
  deviceId:  String?           (UUID from DID cookie, set on first auth)
  camera: {
    status:  Boolean = false   (camera currently enabled)
    auto:    Boolean = false    (auto-start on session begin)
  }
  subjects:  Mixed[]           (Subject objects — flexible structure)
  ocean:     Mixed | null      (OceanResult or null)
  asrs:      Mixed | null      (AsrsResult or null)
  mctq:      Mixed | null      (MctqResult or null)
}
```

`Schema.Types.Mixed` is used for `subjects`, `ocean`, `asrs`, and `mctq` because all four contain a `type` field that would conflict with Mongoose's reserved SchemaType syntax. `{ strict: false }` allows the server to accept any shape of body without explicit schema definition.

---

## Test Assets (`assets/`)

Three JSON files are bundled into the server binary at build time:

| File | Contents |
|---|---|
| `ocean.json` | OCEAN Big Five questions + choices (keyed plus/minus) + 32 personality type metadata, in English, Korean, and Russian |
| `asrs.json` | 18 ASRS attention screening questions with threshold values (`safe`) and question types (1=inattentive, 2=impulsive) |
| `mctq.json` | MCTQ Munich Chronotype Questionnaire content (the client renders a simplified form using this) |

All three support `en`, `ko`, and `ru` locales. The `lang` query parameter on `GET /test/questions` selects which locale is served. Unrecognised locales fall back to English.

---

## Dev Commands

```bash
bun install          # install dependencies
bun run dev          # start with --watch (auto-restarts on file change)
bun run start        # production start (no watch)
```

---

## Error Handling

- Each route handler wraps async logic in try/catch and returns structured JSON errors
- The global Express error handler at the bottom of `index.ts` catches any errors that slip through (e.g. from middleware) and returns `500 { message: "Internal server error" }`
- Bun's built-in uncaught exception handling prevents full process crashes

---

## Security Notes

- Passwords are never stored in plaintext — Bun's `Bun.password` uses Argon2id
- JWT tokens are in httpOnly cookies — inaccessible to client-side JavaScript
- The DID check binds tokens to a specific device, reducing the impact of cookie theft
- `sameSite: "none"` is required for cross-origin cookie sharing (dev on `:5173` → API on `:3003`). For same-origin production deployments, switch to `"strict"`
- The `JWT_SECRET` default is intentionally weak — override it before deploying
