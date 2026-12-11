# Silly Animal Repair Shop — developer notes

> Folder: `src/playlab/games/animal-repair/` · Root: `AnimalRepairGame.tsx` (`export function AnimalRepairGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

A soft toy sits on a repair-shop workbench (a plain warm wall, a floor band, a wooden bench with two
drawers, a pegboard of tools on the wall). Beside the toy, a wooden kit tray holds three loose parts
on white cards. The child picks one of two modules on the title screen; each module is **4 rounds**
(`ROUND_COUNT` in `src/playlab/shared/kits/ng/constants/kit.ts`).

- **What's Missing?** (`missing`) — the toy has lost one part. The place is drawn as a dashed,
  softly pulsing outline of that part, and the toy looks sad. The voice says which part came off
  ("Oh no! The ears came off. Find them!"). Drag (or tap) the right part from the kit: it pops on,
  the toy wiggles, blinks, smiles and sparkles. Rounds (`MISSING_ROUNDS`): bunny ears, elephant
  trunk (nose), cat tail, lion mane.
- **Silly Mix-up** (`silly`) — the toy is wearing another toy's part and looks puzzled. "Oh, silly!
  Tap the silly part." Tapping the silly part boings it off (750 ms); tapping one of the toy's own
  parts only wiggles that part (no miss). Then the place is empty and the kit comes out: "Now find
  the right one!" — drag or tap the toy's own part. Rounds (`SILLY_ROUNDS`): bunny wearing a cat
  tail, cat wearing bunny ears, mouse wearing a lion tail, lion wearing a bunny tail.

Wrong part (dropped on the gap or tapped): the wrong sound, "Try again!", it glides back, shakes and
stays crossed out (cannot be tried again); each wrong part is one miss. A part dropped on open ground
just glides home (no miss). After 4 rounds the kit's star card shows 1–3 stars from the misses
(`starsFor`: 0 → 3, 1–3 → 2, more → 1).

The cast: 5 toys (`ANIMAL_IDS`: bunny, elephant, cat, mouse, lion), 9 loose parts (`PARTS`), 4 kinds
of place (`Kind`: ears, nose, tail, mane). Every toy is built on one skeleton, so any ears fit any ear
place — that is what makes the mix-ups possible.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "animal-repair"` (line 1108), title "Silly Animal Repair Shop", `category: "cognitive"`, glyph 🧸. Hidden on the shelf automatically because it is split (`GAMES` sets `hidden: true` for any game in `GAME_LESSONS`); `/play/animal-repair` still plays the whole game. |
| `src/constants/gameLessons.ts`                           | `split("animal-repair", …)` (line 208): `animal-repair-missing` "What's Missing?" (key `missing`), `animal-repair-silly` "Silly Mix-up" (key `silly`). Keys are the module ids.                                                                                               |
| `src/constants/shelfTitles.ts`                           | Shelf "Look & Find" (`category: "thinking"`), line 177: `range("animal-repair", ["missing", "silly"])`, next to sock-case, whats-inside and find-the-mouse.                                                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`        | Line 512: `"animal-repair"` → `import("@games/animal-repair/AnimalRepairGame").then((m) => ({ default: m.AnimalRepairGame }))`. Lesson ids resolve to it through `GAME_LESSON_BY_ID`.                                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`              | `"animal-repair"` (line 12): `default` lines plus per-module lines for `missing` and `silly`. In `GATED_GAMES` (line 896) and `LESSON_HOME_GAMES` (line 1039).                                                                                                                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `AnimalRepairIcon` (import line 131, map line 304); lesson ids get the same icon through `GAME_SCENE_ICONS`.                                                                                                                                                                  |
| `src/playlab/playlab.css`                                | Line 103: `@import "./games/animal-repair/styles/animal-repair.css";` (the kit's `ng.css` is imported separately).                                                                                                                                                            |
| `public/games/animal-repair/`                            | none (all art is inline SVG).                                                                                                                                                                                                                                                 |
| `public/audio/animal-repair/`                            | 10 MP3s: `welcome`, `done`, `mode-missing`, `mode-silly`, `lost-ears`, `lost-nose`, `lost-tail`, `lost-mane`, `silly`, `find-right`.                                                                                                                                          |

## 3. File map

| File                                   | Purpose                                                                                                                                                                                                                          |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimalRepairGame.tsx` (42)            | Root. Maps module ids to round components and hands everything to `NgShell`; mounts `CandyDefs` once as the shell's `children`.                                                                                                  |
| `store/animalRepairStore.ts` (7)       | `useAnimalRepairStore = createModuleStore("animal-repair-progress", MODULE_IDS)`.                                                                                                                                                |
| `constants/rounds.ts` (216)            | Modules, voice ids, the toys and parts (`PARTS`), round data, derived answers (`ownPart`, `rightPart`), kit shuffle (`trayFor`), `checkRounds()`.                                                                                |
| `components/RepairRound.tsx` (**429**) | `MissingRound`, `SillyRound` (thin wrappers) and the shared `RepairRound` (phases, taps, drag, idle hand, JSX) plus the memoised `KitPart` button.                                                                               |
| `components/AnimalParts.tsx` (**616**) | All toy art: slot boxes (`SLOT_BOX`, `slotVars`), plush colours (`FUR`), tail/mane geometry, `PART_DRAW` (art + ghost + box for each of 9 parts), face pieces, `ToyAnimal`, `PartSvg`, `PartCard`, `partName`, unused `wearing`. |
| `components/usePartDrag.tsx` (219)     | The drag hook: one target (the gap), flights, idle teaching hand. An adapted copy of the kit's `useMatchDrag`.                                                                                                                   |
| `components/ShopProps.tsx` (76)        | `Workbench` (CSS layers) and `ToolRack` (SVG pegboard with hammer, screwdriver, scissors, thread). Decoration only.                                                                                                              |
| `components/PlainWorld.tsx` (16)       | `PlainWorld`: the plain wall and floor band behind every screen.                                                                                                                                                                 |
| `components/ArpMinis.tsx` (35)         | `ModuleMini`: the home/star card miniatures (bunny missing ears + ears card; cat wearing bunny ears).                                                                                                                            |
| `components/AnimalRepairIcon.tsx` (88) | Library card picture (inline SVG, flat colours).                                                                                                                                                                                 |
| `styles/animal-repair.css` (369)       | All `arp-` rules.                                                                                                                                                                                                                |
| `NEW-CLIPS.json` (52)                  | Recording notes for the 10 `arp-*` clips (nothing reads it).                                                                                                                                                                     |

## 4. Architecture

### 4.1 Screen flow

The screen machine is the kit's: `home → play (4 rounds) → complete`, owned by `NgShell` and the
store's `screen` field. `NgShell` calls `useGameSession` with `step` = `"menu"` for `home` and
`"play"` for `play`/`complete`, `onEnter: toHome`, `silentScreen: "home"`. Browser back to `"menu"`
goes home; to `"play"` restores `play` or `complete`. See the kit doc for the details.

```
home (title + 2 module cards) --tap card--> How to Play card (gate) --> play round 0..3 --> complete
   ^                                                                          |                  |
   +------------- Back pill (onHome) / "Pick another" ------------------------+------------------+
```

Inside a round there is a second, local machine (`Phase` in `RepairRound.tsx:60`):

```
Silly Mix-up:  "silly" --tap the silly part--> "pop" (POP_MS 750) --> "fix" --right part--> solved
What's Missing?:                                                      "fix" --right part--> solved
```

### 4.2 State

- Store: `createModuleStore("animal-repair-progress", MODULE_IDS)` (default 4 rounds). Fields
  `screen`, `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`,
  `miss`, `restart`, `record`. `persist` key `"animal-repair-progress"`, `partialize` keeps only
  `best`, `merge` drops unknown module ids and star counts outside 1–3 (`numberMap`). No version.
- `RepairRound` local state: `phase` (`"silly" | "pop" | "fix"`), `wrong` (parts crossed out),
  `tapped` (fixed by a tap rather than a drag), refs `press` (last pointer-down, for tap detection),
  `partEls` (SVG groups to wiggle), `gapEl`, `sillyHit`, `toyRef`.
- `usePartDrag` local state: `flights`, `landed`, `slop`; ref `takenRef` (judged right at once).
- `useRoundCelebration` (kit) holds `solved` and the burst/cheer store.

### 4.3 Data model

All in `constants/rounds.ts`:

- `MODULES` (2 `ModuleInfo`), `MODULE_IDS`, `VOICE = { welcome: "arp-welcome", done: "arp-done" }`.
- `PARTS: Record<PartId, { owner, kind, name }>` — 9 parts; `PART_IDS` is its key order (also the
  numbers used for the kit shuffle).
- `MissingRound { animal, kind, others: [PartId, PartId] }` and `SillyRound` (+ `silly: PartId`).
  `MISSING_ROUNDS` and `SILLY_ROUNDS` have 4 entries each.
- Answers are derived, never stored: `ownPart(animal, kind)` / `rightPart(r)` find the part the toy
  owns for that place. `ownParts(animal)` is what a whole toy wears.
- The kit order: `trayFor(r, seed)` puts the right part and `others` through the kit's
  `shuffled()`; `missingTray(round)` uses seed `17 + round`, `sillyTray(round)` `53 + round`.
- `LOST_ASK` maps a `Kind` to its prompt clip.
- `checkRounds()` (`rounds.ts:164`) proves: 4 rounds each, kits of 3 distinct parts with the right one
  once, no wrong part owned by the toy, the silly part fits the place and is not offered back, no toy
  twice per module, at least two kinds per module, the right part not always in the same kit place,
  every toy and every part used. **Nothing calls it** — run it by hand today (e.g. from a scratch
  script or a test) after changing the data.

Art data lives in `AnimalParts.tsx`: toy units are a 120 × 140 viewBox (`TOY_W`, `TOY_H`);
`SLOT_BOX` gives each place's hit/drop box in toy units (each ≥ 48 px on a 568 × 320 phone, per the
comment); `PART_DRAW[part]` holds its own crop `box`, its `art()` and its dashed `ghost()`.

### 4.4 Component tree

```
AnimalRepairGame
└─ NgShell (title, voice, store, modules, rounds, Mini=ModuleMini, world=<PlainWorld/>)
   ├─ children: <CandyDefs/>  (the Candy ABC gradients the toys use)
   ├─ NgHome / NgComplete     (kit; show <ModuleMini id/>)
   └─ MissingRound | SillyRound (RoundProps)
      └─ RepairRound (animal, kind, silly?, tray, cheerSeed)
         └─ NgStage (playClass="arp-play", world=<PlainWorld/>, overlay = cheers + drag layer + silly hand)
            └─ .arp-shop
               ├─ Workbench, ToolRack            (ShopProps)
               ├─ .arp-toy-slot
               │  ├─ ToyAnimal (wear, gap, mood, fresh, popOff, register)
               │  ├─ span.arp-gap (drop target, registered with usePartDrag)
               │  └─ button.arp-hit × worn places (silly phase only)
               └─ .arp-kit → KitPart × 3 (PartCard; drag + tap)
```

### 4.5 Shared code used

- Kit (`src/playlab/shared/kits/ng`): `NgShell` (no `guided`, no `single`; default 4 rounds),
  `NgStage`, `useRoundCelebration` (`burst`, `finish`, `say`, `overlay`, `isSolved`), `centreIn`,
  `createModuleStore`, `RoundProps`, and from `kit.ts` `ROUND_COUNT`, `distinct`, `roundChecker`,
  `shuffled`, `GameVoice`, `ModuleInfo`. The kit's `.ng-piece`, `.ng-flight`, `.ng-carried`,
  `.ng-cross`, `.ng-cast`, `.ng-mini` classes.
- `@shared/hooks/useDragDrop` (inside `usePartDrag`), `useIdleHand`, `useScheduler`,
  `useSayOnEnter`; `TeachingHand`; `CrossMark`; `shake` (`@shared/utils/shake`); `cssVars`.
- `@shared/art/candy/CandyDefs` (`CandyDefs`, `F`, `PALETTE`, `Spec`, `Shade`) — the toys use
  Candy ABC's lit gradients, which is why `CandyDefs` is mounted once by the root.
- Audio: `playClip`, `clipText` (`@shared/audio/voice`); SFX `playClickSound`,
  `playIncorrectSound`, `playPickUpSound`, `playSnapSound`, `playStarPop`, `playThudSound`.

## 5. Round lifecycle

1. `NgShell` mounts `MissingRound`/`SillyRound` keyed `${module}-${round}`. The wrapper picks the
   round data and its tray (`missingTray` / `sillyTray`) and a cheer seed (`round` for missing,
   `ROUND_COUNT + round` for silly).
2. `useSayOnEnter` queues the prompt: `arp-silly` for a mix-up, else `LOST_ASK[kind]`. The teacher's
   bubble shows `say(clipText(...))` (the fix prompt is `arp-find-right` in a mix-up, `LOST_ASK` in
   What's Missing?).
3. **Silly phase** (`phase === "silly"`): invisible `button.arp-hit`s cover every worn place
   (`HIT_ORDER` bottom to top: mane, tail, ears, nose). `tapSlot(k)`: the silly place → pick-up
   sound, `phase = "pop"` (ToyAnimal's `popOff` animates the part away), after `POP_MS` (750)
   `phase = "fix"` and `playClip("arp-find-right")`. Another place → click sound and a WAAPI wiggle
   on that part's `<g>` (no render, no miss). Idle hand: `useIdleHand(phase === "silly" && !solved,
phase)` and a `TeachingHand` tapping the silly part.
4. **Fix phase**: the gap (`span.arp-gap`) is registered as drop target 0; the three `KitPart`s
   appear (staggered fade-up). The ToyAnimal shows the dashed ghost and a sad face.
   - Drag: `KitPart` `onPointerDown` → `pickUp` records `press` and calls `usePartDrag.pickUp`
     (slop = 15% of the gap's smaller side). `onDrop`: right part over the gap → `takenRef = true`,
     snap sound, a 220 ms flight into the gap, `onRight(gap)`. Wrong part over the gap → thud,
     `onWrong(part)` → `markWrong`, then a 240 ms glide home. Open ground → glide home, silent.
     A press that never moved is not a drop.
   - Tap: `KitPart` `onClick` → `tap()`; ignored if the pointer moved more than `TAP_SLOP` (12 px)
     since `press`. Wrong → `markWrong`. Right → `take()` (blocks drags), `tapped = true`, snap,
     `onRight`.
   - `markWrong(part)`: incorrect sound, `playClip("instr-try-again")`, add to `wrong`, `onMiss()`
     (store `miss`). The `KitPart` shakes 260 ms later (after its glide home) and shows `CrossMark`.
   - Idle hand (inside `usePartDrag`): `useIdleHand(waiting, answer)` → `TeachingHand` from the
     right part to the gap and `playClip("instr-watch-carefully")`.
5. **Right**: `onRight` → `burst(gap)` (confetti), `playStarPop()`, `finish(toyRef.current)`. The toy
   gets the part with a spring (`fresh`), mood `happy` (wiggle, two blinks, sparkles). The kit's
   `finish` stamps the star, says the cheer and calls `onDone` when both the 2800 ms celebration and
   the cheer clip are over → store `advance()`.
6. After round 4 the store moves to `complete`; `NgComplete` records the best stars for the module
   (only `best` is persisted).

## 6. Lessons (split games only)

`NgShell` reads `useGameLesson()`; the lesson key is a module id (`missing` or `silly`). In a lesson
the shell keeps only that module: the title screen shows the module's name and one big Play button,
the star card has no "Pick another", and browser history only restores that module. The game code
here does nothing lesson-specific. `useGameSession` always runs `onEnter` (`toHome`) in a lesson, so a
reload starts the lesson again. Because the game is in `LESSON_HOME_GAMES`, GamePlayer mounts it at
once and the How to Play card opens from the Play button (`gate`), describing the lesson's module
through `lessonKey`. "Back" goes to the lesson's own title screen; "Back to Games" goes to
`PORTAL_ROUTE` (the page that opened it).

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` and their MP3s exist under
`public/audio/animal-repair/` (checked Dec 4):

| Clip                                          | Text                                 | Used                                |
| --------------------------------------------- | ------------------------------------ | ----------------------------------- |
| `arp-welcome`                                 | "Welcome to the toy repair shop!"    | `VOICE.welcome` (title screen)      |
| `arp-done`                                    | "All the toys are fixed. Thank you!" | `VOICE.done` (star card)            |
| `arp-mode-missing` / `arp-mode-silly`         | module names                         | `MODULES[].clip` (said on card tap) |
| `arp-lost-ears` / `-nose` / `-tail` / `-mane` | "Oh no! The … came off. Find …!"     | `LOST_ASK` (What's Missing? prompt) |
| `arp-silly`                                   | "Oh, silly! Tap the silly part."     | `SILLY_ASK`                         |
| `arp-find-right`                              | "Now find the right one!"            | `FIX_ASK` (after the pop)           |
| `instr-try-again`, `instr-watch-carefully`    | shared                               | wrong part; idle hand               |

Cheers come from the kit (`cheerFor(cheerSeed)`). `NEW-CLIPS.json` lists the 10 `arp-*` clips; all
are recorded — nothing is outstanding. SFX are listed in 4.5. Music is the shared session music
(`useGameSession`).

## 8. Styling and layout

- File: `styles/animal-repair.css`, prefix `arp-` (only this file uses it). Root, chrome, cross,
  carried pieces and minis come from the kit's `ng.css`.
- Sized in container units of the kit's `.ng-root` (`container-name: ng`). Three dials on
  `.arp-play`: `--arp-toy: min(62cqh, 33cqw)` (toy height), `--arp-p: min(19cqh, 10cqw)` (part card),
  `--arp-surface: 14cqh` (bench top height).
- HTML laid over the SVG toy (gap, hit buttons) is positioned with `--arp-x/-y/-w/-h` percentages
  from `slotVars(SLOT_BOX[kind])`.
- Layers inside the board: toy slot `z-index: 2`, gap/hit buttons `3`, kit `2` (portrait `3`).
- Animations: `arp-ghost-pulse` (dashed outline, infinite alternate), `arp-blink` (twice when fixed),
  `arp-sparkle` (twice, staggered by `--arp-d`). Wiggles and shakes use WAAPI (`el.animate`), not
  React state. The lifted card uses `.arp-piece--lifted` with a box-shadow (no `filter` on the
  moving ghost).
- Portrait (`@media (orientation: portrait)`, line 327): bigger toy share of width, the kit in front
  of the toy (`--arp-surface` grows to hold it), the tool rack hidden.
- `.arp-plain` / `.arp-plain-floor` paint the backdrop (line 356).

## 9. How to extend

- **Add or change a round**: edit `MISSING_ROUNDS` / `SILLY_ROUNDS` in `constants/rounds.ts`. Give
  only `animal`, `kind`, the two `others` (and `silly` for a mix-up); the right part is derived. A
  module must keep exactly `ROUND_COUNT` (4) rounds unless you also pass a round count to
  `createModuleStore(..., rounds)` and `NgShell roundCount`, and change the length checks in
  `checkRounds`. Run `checkRounds()` by hand afterwards — nothing runs it for you.
- **Add a part to an existing toy** (e.g. elephant ears): add the `PartId`, its `PARTS` entry, its
  `PART_DRAW` entry (`box`, `art`, `ghost`) in `AnimalParts.tsx`, and remove the fixed drawing of that
  place from `FixedBehind`/`FixedFace` for that toy.
- **Add a toy**: `AnimalId`, `ANIMAL_IDS`, `ANIMAL_NAMES`, `FUR` (plush colours), its parts as above,
  any fixed features in `FixedBehind`/`FixedFace`. `checkRounds` insists every toy and part appears in
  some round.
- **Add a kind of place**: `Kind`, `SLOT_BOX`, a `slot("…")` call at the right depth in `ToyAnimal`,
  `HIT_ORDER` in `RepairRound.tsx`, `LOST_ASK` + a new `arp-lost-*` clip.
- **Add a voice line**: add the id to `manifest.json` (text + file), record the MP3 into
  `public/audio/animal-repair/`, note it in `NEW-CLIPS.json`, show its text with `clipText(id)`.
- **Timings**: `POP_MS` (750) and `TAP_SLOP` (12 px) in `RepairRound.tsx`; `SNAP_MS`/`BACK_MS`
  (220/240) in `usePartDrag.tsx`; round-to-round pace is the kit's (`ROUND_MS` 2800).
- **Lesson split**: already split by module; a new module needs a `split()` entry in
  `gameLessons.ts`, a `range()` in `shelfTitles.ts`, how-to-play `modules` lines, a `ModuleMini`
  branch and a `ROUNDS` entry.
  Keep in sync: round data ↔ `checkRounds` ↔ `LOST_ASK` clips ↔ how-to-play module lines ↔
  `ArpMinis` ↔ the Library icon.

## 10. Gotchas

- `CandyDefs` must stay mounted (it is `NgShell`'s `children`): without it every `F.*` gradient fill
  on the toys is empty.
- A tap on a kit card is told from the end of a drag by the pointer distance (`TAP_SLOP`), not by
  `useDragDrop().tookClick()`; the card is also disabled while it is `away` (dragged or flying).
- The ToyAnimal's `register` ref is an inline arrow, so React re-registers each worn part's `<g>`
  on every render; that is harmless (a Map set/delete) but the wiggle relies on it being current.
- Several comments still describe an older look: "Berry's playroom" / Number Hunt's room
  (`AnimalRepairGame.tsx:20`, `ShopProps.tsx:5`, `animal-repair.css:5`), the bench as the kit's
  `.ng-table` (`ShopProps.tsx:9`), "six" toys (`rounds.ts:5`, `AnimalParts.tsx:17`; there are five),
  and a 7 s idle hand (`usePartDrag.tsx:42`; the rule is now `useIdleHand`'s: first hint of the game
  at once, then 10 s). The world is `PlainWorld`, and the bench is `arp-bench` CSS layers.
- The Library icon (`AnimalRepairIcon.tsx`) still draws the dotted room with a mint wainscot, not
  the plain wall the game now uses.
- Two-keyframe springs only: the toy's happy wiggle and the pop-off use keyframe arrays with a tween
  (`duration`), which is correct; do not switch them to `type: "spring"`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/animal-repair/components/AnimalParts.tsx:608` — `wearing` (function). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/animal-repair/constants/rounds.ts:164` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `AnimalParts.tsx:30 TOY_W`, `AnimalParts.tsx:31 TOY_H`, `AnimalParts.tsx:33 Box`, `rounds.ts:57 ANIMAL_IDS`, `rounds.ts:89 PART_IDS`, `rounds.ts:121 MissingRound`, `rounds.ts:129 SillyRound`, `rounds.ts:149 rightPart`, `rounds.ts:154 trayFor`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 11 lines, 2 copies: `src/playlab/games/animal-repair/components/usePartDrag.tsx:148-158` · `src/playlab/games/sock-case/hooks/useSockDrag.tsx:166-176`
- 10 lines, 2 copies: `src/playlab/games/animal-repair/components/usePartDrag.tsx:155-165` · `src/playlab/games/number-train/hooks/useTrainDrag.tsx:162-172`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/animal-repair/components/AnimalParts.tsx:608` — `wearing()` is exported and
  never called anywhere (grep). Delete it.
- `src/playlab/games/animal-repair/constants/rounds.ts:91` — `ANIMAL_NAMES` maps every id to the same
  string; its only reader is `RepairRound.tsx:279`. Use `animal` directly, or give it real display
  names.
- `src/playlab/games/animal-repair/components/usePartDrag.tsx:210` — the hook returns `dragging`,
  which `RepairRound` never reads.
- `src/playlab/games/animal-repair/constants/rounds.ts:164` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- Stale comments listed in section 10 (`AnimalRepairGame.tsx:20-21`, `ShopProps.tsx:5-11`,
  `animal-repair.css:5`, `rounds.ts:5`, `AnimalParts.tsx:17`, `usePartDrag.tsx:42`).

### Duplication

- `src/playlab/games/animal-repair/components/usePartDrag.tsx:45-219` — an adapted copy of the kit's
  `useMatchDrag` (`src/playlab/shared/kits/ng/hooks/useMatchDrag.tsx`): same `SNAP_MS`/`BACK_MS`
  flights, the same `fly()` with a clamped scale (0.5–1.6 here, 0.6–1.6 there), the same `onDrop`
  judging, the same 15% slop, the same idle-hand measuring effect with "Watch carefully", the same
  `layer()` overlay and `away()`. Differences: one target, `PartId` keys, no `sayNumber`, and
  `take`/`isTaken` for taps. The header says it was copied because `useMatchDrag` always says a
  number. `sock-case`'s `useSockDrag` is a third copy. Fix: give `useMatchDrag` a generic key type,
  an optional "on placed" voice and tap support (`tookClick`), then delete the copies.
- `src/playlab/games/animal-repair/components/RepairRound.tsx:56,130,183,193` — its own tap-vs-drag
  test (`TAP_SLOP` 12 px from the pointer-down point) re-implements `useDragDrop().tookClick()`
  (threshold 8 px), which `sock-case` uses. Use `tookClick()`.
- `src/playlab/games/animal-repair/components/RepairRound.tsx:265-276` — the idle-hand
  measure-on-rAF-and-resize effect is the same code as `src/playlab/shared/hooks/useHandAt.ts` (which
  also says "Watch carefully"). Use `useHandAt` (note: that adds the spoken line to the silly-phase
  hand).

### Oversized / mixed responsibilities

- `src/playlab/games/animal-repair/components/AnimalParts.tsx` (616 lines) holds geometry helpers
  (`cubicAt`, `ribbon`, `sampleCubic`, tail/mane constants), the art data of 9 parts (`PART_DRAW`),
  face pieces and the `ToyAnimal` component. Split into `toyGeometry.ts`, `partArt.tsx` and
  `ToyAnimal.tsx`. Pure drawing, so low priority.
- `src/playlab/games/animal-repair/components/RepairRound.tsx:99-375` — `RepairRound` is ~275 lines:
  the silly→pop→fix phase machine, tap detection, wrong handling, the silly-phase idle hand and all
  the JSX. Extract the silly phase (`tapSlot`, the hit buttons, its hand) into a `useSillyPhase` hook
  or a `SillyHits` component.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, storage access outside the kit store,
URL values, `window.open` or fetches. The persisted store (`animal-repair-progress`) is validated by
the kit's `merge` (unknown module ids and stars outside 1–3 are dropped).

### Other issues noticed

- `src/playlab/games/animal-repair/components/AnimalRepairIcon.tsx:1-30` — the card picture still
  shows the old dotted playroom; the game now uses `PlainWorld`. Cosmetic.
