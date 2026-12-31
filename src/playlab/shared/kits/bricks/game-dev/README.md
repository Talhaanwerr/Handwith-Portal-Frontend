# Bricks kit (brick engine) — developer notes

> Folder: `src/playlab/shared/kits/bricks/` · Root: `BrickShell.tsx` (`export function BrickShell`) and `BrickBoard.tsx` (`export const BrickBoard`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

This is not a game but the engine every brick game runs on. It draws interlocking plastic
bricks as SVG on a turntable plate and gives a child real building: drag a brick out of the
tray, it lifts over the plate already lined up with the studs above a green (fits) or red
(blocked) ghost, and drops on with a click, a ring and a short vibration. Placed bricks can be
picked up again, moved, turned or taken off (unless something rests on them). The plate can be
turned by buttons or by dragging the empty sky, tilted between a high and a low view and
zoomed. Tapping a tray brick without dragging places it by itself, for children who find
dragging hard.

What the kit gives a game:

- `BrickShell` — the frame: title screen (game model or module cards), the play screen the
  game draws, the star card ("done"), pill navigation, history, lessons and the How to Play
  gate.
- `BrickBoard` — the 3D board, tray, camera buttons, selected-brick tools, idle teaching
  hand and all drag plumbing. The game supplies the rules through `snap`, `accept` and
  `onPlaced`.
- `ModelView` (in `BrickShell.tsx`) — a small fixed model drawn with the same renderer
  (title cards, the "build this" reference, the star card).
- `RoundWin`, `ChipRain`, `BrickRain` (`RoundWin.tsx`), `RoundDots` — the per-round
  celebration and the round progress dots.
- `LooseBrick`, `PlateArt`, `BrickArt`, `BrickDefs`/`BrickDefsHost` (`BrickArt.tsx`) — the
  drawing pieces.
- Level data and self-checks for the shipped games in `constants/`.
- `styles/bricks.css` — every brick layout, prefix `bk-`.

Games, cards and lessons built on it (all in `src/playlab/games/`; grep of `kits/bricks`
finds no other importer):

| Game folder          | Card title (`games.ts`) | Lessons (`gameLessons.ts`)                                                     | Uses `BrickBoard`?                                                     |
| -------------------- | ----------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `brick-lab`          | Brick Lab               | `brick-lab-copy` (Copy the Design), `brick-lab-free` (Free Build)              | yes                                                                    |
| `brick-count-sort`   | Sort & Count            | `brick-count-sort-sort` (Colour Sort), `brick-count-sort-tower` (Number Tower) | Number Tower yes; Colour Sort uses `useDragDrop` and `LooseBrick` only |
| `brick-abc-tower`    | ABC Tower               | `brick-abc-tower-three/-five/-ten`                                             | yes                                                                    |
| `brick-build-steps`  | Build Steps             | not split                                                                      | yes                                                                    |
| `brick-pattern-wall` | Pattern Wall            | not split                                                                      | yes                                                                    |
| `brick-first-sound`  | First Sound             | not split                                                                      | yes                                                                    |
| `brick-spell-words`  | Spell Bricks            | not split                                                                      | yes                                                                    |
| `brick-plus-tower`   | Plus Tower              | not split                                                                      | yes                                                                    |

The Library card pictures for all eight live in `src/playlab/games/brick-lab/components/BrickIcons.tsx`
(they import `BrickArt`, `BrickDefs`, `PlateArt` from this kit).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | eight cards, lines 332–400. `brick-lab`, `brick-build-steps`, `brick-pattern-wall` are `cognitive`; `brick-spell-words`, `brick-first-sound`, `brick-abc-tower` `literacy`; `brick-count-sort`, `brick-plus-tower` `numbers`. The three split games' whole cards are auto-hidden (games.ts:1205–1222) and their lessons are shown instead. |
| `src/constants/gameLessons.ts`                           | `brick-abc-tower` (line 105), `brick-count-sort` (179), `brick-lab` (216)                                                                                                                                                                                                                                                                  |
| `src/constants/shelfTitles.ts`                           | Hungry for Letters (abc-tower), Sounds & Phonics (first-sound), Read & Spell (spell-words), My First Sums (plus-tower, count-sort), Build with Bricks (lab, build-steps, pattern-wall)                                                                                                                                                     |
| `src/features/super-admin/library/GamePlayer.tsx`        | lazy loaders lines 462–497, `brick-<id>` → `Brick<Name>Game`                                                                                                                                                                                                                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | one entry per game, lines 48–118 (module steps for abc-tower, count-sort, lab). All eight in `GATED_GAMES`; `brick-abc-tower`, `brick-count-sort`, `brick-lab` in `LESSON_HOME_GAMES`.                                                                                                                                                     |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | imports the eight icons from `@games/brick-lab/components/BrickIcons` (lines 141–149), map lines 296–301 and 313–314                                                                                                                                                                                                                       |
| `src/playlab/playlab.css`                                | line 100: `@import "./shared/kits/bricks/styles/bricks.css";`                                                                                                                                                                                                                                                                              |
| `public/audio/…`                                         | brick lines in `public/audio/bricks/*.mp3`; colour lines `friends-block-*` / `friends-is-*`; plus shared `letter-*`, `phonics-*`, `number-*`, `name-*`, `cheer-*` clips. All 90 brick clip ids used by the games are in `src/playlab/shared/audio/manifest.json`.                                                                          |
| `public/games/<id>/`                                     | none (everything is drawn)                                                                                                                                                                                                                                                                                                                 |

## 3. File map

| File                    | Lines    | Purpose                                                                                                                      |
| ----------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `BrickShell.tsx`        | 408      | `BrickShell` frame, `PlayApi`, `ShellModule`, `ModelView`, private `Splash` and `Done`                                       |
| `BrickBoard.tsx`        | **998**  | The board: camera, tray, drag/tap/orbit plumbing, tools, idle hand, render                                                   |
| `BrickArt.tsx`          | 363      | SVG drawing: `BrickDefs` (shared gradients), `BrickDefsHost`, `BrickArt`, `PlateArt`, `LooseBrick`, `footprint`, `BrickTone` |
| `geometry.ts`           | 349      | Units, `COLORS` palette, `Brick`/`BrickKind`/`View` types, `project`/`unproject`, `boxShape`, `shade`, `drawOrder`           |
| `world.ts`              | 122      | Plate rules: `Plate`, `Spot`, `occupancy`, `fits`, `isFree`, `topLevel`, `landingAt`, `newBrickId`                           |
| `RoundWin.tsx`          | 92       | `RoundWin` (label card), `ChipRain`, `BrickRain`                                                                             |
| `RoundDots.tsx`         | 18       | Round progress dots                                                                                                          |
| `ConfettiBrick.tsx`     | 21       | One confetti brick + `CONFETTI_COLORS` (used by `RoundWin.tsx`)                                                              |
| `feel.ts`               | 12       | `snapBuzz()` — 14 ms `navigator.vibrate` on a snap                                                                           |
| `constants/models.ts`   | 275      | Hero models, `STEP_MODELS` (6), `PATTERNS` (6), `TOWER_*`, `FACTORY_ROUNDS` (3), `checkAll`                                  |
| `constants/literacy.ts` | 87       | `inkColor`, `threeLetters`, `SOUND_WORDS` (10), `SOUND_POOL`, `ABC_RUNS`, `ABC_RUN_SETS`, `checkLiteracy`                    |
| `constants/maths.ts`    | 42       | `PLUS_ROUNDS` (8), `FIRST_COLOR`/`ADD_COLOR`, `MATH_PLATE`, `MATH_SPOT`, `checkMaths`                                        |
| `constants/spell.ts`    | 78       | `SPELL_WORDS` (10), `SPELL_PLATE`, `letterColor`, `spellChoices`, `checkSpell`                                               |
| `styles/bricks.css`     | **1898** | All brick layouts, prefix `bk-`                                                                                              |

## 4. Architecture

### 4.1 Screen flow

`BrickShell` owns a three-screen machine in local state (`BrickShell.tsx:94`):

```
splash ──Play (gate → How to Play card)──▶ play ──api.finish()──▶ done
   ▲                                        │                    │
   └──────── Back pill / api.home() ◀───────┴──── Home / Back ◀──┘
                                                   Play again ──▶ play (run + 1)
```

- `useGameSession({ screen, step: screen === "splash" ? "menu" : "play", onHistoryPop, onEnter })`
  (`BrickShell.tsx:109–116`). A pop to `menu` calls `home()`; a pop to `play` sets `play`.
  `onEnter` re-selects the lesson module and shows the splash.
- The play layer is keyed `play-${run}`, so every Play / Play again remounts the game's
  round component from scratch.
- Screens cross-fade with `SCREEN_TRANSITION` inside one `AnimatePresence` (no `mode="wait"`).
- The splash always has "Back to Games" (`router.replace(PORTAL_ROUTE)`); play and done have the
  "Back" pill (to this game's title) and `LeavePill` (to the portal).

### 4.2 State

No store and nothing persisted: brick games are session-only.

`BrickShell` local state: `mod` (active module index), `screen`, `run` (bumped on every
Play), `made` (the child's own model and plate for the star card, set by `finish`).

`BrickBoard` is controlled: the game owns `bricks` and receives every change through
`onChange`. The board keeps only view and gesture state: `yaw`, `high` (pitch), `zoom`,
`turned` (tray rotated), `held` (brick in the hand), `landing` (current snap result),
`selected` (brick showing its tools), and the effect counters `dropped`, `ring`, `bump`.
Refs mirror `view` and `bricks` (`viewRef`, `bricksRef`) so window listeners read live values.

Each game round component keeps its own round index, `bricks`, `won`, and (for the guided
games) the crossed-out tray list.

### 4.3 Data model

Units are studs (`geometry.ts:1–16`): one stud pitch = 1, `BRICK_H = 1.2`, `STUD_R = 0.3`,
`STUD_H = 0.21`, `PLATE_H = 0.32`.

- `Brick` (`geometry.ts:39`): `id`, `w`, `d`, `color: BrickColor`, optional `tag` (printed
  letter), optional `face`, and its back-left cell `x`, `z` plus level `y` (0 = on the plate).
- `BrickKind` (`geometry.ts:56`): a brick without a place (`w`, `d`, `color`, `tag?`) — what
  the tray offers.
- `COLORS` (`geometry.ts:24`): ten colours, each with `hex`, `clip` (`friends-block-<c>`,
  "Red block!") and `is` (`friends-is-<c>`, "That one is red."); `is` is `null` for teal,
  white and black.
- `Plate` `{ w, d }` and `Spot` `{ x, z, y, w, d }` (`world.ts`).
- `View` (`geometry.ts:63`): `yaw`, `pitch`, `scale` (px per stud), screen origin `ox/oy`,
  orbit centre `cx/cz`.

Plate rules (`world.ts`): a brick fills whole cells, one level tall; it may sit on the plate
or on any level where at least one of its cells has a brick below (overhangs allowed); two
bricks never share a cell (`fits`). A brick with anything resting on it cannot be lifted
(`isFree`). `landingAt` casts the finger's ray down through every level from the top and
returns the first level where the brick fits and is supported, clamping it in from the plate
edge; over the plate but blocked returns the ground spot with `ok: false` (red ghost); off the
plate returns `null`.

Per-game data in `constants/`:

| Data                             | Entries                                                         | Used by                                                     |
| -------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- |
| `STEP_MODELS` (models.ts:69)     | 6 models: tower, duck, car, house, tree, robot (3–6 steps each) | build-steps; duck and house also feed brick-lab's `DESIGNS` |
| `PATTERNS` (models.ts:155)       | 6 levels: AB, AB, AAB, ABB, ABC, ABAC; 6 or 8 long, 3–4 given   | pattern-wall                                                |
| `TOWER_TARGETS` (models.ts:185)  | `[3, 5, 4, 7, 6, 10]`                                           | count-sort Number Tower                                     |
| `FACTORY_ROUNDS` (models.ts:227) | 3 rounds: 2 bins/6 bricks, 3/8, 4/10                            | count-sort Colour Sort                                      |
| `HERO_*` (models.ts:17–60)       | title-screen models                                             | all                                                         |
| `SOUND_WORDS` (literacy.ts:43)   | 10 words (ball … whale)                                         | first-sound                                                 |
| `ABC_RUN_SETS` (literacy.ts:65)  | three: 9 runs, five: 5 runs, ten: 3 runs                        | abc-tower                                                   |
| `PLUS_ROUNDS` (maths.ts:16)      | 8 sums, all answers 2–5                                         | plus-tower                                                  |
| `SPELL_WORDS` (spell.ts:17)      | 10 three-letter words                                           | spell-words                                                 |

Answers are derived, never stored: `patternColor(p, i)`, the first letter of the word, the
next letter of the run, `a + b`. Tray choices are deterministic (no `Math.random`):
`threeLetters` and `spellChoices` use `unit()` from `@shared/utils/hash`; `patternChoices`
and `stepChoices` rotate by level index.

Self-checks: `checkAll()` (models.ts:268, which runs `checkStepModel`, `checkFactory`,
`checkPattern`), `checkLiteracy(has)` (literacy.ts:73), `checkMaths(has)` (maths.ts:34),
`checkSpell(has)` (spell.ts:67), plus `checkDesigns()` in `brick-lab/constants/designs.ts:157`.
`has` is a manifest lookup (clip id exists). **Nothing calls any of them today** — run them by
hand (for example from a scratch script or a test) after changing the data.

### 4.4 Component tree

```
<Brick<Name>Game>                       game folder, ~40 lines
  <BrickShell title tagline hero heroPlate welcomeClip doneClip play | modules world>
    <GameStage>
      .bk-root
        <BrickDefsHost/>                 shared gradients, once per page
        splash: <Splash> → <Playroom roomy/>, NavPillButton "Back to Games",
                 <ModelView> hero or one .bk-module card per ShellModule, Play button
        play:   <Playroom/>, NavPillButton "Back", <LeavePill/>,
                 module.play(api) or play(api)  ← the game's round component
                   <BrickBoard …props>
                     .bk-scene svg: PlateArt, shadows, hints, BrickArt per brick (drawOrder),
                                    landing ghost, marks, ring
                     held brick (.bk-held, moved by CSS vars)
                     selected-brick tools (turn / off), camera buttons
                     tray (.bk-tray) of LooseBrick buttons (+ trayExtra, trayLabel, crossed-out)
                     <TeachingHand/> when idle
                     children (HUD cards, RoundDots, RoundWin)
        done:   <Done> → GodRays, ChipRain 40, BrickRain 18, ModelView (child's model or hero),
                 clipText(cheerFor(run + title.length)), Play again, Home
```

`ShellModule` (`BrickShell.tsx:56`): `id` (must equal the lesson key), `label`, optional
`clip` (said when the card is played), `hero`, `heroPlate`, optional `plateColor`,
optional `doneClip`, `play(api)`.

`PlayApi` (`BrickShell.tsx:28`): `finish(model?, plate?)` (star card, showing `model` when
given), `home()` (title screen), `exit()` (portal).

`BrickBoardProps` (`BrickBoard.tsx:72`), the ones games use:

| Prop                                                             | Meaning                                                                                                                                                                                    |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `plate`, `bricks`, `onChange`, `tray`                            | required; the board is controlled                                                                                                                                                          |
| `snap(kind, free, bricks, via)`                                  | where a held brick must land. `via` is `"drag"` (free = natural landing or null off the plate), `"tap"` (tray tap) or `"hand"` (idle hand target). Return `null` for "not over the board". |
| `accept(brick, rest)`                                            | final word on a drop; false → thud, bump, `onRejected`                                                                                                                                     |
| `onPlaced(brick, next)`, `onRejected(brick)`, `onRemoved(brick)` | rule callbacks                                                                                                                                                                             |
| `editable` (default true)                                        | lift, move, turn, remove placed bricks; guided games pass `false`                                                                                                                          |
| `hints`                                                          | translucent bricks (Build Steps' "shadow")                                                                                                                                                 |
| `marks`                                                          | glowing outlines "build here"                                                                                                                                                              |
| `levels` (default 4)                                             | height the camera keeps in frame                                                                                                                                                           |
| `locked`                                                         | freeze input (intro line, celebration)                                                                                                                                                     |
| `handFrom`                                                       | tray index the idle hand demonstrates; needs `snap` (the hand asks `snap(…, "hand")`)                                                                                                      |
| `trayOff(kind, i)`                                               | tray bricks shown crossed out and not pickable                                                                                                                                             |
| `trayLabel`, `trayExtra`                                         | per-brick label, extra controls in the tray strip                                                                                                                                          |
| `plateColor`, `initialYaw` (default -0.62)                       | look                                                                                                                                                                                       |
| `topInset` (≤ 20 % of height) / `topInsetFor(h, w)` (≤ 60 %)     | strip kept clear for HUD cards                                                                                                                                                             |
| `children`                                                       | HUD rendered over the scene                                                                                                                                                                |

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `useHowToPlay().gate(fn, moduleId)`, `useGameLesson()`,
  `useSayOnEnter` (welcome line), `NavPillButton`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`.
- `Playroom`, `LeavePill` from `@shared/kits/puzzles/components/JfStage`; `useFinaleCheer`
  from `@shared/kits/puzzles/components/Cheer`; `GodRays`.
- `cheerFor` (`@shared/audio/cheers`), `clipText`, `playClip`; SFX `playClickSound`,
  `playPickUpSound`, `playSnapSound`, `playThudSound`.
- `useElementSize` (board size), `useIdleHand` + `TeachingHand` (idle hand), `cssVars`.
- Games add: `useIntro` / `useAfterVoice().thenAfter` (`@shared/hooks/useAfterVoice`),
  `Picture` (`@shared/art/PictureArt`), `useDragDrop` (Colour Sort).

## 5. Round lifecycle

The kit does not own rounds; every guided game follows the same pattern on top of it:

1. **Open.** The round component keys `BrickBoard` by round index (`key={ri}`) so camera and
   gesture state reset. `useIntro(lines, roundKey)` speaks the round's line(s) and returns
   `true` until the whole line has been said; the game passes `locked={intro || won}`.
2. **Hint.** `handFrom` points the idle hand at the tray index of the right brick once
   `useIdleHand` decides (at once for the first hint, then after 10 s idle). The board
   asks `snap(kind, null, bricks, "hand")` for the target, measured in an animation frame.
3. **Input.**
   - Drag: `startTray` / `startBrick` record a `Drag` in a ref; after `DRAG_PX = 8` px the
     brick is picked up (`setHeld`). On every move the held brick is moved by CSS variables
     `--bk-hx/--bk-hy` (no render) and `updateLanding` calls `resolve` → `landingAt` →
     `snap(…, "drag")`; React state changes only when the landing cell key changes.
   - Tap on a tray brick: `tapPlace` uses `snap(…, "tap")`, or the free spot nearest the plate
     centre, as low as possible.
   - Tap on a placed brick: toggles its tools (turn, off). Drag on empty sky: orbit, folded
     to one render per frame (`orbitTo`). Key `r` turns the held brick.
4. **Drop** (`commit`, `BrickBoard.tsx:362`). No result or `ok: false` → thud (a lifted brick
   dropped off the plate is removed). Otherwise the brick is built, `accept` is asked; refused
   → thud + bump + `onRejected`. Accepted → `onChange([...rest, brick])`, snap sound,
   `snapBuzz()`, drop animation, ring, then `onPlaced(brick, next)`.
5. **Wrong answer.** Guided games cross the refused tray brick out (`trayOff`) and say a hint
   once per wrong choice (the `cross(id)` helper returns `true` only the first time).
6. **Right answer / round won.** `onPlaced` either says a short line (colour, number, phonic)
   or, when the round is complete, sets `won`, plays `playStarPop()`, shows `<RoundWin>`, and
   calls `thenAfter([...lines, cheerFor(seed)], next)`. `next` clears the bricks and moves to
   the next round, or calls `api.finish(model, plate)`.
7. **Finish.** `Done` shows the model, says `cheerFor(run + title.length)` then the
   `doneClip` (`useFinaleCheer`). Nothing is saved.

## 6. Lessons (split games only)

`BrickShell` reads `useGameLesson()` (`BrickShell.tsx:88–93`). When the key matches a
`ShellModule.id`, the splash shows that module's label and hero with a single Play button (no
module cards), Play goes straight into that module, and Back from play returns to this
one-button title. `gate(…, moduleId)` shows that module's How to Play steps. Module ids must
equal the lesson keys in `gameLessons.ts` and the `modules` keys in `howToPlay.ts`:

- `brick-lab`: `copy`, `free`
- `brick-count-sort`: `sort`, `tower`
- `brick-abc-tower`: `three`, `five`, `ten`

## 7. Audio

- Kit itself: welcome clip on the splash (`useSayOnEnter`), module `clip` on Play,
  `cheerFor(run + title.length)` + `doneClip` on the star card.
- Colour lines from `COLORS[c].clip` (`friends-block-*`) and `COLORS[c].is`
  (`friends-is-*`).
- Game clip prefixes: `brick-lab-*`, `brick-copy-*`, `brick-countsort-*`, `brick-factory-*`,
  `brick-tower-*`, `brick-steps-*`, `brick-model-*`, `brick-pattern-*`, `brick-sound-*`,
  `brick-abc-*`, `brick-plus-*`, `brick-spell-*`, plus `instr-sort-done`, `count-done`,
  `math-plus`, `math-makes`, `mouse-count-again`, `word-small`, `word-big`, `instr-try-again`,
  `cheer-great-job`, `letter-*`, `phonics-*`, `number-*`, `name-*`, `word-bed`.
- SFX: `playClickSound`, `playPickUpSound`, `playSnapSound`, `playThudSound`, `playStarPop`.
- No `NEW-CLIPS.json` in any brick folder; every id used is in the manifest.

## 8. Styling and layout

- One sheet, `styles/bricks.css` (1898 lines), prefix `bk-` (unique in the repo). Sections:
  title and star card (38), board (179), tray (394), HUDs (568), Colour Sort factory (740),
  letter bricks (940), module cards / dots / ring (1052), First Sound (1159), ABC Tower
  (1216), Plus Tower sum card (1441), Copy the Design (1569), and later per-game blocks.
- `.bk-root` / `.bk-layer` fill the stage absolutely. The board measures itself with
  `useElementSize` and fits the plate: `scale = min(0.9 w / diag, 0.9 (h − inset) / (diag ·
sin pitch + tall + 0.6)) · zoom`, never below 4 px/stud. `tall` grows with the build (up to
  `levels`), so the camera eases out as a tower rises.
- Breakpoints: `max-height: 520px` (short landscape phones, many blocks), `orientation:
portrait` (tray becomes a bottom strip), `max-width: 900px / 760px / 700px` for card sizes.
- **The tray on a phone.** Upright, a tray of up to five bricks shares the strip's width
  (`.bk-tray-row:not(:has(> :nth-child(6)))`: each brick `flex: 1 1 0`, never wider than
  `--bk-item`), so all five letter bricks show without scrolling. `BrickBoard` draws the
  Turn button only when some tray brick is not square (`tray.some((k) => k.w !== k.d)`):
  turning a square brick changes nothing.
- **The design picker on a sideways phone.** `.bk-pick` is a size container (`bk-pick`), so
  its cards can be sized from the room the Library frame really gives (the kit's `vh` is the
  whole window). `@media (orientation: landscape) and (max-height: 520px)`: four cards across,
  two rows, each model `calc((100cqh - 48px) / 2 - 33px)` tall, the `.bk-pick-kind` line hidden.
- **Copy the Design on a sideways phone.** `.bk-copy-msg` is anchored top-left with
  `max-width: calc(100% - 176px)` (it was centred with `100% - 520px`, a 36px strip on a
  667px phone), and `.bk-copy-actions` starts at `left: 8px` so the buttons clear the camera.
- z-index inside the board: scene 3, tray 10, camera buttons and swatch bar 12, tools 15,
  held brick 40; title card layer 5.
- Performance rules the kit follows (keep them): no render per finger move (held brick moves
  by CSS variables, landing re-renders only on a new cell), one shared set of gradients
  (`BrickDefsHost`, object-bounding-box units), soft shadows from two polygons instead of a
  blur filter, brick and shadow markup built as strings and injected
  (`dangerouslySetInnerHTML`) because thousands of small React nodes were too slow, the
  selected-brick glow dropped during a turn.
- Painter's order: `drawOrder` (`geometry.ts:274`) sorts bricks with a separating-axis test
  and Kahn's topological sort (ties broken by depth) — needed because the camera orbits.

## 9. How to extend

**Add a new brick game**

1. Create `src/playlab/games/brick-<id>/Brick<Name>Game.tsx` exporting
   `Brick<Name>Game`. Render `<BrickShell title tagline hero heroPlate welcomeClip doneClip
play={(api) => <Round api={api} />} />` (or `modules={MODULES}` for several activities).
2. Write the round component: own `bricks` with `useState`, render `<BrickBoard key={round}
plate bricks onChange={setBricks} tray snap accept onPlaced editable={false} locked={busy}
handFrom marks>`; put the HUD card, `<RoundDots>` and `{won && <RoundWin label>}` as
   children. Copy the shape of `brick-pattern-wall` (smallest guided example) or
   `brick-plus-tower` (no `accept`, colour switches mid-round).
3. Put level data that another brick game might share in `shared/kits/bricks/constants/`,
   with a `check<Name>()` beside it; otherwise in the game folder. Run the check by hand
   (nothing calls the checks today).
4. Wire it: `src/constants/games.ts` card; loader in `GamePlayer.tsx`; How to Play steps in
   `howToPlay.ts` and the id in `GATED_GAMES`; an icon in
   `src/playlab/games/brick-lab/components/BrickIcons.tsx` mapped in `GameSceneIcons.tsx`; a
   shelf in `shelfTitles.ts`.
5. CSS: add a `/* ── <Game> ── */` section to `styles/bricks.css` with `bk-<game>-…` classes;
   check `max-height: 520px` and portrait.
6. Audio: add clips to `src/playlab/shared/audio/manifest.json` and `public/audio/bricks/`.

**Add modules / a lesson split** — give `BrickShell` a `MODULES: ShellModule[]`; add the
split to `gameLessons.ts` with the same keys, `modules` steps in `howToPlay.ts`, the lesson ids
in `shelfTitles.ts`, and the id to `LESSON_HOME_GAMES`.

**Add a level** — append to the data array (`PATTERNS`, `STEP_MODELS`, `SOUND_WORDS`, …).
`RoundDots` and round counts follow the array length. Run the matching check by hand.

**Add a colour** — add it to `COLORS` with its clip ids (or `null`), add `.bk-c--<colour>`
in `bricks.css` (pips, swatches, letter cells read it), and record `friends-block-<c>`.

**Add a board feature** — add an optional prop to `BrickBoardProps` with a default that keeps
current games unchanged. Keep gestures in refs and window listeners; never set React state on
every pointer move.

Keep in sync: data ↔ check function ↔ manifest clips ↔ `howToPlay.ts` steps ↔ module ids ↔
lesson keys ↔ `BrickIcons.tsx`.

## 10. Gotchas

- The board is controlled. If `onChange` does not store the new list, the brick vanishes
  after the snap sound.
- `handFrom` without `snap` shows no hand: the hand's target comes from
  `snap(…, "hand")`.
- `snap(…, "drag")` gets `free = null` when the finger is off the plate; every game returns
  `null` then, otherwise a brick dropped anywhere would land.
- `topInset` is capped at 20 % of the scene height; for a big picture card use
  `topInsetFor` (capped at 60 %).
- Key the board by round (`key={ri}`); otherwise yaw, zoom and the turned tray carry over.
- `newBrickId()` is a module-level counter (`b1`, `b2`, …). Hand-written level bricks must
  use other ids (`g0-1`, `h1`, `a0-0`) to avoid clashes.
- `BrickDefsHost` must be on the page for any brick to have gradients; `BrickShell` mounts it.
  Card icons render `BrickDefs` with their own id.
- A refused brick only bumps when `accept` says no; a `snap` result with `ok: false` is a
  plain thud with no `onRejected`.
- `commit` builds a brick with `tag` from the kind but no `face`; letter prints go on the face
  most turned to the camera.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/bricks/constants/literacy.ts:73` — `checkLiteracy()`
- `src/playlab/shared/kits/bricks/constants/maths.ts:34` — `checkMaths()`
- `src/playlab/shared/kits/bricks/constants/models.ts:268` — `checkAll()`
- `src/playlab/shared/kits/bricks/constants/spell.ts:67` — `checkSpell()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `BrickArt.tsx:177 BrickTone`, `BrickBoard.tsx:72 BrickBoardProps`, `literacy.ts:37 SoundWord`, `literacy.ts:62 ABC_RUNS`, `maths.ts:10 PlusRound`, `models.ts:61 StepModel`, `models.ts:146 PatternLevel`, `models.ts:203 FactoryRound`, `models.ts:239 checkStepModel`, `models.ts:249 checkFactory`, `models.ts:258 checkPattern`, `spell.ts:11 SpellWord`, `geometry.ts:18 STUD_R`, `geometry.ts:78 Pt`, `geometry.ts:143 Face`, `geometry.ts:150 StudShape`, `world.ts:60 topLevel`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 14 lines, 2 copies: `src/playlab/shared/kits/bricks/RoundWin.tsx:74-89` · `src/playlab/shared/kits/puzzles/components/Cheer.tsx:121-136`

<!-- /AUTO:DEAD-CODE -->

- `BrickBoard.tsx:94–98, 161–163, 370, 508, 838` — props `tapRemoves`, `noTray`, `canRemove`
  and their branches are never passed by any game (grep). They were for Take Away Tower, which
  is gone; `constants/maths.ts:5` ("PLUS TOWER and TAKE AWAY TOWER") and `bricks.css:1441`
  still name it. Medium: three code paths nobody can test. Fix: remove the props and branches,
  update the two comments.
- `BrickArt.tsx:65` — the `${id}-soft` blur filter is defined but nothing references it
  (shadows now use two polygons). Remove it. Low.
- `BrickArt.tsx:273` and `BrickBoard.tsx:692` — comments still say the shadows are blurred by
  the shared filter. Update them. Low.
- `BrickShell.tsx:201–202` — `ModelView` `yaw` and `pitch` parameters are never passed
  (always -0.62 / 0.62). Low; keep or inline.
- `checkAll` (`constants/models.ts:268`), `checkLiteracy` (`constants/literacy.ts:73`),
  `checkMaths` (`constants/maths.ts:34`), `checkSpell` (`constants/spell.ts:67`) have no caller
  in the repo, so the data is never actually checked; run them from a shared check script or a
  test.

### Duplication

- The crossed-out tray block (`NONE` constant, `missed` state keyed by round and step,
  `trayOff`, `cross`) is copied in four games: `brick-pattern-wall/BrickPatternWallGame.tsx:56,
131–145`, `brick-first-sound/BrickFirstSoundGame.tsx:55, 113–126`,
  `brick-spell-words/BrickSpellWordsGame.tsx:59, 131–144`,
  `brick-abc-tower/BrickAbcTowerGame.tsx:91, 185–198`. Medium. Fix: a kit hook
  `useCrossedOut(stepKey)` returning `{ trayOff, cross }`.
- `brick-lab/components/BrickIcons.tsx:16–72` (`IconScene`) re-implements the `ModelView`
  camera fit (`BrickShell.tsx:214–229`). Low. Fix: let `ModelView` take a defs id and reuse it.
- `soundInset` (`brick-first-sound/BrickFirstSoundGame.tsx:46`) and `spellInset`
  (`brick-spell-words/BrickSpellWordsGame.tsx:37`) are the same formula (104 vs 100 px). Low.
  Fix: one `pictureCardInset(extra)` in the kit.
- Undo / Clear buttons are written twice in brick-lab (`BrickLabGame.tsx:117–140`,
  `components/CopyDesign.tsx:180–200`). Low.

### Oversized / mixed responsibilities

- `BrickBoard.tsx` is 998 lines; the component body runs from line 151 to about 757 and mixes
  camera maths, drag plumbing, the selected-brick tools, the idle hand and the render. Low (it
  is ordered and commented). Split along its own section comments: `useBrickCamera`,
  `useBrickDrag`, `<BrickTools>`, `<BrickTray>`.
- `styles/bricks.css` is 1898 lines with per-game sections; its header (`bricks.css:1–6`)
  still says "five games" and points at `engine/BrickArt`, and `geometry.ts:4–5` lists the
  same five. Low. Fix: update the headers; consider one CSS file per game section.

### Security

- `dangerouslySetInnerHTML` at `BrickArt.tsx:174, 258, 261` and `BrickBoard.tsx:706`. The
  markup is built from numbers, fixed palette hexes and the brick `tag`, which is escaped
  (`&`, `<`) at `BrickArt.tsx:229`. All data is in-repo constants, nothing comes from users or
  the URL. No real risk today; keep the escape if tags ever come from input. No storage, no
  fetches.

### Other issues noticed

- `BrickBoard.tsx:151` — `BrickBoard` is wrapped in `memo`, but every game passes inline
  callbacks or children (`onRejected={(b) => …}`, `accept={(b) => isTarget(b, target)}`,
  `trayLabel`), so the memo never skips a render. Low. Either drop `memo` or have games pass
  stable callbacks.
