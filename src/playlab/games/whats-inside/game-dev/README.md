# What's Inside? — developer notes

> Folder: `src/playlab/games/whats-inside/` · Root: `WhatsInsideGame.tsx` (`export function WhatsInsideGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Recognition and prediction with treasure chests on a pirate beach (Pirate Match's cove: layered
sea, an island with a palm, no ship; a sandy shore along the bottom). The child picks one of two
modules; each is **4 rounds** (`ROUND_COUNT` in `src/playlab/shared/kits/ng/constants/kit.ts`). The
game uses the kit's guided layout (instruction in the thin top bar with the round stars, everything
centred, the guide small bottom-left).

- **Peek & Guess** (`peek`, tap a picture) — a chest's lid is lifted a crack and the top of a toy
  peeks out over the rim. Big picture cards wait below: 2 in round 1, then 3 (`PEEK_CHOICES`).
  Tap the toy it is: the lid swings wide, the toy pops up with a sparkle and its name is said. A
  wrong card shakes and is crossed out, "Look! Now you can see more.", and the toy rises a little
  further out (34% → 52% → 70% of it shows, `PEEKS`) — a bigger hint each time, never a dead end.
  Rounds (`PEEK_ROUNDS`): cat (vs ball), train (vs ball, dog), drum (vs hat, bus), dog (vs cat,
  train).
- **Where Did It Go?** (`where`, watch then tap a chest) — "Watch carefully!" A toy appears above
  2–3 closed chests, one lid opens, the toy hops in and sinks, the lid shuts. In rounds 3 and 4 two
  chests then slowly swap places (2 s, one arcing up and over, one dipping in front). "Where is the
  ball?" Tap a chest: the right one opens and the toy pops out with its name; a wrong one opens
  empty ("Empty! Try another chest.") and stays crossed out. Nothing is timed. Rounds
  (`WHERE_ROUNDS`): ball in 2 chests; drum in 3; train in 3 with a swap of places 1 and 2; dog in 3
  with a swap of places 0 and 2.

Each wrong card or chest is one miss; the star card shows 1–3 stars (`starsFor`: 0 → 3, 1–3 → 2,
more → 1). The 7 toys (`ToyId`): ball, drum, train, bus, cat, dog, hat — all with recorded `name-*`
clips.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "whats-inside"` (line 1126), title "What's Inside?", `category: "cognitive"`, glyph 🎁. Hidden on the shelf automatically because it is split; `/play/whats-inside` still plays the whole game. |
| `src/constants/gameLessons.ts`                           | `split("whats-inside", …)` (line 204): `whats-inside-peek` "Peek & Guess" (key `peek`), `whats-inside-where` "Where Did It Go?" (key `where`).                                                       |
| `src/constants/shelfTitles.ts`                           | Shelf "Look & Find" (`category: "thinking"`), line 176: `range("whats-inside", ["peek", "where"])`.                                                                                                  |
| `src/features/super-admin/library/GamePlayer.tsx`        | Line 518: `"whats-inside"` → `import("@games/whats-inside/WhatsInsideGame").then((m) => ({ default: m.WhatsInsideGame }))`.                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | `"whats-inside"` (line 768): one list for the whole game. In `GATED_GAMES` (line 979) and `LESSON_HOME_GAMES` (line 1059).                                                                           |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `WhatsInsideIcon` (import line 130, map line 303); lesson ids reuse it.                                                                                                                              |
| `src/playlab/playlab.css`                                | Line 102: `@import "./games/whats-inside/styles/whats-inside.css";`                                                                                                                                  |
| `public/games/…`                                         | none of its own; toys are the shared Twemoji pictures (`Picture` → `public/games/blend-read/icons/<id>.svg`); the icon hard-codes `/games/blend-read/icons/cat.svg`.                                 |
| `public/audio/whats-inside/`                             | 11 MP3s: `welcome`, `done`, `mode-peek`, `mode-where`, `peek-ask`, `peek-more`, `empty`, `where-ball`, `where-drum`, `where-train`, `where-dog`.                                                     |

## 3. File map

| File                                  | Purpose                                                                                                                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WhatsInsideGame.tsx` (41)            | Root: `NgShell` with `guided`, `world={<CoveWorld />}`.                                                                                                                                                          |
| `store/whatsInsideStore.ts` (7)       | `useWhatsInsideStore = createModuleStore("whats-inside-progress", MODULE_IDS)`.                                                                                                                                  |
| `constants/rounds.ts` (240)           | Modules, voice ids, toys (`TOY_PICTURE`, `nameClip`, private `TOP`), Peek data and hint steps, Where data, `finalPlaces`/`answerChest`/`answerPlace`, timings (`HOP_MS`, `SINK_MS`, `SWAP_MS`), `checkRounds()`. |
| `components/PeekRound.tsx` (206)      | Peek & Guess round and the memoised `ChoiceCard`.                                                                                                                                                                |
| `components/WhereRound.tsx` (**340**) | Where Did It Go? round: the show timeline, chest taps, idle hand, memoised `ChestSlot`.                                                                                                                          |
| `components/Chest.tsx` (207)          | The layered chest (`Chest`: lid, inside, toy mouth, body), `RIM`, `Sparkles`. A layered redraw of the Pirate theme's `TreasureChest`.                                                                            |
| `components/WsiWorld.tsx` (23)        | `CoveWorld`: `PirateWorld ship={false}` + a stretched `IslandMound` shore.                                                                                                                                       |
| `components/WsiMinis.tsx` (35)        | `ModuleMini`: a chest with cat ears peeking and a "?"; three chests with a ball in the open middle one.                                                                                                          |
| `components/WhatsInsideIcon.tsx` (97) | Library card picture (inline SVG + the Twemoji cat).                                                                                                                                                             |
| `styles/whats-inside.css` (301)       | All `wsi-` rules.                                                                                                                                                                                                |
| `NEW-CLIPS.json` (53)                 | Recording notes for the 11 `wsi-*` clips (nothing reads it).                                                                                                                                                     |

## 4. Architecture

### 4.1 Screen flow

The kit's machine: `home → play (4 rounds) → complete`, run by `NgShell` and the store's `screen`.
`useGameSession` buckets `"menu"` (home) and `"play"` (play/complete), `onEnter: toHome`,
`silentScreen: "home"`. See the kit doc.

```
home (2 module cards) --tap--> How to Play (gate) --> play round 0..3 --> complete
```

Where Did It Go? has its own phase machine (`WhereRound.tsx:53`):

```
ready (900 ms) → show (toy above the chests; waits for "Watch carefully!" and 1200 ms)
→ hop (950 ms) → drop (60 ms) → sink → shut (at 1450 ms from hop) → [swap, 2000 ms] → ask → found
```

Peek & Guess has only `found` (bool) and the `wrong` list; the hint step is
`peekStep(wrong.length)`.

### 4.2 State

- Store: `createModuleStore("whats-inside-progress", MODULE_IDS)` (4 rounds). Fields `screen`,
  `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`, `miss`,
  `restart`, `record`. `persist` key `"whats-inside-progress"`, `partialize` → `best`, `merge`
  validates ids and 1–3 stars. No version.
- `PeekRound`: `wrong: ToyId[]`, `found`, refs to the choice buttons and the chest.
- `WhereRound`: `phase`, `hop` (the toy's travel from its start spot to the chosen chest's rim,
  measured once), `opened` (chests tapped), refs to the board, the start spot and each chest button.

### 4.3 Data model

`constants/rounds.ts`:

- `PeekRound { toy, others }` — `PEEK_ROUNDS` (4). `peekChoices(round)` shuffles the toy and the
  others with the kit's `shuffled` (seed `5 + round * 7`); the answer is `r.toy` (derived, never
  stored as an index).
- Hints: `PEEKS = [0.34, 0.52, 0.7]` (share of the toy above the rim), `PEEK_LIDS = [-26, -36, -48]`
  (lid angle), `OPEN_LID = -82`, `peekStep(misses)` clamps to the last step.
- `WhereRound { toy, chests, hideIn, swap }` — `WHERE_ROUNDS` (4). `finalPlaces(r)[k]` is where chest
  `k` stands after the swap; `answerChest(r)` = `hideIn` (the chest), `answerPlace(r)` = where that
  chest ends up. Taps are by chest index, so the swap never changes which button is right.
- `TOP` (private) describes each toy's top half so a Peek round never offers two pictures that look
  the same at first peek.
- `checkRounds(hasClip?)` (`rounds.ts:176`) proves: 4 rounds each; hint steps grow and never show the
  whole toy; choice counts match `PEEK_CHOICES`; the toy appears once; no two pictures with the same
  top; the answer moves around; chests are 2,3,3,3; a swap only (and always) from round 3 and it
  always moves the toy's chest; the toy's final place varies; `SWAP_MS >= 1500`; with `hasClip`,
  every toy has a `name-*` clip. **Nothing calls it** (and nothing passes `hasClip`) — run it by hand
  today after changing the data.

### 4.4 Component tree

```
WhatsInsideGame
└─ NgShell (guided, title, voice, store, modules, rounds, Mini=ModuleMini, world=<CoveWorld/>)
   ├─ NgHome / NgComplete (kit; ModuleMini → Chest + Picture)
   ├─ PeekRound (RoundProps)
   │  └─ NgStage (playClass="wsi-play wsi-play--peek", overlay = cheers + hand)
   │     └─ .wsi-board--peek
   │        ├─ .wsi-chest-spot (chestRef) → Sparkles (when found) + Chest(lid, toy, rise, inside)
   │        └─ .wsi-choices → ChoiceCard × 2–3 (button; Picture; CrossMark)
   └─ WhereRound (RoundProps)
      └─ NgStage (playClass="wsi-play wsi-play--where", overlay = cheers + hand)
         └─ .wsi-board--where (--wsi-n)
            ├─ span.wsi-start → motion.span.wsi-hopper (the toy, show/hop phases)
            └─ .wsi-row → ChestSlot × 2–3 (motion.div slides by `shift`, arcs; button → Chest)
```

### 4.5 Shared code used

- Kit: `NgShell` (`guided`), `NgStage`, `useRoundCelebration`, `centreIn`, `createModuleStore`,
  `RoundProps`, `ROUND_COUNT`, `distinct`, `roundChecker`, `shuffled`, `GameVoice`, `ModuleInfo`;
  kit classes `.ng-cross`, `.ng-cast`, `.ng-mini`.
- `@shared/worlds/pirate/PirateWorld` (`ship={false}`), `@shared/worlds/pirate/PirateOcean`
  (`IslandMound`), `@shared/worlds/pirate/palette` (`P`, the chest colours).
- `Picture` (`@shared/art/PictureArt`), `CrossMark`, `TeachingHand`, `useIdleHand`, `useScheduler`,
  `useSayOnEnter`, `wait` (`@shared/utils/wait`), `shake`, `cssVars`.
- Audio: `playClip`, `sayAfter`, `clipText`; SFX `playIncorrectSound`, `playPickUpSound`,
  `playPlaceSound`, `playStarPop`.

## 5. Round lifecycle

**Peek & Guess (`PeekRound`)**

1. Cheer seed `round`. `useSayOnEnter(["wsi-peek-ask"])`. The chest shows `PEEK_LIDS[0]` and
   `PEEKS[0]`.
2. `tap(t)` on a wrong card: incorrect sound, `playClip("wsi-peek-more")`, `shake`, add to `wrong`,
   `onMiss()`. The chest re-renders with the next lid angle and rise (springs `LID_SPRING`,
   `RISE_SPRING` in `Chest.tsx`); the bar text switches to "Look! Now you can see more."
3. `tap(r.toy)`: `found = true`, `burst(chest)`, star pop, `playClip(name-<toy>)`,
   `finish(chest)`; the lid opens to `OPEN_LID`, the toy rises to 1.08 and `Sparkles` spring in.
   The kit's `finish` advances after 2800 ms and the cheer.
4. Idle hand: `useIdleHand(!found, wrong.length)` → a `TeachingHand` tapping the right card.

**Where Did It Go? (`WhereRound`)**

1. Cheer seed `ROUND_COUNT + round`. A mount effect (`WhereRound.tsx:97-136`) runs the show with
   `wait()` promises and a `cancelled` flag: after 450 ms `sayAfter("instr-watch-carefully")`; at
   `READY_MS` (900) `phase = "show"` and a pick-up sound; when both the line and `SHOW_MS` (1200) are
   done it measures the hop target (the chest's rim minus half a toy) and sets `phase = "hop"`
   (a 3-keyframe tween over `HOP_MS`). Then on the scheduler: `drop` at 950, `sink` at 1010, `shut`
   at 1450 (place sound); with a swap, `swap` at 2150 and `ask` at 4400; without, `ask` at 2050.
   `ask` queues `sayAfter("wsi-where-<toy>")`.
2. During `swap` the two `ChestSlot`s slide by `final[k] - k` slot widths over `SWAP_MS`; the first
   chest in `r.swap` arcs up (`ARC_UP`), the other dips (`ARC_DOWN`) and is drawn in front
   (`.is-front`).
3. `tap(k)` (only in `ask`, once per chest): wrong → added to `opened` (it opens empty and is crossed
   out), incorrect sound, `playClip("wsi-empty")`, `onMiss()`; right → `phase = "found"`, burst,
   star pop, `playClip(name-<toy>)`, `finish(chest)`; the toy rises to 1.08 with sparkles.
4. Idle hand: `useIdleHand(phase === "ask", opened.length)` → a `TeachingHand` tapping the right
   chest.

The run ends after round 4 (store `advance` → `complete`); only `best` is saved.

## 6. Lessons (split games only)

Handled by the kit: `NgShell` reads `useGameLesson()` (key `peek` or `where`), shows only that
module with its own name and one Play button, hides "Pick another" and restores only that module
from history. Nothing in this folder reads the lesson. In `LESSON_HOME_GAMES`: the How to Play card
opens from the Play button. The how-to-play entry is one list, so both lessons show "Then tap the
toy inside, or the right chest." Back → the lesson's title screen; Back to Games → `PORTAL_ROUTE`.

## 7. Audio

All ids exist in `src/playlab/shared/audio/manifest.json`; the 11 `wsi-*` MP3s are in
`public/audio/whats-inside/`.

| Clip                                                           | Text                              | Used                                                                                           |
| -------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `wsi-welcome`                                                  | "Treasure chests! What's inside?" | `VOICE.welcome`                                                                                |
| `wsi-done`                                                     | "You found every toy!"            | `VOICE.done`                                                                                   |
| `wsi-mode-peek` / `wsi-mode-where`                             | module names + task               | `MODULES[].clip`                                                                               |
| `wsi-peek-ask`                                                 | "What's inside? Tap your guess."  | Peek prompt                                                                                    |
| `wsi-peek-more`                                                | "Look! Now you can see more."     | Peek, wrong card                                                                               |
| `wsi-empty`                                                    | "Empty! Try another chest."       | Where, wrong chest                                                                             |
| `wsi-where-ball` / `-drum` / `-train` / `-dog`                 | "Where is the …?"                 | Where ask (`whereClip(toy)`) — one per Where toy                                               |
| `name-ball`, `name-drum`, `name-train`, `name-cat`, `name-dog` | toy names                         | right answer (`nameClip`); `name-bus` and `name-hat` exist but those toys are only distractors |
| `instr-watch-carefully`                                        | shared                            | Where, start of the show                                                                       |

A new Where toy needs its own `wsi-where-<toy>` clip (`whereClip` builds the id). Cheers from the
kit. `NEW-CLIPS.json` lists all 11 `wsi-*` clips; all are recorded.

## 8. Styling and layout

- File `styles/whats-inside.css`, prefix `wsi-` (only this file uses it). Kit `ng.css` supplies root,
  chrome, cross and minis; the cove's own classes come from the pirate world.
- One dial per board: `--wsi-c` (chest width). Peek: `min(40cqh, 26cqw)` and the card size
  `--wsi-card: min(23cqh, 14cqw)`. Where: `min(34cqh, calc(62cqw / (var(--wsi-n, 3) * 1.15)))` with
  `--wsi-n` = number of chests. The toy is half a chest (`--wsi-toy`), the same share as
  `TOY_SHARE = 0.5` in `WhereRound.tsx` — keep the two equal.
- The chest is four stacked layers (`.wsi-chest-lid`, `-inside`, `-mouth`, `-body`) over a
  220 × 190 drawing; the lid rotates about its hinge (`transform-origin: 14.545% 54.737%`), and
  `.wsi-chest-mouth` has `overflow: hidden` so only the part of the toy above the rim shows. `RIM`
  (104/190) in `Chest.tsx` is the same rim.
- A Where slot is exactly one chest slot wide (`calc(var(--wsi-c) * 1.15)`), so a swap moves a chest by
  `x: shift * 100%`.
- Layers: the start spot `z-index: 4`, slots `1`, the front slot of a swap `2`, sparkles `0`.
- Animations are framer springs/tweens (lid, rise, hop, swap) and a WAAPI shake; no CSS keyframes.
- The shore is the pirate `IslandMound` stretched with `transform: scaleY(0.46)` (portrait `0.8`).
- Breakpoints: two separate `@media (orientation: portrait)` blocks (lines 277 and 297): bigger
  chest share of width, taller beach, and in the guided layout the peek chest nudged 4cqw right so
  its open lid reads centred.

## 9. How to extend

- **Change a Peek round**: edit `PEEK_ROUNDS` (toy + others); keep counts in step with
  `PEEK_CHOICES`, and make sure no two pictures share a `TOP` entry. A new toy needs a `ToyId`, a
  `TOY_PICTURE` entry (a `PictureId` from `@shared/art/PictureArt`), a `TOP` line and a recorded
  `name-<toy>` clip.
- **Change a Where round**: edit `WHERE_ROUNDS` (`toy`, `chests`, `hideIn`, `swap`). A new Where toy
  also needs `wsi-where-<toy>` in the manifest and `public/audio/whats-inside/`. The check expects
  2,3,3,3 chests and swaps only in rounds 3–4; change `checkRounds` if you change that pattern.
- **More hint steps**: add to both `PEEKS` and `PEEK_LIDS` (same length; each step must show more).
- **More rounds per module**: `createModuleStore(..., n)` + `NgShell roundCount={n}`, longer data
  and per-round arrays, and the `ROUND_COUNT` length checks.
- **Timings**: `READY_MS`, `SHOW_MS` (`WhereRound.tsx`), `HOP_MS`, `SINK_MS`, `SWAP_MS`
  (`rounds.ts`; the check wants `SWAP_MS >= 1500`). The ask time is computed from them in the show
  effect.
- **Add a voice line**: `manifest.json` + MP3 in `public/audio/whats-inside/` + `NEW-CLIPS.json`;
  show text via `clipText`.
- **Per-lesson How to Play**: make the `"whats-inside"` entry `{ default, modules: { peek, where } }`.
- Run `checkRounds()` by hand after any data change (pass a `hasClip` that looks ids up in the
  manifest to check the names) — nothing runs it for you.
  Keep in sync: data ↔ `checkRounds` ↔ `name-*`/`wsi-where-*` clips ↔ how-to-play ↔ `WsiMinis` ↔
  `WhatsInsideIcon`.

## 10. Gotchas

- `TOY_SHARE` (`WhereRound.tsx:42`) must match `--wsi-toy` (half of `--wsi-c`) or the hop lands off
  the rim.
- The hop is measured once, when the show ends (`getBoundingClientRect`); a resize between the
  measurement and the hop is not re-measured.
- The show waits for "Watch carefully!" to finish (`Promise.all([said, wait(SHOW_MS)])`) so a first
  round's music start-up cannot eat the hop; if the voice is slow, the show is slow.
- Chest taps are judged by chest index (`k === hideIn`), not by the place it stands in after the
  swap; `ChestSlot` only moves visually.
- Chest SVG gradients use `useId()` ids (colons stripped), so several chests on one screen do not
  share gradient ids.
- The first hint of a game shows at once (`useIdleHand`), so a child who opens Where Did It Go?
  first sees the hand point at the right chest the moment the question is asked — the repo-wide
  teaching rule, but it gives away round 1 of a memory task.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/whats-inside/constants/rounds.ts:176` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:87 PeekRound`, `rounds.ts:95 PEEK_CHOICES`, `rounds.ts:127 WhereRound`, `rounds.ts:162 answerPlace`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/whats-inside/constants/rounds.ts:176` — `checkRounds` has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. Its `hasClip`
  parameter is never supplied either.
- `src/playlab/games/whats-inside/constants/rounds.ts:60-68` — `TOY_PICTURE` maps every `ToyId` to the
  same string; it is only a typed bridge to `PictureId`. Could be `ToyId extends PictureId` and
  dropped. Tidy-up only.

### Duplication

- `src/playlab/games/whats-inside/components/Chest.tsx:279-396` — `LidArt`/`BodyArt` redraw the Pirate
  theme's `TreasureChest` (`src/playlab/shared/worlds/pirate/PirateTreasure.tsx`, same 220 × 190
  paths, e.g. lines 74 and 106) split into layers. A fix to the pirate chest will not reach this one.
  Move the layered chest into `shared/worlds/pirate` and build `TreasureChest` from its layers.
- `src/playlab/games/whats-inside/components/PeekRound.tsx:97-108` and
  `components/WhereRound.tsx:164-175` — the idle-hand measure effect is
  `src/playlab/shared/hooks/useHandAt.ts` (which also says "Watch carefully"). Use it.
- `src/playlab/games/whats-inside/components/WhatsInsideIcon.tsx:9` — hard-codes
  `/games/blend-read/icons/cat.svg`, which is `PictureArt`'s private `ICON_BASE`. Export a URL helper
  from `PictureArt`.
- `src/playlab/games/whats-inside/styles/whats-inside.css:277,297` — two separate
  `@media (orientation: portrait)` blocks; merge them.

### Oversized / mixed responsibilities

- `src/playlab/games/whats-inside/components/WhereRound.tsx:97-136` — the show effect mixes promises,
  `wait`, scheduler timers, DOM measurement, SFX and voice in one closure; the ask time is a hand-made
  sum of the timings. Extract a `useHideShow(r)` hook returning `phase` and `hop`, and derive the
  times from one table. The file (340 lines) is otherwise fine.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, storage access outside the kit
store, URL values, `window.open` or fetches. The store `whats-inside-progress` is validated by the
kit's `merge`.

### Other issues noticed

- `src/playlab/games/whats-inside/components/WhereRound.tsx:318` — `aria-label={`Chest ${index + 1}`}`
  keeps the starting number after a swap, and the DOM order stays the starting order, so a screen
  reader's "Chest 1" can be the right-hand chest. Label by the final place (`final[index] + 1`) and
  keep the DOM in place order.
- `src/playlab/shared/constants/howToPlay.ts:768` — one list for both modules, so each lesson's How to
  Play card describes both tasks. Add `modules: { peek, where }`.
