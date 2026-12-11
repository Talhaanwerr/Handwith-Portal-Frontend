# Silly Sandwich — developer notes

> Folder: `src/playlab/games/silly-sandwich/` · Root: `SillySandwichGame.tsx` (`export function SillySandwichGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A rhyme game set in a kitchen. Munch, a purple monster, stands behind a wooden counter holding a
slice of bread and says "I want something that rhymes with… cat!". Four round fillings (pictures
on plates) sit on a tray on the counter; each is named in turn and lights up as it is said.

The child drags fillings onto Munch's bread:

- A filling that rhymes with Munch's word stays on the bread, Munch munches and says "Yum! One more!".
- A filling that does not rhyme makes Munch pull a "yuck" face ("Yuck! Silly!" then "Try again!"),
  the plate slides back to the tray, and the next rhyming plate pulses as a hint.
- When both rhyming fillings are on, the three words are said ("cat… hat… rat… Yes! They rhyme!"),
  the lid drops on, Munch takes a big bite ("Big bite! Chomp!"), and the round's cheer plays.
- Tapping a plate (no drag) says its word; tapping Munch says his word again.

One module (`make`), one run of **6 rounds** (`SANDWICH_ROUNDS`), each round one sandwich needing
**2** rhymes (`NEEDED`) out of a tray of **4**. No difficulty levels, no breaks between rounds
(`breakEvery` is not passed). At the end the NgShell star card shows 1–3 stars from the run's
misses (`starsFor` in `src/playlab/shared/kits/ng/constants/kit.ts`: 0 misses = 3, up to 3 = 2,
more = 1).

The Library card is **hidden** (`hidden: true` in `src/constants/games.ts`, "off the shelf for now
(asked Nov 13)"), so children only reach it by its direct URL `/play/silly-sandwich`.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | id `silly-sandwich`, title "Silly Sandwich", `category: "literacy"`, glyph sandwich, **`hidden: true`**                                                                                              |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                            |
| `src/constants/shelfTitles.ts`                           | listed in the "Rhyme Time" title; `ContentLibraryAdmin.tsx` shows that title as its own "Rhyme Games" series (`GAME_SERIES`), but the hidden card is filtered out (`GAMES.filter((g) => !g.hidden)`) |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"silly-sandwich"` → `import("@games/silly-sandwich/SillySandwichGame")` → `SillySandwichGame`                                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | `"silly-sandwich": ["Listen to the monster's word.", "Put the rhyming fillings on his bread."]`; in `GATED_GAMES` (the card opens from NgHome's Play card); not in `LESSON_HOME_GAMES` (not split)   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"silly-sandwich": SillySandwichIcon`                                                                                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/silly-sandwich/styles/silly-sandwich.css";`                                                                                                                                        |
| `public/audio/silly-sandwich/`                           | `welcome.mp3`, `done.mp3`, `mode-make.mp3`, `want.mp3`, `more.mp3`, `yuck.mp3`, `bite.mp3` (all 7 present)                                                                                           |
| `public/games/silly-sandwich/`                           | none (pictures come from `src/playlab/shared/art/rhyme/`)                                                                                                                                            |

## 3. File map

- `SillySandwichGame.tsx` — root: makes the store and hands everything to `NgShell` inside the `.apa-game` wrapper.
- `constants/rounds.ts` — module info, voice ids, `SANDWICH_ROUNDS`, `NEEDED`, the six `ROUNDS` orders, `rhymesIn`, `checkRounds`.
- `components/MakeRound.tsx` (383 lines, the biggest file) — one round: opening speech, drag-and-drop, Munch's faces, the finish, and the memoised `Plate`.
- `components/Munch.tsx` — the monster SVG (`Munch`, four faces via `Face`) and his front hands (`MunchHands`).
- `components/BreadArt.tsx` — `BreadBase` (bottom slice) and `BreadLid` (top slice with seeds).
- `components/SswWorld.tsx` — the kitchen backdrop (tiled wall, window, jars, counter). Static SVG.
- `components/SswMini.tsx` — `ModuleMini`, the home / star-card miniature (Munch holding hat + rat).
- `components/SillySandwichIcon.tsx` — Library card scene (inline SVG + two rhyme pictures; no `playlab.css` classes).
- `styles/silly-sandwich.css` (360 lines) — everything `ssw-`.
- `NEW-CLIPS.json` — notes for recording the seven `ssw-*` lines (all recorded now). Nothing reads it.
- `HOW-TO-PLAY.json` — notes copy of the How to Play lines. Nothing reads it.

## 4. Architecture

### 4.1 Screen flow

The game has no screen router of its own: `NgShell` (`src/playlab/shared/kits/ng/components/NgShell.tsx`)
owns it. See the kit doc: `../../../shared/kits/ng/game-dev/README.md`.

```
home (title + one big Play card, because `single`)
  └─ Play → (How to Play card, GATED_GAMES) → play: round 0 … 5 → complete (star card)
complete → Play again (restart) | Back (toHome) | Back to Games (PORTAL_ROUTE)
```

- `ModuleScreen` = `"home" | "play" | "complete"`, changed by the store actions (`start`, `advance`,
  `toHome`, `restart`, `setScreen`).
- `useGameSession` is called by NgShell with `step: screen === "home" ? "menu" : "play"`,
  `silentScreen: "home"`, `onEnter: toHome`. Its `onHistoryPop` returns to `play` (or `complete` if
  `round >= roundCount`) only if a module is set, else `home`.
- Every round mounts fresh: NgShell keys the round layer `${module}-${round}`.

### 4.2 State

Store: `createModuleStore("silly-sandwich-progress", MODULE_IDS, SANDWICH_ROUNDS)` in
`SillySandwichGame.tsx:18`, defined in `src/playlab/shared/kits/ng/store/createModuleStore.ts`.

- `screen`, `module` (`"make" | null`), `round` (0–6), `misses` (wrong drops this run), `best` (best stars per module).
- Actions: `setScreen`, `toHome`, `start(m)`, `advance` (only while `screen === "play"`; at 6 goes to `complete`), `miss`, `restart`, `record(m, stars)`.
- `persist` key `silly-sandwich-progress`, no version; `partialize` keeps only `best`; `merge` runs
  `numberMap(asRecord(persisted)?.best, ids, 1, 3)` so only `make` with a 1–3 value survives.

Local state in `MakeRound` (all reset each round because the round remounts):

- `placed` (tray indexes already on the bread, mirrored in `placedRef`), `face` + `faceKey` (Munch's
  face and a counter that restarts his CSS wiggle), `hint` (after a wrong drop), `naming` (the
  plate being named, -1 for none), `ready` (opening said, hand may arm), `done` (both rhymes on,
  mirrored in `doneRef`), `lid`, `eaten`.
- Refs: `acted` (bumped by any child action; stops the opening naming), `faceTok` (only the newest
  face timer may reset to idle), `alive` (unmount guard for the finish chain), `targets` (the one
  drop target `"bread"`), `plateRefs`.

### 4.3 Data model

`constants/rounds.ts`:

- `Order = { target: Word; tray: readonly [Word, Word, Word, Word] }`.
- `ROUNDS` — six orders: cat (-at), dog (-og), star (-ar), hen (-en), fan (-an), rat (-at again, with
  different leftovers). `Word` and `rhymes()` come from `src/playlab/shared/art/rhyme/words.ts`
  (`WORDS` maps each word to its rime; two words rhyme when the rime matches and they differ).
- The answer is derived, never stored: `rhymesIn(order)` returns the tray indexes that rhyme with the target.
- `checkRounds()` (`rounds.ts:78`) checks: `checkWords()` (every word has a picture and a recording,
  and its rime is how it is spelt), 6 rounds, at least `ROUND_COUNT` (4), no filling twice, target not
  on the tray, exactly 2 rhymes per tray, leftovers rhyme with nothing on the tray, and the rhyme
  positions vary across at least 3 patterns. No code in the repo calls it, so today the check must be
  run by hand after changing `ROUNDS` (expect `[]`).
- Clip ids: `VOICE = { welcome: "ssw-welcome", done: "ssw-done" }`, `WANT`, `MORE`, `YUCK`, `BITE`.

### 4.4 Component tree

```
SillySandwichGame                       div.apa-game (hides the NgShell teacher)
└─ NgShell  title guided single roundCount=6 voice store modules rounds={make: MakeRound}
            Mini=ModuleMini world=<SswWorld/>
   ├─ NgHome (title + Play card with ModuleMini)
   ├─ MakeRound  {round, title, onDone, onMiss, onHome, onExitPortal}   (RoundProps)
   │  └─ NgStage  playClass="ssw-play" world=<SswWorld/> say=guide-bar line, overlay=cheer+ghost+hand
   │     └─ div.ssw-board
   │        ├─ div.ssw-top > div.ssw-munch (tap = say target)
   │        │    ├─ span.ssw-munch-body--{face} > Munch {face}
   │        │    ├─ motion.div.ssw-sandwich (drop target "bread", .is-lit while hovered)
   │        │    │    ├─ BreadBase · motion.span.ssw-slice--{0|1} > RhymePic · motion.span.ssw-lid > BreadLid
   │        │    └─ span.ssw-hands > MunchHands
   │        └─ div.ssw-counter > div.ssw-mat > Plate ×4 (memo: index, word, gone, naming, hint, onPick, register)
   └─ NgComplete (stars, ModuleMini)
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `NgStage`, `createModuleStore`, `RoundProps`, `useRoundCelebration` (`burst`,
  `finish`, `say`, `overlay`), `roundChecker`/`distinct`/`ROUND_COUNT` for the self-check.
- `.apa-game` wrapper (defined in `src/playlab/shared/kits/ng/styles/sum-parts.css`): hides the teacher
  slot so the board takes the room.
- Rhyme art: `RhymePic` (`src/playlab/shared/art/rhyme/RhymePic.tsx`, a real animal photo or Fluent 3D),
  `clipFor` / `wordSrc` / `rhymes` / `checkWords` (`words.ts`), `SAY_YES` = `"ryn-yes"` (`rounds.ts`).
- `useDragDrop` (ghost moved by CSS variables, `slopPx: 28`; `info.moved` separates taps from drags).
- `slideBack` (`src/playlab/shared/utils/slideBack.ts`): Web Animations slide home, no React render.
- `useIdleHand` + `useQuietHand` (`src/playlab/shared/hooks/useQuietHand.ts`, shared with Rhyme Rocket):
  round one's hand is silent, later rounds' hand also says "Watch carefully!". `TeachingHand` draws it.
  NgShell also wraps round 0 in `FirstPlayHand` because the game is `guided`.
- `useScheduler` for all delays that must die with the round.
- Voice: `playClip`, `sayAfter`, `playSequenceChecked`, `clipText`. SFX: `playPickUpSound`,
  `playStarPop`, `playIncorrectSound`.

## 5. Round lifecycle

All in `components/MakeRound.tsx`.

1. **Mount.** `order = ROUNDS[round]`; `wanted = rhymesIn(order)`; the bread element is registered as
   the drop target `"bread"` (effect at line 97).
2. **Opening (effect at line 117).** After 450 ms: `sayAfter(WANT)` then `sayAfter(clipFor(target))`.
   When the word is said, round 0 sets `ready` (the silent hand may show). If the child has not
   acted yet (`acted.current === 0`), `playSequenceChecked(tray words, 250 ms gap)` names each plate,
   setting `naming` so it glows. Then `naming = -1`, `ready = true`. Round 0 also has a 2 s cap
   (`ARM_CAP_MS`) that sets `ready` even if speech is slow.
3. **Idle hand.** `useIdleHand(ready && !done && !solved && dragging === null, "${placed.length}-${hint}")`
   → `useQuietHand(idle, round > 0, …)` draws a hand from the next unplaced rhyming plate
   (`next`) to the bread. First hint at once, later ones after 10 s idle (shared rule).
4. **Pick up.** `pick` (pointer down on a `Plate`) refuses if solved, done or already placed; else
   `start(e, i)` and `playPickUpSound()`. The plate gets `is-gone` while carried; the ghost in the
   overlay is `.pl-drag-ghost > .ng-carried.ssw-carried`.
5. **Drop (`onDrop`).** Ignored after `doneRef`. `acted++`.
   - Not moved (a tap): stop naming, say the filling's word.
   - Dropped off the bread: `slideBack`.
   - Rhyming filling → `right(i)`.
   - Non-rhyming filling: `playIncorrectSound`, face `"yuck"` for 1.7 s, `playClip(YUCK)`,
     `sayAfter("instr-try-again")`, `slideBack`, `hint = true` (next rhyming plate pulses,
     guide bar says "Try again!"), `onMiss()` (store `miss`). The plate stays playable.
6. **`right(i)`.** Adds `i` to `placed`, clears hint/naming, `playStarPop`, `burst(bread)`.
   - First rhyme: face `"munch"` for 1.6 s, says the word then `MORE`.
   - Second rhyme: `done = true`; says target + both rhymes + `SAY_YES` (`playSequenceChecked`, 200 ms
     gaps); then (if still mounted) the lid drops; 600 ms later face `"bite"`, `playClip(BITE)`,
     the sandwich flies up and fades (`eaten`); 900 ms later face `"munch"` and `finish(board)`.
7. **Finish.** `useRoundCelebration.finish` stamps a star, plays the cheer (`cheerFor(round)`) and
   confetti with the round's three pictures (`cast`), then calls `onDone` only when both the
   animation and the spoken cheer have ended. NgShell's `roundDone` → store `advance()`.
8. **End of run.** After round 5, `advance` sets `screen: "complete"`; `NgComplete` says `ssw-done`,
   shows stars from `misses`, and `record("make", stars)` saves the best.

Back (top-left pill) → `onHome` = store `toHome`; Back to Games → `PORTAL_ROUTE`. The round's
timers die with it (`useScheduler`, the effect cleanup, the `alive` ref).

## 6. Lessons (split games only)

Not applicable: the game is not in `GAME_LESSONS`. (NgShell would honour a lesson key equal to a
module id, but none is defined.)

## 7. Audio

Game clips (all in `src/playlab/shared/audio/manifest.json`, files in `public/audio/silly-sandwich/`):

| id              | text                                            | used in                         |
| --------------- | ----------------------------------------------- | ------------------------------- |
| `ssw-welcome`   | "Welcome to Silly Sandwich!"                    | NgHome (`VOICE.welcome`)        |
| `ssw-mode-make` | "Silly Sandwich! Give Munch things that rhyme." | module card (`MODULES[0].clip`) |
| `ssw-want`      | "I want something that rhymes with"             | `WANT`, opening + guide bar     |
| `ssw-more`      | "Yum! One more!"                                | `MORE`, after the first rhyme   |
| `ssw-yuck`      | "Yuck! Silly!"                                  | `YUCK`, wrong drop              |
| `ssw-bite`      | "Big bite! Chomp!"                              | `BITE`, the finish              |
| `ssw-done`      | "Yum! Munch is full. Thank you!"                | NgComplete (`VOICE.done`)       |

Shared clips: word clips via `clipFor(word)` → `wordClip()` in `src/playlab/shared/audio/wordClips.ts`
(e.g. `name-ball`, `word-bed`); `ryn-yes` ("Yes! They rhyme!"); `instr-try-again`;
`instr-watch-carefully` (from `useQuietHand`); the round cheer from `cheerFor(round)` inside
`useRoundCelebration`. The guide bar text is always `clipText(...)` of the clip being said.

SFX (`src/playlab/shared/audio/sfx.ts`): `playPickUpSound`, `playStarPop`, `playIncorrectSound`, plus
`playCorrectSound` inside the kit's finish. Music: the shared session music from `useGameSession`.

Unrecorded clips: none. Every id in `NEW-CLIPS.json` has its MP3.

## 8. Styling and layout

- File: `styles/silly-sandwich.css`, prefix `ssw-` (grep shows no other user of `ssw-`). Also uses
  the kit's `ng-*`, `pl-drag-ghost`, and the rhyme picture class `.ryn-pic-img` (from `RhymePic`).
- Units: the `ng` container's `cqh` / `cqw`. Two size variables on `.ssw-play`:
  `--ssw-mon: min(50cqh, 34cqw)` (Munch's height; his box is 1.2x as wide) and
  `--ssw-plate: min(21cqh, 15cqw)`. Every part of the sandwich is a share of `--ssw-mon`.
- Breakpoints (container queries on `ng`): `@container ng (max-height: 520px)` (sideways phone:
  `--ssw-mon: min(44cqh, 30cqw)`, `--ssw-plate: min(23cqh, 13cqw)`) and
  `@container ng (orientation: portrait)` (`--ssw-mon: min(44cqh, 76cqw)`,
  `--ssw-plate: min(19cqw, 12cqh)`, and `.apa-game .ssw-play .ng-main { bottom: 5cqh }`).
- The miniature sets `--ssw-mon: 86cqh` on `.ssw-mini` (its own size container).
- Layers inside the board: `.ssw-top` z 2, `.ssw-counter` z 1; inside Munch: body, `.ssw-sandwich`
  z 1, `.ssw-hands` z 2 (hands drawn over the bread), `.ssw-lid` z 3 inside the sandwich.
- In a round the world's own counter (`.ssw-world-counter`) is hidden; the board's `.ssw-counter`
  (CSS gradient) replaces it.
- Animations: `ssw-hop` (munch), `ssw-shake` (yuck), `ssw-lunge` (bite) on `.ssw-munch-body--*`,
  restarted by the `faceKey` React key; `ssw-blink` (eyelids, 4.2 s loop), `ssw-chew` (mouth),
  `ssw-hint` (pulsing plate ring). All transform / box-shadow; no filters. Positions are set with
  `left` / `margin`, never a centring transform.

## 9. How to extend

- **Change or add a sandwich:** edit `ROUNDS` in `constants/rounds.ts`. Each tray needs exactly two
  words that rhyme with `target` and two that rhyme with nothing on the tray. Every word must be a
  key of `WORDS` in `src/playlab/shared/art/rhyme/words.ts` (which needs a picture and a recorded
  clip). Then run `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **More or fewer rounds:** change `SANDWICH_ROUNDS` (it feeds both `createModuleStore` and NgShell's
  `roundCount`) and `ROUNDS` together; `checkRounds` insists they match.
- **A new rhyme word:** add it to `WORDS` (shared by all rhyme games) only if `fluentSrc(word)` and
  `wordClip(word)` both exist; `checkWords()` proves it.
- **More rhymes per sandwich:** `NEEDED` drives `right()`, but the CSS only places two slices
  (`.ssw-slice--0`, `.ssw-slice--1`) and `Order.tray` is a 4-tuple; extend both, and `checkRounds`.
- **A voice line:** add the id to `manifest.json`, record the MP3 into `public/audio/silly-sandwich/`,
  add a constant in `rounds.ts`, and note it in `NEW-CLIPS.json`.
- **Timings:** opening delay 450 ms and naming gap 250 ms (opening effect), `ARM_CAP_MS` (2 s), face
  durations 1.6 s / 1.7 s (`pull`), lid → bite 600 ms → finish 900 ms (`right`).
- **A second module:** add it to `ModuleId`, `MODULE_IDS`, `MODULES`, a round component in the
  `ROUNDS` map in `SillySandwichGame.tsx`, a case in `ModuleMini`; drop `single` if it should show
  module cards; add How to Play `modules` lines.
- **Put it back on the shelf:** remove `hidden: true` in `src/constants/games.ts`.
- Keep in sync: `ROUNDS` ↔ `WORDS` ↔ word clips; `HOW_TO_PLAY` ↔ `HOW-TO-PLAY.json`; `manifest.json` ↔
  `NEW-CLIPS.json` ↔ `public/audio/silly-sandwich/`; `SillySandwichIcon` uses `hat` and `rat`.

## 10. Gotchas

- The wrapper class `.apa-game` comes from the removed Apple Basket game; it lives in
  `src/playlab/shared/kits/ng/styles/sum-parts.css` and is what hides the teacher. Do not drop it.
- `Plate` is memoised and placed by flex; `slideBack` animates its `transform` with Web Animations.
  Do not add a CSS transform to `.ssw-plate`, or the slide fights it.
- `faceKey` is the React `key` on `.ssw-munch-body`: bumping it remounts the span so the same CSS
  animation can play twice in a row. `faceTok` stops an older face timer resetting a newer face.
- The finish chain (`right` at line 162) continues after `playSequenceChecked` even if the line was
  cut short; only the `alive` ref stops it after unmount.
- `useQuietHand`'s `from` / `to` must be stable callbacks (they are `useCallback`s at lines 237–238).
- The opening naming stops as soon as the child does anything (`acted`), so do not rely on every
  plate having been named.
- `rounds.ts:11` still names the word list as `rhyme-or-not/constants/words`; it moved to
  `src/playlab/shared/art/rhyme/words.ts`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/silly-sandwich/constants/rounds.ts:78` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:55 Order`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/silly-sandwich/constants/rounds.ts:78`) has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test.
- `constants/rounds.ts:11-12` — the comment points at `rhyme-or-not/constants/words`, which no longer
  exists; the list is `src/playlab/shared/art/rhyme/words.ts`.

### Duplication

- `components/MakeRound.tsx:115-142` — the opening (say the ask, then the word, then name every option
  with `playSequenceChecked` and a `naming` highlight, with a round-one `ARM_CAP_MS` cap) is the same
  effect as `src/playlab/games/rhyme-rocket/components/FlyRound.tsx:97-126`, including the
  `ARM_CAP_MS = 2000` and `TRY = "instr-try-again"` constants (`MakeRound.tsx:32-34`,
  `FlyRound.tsx:23-25`). A shared hook (e.g. `useAskAndName` next to `useQuietHand`) would keep the
  two in step.
- `components/MakeRound.tsx:89-95` — the `alive` ref effect is repeated in `FlyRound.tsx:82-87`,
  `rhyme-detective/components/FindRound.tsx:75-80` and `rhyme-train/components/TrainRound.tsx:109-114`.
  `useRoundCelebration` already tracks this internally; exposing it (or a tiny `useAlive()` hook in
  `shared/hooks`) removes four copies.
- `SillySandwichGame.tsx:18-53` — the same NgShell wrapper (store + one-entry `ROUNDS` map + `.apa-game`
  - `guided single`) as `rhyme-detective/RhymeDetectiveGame.tsx:18-55` and the other rhyme games. Low
    cost today; a helper would only be worth it if the wrapper grows.

### Oversized / mixed responsibilities

- `components/MakeRound.tsx:47-344` — one ~300-line component holds the opening speech, drag handling,
  Munch's face timers, the finish chain and the markup. Splitting the opening into a hook and the
  sandwich (`ssw-munch` block, lines 276-323) into a memoised `Sandwich` component would make the
  round readable. File is under 400 lines; low priority.

### Security

None found. Client-only; the only persisted data is `best` stars, validated in the kit's `merge`.
No `innerHTML`, `eval`, URL params, `postMessage` or fetches.

### Other issues noticed

- `components/MakeRound.tsx:202-209` — a non-rhyming filling hops back and can be dragged onto the bread
  again and again; each drop calls `onMiss()`, so a child who repeats one wrong plate drops to one star
  (`starsFor`: more than 3 misses = 1). GAME_DEV asks that a wrong choice stays crossed out and cannot
  be used again; Rhyme Rocket keeps a `wrong` list for this. Keep a `wrong` list, mark the plate (e.g.
  `CrossMark`) and refuse it in `pick`.
