# Number Chef: Monster Café — Build Spec

Status: the single, current statement of the design, with every live decision through D95 folded in (D92) and later ones applied as they were made. `(Dn)` cites the decision that set a rule; `docs/DECISIONS.md` indexes them and `docs/archive/DECISIONS_LOG.md` holds the full reasoning. Companion files: `CLAUDE.md` (conventions), `docs/OPEN_ITEMS.md` (what the owner must supply or decide), `docs/PLAN.md` (build plan and hour estimates), `docs/PLAYTEST.md`.

Normative words: **MUST** = acceptance criteria test it; **SHOULD** = default, may deviate with a decision entry.

---

## 0. Summary

A static, offline-capable web app (PWA) in which a young child runs a monster café. A monster arrives and places an order written as a number sentence with a blank (`8 + 5 = ?`). The child builds the answer on a serving tray (ten-frames for numbers up to 20, ten-packs and singles above that), presses the serve bell, and the monster eats it with a big reaction. A *service* is 6 monsters (parent-adjustable 4/6/8), about 5–10 minutes (measured at the M2 playtest), ending at a closing sign. The child (or a parent) picks the skill to practice from the menu board; later services repeat that skill until a different one is picked (D22).

Audience: one young child (first-year primary school level), who reads easy chapter books, has little writing practice and is good at dragging (D38). The parent is technical and plays the role of tester and configurator.

Targets: iPad Safari (primary), iPhone Safari, Android Chrome; the child may use all three. The family's devices are an iPad 7th gen, an iPhone 17 and a Pixel 10 Pro (D111). Baseline iOS/iPadOS 18+ (the newest the iPad 7th gen runs) and a recent Chrome on Android (D111, amends D37); `navigator.audioSession` (iOS 17+) is therefore on every target iOS device but stays feature-detected. Landscape layout (portrait shows the rotated stage, D8). Progress is stored per device and merged by exported file (§11). Works offline after first load. No backend, accounts, analytics, ads, external links, or purchases. All data local.

Build budget (D20, D36, D44): **Tier 1 (M0, M1, M2, M2b, M3a, M3b) is a playable game in ≈ 10 agentic hours**, a guide rather than a cap; **Tier 2 (M4–M18)** is bonus work in any order with no upper limit. `PLAN.md` holds the authoritative per-milestone estimates; the figures in §14 are indicative.

### Non-goals (v1)
Monster designer, rush-hour mode, regrouping (carry/borrow), multiplication, multi-child profile UI (profiles are M11, D9), music, localization, handwriting/tracing, word-problem story tickets (D21), automatic stage changes (the stage is a parent setting, D22, D23).

---

## 1. Pedagogy (the reasoning the rest depends on)

### 1.1 Principles
1. **Concrete → representational → abstract, faded per skill.** Every skill has four *support stages* (§3.2, D3). The parent sets the stage per skill (default S3, D23); the child never picks a stage.
2. **Strategy, not just recall.** The tray makes strategies visible: counting on, doubles, make-a-ten, bridging through ten, count back, tens-and-ones. Demonstrations (§5.5) model them.
3. **Errors teach, nothing punishes.** No buzzers, no lost coins, no failure screens. A first miss gets the monster's plate count and another go; a second miss offers Pip's help (a worked demonstration, then a follow-me); a third plays it unasked; then the fact is requeued with *more* support (D89). The monster counts the plate that was actually served before anything else (§5.5, D30).
4. **First-try correctness is the only diagnostic signal.** Hints and demos are free but mark the attempt, so mastery stays honest. Only first-try results at S1 and S0 raise a fact box, because at S3/S2 the prefilled tray makes success mostly a matter of counting out the second group (§4.2, D29).
5. **Short and varied.** 6 orders per service; requeue of misses; light per-fact weighting so missed facts come back sooner. No due dates or spacing schedule: the Leitner-style boxes only affect which fact is drawn inside the chosen skill, never how hard the skill is (D22, D29).
6. **One consistent model.** Ten-frame layout never changes: 2 rows × 5, filled left→right, top→bottom, first-five/second-five tinted. Same food type within one order.
7. **Reward effort, not speed or accuracy.** Coins are flat per monster served (§9, D6). The one deliberate exception is visual: the monster's reaction is a little bigger after a first-try serve (§5.6, D45).
8. **The ladder matches the child's school year, with room to spare.** The child is in the first half of a first-year primary maths book: within-10 and within-20 add/subtract (A2–A8) is this year's curriculum; tens and ones (B1–B2) is likely second-half work (D16). Expect A1–A5 to carry most early play (the book is on number sentences with sums under ten, i.e. A1–A3), so quality and variety matter most there. A0 is an optional tray-practice tile (M5). B3 and beyond are headroom.
9. **Build on what the child already owns.** The child knows +0, +1 and doubles (1+1 … 9+9) from flash cards. Those are anchor facts: they come up less often than new facts (box 3 start, §4.2), and near-doubles (6+7 = 6+6+1) and 9+x become the first strategies taught for new facts (D17).

### 1.2 The ladder (D1)

Two tracks, no locks. All playable tiles are tappable and look the same; no tile is highlighted (D83). The child or a parent picks one for the service (D22).

**Little Menu (up to 20)**

| ID | Menu name | Example | Notes |
|---|---|---|---|
| A0 | Count It Out | "Bring 7 cookies" | Tray practice. 1–10, then 11–20 using two frames. No equation. |
| A1 | Little Bites | 3 + 2, 5 − 2 | Within 5. Add/sub mixed ~55/45 by default; the parent can set addition only or subtraction only (D24). The child knows most A1 addition, so subtraction only is the likely setting. |
| A2 | Big Bites | 4 + 5, 9 − 3 | Within 10 (sums 6–10). Near-doubles (3+4 = 3+3+1) built on known doubles. |
| A3 | Perfect Ten | 7 + ? = 10, 10 − 4 | All pairs to 10. Ten-frame centered. |
| A4 | Missing Munchies | 3 + ? = 8, 7 − ? = 5 | Missing addend (either order) and missing subtrahend, within 10. |
| A5 | Ten and More | 10 + 4, 14 = 10 + ? | Teen numbers as ten + ones, and 1n − 10, 1n − n. |
| A6 | Teen Twists | 12 + 5, 17 − 4 | Teens ± ones **without** crossing ten (bridges A5 → A7). |
| A7 | Jump the Ten | 8 + 5, 9 + 6 | Bridging ten by addition. Known doubles (6+6 … 9+9) are the anchors; leads with near-doubles (7+8), then 9+x, then 8+x. |
| A8 | Back Over Ten | 15 − 7, 13 − 6 | Subtracting through ten. |

**Big Menu (tens and ones, up to 100)**

| ID | Menu name | Example | Notes |
|---|---|---|---|
| B1 | Ten Boxes | 30 + 20, 50 − 30, 34 + 10 | Tens only, plus ten more / ten less. Needs only counting by tens; independent of A7/A8. |
| B2 | Tens and Ones | 23 + 4, 27 − 5, 20 + 7 | No regrouping either direction. |
| B3 | Double Boxes (P2) | 23 + 14, 48 − 23 | Two-digit ± two-digit, no regrouping. |
| B4 | More or Less (P3, backlog) | 34 vs 29 | Compare. Not a tray task; needs a response mechanic that is not a guessable two-way choice (§1.4) before it can be scheduled (D47). Not in v1. |
| — | Mystery Orders (P3, backlog) | ? − 3 = 5 | Start-unknown subtraction. Not in v1. The addition form `? + a = c` is a commuted missing addend and is in A3/A4 (D34). |

Priority: **P1** = A0–A8, B1, B2. **P2** = B3 (M9). **P3** = backlog (B4, Mystery Orders). Tier 1 ships A1–A3; A0 and A4–A8 are M5, B1–B2 are M8.

### 1.3 Is the ten-frame approach sound?
Yes, with these constraints (all encoded below):
- Ten-frames up to 20. Above 20 use **ten-packs** (a box drawn as a 2×5 mini-frame = 10) and singles; never 23 loose items.
- Frames alone do not teach strategy. The teaching lives in (a) the fixed fill order that makes "complete the ten first" happen naturally for bridging, (b) the demos, and (c) stage fading.
- Auto-serve is forbidden (the child would add until it dings). Serving is an explicit bell press (D4).
- The tray accepts drops anywhere and places into the next empty cell. No free placement (D5).
- The first-five / second-five tint is non-negotiable: it supports subitizing 5-anchored quantities.

### 1.4 The response mechanic (D2)
"Tap the food with the right number on it" is guessable multiple choice and trains numeral matching, not quantity. Instead:
- **Primary response = build the answer** on the tray (S3–S1).
- **Abstract response = numeral entry** on a number pad (S0).
- Numbers appear only as counting cues: at S3 each tap speaks the running count (adding) or the remaining count (removing), §3.3 (D91).

---

## 2. Technical stack and architecture

| Concern | Decision |
|---|---|
| Language/build | TypeScript (strict), Vite, ES2020 target; baseline iOS/iPadOS 18+ / recent Chrome on Android (D111; `100dvh` and `crypto.randomUUID` need iOS 15.4+, D37). |
| UI | React 18, function components. The service is a plain controller class read through `useSyncExternalStore` (D73); elsewhere a small reducer + context; no state library. |
| Styling | Plain CSS (or CSS modules) with custom properties. No CSS-in-JS. |
| Animation | CSS transforms/opacity and Web Animations API. No animation library. Animate only transform/opacity. |
| Drag | Custom Pointer Events (no dnd library). |
| Storage | IndexedDB via `idb`; in-memory fallback. |
| Validation | `zod` for import/export and settings. |
| PWA | `vite-plugin-pwa` (Workbox), precache everything, `registerType: 'prompt'` (D12): a waiting service worker is activated (with reload) only while the Splash shows on cold launch or after 30 s without input on Home — **never on any other screen, never mid-service** (D54). |
| Font | `@fontsource/andika` (self-hosted, OFL). |
| Voice clips | Build time only (M13, D140): `ffmpeg-static` (dev dependency) cuts and encodes the owner's recordings; the app plays AAC `.m4a` clips through WebAudio (§8.4). |
| Tests | Vitest (unit/property), Playwright (e2e; Chromium + WebKit projects). |
| Lint | ESLint + Prettier; custom `lint:content`. |
| Network | No runtime requests except same-origin static assets. CSP meta: `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self'` (inline styles are needed for React style props); e2e asserts zero external requests. The CSP meta is emitted in **production builds only**, and `build.assetsInlineLimit: 0` keeps small assets from becoming `data:` URIs the default `font-src` would block (D37). |

### 2.1 Directory layout
```
/ CLAUDE.md
/ docs/ SPEC.md DECISIONS.md(index) OPEN_ITEMS.md PLAN.md PLAYTEST.md CONTENT_REVIEW.md(generated) screens/ archive/
/ src/
    engine/      PURE TS. No DOM, no React. rng, problems, generators, attempt flow, scheduler, mastery, tray model, demos, economy
    game/        tray UI, ten-frame, packs, drag/input, service controller, numpad
    art/         monsters (SVG), foods, shop items, Pip
    audio/       sfx (WebAudio synth), speech (TTS), unlock, voice (recorded clips, M13)
    storage/     idb, schema (zod), migrations, export/import, snapshots
    parent/      gate, progress, settings
    app/         screens (Splash, Home, Menu, Service, Results, Shop), layout/scale, metrics.ts
/ tests/unit  /tests/e2e
/ scripts/ lint-content.ts content-table.ts make-icons.ts audio-todo.ts audio-build.ts (M13)
/ public/ manifest, icons, audio/ (manifest.json + clips, M13)
```
ESLint MUST forbid `src/engine/**` importing `react`, `react-dom`, or touching `window`/`document`/`indexedDB`.

### 2.2 Stage and scaling
- **Landscape layout; portrait rotates the stage (D8).** If the viewport is taller than wide, the whole stage is CSS-rotated 90° clockwise to fill the screen, so the child just turns the device counter-clockwise to hold it upright. When the device actually rotates, the transform is dropped with no state change. Works under iOS rotation lock and on iOS, where no API can force orientation. Installed Android PWAs are locked to landscape by the manifest.
  - Portrait ⇔ `visualViewport.height > visualViewport.width`; container sized `H × W`, `transform-origin: top left; transform: translateX(W) rotate(90deg)`; safe-area insets remapped (stage top = screen right, stage left = screen top, stage bottom = screen left, stage right = screen bottom).
  - **All pointer math goes through one pure `toStageCoords(clientX, clientY, stageTransform)`** that inverts the current transform; no other code reads raw `clientX/Y`. Unit-tested for both orientations.
  - For the first 6 s in rotated mode a silent animated cue (curved arrow) at the stage's right edge shows which way to turn; it ignores taps (D61).
  - The parent gate and parent area are full-screen and not rotated (they contain text entry). `?rotate=off` disables rotation for desktop debugging.
  - **Debug screen:** a `?debug` query flag, read once at boot and available in production builds, opens a hidden debug screen (version, build date, storage state, a per-skill stage/operations picker until M3a, D44, and a **Sound test**: AudioContext state and clock, contexts built/rebuilt, tones played/skipped, buttons Tone / Bell / "Speak, then bell" / "Bell, then speak" / "Rebuild sound", and a per-device `navigator.audioSession.type` picker, default `playback`, D87; and a button that opens the speed test, §2.4, D112). No child-facing link reaches it (D37). Before M3a the same content also opens, for grown-ups only, from the Home gear: a tap opens the "For grown-ups" popup and a 2 s hold on its circle opens the tools (§5.2, D94, D95), full-screen, not rotated and scrollable, with a big "Back to the café" button; the back gesture also returns to Home. From D133 the grown-ups' screen leaves out the Sound test and the speed-test link; `?debug` (and `?speedtest`) still reach them.
- Logical **safe box 1280×720**; all interactive content lives inside it. Scale = `min(vw/1280, vh/720)`, centered; background art bleeds beyond it to fill 4:3 (iPad) and ~2.2:1 (phones). All logical sizes and rects live in `src/app/metrics.ts`.
- Use `100dvh`, `viewport-fit=cover`, and `env(safe-area-inset-*)`.
- Minimum tap sizes at **844×390** (iPhone landscape standalone): tray cells ≥ 44 CSS px, buttons ≥ 56 CSS px. Logical sizes: tray cell 88, gap 8, buttons ≥ 112 (88 × 0.54 ≈ 47.5 CSS px).
- Safari-in-browser iPhone landscape has less height (~340); documented as "install to Home Screen for phones".

### 2.3 Touch hardening (MUST)
- `<meta viewport ... user-scalable=no, maximum-scale=1, viewport-fit=cover>`; `touch-action: none` on the play surface and `manipulation` elsewhere; prevent `gesturestart/gesturechange/gestureend` (iOS ignores `user-scalable`).
- Root: `position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none`; `user-select: none`; `-webkit-touch-callout: none`; `-webkit-tap-highlight-color: transparent`; `contextmenu` `preventDefault` (outside parent text fields).
- Non-passive `touchmove` listener on the root that `preventDefault`s (except inside parent-area scroll containers and inputs).
- One active pointer at a time (`setPointerCapture`); extra `pointerdown`s are ignored while a drag or an animation lock is active. Placing and removing update the tray model at once; item flights are visual only and never a lock; locks apply only to eating, demos and PlateCount (D42). Tap-to-skip is exempt from the eat lock (D56). `pointercancel` returns the item. Native form controls in the parent area (`select`, `input`) are left out of the single-pointer rule, and a `change` or a `touchend` with no fingers left releases the held pointer, because a native picker swallows the finger's lift (D102). Touches with `width` or `height` > 80 px are ignored (palm; best-effort — iOS reports no contact geometry, so the single-pointer rule is the real defense).
- Tap vs drag: movement threshold 10 CSS px.
- Buttons act on `pointerup` with `pointerdown` inside the same element (no ghost clicks); the bell has a 400 ms re-press guard.
- `prefers-reduced-motion` honored, plus a parent toggle (§12): flights become 150 ms fades; no wobble, shake, or confetti.
- `visibilitychange`: pause TTS and the service clock; on return resume the same state. After a reload the app **offers** "Continue dinner service?" from the `resume` snapshot (§5.8, §11.6); it never resumes silently (D33).
- **Back guard (D19, D46):** on every child-facing screen (Home, Menu, Service, Results, Shop) a history entry is pushed and `popstate` shows the "Take a break?" dialog (§5.4) instead of leaving (Android back gesture, iOS edge-swipe). Chrome skips entries pushed without user activation, so the entry is pushed from inside a tap (the Splash tap) and again after each in-app navigation (D37). Never trap the user inside the parent area.
- `text-size-adjust: 100%`; `overscroll-behavior: none` also disables pull-to-refresh.

### 2.4 Performance
Target: iPad 7th gen, the slowest family device (D111; same A10 chip as the 6th gen, so the budgets are unchanged). **SVG element budget (D113), measured on the iPad 7th gen with the speed test:** at most **4,800 SVG elements on screen** (every `<svg>` and everything inside one, `countSvgElements`) and at most **650 of them moving** (inside a subtree with a running animation or transition, `countMovingSvgElements`). Still art cost almost nothing (smooth past 8,000, no limit found); moving art was smooth to about 1,100. Each budget is 60% of the last smooth count; `SVG_BUDGET` in `src/app/svgCount.ts` holds both, and `budget.spec.ts` checks the peak of every screen through a full real-time service. Shop decorations and other art that does not move should stay still (no idle animation) so they count only against the total. On 2026-11-12 the peaks were Results 192 total and Service 56 moving. Confetti ≤ 30 particles; no CSS `filter`/`backdrop-filter`/large shadows on animated nodes. A 4× CPU-throttled e2e run measures frame deltas during the eat animation and **reports** them; it is not a gate. Smoothness is judged on the real iPad (D37).
- **Speed test (`?speedtest`, D112):** a grown-ups-only screen, opened by URL or from the playtest tools, that measures the real device. Over the café scene and a monster chewing on a loop with food flying to it, it adds copies of the real monster art in steps (250 → 8,000 extra elements): first a ramp of still copies (like shop decorations), then a ramp of moving ones (the idle bob and blink). Each step warms up for 1 s and records frame times for 4 s. A step is smooth when at most 2% of frames miss 30 fps (over 34 ms) and the median frame is 20 ms or less (50 fps or better, so it holds at 60 and 120 Hz); a rough step is retried once, then ends its ramp. The suggested budget is 60% of the last smooth count, rounded down to 50. Results show on screen as a table and as text with a Share button (share sheet, else clipboard); nothing is sent by the app. It warns when Reduce Motion is on or frames look capped at 30 fps (Low Power Mode), keeps the screen awake where supported, and stops if the app is backgrounded or Stop is tapped. `?speedtest=quick` runs three short steps for e2e.

---

## 3. Core model

### 3.1 Types (authoritative shape; names may be refined, semantics may not)
```ts
type SkillId = 'A0'|'A1'|'A2'|'A3'|'A4'|'A5'|'A6'|'A7'|'A8'|'B1'|'B2'|'B3'|'B4';
type Stage = 3 | 2 | 1 | 0;                 // support stage, §3.2

interface Problem {
  factKey: string;          // canonical, stable, persisted (scheme below)
  skill: SkillId;
  form: string;             // generator-specific, e.g. 'add','sub','missingAddend','teenCompose'
  operands: (number | null)[];   // as displayed, left to right; `null` is the blank
  display: (number|'?'|'+'|'−'|'=')[];  // tokens rendered on the ticket
  answer: number;           // the value of the unknown
  spoken: string;           // unwrapped sentence, number words only, e.g. "Eight plus five equals what?"; result forms are wrapped with the food at speak time (§4)
  strategy: StrategyTag;    // 'countOn'|'countBack'|'doubles'|'nearDouble'|'makeTen'|'bridge'|'backThroughTen'|'tens'|'tensOnes'|'compare'|'count'
  difficulty: 1|2|3|4|5;
}

interface TrayTask {         // derived from Problem + Stage, pure function
  layout: 'frames1'|'frames2'|'tensOnes';
  prefill: { frameCells?: number; tens?: number; ones?: number; locked: boolean };
  mode: 'add' | 'remove';    // direction the child acts in
  takenAwayRow: boolean;     // missing-subtrahend forms (A3 `10−?=a`, A4): removed items stay visible, §3.3
  expected: { cells?: number; tens?: number; ones?: number; typed?: number };
  entry?: 'numpad1'|'numpad2';   // S0 only
}
```
- **`factKey` scheme (D50):** `skill:form:operands`. Addition result keys sort the operands (`A2:+:3,5`), so commuted partners share a key; `a+?=c` and `?+a=c` share `A4:?add:a,c`; `10−a=?` is `A3:-:10,a` and `10−?=a` is `A3:?sub:10,a`. Changing the scheme needs a migration.
- **S0 (D69):** `toTrayTask` returns the S3 tray fields (the cloche model, §5.4) plus `entry: 'numpad1'` and `expected.typed = answer`; `check` compares the typed number when `entry` is set, otherwise the tray.
- `toTrayTask(problem, stage)` and `check(trayTask, trayState)` are pure and unit-tested for every pool item at every stage.

### 3.2 Support stages (per skill)

The stage is a per-skill parent setting (default S3, D3, D23), stored as a `skillConfig` event and applied from the next service.

Parents see the stages by name, with a one-line description each, in Parent → Skills (D126, D128, D129, D132): S3 *Most help* (the tray starts partially filled; Pip counts each tap aloud), S2 *Some help* (the tray starts partially filled; no spoken counts, a tone per tap), S1 *Little help* (the tray begins empty), S0 *Least help* (the player types the answer on a number pad; the tray appears only when the player asks for a hint or enters a wrong answer three times for the same order). The S-codes are internal.

| Stage | Name | What the child sees/does | Tray starts | Sound per tap |
|---|---|---|---|---|
| S3 | Guided | Frames/packs visible; groups color-coded to the ticket; running counts; Pip's hat pulses after 10 s idle | Operand prefilled & locked (add) or full minuend (sub) | Spoken running count, no tone (D91) |
| S2 | Build | Same as S3 without counts or pulsing | Same | Tone |
| S1 | Build the answer | Empty frame(s) (outline only) holding only the **unknown**; no prefill | Empty | Tone |
| S0 | Numeral | No tray; number pad; **Peek** lifts a cloche to reveal the S3 model (§5.4) | n/a | Tone on digits |

"The unknown" at S1: the result for `a + b = ?`; the missing amount for `3 + ? = 8`; the amount removed for `7 − ? = 5`; for subtraction result forms, what is left on the plate.

A0 (Count It Out) has no equation or prefill: S3 = empty tray with spoken running counts; S2 = no counts; S1 = same as S2 but the bin is the only cue (tray outline only, ticket text hidden after 3 s, tap ticket to hear again); S0 = a pile of food is shown and the child types how many.

Worked mapping — add result `5 + 3`: S3/S2 prefill 5 (blue, locked), the child adds 3 (orange) → 8; S1 builds 8 from empty; S0 types 8. Sub result `8 − 3`: S3/S2 prefill 8, the child taps 3 items away (each removes the last filled cell, so the 5 left stay a full row) → 5; S1 builds 5; S0 types 5. Missing addend `7 + ? = 10`: prefill 7, fill to 10; S1 builds 3; S0 types 3. Missing subtrahend `7 − ? = 5`: prefill 7, remove until 5 remain, and the 2 removed items stay in the taken-away row; S1 builds 2; S0 types 2.

**Missing-number forms: the orange group is the answer (D104).** On the S3/S2 tray (and the S0 cloche model) the unknown's cells are marked: the empty spots up to the total get a dashed orange outline (`7 + ? = 10`: cells 8–10), and for `m − ? = c` the items to take away carry the orange ring (`10 − ? = 6`: items 7–10). S3 counts that group from one ("one, two, three"; taken away: "one, two, three, four"), PlateCount names it (§5.5), the demos count it (§5.5) and the monster eats only it and says its number (§5.6). The total stays on the ticket in green. *Revisit after playtest: if this still confuses at S3/S2, serve these forms only at S1/S0.*

### 3.3 Tray rules (precise)
- **Frames** (A-track): ten-frame = 2 rows × 5 cells; cell 88 logical px, gap 8, padding 12 (496 × 208). Two frames sit side by side with tighter spacing so they fit the counter row beside the basket: same 88 px cells, gap 4, padding 8 (472 × 196 each), 12 px between frames (D116). In each frame the top row (cells 1–5) is tinted A and the bottom row (cells 6–10) tinted B (the "five wall"). Group colour (blue/orange/green, §5.4) is a 5 px ring on the cell, so the tint stays visible under the emoji (D62).
- **Canonical order (D5, D30):** reading order; frame 1 first, then frame 2. A new item always takes the **first empty cell**. Removal always takes the **last filled cell**, whichever item was tapped or dragged (the touched item is the one that visibly flies away), so the filled cells always run from cell 1 with no holes. **Exception (A5, D47):** in `1n = ? + n` and `1n − 10 = ?` the ten is added or removed as one whole frame in a single step.
- **Place:** tap the bin or drag from it; dropping anywhere on the tray works; dropping elsewhere returns the item.
- **A tap on an item means the same thing everywhere (D82):** tapping a placed unlocked item sends one back to the bin (the last filled unlocked cell), in add and remove mode alike; dragging an item off the tray or to the bin does the same. Tapping a locked blue prefill item shakes it and removes nothing. There is no "take one back" button.
- **Put back (remove mode, D42):** tapping the bin (or, for missing-subtrahend forms, the taken-away row) puts the last removed item back into the first empty cell, so an over-removal can be fixed.
- **Taken-away row** (`takenAwayRow`, missing-subtrahend forms only, D30): removed items stay in a 2 × 5 grid of 56 px dashed slots in the basket's place, tapped as one target (D62, D117), so the unknown (the amount removed) stays on screen. CountTogether and the demos point at it; at S3 its items show their count from one, and the monster eats from it (D104). Result forms (`8 − 3 = ?`) have no such row; their removed items fly to the bin.
- **Unlimited copies:** the bin never empties. Only the ordered food type appears (no distractors).
- **Capacity:** `frames1` holds 10, `frames2` 20 (A-track max). Over-capacity attempts wobble the bin and say nothing; no second frame appears on its own. Tier 1 renders only `frames1`; the model, `toTrayTask` and `check` support `frames2` from M1 (D57).
- **Tens-and-ones layout (B-track, M8):** left = **tens shelf** (up to 10 ten-packs, two rows of 5 slots), right = **ones frame** (single ten-frame; the 10th single triggers auto-bundle: ten singles pop into a pack and fly to the shelf). Two bins: *Box of 10* and *Single*. Capacity: 10 packs + 9 ones. Removing a pack takes the last pack on the shelf, which flies to the *Box of 10* bin. Settled by a static layout mock at the start of M8 (D47).
- **Ten-pack art:** rounded SVG box containing a 2×5 grid of ten small food glyphs (HTML-positioned, same renderer as frame cells), so a pack visibly equals one full frame.
- **Serve:** the bell (≥ 112 logical px). Disabled while animations run or when the tray equals its start state (a disabled tap wobbles the bell; this is also why no answer is ever 0, §4). **Never auto-serves** (D4).
- **Counting voice (S3, D75, D91):** adding says the running total from the prefilled count ("six", "seven", …, counting on); removing says the remaining count (counting back); on missing-number forms the tap says the size of the orange group instead, from one, so the last number said is the answer (sending the last added item back gets its tone, D104); B-track packs say the running tens ("ten", "twenty"…), then singles continue ("twenty-one"…). A new count cuts off the count still playing, but never another line; while another line plays, the count is skipped. At S3 a tap gets the count and no tone; at S2, S1 and on the S0 digit pad a tap gets its tone (§8.3). The sound follows the service's stage, also during FollowMe.

### 3.4 Problem state machine (`engine/attempt.ts`, pure + tested; D29, D89)
```
MonsterArrive → OrderShown(speak ticket) → Building(attempt=1)
Building --Serve--> Evaluate
Evaluate: correct → Eat → Reaction → Coins → MonsterLeave → next
Evaluate: 1st wrong → PlateCount → Building(attempt=2, tray as served); Pip's hat pulses until the next serve or Help
Evaluate: 2nd wrong → PlateCount → OfferHelp("Want Pip to help? Or try again?")
OfferHelp: yes (Pip button or Pip's hat) → Worked → FollowMe → Assisted → requeue → MonsterLeave → next
OfferHelp: no (try again) → order repeated → Building
Evaluate: 3rd or later wrong → PlateCount → Worked → FollowMe → Assisted → requeue
Help before any serve (attempt=1) → CountTogether → Building(attempt=2)
Evaluate: wrong after Help-before-serving → PlateCount → Worked → FollowMe → Assisted
Help at attempt=2 (after a miss, or again after CountTogether) → Worked → FollowMe → Assisted
```
- Help at attempt 1 *advances* to attempt 2, so CountTogether never plays twice and Help followed by a wrong serve goes straight to Worked (D29). The first miss also advances to attempt 2, so Help after a miss plays Worked (D89).
- OfferHelp locks the tray and bell until the child picks one of two picture buttons; the tray hides behind them. Nothing is chosen for the child, and the offer never repeats within one problem: a miss after "no" plays the demo (D89).
- **Peek (S0, D41, D67):** marks Help for the outcome but plays no CountTogether and does not advance the attempt; a wrong serve after Peek is an ordinary first miss.
- "First-try correct" = first serve correct **and** no Help or Peek before it.
- Outcomes (identical spelling in the engine and the persisted `attempt` event, §11.2; D29):
  - `first`: correct on the first serve, no Help.
  - `afterHint`: Help or Peek before the first serve, then correct.
  - `fixed`: one or more wrong serves, then correct without the demo.
  - `assisted`: Worked + FollowMe ran.
- Box effects of each outcome are in §4.2.
- Wrong faces are never angry: the monster tilts its head, soft two-note descending "hm?" tone.

---

## 4. Generators and the problem pool

All generators are pure functions of `(rng, params)`; `pool(skill)` enumerates every fact; `make(fact, rng, stage)` realizes it (random operand order where commutative, random food).

Pool counts below were computed by script. They count **ordered presentations** (3+5 and 5+3 are two); mastery uses canonical `factKey`s, so there are fewer canonical facts. `lint:content` compares against these ordered counts.

**No zero answers (D11).** The bell is disabled while the tray equals its start state, so a zero result at S1 would deadlock. No pool contains an answer of 0 (`n+0` and `n−n` are excluded). Zero is deferred to a later "Nothing left!" lesson (backlog).

**Frame count rule:** `layout = frames2` iff `max(prefill, expected tray value) > 10`, else `frames1` (centered).

| Skill | Forms | Constraints | Pool |
|---|---|---|---|
| A0 | `count`: bring n | n 1–10 (frames1), 11–20 (frames2) | 20 |
| A1 | `a+b=?`, `m−b=?` | a,b ≥ 1, a+b ≤ 5; m 2–5, b 1–(m−1) | 10 add + 10 sub = **20** |
| A2 | `a+b=?`, `m−b=?` | sums 6–10; m 6–10, b 1–(m−1) | 35 + 35 = **70** |
| A3 | `a+?=10`, `?+a=10`, `10−a=?`, `10−?=a` | a 1–9 | 9×4 = **36** |
| A4 | `a+?=c`, `?+a=c`, `m−?=c` | c ≤ 10, a<c; m 2–10, 1 ≤ c < m; `?+a=c` included (D34) | **135** |
| A5 | `10+n=?`, `n+10=?`, `1n=10+?`, `1n=?+n`, `1n−10=?`, `1n−n=?` | n 1–9 | 9×6 = **54** |
| A6 | `1n+k=?`, `k+1n=?`, `1n−k=?` | n+k ≤ 9 (no crossing); k<n for sub (result > 10) | 72 + 36 = **108** |
| A7 | `a+b=?` | a,b 2–9, a+b 11–18 | **36** (20 unordered) |
| A8 | `m−b=?` | m 11–18, b 2–9, b > m−10 (must cross ten) | **36** |
| B1 | `T1+T2=?`, `T1−T2=?`, `n+10=?`, `n−10=?` | T multiples of 10; sums ≤ 100; n 11–89 not a multiple of 10 | 90 + 144 = **234** |
| B2 | `tO+k=?`, `tO−k=?`, `T+O=?` | add: t 1–8, ones 1–8, k 1–(9−ones). sub: t 1–9, ones 2–9, k 1–(ones−1). compose: T 10–80, O 1–9. **No regrouping** | add 288, sub 324, compose 72 → **684** |
| B3 (P2) | `tO+tO=?`, `tO−tO=?` | tens and ones each non-regrouping | generated |
| B4 (P3, backlog) | compare two quantities/numbers | ≤ 20 with plates, then ≤ 100 with numerals | generated |

A3's canonical add/sub share is 9 : 18 (its `?sub` and `-` keys are separate), so with `ops = both` its balance target is about one third addition (D50).

**Difficulty (1–5) is the new-fact introduction order** (§4.1 step 4, D29, D43). When `ops` is both, new addition and subtraction facts alternate. Orderings for A4–A6 are written in M5 and for B1–B2 in M8.
- A1/A2 (D72): addition near-doubles (`|a − b| = 1`, 1+2 included) are difficulty 1, then by larger addend (A1: larger − 1, A2: larger − 4); subtraction by minuend (A1: m − 1, A2: m − 5). There is no known-facts preset, so +1 and doubles are introduced like any other fact (§4.2, D127).
- A3: 5+5 and 9+1 (either part) easiest; then by distance from 5 (D98).
- A7: near-doubles (5+6, 6+7, 7+8, 8+9) first (doubles are known), then 9+x, then 8+x, then by `10 − max(a,b)`; A8: by `b − (m−10)`, small first (D17).

Strategy tags are attached per fact and pick the demo (§5.5). A1/A2 (D72): addition `a = b` → `doubles`; `|a − b| = 1` → `nearDouble`; otherwise `countOn`; subtraction → `countBack`. Other skills: e.g. 8+5 → `bridge`; A3 addition forms → `makeTen`, A3 subtraction forms → `countBack` (D98).

Spoken forms (all via `numberToWords`, never raw digits):
- **Result forms** (`a + b = ?`, `m − b = ?`) are wrapped in the café frame with the order's food and "please": "Three plus two cookies, please!", "Eight minus three cookies, please!" Spoken only; the written ticket stays numerals and symbols.
- **All other forms keep the plain question** (the food is shown, not spoken): `a + ? = c` → "Seven plus what equals ten?"; `m − ? = c` → "Seven minus what equals five?"; A5 `14 = 10 + ?` → "Fourteen equals ten plus what?". The unwrapped result form (the `spoken` field) is "Eight plus five equals what?".
- A0 → "Can I have seven cookies, please?"
- The base wording is "minus" and "equals what?"; "take away" / "makes" was considered and rejected.
- The food noun uses the `{singular, plural}` pair of the order's `FoodId` (§7.1). Phrases live in the phrase table (`phrases.ts`).

### 4.1 Session builder (deterministic given seed)
Inputs: `seed`, `skill` (chosen on the menu board), `orders` (4/6/8), the skill's `ops` filter and stage (`skillConfig`, D23, D24), per-fact boxes, focus list, and the set of facts already seen (any `attempt` event; there is no preset, D127).
1. PRNG: `mulberry32`; seed = hash(`deviceId`, service start time, per-device service counter), injected by the caller and stored in `serviceEnd`. Same seed and same starting state (boxes, seen set, settings) → same service. A resumed service does not rebuild from the seed; it continues the planned order list stored in `resume` (§11.6, D43).
2. **Pool:** the chosen skill's pool, restricted by its `ops` filter (`both` | `add` | `sub`; shown for A1–A6, B1, B2; single-operation skills ignore it, D24, D43). All orders come from this pool plus requeues.
3. **One skill per service (D22).** "Another service" repeats it; "Change dish" returns to the menu board (§5.7).
4. **Weighted sampling by box:** weights `[5,3,2,1,0.5]` for boxes 0–4, using the box set for the service's stage (tray set at S3–S1, number set at S0, §4.2, D127); new facts weight 5. **New-fact introduction (D29):** a *new* fact is one never attempted. New facts are introduced in difficulty order (ties broken by the seeded rng), **at most 3 per service**; the other orders come from facts already seen. One box per canonical `factKey`, so commuted partners share it. When `ops` is `both`, new facts of the operation the seen set lacks are introduced first, as many as that operation's minimum count under step 5's balance (the band is `ceil(target − 1)` … `floor(target + 1)` additions), so the balance stays reachable (D97). When both operations are short (a first service), the 3 slots are shared: one of each first, then to whichever still needs more (D127).
5. **No immediate repeats:** the same `factKey` must not appear within the last 4 problems; the same food and the same monster never twice in a row; when `ops` is `both`, the add/sub ratio stays within ±1 of the target per service (A1 ~55/45; every other skill its pool's canonical add/sub share, D43). Requeues are exempt from the 4-problem window but never adjacent to their fact (their monster gives way first when both cannot be met, D97). The window shrinks to (distinct available facts − 1) when fewer than 5 are available.
6. Food: the monster's favorite 70% of the time, else random from the allowlist.
7. **Requeue (D23, D31, D43):** `assisted` facts are reinserted 3–5 problems later with one step more support (S0→S1→S2→S3; S3 stays), a different food and swapped operand order where commutative; max 2 requeues per service. A requeue that does not fit 3–5 problems later is appended to the end (the service gets longer), with at least one other order in between when one exists (if the end would touch its own fact or monster, the latest spot keeping an order in between, D97); a queued requeue adds a silhouette to the waiting line. A requeue is **the same monster coming back** ("Blobbo's back — still hungry!") and pays the usual 3 coins. A requeue is dropped only when the service is cut short (a voluntary exit, or the play-time wind-down or grace cap, §6.2); a time cutoff never changes a box.
8. Service length = orders + requeues (max orders + 2).
9. **Pool-size guard (D39):** *available* facts are the facts already seen plus the (at most 3) newly introduced ones. If distinct available facts < orders (e.g. the first A1 service with subtraction only), repeats are allowed but never adjacent.

The first-ever service on a device begins with the warm-up order (§5.4, D26).

### 4.2 Fact boxes, stage and starting state (constants in `engine/config.ts`; tuned by playtest)
- **Fact boxes (0–4), two sets per canonical `factKey` (D29, D127):** the **tray set** for S3, S2 and S1 and the **number set** for S0. An attempt changes only the box of its own stage's set, so counting out a fact on an empty tray never makes it rarer at the number pad. (At S1 the child can solve any fact by counting out, so the tray set is the weaker signal; the number set is the closest to flash-card recall.)
  - `first` at **S1 or S0** → box+1 (max 4). `first` at S3 or S2 → unchanged (with the first operand prefilled, success mostly reflects counting out the second group).
  - `afterHint` → unchanged.
  - `fixed` → box 0, no requeue. `assisted` → box 0 and a requeue (§4.1 step 7). A miss or an assisted resolution resets the box of that stage's set at **every** stage.
  - At the default S3 boxes therefore do not rise until a parent moves a skill to S1/S0, so sampling stays even.
  - Time cutoffs (the allowance, the 90 s grace cap) write no `attempt` and change no box (§6.2).
- **Stage per skill** is a stored parent setting (`skillConfig`, default S3, D23), applied from the next service. The stage uses the *same fact pool*; only the representation fades.
- **Parent wording (D130):** parents never see the word *box*; the box number is shown as a *confidence* score 0–4 (0 new or still learning, 4 confident), per set as *Tray confidence* and *Number pad confidence*.
- **Starting state (D16, D127):** every fact starts new, in box 0 of both sets. There is no default preset: the owner wants the boxes to show what the child really knows, and other children will play. Every skill starts at S3. Editable in Parent → Skills (M3a: stage and operations; M7: optional starting-point toggles, stored as a `known` event, empty by default).
- Never shown to the child: percentages, wrong counts, streaks, response times.

---

## 5. Screens and flow

```
Splash(tap to start) → Home ─┬─ "Open the Café" → Menu board (pick a skill) → Service(skill) → Results ─┬─ Another service → Service(same skill)
                             │                                                                           ├─ Change dish → Menu board
                             │                                                                           └─ Home
                             ├─ Shop (decorate; from M4)
                             └─ [hidden corner gear] Parent gate → Parent area
```

### 5.1 Splash
Full-screen "Tap to start", over the same counter as the service (D123): the cream bar is the café's name sign ("Number Chef · Monster Café"), Blobbo waits behind the counter, and "Tap to start" sits on a paper card on the counter top; the whole screen is the tap target. The tap unlocks WebAudio (`resume()`), primes `speechSynthesis` (an empty utterance), sets `navigator.audioSession.type = 'playback'` if available, calls `navigator.storage.persist()` (best effort), and pushes the back-guard entry (§2.3). No text input anywhere child-facing.

### 5.2 Home
The café with the owned shop decorations, Pip, and the coin jar with count, seen from behind the counter like every child screen (D123): the bar carries the name sign, the coin jar in its service spot (x 968–1144) and the gear in the corner past it (where the leave sign is during a service); Blobbo and Pip stand behind the counter; Open the Café (x 390–890, y 490–670) is on the counter top, with **Shop** to its right (x 940–1240, y 500–660; the space on its left is kept for the Monster Album, M16; D163). Two big targets: **Open the Café** (primary, largest; opens the menu board) and **Shop** (a drawn paintbrush and the word; added with the shop in M4). An 88 px, 30%-opacity gear (real gear art) in the top-right corner; a tap opens the "For grown-ups" popup ("Press and hold the circle for two seconds to open the settings.", a large light-blue circle, **Close**; tapping outside or the back gesture also closes it), and a 2 s hold on its circle (a darker ring fills clockwise from the top, drawn per frame so it shows with reduced motion; lifting early or sliding off empties it) opens the playtest tools before M3a (the `?debug` content, §2.2; picker changes apply from the next service), the Skills list in M3a, and the gate from M3b (D44, D94, D95). When the café is locked (§6.2) Home shows the closed café ("Closed — ask a grown-up to open it!") instead of the buttons; the gear still works.

### 5.3 Menu board
Over the counter (D123): "Little Menu" on the bar's sign, the coin jar in its spot, Blobbo and Pip behind the counter, and the tiles as little chalkboards (300 × 220) standing in the counter row beside a Home button (x 24–244). The built Little Menu has three tiles; how nine (and the Big Menu tab) fit the counter is decided with M5 (D123). Chalkboard with two tabs, "Little Menu" / "Big Menu" (a tab with no built skill is hidden). Tiles 3×3 (9 on Little, 4 on Big): food icon and a sample sentence in chalk showing an operation the parent allowed (e.g. a subtraction for A1 set to subtraction only). This is the start of every play session. Every playable tile looks the same, with a solid border and no highlight or glow; tiles that cannot be played yet are dashed and faded (D78, D83). Parent-hidden skills do not render. Tapping a tile starts a service with that skill.

### 5.4 Service screen layout (safe box 1280×720; the `COUNTER` table in `src/app/metrics.ts`)
**Seen from behind the counter (D114).** Built before M3a (`docs/screens/counter/`); `?mock` still shows every variant without playing, including the two-frame tray no built skill reaches yet. Bands: **status bar** y 0–120 · **room** y 120–432 · **counter top** y 432–720. Coordinates are logical px (x/y ranges) for a right-handed child; **Basket side: left** (a per-device setting, default right, D115) mirrors the counter row only (x → 1280 − x − w); the status bar, the room and the digit order do not mirror.
- **Status bar:** **door sign (leave)** in the top-right corner (x 1160–1272, y 4–116, D121): opens "Take a break?" with two 160 px buttons, *Keep cooking* / *Close the café*; *Close the café* writes a partial `serviceEnd` and goes to Home (§5.8). On Home, Menu, Results and Shop the back guard's dialog shows only *Keep cooking* and dismisses (D46). **Coin jar** with its count, just left of the door sign (x 968–1144), clear of the line's path (D121); the coins fly into it (§5.6). **Little café** (a small open-door shop icon) at the left end (x 8–120), and the **waiting line** (x 128–952) walking left into it, the way monsters come in at the room's door on the left (D120): small real monsters (76 px, idling) in plan order, the front one next to the café, one per remaining order; as the front monster goes to the counter the rest step one place left; a long line squeezes its spacing to stay in the bar. It is the natural end-of-service cue (D63). A requeued monster stands at its real place in the line (3–5 orders later, D43), with a small circling-arrow badge; it joins as the next monster comes in (D108, D118). The line stays put while Pip helps (D118).
- **Room:** the café's front door with one street window beside it, one table with two chairs (§7.4). **Monster** centred, standing full height behind the counter's far edge (x 520–760, y 192–432; D65, D114), so the child feels they are serving it.
- **Ticket** (paper receipt, right beside the monster, x 808–1168, y 172–360, starting below the right string of lights, D165; it slides right to x 904–1264 while the CountTogether bubble shows; D65). Tokens are colored **by their role on the tray, not by position** (D30, D39): blue = the prefilled/locked group (at S1/S0, the group that would be prefilled at S3), orange = the group the child adds or removes, green = the result; so in `? + 4 = 14` the 4 is blue and the blank orange. The blank also has a dashed box so color is never the only cue. On a correct serve the dashed box is replaced by the answer in the blank's own role colour (green for `7 + 3 = ?`, orange for `7 + ? = 10`), popping in unless motion is reduced; it stays until the next order (D96, D106). Tap the ticket → replays the order. Food icon beside it.
- **Caption bubble** (at most x 226–496, y 140–264) just left of the monster with a tail pointing at it, for the monster's lines (D76). It shrinks to fit its text, anchored by its right edge and middle so the tail stays on the monster (Pip's: right and bottom edges, tail on Pip), so short lines leave the window and lights showing; captions always show, for reading (D168). Pip's lines use Pip's own caption (§7.3). Hidden while the CountTogether bubble shows.
- **Counter row** (centred on y 580): **Pip's hat button (Help)** (x 24–144) and the **bell** (x 160–280), 120 × 120 each, on the non-dominant side; the **tray** (frames1: x 364–860, y 476–684); the **basket** on the dominant side (x 924–1224, y 515–645), a two-row heap (four items behind, five in front, overlapping, each placed by its centre at a fixed share of the basket's width so any emoji font fills it, D79, D85). The bell is in this row at every stage and in every mode (D64, D82). Pip's hat shows the whole of Pip in his chef hat, with no box, a soft shadow on the counter (D110, D114).
- **Taken-away row** (missing-subtrahend forms, S3/S2) takes the basket's place (x 908–1232, y 511–649); the basket is not shown, since tapping it would do exactly what tapping the row does (D117).
- **Two frames (A5+, D116):** the frames keep 88-px cells with tighter gaps (§3.3; tray x 132–1088, y 482–678); Pip's hat sits on the bell in one column (x 8–120, y 460–572 and 588–700); the basket is an upright crate (x 1100–1272, y 480–680) with a two-row heap.
- **Help offer (D89):** two 220 px picture buttons over the hidden tray (x 362–582 and 642–862, y 470–690): full-body Pip (yes) and a ten-frame in a circling arrow, arrowhead at the end of the turn (no) (D90). The basket dims. At S0 the number pad (Peek, display, backspace and digits) hides with the tray, so the two choices are the only things to tap besides Pip's hat (D122).
- **Pip** (x 344–468, y 282–432) pops up behind the counter, under the caption and left of the monster, while help is offered or given (§7.3, D90, D114).
- **S0 (D32, D48, D62, D114):** the number pad replaces the basket and tray. Upper row: Pip's hat and the bell (as above, y 456–576), **Peek** (x 400–528), **one answer display that always accepts up to two digits** (x 544–784) and **backspace** (x 800–928), y 460–572. Below it **one row of ten digit buttons, 0–9 in order** (112 × 112 each, gap 8; x 44–1236, y 592–704), the same order for both basket sides. No separate tens/ones slots, so the number of slots never reveals whether the answer is above nine; the ordered digit row doubles as a small number line. Every S0 button is ≥ 56 CSS px at 844×390. Pip's hat (Help) stays at S0 and follows §3.4. The bell is disabled while the display is empty (D41).
- **S0 cloche (D41, D62, D67, D114):** Peek, Worked and FollowMe lift the cloche: the full S3 tray takes the counter row shifted toward Pip (x 304–800, on a plate 20 px wider each side), the basket returns, shifted toward the edge (x 960–1260), and the lifted lid (tap box x 823–935, y 524–636, with a "123" badge) sits between them, its drawing centred by eye between the plate's rim and the crate's side (D120). For a left-handed child the lid leans the other way and its badge faces the basket. During Peek the bell is disabled; tapping the lid (or Help) lowers the cloche and brings the digits back. After Worked/FollowMe the cloche lowers on its own (§5.5).
- **First-ever service (tutorial, D26, M2):** before the chosen skill's orders, one warm-up order `2 + 1` (cookies, one ten-frame, S3, whatever skill was picked). If the child has not touched anything after 4 s, a ghost hand taps the bin once; once the item is on the tray, after 4 more idle seconds the ghost hovers over the bell with a tap motion while Pip says what to do. The bell press is always the child's; the ghost only points, keeps tapping until the child touches anything and returns after each further 4 s idle, and Pip says "Ring the bell to serve!" when it moves to the bell (D99). The order pays the usual 3 coins (a `coin` event) and writes no `attempt`. Shown once per device (flag in the `meta` store, set when the warm-up service starts, D99).
- **Building cuts the order (D88):** while the order is being read, the child's first tray, bin, taken-away row, digit or backspace action stops it at once; the tap's count or tone plays and the tray works normally. Serving and Help never cut it. Tapping the ticket replays it.
- **Idle:** the order is spoken once when the monster arrives and again only when the child taps the ticket; it never repeats on idle (D81). At S3 Pip's hat pulses after 10 s idle (§3.2).

### 5.5 Teaching behavior
- **PlateCount (after every wrong serve, D30, D39):** the monster counts the served plate aloud and names what it wanted: "I see seven… I wanted eight. One more!" ("One less!" when over by one; no closing phrase when off by more). It compares the tray total with the expected tray total, except on missing-number forms at S3/S2, where it compares the orange group with the answer: "Two more… I wanted three. One more!" / "Three taken away… I wanted four. One more!" (D104); at S0 the monster echoes the typed number ("Seven? I wanted eight."). No red X, no buzzer, no lost coins. It plays before OfferHelp or Worked, and on its own after a first miss (D89).
- **OfferHelp (after the second miss, D89):** the monster asks "Want Pip to help? Or try again?"; Pip pops up on the counter; the tray hides behind the two picture buttons (§5.4) and the bell is locked until the child picks. Yes (or Pip's hat) → Worked → FollowMe; No → the monster repeats the order and the child builds again from the tray as served.
- **CountTogether (Help before the first serve, D84, D90):** a *model bubble* fills the space from Pip to the ticket (x 404–888, y 140–422, down to the counter); the ticket slides right, Pip stands at x 262 with the bubble's tail pointing at it, and the monster shrinks to 120 px and steps further left (x 120), in front of the table (D114). Non-interactive frames/packs, as large as fit (one frame: 64 logical px cells; two side by side: 42), show the problem — first group (blue), then second group (orange) — and Pip says "Let's count together." (D77) and counts them with running numbers to the answer. Subtraction result forms count back from the minuend as the orange items fade ("Eight. Seven, six, five. Five left!"). Missing-addend and missing-subtrahend forms tell the make-ten story instead, never counting to the total: "Seven." (blue glows), "Three empty spots." (dashed spots glow), the spots fill counted from one, "Seven and three more makes ten!" (other totals: "Three more!"); `10 − ? = 6`: "Ten.", the orange items go counted from one, "Six left!", "Four taken away!" (D104, D105). The bell is disabled while Pip counts; the child's tray stays visible and editable throughout. When the count ends the bubble stays up as a model until the next serve, which is evaluated as usual (D68). It may reveal the answer: first-try correctness is the diagnostic, not secrecy.
- **Worked (D71, D89, D90):** played after "yes" to the offer, a third miss, a miss after Help-before-serving, or Help after a miss. The child's tray is cleared to the **S3 start state at every stage** (prefill, or the full minuend), so the strategy is visible, and Pip narrates the strategy demo (below) slowly. Demos that remove items take them from the last filled cell; demos for missing-subtrahend forms point at the taken-away row. At S0 Worked and FollowMe play on the S3 tray under the lifted cloche (D41). **Exception, S1 missing-number forms (D105):** the child's S1 tray holds only the answer, so Pip tells the story in the model bubble (the CountTogether layout and ticks, without "Let's count together."), the child's tray stays empty, and FollowMe builds just the answer on it while the finished model stays up until the serve.
- **FollowMe (D71):** the tray resets to the S3 start; the next target pulses (an empty cell and the bin to place — tapping the pulsing cell also places; the last item when there are too many; the bin or taken-away row to put one back). The child performs each step (≤ 10 steps; tens/ones ≤ 5; when the answer is over 10 the first full frame is placed as one step, "ten", then the ones one by one, D47). The bell lights and **pulses only when the tray is right**, and the child presses it, so a FollowMe serve is always correct; nothing auto-serves (D4). At S0, once the cloche tray is complete the cloche lowers, the digits return, the correct digit pulses, and the child types it and presses the bell. The monster still eats happily.
- Demos are **data**: `buildDemo(problem): DemoStep[]` with `{ narrationKey, trayOp, holdMs }`; a single player renders them. Unit test: applying every step to the start state ends in the expected tray state for every pool item.

| Strategy | Demo |
|---|---|
| count on / count back | Blue group glows "five", orange items appear one by one "six, seven, eight"; back: items fly off "seven, six, five" |
| doubles | The blue and orange groups glow in turn (groups on the canonical tray, not rows, D42): "Three blue." "Three orange. The same!" "Three and three is six." (split so each caption is ≤ 8 words, D72) |
| near double | The blue group and an equal part of the orange group glow ("you know six and six is twelve"), then the one extra orange item: "One more makes thirteen!" |
| make ten (A3) / missing addend | The blue part glows ("Seven."), the empty spots glow ("Three empty spots."), they fill counted from one "one, two, three", then "Seven and three more makes ten!" (other totals: "Three more!") (D98, D104). A missing subtrahend (`10 − ? = 6`): items fly to the taken-away row counted from one "one … four", what is left glows "Six left!", then "Four taken away!" |
| teens (A5/A6) | Full frame glows "ten"; remainder "and four — fourteen" |
| bridge (A7) | "Eight. Fill the ten first": the first 2 orange items fill frame 1 → "ten, and three left: thirteen" |
| back through ten (A8) | "Fifteen. Take the five to get to ten" (5 fly off) "then two more from the ten" → "eight" |
| tens (B1) | Packs counted "ten, twenty, thirty…" |
| tens and ones (B2/B3) | Packs counted by tens, then singles by ones: "twenty… twenty-one… twenty-seven" |

### 5.6 Eating and reaction
Correct serve: bell "ding"; the monster's line starts 500 ms after the press (`BELL_LEAD_MS`) so the ding is heard first, also after a wrong serve (D86). The tray slides to the monster; the whole plate flies into the mouth together (items a moment apart) and the monster says the answer once, e.g. "Eight!"; nothing is counted item by item (D103); the crunch starts when that word has ended (D109); 3 chew cycles; a reaction from the monster's list (§7.2), with a bigger variant after a first-try serve (visual only, D45). Eat+react animations ≤ 4 s, plus any wait for a line to end (D109); any tap skips ahead (D56) and stops a line still playing. The monster eats the answer: the tray as served for result forms and at S1, but only the orange group on missing-number forms (`7 + ? = 10`: the three added; `10 − ? = 6`: the four in the taken-away row), which stays off the tray until the next order, also through the closing line (D104). The monster thanks the chef in its own voice during the reaction (Chompers burps first), and the coins fly to a jar at the bottom right of the service screen (D101). Then, once the thanks has ended, 3 coins fly into the jar one by one with a ting each (§9, D109); the matching `coin` event is written in the same transaction as the problem's other events (§11.3, D31), so the coins shown are exactly the coins kept. Each monster then walks off to the left, except the last of the service, which stays in place, still delighted, for the closing line ("All done! Thank you, chef!") before Results (D138).

### 5.7 Results (closing time)
Over the counter (D123): the café's sign in the bar flips to CLOSED, the coin jar keeps its spot (its total includes this service), the tally card sits in the room (x 490–790, y 150–280), the monsters served stand along the counter's far edge, and the buttons are on the counter top. The sign flips to CLOSED. The coin number counts up silently by one with a coin ting per step, slow at first (≈ 3 a second) and speeding up to at most 10 a second (23 coins ≈ 4 s, `tallySchedule` in `engine/tally.ts`); then the narrator says "You earned twenty-three coins! Great job, chef!". A tap anywhere during the count shows the total at once, with no speech. The buttons appear only when the count has finished or been skipped, and ignore the skipping finger (D107). The monsters served show as a row of happy faces (no scores). Buttons (≥ 160 px): **Another service** (default, highlighted: same skill again; absent when the café is locked; with a play-time limit on and less than about half a service left it offers a shorter service, §6.2), **Change dish** (menu board), **Shop** (from M4, D163), **Home**, on one line in that order, text 38 px (D170). When the allowance ran out during this service, Results is followed by the locked Home. No streaks, daily login, or "come back" nags.

### 5.8 Leaving mid-service
Coins earned so far are kept (each completed problem already wrote its `coin` event, D31). A voluntary exit (*Close the café*) records the service as partial (`serviceEnd.partial`, no tip), clears the `resume` snapshot and goes to Home; a service the child chose to close is never offered back (D126). Only a service the app lost (killed, reloaded) can be resumed from the snapshot (§11.6): reopening within 2 h **offers** "Continue dinner service?" with two big buttons (*Keep cooking* / *Not now*, Pip asks aloud); nothing resumes silently (D33). The offer comes once per launch, on the first Home after Splash; *Not now* clears the snapshot (D125). The play-time lock clears the snapshot, so no offer appears while locked or after an unlock (§6.2, D40).

---

## 6. Play allowance and lock
**Built in M12 (Tier 2), postponed indefinitely by the owner (D124).** Until then no play-time code ships: the café never locks, the parent area has no limit setting, and every rule below that starts "while a limit is enabled" simply never applies.

Goal (owner, D7): a parent who wants to hand the child the device and walk away can turn on a play-time limit, so the child plays for a defined period, not endlessly, until a parent intervenes. **The limit is optional and off by default (D27):** a fresh install has no clock, no lock and no cue, and nothing in this section runs until a parent enables it.

### 6.1 Model
While enabled, a **play session** is one allowance of active play time, per device, *not* reset by closing the app, starting another service, or reloading.
- **Setting** (Parent → Settings, top of the page, per device): Play time limit = **Off (default)** / 5 / 10 / 15 / 20 minutes. Off means no clock, lock, cue, or Start new session / Add time buttons. Choosing a duration (or changing it) starts a fresh session with the full allowance, counting from when the parent returns to the child screens. Choosing Off at any time, even while locked, clears the lock and the remaining time.
- There is no "max services per day" setting (D7).
- **State** (`clock` store, §11.3): `remainingMs`, `state: 'open' | 'locked'`, `lastRefillAt`. Unused while Off.
- **Counts as play time:** foreground time on any child-facing screen (Home, Menu, Service, Results, Shop). **Not counted:** the parent area and gate, the "Take a break?" dialog, a hidden page, and idle time — the clock pauses after 90 s without input and resumes on the next touch.
- The clock is a monotonic accumulator of active time (never wall-clock subtraction), flushed to IndexedDB every 5 s and on `visibilitychange`, so killing the app or changing the device clock refunds nothing.

### 6.2 When time runs out
Only while a limit is enabled. Closing time is not the child's choice, so a time cutoff never counts against them: it writes no `attempt` event and changes no fact box (D33).
1. **Last customer (wind-down).** When `remainingMs` falls below about one order's length (`lastCustomerMs`, set from the median service length measured at the M2 playtest), the waiting silhouettes wave and leave, no further order or requeue is queued, and the current monster is announced as the last customer. The service then ends normally (Results). No number or countdown is shown.
2. **No full new service on a short allowance.** Below about half a service (`minServiceMs`), starting a service (Another service or a menu tile) offers a **shorter service** with as many orders as fit (at least 1, D39). With less than one order's length left, that single order is the last customer.
3. At `remainingMs ≤ 0` with a monster still being served: no new orders; the monster finishes (including FollowMe) with a **hard cap of 90 s grace**. At the cap the monster eats happily and leaves; that problem writes no `attempt` and no `coin` event (a cutoff pays nothing), its box is unchanged, and any pending requeue is dropped. The cap is 90 s of **wall time**, so it runs even while the idle pause has stopped the allowance clock (D40).
4. **Tip:** the +5 tip is paid when the allowance closes the café mid-service (steps 1–3). A voluntary exit (Close the café, Take a break) pays no tip. A service that finishes all its orders pays it as usual.
5. Results ("Closing time!") plays as usual (tally), then the café **locks**: `state='locked'` is persisted immediately and the `resume` snapshot is cleared. This also applies after a wind-down that ends with a little allowance left (less than one order is not enough to play; Start new session or Add time reopens).
6. **Locked screen:** the closed café ("Closed — ask a grown-up to open it!") with sleepy monsters. No Open, Menu or Shop. The gear still works. Relaunching or reloading lands on the same locked screen. No "Continue dinner service?" offer while locked or after an unlock (D40).
7. A parent unlocks through the gate: **Start new session** (full allowance) or **Add time** (5 / 10 / 15 / 20 minutes on top of what remains; also works before it runs out). Either sets `state='open'`. These buttons exist only while a limit is enabled.
8. While `open` with time left, everything works normally; the allowance and the service are independent unless step 1 or 2 shortens a service.
9. **60 s cue (D33):** when 60 s remain, a gentle non-numeric cue plays once: the café lights dim and Pip yawns. The door sign never animates. No countdown is ever shown.
10. **Running out outside a service (D40).** On Home, the Menu or the Shop the café locks at once (an open Shop purchase confirm is cancelled; no coins are spent). On Results the tally finishes first.
11. **Boot check (D40).** On boot, if a limit is on and `remainingMs ≤ 0` (e.g. the app was killed during the wind-down or grace), the café locks and the `resume` snapshot is cleared.

### 6.3 Optional automatic refill
Setting "Refill" (shown only while a limit is enabled): **Parent only (default)** / after 1 hour / after 3 hours / next morning (4 a.m.). The automatic modes refill only a *locked* café, using wall-clock time since the lock began (the one place the wall clock is used).

### 6.4 Honest limits
- Per device: another device has its own allowance (merge never merges allowances).
- Clearing site data, deleting the home-screen app, or private browsing resets it. Not a security feature; for a hard guarantee pair it with Guided Access (iOS) or Screen Pinning (Android).
- The parent gate uses multiplication (6–9 × 7–9), which a young child cannot do; a determined older child could.
- The auto-refill modes use the wall clock, so setting the device clock forward can refill a locked café early; "Parent only" is unaffected (D47).

### 6.5 Tests
Default Off: a fresh install never accumulates time, locks, or cues; choosing a duration starts a full session; Off while locked unlocks. With a limit on, using a fake monotonic clock (and a fake wall clock for the grace cap and refill), every rule in §6.1–§6.3 has a test.

---

## 7. Art

### 7.1 Foods (D10, D35, D111)
Emoji at first via `<Food id>`; each id also has an optional SVG sprite path so art can be swapped without touching game code. **Allowlist, Unicode ≤ 15.0 (every target device renders it, D111), each 1 codepoint or a simple VS16 sequence:**
🍪 cookie (6.0), 🍩 doughnut (6.0), 🍕 pizza (6.0), 🍔 burger (6.0), 🌭 hot dog (8.0), 🥐 croissant (9.0), 🍞 bread (6.0), 🍰 cake slice (6.0), 🍓 strawberry (6.0), 🍎 apple (6.0), 🍌 banana (6.0), 🍊 tangerine (6.0), 🍙 rice ball (6.0), 🍦 soft ice cream (6.0), 🥕 carrot (9.0), 🌮 taco (8.0).
Every food must read as **one obvious unit** to a counting child. Not allowed: 🍒 (two cherries), 🥞 (a stack), anything newer than Unicode 15.0. Newer foods (e.g. 🧁 cupcake, 🥨 pretzel, 🥟 dumpling, 🧇 waffle) are allowed by version but join the list only by the owner's choice, after the one-unit check. `lint:content` fails on any non-allowlisted codepoint in `src/`, scanning against `scripts/emoji-versions.json`.
- Each `FoodId` carries `{glyph, singular, plural}` for spoken lines and captions. No text fallback for missing glyphs: every target device renders the allowlist (D111).
- One food type per order. Each monster has two favorites.
- Emoji are absolutely positioned HTML elements (never SVG `<text>`) with `font-family: "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji"` and a fixed `font-size` per cell size; no clipping at 44 px cells.

### 7.2 Monsters (hand-authored SVG)
Tier 1 (M2) ships **six hand-authored SVG monsters, each with five expression variants** (D36). `MonsterSpec` (JSON, versioned) stays the data shape so the art can later be swapped or generated; in Tier 1 its `body`/`eyes`/`mouth`/`extras` fields describe the look and feed validation, while `<Monster spec expression />` renders the hand-authored asset for `spec.id`. Until M2 one placeholder monster serves every order (D66).
```ts
interface MonsterSpec { id; name; body:'blob'|'tall'|'round'|'square'|'jelly'|'fluffy';
  palette:{ body:string; belly:string; accent:string };      // contrast >= 3:1 vs eyes/mouth
  eyes:{ count:1|2|3; kind:'round'|'stalk'|'sleepy' }; mouth:'smile'|'wide'|'toothy'|'tiny';
  extras:('horns'|'antennae'|'ears'|'spikes'|'drips'|'tail')[]; voice:{ pitch:number; rate:number };
  personality:string; favorites:[FoodId,FoodId]; reactions:ReactionId[]; lines:{ arrive:string[]; thanks:string[] } }
```
- Expressions: `idle` (bob + blink), `delight`, `eat` (mouth open, 3 chews), `puzzled` (head tilt, a still pose), `sleepy` (closed-café art). CSS-transform-driven; reduced motion swaps to static poses. Reactions are about 1.4 s each so eat + react fits in 4 s; `?gallery` shows every monster at every expression with its reaction (D100).
- Roster (6 + 2 surprise guests after the 5th and 15th completed service; names are placeholders through M2, renaming comes with M7):
  1. **Blobbo** — green, one eye, shy giggler, 🍰 / 🍓. Reaction: shy giggle — blushes, giggle-hops with a little tilt each way while tiny hearts and bubbles pop up (D110; it used to melt, too like Wobbleton's puddle).
  2. **Gruffles** — purple, horns, deep "Mmm!", 🍔 / 🌭. Reaction: ground-shaking stomp then purr.
  3. **Zibbit** — orange, tall, three eyes, speedy, 🍪 / 🍩. Reaction: spins like a top.
  4. **Mimsy** — pink, fluffy, tiny and polite, 🍞 / 🍊. Reaction: floats up with hearts.
  5. **Chompers** — blue, big teeth, messy, 🍕 / 🍙. Reaction: burp bubble. Teeth hang from the top lip, so they move with it when the mouth opens (D126).
  6. **Wobbleton** — yellow jelly, 🍦 / 🍌. Reaction: wobbles into a puddle and reforms.
  7. *(guest)* **Spindle** — teal, spiky, dramatic, 🥐 / 🍎. Reaction: fake-faints.
  8. *(guest)* **Drizzle** — lavender, dripping, 🌮 / 🥕. Reaction: rains tiny sparkles.
- Each monster says its `arrive` line on its first visit in a service (a returning one says it is back instead) and its `thanks` line during the reaction, in its own voice, always below Pip's pitch (D101).
- `lint:content` validates every spec: palette contrast, allowed extras, favorites in the allowlist, unique ids, reaction ids exist, all five expressions present.

### 7.3 Pip and staff
Pip, a mouse in a chef hat, is the guide and **the one who helps (D90)**: the Help button (Pip's hat), the help-offer button, the helper on the counter and the tutorial pointer are one character. While help is offered or given (OfferHelp, CountTogether, Worked, FollowMe) Pip pops up behind the counter left of the monster and bobs while talking; every help line (CountTogether, demo and FollowMe lines) comes from Pip, in Pip's own caption bubble with its tail pointing down at Pip and the same voice at pitch 1.5. The monster keeps the order, PlateCount, the help question, "Yum!", its reactions and the closing line. When help ends Pip sinks back behind the counter over 0.5 s (`PIP_EXIT_MS`), and the monster's moves between its spot and the aside spots take 0.5 s (a CSS transition on the monster's slot; D91, D93). Pip is hand-authored SVG from M2 (`src/art/Pip.tsx`). Other animal staff are shop items that idle in the café and react to events (clap, bounce); staff do not speak. They come with the Staff & pets slot in M18 (§10.1, D157), not M4.

### 7.4 Café background
The service is seen **from behind the counter (D114)**: the back wall with the café's front door and one street window beside it, one table with two front-view chairs on the floor, and the counter top filling the bottom band, with the counter's far edge at y 432. A cream status bar runs across the top. Layered SVG in stage coordinates (`CounterScene` on every child screen: Splash, Home, Menu, Service and Results, D123; the old room `CafeScene` remains only as the speed test's scene), muted so the foreground stays brightest (D100); every layer runs past the safe box to fill the bleed. Slots: counter top, wall art, staff spots. No lights by default: the string lights wait for the shop's Lights slot (`StringLights`, unrendered). The leave button is a wooden sign hanging in the status bar (D110, D114). Shop item = `{slot, svg component, tier, colorways}`; colours come from the shared families in `engine/economy.ts` (§9, D148). The **Service screen shows the same café decorations**, so purchases show while the child plays (D37), and since every child screen shares the one scene, an item is drawn once (D123). Missing art falls back to a labeled placeholder shape. Shop art follows `docs/ART_GUIDE.md` (D156): a few firm limits (the play stays readable, phone-size legibility, shared colour families, the SVG budget, gentle motion; very slight motion of one small thing is allowed from tier 2 up, used sparingly, D187, D188), the existing house style as a starting point, and room to experiment, with the owner choosing what becomes the style (D158). It is reviewed on the `?decor` contact sheet.

---

## 8. Audio

### 8.1 Rules
- **Unlock and recovery (D86, D87, D88):** every `pointerdown` checks the `AudioContext`. A suspended one is resumed. One that is interrupted, closed, or "running" with a clock frozen for 600 ms is closed and replaced inside that tap (plus one silent sample, which older iOS needs to unlock output) — but never while `speechSynthesis.speaking` is true, since a new context takes the audio session from the speech engine; a `speaking` flag stuck true for more than 9 s is ignored. A sound effect asked for while the context is not running resumes it and plays once it is running, within 250 ms, instead of being skipped (iOS pauses WebAudio while speech plays).
- **SFX never share the air with speech (D109):** iOS silences WebAudio while speech plays. The arrival boing plays 0.4 s before the monster's first word; the crunch waits for the answer word, Chompers' burp comes before its thanks, the coin tings wait for the thanks, and the Results tings run with nothing spoken.
- Set `navigator.audioSession.type='playback'` when available so the iPhone silent switch does not mute WebAudio. Every target iOS device has it (iOS 17+, D111), so no silent-switch note is needed in the parent Help; the feature check stays.
- **Never block game flow on speech.** `speak()` resolves on `end` **or** after a fallback timeout of `clamp(1200, 400 + 90 ms × chars / rate, 8000)` (`rate` default 0.85; iOS sometimes never fires `onend`, and its start-up latency means a shorter timeout clips lines; tune on the iPad, D37); "busy" ends when a line really ends (`end`/`error`), the timeout is only the fallback (D75). A line (not a count) that has not fired `start` 1.5 s after `speak()` is cancelled and spoken once more with a fresh timeout (lines whose fallback is under 1.5 s, like "Yum!", are already settled and not retried), and a paused engine is resumed before each line (D88).
- Captions always show (the monster's caption bubble or Pip's, §5.4, §7.3); with no voices the game is fully playable.

### 8.2 Speech
- `speech.ts` exposes `speak(key, params, {interrupt})`. `phrases.ts` maps keys to template functions that output **words only** (via `numberToWords`, 0–100 + hundreds edge, unit-tested). Never pass digits, `+`, `−`, `=`, or `?` to TTS.
- Commas are dropped from the text sent to the engine (engines pause on them as on a full stop); captions keep them; ellipses stay as wanted pauses (D77).
- Voice selection: prefer `localService` voices with `lang` `en-US`, then `en-*`; prefer names matching /Samantha|Ava|Allison|Google US English|Samsung/ in that order; the parent can pick any installed English voice (listed once per name and language, D137) and a rate 0.7–1.1 (default 0.85) with a Test button. Voice is stored per device; on Android, when offline, only `localService` voices are used and captions carry the rest. Voices load async: handle `voiceschanged`, retry `getVoices()` at 0/250/1000/3000 ms.
- A non-queued utterance cancels what is speaking first, but `cancel()` is called only when the engine is speaking or has lines queued; a newer line settles the lines it replaces at once. On WebKit (iPhone, iPad, Safari) a line spoken within 150 ms of a cancel, or within 250 ms of an `AudioContext` rebuild, waits out the rest of that time before `speak()`, and only the latest waiting line is spoken: WebKit drops or delays a line spoken straight after either. Chrome and Android speak at once. The engine's current utterance is kept referenced until it ends (D178). `interrupt:false` queues. Counts while building follow §3.3 (D75).
- With TTS, monster and Pip voices differ only by `pitch`/`rate` (Pip: pitch 1.5); recorded voices are shifted copies of one recording (§8.4).
- **Recorded voices (M13, §8.4)** replace TTS line by line; TTS stays the fallback for any line with a missing clip. Phrase keys are stable because recordings are keyed to them.

### 8.3 SFX (WebAudio synthesis, `sfx.ts`, no audio files)
Tones start 30 ms ahead of the audio clock (D87). Place/remove tones play only where nothing is counted aloud (S2, S1, the S0 digit pad; never at S3 or in Pip's demo, D91); the other effects are unchanged.

| SFX | Spec |
|---|---|
| place(n) | short sine "pop", 0.16 s, pitch walks a pentatonic ladder by running count (n mod 10), resets every 10 |
| remove | soft downward glide, 0.16 s |
| bell | two-partial triangle ding, 1.2 s tail |
| correct | rising 4-note arpeggio |
| munch | band-passed noise bursts ×3 |
| burp | low saw glide down, short |
| hm | two-note descending soft sine (never a buzzer) |
| wobble | short wobble for a disabled bell, full bin or locked item (unchanged by D91) |
| coin | two-tone sine "ting" |
| buy | coin ×3 + rising chime |
| arrive | rubber "boing" (sine with pitch envelope) |

Master, SFX and voice volume; defaults 0.8 / 0.7 / 1.0. SFX play at master × SFX and speech at master × voice (`utterance.volume`, which iOS ignores); the parent's speed multiplies every voice's rate (monsters and Pip) by speed ÷ 0.85 (D135). No background music in v1.

### 8.4 Recorded voices (M13; D139–D147)
- **Clips, not sentences (D139).** The game says about 13,000 distinct lines with numbers 0–20, so whole sentences are never recorded. Lines without numbers are recorded whole. Number words are recorded **whole** (never "thirty" + "one") and cut out of carrier sentences in the position the game uses them: *lead* ("**Seven** plus two…"), *mid* ("…plus **two** cookies…") and *end* ("I wanted **nine**."). Each food's order tail is one clip ("cookies, please!"); connecting words and phrases are clips. The phrase wording is not changed to suit recording. The M13 listening test decides whether one number form is enough and whether short counting lines ("Seven more!") are recorded as pairs.
- **Whole-line fallback (D139).** A line plays recorded only when every clip it needs exists for that voice; otherwise the whole line is TTS. Lines with the child's name or (from M7) a renamed monster are never recorded: the clips are public on Pages.
- **One voice, shifted per character (D140).** The owner records one set; each monster's voice and Pip's are made at build time by pitch-shifting it to that character's pitch; the unshifted voice is the narrator (Results). The monsters' arrive and thanks lines are recorded one by one and shifted like the rest.
- **Format (D140).** Masters WAV 48 kHz / 24-bit / mono, outside git. Shipped AAC-LC `.m4a`, mono, 48 kbps (64 if hissy), loudness-normalized: about 6 KB per second, roughly 2–3 MB for every voice of A1–A3.
- **Pipeline (D140, D192).** `npm run audio:todo` writes `docs/VOICE_SCRIPT.md` (carrier sentences in reading order, target clips numbered) and lists missing clips. The owner records in REAPER or Audacity, marks each target clip with its number, exports the WAV plus the marks under the same name (REAPER's region `.csv`, with the ruler in seconds and the whole project rendered, or Audacity's label `.txt`); `npm run audio:build` cuts, trims, normalizes, shifts and encodes into `public/audio/<voice>/<clipId>.m4a` and writes `public/audio/manifest.json`. Voice cloning from a short sample is the last resort if recording proves too much (D140d).
- **Clip ids (D141):** `num.<n>.<form>`, `food.<id>.please`, `w.<slug>`, `line.<phraseKey>`, `mon.<monsterId>.<arrive|thanks>.<i>`; voices are the monster ids, `pip` and `narrator`. `clipPlan(key, params)` (pure, `src/engine/`) gives a line's clips and `PHRASE_SPEAKERS` says who says each phrase; their transcripts must join to the phrase text for every parameter in range (unit test). `lint:content` validates the manifest.
- **Playback (D141).** `src/audio/voice.ts` plays clips through the game's AudioContext. Clips are precached by the service worker, decoded one at a time on demand into a small cache (about 10 MB of decoded audio), silence-trimmed at load and scheduled back to back on the audio clock with a short crossfade. Voice volume applies; speed applies only to TTS. `speak()` keeps its contract (§8.1): resolves on end or timeout, never blocks the flow, `interrupt` cancels, counting is latest-wins, and recorded speech counts as speech for the SFX rule (D109). `?debug` has the Voice test page and a recorded / TTS toggle; there is no parent setting.
- **Clip plan details (D143).** A fourth number form, *ask*, ends a question ("**Two?** I wanted three.", "…equals **ten?**"). Connecting words keep their punctuation as intonation ("more!", "more…", "more." are separate clips). The spike adds `pair.<n>.<more|left>` (a counting line in one take) and `ref.<slug>` (whole lines in one take, Voice test only). The listening-test outcome is the `CLIP_POLICY` table (which recorded form serves each position; pairs on or off). The game hands the voice layer a line (phrase, ticket, monster line or plain text), never only text.
- **Scripts and build (D144, D145).** Script items are numbered carrier sentences with the target in bold and the clip id; `audio:build` reads the numbers back from the committed script the owner read, stops on unknown, duplicate or point labels, and lists missing ones. One gain per take (−18 LUFS), silence trimmed, AAC 48 kbps. The spike is built for every voice; the full set follows the inventory (148 recordings → 807 files for A1–A3). Pitch shifts use ffmpeg's formant-preserving `rubberband` filter (in the Linux and Windows `ffmpeg-static` builds) with starting shifts per voice, tuned by the listening test.
- **Playback limits (D147).** A recorded line times out at its clips' lengths plus 700 ms and is cut there; it goes to TTS as a whole if its clips are not loaded within 1.5 s or audio is not running, or its audio clock has not moved 300 ms after it starts (iOS, D87). Joins crossfade 15 ms (0–40 ms on the Voice test). Counting while building is Pip's voice when recorded.
- **New lines later (D142).** A milestone that adds or changes spoken lines ships them on the TTS fallback; after the owner's playtest settles the wording, a voice pass (record, `audio:build`, `audio:todo` empty for those dishes) closes it.

---

## 9. Economy
Earning amounts live in `engine/config.ts` and prices in `engine/economy.ts`.
- **Lifespan target (D148, D191):** sized for an hour of play a week, at the pace measured in her first sittings (D189: 6-order services of 1.4–2 min, about 1 min between them; about 21 services, 128 monsters and 480 coins a week; the first guess was services of 3–4 min and 320 coins a week). The M4 shop lasts about 2 months; the later shop content (M14–M15, M18) about 6–9 more. `npm run economy:sim` checks a price change against this before it ships (D150); retune after the M4 playtest.
- **Coins (D6, D31, D40):** +3 per completed problem (flat, regardless of correctness, speed, or hints), each a `coin` event written when the problem completes; requeued problems and the warm-up order pay 3 too; a problem cut off at the play-time grace cap is not completed and pays nothing. +5 service tip on completion, or when the allowance closes the café mid-service; not on a voluntary exit. A 6-monster service pays **23**; with the maximum 2 requeues, **29**.
- Coins only go down through a confirmed shop purchase; swapping is free, so no refunds. A parent's Reset or Replace import, or the parent's playtest coin setting (§12, D179), may lower the balance; that is an explicit parent action, not play (D44).
- No streaks, daily rewards, expiring items, ads, loot boxes, timers on rewards, or external links.
- Coin display: jar with count; counts spoken in Results only.
- **Price tiers (D148, D191):** T1 **30** (two services) · T2 **45** · T3 **80** · T4 **150** (about one sitting) · T5 **270** (about two sittings); 1.5× the first prices (20, 30, 55, 100, 180), because she plays 1.5× as fast as first assumed. A tier-1 price is always reachable after two full services (about 4 minutes; D191, was one service). Until the Wish Jar (M6) gives the child a savings goal to watch, nothing costs more than about two sittings; a pricier "grand wish" tier waits for M6.
- **Colorways (D148):** an item may come in more than one colour. Each colorway is its own purchase at the item's price, and any colorway on the shelf can be bought first (D177); colorways of a slot's free default cost T1. Colours come from shared families, so items of one family match across slots: **Sunny, Berry, Mint, Sky, Honey, Lavender, Cocoa** (`COLOR_FAMILIES`). No colorways on scenes (windows), named looks (Brick, Starry Night, Rainbow), metal or glass (Disco Ball, Star Chandelier, Fish Bowl, Trophy Shelf), the Menu Board or staff.

## 10. Café shop
Six slots in M4 (Wallpaper, Floor, Lights, Window, Counter-top, Wall art); the seventh, Staff & pets, comes in M18 (D157). Every slot has a free default; for Lights, Counter-top and Wall art it is an empty spot (No Lights, Clear Counter, Bare Wall, D159, D160). **The serve bell is not decor**: the child always needs something to press to serve, so it is never sold or swapped out (D159); new looks for it may come in a later drop. Six slot tabs (pictures) sit in the status bar; tapping one has Pip say its name with his caption ("Wallpaper!", "Floor!", "Lights!", "Window!", "Counter top!", "Wall art!", D169, D175; shop captions stay up at least 2.5 s). The slot's items stand on the counter four to a page, each tile with its picture (in every slot: the café cropped to the item's spot with the item in it, drawn still; the confirm card and the delivery show the same picture, D184), name and price (or a tick when owned), between two triangle arrows with page pips below; with one page there are no arrows (D167). Tapping an item previews it live in the café; an item with colorways shows one tile with colour dots, and tapping a dot previews that colour. A **Buy** button (160 px) then a confirm with big *Yes!* / *Not yet*. Below the price, Buy is dimmed and a tap gets only Pip's "Keep cooking to save up!" (D164). Pip's shop lines are general ("Buy this one?", "It's yours!") and never name an item, colour or amount; the confirm card shows the name and price as text (D162). Owned items and colorways re-equip free any time: a tap on an owned tile or dot puts it on. *Yes!* buys and puts the entry on; an unbought try-on is dropped on a tab change or leaving the shop (D172). The shop opens with a **starter shelf**; every other entry, in M4 and after, arrives in **delivery crates** (§10.1, D149, D151), so the child starts with 12 things to choose from (the starter shelf and the first crate, D176, D182) and later about 5–7 unbought at a time, rather than 50.

**M4 stock (D148, D157, D160, D177, D185, D186, D190, D191):** 35 items, 55 paid entries, **4,330 coins** (about 2.2 months, 9.6 weeks, at an hour a week at the measured pace). Every colorway costs its item's tier price (D177).

| Slot | Items: colorways (price) |
|---|---|
| Wallpaper | Plain Paint: Sunny free, Berry 30, Lavender 30 · Polka Dots (T2): Berry, Sky, Lavender 45 · Stripes (T2): Mint, Honey, Berry 45 · Brick (T3) 80 · Starry Night (T4) 150 · Rainbow (T4) 150 |
| Floor | Wood: classic free (the café's current floor, D152), Honey 30, Cocoa 30 · Checkerboard (T2): Classic, Berry, Mint 45 · Tiles (T2): Berry, Sky, Mint 45 · Cloud Carpet (T4): Sky, Lavender, Berry 150 |
| Lights | None (free) · String Lights (T2): Honey, Berry, Sky 45 · Paper Lanterns (T3): Berry, Mint, Honey 80 · Disco Ball (T4) 150 · Star Chandelier (T5) 270 |
| Window | Street (free; the Little Shops view, D185) · Garden (T3) 80 · Moonlit (T3) 80 · Snowy (T3) 80 · Town Houses (T4) 150 · Park (T4) 150 · Hilltop Town (T4) 150 · Seaside (T4) 150 (D185, D186) |
| Counter-top | Clear Counter (free) · Flower Vase (T1): Berry, Sky, Honey 30 · Cake Stand (T2): Berry, Mint 45 · Cookie Jar (T2): Sky, Lavender 45 · Fish Bowl (T3) 80 · Tiny Robot (T4): Sky, Berry 150 |
| Wall art | Bare Wall (free) · Menu Board (T1) 30 · Neon OPEN (T2): Berry, Sky, Mint 45 · Giant Clock (T3): Honey, Lavender 80 · Monster Portraits (T3) 80 · Trophy Shelf (T4) 150 |

**Starter shelf (D151, D182):** 10 entries, 420 coins: Polka Dots Berry, Stripes Mint, Checkerboard Classic, Tiles Berry, String Lights Honey, Flower Vase Berry, Cake Stand Berry, Cookie Jar Sky, Neon OPEN Berry, Menu Board (D160): the first colour of every tier 1–2 item (`STARTER_SHELF`). The four recolours of the free defaults and the four things to save for come first in the crate queue, one of each a crate (`EARLY_CRATES`): crate 1 brings Plain Paint Berry and the Garden window, then Wood Honey and Tiny Robot Sky, Plain Paint Lavender and Disco Ball, Wood Cocoa and Star Chandelier. With crate 1 that is 12 unbought, so crate 2 comes after about 7 buys (≈ 285 coins, about two weeks at an hour a week). The other 45 entries arrive in crates (23 crates) over the first eight or nine weeks; the four streets added with the new Street (D185) come last (`LATE_CRATES`: crate 21 brings Town Houses, crate 22 Park and Hilltop Town, crate 23 Seaside), so crates already delivered never change.

The first purchase comes at the end of the first sitting; in simulation 86–94% of sittings end with something new, depending on how she spends, and the longest run without one is one or two sittings (90th percentile; D150, D157, D186, D190, D191). Equipped items persist per slot (one colorway of an item at a time). A purchase's `buy` event names the entry as `slot.item.colorway` (§11.2).

### 10.1 Later shop content (D149)
Built in its own milestones (§14), priced from the same tiers, about 15,800 coins together (about 7.6 months at an hour a week, D191).
- **Deliveries & Themed Sets (M14):** 1–2 more colorways on the 15 items that have them (about 25, each at its item's price, D177), four themed sets of three new pieces each that complete a set with M4 items (e.g. Space: Starry Night, Moonlit, Star Chandelier plus new pieces). Completing a set gives a free surprise (an idle animation or a visiting guest), never a coin bonus.
- **Delivery crates (built in M4, D151):** new stock arrives in crates of **2 items every 45 monsters served** (D190; 30 before; counted in monsters, not services, so short, partial and 4- or 8-order services all move it on; at an hour a week about every 2–4 days), **held while 6 or more unbought items are already in the shop**, except the very first crate, which arrives on her first shop visit (D176). The first crate of an update arrives with it unless the hold applies; an update's items join the queue behind any that are still waiting. A crate's arrival is recorded in the progress log when the child first sees it (a `crate` event, §11.2, D154; merged like every event, so all devices show the same shelf), so a child who served hundreds of monsters before an update gets one crate, not all of them at once. Crates never expire and are not tied to the calendar. **The delivery moment (D164):** the box fades in and drops onto the counter's far edge, the shop dims, Pip says "A delivery arrived!", sparkles twinkle; it opens on a tap or 2 s after landing (side flaps fold out, front flap down, sparkles burst) and the two entries rise slowly out (about 1.4 s each, one after the other); the open box and its entries stay 8 s, or until a tap anywhere after the first second (D181), then show on the shelf starred (with their tabs) until tapped (D173; the stars are per device, D174). Reduced motion: it just appears and opens.
- **Monster Wardrobe (M15):** per monster, including the two guests: 2–3 hats (T2), 4–5 skins (patterns or colours; T5, a skin changes the whole monster) and 2–3 accessories (T3). The monster wears what the child equips whenever it visits.
- **Monster Album and friendship gifts (M16):** not bought. Each monster's page shows its portrait, name, favourite foods, a brief bio, the hats, skins and accessories collected for it, and its friendship gift. After a monster has been served a set number of times it brings the café a gift item (free). Later: short story episodes per monster.
- **Café Staff (M18, D157):** the Staff & pets slot: Pip (free default) plus Bunny Barista (T4, 150) and Cat Waiter, Bear Busker, Owl Cashier, Fox Baker (T5, 270 each), 1,230 coins, delivered by the crates. Staff idle in the café and react to events (clap, bounce, §7.3); several can be out at once (up to 3 visible); they never speak. Drawn as characters to Pip's standard, so they get their own milestone.
- **Treat Time (M17):** a repeatable treat the child can buy (T2, 45 coins, D153, D191) that throws a short party in the café. Nothing decays or needs feeding, so it never becomes a chore; it keeps coins meaningful when the shop is bought out.

---

## 11. Persistence and multi-device

### 11.1 Why event-sourced (D15)
The child may play on an iPad, an iPhone and an Android phone, with no backend. So everything that counts as progress is an **append-only event log** with unique ids; derived state (fact boxes, wallet, history, per-skill settings) is a pure function of the log. Backup = export the log. Syncing devices = **merge** logs (union by id) and replay. Settings stay per device.

### 11.2 Events
```ts
type Evt = { id: string; t: number; dev: string; v: number } & (   // id = crypto.randomUUID() (fallback: 128 random bits); t = epoch ms
 | { k:'attempt'; svc:string; fact:string; skill:SkillId; stage:Stage; outcome:'first'|'afterHint'|'fixed'|'assisted'; ms:number }   // outcomes: §3.4
 | { k:'coin'; svc:string; n:number }   // one per completed problem, incl. warm-up and requeues (D31)
 | { k:'serviceEnd'; svc:string; skill:SkillId; seed:number; orders:number; served:number; tip:number; activeMs:number; partial:boolean }   // tip 0 or 5; partial = ended before all orders were served (D39)
 | { k:'buy'; item:string; price:number }
 | { k:'equip'; slot:string; items:string[] }
 | { k:'crate'; n:number; next:number }   // delivery crate n (1, 2, …) arrived; crate n+1 is due at `next` monsters served (M4, D154)
 | { k:'coinAdjust'; n:number }   // the parent's playtest coin setting: n coins added (negative: taken away); schemaVersion 3 (D179)
 | { k:'skillConfig'; skill:SkillId; stage:Stage; ops:'both'|'add'|'sub' }   // per-skill parent settings (D23, D24)
 | { k:'known'; facts:string[] }   // starting-point toggles
 | { k:'focus'; list:string[] } )  // focus list
```
Rules:
- `engine/replay.ts`: `replay(events, initial) → Derived` sorts by `(t, id)`. `applyEvent` is the incremental form and MUST equal a full replay (property test).
- **Event shapes are frozen from M1 (D36):** `attempt` (four outcomes) and `coin`; M2 keeps coins in memory and M3a starts writing them (D51).
- **Coins (D31, D39):** `earned = Σ coin.n (distinct event id) + Σ over distinct svc of the largest serviceEnd.tip`. A resumed service (two `serviceEnd` rows for one `svc`) loses nothing, and an app killed mid-service keeps every coin the child saw fly into the jar. Amounts live in the events and are never recomputed, so a merge cannot reduce earned coins. `spent = Σ price over distinct purchased items` (the same item bought on two devices is charged once). `balance = max(0, earned − spent + Σ coinAdjust.n)` (the parent's playtest setting, D179; `earned` excludes it). Owned items = union of `buy` events.
- Fact boxes (both sets, §4.2, D127) are derived and may shift after a merge (adaptation, not reward). Stage and operations are explicit `skillConfig` events, so a merge does not shift them.
- **Crates (D154):** delivered crates = distinct `crate.n`; crate n holds queue entries 2n−1 and 2n of the fixed crate order (catalog order taken round-robin across items, never random, D171), so two devices that each record crate 5 get the same two items and a merge keeps one. A crate is written when the child opens the shop, one per visit, if queued items remain, served monsters ≥ `next` of the largest `n` (two rows for one `n`: the smaller `next`) and fewer than 6 unbought items are on the shelf (crate 1 skips this hold, D176). Its `next` = max(that crate's due point + 45, served + 1) (D190): the pace stays 45 monsters even though crates wait for a shop visit, and after a hold, a long gap or a new update the next crate comes at the next visit, never as a pile. With no crate yet, the first is due at once. Served monsters = Σ `serviceEnd.served` over distinct `svc` (largest row).
- `equip`, `known`, `focus`, and `skillConfig` (per skill): latest `t` wins.
- `factKey` is a persisted identifier (§3.1): changing it needs a migration.
- Initial state before any events = the starting-state preset (§4.2), applied implicitly and never as events, so two fresh devices do not double-seed.

### 11.3 Stores
IndexedDB database `ncmc-v1` (§11.5). Stores: `meta` (schemaVersion, deviceId = random UUID, deviceLabel, createdAt, lastBackupAt, one-time flags) · `events` (keyPath `id`, index `t`) · `state` (derived cache with `throughEventCount`; rebuilt on boot when absent or inconsistent) · `settings` (**per device**: voice, volumes, reduced motion, orders per service, play time and refill mode, hidden skills, child name; one row per key, read through zod with a default for a missing or bad row: `ordersPerService` 6, `voiceURI` null = automatic, `speechRate` 0.85, `masterVolume` 0.8, `sfxVolume` 0.7, `voiceVolume` 1, `reducedMotion` false, plus `basketSide`, D135) · `clock` (per device, §6) · `resume` (in-progress service snapshot) · `snapshots` (Tier 1: one, the latest full export, written before migration, import, replace or reset; rotation to the last 3 later, D36). Store rows carry a `profileId='default'` column (D9); it joins the event shape and export only in M11, with a migration (D47).
- Never `await` a non-IDB promise inside an IDB transaction (Safari auto-commits). One transaction per completed problem appends its events (`attempt`, if any, and `coin`) and updates `resume`. The in-memory derived state is the read source.
- `Storage` interface with `IdbStorage` and `MemoryStorage`; if IDB fails to open, run in memory and show a parent-only banner.
- `schemaVersion` with ordered `migrations[]` (event upcasters). Tier 1 ships `schemaVersion: 1` with an **empty migration list and its test harness** (D36); from the first schema change on, each change bumps the version and adds a migration with a fixture test. Unknown future versions refuse import with a clear message.
- `navigator.storage.persist()` after the first tap and on parent-area open; `persisted` and `estimate()` shown there. Both are feature-detected (present on every target device, D111, but missing on Safari before 17); when missing the parent area says "not available on this device" (D44).

### 11.4 Eviction reality (document in parent Help)
Safari tabs can have script-writable storage evicted after 7 days of non-use; **installed Home Screen apps are exempt** (D14). The app therefore (a) shows "Install to Home Screen" how-tos for iOS and Android in the parent area, (b) shows "last backup N days ago" with Back up now, (c) keeps the latest auto snapshot, (d) says "install to the Home Screen before the first play": on iOS a Home Screen app and a Safari tab keep separate storage. Documentation only (README, PLAYTEST, parent Help); no detection code (D37).

### 11.5 GitHub Pages same-origin hygiene (D18)
`<user>.github.io` is **one origin shared by every Pages project in the account**. Therefore:
- Every persistent name carries the prefix `ncmc`: IndexedDB database, Workbox `cacheId`, any `localStorage` key, `BroadcastChannel`.
- Reset deletes only `ncmc*` data. Never call `localStorage.clear()`, never enumerate-and-delete databases or caches without the `ncmc` filter. ESLint `no-restricted-properties` blocks `localStorage.clear`, and a unit test greps `src/` for `caches.delete` / `indexedDB.deleteDatabase` call sites and asserts the prefix.
- The service worker scope is the project path, so it cannot control sibling apps.

### 11.6 Export, import, merge, reset, resume
- **Export JSON:** `{ app:'number-chef-monster-cafe', schemaVersion, deviceId, deviceLabel, exportedAt, events, settings, checksum }`; `checksum` = hex SHA-256 (SubtleCrypto) of the serialized `events` and `settings` (D37, D39). Shared through the Web Share API with a file when `navigator.canShare({ files })` allows it; otherwise a `text/plain` share with a `.json` name, or a download link (Android Chrome shares only an allowlisted set of file types). Runs inside a button tap. Import file inputs use a permissive `accept` (a narrow one greys out the file in the iOS Files picker). The hashed text is `JSON.stringify({ events, settings })` of the file's own fields; the file is `number-chef-backup-YYYY-MM-DD.json`, built before the tap so `share()` keeps the tap's activation; closing the share sheet records nothing; a share or download sets `lastBackupAt` (D136).
- **Import — Merge (default, M7):** union by event id; dry-run summary ("adds 42 events from 'iPad', Nov 3–Nov 9; coins 118 → 161"); idempotent; checkbox "also copy settings from this file". **Replace (M3b, D44):** wipes local events and settings, needs a second multiplication prompt, always snapshots first. Validate with zod; reject a checksum mismatch unless confirmed twice. A newer `schemaVersion` is refused, an older one upcast; a summary (source, dates, entries, coins before → after) precedes the prompt; `meta` (deviceId, warm-up flag) is kept; the app restarts at the Splash afterwards; Restore is off while the device runs without saving (IndexedDB failed), since the restart would lose it (D136).
- **Reset (D44):** writes a snapshot, then deletes everything except the `snapshots` store (only `ncmc*` names). It asks *Erase everything on this device?*, then a second multiplication question; `meta` is cleared too (a new deviceId), the service-worker caches and the `?debug` audio-session key are not data and stay, and the app restarts at the Splash (D136). Because merging is union by id, a later merge from an older export or another device can bring reset progress back; the parent Help says so.
- Keeping two devices aligned: export from A, merge into B, export from B, merge into A. The Data tab explains this in three lines.
- **Service resume (D43, D125, D126):** when a service starts and after each completed problem write `resume` = `{svc, seed, config, plan, index, requeues, results, activeMs}`, where `plan` is the planned order list (each order by reference: skill, the ticket as shown, food, stage, monster, requeue state), so a resumed service continues exactly what the child was playing. A row that fails validation or no longer matches the pool (or the monster roster) is not offered. Finishing a service or *Close the café* clears it (D126); a stored service that will not be played on (*Not now*, too old, unplayable) gets its `serviceEnd` if it has none, partial unless every order was served (D125). On boot, **offer** "Continue dinner service?" if the snapshot is < 2 h old (§5.8). The play-time lock clears it (D40). Per device only.

---

## 12. Parent area
**Gate:** tap the Home gear, hold the popup's circle 2 s (D95), then a multiplication question with factors 6–9 × 7–9 (answer by number pad, never spoken). 3 wrong → 30 s lockout; the pad takes no touches and shows no pressed colour while locked (D137). Auto-locks after 1 minute idle (D137) or on leaving. In a window shorter than the gate (a phone browser in landscape with its toolbars) the gate starts at the top and scrolls; nothing is cut off above (D138). Not reachable during a service. Each wrong answer brings a new question; the lockout shows no countdown and holds for the launch even if the gate is closed and reopened; idle is measured on the wall clock over any input in the area; leaving (button or back gesture) returns Home, so every visit asks again; backgrounding alone does not lock, since a file picker or share sheet backgrounds the page (D134). Replace import and Reset each ask a second question (§11.6).

Tier 1 builds it in steps (D36, D44): before M3a the gear (tap, then a 2 s hold on the popup's circle, no gate) and `?debug` both open the playtest tools with the stage/operations picker, sound test and, from the counter-layout build, the basket side (D94, D95, D115); **M3a** adds a minimal Skills list (support level, named and described as in §3.2, and operations — *addition and subtraction* / *addition only* / *subtraction only* — per skill, opened by the gear without a gate), a simple progress list (per dish: support level, services and problems, first-try share, Pip's full help, facts tried of all, facts per box in the tray set and the number set, shown to parents as *Tray confidence* and *Number pad confidence* 0–4 with a short note on how the score moves and why lower scores come up more often (D130); the coin balance; the table on a tablet, and on a phone one card per dish, one per row in portrait and two per row in landscape (inside the notch insets), swapped by CSS media query so rotation swaps them at once (D131, D132); in portrait each Skills row stacks its two dropdowns, D131), the **basket side** after Skills and before Progress (headed "Basket side" with a short description of what it does) and the storage status (D125, D126, D127, D129); the sound and speed tests are not on this screen, only on `?debug` (D133); **M3b** adds the gate and the rest of the minimal area: orders per service, voice/speed/volume, reduced motion, Export, Replace-only import, Reset, and the install help (§11.4); the area reads Skills, Basket side, Shop playtest, Progress, Settings, Data, Storage, Install help, then the build info (D134, D135, D136). **Shop playtest** (D179, D180): *Coins in the jar* sets the balance to a typed number (a `coinAdjust` event); *Send a crate on the next shop visit* records the next crate on that visit without the 45-monster wait or the hold, the pace restarting from then; *Replay the last delivery* shows the last crate arriving again and records nothing; *Deliver every crate now* (two taps) records every crate left. The two next-visit requests live in memory only and are used once. The play-time limit with Start new session / Add time arrives with M12 (D124). The full tab set lands in M7.

Tabs (normal scrolling layout; works in portrait):
1. **Progress** — per-skill stage and services played; fact heatmap (addition/subtraction grids 0–10 colored by box for A1–A4; A5 and up show a per-skill fact list colored by box, D47); "trouble spots" (box 0 after ≥ 3 sightings); **median S0 response time per skill** (from `attempt.ms`; the best sign that a fact moved from counting to recall); last 20 services (date, skill, first-try %, assisted count, minutes); active minutes per day (last 14).
2. **Skills** — hide/show tiles; **support level** (S3–S0, named as in §3.2) and **operations** (addition and subtraction / addition only / subtraction only, D126; A1–A6, B1, B2) per skill (D23, D24, D43); "reset this skill"; **Starting point**: "already knows" toggles (+1, doubles; no +0 toggle, D11).
3. **Settings** — orders per service (4/6/8); **basket side** (right/left, per device, D115); **play-time limit** (Off by default; 5/10/15/20) and, only when on, refill mode with **Start new session** and **Add time** at the top (§6, D27); voice, speed, test; master/SFX/voice volume; reduced motion; child's name (optional, greeting only; phrases degrade if unset); big-text captions (M10); rename monsters (M7) (D47).
4. **Focus list** — up to 30 specific facts or skill ranges (e.g. "8+5", "all 9+x") that mix at 25% weight into services of the skill each fact belongs to. Validated against the generators.
5. **Data** — device label, Export, Import (Merge / Replace, §11.6) with the three-line sync explanation, Back up now, snapshots list (restore), storage persisted/usage, Reset progress (keeps shop), Reset everything (second multiplication prompt; both snapshot first, §11.6), app version/build date, install help (§11.4).

No external links anywhere. "About" is plain text.

---

## 13. Quality gates

### 13.1 Scripts (cross-platform Node; owner is on Windows)
`npm run dev | build | preview | typecheck | lint | test | test:e2e | lint:content | content:table | economy:sim | check`, where `check` = typecheck + lint + test + lint:content. `economy:sim` writes `docs/ECONOMY_SIM.md` (D150). From M13: `audio:todo | audio:build` (§8.4; not part of `check`, since missing clips fall back to TTS).

### 13.2 Content lint (`scripts/lint-content.ts`; fails `check`)
- Every pool problem: recompute the answer with an *independent* evaluator (parse `display` tokens and solve) and compare to `answer`.
- Constraint checks per skill (no crossing/regrouping where promised; bridging really crosses; ranges).
- `spoken` has no digits or symbols, ends with `?`, `.` or `!`, and is ≤ 12 words (both unwrapped and wrapped with each food, §4).
- Unique `factKey`s; pools non-empty; sizes match the §4 table (a drift fails with the new number printed).
- `toTrayTask`/`check` agree with `answer` at all four stages for every pool item.
- Emoji allowlist/version scan of `src/` (§7.1); monster-spec validation (§7.2).
- Every child-facing caption ≤ 8 words; ticket lines ≤ 12 (D70). No easy-reader word list exists; child-facing text stays minimal by convention (D36).

### 13.3 Content review table
`npm run content:table` writes `docs/CONTENT_REVIEW.md`: per skill pool size, 12 deterministic sample problems (ticket tokens, spoken line, tray start/expected at S3 and S1), and each demo's step list. The owner skims it at M2 and M5.

### 13.4 Unit/property tests (Vitest)
Every engine rule in §3, §4, §6, §9 and §11 has a unit test; these MUST exist:
- Generators: 1,000 seeds × every skill, answers valid and ranges respected. `numberToWords` 0–100 exhaustive against a hand-typed table.
- Session builder: determinism from seed and starting state; the §4.1 repeat, balance, new-fact, requeue (position, support, append), length and pool-size rules; resume continues the stored `plan`.
- Fact boxes per outcome and stage (§4.2); operation filter; `skillConfig` last-writer-wins.
- Attempt flow: every §3.4 path (first miss → retry, second → offer, third → demo, "no" then a miss → demo, Help before and after a miss, Peek) and its outcome; PlateCount lines.
- Tray model: every §3.3 rule, and the `check` truth table.
- Event log: `applyEvent` ≡ full `replay`; merge commutative and idempotent, never lowers earned coins or removes owned items; duplicates count once; a resumed or killed service loses no coins; clock skew does not crash replay.
- Storage: migration harness, export→import round trip, checksum, corrupt input rejected, snapshot before import/replace/reset, namespace test (§11.5). Economy sums. Play allowance: §6.5. `toStageCoords` in both orientations with safe-area remap. `engine/` import-purity lint.

### 13.5 E2E (Playwright)
- Projects (full matrix from M2; M1 runs tap in landscape on Chromium plus one WebKit iPad project, with the M0 portrait tap test green throughout, D36, D44): Chromium iPad Pro 11 landscape (1194×834) and Pixel 7 landscape (915×412); WebKit iPad gen 7 landscape (1080×810) and iPhone 13 landscape (844×390); Pixel 7 and iPhone 13 stand in for the family's Pixel 10 Pro and iPhone 17, whose screens are larger (D111); portrait variants (iPad 834×1194, iPhone 390×844) for the rotated stage. `hasTouch: true`. The e2e environment installs **Noto Color Emoji**; emoji appearance is judged only on real devices (D37).
- Playwright has **no touch drag API**: taps use `page.touchscreen.tap`; drag tests dispatch CDP `Input.dispatchTouchEvent` in Chromium only (in rotated portrait from M2). Everything also works by tapping, so most flows test by tap.
- `VITE_E2E=1` builds expose `window.__ncmc` (seed, time scale, fake clock, skill config, state dump); production builds contain no `__ncmc` (test).
- Flows: first run → one full service per track; skill pick → service → Another service repeats the skill → Change dish returns to the menu; parent stage/operations changes reach the next service; wrong → wrong → offer → yes → demo → follow-me (bell pulses, child presses it) → requeue (same monster returns); offer → no → wrong → demo; Help then a wrong serve goes straight to Worked; S0 number pad; tap an item to send it back (both modes); remove-from-end; taken-away row; shop buy/equip persists across reload; parent gate lockout; allowance runs out → wind-down → locked Home → survives reload → parent unlock → no resume offer (D40); export → reset → import; two-context merge; rotated portrait renders and taps/drags land; back gesture shows the break dialog; offline reload; zero external requests; no scroll/zoom on double-tap; tap-target sizes at 844×390.
- `budget.spec.ts` (D113) samples `__ncmc.svgCounts()` every 40 ms through Home, the menu, a full real-time service with a miss, and Results, and fails if any screen's peak passes `SVG_BUDGET` (Chromium iPad Pro 11 and WebKit iPad gen 7).
- `speedtest.spec.ts` runs `?speedtest=quick` (D112); its frame times say nothing about a real device, so it checks only that the test runs, ramps and reports.
- Screenshots at each milestone into `docs/screens/M<n>/`, as built so far: Splash, Home, Menu (both pages), Service at S3/S1/S0 for a frame task, a bridging task mid-demo, a B-track task, Results, Shop, Parent progress, at 1194×834 and 844×390.

### 13.6 PLAYTEST.md (only the owner can judge)
`docs/PLAYTEST.md` keeps the standing checklist (ticket understood unaided, tap vs. drag, bell discoverable, voice lines, requeue/FollowMe pace, tap comfort, unhandled touches, emoji read as one unit, Home Screen install, smoothness, freezes after backgrounding/rotation, silent switch) and a checklist with blank notes per milestone. Anything that needs a real device goes there, never into a claim that it works.

---

## 14. Milestones
Each milestone starts by fixing what the previous playtest found and ends: `npm run check` green, e2e green, screenshots saved, `PLAYTEST.md` updated, **STOP and wait for the owner's playtest feedback**. Hours are indicative; `PLAN.md` holds the authoritative estimate (D36).

### Tier 1 — Playable (guide ≈ 10 h, not a cap, D20, D44): M0, M1, M2, M2b, M3a, M3b
Playtest builds reach the devices when the owner pushes to `main` (the real app, §15). Before the child's real use begins, the parent resets playtest progress once (D44). At the end of M3b the child plays A1–A3 with monsters and sound, progress is saved, and a parent can back it up, restore it and reset it behind the gate. The optional play-time limit is no longer part of Tier 1; it is M12 (D124).

#### M0 — Foundations (≈ 2 h)
Vite/TS/React scaffold, strict TS, ESLint/Prettier, Vitest, Playwright projects, PWA manifest + service worker (`prompt`, `cacheId: 'ncmc'`), Andika, stage scaling, **rotated-stage portrait with `toStageCoords`**, touch hardening incl. back guard, `Storage` interface + memory + IDB skeleton (incl. `meta`), GitHub Actions Pages workflow, test-hook build flag, namespacing lint, production-only CSP with `assetsInlineLimit: 0`. The Git repo already exists.
**Accept:** `check` green; offline reload; no zoom/scroll/long-press menu; in portrait a tap on a rotated control hits the right target and rotating back loses no state; back gesture shows the break dialog; zero external requests; version on the `?debug` screen; ESLint blocks `localStorage.clear`.
**Owner checks:** the Pages URL installs to the Home Screen and launches standalone (D37). **Owner action:** set Pages source to "GitHub Actions".

#### M1 — Core loop vertical slice (≈ 3.5 h)
Started with a static layout mock that the owner approved before any interaction was built (D36; shots in `docs/screens/M1/mock/`, geometry now in `COUNTER`, §5.4). Pure engine: `numberToWords`, rng, A1–A2 generators, `toTrayTask`/`check`, attempt flow; tray + ten-frame UI with tap and drag; ticket; bell; placeholder monster and foods; PlateCount, OfferHelp, CountTogether, Worked, FollowMe for count-on/count-back/doubles/near-double; placeholder Pip as the helper (D90); stages S3–S0 for A1/A2, including the S0 cloche path (D41); the `?debug` stage/operations picker (D44), also opened from the Home gear's hold-to-open popup (D94, D95); TTS v1. `attempt` and `coin` shapes are frozen here.
M1 runs a stand-in service (D66): 6 orders drawn uniformly from the filtered pool with the no-repeat window and no food twice in a row; one placeholder monster; a correct serve plays a skippable ≈ 1.6 s "Yum! Eight!" instead of the eat sequence; no coins shown; after the last order it returns to the menu board; events stay in memory; the A3 tile shows but is inert.
**Accept:** unit tests for generators/tray/check/demos/attempt flow; all four stages playable for A1 and A2; fill-order, remove-from-end and lock rules verified by e2e (Chromium + one WebKit iPad project); no auto-serve; the D89 miss/help paths complete; speech never blocks the flow (`speechSynthesis` stubbed to never fire `end`); 844×390 tap-target assertions.
**Owner playtest:** ticket comprehension, bell, tap vs. drag, speed at S0 versus flash-card pace, take-away tasks.

#### M2 — Café service (≈ 3.25 h)
Service loop (6 monsters), session builder with requeue and per-fact weighting (§4.1–4.2), first-ever warm-up order (§5.4, D47), **six hand-authored monsters** with five expressions and their reactions (§7.2), eat sequence, all SFX, Home + Menu board (tiles for built skills only), Results with tally and Another service / Change dish, hand-authored Pip art, voice lines, **A3 Perfect Ten** (incl. the taken-away row), the answer filling the ticket's blank in green on a correct serve (D96). Coins show in the jar but stay in memory until M3a (D51).
**Accept:** deterministic service from seed; no adjacent repeats; at most 3 new facts per service; each monster renders at all five expressions; eat+react ≤ 4 s and skippable; reduced-motion variant; 4× CPU-throttle run reported (not a gate); full e2e device matrix incl. CDP drag in rotated portrait; first order reached in ≤ 2 taps after Splash (Open the Café, then a tile); content table generated.
**Owner playtest:** monster appeal, voices on all three devices, the green answer on the ticket (D96), service length (sets `lastCustomerMs`/`minServiceMs`), queue cue, smoothness, emoji foods as one unit.

#### M2b — Device speed test (≈ 1.5 h, added by the owner, D112)
The `?speedtest` screen (§2.4), its button in the playtest tools, and `countSvgElements` as the one way to count elements. Tooling only: the child-facing game does not change.
**Accept:** `check` green; unit tests for the smooth rule, the budget and the report; quick-mode e2e on Chromium iPad Pro 11, WebKit iPad gen 7 and WebKit iPhone 13 runs both ramps and reports with zero external requests; Stop ends the run and still reports; the child UI has no link to it.
**Owner playtest:** run the full test from the Home Screen app on the iPad 7th gen (and, for information, the iPhone 17 and Pixel 10 Pro) and send back the shared text. Done 2026-11-12: the iPad result set the budget (D113) and `budget.spec.ts` checks every screen against it.

#### M3a — Persistence and fact boxes (estimate in PLAN.md)
Event log (§11: `attempt`, `coin`, `serviceEnd`, `replay`, stores, migration harness at `schemaVersion: 1`, one snapshot), fact boxes (§4.2), per-skill stage and operations (minimal list via the gear, no gate yet), simple progress list, resume offer.
**Accept:** incremental ≡ full replay; box transitions; coins survive a resume and a killed app; reload mid-service offers resume and continues the stored plan; stage/operations settings change the next service (e2e); migration harness test; storage persisted/estimate shown when available.
**Owner playtest:** progress and coins persist; are the stage/operations knobs right.

#### M3b — Hand-off ready (estimate in PLAN.md)
Parent gate, minimal parent area (§12), Export (checksum, share fallbacks), Replace-only import, Reset (§11.6). The play-time limit moved to M12 (D124).
**Accept:** gate lockout and auto-lock; parent area not reachable during a service; export → reset → import round trip; checksum verified; Reset touches only `ncmc*` data and keeps `snapshots`.
**Owner playtest:** is the gate easy for a grown-up and out of the child's reach; export on each device (share sheet or download), reset, import it back.

### Tier 2 — Bonus features (no cap; any order)
From M13 on, a milestone that adds or changes spoken lines ships them on the TTS fallback and is closed by a **voice pass** after the owner's playtest: the owner records the new clips, `npm run audio:build`, and `audio:todo` reports nothing missing for that milestone's dishes. The next milestone starts after the voice pass (D142).

#### M4a — Coin shop with stand-in art (≈ 3.5 h, D155)
Coin spending and the whole shop working end to end, drawn with labelled placeholder shapes (§7.4): the six M4 slots and their colorways (D148), preview/buy/confirm, equip; `buy`/`equip` events; the starter shelf and delivery crates (§10, §10.1, D151); the `?decor` contact sheet (every M4 entry in place in the café at 1194×834 and 844×390, D156). No new art.
**Accept:** the catalog matches §10 (2,905 coins, 55 paid entries, 4,330 since D191; no bell entry, D159, D177, D185, D186) and `economy:sim` reports the M4 stock lasting about 2 months at the default profile; crate arrival is replay-derived and recorded as a `crate` event when first seen (D154), with `schemaVersion` 2, its migration and fixture test, and a two-device merge test giving the same shelf; a backlog delivers one crate at a time; the hold at 6 unbought works; purchase idempotent and persisted; confirm prevents accidental buys; no code path lowers earned coins; purchases show on the Service screen; the shop counts as play time (not applicable until M12, D161); `?decor` renders every entry.
**Owner playtest:** is the shop easy to use; do buying, previewing and the crate moment feel right; prices and pace.

#### M4b — Shop art (batches, D155, D156)
The real drawings for the M4 slots, in batches that each stop for the owner's review on the `?decor` contact sheet: **batch 0**, the art guide plus one test piece per slot (Polka Dots, Checkerboard, String Lights, Garden window, Flower Vase, Neon OPEN) and the decor lint rules; then **wallpaper + floor**, **lights + window**, **counter-top + wall art**; last, the two **guest monsters** (Spindle, Drizzle, §7.2) with their five expressions, reactions and lines, drawn to the monsters' existing standard.
**Accept:** every M4 entry has real art (no placeholder left on `?decor`); colorway items take their colours from `COLOR_FAMILIES` (`lint:content`, D158); `budget.spec.ts` green with the busiest combination equipped; guests pass the monster validation and appear after the 5th and 15th service.
**Owner playtest:** per batch, on the contact sheet and on the iPad: does it look like one café; is the decor quieter than the monsters and the tray.

#### M5 — Rest of the Little Menu (≈ 3 h)
A0 and A4–A8 generators + demos, two-frame layouts, difficulty orderings for A4–A6 (D43), A5 whole-frame moves and FollowMe past 10 (D47), tiles live.
**Accept:** pool sizes match §4; all demos end in the expected state for every pool item; bridging fills frame 1 first (e2e); content table reviewed; every skill completes a service at each stage in e2e.

#### M6 — Wish Jar (≈ 1 h; was unused since D21, reused by D149)
The child pins one unowned item as a wish; the coin jar on Home and Results shows how full the wish is, and at Results Pip may say a short fixed line about it ("Your wish is getting closer!", "Just a little more for your wish!", "You can get your wish!"). The line never names the item or says an amount, so it needs no clip per item (D153). Changing or clearing the wish is free. Shown on Home and Results only; never a "come back" nag.
**Accept:** the wish survives reload and merge; the fill matches balance ÷ price, full at or above the price; no wish, no meter.

#### M7 — Full parent area and multi-device merge (≈ 2.5 h)
Merge import, device label, Focus list, Starting-point editor, hide/show skills, heatmap, trouble spots, history, snapshot restore, renaming monsters.
**Accept:** merge commutative and idempotent; never lowers earned coins or removes an owned item; duplicates count once; two-context e2e; Focus list validated and mixed at 25%.

#### M8 — Big Menu (≈ 2 h)
Starts with a static layout mock of the tens shelf, ones frame and two bins at 1194×834 and 844×390, approved by the owner before interaction (D47). Then B1–B2: ten-packs, auto-bundle, two-digit numpad, demos, difficulty orderings (D43).
**Accept:** pools match; auto-bundle at ten singles; capacity rules; tens/ones demos verified; screenshots.

#### M9 — Stretch skills (≈ 1.5 h)
B3 generators + layout reuse (B4 stays in the backlog, D47).

#### M10 — Polish and hardening (≈ 1.5 h, and after any playtest round)
Accessibility pass (labels, parent-area tab order, contrast), big-text captions (D47), full e2e matrix, bundle-size report (target < 1.5 MB gz), icon generation, README for deploy and restore. (Recorded voices moved to M13, D139.)
**Accept:** `check` + e2e green on all projects; Lighthouse PWA installable; text contrast ≥ 4.5:1; no console errors; bundle report committed.

#### M11 — Profiles (≈ 1.5–2 h)
Profile picker on Splash/Home, `profileId` on events (migration, D47), per-profile wallet, café and known-facts preset (e.g. a younger sibling limited to A0 with 1–5, D9), export/import per profile.

#### M12 — Play-time limit and lock (≈ 1.75 h; postponed indefinitely by the owner, D124)
Optional play-time limit and lock (§6): the allowance clock (idle pause, flushes), wind-down / last customer, shorter service, grace cap, tip rule, lock clears resume, boot check, locked Home, 60 s cue, refill modes, and in the parent area the limit setting with Start new session / Add time. Needs M3b's gate.
**Accept:** limit off by default (a fresh install never accumulates time, locks or cues); §6.5 when enabled.
**Owner playtest:** limit on (10 min), hand over the iPad, walk away: does it lock, is the ending gentle, is unlocking easy.

#### M13 — Recorded voices for the Little Menu (≈ 4 h agent + the owner's recording; D139–D147)
Four steps, with stops for the owner (detail in PLAN.md §6). **Step 1 (agent):** plumbing (§8.4: `clipPlan` + `PHRASE_SPEAKERS`, `audio:todo`, `audio:build`, `voice.ts`, precache, whole-line fallback) and the `?debug` Voice test page with a short spike script; stop. **Step 2 (owner):** record the spike, build, listen on the iPad: stitched vs one take, one vs three number forms, pair clips vs two clips; the answers become a decision. **Step 3 (agent):** final clip inventory for A1–A3 and numbers 0–20, the full recording script, every speaker wired, the recorded / TTS toggle; stop. **Step 4 (owner, then agent):** record and build the full set; the agent checks it, reports sizes, updates PLAYTEST; stop.
**Accept:** `check` + e2e green; for every phrase and parameter in range, `clipPlan` transcripts join to the phrase text; `audio:todo` reports no missing clip for A1–A3 (lines that are never recorded, D139e, excepted); a missing clip gives whole-line TTS (e2e); a clip that never ends does not block the flow (e2e); clips precached and played offline (Chromium e2e, WAV test set); decoded-audio cache stays under its cap (unit); zero external requests, CSP unchanged; clip sizes reported.
**Owner playtest:** on the iPad (then iPhone and Android): joins acceptable, monsters and Pip sound distinct and friendly, nothing cut off, no clash with the sound effects, voices still work after backgrounding and with the silent switch on.

#### M14 — Deliveries & Themed Sets (D149)
Colorways round 2, four themed sets with their new pieces and set-complete surprises, all delivered by M4's crates (§10.1, D151).
**Accept:** set completion is replay-derived; `economy:sim` with the real catalog still meets the lifespan target.

#### M15 — Monster Wardrobe (D149)
Hats, skins and accessories for all 8 monsters (§10.1), equipped per monster and shown whenever it visits, within the SVG budget (§2.4); delivered by M4's crates (D151).

#### M16 — Monster Album and friendship gifts (D149)
The album pages and the free friendship gifts (§10.1). Story episodes are a later idea.

#### M17 — Treat Time (D149)
The repeatable party treat (§10.1).

#### M18 — Café Staff (D157)
The Staff & pets slot (§10.1): Pip as its free default and five animal staff, each a hand-drawn character (`ART_GUIDE.md` character rules, Pip as the reference) with an idle loop and event reactions (clap on a correct serve, bounce on a delivery), up to 3 out at once; delivered by M4's crates.
**Accept:** staff stay within the SVG budget with 3 out and the busiest decor (§2.4); reactions never block game flow; reduced motion gives still poses; `economy:sim` with the staff wave still meets the lifespan target.

Later ideas, unscheduled: B4 compare (needs a response mechanic), rush-hour mode, monster designer, zero-answer lesson, Mystery Orders (`? − 3 = 5`), regrouping; **garnish choice** after each correct serve (nothing to do with correctness; revisit after the M2 playtest); **monster story episodes** in the album (after M16); **new looks for the serve bell** in a later item drop (it stays a control that is always there, D159).

---

## 15. Deployment (GitHub Pages, D14)
- Project site `https://<user>.github.io/number-chef-monster-cafe/`. On a free plan Pages needs a **public** repo: the code and docs are public, the repo holds no personal data (the child's name lives only in on-device settings), and the docs describe the child generically: no age, sex, school grade or device ownership (D38).
- GitHub Actions (`.github/workflows/deploy.yml`) deploys on push to `main`: checkout → setup-node → `npm ci` → `npm run check` → `npm run build` → upload-pages-artifact → deploy-pages. Pages source = "GitHub Actions" (owner). Claude Code never pushes unless asked.
- Vite `base: './'`; manifest `start_url: './'`, `scope: './'`, `display: standalone`, `orientation: landscape` (iOS ignores it, hence §2.2). **No path-based routing**: screens are in-memory state.
- Pages sends `Cache-Control: max-age=600`, so `index.html` and the service worker can be 10 minutes stale after a deploy. Asset filenames are hashed.
- Updates: `registerType: 'prompt'` (`autoUpdate` would reload under a playing child, D12) with silent activation on cold launch or after 30 s of Home idle (§2, D54); never during a service (e2e: a waiting worker mid-service causes no reload).
- Icons (192, 512, maskable-512, Apple-touch 180) are generated by `scripts/make-icons.ts` from a monster SVG.

---

## 16. Assumptions
Every rule above that the owner did not state directly is a recorded decision (cited `(Dn)`); the owner can veto any of them. US-English voice (chosen per device), emoji foods first, no music, placeholder names for monsters and staff.
