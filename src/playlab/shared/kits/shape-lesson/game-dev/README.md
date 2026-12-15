# My Shapes (shape-lesson kit) — developer notes

> Folder: `src/playlab/shared/kits/shape-lesson/` · Root: `ShapeLessonGame.tsx` (`export function ShapeLessonGame`); cards in `series.tsx`
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The lessons run in the NG shell (`NgShell` in its `guided` layout, `single`). Screens, the NG store,
the round celebration and the star card are documented in
[`../../ng/game-dev/README.md`](../../ng/game-dev/README.md).

## 1. What the child does

Each card is one shape lesson ("My Shapes: Circle", …) set in its own little world. After the NG
title screen and Play, the child goes through six pages, always in this order (`PAGES` in
`ShapeLessonGame.tsx`):

| #   | Page            | Component    | What happens                                                                                                                                                                                                  |
| --- | --------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | MEET            | `MeetPage`   | One big shape breathing in the middle: "This is a circle! Tap it." One tap wins.                                                                                                                              |
| 2   | WHICH ONE?      | `WhichPage`  | Two big shapes (the lesson's and one other). Tap the right one; the wrong one wiggles, says its name and "Try again!", is disabled (`is-missed`), and the right one glows.                                    |
| 3   | TAP THEM ALL    | `AllPage`    | Five shapes scattered over the scene, three of them the lesson's (`ALL_COUNT = 3`, different colours and sizes). Each one found pops into a star counter; a wrong one wiggles, says its name and is disabled. |
| 4   | PUZZLE          | `PuzzlePage` | One piece and two outlines. Drag the piece into its own outline; the wrong outline sends it back with "Try again!" and lights the right one.                                                                  |
| 5   | IN MY WORLD     | `WorldPage`  | Three real things in frames (Fluent pictures), each named in turn; tap the one with the lesson's shape — its outline draws round it in gold.                                                                  |
| 6   | BUILD A PICTURE | `BuildPage`  | A picture missing 2–3 of the lesson's shapes (car wheels, house windows, boat sails, train carriages, night stars). Drag each into any gap; the last one brings the picture alive. Nothing here can be wrong. |

`LESSON_PAGES = 6` rounds per run, then the NG star card (stars from misses on pages 2–5).

### Cards built on the kit

| Card id           | Export (`series.tsx`)                       | Title                | Scene (`MshWorld`) | Colour | Page-6 picture | Store key                  |
| ----------------- | ------------------------------------------- | -------------------- | ------------------ | ------ | -------------- | -------------------------- |
| `shape-circle`    | `ShapeCircleGame` / `ShapeCircleIcon`       | My Shapes: Circle    | park               | red    | car            | `shape-circle-progress`    |
| `shape-square`    | `ShapeSquareGame` / `ShapeSquareIcon`       | My Shapes: Square    | town               | blue   | house          | `shape-square-progress`    |
| `shape-triangle`  | `ShapeTriangleGame` / `ShapeTriangleIcon`   | My Shapes: Triangle  | camp               | green  | boat           | `shape-triangle-progress`  |
| `shape-rectangle` | `ShapeRectangleGame` / `ShapeRectangleIcon` | My Shapes: Rectangle | station            | orange | train          | `shape-rectangle-progress` |
| `shape-star`      | `ShapeStarGame` / `ShapeStarIcon`           | My Shapes: Star      | night              | purple | sky            | `shape-star-progress`      |

No other game imports this kit.

## 2. How it is wired into the portal

| Where                                                                   | What                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:559-600`                                        | five cards `shape-circle`, `shape-square`, `shape-triangle`, `shape-rectangle`, `shape-star` ("My Shapes: …", `category: "cognitive"`).                                                                                                      |
| `src/constants/gameLessons.ts`                                          | not split (each card is already one lesson).                                                                                                                                                                                                 |
| `src/constants/shelfTitles.ts:221-225`                                  | shelf "My Shapes" (`creativity`), the five ids in that order.                                                                                                                                                                                |
| `src/features/super-admin/library/GamePlayer.tsx:148-165`               | each id → its export from `@shared/kits/shape-lesson/series`.                                                                                                                                                                                |
| `src/playlab/shared/constants/howToPlay.ts:664-672`                     | two steps each ("Tap and drag the circles." / "Find circles all around you!"). All five in `GATED_GAMES` (`:964-969`); not in `LESSON_HOME_GAMES`.                                                                                           |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:52`, `:215-219` | `Shape<X>Icon` → `LessonIcon` (inline SVG).                                                                                                                                                                                                  |
| `src/playlab/playlab.css:72`                                            | imports `shared/kits/shape-lesson/styles/shape-lesson.css`.                                                                                                                                                                                  |
| `public/audio/my-shapes/`                                               | 32 MP3s, every `msh-*` clip (all recorded). Other clips: `leo-shape-*` (`public/audio/leo/`), `friends-tap-*`, `friends-is-*` (`public/audio/friends/`), `instr-try-again`, word clips. Pictures via `fluentSrc` (`public/games/fluent3d/`). |

## 3. File map

- `series.tsx` (35) — `makeShapeGame(lesson, storeKey)` and the five card + icon exports.
- `ShapeLessonGame.tsx` (97) — `PAGES`, `LessonRound` (page by round), per-lesson `MODULES` and
  `VOICES`, the `NgShell` call inside `LessonContext.Provider`.
- `constants/lessons.ts` (319) — types, `HUES`, `LESSONS` (all per-lesson data), `GAP_BOX = 88`,
  `LESSON_PAGES = 6`, `ALL_COUNT = 3`, clip id helpers, `VOICE_OF`, `ACCENT`, `moduleOf`,
  `checkLessons`.
- `constants/shapes.ts` — `SHAPE_PATHS` (100 × 100 box) and `SHINE` for the kit's own shape art.
- `components/lessonKit.ts` (120) — `LessonContext`/`useLesson`, `sayNow`, `useOpening`,
  `usePageHand`, `boxClass`, `useMisses`, `useAlive`.
- `components/MeetPage.tsx` (111), `WhichPage.tsx` (159), `AllPage.tsx` (205),
  `PuzzlePage.tsx` (214), `WorldPage.tsx` (164), `BuildPage.tsx` (235) — the six pages.
- `components/ShapeArt.tsx` — `ShapeArt` (glossy sticker), `ShapeHole` (outline/gap),
  `ShapeGlowLine` (gold outline on page 5).
- `components/MshWorld.tsx` (304) — five static scenes: park, town, camp, station, night.
- `components/BuildPicture.tsx` (209) — page 6 pictures: car, house, boat, train, sky.
- `components/Sparkles.tsx` — the sparkle burst on MEET and WHICH ONE?.
- `components/LessonMini.tsx` — the module card miniature (NG `Mini`).
- `components/LessonIcon.tsx` — the Library card picture (inline SVG).
- `styles/shape-lesson.css` (749) — every `msh-` rule.
- `cards/shape-<x>.how-to-play.json` (×5) — each card's two How to Play steps.
  `cards/shape-<x>.new-clips.json` (×5) — the `msh-*` clips each card needed; all are now recorded.

## 4. Architecture

### 4.1 Screen flow

NgShell `single` + `guided`: title screen (one module card, Play, How to Play gate) → rounds 0–5
(one page each) → star card. History buckets and `useGameSession` wiring are NgShell's (NG doc).
`LessonRound` maps `props.round` to `PAGES[round]` (clamped to the last page).

### 4.2 State

Per card: `createModuleStore<LessonId>(storeKey, [lesson], LESSON_PAGES)` (`series.tsx:11`) — NG
fields `screen`, `module`, `round`, `misses`, `best`; persist name = store key; `partialize` best
only; `merge` via `numberMap(best, ids, 1, 3)`.

Per page (local): `useMisses(onMiss)` keeps a page miss count AND tells the shell (stars);
`useOpening` gives `ready` (the opening line has started) and `act()` (the child acted first, cut
the rest of the line); pages keep their own `won`, `missed`, `wiggle`, `found`, `filled` state.

### 4.3 Data model

`constants/lessons.ts`:

- `LessonId = "circle" | "square" | "triangle" | "rectangle" | "star"`; `ShapeId` adds `heart`
  (used as page 2/4's "other" shape for the star).
- `Lesson`: `{ id, gameId, title, scene, hue, which: { other, otherHue, rightLeft },
field: FieldShape[5], puzzle: { wrong, rightFirst }, world: { words[3], answer, turn },
build: { picture, gaps: Gap[2–3] } }`. `field` entries hold the shape, hue, size and two
  positions (`x,y` landscape, `px,py` portrait).
- Clip helpers: `nameClip(s) = leo-shape-<s>`, `tapClip = friends-tap-<s>`,
  `isClip = friends-is-<s>`, `TRY = instr-try-again`, `PUZZLE = msh-puzzle`,
  `meetClip = msh-meet-<s>`, `allClip = msh-all-<s>`, `whichClip = msh-which-<s>`,
  `buildClip = msh-build-<s>`, `wordOf(w)` (word clip or `TRY`), `pictureOf(w)` (`fluentSrc`).
- NgShell inputs: `VOICE_OF(s) = { welcome: "msh-welcome", done: "msh-done-<s>" }`,
  `moduleOf(s)` (name = title, tag "Learn the <s>", accent/edge from `ACCENT`, clip `msh-mode-<s>`).

`checkLessons()` (`lessons.ts:276`) proves: ids match; page 2's other shape differs; page 3 has 5
shapes, 3 of the lesson's, in different colours; page 4's wrong outline differs; page 5's words
are distinct with word clips and pictures and a valid answer; page 6 has 2–3 gaps inside the
400 × 300 picture; no two lessons build the same picture; page 5's answer is not always in one
place. **Nothing in the repo calls it**: run it by hand today (its comment says "run in a test or
the console").

### 4.4 Component tree

```
Shape<X>Game (makeShapeGame)
└─ ShapeLessonGame { lesson, store }
   └─ .apa-game.msh-game.msh-game--<lesson> > LessonContext.Provider(lesson)
      └─ NgShell { title, guided, single, roundCount: 6, voice: VOICES[lesson], store,
                   modules: MODULES[lesson], rounds: ROUNDS (LessonRound for every id),
                   Mini: LessonMini, world: <MshWorld scene={L.scene} /> }
         └─ LessonRound(RoundProps) → MeetPage | WhichPage | AllPage | PuzzlePage | WorldPage | BuildPage
              each: NgStage { … } + useRoundCelebration + TeachingHand (usePageHand)
                    + ShapeArt / ShapeHole / ShapeGlowLine / BuildPicture / Sparkles
```

Pages read their lesson with `useLesson()` (context), not props.

### 4.5 Shared code used

- NG kit: `NgShell`, `NgStage`, `useRoundCelebration`, `createModuleStore`, `RoundProps`,
  `GameVoice`, `ModuleInfo`, `distinct`.
- Hooks: `useIdleHand` (through `usePageHand`), `useQuietHand`, `useDragDrop` (pages 4 and 6),
  `useScheduler`.
- `TeachingHand`; voice `playClip`, `sayAfter`, `playSequence`, `stopVoice`, `clipText`;
  `wordClip`; `fluentSrc`; SFX (`playStarPop`, `playIncorrectSound`, `playPickUpSound`,
  `playChime`, …).

## 5. Round lifecycle

Common to every page:

1. **Opening.** `useOpening([...clips])` waits 400 ms, sets `ready`, says the first clip with
   `sayAfter` (so it queues behind the previous page), then the rest (`onPart` lights page 5's
   pictures as each is named). Any action (`act()`) cuts the rest.
2. **Hint hand.** `usePageHand({ armed, … })` runs `useIdleHand(armed, "<resetKey>#<misses>")` (first
   hint at once, later after 10 s; a miss restarts it) and `useQuietHand` for the route; the page
   renders `<TeachingHand fx fy tx ty />`.
3. **Right.** Star pop / sparkles, `sayNow([...])` (stops anything playing, then plays the line),
   `finish(el)` from `useRoundCelebration` (NG cheer, star, then `onDone` → next page).
4. **Wrong.** Incorrect sound, wiggle, `sayNow([nameClip(other), TRY])` or `playClip(TRY)`,
   `miss()` (page count + shell `onMiss`), the right target glows.

Per page:

- MEET: tap → `playClip(nameClip)` + `finish`. Opening: `msh-meet-<s>`.
- WHICH ONE?: opening `friends-tap-<s>`; right → `friends-is-<s>`; a wrong shape is added to
  `missed` and cannot be tapped again.
- TAP THEM ALL: opening `msh-all-<s>`; each right → name, counter; `ALL_COUNT` found → `finish`.
- PUZZLE: opening `msh-puzzle` with the name; drag with `useDragDrop`; into its own outline →
  name + `finish`; wrong outline → `TRY`, `slideBack`, `miss()`; a tap on the piece says its name.
- IN MY WORLD: opening `msh-which-<s>` then each word; right → word + `friends-is-<s>`; wrong →
  word + `TRY`.
- BUILD: opening `msh-build-<s>`; every piece fits every gap; each → name; last → `alive`, then
  after `ALIVE_MS = 1600` a chime and `finish(picRef)`.

After page 6 NgShell shows the star card and says `msh-done-<s>`.

## 6. Lessons

Not split; each card is one lesson already (`single`). `useGameLesson()` is not read by the kit;
the lesson's identity comes from `series.tsx` and `LessonContext`.

## 7. Audio

- `msh-welcome`, `msh-mode-<s>`, `msh-done-<s>`, `msh-meet-<s>`, `msh-all-<s>`, `msh-which-<s>`,
  `msh-build-<s>`, `msh-puzzle` — `public/audio/my-shapes/` (32 files, all recorded; the
  `cards/*.new-clips.json` lists are historical).
- Shared: `leo-shape-<shape>` (names), `friends-tap-<s>`, `friends-is-<s>`, `instr-try-again`,
  word clips for page 5 (`wordClip(w)`; a missing word falls back to "Try again").
- Cheers through NG's `useRoundCelebration`. No music.

## 8. Styling and layout

`styles/shape-lesson.css` (749 lines), prefix `msh-` (unique). The wrapper is
`.apa-game.msh-game.msh-game--<lesson>` so each lesson can tint itself. Sized in the NG stage's
container units; two container queries: `@container ng (max-height: 520px)` (`:700`, short phones)
and `@container ng (orientation: portrait)` (`:716`, upright — page 3 switches to `px/py`
positions). Tap boxes come from `boxClass(shape)` (`msh-box--rectangle` is wide). Page 6 gap boxes
are positioned inline as % of the 400 × 300 picture (`GAP_BOX`). `LessonIcon` is inline-only
(the Library page does not load `playlab.css`).

## 9. How to extend

**Add a shape lesson (a new card):**

1. Add the id to `LessonId` and `LESSON_IDS`, a full `Lesson` to `LESSONS`, an `ACCENT`, and a path +
   `SHINE` in `constants/shapes.ts` if the shape is new.
2. Add a `SceneId` to `MshWorld` and a `PictureId` to `BuildPicture` if it needs new ones.
3. Add the page/module entries in `ShapeLessonGame.tsx` (`ROUNDS`, `MODULES`, `VOICES`).
4. `series.tsx`: `export const ShapeXGame = makeShapeGame("x", "shape-x-progress")` and an icon.
5. Record `msh-mode-x`, `msh-done-x`, `msh-meet-x`, `msh-all-x`, `msh-which-x`, `msh-build-x`, and
   make sure `leo-shape-x`, `friends-tap-x`, `friends-is-x` exist.
6. Wire the card: `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (+ `GATED_GAMES`),
   `shelfTitles.ts` "My Shapes", `cards/shape-x.how-to-play.json`.
7. Run `checkLessons()` by hand — nothing runs it today — and expect `[]`.

**Change a page's content:** edit that lesson's `which`, `field`, `puzzle`, `world` or `build` in
`LESSONS`; a page-5 word needs a word clip and a Fluent picture; page-6 gaps must stay inside the
picture. Re-run `checkLessons()` by hand.

**Add or reorder a page:** change `PAGES` and `LESSON_PAGES` together (the store's round count
comes from `LESSON_PAGES`).

Keep in sync: `LESSONS` ↔ `checkLessons` ↔ clips ↔ `ShapeLessonGame` records ↔ `series.tsx` ↔
`cards/*.how-to-play.json` ↔ `howToPlay.ts`.

## 10. Gotchas

- Pages get the lesson from `LessonContext`; rendering a page outside `ShapeLessonGame` silently uses
  the default `"circle"`.
- `sayNow` stops the voice first (a reaction must not wait behind the opening line); `useOpening`
  uses `sayAfter` (it must wait for the last page's line). Swapping them breaks the pacing.
- `usePageHand`'s reset key includes `misses`, so each miss restarts the 10-second hint wait.
- The kit has its own `HUES`, `SHAPE_PATHS` and `ShapeArt`; they are not the shared
  `@shared/art/shapes` ones used by Shapes & Pictures and Rainbow Shapes. Colours and outlines can
  differ between those games.
- `WhichPage`'s header says the right shape pulses "after two misses", but with one wrong shape that
  is crossed out after one miss, `misses` never passes 1 (see section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/shape-lesson/constants/lessons.ts:276` — `checkLessons()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `lessons.ts:28 LESSON_IDS`, `lessons.ts:53 FieldShape`, `lessons.ts:64 Gap`, `lessons.ts:255 ACCENT`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (10 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 2 copies: `src/playlab/shared/kits/shape-lesson/components/PuzzlePage.tsx:48-60` · `src/playlab/shared/kits/shape-lesson/components/WhichPage.tsx:54-66`

<!-- /AUTO:DEAD-CODE -->

- `checkLessons` (`src/playlab/shared/kits/shape-lesson/constants/lessons.ts:276`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `src/playlab/shared/kits/shape-lesson/components/WhichPage.tsx:132` and `:148` — the `misses > 1`
  classes (`is-big`, `is-pulse`) can never apply: the only wrong shape is locked after one miss.
  Low. Remove them or allow a second miss.
- `src/playlab/shared/kits/shape-lesson/components/BuildPage.tsx:51`, `:96` — `useAlive()` guard inside
  a `useScheduler` callback; the scheduler already clears its timers on unmount. Low. Drop it.

### Duplication

- `src/playlab/shared/kits/shape-lesson/constants/lessons.ts:255-261` — `ACCENT` repeats the
  `HUES` values of each lesson's `hue`. Low. Derive it: `HUES[LESSONS[s].hue]`.
- `src/playlab/shared/kits/shape-lesson/constants/shapes.ts` — a second set of shape paths beside
  `src/playlab/shared/art/shapes/shapes.ts` (different box size). Low. Decide on one shape library.
- `src/playlab/shared/kits/shape-lesson/components/LessonIcon.tsx:52-63` — redraws the `ShapeArt`
  sticker (edge, white rim, fill) by hand. Low. Reuse `ShapeArt` (it is inline SVG).
- The six pages repeat the same setup (cast, `useRoundCelebration`, `NgStage`, `useOpening`,
  `usePageHand`, `TeachingHand`). Low. A `useLessonPage()` hook could return the common pieces.

### Oversized / mixed responsibilities

None worth splitting; the biggest files (`shape-lesson.css` 749, `lessons.ts` 319, `MshWorld.tsx` 304)
are data or drawing.

### Security

None found. Client-only; the NG store validates persisted stars.

### Other issues noticed

- `src/playlab/shared/kits/shape-lesson/components/PuzzlePage.tsx:88-92` — a drop on the wrong outline
  slides the piece back but the wrong outline is not crossed out and can be tried again (GAME_DEV
  "wrong answers" rule). Low. Mark the wrong outline after a miss.
