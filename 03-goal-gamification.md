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
