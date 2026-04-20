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
