# Lab 04 — Task Decomposition, Contracts & Atomic Commit Plan

> **Scope Policy:** Focus exclusively on **Homework 1, Homework 2, and Homework 3** plus mandatory governance (`project-rules.md`, `AI_FAILURE_AUDIT.md`). In-Class Sprints are excluded from implementation scope per project directive.  
> **Methodology:** Strict **4-Stage Contract-First Loop** (`Contract → Fail Test → Implement → Refactor + Atomic Git Commit`).

---

## 0. Repository & Module Layout

```text
Lab04/
├── .env.example                    # Placeholder env template (never commit .env)
├── .gitignore                      # Blocks .env*, node_modules/, dist/, logs
├── project-rules.md                # Mandatory guardrails & deprecation rules
├── TASK_DECOMPOSITION.md           # This WBS, contracts, and commit plan
├── AI_FAILURE_AUDIT.md             # 15% audit log of AI hallucinations & fixes
├── package.json                    # Monorepo npm workspaces root
├── frontend/                       # Vite + React 19 + React Router v7 + Vitest
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── hw1-photo-gallery/      # Homework 1 module & __tests__/
│       ├── hw2-swipe-deck/         # Homework 2 module & __tests__/
│       └── hw3-fairplay-tribunal/  # Homework 3 module & __tests__/
└── backend/                        # Express + Mongoose 8 + Vitest/Supertest
    ├── package.json
    └── src/
        ├── hw2-swipe-deck/         # Mongoose 8 models, routes & __tests__/
        └── hw3-fairplay-tribunal/  # Tribunal models, SLA routes & __tests__/
```

---

## 1. HW1 — Production Multi-Route Photo & Evidence Gallery SPA

**Location:** `frontend/src/hw1-photo-gallery/`

### 1.1 Route & URL Deep-Linking Contract
- **Route:** `/hw1` (also aliasable as root gallery route inside router shell) with nested/query-driven state via React Router v7 `useSearchParams()`.
- **Query Params Contract:**
  - `?category=<all|evidence|arena|players|...>` — filters displayed photo cards; defaults to `all` when omitted or invalid.
  - `?photoId=<string>` — selects active photo for modal lightbox; if absent or unmatched, modal remains closed (with accessible status message if an invalid `photoId` is explicitly supplied).
  - Preserves `category` when opening/closing `photoId` (e.g., closing modal deletes only `photoId` or resets cleanly while respecting active category filter).

### 1.2 Component & Accessibility Contract
- **`PhotoGalleryLayout.jsx`:**
  - Uses `useSearchParams()` to derive `activeCategory` and `selectedPhotoId` synchronously during render (no duplicate `useState` mirror).
  - Renders semantic `<header>`, `<nav aria-label="Gallery categories">` with category buttons/links (`aria-pressed` or `NavLink`), and `<main>` CSS Grid (`grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))`).
  - Each card renders fixed `aspect-ratio` media container (`CLS = 0`), descriptive `alt` text, `loading="lazy"` (for below-fold items), and semantic `<dl>/<dt>/<dd>` metadata in detail view.
- **Native HTML5 `<dialog>` Modal Lightbox:**
  - Bound via `const dialogRef = useRef(null)`.
  - Syncs open/close with `selectedPhotoId`: calls `dialogRef.current?.showModal()` when a valid `photoId` is active, and `dialogRef.current?.close()` when cleared.
  - Native `<dialog onClose={handleClose}>` syncs Escape key / close button back to `setSearchParams(...)` and restores focus to the triggering thumbnail.
  - All icon-only controls (`Close`, `Previous`, `Next`) MUST include explicit `aria-label` (WCAG 2.2 AA).
- **Quality Target:** WCAG 2.2 AA compliance + 100/100 Lighthouse Performance/Accessibility/Best Practices/SEO.

### 1.3 HW1 WBS & Atomic Commit Plan
| Step | Task | Stage | Atomic Commit Message |
|---|---|---|---|
| 1.1 | `PhotoGalleryLayout` URL deep-linking & `<dialog>` modal contract + Vitest fail test | Contract → Fail Test | `test(hw1): add failing tests for PhotoGalleryLayout useSearchParams and dialog lightbox` |
| 1.2 | Implement `PhotoGalleryLayout`, photo dataset, and CSS Grid layout | Implement | `feat(hw1): implement PhotoGalleryLayout with useSearchParams and native dialog` |
| 1.3 | Add Prev/Next keyboard/button navigation, `aspect-ratio` CLS=0 polish & WCAG audit | Refactor | `refactor(hw1): enforce WCAG 2.2 AA aria-labels, focus return, and CLS=0 grid` |

---

## 2. HW2 — Full-Stack Interactive Card-Swipe Deck ('Hẹn Hò Nhưng Không Yêu')

**Location:** `frontend/src/hw2-swipe-deck/` & `backend/src/hw2-swipe-deck/`

### 2.1 Frontend Component & State Contract (`SwipeDeck.jsx`)
- **Dual Input Listeners:**
  - **Keyboard (`tabIndex={0}`, `onKeyDown`):**
    - `ArrowRight` → `swipe('right')` (`LIKE`)
    - `ArrowLeft` → `swipe('left')` (`PASS`)
    - `ArrowUp` → `swipe('up')` (`SUPER_LIKE` / `LIKE` tier per spec, explicitly documented in score rule)
    - `Backspace` → `undoLastSwipe()`
  - **Pointer Gesture (`onPointerDown` / `onPointerUp`):**
    - Records `startPos = { x: e.clientX, y: e.clientY }`.
    - Computes `dx = e.clientX - startPos.x`.
    - `dx > 50` → `swipe('right')` (`LIKE`); `dx < -50` → `swipe('left')` (`PASS`).
- **LIFO Undo Stack:**
  - `const [history, setHistory] = useState([])` stores `{ profile, type, direction, timestamp }`.
  - `undoLastSwipe` pops last action via `setHistory(prev => prev.slice(0, -1))` (immutable LIFO pop, restoring the card to the top of the deck).
- **Asymmetric Score Derived State:**
  - Purely derived during render (never stored in separate `useState`):
    ```js
    const score = history.reduce((acc, action) => {
      return action.type === 'LIKE' ? acc + 10 : acc - 5;
    }, 0);
    ```
- **Network Hygiene & Accessibility:**
  - Profile loading hook uses `AbortController` + `!controller.signal.aborted` guard.
  - Action buttons (`Pass`, `Like`, `Super`, `Undo`) MUST have explicit `aria-label` attributes.

### 2.2 Backend Express + Mongoose 8 API Contract
- **Environment Security:** Startup fails fast if `!process.env.MONGODB_URI`. Connects via `await mongoose.connect(process.env.MONGODB_URI)` (zero deprecated flags).
- **Schemas:**
  - `Profile`: `{ name: String (required), age: Number, bio: String, tags: [String], imageUrl: String, role: String }`
  - `Swipe`: `{ profileId: ObjectId | String (required), direction: 'left' | 'right' | 'up' (required), type: 'LIKE' | 'PASS' (required), createdAt: Date }`
- **Endpoints:**
  - `GET /api/profiles` → `await Profile.find().lean()` → `200 OK` JSON array of profiles.
  - `POST /api/swipe` → Validates required fields (`profileId`, `direction`, `type`), persists via `await Swipe.create(req.body)` inside `try/catch` → `201 Created` JSON record, or `400 Bad Request` `{ error }`.

### 2.3 HW2 WBS & Atomic Commit Plan
| Step | Task | Stage | Atomic Commit Message |
|---|---|---|---|
| 2.1 | Backend `Profile` & `Swipe` models + `/api/profiles`, `/api/swipe` contract & Supertest fail tests | Contract → Fail Test | `test(hw2): add failing API tests for GET /api/profiles and POST /api/swipe` |
| 2.2 | Implement Express app, Mongoose 8 models & async/await `.lean()` endpoints | Implement | `feat(hw2): implement Express and Mongoose 8 swipe persistence API` |
| 2.3 | Frontend `SwipeDeck` keyboard/pointer, LIFO undo & asymmetric score fail tests | Contract → Fail Test | `test(hw2): add failing tests for SwipeDeck gestures, LIFO undo, and derived score` |
| 2.4 | Implement `SwipeDeck` + `useSwipeProfiles` (`AbortController`) + accessible controls | Implement | `feat(hw2): implement SwipeDeck with dual input, LIFO undo, and API sync` |
| 2.5 | Refactor gesture thresholds, error handling, and WCAG 2.2 AA labels | Refactor | `refactor(hw2): harden pointer capture cleanup and icon button aria-labels` |

---

## 3. HW3 — Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)

**Location:** `frontend/src/hw3-fairplay-tribunal/` & `backend/src/hw3-fairplay-tribunal/`

### 3.1 Multi-Route Dossier Contract
- Routes defined with React Router v7 `<Routes>` / `createBrowserRouter`:
  - `/dossier/:playerID` with primary case routes `/dossier/himass` and `/dossier/tanvuu` rendered inside `FairPlayAppealPortal.jsx` layout (`<Outlet />` + `<NavLink className={({ isActive }) => ...}>`).
  - Invalid `playerID` triggers explicit 404 boundary (`<div role="alert">`).

### 3.2 Synchronous Context Appeal Form Engine
- `AppealFormContext` (`createContext` / `useContext`) manages appeal fields (`playerID`, `matchId`, `appealReason`, `evidenceUrl`, `confirmAccuracy`, etc.).
- **Zero `useEffect` validation:** `errors` and `isValid` are computed synchronously during render (`useMemo`).
- Cross-field validation (e.g., `appealReason` minimum length + valid `evidenceUrl` + `playerID` consistency) executes synchronously in the same render pass.
- Accessible `InputField` uses `useId()`, `aria-invalid`, `aria-describedby`, and `role="alert"`.
- `<ShowData />` renders submitted appeal payload using semantic `<dl>/<dt>/<dd>`.

### 3.3 Disproportionality Derived Matrix (`useMemo`)
- Computes penalty vs. precedent fairness ratios synchronously during render:
  `const matrix = useMemo(() => computeMatrix(dossierData), [dossierData]);`
- Outputs structured metrics (e.g., baseline penalty, issued penalty, disproportionality index, tribunal recommendation) with zero extra `useState`/`useEffect`.

### 3.4 Zero-Drift Appeal SLA Countdown Hook (`useAppealSlaTimer.js`)
- Tracks remaining milliseconds against an **absolute deadline timestamp** (`deadlineMs - Date.now()`), never via naive `setInterval` decrement (`remaining - 1`).
- Subscribes to Page Visibility API:
  ```js
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resyncTimerWithServer();
  });
  ```
- Cleans up interval, `visibilitychange` listener, and any `AbortController` resync request on unmount.

### 3.5 Backend Express + Mongoose 8 Contract
- `GET /api/dossiers/:playerID` → returns Himass / TanVuu tribunal dossier + `slaDeadlineIso` (`serverTimeIso` for clock skew calculation).
- `POST /api/appeals` → validates appeal payload synchronously with parity to frontend rules, saves via Mongoose 8 `Appeal.create(...)`, returns `201 Created` or `400 Bad Request`.

### 3.6 HW3 WBS & Atomic Commit Plan
| Step | Task | Stage | Atomic Commit Message |
|---|---|---|---|
| 3.1 | Multi-route `/dossier/:playerID` + Context Appeal Form + matrix + `useAppealSlaTimer` fail tests | Contract → Fail Test | `6349e43` — `test(hw3): add failing tests for FairPlayAppealPortal routes, context form, matrix, and SLA timer` |
| 3.2 | Implement `FairPlayAppealPortal`, `DossierView`, `AppealFormContext`, `ShowData`, `useAppealSlaTimer` | Implement | `25cd3cf` — `feat(hw3): implement FairPlayAppealPortal, synchronous AppealFormContext, matrix, and zero-drift SLA timer` |
| 3.3 | Mount HW2 & HW3 lazy routes in React Router v7 shell | Integrate | `460f5ef` — `feat(shell): mount HW2 SwipeDeck and HW3 FairPlayAppealPortal lazy routes` |
| 3.4 | Finalize `AI_FAILURE_AUDIT.md` & `TASK_DECOMPOSITION.md` after verification | Audit + Docs | `docs(audit): finalize AI_FAILURE_AUDIT.md and TASK_DECOMPOSITION.md for Lab 04` |

---

## 4. Verification Snapshot (All Completed Homeworks)

- **HW1 (`frontend/src/hw1-photo-gallery/`):** Complete — `PhotoGalleryLayout.test.jsx` (7/7 passed)
- **HW2 Backend (`backend/src/hw2-swipe-deck/`):** Complete — `swipeApi.test.js` (5/5 passed)
- **HW2 Frontend (`frontend/src/hw2-swipe-deck/`):** Complete — `SwipeDeck.test.jsx` (4/4 passed)
- **HW3 (`frontend/src/hw3-fairplay-tribunal/`):** Complete — `FairPlayAppealPortal.test.jsx` (5/5 passed)
- **Router Shell (`frontend/src/App.jsx`):** Complete — Lazy code splitting for HW1, HW2, and HW3 (`React.lazy` + `<Suspense>`)
- **Governance:** `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`, `.gitignore` verified.
