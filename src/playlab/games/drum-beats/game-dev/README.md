# Drum Beats — developer notes

> Folder: `src/playlab/games/drum-beats/` · Root: `DrumBeatsGame.tsx` (`export function DrumBeatsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — read [the kit doc](../../../shared/kits/ng/game-dev/README.md) first; this file only covers what Drum Beats adds.

## 1. What the child does

Adding by doing, for three-year-olds. The scene is a plain warm room (a cream wall and a
floor band). In the middle is a big drum with a row of empty dashed dots beside it (under
it when the phone is upright), and along the top a big number sum `a + b = ?` (numbers only, no
pictures; the numbers are about as tall as a dot, so the sum reads from across the room).

A round:

1. The voice says "Tap the drum two times!" (`drb-tap-<a>`). Each tap lights the next dot
   blue, shows its number in it, and says the number ("one", "two").
2. After the `a`-th beat the drum dims and stops taking taps for 0.7 s.
3. The voice says "Now two more!" (`drb-more-<b>`, or Pond Numbers' "One more!" when `b` is 1)
   and the drum wakes. Each further tap lights a red dot and keeps counting on ("three").
4. On the last red beat the `?` in the sum turns into the total, big and green, the round
   cheer plays, and the next round follows.

There is no wrong move: the drum is disabled whenever no beat is owed, so it cannot be
over-tapped, and the round never calls `onMiss`. Every finished run therefore earns 3 stars.

Two modules, 4 rounds each (data in `constants/rounds.ts:57-70`):

| Module   | Name         | Rounds (`a + b`)   | Totals  |
| -------- | ------------ | ------------------ | ------- |
| `little` | Little Beats | 1+1, 2+1, 1+2, 2+2 | up to 4 |
| `big`    | Big Beats    | 3+1, 2+3, 4+1, 3+2 | up to 5 |

End of a run: the kit's star card ("Little Beats · 4 rounds", 3 stars) with Play again, Pick
another (not in a lesson) and Back to Games; after the cheer the voice says "You can add!"
(`brick-plus-all`).

## 2. How it is wired into the portal

| Where                                                             | What                                                                                                                                                                                                   |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:439-447`                                  | card `drum-beats`, title "Drum Beats", `category: "numbers"`, glyph 🥁. Hidden from the shelf automatically because it is split (`games.ts:1208-1210`); `/play/drum-beats` still plays the whole game. |
| `src/constants/gameLessons.ts:175-178`                            | `drum-beats-little` ("Little Beats") → module `little`; `drum-beats-big` ("Big Beats") → module `big`                                                                                                  |
| `src/constants/shelfTitles.ts:129`                                | both lessons on the "My First Sums" shelf (numbers), after Tiny Toy Shop                                                                                                                               |
| `src/features/super-admin/library/GamePlayer.tsx:97-98`           | `"drum-beats"` → `import("@games/drum-beats/DrumBeatsGame")`, export `DrumBeatsGame`                                                                                                                   |
| `src/playlab/shared/constants/howToPlay.ts:302-305`               | one flat two-line list for both modules. In `GATED_GAMES` (`:925`) and in `LESSON_HOME_GAMES` (`:1044`, NgShell group)                                                                                 |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:31, :200` | `DrumBeatsIcon`; the two lessons get the same icon through `GAME_SCENE_ICONS` (`:318-325`)                                                                                                             |
| `src/playlab/playlab.css:52`                                      | `@import "./games/drum-beats/styles/drum-beats.css";` (also relies on `:51` `sum-parts.css`, `:98` `ng.css` and `:111` `tiny-toy-shop.css`, see section 10)                                            |
| `public/audio/drum-beats/`                                        | 9 MP3s: `welcome`, `mode-little`, `mode-big`, `tap-1`…`tap-4`, `more-2`, `more-3`                                                                                                                      |
| `public/audio/…` (borrowed)                                       | `pond/one-more.mp3`, `bricks/plus-all.mp3`, `numbers/1.mp3`…`5.mp3`, the shared cheers                                                                                                                 |
| `public/games/fluent3d/drum.png`                                  | the drum picture (shared Fluent set, id `drum` in `src/playlab/shared/constants/fluent3d.ts:59`)                                                                                                       |
| `public/games/drum-beats/`                                        | none (the folder does not exist)                                                                                                                                                                       |

## 3. File map

- `DrumBeatsGame.tsx` (42) — root. Creates the store, maps module ids to round components,
  wraps `NgShell` in `.apa-game`.
- `components/BeatRound.tsx` (176, the biggest file) — `BeatRoundOf` (one round: drum, dots, sum strip,
  voice, idle hand, win) and the two thin wrappers `LittleRound` / `BigRound`.
- `components/BeatMinis.tsx` (21) — `ModuleMini`, the module card picture (drum + coloured dots).
- `components/DrumBeatsIcon.tsx` (36) — the Library card scene (inline SVG + the Fluent drum PNG).
- `constants/rounds.ts` (91) — `ModuleId`, `MODULE_IDS`, `MODULES`, `VOICE`, `DOTS`, `BeatRound`,
  `ROUNDS`, the clip helpers `firstClip` / `moreClip`, and `checkRounds`.
- `styles/drum-beats.css` (162) — all `drb-` rules.
- No `NEW-CLIPS.json` or `HOW-TO-PLAY.json`: every clip the game uses is recorded (section 7).

## 4. Architecture

### 4.1 Screen flow

All screens come from the kit's `NgShell` (see the kit doc, section 4.1):

```
home (NgHome: 2 module cards)  ──tap card──▶ How to Play card (gate) ──Play──▶
play  round 0 → 1 → 2 → 3   (each round a fresh BeatRoundOf, keyed `${module}-${round}`)
      └─ store.advance() after round 3 ──▶ complete (NgComplete)
complete ──Play again──▶ play round 0 · ──Pick another──▶ home · ──Back to Games──▶ PORTAL_ROUTE
```

`useGameSession` (called inside `NgShell.tsx:134-140`) gets `step` `"menu"` for `home` and
`"play"` for `play`/`complete`, `onHistoryPop` = `NgShell`'s `handlePop`, `onEnter` = `toHome`,
`silentScreen: "home"`. Drum Beats has no screen logic of its own. It does not use
`breakEvery`, `single`, `roundCount`, `beforeStart` or `guide`; it does pass `guided`.

### 4.2 State

- Store: `useDrumBeatsStore = createModuleStore("drum-beats-progress", MODULE_IDS)`
  (`DrumBeatsGame.tsx:12`), so the default 4 rounds a run. The store sits in the root file;
  there is no `store/` folder.
  Fields and actions are the kit's `ModuleStore` (`screen`, `module`, `round`, `misses`,
  `best`; `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`).
  `persist` key `drum-beats-progress`, `partialize` keeps only `best`, and `merge` runs
  `numberMap(…, MODULE_IDS, 1, 3)`, so unknown module ids and star counts outside 1–3 are dropped.
  No `version` is set.
- Local state in `BeatRoundOf` (`BeatRound.tsx:43-53`):
  - `beats` — taps so far, 0…`a+b`.
  - `more` — the "more" line has been said and the drum is awake for the red beats.
  - derived `done = beats === total` and `live = !done && (beats < r.a || more)`. `live`
    drives `disabled`, the gold ring and the idle hand.
  - `hand` — where the teaching hand taps (measured once when the hand turns on).
  - from `useRoundCelebration`: `solved`, `isSolved()`, `finish`, `say`, `overlay`.

### 4.3 Data model

`constants/rounds.ts`:

- `interface BeatRound { a: number; b: number }`: first (blue) beats, then more (red) beats.
- `ROUNDS: Record<ModuleId, BeatRound[]>`: 4 rounds per module (8 in all, table in section 1).
  The total is always derived (`r.a + r.b`), never stored.
- `DOTS = [0, 1, 2, 3, 4]`, the longest row any round needs. `BeatRound.tsx:145` draws
  `DOTS.slice(0, total)`, so a round shows exactly `a+b` dots (not five, whatever the comment
  at `rounds.ts:4` says).
- `firstClip(a)` → `drb-tap-<a>`; `moreClip(b)` → `pond-one-more` when `b === 1`, otherwise
  `drb-more-<b>`. Recorded today: `drb-tap-1`…`4`, `drb-more-2`, `drb-more-3`.
- `MODULES` (`ModuleInfo`: name, tag "Up to 4"/"Up to 5", accent/edge colours, card clip
  `drb-mode-<id>`) and `VOICE = { welcome: "drb-welcome", done: "brick-plus-all" }`.
- `checkRounds(has)` (`rounds.ts:78-91`) proves: 4 rounds a module (`ROUND_COUNT`), no
  repeated sum, `a ≥ 1`, `b ≥ 1`, total ≤ 4 (little) / ≤ 5 (big), and that `has()` knows
  both clips of every round. **Nothing calls it**: there is no caller anywhere in `src` or
  `scripts`, so it must be run by hand today (with `has` built from `manifest.json`).

### 4.4 Component tree

```
DrumBeatsGame
└─ div.apa-game
   └─ NgShell  title="Drum Beats" guided voice={VOICE} store modules={MODULES}
               rounds={{ little: LittleRound, big: BigRound }} Mini={ModuleMini}
               world={<StreetBackdrop/>}
      ├─ NgHome  → ModuleMini id="little" | "big"   (card pictures)
      ├─ LittleRound / BigRound → BeatRoundOf { module, round, title, onDone, onHome, onExitPortal }
      │   └─ NgStage  stageRef playClass="drb-play" world={<StreetBackdrop/>} say={say(prompt)}
      │              overlay={celebration overlay + TeachingHand}
      │      └─ div.apa-board.drb-board
      │          ├─ SumStrip id="" a b op="+" result={done ? total : null}
      │          └─ div.drb-scene
      │              ├─ motion.button.drb-drum  key={beats} onClick={beat} disabled={!live}
      │              │     └─ Thing id="drum"
      │              └─ div.drb-dots (ref dotsRef) → span.drb-dot × total (+ motion.span number)
      └─ NgComplete  mini={<ModuleMini id/>}
```

`BeatRoundOf` takes `RoundProps` plus `module`; it ignores `onMiss`.

### 4.5 Shared code used

- **NgShell kit** (`src/playlab/shared/kits/ng/`, [kit doc](../../../shared/kits/ng/game-dev/README.md)):
  `NgShell` (screens, history, lessons, star card), `NgStage` (round frame, guide bar with
  the star trail, Back / Back to Games pills), `useRoundCelebration` (burst-free here: only
  `finish` is used, for the stamp, cheer and timed advance), `centreIn` (hand position),
  `sayNumber` (`number-<n>`), `createModuleStore`, `RoundProps`, and from `constants/kit.ts`
  `ROUND_COUNT`, `distinct`, `roundChecker`, `GameVoice`, `ModuleInfo`.
- **Kit sum pieces** (`components/SumParts.tsx`): `SumStrip` (the sum along the top, with
  `id=""` so only the numbers show) and `Thing` (the Fluent drum in the round, the cheer cast
  and the module card). Styles: `.apa-game`, `.apa-board`, `.apa-sum*`, `.apa-thing` in
  `src/playlab/shared/kits/ng/styles/sum-parts.css`.
- `StreetBackdrop` from `src/playlab/shared/art/ShopParts.tsx:15-21` (Tiny Toy Shop's plain room).
- `useIdleHand` + `TeachingHand` (`@shared/hooks/useIdleHand`, `@shared/components/game/TeachingHand`)
  for the tapping hand.
- `playThudSound` (`@shared/audio/sfx`) for each beat; `clipText`, `playSequence`
  (`@shared/audio/voice`) for the prompts.
- Not used: `useMatchDrag`, `GroupFace`, `usePlayPage`, `NgCheckpoint`, `useSayOnEnter`,
  `useHandAt`.

## 5. Round lifecycle

1. **Mount.** `NgShell` mounts `LittleRound`/`BigRound` keyed `${module}-${round}`;
   `BeatRoundOf` reads `r = ROUNDS[module][round]`, `total = r.a + r.b`, `beats = 0`, `more = false`.
2. **Ask.** After 400 ms, `playSequence([firstClip(r.a)])` (`BeatRound.tsx:71-74`). It goes
   through `playClip`, which calls `stopVoice()` first, so it cuts off anything still talking
   (see section 11). The guide bar shows `clipText(firstClip(r.a))` from the start.
3. **Idle hand.** `useIdleHand(live && !solved, \`${beats}-${more}\`)` (`:96`): the game's
first hint shows at once, every later one after 10 s without a touch; each beat or the
drum waking restarts the clock. When it turns on, one `requestAnimationFrame`measures the
drum's centre with`centreIn` (`:98-102`) and `TeachingHand` taps there (`fx = tx`, `fy = ty`).
   The hand is not re-measured on resize.
4. **A beat.** `beat()` (`:86-93`): ignored unless `live` and not solved; `beats + 1`,
   `playThudSound()`, `sayNumber(n)` (cuts the prompt if it is still being said, by design).
   The drum button is keyed by `beats`, so it remounts and springs from 0.86 to 1. The dot
   `i < beats` turns blue (`i < a`) or red, and its number springs in.
5. **The rest.** When `beats === r.a` and not `more`, an effect (`:77-84`) waits `REST_MS`
   (700 ms) while the drum is disabled and dimmed, then plays `moreClip(r.b)` with
   `playSequence` and sets `more = true`. The guide bar switches to the "more" text at the same moment.
6. **Win.** The beat that makes `n === total` calls `finish(dotsRef.current)`. From the kit:
   the star stamps on the dot row, the confetti cheer with two drums in its cast, `say()`
   now returns the cheer's text, `playCorrectSound` + `sayAfter(cheerFor(round + 21))` at
   350 ms, and `onDone` once both `ROUND_MS` (2800 ms) and the spoken cheer are over. The sum
   strip's `?` becomes the total.
7. **Next.** `onDone` is `NgShell`'s `roundDone` → `store.advance()` → the next round mounts
   (cross-fade) or, after round 4, `screen = "complete"`.
8. **End.** `NgComplete` computes `starsFor(misses)`; misses is always 0 here, so 3 stars, which
   `record` saves as the module's best (`best` in `drum-beats-progress`). Its voice is the
   cheer, then `brick-plus-all`.

Wrong answers: none possible (see section 1).

## 6. Lessons

Drum Beats has no lesson code of its own; `NgShell` does it all (kit doc, section 6).

- `useGameLesson()` returns `"little"` or `"big"` for `drum-beats-little` / `drum-beats-big`.
  `NgShell` then keeps only that module, uses its name ("Little Beats") as the title, and shows
  the one-Play-card title screen (`NgHome` `single`), which says `drb-welcome`, the module's
  `drb-mode-*` line, then `instr-tap-play`.
- Because `drum-beats` is in `LESSON_HOME_GAMES`, the How to Play card opens from that Play
  button (`useHowToPlay().gate`), not before the game mounts.
- The star card hides "Pick another". The round's Back pill goes to the lesson's own title
  screen; Back to Games goes to `PORTAL_ROUTE`. A browser back/forward into the game restarts
  the lesson (`useGameSession` + `handlePop` only restore this lesson's module).
- The How to Play text is the same for both lessons (`howToPlay.ts:302-305`), which is fine
  while both modules play the same way.

## 7. Audio

| Clip id                    | Text (manifest)                                                   | File                                 | Used at                        |
| -------------------------- | ----------------------------------------------------------------- | ------------------------------------ | ------------------------------ |
| `drb-welcome`              | "Welcome to Drum Beats!"                                          | `/audio/drum-beats/welcome.mp3`      | title screen (`VOICE.welcome`) |
| `drb-mode-little`          | "Little beats! Tap the drum."                                     | `/audio/drum-beats/mode-little.mp3`  | card tap / lesson title        |
| `drb-mode-big`             | "Big beats! Tap the drum."                                        | `/audio/drum-beats/mode-big.mp3`     | card tap / lesson title        |
| `drb-tap-1` … `drb-tap-4`  | "Tap the drum one/two/three/four time(s)!"                        | `/audio/drum-beats/tap-<n>.mp3`      | round opening (`firstClip`)    |
| `pond-one-more`            | "One more!"                                                       | `/audio/pond/one-more.mp3`           | "more" line when `b === 1`     |
| `drb-more-2`, `drb-more-3` | "Now two/three more!"                                             | `/audio/drum-beats/more-<n>.mp3`     | "more" line (`moreClip`)       |
| `number-1` … `number-5`    | the numbers                                                       | `/audio/numbers/<n>.mp3`             | every beat (`sayNumber`)       |
| `brick-plus-all`           | "You can add!"                                                    | `/audio/bricks/plus-all.mp3`         | star card (`VOICE.done`)       |
| `cheer-*`                  | `cheerFor(round + 21)` in rounds; the kit's seed on the star card | `src/playlab/shared/audio/cheers.ts` | round win, star card           |

All entries are in `src/playlab/shared/audio/manifest.json` (`drb-*` at lines 8115-8160) and
every MP3 exists. Not recorded and not needed today: `drb-tap-5`, `drb-more-1`, `drb-more-4`.
The kit adds `mouse-pick-one`, `instr-tap-play` and the click/correct/celebration SFX. Text on
screen comes from `clipText` (guide bar) except the sum strip's numbers.

SFX: `playThudSound` on every beat; the kit's `playClickSound`, `playCorrectSound` and
celebration sound. Music: started by `useGameSession` off the title screen.

## 8. Styling and layout

- `styles/drum-beats.css` (162 lines), prefix `drb-` (grep: used nowhere else in `src/playlab`).
- Sized in the kit's `ng` container units (`cqh`/`cqw` of `.ng-root`). Board variables on
  `.drb-play`: `--drb-drum: min(40cqh, 26cqw)`, `--drb-dot: min(13cqh, 9cqw)`.
- Layout: `.apa-board` (column: sum strip over the scene), `.drb-scene` row (drum beside the
  dots). `.apa-game` (`sum-parts.css:12-22`) hides `.ng-teacher-slot` and widens `.ng-main`
  to `left: 3cqw`; with `guided`, the prompt is in the kit's `GuideBar`.
- `@container ng (max-height: 520px)` (phone sideways): bigger drum `min(44cqh, 24cqw)`, dots
  `min(14cqh, 8cqw)`. `@container ng (orientation: portrait)`: drum above dots
  (`flex-direction: column`), drum `min(56cqw, 30cqh)`, dots `13cqw`, and `.drb-play .ng-main`
  runs down to `bottom: 4cqh` (no teacher stands there, and the sum, drum and dots need the room).
- The sum's sizes are the kit's (`sum-parts.css`, `.apa-sum*`): numbers `min(13cqh, 8cqw)`, the
  answer box `min(18cqh, 11cqw)`; upright `min(15cqw, 9cqh)` and `min(22cqw, 13cqh)`. Drum Beats is
  the only game that draws `SumStrip`.
- Module card mini: `.drb-mini*`, sized in the card picture's own size container (`.ng-mode-pic`).
- Animation: `.drb-drum--live` runs `@keyframes drb-ring` (1.3 s, infinite) on `box-shadow`;
  `.drb-drum:disabled` dims to 0.7. Beat bounce and dot numbers are Framer springs (two keyframes each).
- No z-index of its own; the kit's layers apply (board `z-index: 3`, trail/guide bar 10, flights 40).
- The room (`StreetBackdrop`) is styled by `tiny-toy-shop.css` (`.tys-world` `:9-12`,
  `.tys-plain` / `.tys-plain-floor` `:365-375`), not by this game.

## 9. How to extend

- **Change or add a round:** edit `ROUNDS` in `constants/rounds.ts`. Keep 4 per module (or
  change the run length in both places: `createModuleStore(…, MODULE_IDS, n)` in
  `DrumBeatsGame.tsx:12` and `roundCount={n}` on `NgShell`). Make sure the clips exist:
  `a = 5` needs a new `drb-tap-5`, `b = 4` a new `drb-more-4` (manifest + MP3). Totals above 5
  need more `DOTS`, number clips (`number-6`… exist in the manifest) and smaller dots in CSS.
  Then run `checkRounds` by hand (nothing runs it), with a `has` that looks ids up in `manifest.json`.
- **Add a module:** add the id to `ModuleId` / `MODULE_IDS`, a `MODULES` entry (name, tag,
  accent, edge, `clip: "drb-mode-<id>"`), its `ROUNDS`, a wrapper like `LittleRound` in
  `BeatRound.tsx`, and the `ROUNDS` map in `DrumBeatsGame.tsx:14-17`. `ModuleMini`
  (`BeatMinis.tsx:8`) only knows `little` vs everything else, so give the new id its own dots.
  Extend `checkRounds`'s `max` rule (`rounds.ts:82`). Wire the lesson: `gameLessons.ts`
  split, `shelfTitles.ts` range, and record `drb-mode-<id>`.
- **Add a voice line:** add it to `manifest.json` (text + `/audio/drum-beats/<file>.mp3`),
  record the MP3, and read on-screen text with `clipText(id)`.
- **Timings:** `REST_MS` (`BeatRound.tsx:23`, 700 ms rest before "more"), the 400 ms opening
  delay (`:72`); the win pause is the kit's `ROUND_MS` (2800 ms, shared by every kit game).
- **Make mistakes count:** today nothing calls `onMiss`. If an over-tap ever becomes possible,
  call `onMiss` from `BeatRoundOf` so the stars mean something.
- Keep in sync: `ROUNDS` ↔ `checkRounds` rules ↔ `firstClip`/`moreClip` clips ↔ the How to
  Play lines ↔ `ModuleMini` ↔ `DrumBeatsIcon` (static: two blue dots and one red).

## 10. Gotchas

- **The room belongs to another game's CSS.** `StreetBackdrop` is drawn from
  `@shared/art/ShopParts`, but its only paint is in `tiny-toy-shop.css`. Renaming or removing
  `.tys-world` / `.tys-plain*` there leaves Drum Beats on a blank background.
- **Stylesheet order.** `sum-parts.css` and `drum-beats.css` are imported at `playlab.css:51-52`,
  before `ng.css` (`:98`). A one-class rule here that fights a one-class kit rule loses; use
  two classes (as `.apa-game .ng-main` does).
- **`.apa-game` hides the teacher.** That only works because the game passes `guided`: the
  prompt then shows in the guide bar. Without `guided` the prompt would only reach the
  screen-reader line `.ng-sr`.
- **The opening line interrupts.** `playSequence` stops the voice first, so the module card's
  line ("Little beats! Tap the drum.") is cut off 400 ms into the first round (section 11).
- **The drum remounts on every beat** (`key={beats}`, `BeatRound.tsx:131`) to replay the
  bounce. `drumRef` therefore points at a new node after each beat; the hand measure reads it
  fresh each time it turns on, so keep it that way.
- **"One more" is borrowed.** `moreClip(1)` is Pond Numbers' `pond-one-more`, whose text is
  "One more!", not "Now one more!" as the comments say.
- Stars are always 3 (no misses), so the home card's best stars say nothing about skill.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/drum-beats/constants/rounds.ts:78` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `BeatRound.tsx:35 BeatRoundOf`, `rounds.ts:50 BeatRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`constants/rounds.ts:78`) has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test.
- `constants/rounds.ts:4` says "a row of five empty dots"; the round draws `a+b` dots
  (`BeatRound.tsx:145`). `DrumBeatsGame.tsx:23-24` still names "Count & Match's shell" and
  "Apple Basket's sum strip" (now the shared ng kit). Comment-only; fix when touched.

### Duplication

- `components/BeatRound.tsx:96-102` — the idle-hand measure is a hand-written copy of
  `useHandAt` (`src/playlab/shared/hooks/useHandAt.ts:19`), without its re-measure on resize
  and without the "Watch carefully" line the other kit games say. Use `useHandAt(idle, stageRef, drum, drum)`.
- `components/DrumBeatsIcon.tsx:29` — hard-codes `/games/fluent3d/drum.png`; use
  `fluentSrc("drum")` from `src/playlab/shared/constants/fluent3d.ts:209` so the card follows the
  picture table. Low.

### Oversized / mixed responsibilities

None found. The biggest file is `BeatRound.tsx` (176 lines). `BeatRoundOf` holds two timers,
the voice and the render, but it is small enough to read in one go.

### Security

None found. No HTML injection, URL input, network, `postMessage` or storage beyond the kit
store, whose `merge` validates what it loads.

### Other issues noticed

- **Medium, bug:** `components/BeatRound.tsx:71-74` — the opening prompt uses
  `playSequence`, which calls `stopVoice()`. When the whole game is played, `NgHome` plays the
  module line (`playClip(m.clip)`, `NgHome.tsx:119-121`) right before the round mounts, and
  400 ms later this cuts it off, so "Little beats! Tap the drum." is never heard in full. The sibling
  kit games say their opening with `useSayOnEnter` (queued with `sayAfter`). Fix:
  `useSayOnEnter([firstClip(r.a)])`.
- **Low, bug:** `components/BeatRound.tsx:79-81` — the "more" line also uses `playSequence`.
  If the last number word runs past the 700 ms rest, it is cut off. Use `sayAfter`.
- **Low, bug (performance rule):** `styles/drum-beats.css:31-48` — `drb-ring` animates
  `box-shadow` forever while the drum waits; GAME_DEV says animate only `transform` and
  `opacity`. Draw the ring on a pseudo-element and pulse it with `transform`/`opacity`.
- **Low, bug (a11y):** `components/BeatRound.tsx:131` — `key={beats}` remounts the drum button
  on every beat, so keyboard focus is lost after the first press. Replay the bounce with
  `el.animate(...)` on a stable button instead.
