# The Missing Sock Case — developer notes

> Folder: `src/playlab/games/sock-case/` · Root: `SockCaseGame.tsx` (`export function SockCaseGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Matching pairs and odd one out, told as a gentle detective story in Jigsaw Fun's playroom. Socks
hang on a washing line between two wall hooks; a laundry basket stands below. A sock is a colour
and a pattern; two socks are a pair when both are the same. The child picks one of two modules on
the title screen; each module is **4 rounds** (`ROUND_COUNT` in
`src/playlab/shared/kits/ng/constants/kit.ts`). The game uses the kit's guided layout: everything
centred, the line being said in a thin bar at the top with the round stars, the guide small in the
bottom-left corner.

- **Find the Pair** (`pair`, drag or tap) — one sock hangs on the line beside an empty peg with a
  dashed sock outline under it. The basket holds 2, 3, 3, 4 socks (`PAIR_CHOICES`). Drag the
  matching sock onto the empty peg (or just tap it): it clicks on, confetti flies, "They match! A
  pair!", and the two socks swing together. Rounds 1–2 differ only by **colour** (all socks share a
  pattern), rounds 3–4 only by **pattern** (all socks share a colour). Rounds (`PAIR_ROUNDS`): red
  stripes, yellow dots, blue stars, pink hearts.
- **The Odd Sock** (`odd`, tap) — 3, 3, 5, 5 socks hang on the line (`ODD_COUNTS`): pairs and one
  lonely sock. "Which sock has no partner?" Tapping the lonely sock: the detective's magnifying glass
  zooms onto it with a "Case solved!" tag, its partner flies up out of the basket (from under a
  towel) to hang beside it, then the pairs are counted aloud ("1", "2", "3"), each pair swinging as
  its number is said. Rounds 1–3 differ by colour, round 4 by pattern.

Wrong choices: in Find the Pair a non-matching sock (dropped on the peg or tapped) plays the wrong
sound and "Try again!", glides back, shakes and stays crossed out. In The Odd Sock a sock that has a
partner plays the wrong sound and "That one has a partner!", shakes, its partner wiggles ("we belong
together"), and it stays crossed out. Each wrong choice is one miss; the star card shows 1–3 stars
(`starsFor`: 0 misses → 3, 1–3 → 2, more → 1).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "sock-case"` (line 1117), title "The Missing Sock Case", `category: "cognitive"`, glyph 🧦. Hidden on the shelf automatically because it is split; `/play/sock-case` still plays the whole game. |
| `src/constants/gameLessons.ts`                           | `split("sock-case", …)` (line 200): `sock-case-pair` "Find the Pair" (key `pair`), `sock-case-odd` "The Odd Sock" (key `odd`). Keys are module ids.                                                   |
| `src/constants/shelfTitles.ts`                           | Shelf "Look & Find" (`category: "thinking"`), line 175: `range("sock-case", ["pair", "odd"])`.                                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | Line 515: `"sock-case"` → `import("@games/sock-case/SockCaseGame").then((m) => ({ default: m.SockCaseGame }))`.                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | `"sock-case"` (line 694): one list for the whole game (no per-module lines). In `GATED_GAMES` (line 972) and `LESSON_HOME_GAMES` (line 1057).                                                         |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `SockCaseIcon` (import line 27, map line 302); lesson ids reuse it.                                                                                                                                   |
| `src/playlab/playlab.css`                                | Line 101: `@import "./games/sock-case/styles/sock-case.css";`                                                                                                                                         |
| `public/games/sock-case/`                                | none (all art is inline SVG).                                                                                                                                                                         |
| `public/audio/sock-case/`                                | 9 MP3s: `welcome`, `done`, `mode-pair`, `mode-odd`, `find-pair`, `pair`, `odd-ask`, `case-solved`, `has-partner`.                                                                                     |

## 3. File map

| File                                | Purpose                                                                                                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SockCaseGame.tsx` (47)             | Root: `NgShell` with `guided`; the title/star-card world is `<PlayroomWorld roomy />` inside `.skc-world`.                                                                             |
| `store/sockCaseStore.ts` (7)        | `useSockCaseStore = createModuleStore("sock-case-progress", MODULE_IDS)`.                                                                                                              |
| `constants/rounds.ts` (329)         | Modules, voice ids, the `Sock` type, colour/pattern clash lists, round data, derived answers (`pairBasket`, `pairAnswer`, `oddIndex`, `partnerOf`, `pairsOnLine`) and `checkRounds()`. |
| `components/PairRound.tsx` (226)    | Find the Pair round, `EmptyPeg`, memoised `BasketSock` button.                                                                                                                         |
| `components/OddRound.tsx` (**343**) | The Odd Sock round: tap judging, the glass → partner → count timeline, idle hand, memoised `LineSock`.                                                                                 |
| `hooks/useSockDrag.tsx` (239)       | Drag + tap onto the one empty peg, flights, idle hand. An adapted copy of the kit's `useMatchDrag`.                                                                                    |
| `components/SockLine.tsx` (79)      | `LineRow` (rope + hooks + slots), `HangingSock` (sock on its peg, swings when `swing` changes), `Basket`.                                                                              |
| `components/SockArt.tsx` (**348**)  | All drawings: `SockArt` (colour + pattern), `SOCK_PAINT`, patterns, `PegArt`, `BasketArt`, `TowelArt`, `MagnifierArt`, `GlassOver`, `LENS`.                                            |
| `components/SkcMinis.tsx` (45)      | `ModuleMini`: a red striped pair; three socks with the glass over the odd one.                                                                                                         |
| `components/SockCaseIcon.tsx` (83)  | Library card picture (uses `SockArt` and `GlassOver`).                                                                                                                                 |
| `styles/sock-case.css` (381)        | All `skc-` rules.                                                                                                                                                                      |
| `NEW-CLIPS.json` (39)               | Recording notes for the 9 `skc-*` clips (nothing reads it).                                                                                                                            |

## 4. Architecture

### 4.1 Screen flow

The kit's machine: `home → play (4 rounds) → complete`, run by `NgShell` and the store's `screen`.
`useGameSession` buckets: `"menu"` for `home`, `"play"` for `play`/`complete`; `onEnter: toHome`;
`silentScreen: "home"`. See the kit doc.

```
home (2 module cards) --tap--> How to Play (gate) --> play round 0..3 --> complete (stars)
  ^                                                        |                 |
  +---------------- Back pill / "Pick another" ------------+-----------------+
```

The Odd Sock has a local phase machine (`OddRound.tsx:50`):

```
"ask" --tap lonely sock--> "glass" (1700 ms) --> "partner" (fly 750 ms) --> "count" (850 ms a pair) --> finish
```

Find the Pair has no phases: `useSockDrag`'s `placed` flips when the match lands.

### 4.2 State

- Store: `createModuleStore("sock-case-progress", MODULE_IDS)` (4 rounds). Fields `screen`,
  `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`, `miss`,
  `restart`, `record`. `persist` key `"sock-case-progress"`, `partialize` → `best` only, `merge`
  validates module ids and 1–3 stars. No version.
- `PairRound`: `wrong` (basket indexes crossed out), `swing` (0 → 1 starts the pair's swing),
  `useSaidLine()` (`line` shows a reaction in the guide bar while it is said).
- `useSockDrag`: `placed`, `flights`, `slop`; refs `taken` (judged right), `seat` (where the sock
  settles), target map (key 0 = the empty peg), home map (basket buttons).
- `OddRound`: `phase`, `wrong`, `glassAt` (stage point for the glass), `from` (partner's start
  offset and scale, measured from the towel to the seat), `counted` (which pair is swinging), refs to
  each line sock and its hanging box, `seatRef`, `basketRef`; `useSaidLine()`.

### 4.3 Data model

All in `constants/rounds.ts`:

- `Sock { colour: SockColour; pattern: SockPattern }` — 7 colours, 6 patterns. `sockKey`,
  `sameSock`.
- `COLOUR_CLASH` (red/pink, red/orange, orange/yellow, blue/purple) and `PATTERN_CLASH`
  (stripes/zigzag): pairs that must never be the only difference in a round.
- `PairRound { cue, clue, others }` — `PAIR_ROUNDS` (4). The basket is the clue plus `others` in a
  fixed shuffle: `pairBasket(round)` (kit `shuffled`, seed `11 + round * 3`); the answer
  `pairAnswer(round)` is the basket index equal to the clue (derived).
- `OddRound { cue, line }` — `ODD_ROUNDS` (4). `oddIndex(r)` = the only sock whose look appears once;
  `partnerOf(r, i)`; `pairsOnLine(r)` = the pairs left to right, the odd sock's pair as `[odd, -1]`
  (its partner comes from the basket).
- `checkRounds()` (`rounds.ts:240`) proves: 4 rounds each; basket sizes match `PAIR_CHOICES`; exactly
  one match; no identical socks; a colour round shares one pattern and a pattern round one colour; no
  clashing colours/patterns; the match not always in the same place and not first in round 1; colour
  rounds before pattern rounds; odd lines match `ODD_COUNTS`, are odd in length, have exactly one
  lonely sock and every other look exactly twice; in a 5-sock line no pair hangs side by side; the
  pair count adds up; the lonely sock moves around. **Nothing calls it** — run it by hand today
  after changing the data.

### 4.4 Component tree

```
SockCaseGame
└─ NgShell (guided, title, voice, store, modules, rounds, Mini=ModuleMini,
            world=<div.skc-world><PlayroomWorld roomy/></div>)
   ├─ NgHome / NgComplete (kit; ModuleMini)
   ├─ PairRound (RoundProps)
   │  └─ NgStage (playClass="skc-play skc-play--pair", world=<PlayroomWorld/>, overlay = cheers + drag layer)
   │     └─ .skc-board--pair
   │        ├─ LineRow (lineRef) → slot: HangingSock(clue) | slot--empty: EmptyPeg or HangingSock
   │        └─ Basket → BasketSock × 2–4 (drag + tap)
   └─ OddRound (RoundProps)
      └─ NgStage (playClass="skc-play skc-play--odd", overlay = cheers + glass + hand)
         └─ .skc-board--odd (--skc-n)
            ├─ .skc-lines → LineRow × 1 or 2 → LineSock × 3 or 5 (button; partner seat on the odd one)
            └─ Basket small → TowelArt (basketRef: where the partner flies from)
```

### 4.5 Shared code used

- Kit: `NgShell` (`guided`), `NgStage`, `useRoundCelebration`, `centreIn`, `sayNumber` (pair count),
  `createModuleStore`, `RoundProps`, `ROUND_COUNT`, `distinct`, `roundChecker`, `shuffled`,
  `GameVoice`, `ModuleInfo`; kit classes `.ng-piece`, `.ng-flight`, `.ng-carried`,
  `.ng-carried--lifted`, `.ng-cross`, `.ng-cast`, `.ng-mini`.
- `@shared/worlds/NgWorlds` `PlayroomWorld` (Jigsaw Fun's playroom; `roomy` on the title/star card).
- `@shared/hooks/useDragDrop` (with `tookClick` for taps), `useIdleHand`, `useScheduler`,
  `useSayOnEnter`, `useSaidLine` (reaction lines in the guide bar; shared with car-garage);
  `TeachingHand`; `CrossMark`; `shake`; `cssVars`; `RootPoint`.
- Audio: `playClip`, `clipText`; SFX `playIncorrectSound`, `playPickUpSound`, `playSnapSound`,
  `playStarPop`.

## 5. Round lifecycle

**Find the Pair (`PairRound`)**

1. Mounted per round; `basket = pairBasket(round)`, `answer = pairAnswer(round)`. Cheer seed `round`.
2. `useSayOnEnter(["skc-find-pair"])`; the bar shows `line ?? say(clipText("skc-find-pair"))`.
3. Drag: `BasketSock` `onPointerDown` → `useSockDrag.pickUp` (slop 20% of the peg's smaller side).
   `onDrop` with `info.moved`: the match over the peg → `take()` (snap sound, a 240 ms flight to the
   seat, `onRight(peg)`); another sock over the peg → `onWrong(value)` and a 260 ms glide home; open
   ground → glide home silently.
4. Tap: `BasketSock` `onClick` → `useSockDrag.tap(value)`; ignored if `tookClick()` says it was the
   end of a drag. Match → `take()` from the sock's centre; other → `onWrong`.
5. `onWrong`: incorrect sound, `sayLine("instr-try-again")`, add to `wrong`, `onMiss()`; the button
   shakes 280 ms later and shows `CrossMark`.
6. `onRight`: `burst(peg)`, `playStarPop()`, `sayLine("skc-pair")`, `setSwing(1)` after 260 ms,
   `finish(lineRef.current)` (kit: star stamp, cheer, `onDone` after 2800 ms and the cheer).
7. Idle hand: `useSockDrag` runs `useIdleHand(waiting, answer)` and drags the match to the peg;
   `PairRound` says "Watch carefully!" (`sayLine`) when the hand shows, except on round 0.

**The Odd Sock (`OddRound`)**

1. Cheer seed `ROUND_COUNT + round`; `odd = oddIndex(r)`, `pairs = pairsOnLine(r)`.
   `useSayOnEnter(["skc-odd-ask"])`. A 5-sock line is drawn as two rows `[0,1,2]` and `[3,4]` (side
   by side in landscape, stacked in portrait).
2. `tap(i)` on a sock with a partner: incorrect sound, `sayLine("skc-has-partner")`, `shake` the
   sock, WAAPI `WIGGLE` on its partner's hanging box, cross it out, `onMiss()`.
3. `tap(odd)`: `glassAt` = the sock's centre, `phase = "glass"`, `burst`, star pop,
   `playClip("skc-case-solved")`. Then on the scheduler:
   - `GLASS_MS` (1700): measure the towel and the seat → `from`, `phase = "partner"`, pick-up sound;
     the partner `motion.span` flies in over `FLY_MS` (750) while the odd sock slides 28% left;
   - +750: snap sound;
   - +250 + k × `COUNT_MS` (850) for each pair: `phase = "count"`, `counted = k`, `sayNumber(k + 1)`;
   - after the last count + 500: `finish(lineRef.current)`.
     With 3 socks `finish` comes 4050 ms after the tap; with 5 socks 4900 ms.
4. Idle hand: `useIdleHand(!found, wrong.length)` → a `TeachingHand` tapping the lonely sock.
5. While solving, the bar shows "Case solved!" (`clipText("skc-case-solved")`), then the cheer.

The run ends after round 4 of the module (store `advance` → `complete`); only `best` is saved.

## 6. Lessons (split games only)

The kit does it all: `NgShell` reads `useGameLesson()` (key `pair` or `odd`), shows only that
module with its name and one Play button, hides "Pick another", and history restores only that
module. Nothing in this folder reads the lesson. In `LESSON_HOME_GAMES`, so the How to Play card
opens from the Play button; the game has a single how-to-play list, so both lessons show the same
two lines ("…drag the matching sock, or tap the odd one."). Back → the lesson's title screen; Back
to Games → `PORTAL_ROUTE`.

## 7. Audio

All in `src/playlab/shared/audio/manifest.json`, MP3s present in `public/audio/sock-case/`:

| Clip                                       | Text                                         | Used                                             |
| ------------------------------------------ | -------------------------------------------- | ------------------------------------------------ |
| `skc-welcome`                              | "Detective time! Let's solve the sock case!" | `VOICE.welcome`                                  |
| `skc-done`                                 | "Case solved! Every sock has a partner."     | `VOICE.done`                                     |
| `skc-mode-pair` / `skc-mode-odd`           | module names + task                          | `MODULES[].clip`                                 |
| `skc-find-pair`                            | "Find the sock that matches!"                | Pair prompt (`ASK`)                              |
| `skc-pair`                                 | "They match! A pair!"                        | Pair, right drop/tap (`PAIRED`)                  |
| `skc-odd-ask`                              | "Which sock has no partner?"                 | Odd prompt (`ASK`)                               |
| `skc-case-solved`                          | "Case solved!"                               | Odd, lonely sock found (also the glass tag text) |
| `skc-has-partner`                          | "That one has a partner!"                    | Odd, wrong tap                                   |
| `instr-try-again`, `instr-watch-carefully` | shared                                       | Pair wrong; Pair idle hand (rounds 2–4)          |
| `number-1` … `number-3`                    | shared                                       | Odd, the pair count (`sayNumber`)                |

Reactions go through `useSaidLine().say` (plays now and shows the text in the guide bar for at least
1.5 s). Cheers from the kit's `cheerFor`. `NEW-CLIPS.json` lists the 9 `skc-*` clips; all are
recorded. Music is the shared session music.

## 8. Styling and layout

- File `styles/sock-case.css`, prefix `skc-` (only this file uses it). Kit `ng.css` supplies the root,
  chrome, carried piece, cross and minis.
- One dial per board, `--skc-w` (sock width); slots, pegs, rope, basket are shares of it
  (`--skc-slot`, `--skc-h`, `--skc-peg-w`, `--skc-peg-h`, `--skc-rope-y`). Pair:
  `min(21cqh, 14cqw)`. Odd: `min(24cqh, calc(73cqw / (var(--skc-n, 3) * 1.4 + 0.6)))`, with `--skc-n`
  (number of socks) written on the board and on the glass, so the dial is restated on
  `.skc-play--odd`, `.skc-board--odd` and `.skc-glass-at`.
- Container units of the kit's `.ng-root`. `.ng-home:has(.skc-world) .ng-title` shrinks the long
  title on this game's home only.
- Layers: pegs `z-index: 2`, basket row `1`, towel `0`, the partner seat `3`, the glass `30`.
- Animations: the swing (`SWING`, a 6-keyframe tween in `SockLine.tsx`), the partner flight and the
  odd sock's slide (framer tweens), shakes and wiggles by WAAPI. No CSS keyframes.
- Breakpoints: `@media (orientation: landscape) and (max-height: 420px)` (tighter gaps) and
  `@media (orientation: portrait)` (smaller dials, lines stacked, the two half-lines get their outer
  hooks).
- Line socks are placed with `left: calc(...)`, so framer's `x` on them never fights a centring
  transform.

## 9. How to extend

- **Change a round**: edit `PAIR_ROUNDS` (cue, clue, others) or `ODD_ROUNDS` (cue, line). Keep basket
  sizes in step with `PAIR_CHOICES` and line lengths with `ODD_COUNTS`, or update those arrays. Run
  `checkRounds()` by hand afterwards — nothing runs it for you.
- **More rounds per module**: pass a count to `createModuleStore("sock-case-progress", MODULE_IDS, n)`
  and `roundCount={n}` to `NgShell`, extend both round arrays and the per-round arrays, and change the
  `ROUND_COUNT` checks and the "colour,colour,pattern,pattern" check in `checkRounds`.
- **A new colour or pattern**: add it to `SockColour`/`SockPattern`, `SOCK_PAINT` (colours) or
  `Pattern` in `SockArt.tsx` (patterns); add any look-alikes to `COLOUR_CLASH`/`PATTERN_CLASH`;
  update the aria-label wording if needed (`BasketSock`, `LineSock`).
- **A longer odd line (7 socks)**: `rows` in `OddRound.tsx:185` only knows 3 and 5; the CSS dial
  divides by `--skc-n`; the portrait rule assumes 3 per row.
- **Add a voice line**: add to `manifest.json`, record into `public/audio/sock-case/`, note in
  `NEW-CLIPS.json`, show text with `clipText`.
- **Timings**: `GLASS_MS`/`FLY_MS`/`COUNT_MS` in `OddRound.tsx`; `SNAP_MS`/`BACK_MS` (240/260) in
  `useSockDrag.tsx`; the swing delay (260 ms) in `PairRound.tsx`.
- **Per-lesson How to Play**: turn the `"sock-case"` entry in `howToPlay.ts` into
  `{ default, modules: { pair, odd } }`.
  Keep in sync: round data ↔ `checkRounds` ↔ clips ↔ how-to-play ↔ `SkcMinis` ↔ `SockCaseIcon`.

## 10. Gotchas

- The rounds draw `<PlayroomWorld />` while the shell's title and star card draw
  `<PlayroomWorld roomy />` inside `.skc-world`; the `.skc-world` wrapper is also what the
  `:has()` title rule keys on.
- In Find the Pair the empty peg's `ref` and the seat's `ref` are inline arrows
  (`PairRound.tsx:120,158`), so they re-register on every render. Harmless, but the hook relies on
  the latest element.
- A tap after a drag is filtered with `useDragDrop().tookClick()`; do not add a second tap test.
- `PairRound` does not say "Watch carefully!" for the round-0 hand, because the first hint of a game
  shows at once while the question is still being said. The comments that call this a 7 s hand or a
  guided-only first-round hand (`useSockDrag.tsx:270`, `PairRound.tsx:89`, `SockCaseGame.tsx:26`)
  describe the old rule; the hand timing is now `useIdleHand`'s (first hint at once, then 10 s).
- The partner start is measured from the towel's box to the seat's box with
  `getBoundingClientRect` when the glass phase ends; resizing during the 750 ms flight is not
  re-measured.
- The idle hand in The Odd Sock points straight at the lonely sock (the answer); this is the
  repo-wide teaching rule.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/sock-case/constants/rounds.ts:240` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `SockArt.tsx:17 SOCK_PAINT`, `SockArt.tsx:272 LENS`, `SockArt.tsx:279 MagnifierArt`, `rounds.ts:67 Cue`, `rounds.ts:69 sockKey`, `rounds.ts:70 sameSock`, `rounds.ts:89 PairRound`, `rounds.ts:99 PAIR_CHOICES`, `rounds.ts:153 OddRound`, `rounds.ts:160 ODD_COUNTS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 11 lines, 2 copies: `src/playlab/games/animal-repair/components/usePartDrag.tsx:148-158` · `src/playlab/games/sock-case/hooks/useSockDrag.tsx:166-176`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/sock-case/constants/rounds.ts:240` — `checkRounds` has no caller in the repo, so
  the data is never actually checked; run it from a shared check script or a test.
- Stale comments about the hand's timing: `src/playlab/games/sock-case/hooks/useSockDrag.tsx:270`
  ("After 7 s … at once on a guided first round"), `components/PairRound.tsx:89`,
  `SockCaseGame.tsx:26-27`. The `guided` flag no longer changes the hand (`FirstPlayHand` is a
  pass-through).

### Duplication

- `src/playlab/games/sock-case/hooks/useSockDrag.tsx:274-465` — an adapted copy of the kit's
  `useMatchDrag`: same flights and `fly()` scale clamp (0.6–1.6), same `onDrop` judging, same
  idle-hand measuring effect and `layer()` overlay, `away()`; differences: one target, 20% slop,
  `tap()` via `tookClick()`, no spoken number. `animal-repair`'s `usePartDrag` is another copy.
  Fix: generalise `useMatchDrag` (generic key, optional voice, tap support) and delete the copies.
- `src/playlab/games/sock-case/components/PairRound.tsx:161` — repeats the sock outline path that
  `SockArt.tsx:32-33` keeps private as `SOCK`. Export it and reuse.
- `src/playlab/games/sock-case/components/OddRound.tsx:172-182` — the idle-hand measure effect is
  `src/playlab/shared/hooks/useHandAt.ts` (which also says "Watch carefully"). Use it.

### Oversized / mixed responsibilities

- `src/playlab/games/sock-case/components/OddRound.tsx:62-272` — `OddRound` (~210 lines) mixes tap
  judging, a seven-step scheduled timeline (glass, measure, fly, snap, counts, finish), the idle hand
  and the board JSX. Extract the solve timeline into a hook (`useSolveSequence(r, …)` returning
  `phase`, `from`, `counted`).
- `components/SockArt.tsx` (348 lines) is drawing only (sock, patterns, peg, basket, towel, glass);
  no action needed beyond splitting the glass out if it grows.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, storage access outside the kit
store, URL values, `window.open` or fetches. The store `sock-case-progress` is validated by the
kit's `merge`.

### Other issues noticed

- `src/playlab/games/sock-case/styles/sock-case.css:282` — `.skc-glass` has
  `filter: drop-shadow(...)` while its parent `.skc-glass-at` springs in on scale
  (`OddRound.tsx:208-227`). GAME_DEV says no `filter` on moving things (slow-phone lag). Bake the
  shadow into `MagnifierArt` instead.
- `src/playlab/shared/constants/howToPlay.ts:694` — one list for both modules, so each lesson's How to
  Play card describes both tasks. Add `modules: { pair, odd }`.
