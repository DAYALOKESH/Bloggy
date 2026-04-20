# Bloggy — Technical & Front-End Briefing

> **Status:** v0.1 briefing draft — April 2026
> **Audience:** AI coding agents (Cursor / Claude Code / Aider) and the solo developer supervising them.
> **Stance:** This is an opinionated spec, not a menu. Where decisions are still open, they're flagged inline with `⚠️ OPEN` and consolidated in §17 *Open Questions*.

---

## 0. How to read this document

Bloggy is a cross-platform personal task manager that fuses **Todoist's task structure**, **Notion's document flexibility**, and a **custom Goal Counter** mechanic, wrapped in gamification that should feel earned — not Duolingo-cloying. It is local-first with cloud sync, built in Flutter, targeting **Android first**, then iOS, desktop, and web.

The document is structured for an agent to implement section-by-section:

| § | Section | Purpose |
|---|---|---|
| 1 | Product vision & principles | Tone, north stars, non-goals |
| 2 | Personas & primary jobs | Who it serves, what it does |
| 3 | Information architecture | Entities, views, navigation graph |
| 4 | Data model | Canonical schemas |
| 5 | Goal Counter spec | The custom feature, fully reasoned |
| 6 | Gamification spec | Streaks, achievements, rewards |
| 7 | Local-first architecture | Storage, reactivity, migrations |
| 8 | Sync & collaboration | CRDT model, presence, conflict resolution |
| 9 | Backend | Services, schema, endpoints, realtime |
| 10 | Flutter architecture | State, routing, folder layout |
| 11 | Design language | Type, color, space, motion tokens |
| 12 | Screen inventory | Every screen + modal, with navigation |
| 13 | Component library | States, variants, platform adaptations |
| 14 | Animation & micro-interaction spec | Timing curves, triggers, choreography |
| 15 | Interaction patterns | Gestures, haptics, keyboard |
| 16 | Platform adaptations | Android / iOS / Web / Desktop deltas |
| 17 | Open questions | Decisions still needed from the user |
| 18 | Build phases | MVP → v1.0 sequencing for a solo builder |

---

## 1. Product vision & principles

### 1.1 One-line pitch
A task manager that treats a task as a **living document with a pulse** — where finishing something is a small, satisfying event, and repeat effort is visible, measurable, and rewarded.

### 1.2 North stars
1. **Offline is the default.** Every feature works on a plane. Sync is an implementation detail, never a UX constraint.
2. **The primary gesture is completing a task.** It should feel crisp on every platform. Everything else is negotiable.
3. **Premium via restraint.** Chromatic accents are used like seasoning, not frosting. The base palette is quiet; color arrives only at moments of meaning (completion, streak, goal success, selection, focus).
4. **Keyboard-first wherever plausible** — desktop and web especially, but also Android with a connected keyboard. Every destructive or creative action has a shortcut.
5. **Gamification is ambient, not invasive.** Streaks and achievements live in the periphery until the user opts into a "celebration moment."

### 1.3 Non-goals (v1.0)
- Team/workspace billing, enterprise features, admin consoles.
- AI task generation / natural-language task parsing (nice-to-have in v1.1; not v1.0).
- Email/Slack integrations.
- Public task sharing or publishing (Notion-style public pages).
- A full Notion-parity block editor. We ship a **curated block set** — see §4.4.

### 1.4 Aesthetic thesis
Three references blended intentionally:

- **Linear** — dark default, monospace-tinged UI type, command-palette centrality, high information density without claustrophobia. This is the *skeleton*.
- **Arc Browser** — unexpected chromatic gradients used as *moments*: a project's accent hue tints its sidebar icon; a successful Goal Counter blooms a gradient; the command palette has a subtle color wash. This is the *soul*.
- **Apple Reminders** — forgiving typographic rhythm, generous touch targets, and inline task creation that never disrupts context. This is the *posture* for mobile.

The blend should feel like: *a Linear fork skinned by the Arc team, running on an Android phone that behaves like Reminders.*

---

## 2. Personas & primary jobs

### 2.1 Personas (all are the same solo developer, role-played)
- **"Monday morning" me** — triaging the week, dragging tasks between Today and Upcoming.
- **"Focus block" me** — inside one task, writing notes, ticking subtasks, checking off a Goal Counter decrement.
- **"Habit tracker" me** — opening the app to hit a recurring Goal Counter (e.g., "Gym 30 times this quarter" → decrement 1).
- **"Shared project" me** — a partner, cofounder, or friend collaborating on a shared project with presence and realtime edits.

### 2.2 Primary jobs-to-be-done
1. Capture a task in under 2 seconds from any app state.
2. Decide what to do today in under 10 seconds.
3. Make progress on a recurring goal and *feel* it.
4. Write longer-form thinking attached to a task without opening another app.
5. Coordinate with one other person on a shared list without a sync meeting.

---


## 3. Information architecture

### 3.1 Entity graph (logical)

```
User ─┬─ owns ──> Workspace (personal, default)
      └─ member ─> Workspace (shared)

Workspace ─┬─ Projects ──┬─ Sections ──> Tasks
           │             └─ Views (list | board | calendar)
           ├─ Labels
           ├─ Filters (saved)
           ├─ Achievements (earned)
           └─ Streaks (computed)

Task ─┬─ Subtasks (recursive, max depth 3)
      ├─ Comments
      ├─ Activity log
      ├─ Properties (custom fields)
      ├─ Blocks[]   ← the document-detail body
      └─ GoalCounter (0..1)

Block ─ { type, content, children[] }
```

A **task is a block container**. Its detail page is literally a block tree with a pinned Title block. This unifies "task" and "note" — a note is just a task with no due date, no priority, and no goal counter. This is the single most important architectural decision in the app.

### 3.2 Primary navigation (Android-first)

Android uses a **bottom nav bar with 4 destinations** + a global FAB for capture:

1. **Today** — today's due, overdue, scheduled-for-today, and active goals needing attention.
2. **Inbox** — unfiled captures.
3. **Projects** — the project tree; drills into views.
4. **Me** — profile, streaks, achievements, settings.

A **swipe-down from the top** anywhere in the app opens the **Command Palette** (Linear-style). A **long-press on the FAB** opens quick-capture with voice.

⚠️ OPEN: Do we want a 5th nav destination for "Upcoming" (week view), or is it reachable from Today? Recommendation: push it into Today via a segmented control at the top (Today / Upcoming / Overdue) — saves a tab for something more valuable later.

### 3.3 Routing & deep links

URI scheme: `bloggy://`
- `bloggy://task/{taskId}` → task detail sheet
- `bloggy://project/{projectId}?view=board` → project with view
- `bloggy://capture?title=...&dueDate=...` → prefilled quick-capture
- `bloggy://goal/{taskId}` → goal decrement confirmation screen (used by home-screen widgets)

Web mirrors these as `/t/{id}`, `/p/{id}`, `/capture`, `/g/{id}`.

---

## 4. Data model

All IDs are **ULIDs** (lexicographically sortable, timestamped). All timestamps are UTC ISO-8601 on the wire; local TZ applied at render.

### 4.1 Task

```ts
Task {
  id: ULID
  workspaceId: ULID
  projectId: ULID | null        // null = Inbox
  sectionId: ULID | null
  parentTaskId: ULID | null     // subtasks
  title: string                  // also mirrored as the first TitleBlock
  description: string | null     // short, inline; blocks[] is the rich body
  priority: 0 | 1 | 2 | 3        // 0 = none, 3 = highest (Todoist parity)
  dueAt: DateTime | null         // with-time or date-only (see flag)
  dueHasTime: boolean
  scheduledAt: DateTime | null   // "do at"; separate from due
  recurrence: RRule | null       // RFC 5545 subset
  labels: ULID[]
  assigneeId: ULID | null
  properties: Record<string, PropertyValue>  // custom fields
  goalCounter: GoalCounter | null
  blocks: Block[]                // document body (ordered)
  status: 'open' | 'done' | 'succeeded' | 'failed' | 'archived'
  completedAt: DateTime | null
  order: LexoRank                // for drag-reorder within section
  createdAt: DateTime
  updatedAt: DateTime
  createdBy: ULID
  // sync
  version: number                // monotonic per-entity
  deleted: boolean               // tombstone
}
```

`LexoRank` (fractional indexing) gives O(1) reorder inserts without renumbering neighbors.

### 4.2 Project

```ts
Project {
  id, workspaceId, name, icon, accentHue (0-360), parentId (for nesting),
  defaultView: 'list' | 'board' | 'calendar',
  sections: Section[],
  members: ProjectMember[],        // for sharing
  archived: boolean, order: LexoRank, ...timestamps
}
```

`accentHue` is a single number; all color in the project (sidebar dot, completion flash, goal success gradient) derives from it via OKLCH transforms. This is the **Arc move** — one number per project, infinite visual personality.

### 4.3 Goal Counter

```ts
GoalCounter {
  target: number              // original target
  remaining: number           // decrements to 0
  incrementHistory: Decrement[]   // audit + undo
  resetPolicy: 'none' | 'daily' | 'weekly' | 'monthly' | 'custom'
  resetAnchor: DateTime | null    // when the next reset happens
  deadline: DateTime | null       // optional hard deadline → can FAIL
  succeededAt: DateTime | null
  failedAt: DateTime | null
  streakCount: number             // consecutive successful periods
  bestStreak: number
}

Decrement {
  id: ULID
  at: DateTime
  by: ULID                    // user
  delta: -1 | number          // usually -1, but manual +N allowed
  note: string | null         // partial-progress annotation
  undone: boolean
}
```

Full behavioral spec in §5.

### 4.4 Block (document body)

Curated set for v1.0. This is the answer to the open blocks-scope question: **we ship Medium-scope, but we implement it ourselves** using `flutter_quill` or a hand-rolled tree (recommendation below) rather than adopting `appflowy_editor` (which is heavy and opinionated about its own data model).

```ts
type BlockType =
  | 'paragraph' | 'h1' | 'h2' | 'h3'
  | 'bulleted_list_item' | 'numbered_list_item'
  | 'todo'              // lightweight inline checkbox, NOT a Task
  | 'quote' | 'callout' | 'divider'
  | 'code'              // language-tagged
  | 'image'             // blob ref
  | 'link_preview'      // unfurled URL
  | 'embed_task'        // reference to another Task by id (mention-style)

Block {
  id: ULID
  type: BlockType
  content: RichText      // delta ops (Quill-compatible)
  props: Record<string, any>   // e.g. { language: 'rust' }, { checked: true }
  children: Block[]      // only for list items + callout/quote
  order: LexoRank
}
```

Deferred to post-v1.0: tables, toggles, synced blocks, databases, columns.

**Recommendation:** use `flutter_quill`'s delta format for the rich-text *inside* each block, but own the block tree ourselves. This gives us control over drag/drop between blocks, mention insertions, and slash commands without fighting someone else's editor.

### 4.5 Property / custom field

```ts
Property {
  id, projectId, name,
  type: 'text' | 'number' | 'select' | 'multi_select' | 'date' | 'checkbox' | 'url' | 'person',
  options?: SelectOption[],  // for select types
  order: LexoRank
}
PropertyValue = type-tagged union
```

### 4.6 Activity event

```ts
ActivityEvent {
  id, taskId, actorId, at,
  type: 'created' | 'completed' | 'uncompleted' | 'edited' |
        'commented' | 'assigned' | 'goal_decremented' | 'goal_succeeded' | 'goal_failed' |
        'block_added' | 'block_removed',
  payload: any
}
```

Activity events feed the per-task activity log **and** are used to derive streak/achievement state — see §6. They are also the backbone of the sync operation log — see §8.

### 4.7 Gamification state

```ts
Streak {
  userId, kind: 'daily_completion' | 'goal_success' | custom,
  current: number, best: number, lastTickAt: DateTime,
  freezes: number    // grace days, earned via achievements
}

Achievement {
  id (slug), earnedAt, progress: number (0..1 if in-progress)
}

DailyStat {
  userId, date, tasksCompleted, goalsDecremented, focusMinutes
}
```

---


## 5. Goal Counter — full behavioral spec

The Goal Counter is Bloggy's signature feature. The brief was deliberately light so I could reason through it; here is the committed design.

### 5.1 Mental model
A Goal Counter turns a task into a **commitment with a shape**:
- A **target** (how many times).
- A **cadence** (does progress persist, or reset?).
- Optionally a **deadline** (can it fail?).

The task itself does not complete when subtasks are done — it completes when the counter reaches zero. `status` becomes `'succeeded'`, distinct from plain `'done'`, so success is celebrated differently (§14.5).

### 5.2 Creation

Any task can be converted to a Goal by tapping the **target chip** in the composer (`"🎯 30"` slot) and setting a positive integer. Optional modifiers:
- **Reset cadence**: none (default) / daily / weekly / monthly / custom RRule.
- **Deadline**: a due date after which an unfinished goal becomes `'failed'`.
- **Step size**: default 1; can be N for lumpier increments (e.g., "write 5000 words" in steps of 500).

### 5.3 Decrement flow

Triggered by:
1. Tapping the counter chip on the task row.
2. Swipe-right on the task row (primary gesture — see §15.1).
3. Home-screen widget tap (Android app widget / iOS widget / desktop menu bar).
4. Command palette action (`⌘K → "decrement {goal name}"`).
5. Siri / Assistant intent (v1.1).

The decrement UX has three intensities:

- **Tap** → single decrement, optimistic animation, haptic `light`, no note.
- **Long-press** → decrement sheet appears: allows entering a **partial-progress note** and multi-step delta (e.g., `-3`). Haptic `medium`.
- **Success frame** → if the decrement brings `remaining` to 0, the row morphs into the success state: accent-hue gradient bloom, scale pulse, confetti (reduced-motion respecting), streak increment.

### 5.4 Undo

Every decrement is a `Decrement` record with `undone: boolean`. Undo is available via:
- A **toast** with "Undo" for 5s after every decrement.
- The task's **activity log** → long-press any decrement → Undo.
- `⌘Z` anywhere while the toast is live.

Undo is an *inverse operation* in the op log, not a delete — this preserves audit history and syncs cleanly (§8). Undoing a decrement that caused success reverts the task from `'succeeded'` back to `'open'`, rewinds the streak tick if the streak was only incremented by this task today, and reverts any achievement unlocks (achievements track with a "pending" grace window — see §6).

### 5.5 Editing target mid-progress

Two cases, handled distinctly:
- **Increase target** (30 → 40): `remaining += delta`. No history is invalidated. A `target_increased` activity event is added.
- **Decrease target** below current `target - remaining` (i.e., more decrements have happened than the new target): offer three choices in a confirmation sheet:
  - *"Mark already-succeeded"* — set `remaining = 0`, fire success.
  - *"Keep progress, clamp remaining to 0"* — silently succeed, no celebration.
  - *"Discard extra decrements"* — truncate the decrement history to the new target. Destructive, requires re-confirm.

### 5.6 Recurring goals (reset cadence)

When `resetPolicy != 'none'`, on the reset anchor boundary (resolved in user's local TZ, with a server-authoritative fallback for multi-device):
- If `remaining == 0` at reset time → the **period is successful**; `streakCount += 1`; fire celebration *(quiet, not the first-time bloom)*.
- If `remaining > 0` at reset time → the **period failed**; `streakCount = 0` (unless a Streak Freeze is spent, §6.3).
- Either way, `remaining` resets to `target`, history of this period is archived into a `GoalPeriod` summary, and the next anchor is computed.

Edge case — **target changed within a period**: the *current* target at reset is what's evaluated. Historical periods keep their own target in the archive.

### 5.7 Failure state (time-boxed goals)

If `deadline != null` and `deadline` passes with `remaining > 0`:
- `status = 'failed'`, `failedAt = deadline`.
- Row renders muted; the accent hue is desaturated to ~30% chroma.
- Failure is *soft*: user can tap **"Extend deadline"** to un-fail and re-commit.
- Streak is broken only if the goal was part of a streak kind the user opted into.

### 5.8 Data model invariants
- `remaining >= 0` always. Over-decrement is clamped and logged.
- `target - remaining == sum(non-undone decrements' deltas)` — checked on every write, repaired if drift detected during sync.
- `succeededAt` is non-null iff `remaining == 0 && status == 'succeeded'`.
- A task with a GoalCounter cannot also have subtasks that gate completion — subtasks become advisory (open subtasks do not block goal success).

### 5.9 Sync considerations
Decrements are **idempotent by decrement ID** — if the same decrement arrives twice, it's deduped. Concurrent decrements from two devices are both accepted (additive); `remaining` is recomputed from the set of non-undone decrements, not stored as ground truth. See §8.3.

### 5.10 Edge-case matrix

| Scenario | Handling |
|---|---|
| Decrement while offline on two devices simultaneously | Both recorded, both sync, `remaining` recomputes from op log |
| User undoes a decrement from Device A on Device B | Undo op carries original decrement ID; idempotent |
| Recurring goal crosses DST | Use local-time anchor; DST gap = use next valid instant |
| User deletes a task mid-success-animation | Animation completes; delete applies; achievement stays earned |
| Target set to 0 | Rejected at validation — must be ≥ 1 |
| Decrement when `status == 'succeeded'` | Opens "Re-open goal?" sheet |
| Decrement when `status == 'failed'` | Opens "Extend deadline?" sheet |

---

## 6. Gamification spec

Intensity dialed to **~70/100** per user preference: prominent, celebratory, skippable. The *vibe* to aim for: Apple Fitness rings, not Duolingo owls.

### 6.1 Primitives
- **Streak** — daily-completion (≥1 task done today), goal-success (per-goal), and category-specific streaks auto-created per Project (opt-in on project creation).
- **Achievement** — badges with slugs; earned once. ~40 in the catalog for v1.0 (§6.4).
- **Level** — derived from XP; XP from task completions, goal decrements, streak milestones.
- **Daily ring** — a single circular progress indicator in the Today header; fills as you tick off tasks/decrements against a personalized daily target (default 5, auto-adjusts).

### 6.2 XP curve
- Task complete: +10 XP
- Subtask complete: +2
- Goal decrement: +5
- Goal succeed: +50 × target-size multiplier (capped)
- Streak milestone (7, 30, 100, 365 days): +100 / +500 / +2000 / +10000
- Level N requires: `100 × N^1.6` XP (so levels 1→50 span years of honest use).

### 6.3 Streak Freezes
The user earns a Streak Freeze every 7-day streak milestone (max hold: 3). A Freeze automatically protects the streak if the user misses a day. This prevents the Duolingo "my streak is ruined" anti-pattern.

### 6.4 Achievement catalog (sample, v1.0 target ≈ 40)

| Slug | Trigger | Flavor |
|---|---|---|
| `first_light` | Complete your first task | Starter |
| `inbox_zero` | Inbox empty with ≥10 items processed | Hygiene |
| `monk_mode` | 3h focused (see Focus, §6.6) in a single day | Focus |
| `seven_day_surge` | 7-day daily-completion streak | Streak |
| `quarterly_champion` | Succeed a monthly-recurring goal 3× in a row | Goal |
| `undo_ninja` | Use Undo to recover from a mistake | Hidden |
| `midnight_run` | Complete a task between 00:00–04:00 local | Flavor |
| `polyglot` | Use ≥5 block types in a single task doc | Notion-y |
| `commander` | Use the command palette 100 times | Linear-y |

The full catalog lives in `content/achievements.json` so it's data, not code.

### 6.5 Surface placement (where it shows up)
- **Today header** → daily ring + current streak flame.
- **Task completion** → XP number flies up from the row (subtle, 12pt, 220ms).
- **Goal success** → full-screen celebration (§14.5), dismissible.
- **Achievements earned** → slide-down banner from the top, auto-dismisses in 4s, tap to expand.
- **Me tab** → full profile: level, XP, all achievements, streak history, per-project stats.
- **Nowhere else.** No coin icons in the sidebar, no level badges next to your name, no daily quests. The game layer stays *opt-in-to-see*.

### 6.6 Focus mode (v1.0)
A lightweight focus timer at the task level: tap a task → "Focus 25 min" → starts a timer with a dark, immersive view. Counts toward `focusMinutes` in `DailyStat`. Optional sounds (brown noise, rain). Completing a focus session without leaving the app awards 2× XP on the task.

⚠️ OPEN: Should Focus sessions be blocking (can't leave the app without breaking) or passive (they pause when you leave)? Recommendation: **passive, but honest** — the timer shows pause state and total elapsed focus, no shaming.

### 6.7 What we don't do
- No leaderboards.
- No coins, currency, gachas.
- No "share to social" prompts.
- No push notifications nagging about streaks — a quiet 9pm reminder *only if the user has an unfilled daily ring and opted in*.

---


## 7. Local-first architecture

### 7.1 Recommendation summary
- **Local DB:** **Drift** (SQLite, typed, reactive streams). Rationale below.
- **State management:** **Riverpod 2.x** with code-gen. Rationale below.
- **Sync model:** **Operation-log + CRDT-lite** hybrid. See §8.
- **Router:** `go_router` v14+.
- **Serialization:** `freezed` + `json_serializable`.
- **Rich text:** `flutter_quill` deltas embedded inside our own Block tree.

### 7.2 Why Drift (not Isar, not raw SQLite)
- **Typed schema migrations** are non-negotiable for a local-first app that will ship schema changes for years. Isar's migration story is weaker.
- **Reactive streams** on queries map perfectly to Riverpod providers — `watch`ing a query gives us UI that self-updates on any write.
- **SQLite is boring, universal, and battle-tested.** Encrypted via SQLCipher where platform supports it; plain SQLite on web (behind OPFS).
- Isar was seriously considered for raw speed; rejected because the sync layer wants relational joins (projects ↔ tasks ↔ activity), and Isar's query DSL gets awkward there.

### 7.3 Why Riverpod (not BLoC, not Signals)
- Compositional providers map naturally to the layered data flow (raw rows → domain model → screen VM).
- `ref.watch` + Drift streams = no boilerplate for reactive lists.
- Code-gen with `@riverpod` keeps providers declarative.
- BLoC was considered; rejected for the volume of boilerplate on a solo project. Signals is promising but too new for a 2026 solo bet.

### 7.4 Storage layers

```
┌───────────────────────────────────────────────────────┐
│  UI (Flutter widgets)                                 │
├───────────────────────────────────────────────────────┤
│  Riverpod providers (view models, derived state)      │
├───────────────────────────────────────────────────────┤
│  Repositories                                         │
│    • TaskRepo   • ProjectRepo   • GoalRepo            │
│    • BlockRepo  • ActivityRepo  • GameStateRepo       │
├───────────────────────────────────────────────────────┤
│  Local DAO (Drift)         │  Sync Engine             │
│    • rows, migrations       │    • op log              │
│    • streams                │    • CRDT merge          │
│                             │    • network adapter     │
├───────────────────────────────────────────────────────┤
│  SQLite (device)            │  Transport: WebSocket    │
│                             │             + HTTPS      │
└───────────────────────────────────────────────────────┘
```

Repositories are the only code that touches the DAO *and* the sync engine. UI only sees repositories via providers.

### 7.5 File layout (Flutter)

```
lib/
  app/
    app.dart                 # MaterialApp + theme wiring
    router.dart              # go_router config
    theme/
      tokens.dart            # design tokens (§11)
      light.dart, dark.dart
      motion.dart            # curves + durations
  core/
    id.dart                  # ULID + LexoRank
    result.dart              # Result<T, E>
    clock.dart               # injectable clock (testability)
    reduce_motion.dart       # global reduce-motion signal
  data/
    db/                      # Drift schema + migrations
    models/                  # freezed data classes
    repos/
    sync/
      op_log.dart
      crdt.dart
      presence.dart
      transport_ws.dart
  features/
    today/
    inbox/
    projects/
      project_list/
      project_board/
      project_calendar/
    task_detail/
      blocks/                # block renderers + slash menu
    goal/
      decrement_sheet.dart
      success_screen.dart
    gamification/
      achievements.dart
      streak.dart
      daily_ring.dart
    command_palette/
    capture/
    settings/
    me/
  ui/
    primitives/              # buttons, chips, sheets
    motion/                  # shared animation widgets
    platform/                # platform-specific shims
  l10n/
  main.dart
```

Intent: each **feature** is a vertical slice (screens + its own providers + its own widgets). Shared primitives live in `ui/`. The `data/` layer is feature-agnostic.

### 7.6 Migrations
Drift's `MigrationStrategy` with numbered migrations. Every schema change ships an up-migration *and* a data backfill if the change is semantic. We keep a `schema_history` table so the sync engine can refuse older peers gracefully.

### 7.7 Encryption
- **Android**: SQLCipher via `sqlcipher_flutter_libs`; key derived from device Keystore-backed secret.
- **iOS**: SQLCipher with Keychain-backed key.
- **Desktop**: platform keychain.
- **Web**: AES-GCM encrypted blobs in IndexedDB, key in `crypto.subtle`-protected storage.

---

## 8. Sync & collaboration

### 8.1 Decision: operation log + CRDT for rich text

The original question was "eventual consistency / CRDT / op log — which?" — I recommend a **hybrid**:

- **Structural entities** (Task, Project, GoalCounter, Streak, etc.) sync via an **operation log** with per-entity **last-writer-wins on scalar fields**, plus **additive semantics** for sets (labels, members, decrements).
- **Rich-text block content** syncs via **Yjs-compatible CRDT documents** (one doc per Task's block tree). We use `y-crdt` bindings via Rust FFI, or the pure-Dart `fleeting` CRDT if FFI is too painful. This is the only place true CRDT complexity lives.
- **Presence** (cursors, who's viewing) is ephemeral over WebSocket, not persisted.

Why hybrid: full-CRDT for everything is expensive in storage and cognitive load; pure op-log + LWW loses edits in concurrent block editing. The hybrid pays CRDT cost only where it earns its keep — inside a collaborative document.

### 8.2 Operation log
Every mutation is expressed as a typed op:

```ts
Op =
  | { type: 'task.create', task: Task }
  | { type: 'task.patch', id, fields: Partial<Task>, baseVersion }
  | { type: 'task.complete', id, at }
  | { type: 'task.uncomplete', id }
  | { type: 'goal.decrement', taskId, decrement: Decrement }
  | { type: 'goal.undo_decrement', taskId, decrementId }
  | { type: 'goal.update_target', taskId, target, strategy }
  | { type: 'block.tree_update', taskId, yUpdate: Uint8Array }    // CRDT blob
  | { type: 'project.create' | ... }
  | ...

OpEnvelope {
  id: ULID, actorId, deviceId, lamport: number, at, op: Op
}
```

- **Lamport clock** per actor-device pair for ordering.
- Ops are **idempotent by id**.
- The log is **append-only**; compaction runs server-side weekly into snapshots.

### 8.3 Conflict resolution rules (per entity)

| Entity / field | Strategy |
|---|---|
| Task.title, description, priority, dueAt | Last-writer-wins (by lamport, tie-break by actorId) |
| Task.labels (set) | Union; removals are tombstoned with timestamps |
| Task.status | State-machine: `done`/`succeeded` beat `open`; explicit `uncomplete` wins if it's later |
| Task.order (LexoRank) | LWW, but if two clients picked the same rank, tiebreak by actorId and one regenerates |
| GoalCounter.remaining | *Derived*, not stored. Recomputed from decrement set per §5.9 |
| GoalCounter decrements | Set union, idempotent by decrement id |
| Block tree | Yjs CRDT merge (always convergent) |
| Project members | Union; role elevation requires owner ack |

### 8.4 Wire protocol (WebSocket)

```
→ SUBSCRIBE { workspaceId, lastLamport }
← SNAPSHOT { ops[], serverLamport }       (if client is behind)
← OP { envelope }                         (live)
→ OP { envelope }                         (client → server)
← ACK { opId }
→ PRESENCE { taskId?, cursor? }
← PRESENCE { userId, ... }                (broadcast)
```

Reconnection is seamless: client resubscribes with its last known lamport; server streams missed ops.

### 8.5 Presence & realtime cursors
- **Viewing** a task broadcasts `{ userId, taskId }` to other members of that project. Shown as stacked avatars in the task header.
- **Editing** a block broadcasts a transient cursor position within the Yjs doc. Rendered as a 2px caret in the block with a small colored tag bearing the user's name, auto-fading after 2s of inactivity.
- Presence is **opt-out per project** for privacy.

### 8.6 Permissions
Roles per project: `owner`, `editor`, `commenter`, `viewer`. Enforced server-side on ops; client UI disables affordances accordingly. A `viewer` can still see presence of others but their edit ops are rejected.

### 8.7 Offline duration & compaction
- Client holds up to **30 days** of un-synced local ops before prompting the user to reconnect. Beyond that it will still sync, but with a forced snapshot fetch.
- Server compacts to snapshots at a weekly cadence + on-demand when a workspace's op count exceeds 50k.

---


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


## 12. Screen inventory & navigation flows

Every screen, sheet, and modal in v1.0. Each entry includes: route, when it's reached, key widgets, and exit transitions.

### 12.1 Root shell (bottom nav on Android, sidebar on desktop)

- **Today** (`/today`) — default landing.
- **Inbox** (`/inbox`).
- **Projects** (`/projects`).
- **Me** (`/me`).
- Global **FAB** → Quick Capture.
- Global gesture: **swipe down from top** or **⌘K** → Command Palette.

### 12.2 Today (`/today`)
Hero header: **Daily Ring** (streak flame + % of daily target). Segmented control: `Overdue · Today · Upcoming (7d)`. Sections within Today: `Morning · Afternoon · Evening · Anytime · Goals needing attention`.

Empty states: empty = a large `>` glyph and *"You're clear. What do you want to build?"* with a **capture** call-out.

### 12.3 Inbox (`/inbox`)
Linear, flat list. Batch-select mode on long-press. **Triage shortcuts**: swipe right = move to Project; swipe left = delete.

### 12.4 Projects list (`/projects`)
Two-column on desktop, single on mobile. Tree with drag-to-nest. Each row: colored dot (accentHue), name, count. Archived projects collapsed at bottom.

### 12.5 Project detail (`/projects/:id`)
Top chrome: project name, accent-tinted icon, members avatars, **view switcher** (`List · Board · Calendar`), filter chip row, `+ New task` inline.

- **List view** — section-grouped, each section a collapsible region. Inline completion, drag-to-reorder.
- **Board view** — Kanban per status or per custom property (user picks grouping). Cards show title + priority + due + goal chip.
- **Calendar view** — month + agenda; tasks render as chips on their due date, colored by project accent. Drag-to-reschedule.

### 12.6 Task detail (`/projects/:id/task/:taskId` — modal sheet on mobile, right-pane on desktop)
Layout (top→bottom):
1. Breadcrumb (Project / Section)
2. Title (inline editable, display-28 / weight 600)
3. Metadata row: priority · due · assignee · labels · goal chip
4. Properties strip (custom fields)
5. **Block body** (the document) with slash-command menu
6. Subtasks (expandable)
7. Comments + Activity (tabbed)

Sticky bottom bar on mobile: `Complete · Decrement (if goal) · Focus · More`.

### 12.7 Quick Capture (modal, `/capture`)
Full-height bottom sheet. Input auto-focused. **Token parsing** as you type: `"Ship draft #bloggy !p1 tomorrow 9am @work 🎯30"` maps to project `bloggy`, priority 1, due, label, goal-target 30. Chips appear under the input as tokens are recognized. Voice button → on-device STT.

### 12.8 Command Palette (modal, `/palette`)
Top-sheet, Linear-style. Sections as you type:
- Actions (`Create task`, `Complete`, `Decrement goal`, `Switch view`…)
- Navigation (projects, tasks, filters)
- Settings

Keyboard: arrow keys, enter, esc. Mobile: tap results; palette is also useful on mobile for users with bluetooth keyboards.

### 12.9 Goal Decrement Sheet (`/goal/:taskId/decrement`)
Appears on long-press of the goal chip. Big number stepper, note field, date picker (defaults to now), submit button with haptic confirmation. On submit, sheet dismisses with an **elastic snap** and the task row flashes the accent color.

### 12.10 Goal Success Screen (ephemeral, routed `/goal/:taskId/success`)
Full-screen celebration. See §14.5 for the choreography.

### 12.11 Me (`/me`)
Sub-tabs: `Stats · Streaks · Achievements · Settings`.
- **Stats**: 30-day heatmap of completions, weekly line chart of XP, goal success timeline.
- **Streaks**: all active streaks with flame icons, freezes-in-bank indicator.
- **Achievements**: grid (earned glow; locked dim with hint text).
- **Settings**: profile, sync, appearance, haptics, accessibility, data export.

### 12.12 Settings sub-screens
Each a stack push:
- Appearance (theme, font-size, density, reduce motion, reduce color, reduce celebration)
- Notifications
- Sync & account
- Keyboard shortcuts (view + edit)
- About / licenses

### 12.13 Share project sheet
Invite by email / link, role picker, current members list with role edit, leave-project action for non-owners.

### 12.14 Focus session (`/focus/:taskId`)
Immersive view — background desaturates, only the task title, a circular timer, and two buttons: `Pause · End`. Optional ambient audio toggle. On completion, returns to task with a small XP pulse.

### 12.15 Navigation flows (mermaid-ish)
```
Today ──select task──> Task Detail ──swipe down──> Today
Today ──FAB──> Quick Capture ──submit──> Today (with toast)
Task Detail ──goal chip tap──> [decrement, stay]
Task Detail ──goal chip long-press──> Decrement Sheet
Decrement Sheet ──submit (hits 0)──> Goal Success ──continue──> Task Detail (now succeeded)
Any screen ──⌘K / swipe-top──> Palette ──pick result──> target screen
Projects ──select──> Project Detail ──select task──> Task Detail
Me ──Achievement tap──> Achievement Detail sheet
```

---

## 13. Component library

States apply across all components: `default · hover · pressed · focused · selected · disabled · loading · error`. Hover is desktop/web only.

### 13.1 Primitives

**Button** — `primary · secondary · ghost · danger · icon`; sizes `sm · md · lg`. Primary uses project accent when contextual (inside a project), otherwise neutral. All buttons respect a 44×44 minimum touch target on mobile, 32×32 on desktop.

**TextField** — borderless, caret in project accent. Focus ring uses accent-glow.

**Chip** — rounded-pill; label + optional leading icon + optional remove X. Used for: labels, priorities, due-date, goal-target, palette results.

**Checkbox (task complete)** — 20×20 custom. Idle: 1.5px stroke in `text-3`. Hover: stroke becomes accent. Checked: filled accent with a stroked check that draws in 180ms.

**Sheet** — bottom (default), top (palette), right (desktop task detail). Drag handle on mobile. Dismiss via drag, swipe, esc, or scrim tap.

**Menu** — context menu; right-click on desktop, long-press on mobile. Keyboard navigable.

**Toast** — bottom-center on mobile, bottom-left on desktop. Single-line default. With-action variant for Undo.

**Banner** — full-width slide from top. Achievement earned uses this.

**Segmented Control** — used in Today header and Project view switcher.

**Tooltip** — hover on desktop, long-press on mobile; 500ms delay.

### 13.2 Composite components

**TaskRow**
- Layout: `[checkbox] [title [chips]] [meta]`
- Metadata (right-aligned): due date, priority dot, goal chip (if goal), assignee.
- Swipe-right (mobile): goal decrement if goal, else quick-complete.
- Swipe-left (mobile): schedule menu.
- Long-press: select mode.
- Drag handle appears on hover (desktop) / multi-select (mobile).

**GoalChip**
- Default: `🎯 22 / 30` with a linear progress underline in accent.
- Near-complete (< 20%): the progress underline pulses gently, 2s cycle.
- Succeeded: filled accent-gradient pill, white text, tiny check.
- Failed: muted grey pill with diagonal strike.

**ProjectSidebarItem**
- Colored dot (accent), name, open-count badge, drag handle.
- Nested children indented; expand/collapse chevron.
- Active: accent-muted row background + accent left-border (2dp).

**DailyRing**
- SVG ring, stroke width 6dp, 96dp diameter. Progress in accent; flame glyph in center with current streak count.
- Tap → Me > Streaks.

**BlockRow (in task body)**
- Hover: left gutter reveals drag handle + `+` (insert-block menu).
- Slash menu: type `/`, filter, arrow keys, enter to insert.
- Backspace at start of empty block → merges with previous.
- Markdown shortcuts: `#`, `##`, `-`, `[]`, `>`, ``` ``` all auto-transform.

**CommandPaletteResult**
- Leading icon · primary label · secondary metadata · trailing keyboard hint (mono).
- Selected: accent-muted background + 1dp accent border.

**AchievementBadge**
- Locked: greyscale icon, dim background.
- Earned: accent-gradient rim, icon in full color, subtle 3s rotating sheen on first view.

---


## 14. Animation & micro-interaction spec

Every animation below includes: **trigger**, **target(s)**, **properties animated**, **curve**, **duration**, and **reduce-motion fallback**. An agent should be able to build each one without guessing.

### 14.1 Task completion
- **Trigger:** tap on `Checkbox` of a `TaskRow`, OR swipe-right past commit threshold.
- **Sequence:**
  1. `0ms` — haptic `selection`; checkbox fills with accent (120ms, `standard`).
  2. `60ms` — check stroke draws via `pathLength` 0→1 (140ms, `emphasized`).
  3. `120ms` — row text color fades to `text-3`, strikethrough draws left→right (220ms, `decelerate`).
  4. `180ms` — the whole row translates down 2dp then back (spring `soft`, settles ~320ms).
  5. `200ms` — XP chip (`+10`) rises from row right edge, 14pt mono, accent color; translates 24dp up and fades in 420ms (`decelerate`).
  6. `260ms` — row collapses to zero height over 240ms if it should leave the current filter (`standard`).
- **Reduce motion:** checkbox instant-fills; strikethrough snaps on; XP chip appears opacity-only; no spring.

### 14.2 Drag-and-drop reorder
- Long-press (Android: 180ms; iOS: 400ms) triggers; haptic `medium`; row scales to `1.03`, elevation `e2`, neighbors compress.
- While dragging, neighbors use a **fluid shuffle**: each displaced row animates its `translateY` via spring `crisp`.
- On drop: row snaps into slot (spring `soft`, 260ms); haptic `light`.
- Cross-section drop: donor section height re-computes with the same spring; receiver flashes its accent border for 240ms.
- Reduce motion: no scale, no elevation; neighbors snap without spring.

### 14.3 Goal Counter decrement (tap)
- **Trigger:** single tap on `GoalChip`.
- **Sequence:**
  1. Chip scales to `0.96` for 80ms (`accelerate`), rebounds to `1.02` (spring `bouncy`), settles.
  2. Number `22 → 21` tumbles: old number translates up and fades; new number slides up from below. 180ms, `standard`.
  3. Underline progress bar animates its width from old % to new % over 320ms (`emphasized`).
  4. Haptic `light`. Toast with "Undo" slides up.
- Reduce motion: number crossfades, no scale, no tumble.

### 14.4 Goal Counter decrement (long-press → sheet)
- Long-press (180ms) → haptic `medium`; chip pulses; sheet enters from bottom with a spring `soft` (240ms) plus scrim fade.
- On submit, sheet performs an **elastic dismiss**: drops 8dp then exits (220ms, `emphasized`).

### 14.5 Goal SUCCESS — the hero moment
Shipped at **700/100 gamification intensity**, this is the biggest moment in the app. Budget is `epic` (900ms) plus a 2-second continuation if the user doesn't dismiss.

- **Trigger:** a decrement brings `remaining` to 0.
- **Sequence (choreographed):**
  1. `0ms` — the decrement tap completes as normal (§14.3).
  2. `120ms` — the `GoalChip` **detaches** from the row: it scales to 1.0×, rises 56dp above the row, and morphs into a **success medallion** (circle, accent-gradient fill). 320ms, spring `bouncy`. Haptic `success`.
  3. `280ms` — the row background washes with a 0→0.22 alpha accent-gradient left→right (420ms, `decelerate`).
  4. `320ms` — transition to `GoalSuccessScreen` begins. Screen fades in over 280ms; medallion is a **shared-element** moving from the row to screen center (keeps identity across the route change).
  5. `700ms` — on the new screen: medallion pulses once (`1.0 → 1.08 → 1.0`, spring `bouncy`); confetti particles burst outward (40 particles, respects reduce motion — if reduced, confetti is replaced by a single radial bloom).
  6. `900ms` — heading types in (`"Goal complete."`), then the task title, then stats (streak +1, XP earned). Stagger 80ms each, 200ms per item.
  7. Idle after ~2s if untouched; user can tap `Continue` to return (medallion morphs back into chip, row now shows the succeeded pill).
- Reduce motion: no confetti, no spring; cross-fade the screens; medallion slides without scale.

### 14.6 Streak milestone (7 / 30 / 100 / 365)
A slide-down banner from the top: flame icon, "You're on a 7-day streak" headline, `+100 XP` chip, `Claim Freeze` button if applicable. Banner enters with a vertical spring (240ms), settles, and auto-dismisses in 6s unless hovered/touched. Dismissal is a quick slide-up (180ms, `accelerate`).

### 14.7 Achievement earned
Banner-style, same dock as streak banner. Icon on the left with a **sheen sweep**: a linear-gradient highlight traverses the icon left→right over 900ms, once. Subtitle line describes the achievement.

### 14.8 Screen transitions
- **Forward push:** incoming screen translates from +16dp and fades in (220ms, `standard`); outgoing stays put, fades to 0.8 opacity and scales to 0.98. Material-ish, restrained.
- **Sheet open:** bottom sheet slides 100%→0% with a subtle overshoot (spring `soft`).
- **Palette open:** top sheet + scrim at 40% dark; scrim fades 180ms, palette slides 220ms.
- **Task detail** (desktop right pane): width animates from 0 to 480dp, 240ms, `decelerate`. The main list compresses symmetrically.

### 14.9 Inline feedback
- **Hover (desktop):** background color shifts to `bg-2` over 80ms.
- **Pressed:** scale 0.98 for 80ms (except large surfaces — no scale).
- **Focused (keyboard):** 2dp accent ring with `accent-glow` box-shadow; ring fades in 120ms.

### 14.10 Loading & skeletons
Skeletons use a **drifting sheen** over `bg-2` → `bg-3` gradient, 1.4s cycle, `standard` curve, reverse. Spinners are a circular arc rotating at 900ms/rev; appear only after 300ms of loading to avoid flicker.

### 14.11 Presence cursor (collaborative)
Other users' cursors are 2dp carets with a colored tag. Cursor position updates over WebSocket are smoothed with a 60ms trailing interpolation so movement feels continuous, not stepped.

---

## 15. Interaction patterns

### 15.1 Gestures (mobile)
| Gesture | Target | Action |
|---|---|---|
| Tap | TaskRow | Open task detail |
| Tap | Checkbox | Complete |
| Tap | GoalChip | Decrement by 1 |
| Long-press | TaskRow | Enter multi-select |
| Long-press | GoalChip | Open decrement sheet |
| Swipe-right | TaskRow | Complete / decrement (project-context) |
| Swipe-left | TaskRow | Schedule menu |
| Drag (after long-press) | TaskRow | Reorder |
| Swipe down from top | Anywhere | Open palette |
| Pull-to-refresh | List views | Force sync |
| Pinch | Calendar | Zoom (month → week) |

### 15.2 Haptics
Map (Android uses `HapticFeedback`, iOS uses `CHHapticEngine`):
- `selection` — checkbox toggle, chip tap
- `light` — decrement, undo, swipe commit
- `medium` — long-press begin, drag start, sheet open
- `success` — goal success medallion
- `warning` — destructive confirm
- `error` — validation failure

Every haptic is gated on user setting `haptics.intensity` (`off / subtle / full`).

### 15.3 Keyboard shortcuts (web + desktop; also work on Android with keyboard)
```
Global
  ⌘K          Command palette
  ⌘N          New task (project context aware)
  ⌘⇧N         New project
  ⌘/          Toggle sidebar
  ⌘1..4       Switch nav: Today / Inbox / Projects / Me
  ⌘,          Settings
  ⌘Z / ⌘⇧Z    Undo / Redo (last mutation)

In a task
  Enter       Complete (when focused on checkbox) / new line (in block)
  ⌘↵          Complete task
  G G         Decrement goal (vim-style, if task has a goal)
  ⌘E          Rename title
  ⌘D          Duplicate
  ⌘⌫          Archive

In block editor
  /           Slash menu
  Tab / ⇧Tab  Indent / outdent list
  Markdown shortcuts as per §13.2

In list
  J / K       Move focus down / up
  X           Toggle select
  E           Edit inline
  # / @ / !   Quick-assign label / assignee / priority
```

### 15.4 Accessibility
- All targets ≥ 44×44 on mobile.
- All color pairs meet WCAG AA contrast (body text AAA preferred).
- Screen reader labels on every interactive element; dynamic announcements for state changes (task completed, goal succeeded).
- Respect `MediaQuery.textScaler`; type scales up to 2×; layouts tested at 1.3× and 2.0×.
- High-contrast theme variant — neutrals shift to pure black/white, accent keeps hue but raises chroma.
- `reduce motion`, `reduce transparency`, `reduce color` independent toggles under Appearance.

---


## 16. Platform adaptations

The design target is Android. Other platforms should feel native without abandoning Bloggy's identity.

### 16.1 Android (primary)
- **Nav:** Bottom nav, 4 destinations + FAB.
- **Chrome:** Material 3 Expressive tokens as a base, overridden by our design tokens. Edge-to-edge layout; system bars fully transparent; predictive back gesture supported.
- **Sheets:** Material bottom sheets with drag handle. Back gesture dismisses.
- **Haptics:** `HapticFeedbackConstants` for everything; rely on Android 13+ `PerformHapticFeedback` for fidelity.
- **Widgets:** Glance-based home-screen widgets for Today, Goal decrement, Daily ring.
- **Notifications:** Channels per category (Reminders, Streaks, Sync, Collaboration).
- **Predictive back:** shared-element morphs in celebration screens respect the drag-preview.

### 16.2 iOS
- Replace bottom nav with a `UITabBar`-style tab bar (but keep 4 destinations + central FAB mapped to the `+` tab).
- Sheets use the iOS detent system (`medium`, `large`).
- Haptics via `CHHapticEngine` — richer patterns for goal success.
- Widgets: `WidgetKit` parity with Android widgets.
- SF Symbols are **not** used; we keep Phosphor for visual consistency across platforms.
- System-level share sheet integration for captured links.

### 16.3 Desktop (macOS, Windows, Linux)
- Persistent **sidebar** replaces bottom nav. Sidebar collapsible (`⌘/`).
- **Task detail** opens in a right pane, not a modal. The list compresses left.
- Keyboard-first; all gestures have keyboard equivalents.
- Window chrome: custom traffic lights on macOS; native on Win/Linux. Titlebar drag region above the sidebar.
- Menu bar (macOS): File / Edit / View / Go / Window / Help with full shortcuts.
- Dock / tray icon for quick-capture.

### 16.4 Web
- Responsive: collapses to mobile layout under 720px, sidebar layout above.
- URL-driven routing (deep links in §3.3).
- PWA install; offline-first via service worker + OPFS-backed SQLite.
- Keyboard shortcuts match desktop. Command palette is the primary power-user surface.
- No push notifications in v1.0 (Web Push deferred; in-app banners only).

### 16.5 Cross-platform deltas table

| Concern | Android | iOS | Desktop | Web |
|---|---|---|---|---|
| Nav | Bottom bar | Tab bar | Sidebar | Sidebar / bottom @ narrow |
| Task detail | Modal sheet | Modal sheet | Right pane | Right pane / modal @ narrow |
| Capture | FAB / widget / share sheet | FAB / widget / share sheet | ⌘N / menu / tray | ⌘N / PWA shortcut |
| Haptics | Full | Full | None | None |
| Storage | SQLCipher | SQLCipher | SQLCipher | Encrypted OPFS |
| Sync transport | WS | WS | WS | WS |
| Notifications | FCM channels | APNs categories | OS native | Deferred |

---

## 17. Open questions (consolidated)

Flagged inline with `⚠️ OPEN` throughout. Consolidated here for review:

1. **Upcoming as 5th nav vs. segmented in Today.** *Recommended: segmented control in Today.* Decide before routing is scaffolded.
2. **Focus mode — blocking vs. passive.** *Recommended: passive and honest.* Impacts §6.6 and §14 animation for Focus timer.
3. **Rich text: `flutter_quill` in each block vs. hand-rolled delta.** *Recommended: Quill for the inline rich text, our own block tree around it.* Confirm before starting on §4.4.
4. **CRDT binding: Rust `y-crdt` via FFI vs. pure-Dart `fleeting`.** FFI is faster and spec-correct; pure-Dart is simpler to ship. *Recommended: start pure-Dart for v0.x, migrate to y-crdt when concurrency demands it.* Switch point: when editing-conflict reports appear in telemetry.
5. **Supabase vs. self-host for auth.** Supabase Free tier is generous; self-hosting adds ops weight. *Recommended: Supabase for v1.0; revisit at scale.*
6. **Multi-workspace support in v1.0 or v1.1?** Data model supports it. UI cost is real. *Recommended: v1.1 — ship single personal workspace + shared projects in v1.0.*
7. **Time-zone of recurring goal resets for collaborators.** If two members are in different TZs, whose midnight? *Recommended: project-level TZ, set by owner, overridable per member.*
8. **Web Push for reminders in v1.0.** Adds a week of work. *Recommended: v1.1.*
9. **AI capture (natural-language task parsing).** Explicitly deferred; the token parser in §12.7 is a stepping stone.
10. **Light theme polish depth.** Dark is canonical. How much investment in light at v1.0? *Recommended: full polish but minimal ad-hoc testing; dogfood dark.*
11. **Achievement catalog final content.** 40 slugs proposed; needs user review.
12. **Sync hub hosting — Fly.io vs. Railway vs. Render.** *Recommended: Fly.io (regional edge + WS-friendly).*
13. **Block embeds (`embed_task`)** — when another task is embedded and completed, does the embed update live? *Recommended: yes, reactive, with a compact presentation.*
14. **Export formats:** Markdown is in scope. JSON round-trip? `.ics` for calendar view? *Recommended: Markdown + JSON at v1.0.*
15. **Offline op-log retention on device** — 30 days proposed. Confirm.

---

## 18. Build phases (solo dev)

Sequence to ship MVP at ~10 weeks and feature-complete v1.0 at ~26 weeks (solo, part-time-aggressive).

### Phase 0 — Scaffold (Week 1)
- Repo, CI, signing, base Flutter app with go_router shell and 4 nav destinations.
- Theme tokens, dark-mode app scaffold.
- Drift + one table (tasks), Riverpod plumbing.
- Deliverable: cold-start to "Today" screen with placeholder data, on Android.

### Phase 1 — Local task manager (Weeks 2–5)
- Full Task CRUD, projects, sections, inbox.
- Quick Capture with token parser.
- List view + filters + reordering (LexoRank).
- Task detail with metadata.
- Minimal block body: paragraph, h1-3, bulleted list, todo, divider.
- Recurring tasks (RRule subset).
- Command palette with local-only actions.
- **Milestone:** usable on the dev's own phone, fully offline.

### Phase 2 — Goal Counter + gamification scaffold (Weeks 6–8)
- GoalCounter data model + decrement flow.
- Swipe gestures, Goal Chip, decrement sheet.
- Success screen + basic confetti.
- Daily ring, XP, one streak kind, 5 achievements.
- Focus mode (passive timer).
- **Milestone:** feature-complete for the solo user's own habits.

### Phase 3 — Sync foundation (Weeks 9–12)
- Op log on-device, replay, idempotence.
- Sync hub (Rust WS) MVP.
- LWW for scalars, additive for sets, recomputed `remaining`.
- Auth via Supabase.
- **Milestone:** same account syncs across two Android devices.

### Phase 4 — Collaboration (Weeks 13–16)
- Project sharing, roles, invites.
- Presence + realtime cursors (text-level CRDT arrives here via pure-Dart CRDT).
- Comments + activity log (already drafted in phase 1, now syncs).
- **Milestone:** two users co-edit a project in realtime.

### Phase 5 — iOS parity (Weeks 17–19)
- iOS-specific shims (haptics, detents, widgets).
- Test suite on iOS simulators + physical device.
- **Milestone:** TestFlight build.

### Phase 6 — Board / Calendar / Blocks deepening (Weeks 20–22)
- Board view, Calendar view.
- Additional block types: quote, callout, code, image, link preview, embed_task.
- Slash menu, markdown shortcuts.

### Phase 7 — Desktop + Web (Weeks 23–25)
- Desktop builds, sidebar layout, right-pane detail.
- Web PWA with OPFS.
- Keyboard shortcut full coverage.

### Phase 8 — Polish & launch (Week 26)
- Animation passes against the §14 spec.
- Accessibility audit.
- Onboarding flow.
- Landing page, store listings.
- **Milestone:** v1.0 public.

### Post-1.0 backlog
- Natural-language capture (AI).
- Email-to-task.
- Google / Outlook calendar two-way sync.
- Rich Notion-parity blocks (tables, toggles, synced blocks).
- Multi-workspace UI.
- Team billing.
- Public pages / sharing.

---

## Appendix A — Agent briefing index

When handing this to a coding agent, start with **§1, §11, §12, §13** for grounding. Pair with the mockup HTML in `mockups.html` for visual reference. Every section is self-contained enough to hand off as an atomic task.

Recommended prompt skeleton for the agent:
> "You are implementing Bloggy per the briefing. Current task: build the `TaskRow` component per §13.2 with states per §13. Use tokens from §11. Animations per §14.1. Write it as a `ConsumerWidget` with Riverpod, in `lib/ui/primitives/task_row.dart`. Match the Android mockup on page 3 of `mockups.html`."

## Appendix B — Glossary
- **LexoRank** — fractional-indexing string scheme for O(1) reorder inserts.
- **Op log** — append-only list of typed mutations, the sync substrate.
- **Accent hue** — a single 0–360 number per project that derives all its contextual color.
- **Medallion** — the visual artifact that represents a succeeded goal (filled accent-gradient circle).
- **Decrement** — one step of progress on a Goal Counter; idempotent and undoable.
- **Daily ring** — the SVG ring in the Today header showing daily-target progress.
- **Freeze** — a grace token that absorbs one missed day of a streak.


