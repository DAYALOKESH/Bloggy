## 9. Backend

### 9.1 Decision: managed BaaS with custom sync worker
- **Supabase** as the foundation: Postgres, auth (email + OAuth), row-level security, storage for block assets, Edge Functions for lightweight jobs.
- **Custom Rust sync worker** (single binary, deployed to Fly.io or Railway) runs the WebSocket hub and owns the op log + CRDT merging. Writes through to Postgres.
- **Rationale:** Supabase alone can't cleanly host a high-frequency op stream; Firebase's data model fights our ULID + op log design; a hand-rolled backend costs too many solo-dev weeks. The hybrid gets auth, storage, and admin UI for free while keeping the hot path under our control.

### 9.2 Services

| Service | Role | Tech |
|---|---|---|
| `auth` | Signup, login, OAuth, password reset | Supabase Auth |
| `sync-hub` | WebSocket op streaming + CRDT merge | Rust (`axum` + `y-crdt`) |
| `api` | CRUD for heavier reads (project exports, stats) | Supabase PostgREST + a few Edge Functions |
| `storage` | Block images, avatar uploads | Supabase Storage |
| `push` | Scheduled reminders, streak nudges | Edge Function + FCM / APNs |
| `search` | Full-text task + block search | Postgres `tsvector` columns, refreshed on write |

### 9.3 Postgres schema (high level)
One row per entity type. Ops stored in `op_log` partitioned by `workspace_id` and `created_at` month. RLS policies restrict every query to `workspace_id IN (SELECT ... FROM memberships WHERE user_id = auth.uid())`.

### 9.4 Endpoints (REST, minimal)
- `POST /v1/workspaces` / `GET /v1/workspaces/:id`
- `POST /v1/projects/:id/export` → JSON or Markdown dump
- `GET /v1/me/stats?range=...` → aggregated daily stats
- `POST /v1/invites` / `POST /v1/invites/:token/accept`

Everything else flows through the WebSocket op stream.

### 9.5 Realtime
The sync hub is the only realtime path. Supabase's built-in realtime is *not* used for task data (it would conflict with our op log) — only for `presence` channels on shared projects when the hub itself is down (fallback).

---

## 10. Flutter architecture — key patterns

### 10.1 Provider composition
```
dbProvider  → raw Drift database
repo.tasks  → Riverpod-scoped TaskRepo(db)
tasksTodayProvider  → StreamProvider from repo.watchToday()
todayScreenVM      → combines tasksTodayProvider + streakProvider
```

### 10.2 Routing (`go_router`)
Tree:
```
/  (ShellRoute: bottom nav)
├── /today
├── /inbox
├── /projects
│   └── /projects/:id ?view=list|board|calendar
│       └── /projects/:id/task/:taskId (modal)
├── /me
├── /capture         (modal, full-height bottom sheet)
├── /palette         (modal, top-sheet)
└── /goal/:taskId/decrement  (modal)
```

### 10.3 Error handling
`Result<T, AppError>` everywhere in repos. The UI layer surfaces failures via a single `ErrorBanner` primitive with retry. Sync errors never block the UI — they're reported in a passive indicator in the sidebar.

---

## 11. Design language

### 11.1 Type
- **Display / UI type:** `Inter Tight` (variable). Used 12–20pt.
- **Body / reading type inside block editor:** `Söhne`-analog → use `Geist Sans` (open license, 2026-available) for the document body.
- **Monospace:** `Geist Mono` — code blocks, command palette, keyboard hints, and Linear-style metadata chips.

Sizes (dp on Android, pt on iOS, px on web):
```
display    28  / 600 / -0.01em
title      20  / 600 / -0.005em
headline   17  / 600
body       15  / 450
label      13  / 500
caption    11  / 500 uppercase tracking 0.06em
mono       13  / 500 (Geist Mono)
```

### 11.2 Color
**Dark-first.** Light theme is a full second-class citizen (shipped, polished, tested), but the design canon is dark.

Base neutral ramp (OKLCH lightness descending):
```
bg-0   oklch(12% 0.01 270)    // page bg
bg-1   oklch(15% 0.01 270)    // surface
bg-2   oklch(18% 0.01 270)    // raised surface
bg-3   oklch(22% 0.01 270)    // hover / active
border oklch(26% 0.01 270)
text-1 oklch(97% 0.01 270)
text-2 oklch(75% 0.01 270)
text-3 oklch(55% 0.01 270)
```

**Accent system** — every project owns a `accentHue ∈ [0,360)`. Renders derive:
- `accent`         = `oklch(72% 0.18 hue)`
- `accent-muted`   = `oklch(35% 0.10 hue)`
- `accent-glow`    = `oklch(72% 0.18 hue / 0.25)` (for soft shadows)
- `accent-gradient`= `linear-gradient(135deg, oklch(72% 0.18 hue), oklch(72% 0.18 (hue+40)%360))`

This is the Arc move. Two projects, two hues, entirely different personalities, zero new CSS.

**Semantic roles:**
- `priority.p1` = `oklch(65% 0.22 25)` (red)
- `priority.p2` = `oklch(72% 0.18 60)` (amber)
- `priority.p3` = `oklch(72% 0.14 220)` (blue)
- `success`     = `oklch(70% 0.16 150)`
- `warning`     = `oklch(72% 0.18 60)`
- `danger`      = `oklch(65% 0.22 25)`

### 11.3 Spacing
4-point base. Scale: `0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 56, 72`. Only these values are allowed in layout.

### 11.4 Radii
```
sm 6 / md 10 / lg 14 / xl 20 / pill 999
```

### 11.5 Elevation
Dark-mode shadows are subtle; we rely on a 1px `border` color and a faint top highlight (`inset 0 1px 0 rgba(255,255,255,0.04)`) for surface legibility rather than big blurs. Three elevations only:
```
e0 none
e1 0 1px 2px rgba(0,0,0,.35)
e2 0 8px 24px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.3)
```

### 11.6 Iconography
- **Phosphor Icons** (duotone variant for nav, regular for inline).
- 20dp inline, 24dp nav, 18dp chips.
- Custom icons only for: Goal target, Streak flame, Decrement arrow, Focus timer.

### 11.7 Motion tokens
Curves:
```
standard   cubic-bezier(0.2, 0, 0, 1)       // default enter/exit
emphasized cubic-bezier(0.2, 0, 0, 1.1)     // "bouncy" for success
deceler.   cubic-bezier(0, 0, 0, 1)         // item lands
accelerate cubic-bezier(0.3, 0, 1, 1)       // item leaves
spring.soft  stiffness 180, damping 22
spring.crisp stiffness 280, damping 26
spring.bouncy stiffness 320, damping 18     // goal success
```

Durations:
```
instant   80ms  — press feedback
quick    160ms  — default UI
medium   240ms  — screen transitions
slow     400ms  — celebration sequences
epic     900ms  — goal-success full bloom
```

All components respect `MediaQuery.disableAnimations` → durations collapse to 0; physics animations become 1-frame end-state snaps.

---
