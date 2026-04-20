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
