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
