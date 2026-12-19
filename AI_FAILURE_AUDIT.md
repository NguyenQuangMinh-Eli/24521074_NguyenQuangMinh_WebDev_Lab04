# AI Failure Mode Audit (`AI_FAILURE_AUDIT.md`) — 15% Lab Grade

> **Purpose:** Document real AI-generated hallucinations, deprecated APIs, security leaks, and accessibility omissions encountered while building HW1, HW2, and HW3, along with the engineering verification and manual fixes applied.  
> **Rule:** *"Generate with AI. Verify with Engineering."* Every entry below must reference verified code, test output, or commit hashes once encountered during implementation.

---

## Summary Matrix of the 5 Mandatory Audit Categories

| # | Hallucination Category | Module Scope | Audit Status | Linked Commit / Test |
|---|---|---|---|---|
| 1 | React Router v5 `<Switch>` / `component={}` / `exact` / `activeClassName` Mixups | HW1, HW3 | `Monitoring (Template Ready)` | `TBD during HW1/HW3` |
| 2 | `useEffect` Validation Loops & Leaky `didCancel` Flags | HW2, HW3 | `Monitoring (Template Ready)` | `TBD during HW2/HW3` |
| 3 | Hardcoded MongoDB Connection Strings & Secrets | HW2, HW3 | `Prevented at Init (Template Ready)` | `.env.example` / `.gitignore` |
| 4 | Removed Mongoose 5 Callbacks & Deprecated Connect Flags | HW2, HW3 | `Monitoring (Template Ready)` | `TBD during HW2/HW3` |
| 5 | Unlabelled Icon-Only Buttons (Missing `aria-label` — WCAG 2.2 AA) | HW1, HW2, HW3 | `Monitoring (Template Ready)` | `TBD during HW1-HW3` |

---

## Detailed Failure & Verification Log

### 1. React Router v5 `<Switch>` / `component={}` / `exact` / `activeClassName` Mixups
- **Observed / Expected AI Failure Mode:** LLMs trained on legacy React tutorials frequently emit `<Switch>`, `<Redirect>`, `<Route exact path="..." component={Page} />`, or `<NavLink activeClassName="active">` inside a React Router v7 project (`"react-router": "^7.0.0"`), causing compile/runtime errors (`Switch is not exported from 'react-router'`) or silent routing failures.
- **Root Cause:** Training-data bias toward React Router v5 syntax rather than v7 `<Routes>` / `createBrowserRouter`, `element={...}`, `<Outlet />`, and callback `className={({ isActive }) => ...}`.
- **Engineering Verification & Fix:**
  - *Anti-pattern rejected:* `<Switch><Route exact path="/dossier/himass" component={DossierView} /></Switch>`
  - *Verified v7 standard:* `<Routes><Route path="/dossier/:playerID" element={<DossierView />} /></Routes>` and `<NavLink className={({ isActive }) => (isActive ? 'active' : '')}>`.
- **Execution Evidence (populate during HW1/HW3):**
  - File / Line: `_TBD_`
  - Verification Command / Test: `_TBD_`

---

### 2. `useEffect` Validation Loops, Cascading Waterfalls & Leaky `didCancel` Flags
- **Observed / Expected AI Failure Mode:**
  1. AI splits form validation into chained `useEffect` hooks updating error state after render (creating 3–5 redundant render passes or `Maximum update depth exceeded` infinite loops).
  2. AI uses `let didCancel = false` inside async `useEffect` fetches instead of `AbortController`, leaving in-flight HTTP requests uncancelled when users switch routes/filters rapidly.
- **Root Cause:** Treating derived synchronous state (errors, `isValid`, derived scores, matrix calculations) as imperative side effects, and ignoring browser request cancellation primitives.
- **Engineering Verification & Fix:**
  - *Form validation:* Compute `errors` and `isValid` synchronously during render via `useMemo` inside `AppealFormContext` (zero `useEffect`).
  - *Async fetch:* Instantiate `const controller = new AbortController()`, pass `{ signal: controller.signal }`, guard state setters with `if (!controller.signal.aborted)`, and return `() => controller.abort()`.
- **Execution Evidence (populate during HW2/HW3):**
  - File / Line: `_TBD_`
  - Verification Command / Test: `_TBD_`

---

### 3. Hardcoded MongoDB Connection Strings (`MONGODB_URI`) & Plaintext Secrets
- **Observed / Expected AI Failure Mode:** AI scaffolds Express servers with inline connection strings such as `mongoose.connect('mongodb+srv://admin:password123@cluster.mongodb.net/lab4')` directly in `server.js`, exposing credentials to Git history.
- **Root Cause:** Convenience-driven code generation without environment boundary enforcement.
- **Engineering Verification & Fix:**
  - `.gitignore` strictly blocks `.env` and `.env.*` while permitting `!.env.example`.
  - `.env.example` contains placeholder keys only.
  - `server.js` enforces startup guard: `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');`.
- **Execution Evidence (populate during HW2/HW3):**
  - File / Line: `_TBD_`
  - Verification Command / Test: `_TBD_`

---

### 4. Removed Mongoose 5 Callbacks (`.exec((err, doc) => ...)`) & Deprecated Connect Options
- **Observed / Expected AI Failure Mode:** AI emits Mongoose 5/6 callback signatures (`Profile.find({}, (err, docs) => ...)`, `.exec((err, doc) => ...)`) or legacy options (`{ useNewUrlParser: true, useUnifiedTopology: true }`). In Mongoose 8, callbacks were completely removed and throw `MongooseError: Model.find() no longer accepts a callback`.
- **Root Cause:** Outdated Mongoose 5 snippets dominating LLM pretraining corpora.
- **Engineering Verification & Fix:**
  - Connect with `await mongoose.connect(process.env.MONGODB_URI);` (zero legacy options).
  - Query exclusively with `async/await` + `.lean()` for read endpoints (`await Profile.find().lean()`) and `try/catch` around `await Model.create(req.body)`.
- **Execution Evidence (populate during HW2/HW3):**
  - File / Line: `_TBD_`
  - Verification Command / Test: `_TBD_`

---

### 5. Unlabelled Icon-Only Buttons (Missing `aria-label` — WCAG 2.2 AA Violation)
- **Observed / Expected AI Failure Mode:** AI generates compact icon buttons for lightbox close/next/prev controls (HW1), swipe action buttons (HW2), or modal dismiss icons (HW3) such as `<button onClick={onClose}><XIcon /></button>` or `<button onClick={onClose}>×</button>` without an accessible name.
- **Root Cause:** Visual-first UI generation ignoring screen-reader Accessibility Tree computation (WCAG 2.2 SC 4.1.2 Name, Role, Value).
- **Engineering Verification & Fix:**
  - Every icon-only `<button>` MUST carry an explicit `aria-label` (e.g., `aria-label="Close photo dialog"`, `aria-label="Previous photo"`, `aria-label="Undo last swipe"`), verified via Testing Library `getByRole('button', { name: ... })` queries and Lighthouse Accessibility 100 audit.
- **Execution Evidence (populate during HW1–HW3):**
  - File / Line: `_TBD_`
  - Verification Command / Test: `_TBD_`
