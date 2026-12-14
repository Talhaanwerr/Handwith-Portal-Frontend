# Magic Fill — developer notes

> Folder: `src/playlab/games/magic-fill/` · Root: `MagicFillGame.tsx` (`export function MagicFillGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Magic Fill is built on the painting kit. The kit doc,
`../../../shared/kits/paint-studio/game-dev/README.md`, covers the pictures, `PaintPicture`,
`PaintPots`, the paints and the worlds. The shell and the store come from the `ng` kit
(`../../../shared/kits/ng/game-dev/README.md`).

## 1. What the child does

Magic Fill is a colouring book where nothing can look bad. An animal stands on the studio table
in black lines, with paint pots beside it.

- **Picking and painting.** The child picks a pot, and its colour or pattern is said. Then the
  child taps a part of the animal, and the paint spreads out from the finger.
- **No wrong answers.** Any paint fits any part, and a painted part can be painted again with
  another pot. There is no wrong tap, so a run always ends with 3 stars.
- **When every part has paint.** The animal is named again and "comes alive". On the studio
  table it does a happy wiggle and hop (`JOY`). In Bring It Alive it swims, flies, hops or walks
  away into its own world (`EXITS`).

There are three lessons (modules) with 4 animals each (`ROUND_TOTAL = 4`; `ROUNDS` in
`constants/game.ts`):

| Lesson id             | Module     | Title              | Pots                                                                                | Animals (in order)           | World                                                     |
| --------------------- | ---------- | ------------------ | ----------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------- |
| `magic-fill-splash`   | `splash`   | Colour Splash      | 7 colours (`COLOUR_POTS`)                                                           | fish, owl, turtle, lion      | `StudioWorld` (easel shown)                               |
| `magic-fill-patterns` | `patterns` | Patterns & Glitter | 7 patterns (`PATTERN_POTS`: stripes, dots, stars, hearts, zigzag, glitter, rainbow) | butterfly, whale, duck, frog | `StudioWorld` (easel shown)                               |
| `magic-fill-alive`    | `alive`    | Bring It Alive     | 7 colours                                                                           | frog, butterfly, whale, lion | `SCENE_WORLD[pic.scene]` (park, sky, sea, park; no easel) |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `magic-fill` (line 1172), "Magic Fill", `category: "cognitive"`; hidden automatically because it is split (`games.ts:1209`)           |
| `src/constants/gameLessons.ts`                           | lines 254–258: `magic-fill-splash` → `splash`, `magic-fill-patterns` → `patterns`, `magic-fill-alive` → `alive`                       |
| `src/constants/shelfTitles.ts`                           | "Magic Fill" (category `creativity`), lines 192–196                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`        | line 390: `magic-fill` → `MagicFillGame` from `@games/magic-fill/MagicFillGame`                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 192–202: `default` plus per-module steps (`splash`, `patterns`, `alive`); in `GATED_GAMES` (913) and `LESSON_HOME_GAMES` (1046) |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | imports 112–115; map 268–270 → `MagicFill{Splash,Patterns,Alive}Icon` from `components/MfMini.tsx`                                    |
| `src/playlab/playlab.css`                                | none of its own; uses `paint-studio.css` (line 59) and `magic-colours.css` (line 58, for the sea and sky scenes)                      |
| `public/audio/magic-fill/`                               | `mf-*` lines (all recorded)                                                                                                           |
| `public/audio/names/`, `public/audio/friends/`           | animal names, colour pot names                                                                                                        |

## 3. File map

- `MagicFillGame.tsx` (39 lines): `useMagicFillStore` and `MagicFillGame`, which renders `NgShell`
  `guided` inside `apa-game ps-game` with `StudioWorld`.
- `constants/game.ts` (65 lines): `MfModule`, `TITLE`, `STORE_KEY` (`magic-fill-progress`),
  `ROUND_TOTAL` (4), `MODULES`, `ROUNDS`, `PROMPT` and `VOICE`.
- `components/FillRound.tsx` (244 lines):
  - timing constants: `NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`;
  - motion: `JOY` and `EXITS` now live in the kit (`shared/kits/paint-studio/constants/alive.ts`,
    moved Dec 14 so Brush Painter can share them);
  - `FillRoundOf` (76–234) and `FILL_ROUNDS` (237).
- `components/MfMini.tsx` (41 lines): `MINIS` (a half-painted card picture per lesson), `MfMini`
  (home and star cards), `MfIcon` and the three Library icons.
- `NEW-CLIPS.json`: 15 lines (`mf-welcome`, `mf-done`, `mf-mode-*`, `mf-tap-*`, `mf-pat-*`), all
  recorded.

## 4. Architecture

### 4.1 Screen flow

`NgShell` runs with `guided` but not `single`, so it has three modules.

```
home (lesson's Play card) --Play (How to Play gate)--> play: 4 × FillRound --> complete
```

- **In a lesson** (the normal case, since the card is split), `useGameLesson()` returns the
  lesson key. `NgShell` then:
  - keeps only that module;
  - uses its name as the title;
  - shows one Play card.
- **Outside a lesson,** the home screen shows three module cards.
- **`useGameSession`:** buckets `menu` / `play`.
  - `onHistoryPop` is `handlePop`. Inside a lesson it only resumes play if the store's module is
    this lesson's.
  - `onEnter` is `toHome`.

### 4.2 State

- **Store.** `createModuleStore("magic-fill-progress", ["splash", "patterns", "alive"], 4)`
  (`MagicFillGame.tsx:10`). One store serves all three lessons.
  - Fields: `screen`, `module`, `round`, `misses`, `best`.
  - Actions: `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`.
  - `partialize` keeps only `best`. `merge` validates through `numberMap` (1–3, known ids
    only). There is no version.
- **`FillRoundOf` local state:**
  - `selected`: the picked pot. It starts at `pots[(round * 3) % pots.length]`, so each round
    opens on a different pot.
  - `paint`: part id → `PaintId`.
  - `pops`: part id → `{ at, key, prev }`.
  - `popKey` (ref).
  - `line`: the clip ids shown in the guide bar.
  - `alive`.
  - `hand`.
  - `done`, derived: every part has paint.

### 4.3 Data model

- **Rounds.** `ROUNDS: Record<MfModule, PicId[]>` lists 4 picture ids per module, taken from
  the kit's `PICTURES`.
- **Prompts.** `PROMPT[module]` is the instruction said after the animal's name.
- **No self-check.**
  - Nothing checks that each `ROUNDS` list has `ROUND_TOTAL` entries.
  - The pictures are checked by the kit's `checkPictures`, which has no caller and must be run
    by hand today.
  - With fewer than 4 pictures, `PICTURES[ROUNDS[module][round]]` would be `undefined` and the
    round would crash.

### 4.4 Component tree

```
MagicFillGame
  <div class="apa-game ps-game">
    NgShell(title "Magic Fill", guided, roundCount 4, voice, store, modules, rounds = FILL_ROUNDS, Mini = MfMini, world <StudioWorld/>)
      play: FillRound → FillRoundOf(module, round, title, onDone, onHome, onExitPortal)
        NgStage playClass "ps-play ps-play--fill ps-play--studio|--<scene>" world <StudioWorld/> | <SCENE_WORLD[scene]/>
          overlay: celebration + TeachingHand (pot → part)
          .ps-board
            .ps-frame (picRef) > span.ps-easel (not in alive) + motion.div.ps-pic
                PaintPicture(pic, paint, pops, onTap = tap, className "ps-svg")
            PaintPots(pots, selected, onPick = pick)
Library: MagicFill{Splash,Patterns,Alive}Icon → MfIcon → IconFrame > PaintPicture(MINIS[id])
```

### 4.5 Shared code used

- **paint-studio kit:**
  - `PICTURES` and `Motion`;
  - `PATTERN_POTS`, `COLOUR_POTS`, `potClip`;
  - `PaintPicture`, `PaintPots`;
  - `StudioWorld`, `SCENE_WORLD`;
  - `svgPointIn`, `lineText`, `IconFrame`.
- **ng kit:**
  - `NgShell`, `NgStage`, `createModuleStore`, `RoundProps`;
  - `useRoundCelebration` (`solved`, `isSolved`, `burst`, `finish`, `say`, `overlay`);
  - `centreIn`.
- **Hooks and components:**
  - `shared/hooks/useIdleHand`: first hint at once, then every 10 s;
  - `shared/components/game/TeachingHand`.
- **Audio:** `shared/audio/voice` (`playClip`, `playSequence`, `sayAfter`, `clipText`) and
  `shared/audio/sfx` (`playClickSound`, `playStarPop`, `playFanfare`).

## 5. Round lifecycle

All steps are in `FillRoundOf` (`components/FillRound.tsx:76–234`).

1. **Open.** The animal scales in, from `scale 0.6, opacity 0, y 8%`, on a spring (stiffness
   260, damping 20). The cheer `cast` is the finished picture as the child painted it. It is
   built only once `done` is true.
2. **Intro.** A 450 ms timer runs `playSequence([pic.clip, PROMPT[module]])`, for example
   "Fish! Pick a paint. Then tap the picture!". The bar shows the same lines through
   `lineText(line, clipText)`. A tap does not cancel the intro.
3. **Hand.**
   - `useIdleHand(!!next && !solved, paintedCount)` arms it.
   - On the next animation frame, the hand goes from the picked pot (`[data-pot=selected]`, via
     `centreIn`) to the next blank part's `at` (via `svgPointIn`).
4. **Pick** (`pick`, line 154).
   - Ignored when the round is solved or done.
   - Otherwise it sets `selected`, sets `line = [potClip(p)]`, then plays `playClickSound()` and
     `playClip(potClip(p))`. That clip is "That one is red." or "Stripes!".
5. **Tap** (`tap`, line 165).
   - Ignored when the round is solved or done, or when the part already has the selected paint.
   - Otherwise it stores a pop `{ at, key, prev }`, sets `paint[part] = selected`, and calls
     `playStarPop()` and `burst(el)`.
   - Repainting a part with another paint pops again over the old one.
6. **Done** (the effect at lines 121–152), when every part has paint:
   - At `NAME_MS` (700 ms) the bar shows the name, and `sayAfter(pic.clip)` queues the name.
   - `go()` runs once the name has been said and `ALIVE_MIN_MS` (1500 ms) has passed, or at
     `ALIVE_LATEST_MS` (3800 ms) at the latest.
   - `go()` sets `alive`, then calls `playFanfare()` and `finish(picRef.current)`.
7. **Come alive.**
   - The `motion.div` animates to `JOY`, or to `EXITS[pic.motion]` in Bring It Alive. Both are
     multi-keyframe tweens that carry their own `transition`.
   - `finish` plays the correct sound and then a cheer. `onDone` fires after `ROUND_MS` and the
     cheer.
8. **Advance.** After round 4, `NgComplete` shows 3 stars (`onMiss` is never called), plays
   `mf-done` and records `best[module]`.

## 6. Lessons (split games only)

- **Lesson split.** `gameLessons.ts:254–258` splits the game into `magic-fill-splash`,
  `magic-fill-patterns` and `magic-fill-alive`.
- **How a lesson opens.**
  - `GamePlayer` wraps the game in `GameLessonProvider lesson={key}`.
  - Because `magic-fill` is in `LESSON_HOME_GAMES`, the lesson opens on the game's own home
    screen. Its Play button shows the How to Play card through `useHowToPlay().gate`, using
    `howToPlayFor("magic-fill", key)`, which gives the module's steps.
- **What a lesson changes.** `NgShell` reads the key with `useGameLesson()`
  (`NgShell.tsx:88–92`). The lesson's module is the only module, the title becomes the module
  name, and the home screen shows a single Play card.
- **Leaving.** Back and leave follow `useGameSession`. From home, Back leaves the game.
- **Shared progress.** All three lessons share the one store key `magic-fill-progress`. `best`
  is kept per module.

## 7. Audio

| Clip                                | Text                                                     | Used for                         |
| ----------------------------------- | -------------------------------------------------------- | -------------------------------- |
| `mf-welcome`                        | Welcome to Magic Fill!                                   | `VOICE.welcome`                  |
| `mf-done`                           | What a beautiful picture!                                | `VOICE.done`                     |
| `mf-mode-splash`                    | Colour Splash! Pick a colour and tap the picture.        | module intro                     |
| `mf-mode-patterns`                  | Patterns and glitter! Make it sparkle.                   | module intro                     |
| `mf-mode-alive`                     | Bring it alive! Colour the animal and watch it move.     | module intro                     |
| `mf-tap-splash`                     | Pick a paint. Then tap the picture!                      | `PROMPT.splash`                  |
| `mf-tap-patterns`                   | Pick a pattern. Then tap the picture!                    | `PROMPT.patterns`                |
| `mf-tap-alive`                      | Colour every part, and it comes alive!                   | `PROMPT.alive`                   |
| `mf-pat-stripes` … `mf-pat-rainbow` | Stripes! Dots! Stars! Hearts! Zigzags! Glitter! Rainbow! | pattern pots (`PATTERNS[].clip`) |

- **Other clips.**
  - Animal names: `name-<animal>` (`public/audio/names/`).
  - Colour pots: `friends-is-<colour>`.
- **Recording status.** All 15 `mf-*` files exist in `public/audio/magic-fill/`.
- **Cheers.** From `useRoundCelebration` (`cheerSeed: round + 11 + moduleIndex * 5`).
- **SFX.** `playClickSound` (pot), `playStarPop` (part), `playFanfare` (comes alive), plus the
  correct sound.
- **Music.** None of its own.

## 8. Styling and layout

- **No CSS file of its own.** Everything is `ps-` from `src/playlab/shared/kits/paint-studio/styles/paint-studio.css`.
  The `playClass` modifiers `ps-play--fill`, `ps-play--studio` and `ps-play--<scene>` are set,
  but no rule in `paint-studio.css` targets them (checked by grep). They are hooks only.
- **Sizes.** The pot size is `--ps-pot: min(15.5cqh, 9cqw)`. The picture frame keeps a 4/3
  aspect ratio. Portrait puts the pots under the picture.
- **Bring It Alive worlds.**
  - Sea and sky come from magic-colours, wrapped in `.mgc-game ps-scene`, so they need
    `magic-colours.css`.
  - The easel is hidden in this lesson, so the animal stands directly in its world.
- **Animation.**
  - framer-motion on `.ps-pic`: transform and opacity only.
  - The pop is an SVG circle radius inside `PaintPicture`.

## 9. How to extend

- **Add or swap an animal in a lesson.**
  - Edit `ROUNDS[module]` in `constants/game.ts`. Keep exactly `ROUND_TOTAL` (4) entries, or
    change `ROUND_TOTAL` for all modules. Nothing checks this, so a short list crashes the last
    round.
  - A new animal must first be added to the kit's `PICTURES`, with a `name-*` clip. Run
    `checkPictures` by hand.
  - For Bring It Alive, the animal's `scene` must exist in `SCENE_WORLD`, and its `motion` must
    exist in `EXITS`.
- **Add a lesson (module).**
  1. Add the id to `MfModule`.
  2. Add a `MODULES` entry with an `mf-mode-<id>` clip, a `ROUNDS` list and a `PROMPT` clip.
  3. Choose its pots in `FillRoundOf`. Today `pots` is `PATTERN_POTS` for `patterns` and
     `COLOUR_POTS` otherwise.
  4. Add a `MINIS` entry and an icon export in `MfMini.tsx`.
  5. Add `split("magic-fill", …)` in `gameLessons.ts`, a `shelfTitles.ts` id, a
     `GameSceneIcons` entry and `howToPlay.ts` module steps.
- **Add a line.** Add it to `manifest.json`, record it in `public/audio/magic-fill/`, and list
  it in `NEW-CLIPS.json`.
- **Change timings.** Edit `NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`, `JOY.transition` and
  the `EXITS` durations at the top of `FillRound.tsx`. Keep them as tweens: a spring takes only
  two keyframes.

Keep in sync:

- `ROUNDS` ↔ `ROUND_TOTAL`;
- `MODULES` ↔ `gameLessons.ts` ↔ `shelfTitles.ts` ↔ `howToPlay.ts` modules ↔ `GameSceneIcons`;
- pattern clips ↔ the kit's `PATTERNS`.

## 10. Gotchas

- **`JOY` and `EXITS` carry their own `transition`.** Framer-motion then ignores the
  component's spring `transition` prop for those targets. The spring prop applies only to the
  entrance. If you remove the `transition` inside `JOY` or `EXITS`, the multi-keyframe values
  would run on a spring and break.
- **The done effect depends on `finish`.** If `useRoundCelebration` ever returned a new `finish`
  on each render, the effect would restart its timers.
- **Repainting with the same pot is ignored.** A tap with the paint a part already has does
  nothing, on purpose (`paint[part.id] === selected`), so double taps do not re-pop.
- **One store for three lessons.** All lessons share `magic-fill-progress`. `handlePop` in
  `NgShell` guards against resuming another lesson's run after Back/Forward.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/magic-fill/components/FillRound.tsx:199-212` · `src/playlab/games/paint-number/components/MosaicRound.tsx:289-302` · `src/playlab/games/paint-number/components/NumberRound.tsx:221-234`
- 12 lines, 2 copies: `src/playlab/games/magic-fill/components/FillRound.tsx:112-127,200-213` · `src/playlab/games/paint-number/components/NumberRound.tsx:110-124,222-235`

<!-- /AUTO:DEAD-CODE -->

- `FillRoundOf` takes no `onMiss`, and there is no wrong path, so `misses` is always 0 and the
  star card always shows 3 stars. This is by design ("nothing can look bad"), not dead code.
- The `ps-play--fill`, `ps-play--studio` and `ps-play--<scene>` classes (`FillRound.tsx:197`)
  are not matched by any CSS rule. They are harmless hooks.

### Duplication

- `components/FillRound.tsx:26–38` (`NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`, `JOY`) is
  repeated in `src/playlab/games/paint-number/components/NumberRound.tsx:35–44`.
- The done effect `components/FillRound.tsx:121–152` is repeated in `NumberRound.tsx`
  (lines 118–149) and, with small changes, in
  `src/playlab/shared/kits/magic-colours/components/ColourRound.tsx:109–140`, `MosaicRound.tsx`,
  `TraceRound.tsx` and `MirrorRound.tsx`. This is the "name, then come alive" effect: `said`,
  `shown`, `go` and three timers.
- The rAF hand effect (lines 183–194) is repeated in the same files.
- Suggested fix: move `useNameThenAlive({ done, clip, nameMs, minMs, latestMs, onGo })`,
  `useHandBetween(...)` and `JOY` into the paint-studio kit.

### Oversized / mixed responsibilities

- `FillRoundOf` (`components/FillRound.tsx:76–234`, about 158 lines) mixes several jobs in one
  component:
  - the intro timer;
  - the done/alive timer machine;
  - audio for picks and taps;
  - hand measuring;
  - rendering.

  With the two hooks above, it would be about 80 lines of state plus JSX.

- It has no self-check: nothing asserts that each `ROUNDS[module]` list has `ROUND_TOTAL`
  entries (`constants/game.ts`), or that every picture used in `alive` has a world and an exit.
  Add a `checkRounds()` that also runs the kit's `checkPictures`, and call it from a shared
  check script or a test.

### Security

None found. The game runs on the client only. Persisted progress is validated by
`createModuleStore`'s `merge`.

### Other issues noticed

None beyond the above.
