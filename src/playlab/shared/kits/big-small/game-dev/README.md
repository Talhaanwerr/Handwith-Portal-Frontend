# Big and Small (series kit) — developer notes

> Folder: `src/playlab/shared/kits/big-small/` · Root: `series.tsx` (`BigSmallAnimalsGame`, `BigSmallFoodGame`, `BigSmallToysGame` = `makeBigSmall(key)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the toddler base kit: see `../tot-kit/game-dev/README.md` (shell, store, `useTapOne`,
round lifecycle). This doc covers only what Big and Small adds.

## 1. What the child does

The child sees one picture at two or three sizes and taps the big one or the small one. There
are no words to read, and a wrong tap only wiggles.

Every run has 6 pages (`ROUNDS = 1 + PAGES.length`, `constants/rounds.ts:89`):

- **Page 0, the demo (`WatchPage`).** The first picture stands big on the left and small on the
  right (`DEMO_SIZES = [1, 0.5]`).
  - Each in turn bounces, and the word "Big!" then "Small!" appears under it while the line
    plays.
  - Nothing to tap: the page wins itself.
- **Pages 1–5, the ask pages (`AskPage`).** Each uses the next picture of the lesson
  (`things[k]`). Sizes and what is asked (`PAGES`, `rounds.ts:81–87`):
  1. big of `[0.5, 1]`
  2. small of `[0.5, 1]`
  3. small of `[1, 0.45, 0.7]`
  4. big of `[0.7, 0.45, 1]`
  5. big of `[1, 0.7, 0.45]`
  - The right seat moves 1, 0, 1, 2, 0.
- **End.** The star card. Stars drop with misses (`starsFor`).

Lessons (one Library card each, `LESSONS`, `rounds.ts:33`):

| Card id             | Title                  | Scene     | Things (`things[0..4]`)            |
| ------------------- | ---------------------- | --------- | ---------------------------------- |
| `big-small-animals` | Big and Small: Animals | `barn`    | elephant, bear, cat, duck, cow     |
| `big-small-food`    | Big and Small: Food    | `kitchen` | apple, cake, banana, pizza, orange |
| `big-small-toys`    | Big and Small: Toys    | `living`  | ball, robot, drum, toys, kite      |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | `big-small-animals` (937), `big-small-food` (946), `big-small-toys` (955); `category: "cognitive"`, shown                                  |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                  |
| `src/constants/shelfTitles.ts`                           | none; the section is `GAME_SERIES` "Big and Small" (category `thinking`) in `src/features/super-admin/library/ContentLibraryAdmin.tsx:650` |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 282, 287, 292: `big-small-*` → `BigSmall{Animals,Food,Toys}Game` from `@shared/kits/big-small/series`                                |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 843–845: "Look at the pictures." / "Tap the big one or the small one."; in `GATED_GAMES` (993–995), not in `LESSON_HOME_GAMES`       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import ends line 103; map 257–259 → `BigSmall{Animals,Food,Toys}Icon` (first thing, drawn big and small)                                   |
| `src/playlab/playlab.css`                                | none of its own; styles are in `tot-kit/styles/tot.css` (imported line 79)                                                                 |
| `public/games/fluent3d/`                                 | all pictures                                                                                                                               |
| `public/audio/`                                          | none: no `big-small` folder (see section 7)                                                                                                |

## 3. File map

- `series.tsx` (18 lines): the three card exports, two lines each.
- `constants/rounds.ts` (135 lines): the data and logic.
  - Data: `ModuleId`, `MODULE_IDS`, `VOICE`, `Lesson`, `LESSONS`, `MODULES`, `PAGES`, `ROUNDS`
    and `DEMO_SIZES`.
  - Clip ids: `WATCH`, `WORD`, `ASK` and `TRY`.
  - Logic: `pageOf` and `checkRounds`.
- `components/BigSmall.tsx` (194 lines): the components.
  - `roomOf`, `Sized`, `WatchPage` and `AskPage`.
  - `makeBigSmall(id)` and `BigSmallIcon`.
- `NEW-CLIPS.json`: the 10 lines still to record.
- `cards/big-small-{animals,food,toys}.how-to-play.json`: How to Play notes for each card.

## 4. Architecture

### 4.1 Screen flow

The flow is the tot-kit / `NgShell` one: `home → play (6 pages) → complete`. Big and Small adds
one thing. The page component is chosen per round inside `makeBigSmall`'s `Round`:

- `pageOf(lesson, round)` returns `null` for round 0, which renders `WatchPage`.
- Otherwise it renders `AskPage` with the page's data.

### 4.2 State

- Store: `createModuleStore("big-small-<id>-progress", [id], 6)` (made in `makeLessonGame`).
  Fields, `persist`, `partialize` and `merge` are described in the tot-kit doc.
- Local state in `WatchPage`: `named` (0–2: how many words are shown, and which picture
  bounces) and `rowRef` (the celebration target).
- Local state in `AskPage`: `useTapOne` (`found`, `wiggle`, `refs`, `hand`, `hint`).

### 4.3 Data model

- `Lesson`: `{ title, tag, accent, edge, scene: "barn" | "kitchen" | "living", things: [5] }`.
  `things[0]` is the demo's picture and also the first ask page's.
- `PAGES`: 5 entries of `{ ask: "big" | "small", sizes: number[] }`. A size is a scale factor;
  1 means full seat size.
- `pageOf(l, round)` (`rounds.ts:95`) returns `{ thing, ask, sizes, answer }`, where `answer` is
  the index of the largest size (for "big") or the smallest (for "small").
- `checkRounds(has)` (`rounds.ts:107`) checks:
  - every line exists;
  - no two seats on a page are the same size, one seat is full size, and none is under 0.45;
  - every thing has a picture, and the demo is first;
  - the right seat moves on every page.

  **It has no caller in the repo**, so the check must be run by hand today.

### 4.4 Component tree

```
BigSmall<Key>Game = makeBigSmall(key) → makeLessonGame(...) → NgShell
  Round(props)
    ├─ WatchPage  → Frame page="watch" (hand = null)
    │     .tot-row.bgs-row > span.bgs-seat × 2 > Sized(thing, size, "is-named") + span.bgs-word(.is-on)
    └─ AskPage    → Frame page="ask" (hand from useTapOne)
          .tot-row.bgs-row > motion.button.bgs-seat × 2–3 > span.owd-wiggle (key = wiggle count)
                                                            > Sized(cls "is-named" | "tot-pulse")
```

`Sized` sets `--bgs-size` with `cssVars`; the CSS scales the picture with it.

### 4.5 Shared code used

- tot-kit: `makeLessonGame`, `useTapOne`, `TotPic`, `TotIcon`.
- `ng` kit: `usePlayPage`, `RoundProps`.
- our-world: `Frame`, `castOf`, `ENTER`.
- word-lesson: `LessonWorld` scenes.
- Other shared code:
  - `shared/styles/cssVars`.
  - `shared/utils/wait`: the demo's timers.
  - `shared/audio/voice`: `playClip`, `playSequence`, `clipText`.
  - `shared/audio/sfx`: `playStarPop`.

## 5. Round lifecycle

**Page 0 (`WatchPage`, `BigSmall.tsx:51–104`).**

1. The intro `[WATCH]` ("Look! Big and small.") is played by `usePlayPage` after 400 ms.
2. An async effect waits a fixed `wait(2200)`. Then for each of the two seats it:
   - sets `named`;
   - calls `playStarPop()` and `await playClip(WORD.big | WORD.small)`;
   - then `wait(900)`.
3. Then `finish(rowRef.current)`. The cheer plays and the round advances after `ROUND_MS`.
4. A `live` flag stops the loop if the page unmounts. There is no hand on this page.

**Pages 1–5 (`AskPage`, `BigSmall.tsx:107–166`).**

1. The intro `[ASK[ask]]` ("Tap the big one!" / "Tap the small one!") plays after 400 ms.
2. `useTapOne` arms the hand on the right seat.
3. A right tap:
   - `playStarPop` (from the kit), then `playClip(WORD[ask])` ("Big!" / "Small!");
   - `burst(el)`, then `finish(el)`;
   - the right picture gets `is-named` (it bounces).
4. A wrong tap:
   - the seat wiggles;
   - `p.miss()` plays the incorrect sound and counts the miss;
   - `playSequence([TRY, ASK[ask]], 200)` replays the question.
5. From the first miss the right picture gets `tot-pulse`.

After page 5 the star card shows and `record` saves the best stars.

## 6. Lessons (split games only)

Not applicable. Each card is one lesson and is not in `gameLessons.ts`.

## 7. Audio

Lines (`constants/rounds.ts` and `VOICE`), all in `src/playlab/shared/audio/manifest.json` with
`speakUntilRecorded` and listed in `NEW-CLIPS.json`:

| Clip id                                                | Text                                     |
| ------------------------------------------------------ | ---------------------------------------- |
| `bgs-welcome`                                          | Big and Small!                           |
| `bgs-done`                                             | You know big and small!                  |
| `bgs-mode-animals` / `bgs-mode-food` / `bgs-mode-toys` | lesson intro lines (in `NEW-CLIPS.json`) |
| `bgs-watch`                                            | Look! Big and small.                     |
| `bgs-big` / `bgs-small`                                | Big! / Small!                            |
| `bgs-ask-big` / `bgs-ask-small`                        | Tap the big one! / Tap the small one!    |

- **Unrecorded.** All 10 are unrecorded. There is no `public/audio/big-small/` folder, so browser
  speech reads them.
- **Shared clips.**
  - `instr-try-again` (wrong tap).
  - `instr-watch-carefully` (played by `usePageHand` when the hand shows on a later page).
- **Object names.** Big and Small never says the object's name, so it does not use `wordClip`.
- **SFX.** `playStarPop` (demo bounce and right tap), plus the correct and incorrect sounds from
  the `ng` kit.
- **Word labels.** The `clipText(WORD[...])` text, with "!" removed, is used for the on-screen
  word labels on the demo.

## 8. Styling and layout

- **Where the styles are.** All in `src/playlab/shared/kits/tot-kit/styles/tot.css`, section
  "BIG AND SMALL" (from line 131). The prefix `bgs-` is unique.
- **`--bgs-seat: min(46cqh, 27cqw)`.** This is the seat box.
  - `.bgs-thing` is sized by `--bgs-size` (0.45–1) inside it, so all sizes stand on the same
    floor.
  - The drop shadow sits on the inner `.owd-pic`, not on `.bgs-thing`, because `.bgs-thing`
    bounces (comment at line 163).
- **Word labels.** `.bgs-word` starts hidden and is shown with `.is-on`. On an upright screen
  the painted look (`tot-wood.css`) puts the word below its picture card, clear of the card's
  rim (it was half hidden behind the card on a phone), and the card has one shadow there.
- **Short and portrait screens.** These sizes are handled in the shared `@container ng` queries
  at the end of `tot.css`.

## 9. How to extend

- **Add a lesson (card):**
  1. Add a key to `ModuleId` and `MODULE_IDS`, and a `LESSONS` entry with 5 `things`. Each thing
     needs a `fluentSrc` picture.
  2. Add the line `bgs-mode-<key>` to `NEW-CLIPS.json` and `manifest.json`.
  3. Add the two lines to `series.tsx`.
  4. Wire the card as described in the tot-kit doc (section 9): `games.ts`, `GamePlayer.tsx`,
     `GameSceneIcons.tsx`, `howToPlay.ts`, `GATED_GAMES`, the `GAME_SERIES` "Big and Small" ids,
     and `cards/<id>.how-to-play.json`.
- **Add or change an ask page:**
  - Edit `PAGES`. `ROUNDS` follows automatically.
  - Each lesson needs as many `things` as there are pages: `things` is typed as a 5-tuple, so
    the type must change too.
  - Keep sizes distinct, one size equal to 1, and all sizes ≥ 0.45. Make sure the answer seat
    moves from page to page.
- **Change demo timing:** edit the `wait(2200)` and `wait(900)` calls in `WatchPage`
  (`BigSmall.tsx:65`, `:71`).
- **Add a line:** export a const in `rounds.ts`, then add it to `manifest.json` with
  `speakUntilRecorded: true` and to `NEW-CLIPS.json`.
- **After any data change:** run `checkRounds()` by hand. Nothing calls it today.

## 10. Gotchas

- **Round 0 is always the demo:** `pageOf` returns `null` for `round % ROUNDS === 0`. Do not
  give the demo a miss path; it has no input.
- **Fixed demo timing:** the demo uses a fixed 2200 ms start, not the end of the intro line. With
  browser speech (all lines are unrecorded), "Look! Big and small." may still be playing when
  `playClip("bgs-big")` stops it.
- **Same picture twice:** the Library icon (`BigSmallIcon`) draws `things[0]` as both the big
  and the small picture. That is on purpose: it is the lesson's idea.
- **First ask page repeats the demo picture:** `things[0]` is used on both the demo and the first
  ask page.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/big-small/constants/rounds.ts:107` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:19 MODULE_IDS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (4 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/BigSmall.tsx:191`: `BigSmallIcon` passes `l.things[0]` for both `big` and `small`.
  This is on purpose, not dead.
- `series.tsx:3–4`: the same module is imported twice (`BigSmallIcon` and `makeBigSmall` on two
  lines). Merge them into one import.

### Duplication

- `makeBigSmall` / `BigSmallIcon` (`BigSmall.tsx:169–194`) have the same shape as the other four
  toddler kits. The `AskPage` choice row (`BigSmall.tsx:134–163`) repeats the Feed Me and Goes
  Together rows. The tot-kit doc, section 11, has the suggested shared helper.
- `constants/rounds.ts:19–76` repeats the series boilerplate (`MODULE_IDS`, `VOICE`, `MODULES`
  map, `TRY`). `checkRounds` builds its own `need()` instead of the `ng` kit's `roundChecker()`
  (`shared/kits/ng/constants/kit.ts:60`).
- `checkRounds` (`constants/rounds.ts:107`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

None found. `WatchPage` mixes a timer loop, audio and rendering, but it is 54 lines.

### Security

None found. Client-only; progress is persisted through `createModuleStore` with a validating `merge`.

### Other issues noticed

- `components/BigSmall.tsx:65`: `await wait(2200)` then `playClip(WORD.big)` cuts off the intro if
  it is still speaking. Browser speech is slower than an MP3, so this is likely until the clips
  are recorded. Wait for the intro instead: await the `playSequence` promise, or run the loop
  from an effect that starts when the intro ends.
