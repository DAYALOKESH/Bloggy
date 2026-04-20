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
