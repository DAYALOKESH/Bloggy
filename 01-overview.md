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
