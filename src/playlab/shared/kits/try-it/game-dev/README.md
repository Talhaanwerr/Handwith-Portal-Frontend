# Try It! (try-it kit) — developer notes

> Folder: `src/playlab/shared/kits/try-it/` · Root: `series.tsx` (`TryItFloatGame`, `TryItRollGame`) → `components/TryItShell.tsx` (`export function makeTryIt`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` (`NgShell`, `NgStage`,
> `createModuleStore`, `usePlayPage`, break and star cards). It is built on **Our World**: its data
> is an Our World lesson and its SORT page, frame, cards and place signs are Our World's
> (`../../our-world/game-dev/README.md`). The park and teaching hand are First Words'
> (`../../word-lesson/game-dev/README.md`).

## 1. What the child does

Two "guess, then watch" science lessons, each its own Library **series card**. A lesson has two
**outcomes** (float / sink, roll / stay) and eight things, four for each outcome. A small child
figure (`/games/asset/kid.svg`) stands in the corner of every page and jumps when the page is won.

| Page                   | Component              | What the child does                                                                                                                                                                                                                                                                                      |
| ---------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WATCH (round 0)        | `WatchPage`            | Nothing to tap. "Watch!"; the first outcome's demo thing (its `sign`) runs on the rig, its word lights up and "It floats!" is said; then the second. The page wins itself.                                                                                                                               |
| TEST (rounds 1–4, 6–9) | `TestPage`             | One thing on the rig: its name, then "Will it float or sink?". Two word buttons ("Float" / "Sink"); the child taps a guess, the rig runs for 1.9 s, the true word lights (the other dims) and "It floats!" / "It sinks!" is said. A right guess adds a star pop and a burst. The page is won either way. |
| SORT (rounds 5, 10)    | Our World's `SortPage` | The four things just tested and two bins labelled with the words: drag each to what it did (Our World's SORT rules: wrong drop slides home with "Try again!", the right bin glows after a miss).                                                                                                         |

Run: `ROUNDS = 11` = 1 demo + 2 × (4 tests + 1 sort) (`BLOCK = 5`). One break card after the first
sort (`BREAK_AFTER = 6`). Stars 3 / 2 (1–3 misses) / 1 — and a wrong TEST guess counts as a miss
(section 11).

### The two series cards

| Card id        | Title                 | Export                              | Outcome 0 (`key`, label, demo sign, things)   | Outcome 1                                      | Store key               |
| -------------- | --------------------- | ----------------------------------- | --------------------------------------------- | ---------------------------------------------- | ----------------------- |
| `try-it-float` | Try It! Float or Sink | `TryItFloatGame` / `TryItFloatIcon` | `floats`, "Float", ship: duck ball leaf log   | `sinks`, "Sink", shell: key spoon anchor gem   | `try-it-float-progress` |
| `try-it-roll`  | Try It! Roll or Stay  | `TryItRollGame` / `TryItRollIcon`   | `rolls`, "Roll", lemon: ball orange can apple | `stays`, "Stay", house: box cube shoe envelope | `try-it-roll-progress`  |

Each card: `makeTryIt("<id>")` + `<TryItIcon id="<id>" />`. No other kit imports this one.

## 2. How it is wired into the portal

| Where                                                                | What                                                                                                                              |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:864-882`                                     | Two cards, `category: "cognitive"`, shown. Titles also in `LESSONS[id].title`.                                                    |
| `src/constants/gameLessons.ts`                                       | not split                                                                                                                         |
| `src/constants/shelfTitles.ts`                                       | none                                                                                                                              |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:634-638`   | `GAME_SERIES` "Try It!" (category `world`)                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx:242-251`            | `"try-it-float"` / `"try-it-roll"` → `@shared/kits/try-it/series` `.TryItFloatGame` / `.TryItRollGame`                            |
| `src/playlab/shared/constants/howToPlay.ts:835-836`                  | Both: "Guess what will happen, then watch." / "Then drag each thing to what it did."                                              |
| `howToPlay.ts:1014-1015`                                             | Both in `GATED_GAMES`; not in `LESSON_HOME_GAMES`                                                                                 |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:92, 249-250` | `TryItFloatIcon`, `TryItRollIcon` from `series.tsx`                                                                               |
| `src/playlab/playlab.css:78`                                         | `@import "./shared/kits/try-it/styles/try-it.css";` (after `our-world.css` at :76, which it builds on)                            |
| `public/audio/try-it/`                                               | 11 MP3s                                                                                                                           |
| pictures                                                             | `fluentSrc` (Fluent 3D, `public/games/fluent3d/`) via Our World's `Pic`/`picOf`; `public/games/asset/kid.svg` (the corner figure) |

## 3. File map

| File                                      | Purpose                                                                                                                                            |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `series.tsx`                              | The two cards.                                                                                                                                     |
| `components/TryItShell.tsx` (101)         | `TriMini` (home card: one thing per outcome), `makeTryIt(id)`, `TryItIcon` (Library card, inline SVG with a question mark).                        |
| `components/TriRounds.tsx` (229)          | Timings, `HELPERS` (empty), `Rig` (the experiment), `WatchPage`, `TestPage`, `makeRound(id)` (WATCH / TEST / Our World's `SortPage`).              |
| `constants/rounds.ts` (160)               | `ModuleId`, `Lesson` (= Our World `Lesson` + `ask`), `outcome()`, `LESSONS`, `MODULES`, `WATCH`, `ROUNDS`, `BREAK_AFTER`, `pageOf`, `checkRounds`. |
| `styles/try-it.css` (218)                 | `tri-` rules (rig, the two experiments, guess buttons) plus overrides of Our World's `owd-` classes under `.tri-play`.                             |
| `NEW-CLIPS.json`                          | Notes: 11 clips. All recorded.                                                                                                                     |
| `cards/try-it-<id>.how-to-play.json` (×2) | Notes: How to Play lines.                                                                                                                          |

## 4. Architecture

### 4.1 Screen flow

NgShell's: `home` (single Play card) → How to Play (gated) → `play` rounds 0–10, a break card after
round index 5 (the first SORT) → `complete`. Buckets `"menu"` / `"play"`. Pages remount per round.

### 4.2 State

`createModuleStore("try-it-<id>-progress", [id], ROUNDS)` (TryItShell.tsx:44): NgShell
fields/actions; persists `{ best }`, `merge` = `numberMap(best, [id], 1, 3)`, no `version`.

Local: `WatchPage` `show = { k, ran, lit }` (which outcome is on the rig, has it run, which word
is lit); `TestPage` `guess` (null until tapped), `known` (truth shown), `timer` ref (cleared on
unmount). SORT keeps Our World's `SortPage` state.

### 4.3 Data model

`LESSONS: Record<ModuleId, Lesson>` (`rounds.ts:58`). `Lesson extends` Our World's `Lesson`
(`title`, `tag`, `accent`, `edge`, `places`) and adds `ask` (the question clip). Each place is
built by `outcome(key, label, sign, accent, edge, things)` (`rounds.ts:44`), which sets the two
optional Our World `Place` fields: `label` (the word on the button and bin, shown instead of a
sign picture) and `clip: "tri-is-<key>"` (said instead of `owd-place-<key>`). `sign` is the
demo thing for WATCH, never one of the eight.

`pageOf(l, round)` (`rounds.ts:103`) → `{ demo, half, item }`: round 0 is the demo; then
`r = round - 1`, `half = floor(r / 5) % 2`, `k = r % 5`; `k < 4` → `item = sortItems(l, half)[k]`
(Our World's SORT order, so the tests are exactly the four things the following SORT asks for);
`k = 4` → `item = null` (SORT).

**Self-check:** `checkRounds(has = () => true)` (`rounds.ts:115`) — things distinct, every outcome has
a word, a pictured demo sign that is not one of the things, the two words differ, every thing
pictured and recorded, the demo first, SORT exactly every fifth round, all eight tested once, the
SORT answers not alternating and two of each, the two halves opening with different answers. Clip
checks (`tri-watch`, `ask`, `tri-mode-<id>`, `tri-is-<key>`) only mean something when a real `has` is
passed. **Not called anywhere; run it by hand today.**

### 4.4 Component tree

```
TryItFloatGame = makeTryIt("float")
└─ TryItLesson                         div.apa-game.owd-game.tri-game
   └─ NgShell {title, guided, single, roundCount=11, breakEvery=6, voice, store, modules=[id],
               rounds={id: makeRound(id)}, Mini=TriMini, world=<LessonWorld scene="park"/>}
      └─ TriRound (pageOf) → WatchPage | TestPage | SortPage {cls "tri-play", kid}
         └─ Our World Frame {page "test" (WATCH and TEST) / "sort", rp {cls "tri-play", kid: true}}
              → NgStage {playClass "owd-play owd-play--test tri-play", world <LessonWorld park/>}
              ├─ img.owd-kid
              └─ div.owd-board › Rig (div.tri-rig.tri-rig--<id>.is-a|is-b) + div.tri-guesses (PlaceSign…)
```

### 4.5 Shared code used

Our World kit: `Frame`, `ENTER`, `Pic`, `PlaceSign`, `SortPage`, `castOf` (`OwdRounds.tsx`),
`placeClip`, `sayOf`, `sortItems`, `Item`, `Lesson`, `Place` (`our-world/constants/rounds.ts`) and the
`owd-` CSS. NgShell kit: `NgShell`, `createModuleStore`, `usePlayPage`, `RoundProps`. Also `LessonWorld`
(word-lesson), `wait` (`shared/utils/wait`), `cssVars`, `fluentSrc`, `wordClip`, `voice` (`playClip`,
`clipText`), `sfx` (`playStarPop`, `playPickUpSound`).

## 5. Round lifecycle

1. `TriRound` asks `pageOf`. Each page calls `usePlayPage` (cheer seed `round + 6`); intros:
   WATCH `[tri-watch]`; TEST `[<thing's word clip>, tri-ask-<id>]`; SORT `[owd-sort]`.
2. **WATCH** (`TriRounds.tsx:94-116`): an async effect with a local `live` flag — wait 1500 ms; for
   each outcome k: put its sign on the rig, wait (0 / 900 ms), run it (`is-a` / `is-b`), wait 1900 ms,
   light word k, star pop, `await playClip(tri-is-<key>)`, wait 900 ms; then `finish(rig)`. No hand.
3. **TEST tap** (`TriRounds.tsx:169-186`): ignored once a guess exists. `act()`, mark the guess, pick-up
   sound, start the rig animation (the rig runs the TRUE outcome at once). After `TEST_MS` (1900):
   `known`, say `tri-is-<key>`; right → star pop + burst; wrong → `onMiss()`; then `finish(rig)`.
   No hand (`hand={null}`), no "Try again!".
4. **SORT**: Our World's page with `cls="tri-play"` and `kid`; bins show the label words; a bin tap
   says `tri-is-<key>`; the hand and misses work as in Our World.
5. `finish` → cheer, `onDone` after 2800 ms + cheer clip → `advance`; break after round index 5;
   `complete` at 11 → stars → `record`.

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

| Clip                                          | Where                     | Text                                                              |
| --------------------------------------------- | ------------------------- | ----------------------------------------------------------------- |
| `tri-welcome`, `tri-done`                     | `public/audio/try-it/`    | "Try It!", "You are a little scientist!"                          |
| `tri-mode-float`, `tri-mode-roll`             | same                      | "Float or sink? Let's find out!", "Roll or stay? Let's find out!" |
| `tri-ask-float`, `tri-ask-roll`               | same                      | "Will it float or sink?", "Will it roll or stay?"                 |
| `tri-is-floats`, `-sinks`, `-rolls`, `-stays` | same                      | "It floats!" … (also the button/bin `aria-label` fallback)        |
| `tri-watch`                                   | same                      | "Watch!"                                                          |
| `owd-sort`                                    | `public/audio/our-world/` | SORT's line                                                       |
| thing names                                   | `wordClip`                | all 16 things recorded                                            |
| `instr-try-again`, `instr-watch-carefully`    | shared                    | SORT only                                                         |

All recorded. SFX: `playStarPop`, `playPickUpSound`, `playCorrectSound` (cheer), `playIncorrectSound`
(SORT misses only; TEST's `onMiss` is silent).

## 8. Styling and layout

- `styles/try-it.css`, prefix `tri-`. The page class is `owd-play owd-play--test tri-play` (WATCH and
  TEST use Our World's `Frame` with page `"test"`), so Our World's `owd-` rules apply and
  `try-it.css` overrides some of them under `.tri-play` (board gap, `.owd-place-name` size, `.owd-bin`).
- Sizes: `--tri-w: min(56cqw, 92cqh)`, `--tri-h: 44cqh`, `--tri-thing: min(17cqh, 12cqw)`.
- Rig (css:16): `.tri-set` (water / hill) and `.tri-front` layers; the thing is `.tri-thing`.
  Float: `tri-float` / `tri-sink` 1.8 s; roll: `tri-roll` 1.7 s / `tri-rock` 1.2 s × 2.
  `is-a` = outcome 0, `is-b` = outcome 1. Transforms only.
- Guess buttons (css:132): `.tri-guess` (`.is-open` nudges, `.is-mine`, `.is-true` glow,
  `.is-off` dims the sign).
- `@container ng (max-height: 520px)` (css:195), `@container ng (orientation: portrait)` (css:205).
- The `.owd-kid` corner figure is styled in `our-world.css` (css:198).

## 9. How to extend

**Change a lesson's things.** Edit `LESSONS` in `constants/rounds.ts`. Each thing needs a Fluent
picture and a `wordClip`, and must really do what its outcome says (the rig always shows the
outcome from data). The order inside each list matters: `sortItems` picks things `[0,1]` for half 0
and `[2,3]` for half 1, and the check wants SORT answers that do not alternate. Run
`checkRounds(has)` by hand (pass a manifest lookup).

**Add an experiment / card.** Add the id to `ModuleId` + `MODULE_IDS`, a `LESSONS` entry with two
`outcome(...)` places and an `ask` clip; record `tri-mode-<id>`, `tri-ask-<id>` and `tri-is-<key>` for
both outcomes (manifest + `public/audio/try-it/` + `NEW-CLIPS.json`). Add the rig: CSS for
`.tri-rig--<id> .tri-set` / `.tri-front` / `.tri-thing` and the `is-a` / `is-b` animations (keep them
under `TEST_MS` = 1900 ms or the truth is said before the motion ends). If the rig needs extra
pictures, `HELPERS[id]` renders them as `.tri-help` images. Then two lines in `series.tsx` and the
wiring: `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (lines + `GATED_GAMES`),
`cards/<id>.how-to-play.json`, `ContentLibraryAdmin.tsx` `GAME_SERIES` "Try It!".

**Change the run.** `BLOCK`, `ROUNDS`, `BREAK_AFTER`, `pageOf` (and the check's "SORT every fifth
round" rule).

**Timings.** `TEST_MS = 1900`, `WATCH_IN_MS = 1500`, `WATCH_REST_MS = 900` (`TriRounds.tsx:30-33`).

## 10. Gotchas

- **Changing Our World changes Try It!.** `SortPage`, `Frame`, `PlaceSign`, `sortItems`, `Place` and the
  `owd-` CSS are shared; check both kits after editing Our World.
- **`label` and `clip` are what make the signs words.** Without `label`, `PlaceSign` would show a
  picture of `sign` and the `owd-place-<key>` text.
- **The rig shows the truth, not the guess.** `Rig ran={guess === null ? null : item.place}`.
- **WATCH and TEST have no teaching hand** (`hand={null}`); only SORT has one.
- **`ball` is in both lessons** (floats, rolls) — fine, lessons are separate, but keep things unique
  within one lesson (cards are keyed by thing).
- The Library page imports `series.tsx`, which creates both stores (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/try-it/constants/rounds.ts:115` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:31 MODULE_IDS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (3 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/TriRounds.tsx:35-39` — `HELPERS` is `{ float: [], roll: [] }`, so the map at
  `TriRounds.tsx:66-69` never renders anything, and `.tri-help` (`styles/try-it.css:40-47`) styles
  nothing. Its comment ("the wind's face, the water and sun") describes experiments that are gone.
  Fix: remove `HELPERS`, the map and the CSS, or keep them only if a new rig will use them.
- `styles/try-it.css:2` — the header says "four experiments"; there are two.
- `checkRounds` (`constants/rounds.ts:115`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test. Its `has` defaults to `() => true`, so the
  clip checks pass trivially when it is run without an argument.

### Duplication

- `makeTryIt` (`TryItShell.tsx:42-66`) is the same single-lesson factory as `makeWordBuilder`,
  `makeRainbowWords`, `makeOurWorld`, `makeStickerStudio`. Fix: one factory in the NgShell kit.
- `TriMini` (`TryItShell.tsx:20-31`) is a copy of Our World's `OwdMini` (`our-world/components/OurWorldShell.tsx:19`)
  without its empty-`src` guard. Fix: export `OwdMini` and reuse it.
- `TryItIcon` (`TryItShell.tsx:71`) re-implements `Diorama` (`shared/components/icons/IconParts.tsx:13`).

### Oversized / mixed responsibilities

- `series.tsx` → `GameSceneIcons.tsx`: the icons live in `TryItShell.tsx` next to `makeTryIt`, so every
  Library page creates both stores and bundles the pages (and Our World's). Fix: icons in their own module.
- `WatchPage` (`TriRounds.tsx:84-145`) runs a timed script with `wait()` in an effect; fine at this
  size, but a second demo style would want the script as data.

### Security

None found. No HTML injection, URL input or fetches; persisted data is validated `best` stars only.

### Other issues noticed

- **A wrong guess lowers the stars**, against the kit's own rule. `constants/rounds.ts:5-6` says "A
  wrong guess is never a mistake here: finding out is the point" and the `TestPage` comment
  (`TriRounds.tsx:147-151`) says a wrong guess "only skips the confetti", but `TriRounds.tsx:181` calls
  `onMiss()` (NgShell's store `miss`, `NgShell.tsx:194`), and `starsFor` turns misses into fewer stars
  on the star card (`starsFor`, `shared/kits/ng/constants/kit.ts:34`): one wrong guess out of eight
  caps the run at 2 stars, four wrong guesses at 1. Fix: drop
  the `onMiss()` call (keep the skipped confetti), or change the comments if fewer stars is intended.
- `TriMini` (`TryItShell.tsx:26`) and `TryItIcon` (`TryItShell.tsx:84`) pass `fluentSrc(...) ?? ""` as
  `src` / `href`; every thing has a picture today, but a missing one would render an empty `src`.
