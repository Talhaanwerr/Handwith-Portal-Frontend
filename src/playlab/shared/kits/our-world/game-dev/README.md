# Our World (our-world kit) — developer notes

> Folder: `src/playlab/shared/kits/our-world/` · Root: `series.tsx` (`OurWorldAnimalsGame` … `OurWorldBodyGame`) → `components/OurWorldShell.tsx` (`export function makeOurWorld`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` (`NgShell`, `NgStage`,
> `createModuleStore`, `usePlayPage`, break and star cards). Its park and teaching hand are First
> Words': `../../word-lesson/game-dev/README.md`. Try It! reuses this kit's pages:
> `../../try-it/game-dev/README.md`.

## 1. What the child does

Six "world around me" lessons, each its own Library **series card**. A lesson is two **places**
(farm / jungle, sea / sky …) and eight things, four that belong in each. Three page types, each
played twice: "half" 0 sorts things 0–1 of each place and asks PICK/ODD about place 0; half 1
sorts things 2–3 and asks about place 1.

| Page | Component     | What the child does                                                                                                                                                                                                                                                                   |
| ---- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SORT | `SortPage`    | Two place bins (sign picture + name) and four thing cards: "Put each one where it belongs!" — drag each to its place. A right drop names the thing and it sits in the bin; a wrong drop slides home with "Try again!"; after a miss the right bin glows. Tapping a bin says its name. |
| PICK | `TapPage`     | One place shown on a plate and three things: the place name, then "Which one belongs here?" — tap the one that belongs.                                                                                                                                                               |
| ODD  | `TapPage odd` | Four things, three from one place and one from the other: "Which one is not a farm animal?" (`owd-odd-<key>`, the question names the place the other three share) — tap the odd one.                                                                                                  |

PICK/ODD wrong taps: wiggle, the card **stays crossed out** (`is-wrong`), "Try again!" + the
question; after two misses the right card pulses.

Run: `ROUNDS = 6` — sort, pick, odd with half 0, then sort, pick, odd with half 1
(`pageOf`, `constants/rounds.ts:134`). One break card after round 3 (`breakEvery={3}`). Stars 3 /
2 (1–3 misses) / 1.

### The six series cards

| Card id             | Title                        | Export                                        | Place 0 (`key`, sign, things)           | Place 1                                     | Store key                    |
| ------------------- | ---------------------------- | --------------------------------------------- | --------------------------------------- | ------------------------------------------- | ---------------------------- |
| `our-world-animals` | Our World: Animals           | `OurWorldAnimalsGame` / `OurWorldAnimalsIcon` | `farm` (house): cow hen goat duck       | `jungle` (tree): lion monkey tiger elephant | `our-world-animals-progress` |
| `our-world-sea`     | Our World: Sea and Sky       | `OurWorldSeaGame`                             | `sea` (ocean): fish whale crab octopus  | `sky` (sun): moon star cloud kite           | `our-world-sea-progress`     |
| `our-world-road`    | Our World: Road and Home     | `OurWorldRoadGame`                            | `road` (engine): car bus van bike       | `home` (house): bed chair lamp clock        | `our-world-road-progress`    |
| `our-world-food`    | Our World: Food              | `OurWorldFoodGame`                            | `eat` (bowl): apple banana cheese pizza | `no-eat` (box): shoe key pen cup            | `our-world-food-progress`    |
| `our-world-play`    | Our World: Clothes and Toys  | `OurWorldPlayGame`                            | `wear` (shirt): hat jacket tie cap      | `toys` (toys): ball doll drum robot         | `our-world-play-progress`    |
| `our-world-body`    | Our World: Me and My Kitchen | `OurWorldBodyGame`                            | `body` (kid): eye nose hand toes        | `kitchen` (pot): spoon pan mug kettle       | `our-world-body-progress`    |

Each card: `makeOurWorld("<id>")` + `<OurWorldIcon id="<id>" />`.

### What other kits take from this kit

`components/OwdRounds.tsx` exports its page parts on purpose ("`world` and `cls` let another kit
put these pages in its own room"):

| Export                                                                               | Imported by                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Frame`, `castOf`, `ENTER`                                                           | `try-it`, `big-small`, `feed-me`, `goes-together`, `peek-a-boo`, `make-it` (no `ENTER`)                                                                                                                                                                          |
| `Pic`, `PlaceSign`, `SortPage`                                                       | `try-it`                                                                                                                                                                                                                                                         |
| `placeClip`, `sayOf`, `sortItems`, `Item`, `Lesson`, `Place` (`constants/rounds.ts`) | `try-it`                                                                                                                                                                                                                                                         |
| CSS `.owd-*`                                                                         | restyled under other wrappers: `try-it/styles/try-it.css` (`.owd-board`, `.owd-bin`, `.owd-place`, `.owd-place-name`, `--owd-accent` / `--owd-edge` / `--owd-glow`) and `tot-kit/styles/tot.css` (`.owd-board`, `.owd-pic`, `.owd-wiggle`, keyframe `owd-pulse`) |

A change to `Frame`, `PlaceSign`, `SortPage`, `Place` or the `owd-` CSS changes those kits too.

## 2. How it is wired into the portal

| Where                                                                                                                                                                   | What                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/constants/games.ts:756-809`                                                                                                                                        | Six cards, `category: "cognitive"`, shown. Titles also in `LESSONS[id].title`.  |
| `src/constants/gameLessons.ts`                                                                                                                                          | not split                                                                       |
| `src/constants/shelfTitles.ts`                                                                                                                                          | none                                                                            |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:610-621`                                                                                                      | `GAME_SERIES` "Our World" (category `world`)                                    |
| `src/features/super-admin/library/GamePlayer.tsx:327-356`                                                                                                               | `"our-world-<id>"` → `@shared/kits/our-world/series` `.OurWorld<Id>Game`        |
| `src/playlab/shared/constants/howToPlay.ts:829-834`                                                                                                                     | All six: "Drag each thing to where it belongs." / "Then tap the one I ask for." |
| `howToPlay.ts:1016-1021`                                                                                                                                                | All six in `GATED_GAMES`; not in `LESSON_HOME_GAMES`                            |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:76-83, 237-242`                                                                                                 | `OurWorld<Id>Icon` from `series.tsx`                                            |
| `src/playlab/playlab.css:76`                                                                                                                                            | `@import "./shared/kits/our-world/styles/our-world.css";`                       |
| `public/audio/our-world/`                                                                                                                                               | 34 MP3s                                                                         |
| `public/games/fluent3d/` (via `fluentSrc`), animal photos (via `animalPhoto`), `public/games/asset/kid.svg` (the `kid` figure, used only when another kit passes `kid`) | pictures                                                                        |

## 3. File map

| File                                         | Purpose                                                                                                                                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `series.tsx`                                 | The six cards.                                                                                                                                                                                                           |
| `components/OurWorldShell.tsx`               | `OwdMini` (home card: one thing per place), `makeOurWorld(id)`, `OurWorldIcon` (Library card, inline SVG).                                                                                                               |
| `components/OwdRounds.tsx` (**430 lines**)   | `PageProps` (+ `world`, `cls`, `kid`), `Page`, `KID`, `ENTER`, `Pic`, `castOf`, `Frame`, `PlaceSign`, `Card`, `SortPage`, `TapPage` (PICK + ODD), `makeRound(id)`.                                                       |
| `constants/rounds.ts` (251)                  | `ModuleId`, `Place`, `Lesson`, colour pairs, `LESSONS`, `MODULES`, `ROUNDS`, `pageOf`, clip ids (`SORT`, `PICK`, `oddClip`, `placeClip`), `picOf`, `sayOf`, `Item`, `sortItems`, `pickItems`, `oddItems`, `checkRounds`. |
| `styles/our-world.css` (301)                 | All `owd-` rules (also the `.owd-kid` figure Try It! uses).                                                                                                                                                              |
| `NEW-CLIPS.json` (172)                       | Notes: 34 clips. All recorded.                                                                                                                                                                                           |
| `cards/our-world-<id>.how-to-play.json` (×6) | Notes: How to Play lines.                                                                                                                                                                                                |

## 4. Architecture

### 4.1 Screen flow

NgShell's: `home` (single Play card) → How to Play (gated) → `play` rounds 0–5 with a break card
after round 3 → `complete`. Buckets `"menu"` / `"play"`. Pages remount per round.

### 4.2 State

`createModuleStore("our-world-<id>-progress", [id], ROUNDS)` (OurWorldShell.tsx:47): NgShell
fields/actions; persists `{ best }`, `merge` = `numberMap(best, [id], 1, 3)`, no `version`.

Local: `SortPage` `placed[4]` + `placedRef`; `TapPage` `found`, `wrong` + `wrongRef`, `wiggle[]`.
`usePlayPage` gives `ready`, `misses`, `act`, `miss`, the celebration.

### 4.3 Data model

`LESSONS: Record<ModuleId, Lesson>` (`rounds.ts:62`): `title`, `tag`, `accent`, `edge`,
`places: [Place, Place]`. `Place`: `key` (clip tail), `sign` (picture, never one of the things),
`accent`, `edge`, `things: Four`, and two optional fields only Try It! sets: `clip` (a different
name clip) and `label` (a word instead of the sign picture).

Derived pages (never stored):

- `sortItems(l, half)` — things `[2h]` and `[2h+1]` of each place, interleaved; half 1 swaps pairs.
- `pickItems(l, half)` — place `half`; its own thing `things[3 - 3h]` among two of the other place.
- `oddItems(l, half)` — three things of place `half` and one stranger, odd at index 2 (half 0) or 0 (half 1).
- `picOf(thing)` = `animalPhoto ?? fluentSrc ?? ""`; `sayOf(thing)` = `wordClip`; `placeClip(p)` =
  `p.clip ?? "owd-place-<key>"`; `oddClip(p)` = `"owd-odd-<key>"`.
- **Self-check:** `checkRounds(has = () => true)` (`rounds.ts:201`) — things distinct, signs pictured
  and not among the things, every thing pictured and recorded, all eight sorted once, two per place
  per sort and never in place order, one right answer on PICK and ODD, answers not always in one
  place; place/odd clips only checked when a real `has` is passed. **Not called anywhere; run it
  by hand today.**

### 4.4 Component tree

```
OurWorldAnimalsGame = makeOurWorld("animals")
└─ OurWorldLesson                      div.apa-game.owd-game
   └─ NgShell {title, guided, single, roundCount=6, breakEvery=3, voice, store, modules=[id],
               rounds={id: makeRound(id)}, Mini=OwdMini, world=<LessonWorld scene="park"/>}
      └─ OwdRound (pageOf) → SortPage | TapPage | TapPage odd
         └─ Frame {page, rp, p, say, hand, ghost} → NgStage {playClass "owd-play owd-play--<page> <rp.cls>",
              world = rp.world ?? <LessonWorld scene="park"/>, overlay = cheer + ghost + TeachingHand}
              ├─ (rp.kid) img.owd-kid
              └─ div.owd-board › .owd-bins (PlaceSign + bin things) + .owd-row (Card…) / .owd-ask
```

### 4.5 Shared code used

NgShell kit (`NgShell`, `NgStage`, `createModuleStore`, `usePlayPage`, `RoundProps`);
`usePageHand` and `LessonWorld` (word-lesson kit); `useDragDrop`, `slideBack` (SORT); `TeachingHand`;
`cssVars` (place colours); `fluentSrc`, `animalPhoto`, `wordClip`; `voice` (`playClip`,
`playSequence`, `clipText`); `sfx` (`playStarPop`, `playPickUpSound`).

## 5. Round lifecycle

1. `OwdRound` picks the page. `usePlayPage({ ...props, intro, cast })` (cheer seed `round + 6`):
   intro after 400 ms — SORT `[owd-sort]`; PICK `[owd-place-<key>, owd-pick]`; ODD `[owd-odd-<key>]`.
2. Hand (`usePageHand`): SORT drags the first unplaced card to its bin (armed when not dragging);
   PICK/ODD taps the answer.
3. **SORT drop** (`onDrop(k, place, info)`): not moved → say the thing. Over its own place → mark
   placed, star pop, say it, burst on the bin; when all four are placed `finish(bins)`. Otherwise
   `slideBack`; if over the other bin → `miss()` + "Try again!". Bins glow (`is-hint`) for the next
   card's place once `misses >= 1`.
4. **TAP**: right → `found`, star pop, say it, burst + `finish(card)`. Wrong → crossed out, wiggle,
   `miss()`, `playSequence([instr-try-again, ask], 200)`.
5. `finish` → cheer, `onDone` after 2800 ms + cheer clip → `advance`; break after round 3;
   `complete` at 6 → stars → `record`.

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

| Clip                                       | Where                     | Text                                                                               |
| ------------------------------------------ | ------------------------- | ---------------------------------------------------------------------------------- |
| `owd-welcome`, `owd-done`                  | `public/audio/our-world/` | "Our World!", "You know where everything belongs!"                                 |
| `owd-mode-<id>` ×6                         | same                      | "Animals! Farm or jungle?" …                                                       |
| `owd-sort`, `owd-pick`                     | same                      | "Put each one where it belongs!", "Which one belongs here?"                        |
| `owd-place-<key>` ×12                      | same                      | "On the farm", "In the jungle", "In the sea" … (also the bin label via `clipText`) |
| `owd-odd-<key>` ×12                        | same                      | the ODD question for each place                                                    |
| thing names                                | `wordClip`                | all 48 things recorded                                                             |
| `instr-try-again`, `instr-watch-carefully` | shared                    |                                                                                    |

All recorded. Screen text: `clipText` (place names, questions). SFX: `playStarPop`,
`playPickUpSound`, `playIncorrectSound` (via `miss`), `playCorrectSound` (cheer).

## 8. Styling and layout

- `styles/our-world.css`, prefix `owd-`. **Not unique to this kit on purpose**: Try It! and the
  tot-kit restate `.owd-*` rules under their own wrappers (`.tri-play …`, `.tot-play …`).
- Thing card `--owd-card: min(24cqh, 14cqw)`; place colours as `--owd-accent` / `--owd-edge` inline.
- Sections: thing card (css:36), place sign (125), SORT bins (144), PICK plate (184), the `owd-kid`
  figure (198, keyframes `owd-kid-bob`, `owd-kid-jump`), home card (224).
- `@container ng (max-height: 520px)` (css:250), `@container ng (orientation: portrait)` (css:260).
- Keyframes `owd-pulse`, `owd-wiggle` (transform).

## 9. How to extend

**Change a lesson's things.** Edit `LESSONS` in `constants/rounds.ts`. Every thing needs a Fluent
picture (and is shown as a photo if `animalPhoto` has it) and a `wordClip`; a sign needs a Fluent
picture and must not be one of the eight. Run `checkRounds(has)` by hand (pass a manifest lookup).

**Add a lesson / card.** Add the id to `ModuleId` + `MODULE_IDS`, a `LESSONS` entry (two places with
new `key`s); record `owd-mode-<id>`, `owd-place-<key>` and `owd-odd-<key>` for both places (manifest +
`public/audio/our-world/` + `NEW-CLIPS.json`); two lines in `series.tsx`; wire `games.ts`,
`GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (lines + `GATED_GAMES`),
`cards/<id>.how-to-play.json`, `ContentLibraryAdmin.tsx` `GAME_SERIES` "Our World".

**Add a page type or change the order.** `STEPS`, `ROUNDS`, `pageOf`, `makeRound`; keep the
derivation functions and the self-check in step. `breakEvery` is in `OurWorldShell.tsx`.

**Reuse a page in another kit.** Pass `world`, `cls`, `kid` through `PageProps`, as Try It! does.
Check Try It!, big-small, feed-me, goes-together, peek-a-boo and make-it after changing `Frame`.

## 10. Gotchas

- **`body` here is not First Words' `words-body`**: this one is "Me and My Kitchen".
- **Things must be unique per lesson**: cards are keyed by `it.thing` (`OwdRounds.tsx:286, 393`).
- **`placeClip` drives both the voice and the bin label** (`PlaceSign` shows `clipText(placeClip(p))`
  unless `label` is set).
- **ODD's question is chosen from the three that match**, `o.items[(o.odd + 1) % 4]`, which relies
  on there being exactly one odd item.
- The Library page imports `series.tsx`, which creates all six stores (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/our-world/constants/rounds.ts:201` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `OwdRounds.tsx:36 PageProps`, `OwdRounds.tsx:44 Page`, `OwdRounds.tsx:138 Card`, `rounds.ts:25 MODULE_IDS`, `rounds.ts:29 Four`, `rounds.ts:128 Step`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (7 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`constants/rounds.ts:201`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test. Its `has` defaults to `() => true`, so the
  place/odd clip checks pass trivially when it is run without an argument.
- `constants/rounds.ts:151` — a stale JSDoc line ("A thing's picture and the recorded clip that names
  it.") stacked above the real `picOf` comment.

### Duplication

- `Frame` (`OwdRounds.tsx:67`) / `ENTER` (`:50`) are the same NgStage wrapper and spring as in
  `word-lesson`, `word-builder`, `rainbow-words`, `sticker-studio`. This kit's `Frame` is already the
  most general (it takes `world`, `cls`, `kid`) and six kits import it. Fix: move it to the NgShell
  kit as the one `PageFrame` and delete the copies.
- `makeOurWorld` (`OurWorldShell.tsx:45-69`) is the same factory as the other four series kits.
- `OwdMini` (`OurWorldShell.tsx:19`) is copied as `TriMini` in `try-it/components/TryItShell.tsx:20`
  (minus the empty-src guard). `OurWorldIcon` (`:74`) is the same drawing as word-lesson's
  `LessonIcon` and re-implements `Diorama` (`shared/components/icons/IconParts.tsx:13`).
- The crossed-out-wrong-card logic in `TapPage` (`:335-356`) is repeated in rainbow-words'
  `PickPage` / `FillPage`.

### Oversized / mixed responsibilities

- `SortPage` (`OwdRounds.tsx:161-306`, ~145 lines) mixes drop rules, bin rendering (`placeEl`) and the
  hand. Fix: a `PlaceBin` component and a pure drop decision.
- `OwdRounds.tsx` is both this kit's rounds and a de facto shared library for six kits (`Frame`,
  `castOf`, `ENTER`, `Pic`, `PlaceSign`, `SortPage`), and `owd-` CSS is restated by two other kits.
  Fix: move the shared parts to the NgShell kit (or `shared/components/game/`).
- `series.tsx` → `GameSceneIcons.tsx`: the icons live in `OurWorldShell.tsx` next to `makeOurWorld`,
  so every Library page creates the six stores and bundles the pages. Fix: icons in their own module.

### Security

None found. No HTML injection, URL input or fetches; persisted data is validated `best` stars only.

### Other issues noticed

None.
