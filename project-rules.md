# Lab 04 Project Rules & Engineering Guardrails

> **Scope:** UIT-S3T Lab 04 — Homework Suite (`hw1-photo-gallery`, `hw2-swipe-deck`, `hw3-fairplay-tribunal`).  
> **Stack:** Vite + React 19 + React Router v7 (Frontend) | Express + Mongoose 8 (Backend).  
> **Mandate:** *"HTML is the foundation. CSS enhances presentation. JavaScript enhances behavior. AI enhances the developer."*

---

## 1. Mandatory 4-Stage Contract-First Loop

Every feature unit across HW1, HW2, and HW3 MUST strictly follow this 4-stage cycle:

1. **Contract:** Define component props, route parameters, query params, state invariants, and REST API request/response schemas before writing feature code.
2. **Fail Test:** Write an automated Vitest (RTL / Supertest) test asserting the contract and observe it **FAIL** (Red).
3. **Implement:** Write the minimal, clean code required to satisfy the contract and turn the test **GREEN**.
4. **Refactor + Atomic Git Commit:** Clean up, verify guardrails & accessibility, confirm all tests remain **GREEN**, and create an isolated conventional atomic commit (`init:`, `docs:`, `test:`, `feat:`, `fix:`, `refactor:`).

---

## 2. Forbidden Patterns & Deprecated APIs (HARD FAIL)

Any PR, commit, or AI-generated snippet containing the following patterns is **strictly rejected**:

| # | Forbidden / Deprecated Pattern | Why It Fails | Required Modern Replacement |
|---|---|---|---|
| 1 | **React Router v5** (`<Switch>`, `<Redirect>`, `exact`, `activeClassName`, `component={}`, `render={}`) | Incompatible with React Router v7; causes runtime/compile errors and AI hallucinations | React Router v7 (`react-router`): `createBrowserRouter` / `<Routes>`, `<Route element={...}>`, `<Outlet />`, `<Navigate replace />`, `<NavLink className={({ isActive }) => ...}>` |
| 2 | **`react-media`** | Legacy JSX media-query wrapper causing hydration/render overhead | Native CSS Grid (`grid-template-columns: minmax(...)`) & CSS `@media` queries |
| 3 | **`typeface-roboto`** | Deprecated monolithic font npm package | Standard CSS `@font-face` / modern web font CSS loaders / system font stack |
| 4 | **`Component.defaultProps = { ... }`** | Deprecated/removed for function components in React 19 | ES6 default function parameters: `function Component({ prop = defaultVal })` |
| 5 | **`@material-ui/core`** (MUI v4) | Legacy v4 package incompatible with React 19 | Semantic HTML5 (`<dialog>`, `<dl>/<dt>/<dd>`, `<nav>`, `<main>`) + accessible custom CSS |
| 6 | **`useEffect` Validation Waterfalls & Missing Deps** | Chaining `useEffect` hooks for form validation causes up to 5 redundant render cycles, race conditions, and `Maximum update depth exceeded` | Synchronous Context validation derived during render (`useMemo` / `evaluateErrors`) with zero `useEffect` |
| 7 | **Leaky `didCancel` Boolean Flags** | Fails to abort underlying network I/O; leaks pending requests on fast route/tab switching | `AbortController` inside `useEffect` with `signal` passed to `fetch()` and `!controller.signal.aborted` guards |
| 8 | **Hardcoded `MONGODB_URI` / Secrets** | Critical credential leak risk in Git history | `process.env.MONGODB_URI` validated at startup (`if (!process.env.MONGODB_URI) throw new Error(...)`) + `.env*` blocked in `.gitignore` |
| 9 | **Mongoose 5 Callbacks & Legacy Flags** | Removed in Mongoose 8 (`.exec((err, doc) => ...)`, `useNewUrlParser`, `useUnifiedTopology`) | Mongoose 8 `async/await` (`await Model.find().lean()`, `await Model.create(...)`) + `await mongoose.connect(process.env.MONGODB_URI)` |

---

## 3. Mandatory Architectural Standards

### 3.1 React Router v7 (Frontend Routing & Code Splitting)
- Import routing primitives from `'react-router'` (`createBrowserRouter`, `RouterProvider`, `Routes`, `Route`, `Outlet`, `NavLink`, `useParams`, `useSearchParams`).
- Shared layout frames MUST render child routes via `<Outlet />`.
- Active navigation links MUST use function-based `className={({ isActive }) => ...}`.
- Dynamic route parameters MUST be extracted via `useParams()` with explicit 404 fallback boundaries (`role="alert"`).
- URL query state (filters, selected modal IDs) MUST use `useSearchParams()` for deep linkability.
- Lazy routes (`React.lazy()`) MUST wrap with `<Suspense fallback={<Skeleton aria-busy="true" aria-live="polite" />}>` preserving dimensions (`CLS = 0`).

### 3.2 Synchronous Context Form Engine & Accessibility (WCAG 2.2 AA)
- Form state & validation errors MUST be computed synchronously in the render pass inside a dedicated Context Provider (`createContext()` / `useContext()` + `useMemo()`).
- Every form control MUST bind a deterministic ID via `useId()` to `<label htmlFor={id}>`.
- Invalid inputs MUST expose `aria-invalid={Boolean(error)}` and `aria-describedby={error ? errorId : undefined}`, linked to `<span id={errorId} role="alert">`.
- **Every icon-only `<button>` MUST define a descriptive `aria-label`** (e.g., `aria-label="Close photo dialog"`, `aria-label="Like profile"`, `aria-label="Undo last swipe"`).
- Structured key-value views and form JSON previews MUST use semantic HTML definition lists (`<dl>`, `<dt>`, `<dd>`).
- Modal lightboxes MUST use native HTML5 `<dialog>` (`showModal()` / `close()`) to guarantee browser-native focus trapping, `Escape` key handling, and backdrop semantics.

### 3.3 Async Data Fetching Hygiene (`AbortController`)
- Every `fetch()` inside `useEffect` MUST instantiate `const controller = new AbortController()` and pass `{ signal: controller.signal }`.
- Every `setState` in `try`, `catch`, and `finally` MUST be guarded by `if (!controller.signal.aborted)`.
- Cleanup MUST return `() => controller.abort()`.

### 3.4 Express + Mongoose 8 Backend Standards
- Startup security guard: `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');`.
- Connect cleanly: `await mongoose.connect(process.env.MONGODB_URI);` (no legacy Mongoose 5/6 flags).
- Configure CORS explicitly via `cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' })`.
- Read endpoints MUST use `async/await` with `.lean()` for plain-object performance.
- Write (`POST`) endpoints MUST validate payloads before persistence, wrap DB calls in `try/catch`, return HTTP `201` on creation or `400` on invalid input, and generate server IDs with `crypto.randomUUID()` when applicable.

### 3.5 Performance & Quality Gates (Lighthouse 100 Target)
- Zero Layout Shift (`CLS = 0`): explicit `aspect-ratio` / `width` & `height` on images and media containers.
- Zero console errors, zero React hydration/key warnings, zero unhandled promise rejections.
- Full keyboard operability (`Tab`, `Enter`, `Escape`, and arrow/backspace deck controls where specified).
