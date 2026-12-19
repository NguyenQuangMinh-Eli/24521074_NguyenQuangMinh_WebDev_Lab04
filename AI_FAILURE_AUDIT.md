# AI Failure Mode Audit (`AI_FAILURE_AUDIT.md`) — 15% Lab Grade

> **Purpose:** Document AI hallucination patterns, deprecated APIs, security leaks, and accessibility omissions audited across HW1, HW2, and HW3, along with exact engineering verification and fixes.  
> **Rule:** *"Generate with AI. Verify with Engineering."*

---

## Summary Matrix of the 5 Mandatory Audit Categories

| # | Hallucination Category | Module Scope | Audit Status | Verified Fix / Commit |
|---|---|---|---|---|
| 1 | React Router v5 `<Switch>` / `component={}` / `exact` / `activeClassName` Mixups | HW1, HW3, Shell | `Verified Clean (0 occurrences)` | `e2593d0`, `25cd3cf`, `460f5ef` |
| 2 | `useEffect` Validation Loops & Leaky `didCancel` Flags | HW2, HW3 | `Verified Clean (0 occurrences)` | `d3a24f1`, `25cd3cf` |
| 3 | Hardcoded MongoDB Connection Strings & Secrets | HW2 Backend | `Verified Clean (0 occurrences)` | `1bf76c5`, `2c9cf8a` |
| 4 | Removed Mongoose 5 Callbacks & Deprecated Connect Flags | HW2 Backend | `Verified Clean (0 occurrences)` | `ac13989`, `2c9cf8a` |
| 5 | Unlabelled Icon-Only Buttons (Missing `aria-label` — WCAG 2.2 AA) | HW1, HW2 | `Verified Clean (0 occurrences)` | `47f9916`, `d3a24f1` |

---

## Detailed Failure & Verification Log

### 1. React Router v5 `<Switch>` / `component={}` / `exact` / `activeClassName` Mixups
- **AI Failure Mode:** LLMs frequently hallucinate React Router v5 syntax (`<Switch>`, `<Redirect>`, `<Route exact component={...} />`, `<NavLink activeClassName="active">`) inside React Router v7 projects, causing compile/runtime failures.
- **Root Cause:** Legacy v5 examples dominating pretraining data.
- **Engineering Verification & Fix:**
  - Enforced `createBrowserRouter`, `RouterProvider`, `<Outlet />`, `<Navigate replace />`, and callback `<NavLink className={({ isActive }) => ...}>` imported from `'react-router'`.
  - Files verified:
    - `frontend/src/App.jsx` (`createBrowserRouter`, `React.lazy` + `<Suspense>`)
    - `frontend/src/hw1-photo-gallery/PhotoGalleryLayout.jsx` (`useSearchParams()`)
    - `frontend/src/hw3-fairplay-tribunal/FairPlayAppealPortal.jsx` (`<NavLink>`, `<Outlet />`)
    - `frontend/src/hw3-fairplay-tribunal/DossierView.jsx` (`useParams()`)
  - Automated tests: `PhotoGalleryLayout.test.jsx` (7/7), `FairPlayAppealPortal.test.jsx` (5/5).

---

### 2. `useEffect` Validation Loops, Cascading Waterfalls & Leaky `didCancel` Flags
- **AI Failure Mode:**
  1. Chaining `useEffect` hooks to validate form inputs or derive scores creates multi-pass render cascades or `Maximum update depth exceeded`.
  2. Using `let didCancel = false` instead of `AbortController` fails to cancel pending HTTP requests on unmount or route switch.
- **Root Cause:** Confusing synchronous derived state with side effects and omitting request cancellation signals.
- **Engineering Verification & Fix:**
  - **HW2 Derived Score:** Computed synchronously via `useMemo(() => computeSwipeScore(history), [history])` (`LIKE +10`, `PASS -5`, `SUPER_LIKE +20`) in `SwipeDeck.jsx`.
  - **HW2 Async Fetch:** `useSwipeProfiles.js` instantiates `new AbortController()`, passes `{ signal: controller.signal }`, guards `setState` with `!controller.signal.aborted` in `try/catch/finally`, and returns `() => controller.abort()`.
  - **HW3 Form Validation:** `AppealFormContext.jsx` evaluates `errors` and `isValid` synchronously during render via `useMemo(() => evaluateAppealErrors(values), [values])` with **zero `useEffect`**.
  - **HW3 Disproportionality Matrix:** Computed via `useMemo(() => computeDisproportionalityMatrix(dossier), [dossier])` in `DossierView.jsx`.
  - **HW3 SLA Timer:** `useAppealSlaTimer.js` computes remaining seconds from absolute timestamp (`deadlineMs - Date.now()`), resyncs on `visibilitychange`, and cleans up both interval and listener on unmount.

---

### 3. Hardcoded MongoDB Connection Strings (`MONGODB_URI`) & Plaintext Secrets
- **AI Failure Mode:** Scaffolding Express servers with inline MongoDB URIs and credentials directly in source files.
- **Root Cause:** Convenience-oriented generation omitting environment boundary hygiene.
- **Engineering Verification & Fix:**
  - `.gitignore` blocks `.env` and `.env.*` while preserving `!.env.example` (verified with `git check-ignore -v`).
  - `.env.example` contains placeholder keys only.
  - `backend/src/server.js` enforces fast-fail startup guard: `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');`.

---

### 4. Removed Mongoose 5 Callbacks (`.exec((err, doc) => ...)`) & Deprecated Connect Options
- **AI Failure Mode:** Generating `.exec((err, doc) => ...)`, `Model.find({}, cb)`, or deprecated `{ useNewUrlParser: true, useUnifiedTopology: true }` options removed in Mongoose 8.
- **Root Cause:** Outdated Mongoose 5/6 patterns in training corpora.
- **Engineering Verification & Fix:**
  - `backend/src/server.js` connects cleanly with `await mongoose.connect(process.env.MONGODB_URI);` (zero deprecated flags).
  - `backend/src/hw2-swipe-deck/swipeRouter.js` uses `async/await` + `.lean()` on `GET /api/profiles` and `try/catch` validation returning `201` / `400` on `POST /api/swipe`.
  - Verified with Supertest: `backend/src/hw2-swipe-deck/__tests__/swipeApi.test.js` (5/5 passed without requiring a live MongoDB instance).

---

### 5. Unlabelled Icon-Only Buttons (Missing `aria-label` — WCAG 2.2 AA Violation)
- **AI Failure Mode:** Rendering icon-only buttons (`×`, `←`, `→`, `★`, `♥`, `↶`) without accessible names, failing WCAG 2.2 SC 4.1.2 (Name, Role, Value).
- **Real Testing Catch During HW2 Verification:**
  - Initial regex assertion `/like profile/i` matched both `aria-label="Super like profile"` and `aria-label="Like profile"`, confirming every icon button exposes a distinct accessible name; test selector was tightened to `/^like profile$/i`.
- **Engineering Verification & Fix:**
  - **HW1 (`PhotoGalleryLayout.jsx`):** `Close photo dialog`, `Previous photo`, `Next photo`.
  - **HW2 (`SwipeDeck.jsx`):** `Pass profile`, `Undo last swipe`, `Super like profile`, `Like profile`.
  - **HW3 (`AppealInputField.jsx` & `ShowData.jsx`):** Deterministic `useId()` label binding, `aria-invalid`, `aria-describedby`, `role="alert"` errors, and semantic `<dl>/<dt>/<dd>` data inspector.
